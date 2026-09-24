#!/usr/bin/env python3
"""Drive the local app once in headless Chrome and report what the pages actually do."""
from __future__ import annotations

import base64
import json
import os
import socket
import struct
import subprocess
import time
import urllib.request
from pathlib import Path

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT = 9334
OUT = Path("/tmp/asvab-shots")
URL = "http://127.0.0.1:8768/"


def recv_exact(sock: socket.socket, n: int) -> bytes:
    buf = b""
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            raise ConnectionError("socket closed")
        buf += chunk
    return buf


class WS:
    def __init__(self, url: str):
        rest = url[len("ws://"):]
        hostport, path = rest.split("/", 1)
        host, port = hostport.split(":")
        self.sock = socket.create_connection((host, int(port)))
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {hostport}\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        data = b""
        while b"\r\n\r\n" not in data:
            data += self.sock.recv(4096)
        status = data.split(b"\r\n", 1)[0]
        if b" 101 " not in status:
            raise RuntimeError(status.decode())

    def send(self, text: str) -> None:
        payload = text.encode()
        mask = os.urandom(4)
        n = len(payload)
        header = bytearray([0x81])
        if n < 126:
            header.append(0x80 | n)
        elif n < 65536:
            header.append(0x80 | 126)
            header += struct.pack("!H", n)
        else:
            header.append(0x80 | 127)
            header += struct.pack("!Q", n)
        header += mask
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def recv(self) -> str:
        while True:
            b0, b1 = recv_exact(self.sock, 2)
            opcode = b0 & 0x0F
            length = b1 & 0x7F
            if length == 126:
                length = struct.unpack("!H", recv_exact(self.sock, 2))[0]
            elif length == 127:
                length = struct.unpack("!Q", recv_exact(self.sock, 8))[0]
            if b1 & 0x80:
                mask = recv_exact(self.sock, 4)
                raw = recv_exact(self.sock, length)
                data = bytes(b ^ mask[i % 4] for i, b in enumerate(raw))
            else:
                data = recv_exact(self.sock, length)
            if opcode == 1:
                return data.decode()
            if opcode == 8:
                raise ConnectionError("ws closed")


class CDP:
    def __init__(self, ws: WS):
        self.ws = ws
        self.n = 0

    def call(self, method: str, params: dict | None = None, timeout: float = 8):
        self.n += 1
        mid = self.n
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        deadline = time.time() + timeout
        while time.time() < deadline:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == mid:
                if "error" in msg:
                    raise RuntimeError(msg["error"])
                return msg.get("result", {})
        raise TimeoutError(method)

    def eval(self, expression: str):
        result = self.call("Runtime.evaluate", {
            "expression": expression,
            "returnByValue": True,
            "awaitPromise": True,
        })
        if result.get("exceptionDetails"):
            raise RuntimeError(json.dumps(result["exceptionDetails"])[:800])
        return result.get("result", {}).get("value")

    def shot(self, name: str):
        data = self.call("Page.captureScreenshot", {"format": "png"})
        path = OUT / name
        path.write_bytes(base64.b64decode(data["data"]))
        print("shot", path)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    profile = "/tmp/asvab-chrome-profile"
    proc = subprocess.Popen(
        [
            CHROME, "--headless=new", f"--remote-debugging-port={PORT}",
            f"--user-data-dir={profile}", "--no-first-run", "--disable-gpu",
            "--disable-extensions", "about:blank",
        ],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        tab = None
        for _ in range(40):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/new?{URL}", timeout=2) as resp:
                    tab = json.loads(resp.read().decode())
                break
            except Exception:
                time.sleep(0.25)
        if not tab:
            # Newer Chrome wants PUT.
            req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?{URL}", method="PUT")
            with urllib.request.urlopen(req, timeout=3) as resp:
                tab = json.loads(resp.read().decode())
        cdp = CDP(WS(tab["webSocketDebuggerUrl"]))
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False,
        })
        cdp.eval("localStorage.clear(); location.hash = '#/'; true")
        cdp.call("Page.reload", {"ignoreCache": True})
        time.sleep(0.6)
        cdp.eval("document.fonts ? document.fonts.ready : true")
        time.sleep(0.3)
        home = cdp.eval("document.body.innerText")
        print("--- HOME ---")
        print(home[:1800])
        if "Mobility Force Aviator" not in home or "Avionics Test Station" not in home or "Mechanical" not in home:
            raise SystemExit("home missing flight crew and avionics line scores")
        overflow = cdp.eval("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
        print("desktop overflow", overflow)
        cdp.shot("home-desktop.png")

        cdp.eval("""
          document.getElementById('honesty-open').click();
          document.getElementById('honesty-modal').innerText.slice(0, 400);
        """)
        cdp.shot("rules-desktop.png")
        rules = cdp.eval("document.getElementById('honesty-title').textContent")
        print("rules title", rules)
        cdp.eval("document.getElementById('honesty-close').click()")
        hidden = cdp.eval("document.getElementById('honesty-overlay').hidden")
        print("rules closed", hidden)

        cdp.eval("location.hash = '#/sources'")
        time.sleep(0.2)
        sources = cdp.eval("document.querySelector('main').innerText.slice(0, 500)")
        print("--- SOURCES ---")
        print(sources)
        if "15 scored questions" not in sources and "9 minutes" not in cdp.eval("document.body.innerText"):
            raise SystemExit("sources missing CAT timing")

        cdp.eval("location.hash = '#/exam/afqt/section/wk'")
        time.sleep(0.2)
        pre = cdp.eval("document.querySelector('main').innerText")
        print("--- PRE WK ---")
        print(pre[:900])
        cdp.eval("""
          window.confirm = () => true;
          document.getElementById('begin').click();
          'started ' + location.hash;
        """)
        count = cdp.eval("document.querySelectorAll('#qnav button').length")
        print("wk questions", count)
        if count != 12:
            raise SystemExit(f"expected 12 WK items, saw {count}")
        cdp.shot("exam-desktop.png")
        cdp.eval("""
          window.confirm = (m) => true;
          let guard = 0;
          while (document.getElementById('submit') && guard < 20) {
            const choice = document.querySelector('.choice');
            if (!choice) break;
            choice.click();
            const next = document.getElementById('next');
            if (!next || next.textContent.indexOf('Back') !== -1) break;
            next.click();
            guard++;
          }
          document.getElementById('submit').click();
          'submitted';
        """)
        time.sleep(0.4)
        summary = cdp.eval("document.querySelector('main').innerText.slice(0, 900)")
        print("--- RESULT ---")
        print(summary)
        if "study target" not in summary.lower() or "of 12 correct" not in summary.lower():
            raise SystemExit("results page did not render: " + str(cdp.eval("location.hash")))
        full_result = cdp.eval("document.querySelector('main').innerText")
        if "Word Knowledge" not in full_result or "Mechanical" not in full_result or "60" not in full_result:
            raise SystemExit("results missing line-score progress")
        cdp.shot("results-desktop.png")

        cdp.eval("document.querySelector('a[href=\"#/study\"]').click()")
        time.sleep(0.2)
        brief = cdp.eval("document.querySelector('main').innerText.slice(0, 300)")
        print("--- STUDY ---")
        print(brief)
        cdp.eval("""
          let steps = 0;
          while (steps < 8 && document.getElementById('go')) {
            document.getElementById('go').click();
            steps++;
            const choice = document.querySelector('.choice:not([disabled])');
            if (choice) choice.click();
            const sure = document.querySelector('[data-q="4"]');
            if (sure) sure.click();
          }
          document.querySelector('main').innerText.slice(0, 240);
        """)
        print("after study clicks", cdp.eval("location.hash + ' | ' + document.querySelector('main').innerText.slice(0, 220)"))

        cdp.eval("location.hash = '#/progress'")
        time.sleep(0.2)
        progress = cdp.eval("document.querySelector('main').innerText")
        print("--- PROGRESS ---")
        print(progress[-700:])
        if "wk subtest" not in progress.lower() and "wk section" not in progress.lower():
            raise SystemExit("progress log missing the section attempt")
        cdp.shot("progress-desktop.png")

        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True,
        })
        cdp.eval("location.hash = '#/'")
        time.sleep(0.3)
        mobile_overflow = cdp.eval("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
        print("mobile home overflow", mobile_overflow)
        cdp.shot("home-mobile.png")
        cdp.eval("location.hash = '#/exam/technical/full'")
        time.sleep(0.2)
        cdp.eval("window.confirm = () => true; document.getElementById('begin').click(); 'ok'")
        time.sleep(0.2)
        mobile_exam_overflow = cdp.eval("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
        print("mobile exam overflow", mobile_exam_overflow, "q", cdp.eval("document.querySelectorAll('#qnav button').length"))
        cdp.shot("exam-mobile.png")
        fab_hidden = cdp.eval("getComputedStyle(document.getElementById('honesty-open')).display")
        print("fab during exam", fab_hidden)
        print("UI CHECK DONE")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    main()
