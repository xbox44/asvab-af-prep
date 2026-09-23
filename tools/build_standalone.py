#!/usr/bin/env python3
"""Bundle AF ASVAB Prep into one HTML file for AirDrop / iPhone Safari."""
from __future__ import annotations

import base64
import io
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "AFAsvabPrep.html"

ASSET_RE = re.compile(
    r"""(?P<q>['"])(?P<path>(?:\./)?assets/[^'"]+)(?P=q)"""
)


def data_uri(path: Path, raw: bytes | None = None) -> str:
    data = raw if raw is not None else path.read_bytes()
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    if path.suffix.lower() == ".svg":
        mime = "image/svg+xml"
    b64 = base64.b64encode(data).decode("ascii")
    return f"data:{mime};base64,{b64}"


def make_icon() -> bytes:
    from PIL import Image, ImageDraw

    deep, silver, white = (4, 30, 66), (197, 208, 220), (244, 247, 251)
    im = Image.new("RGB", (180, 180), deep)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([8, 8, 171, 171], radius=28, outline=silver, width=6)
    d.polygon([(90, 36), (138, 128), (112, 128), (90, 86), (68, 128), (42, 128)], fill=white)
    d.line([(52, 146), (128, 146)], fill=(143, 180, 232), width=6)
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def collect_assets(text: str) -> set[str]:
    return {m.group("path").lstrip("./") for m in ASSET_RE.finditer(text)}


def replace_assets(text: str, uris: dict[str, str]) -> str:
    def sub(m: re.Match) -> str:
        key = m.group("path").lstrip("./")
        if key in uris:
            return m.group("q") + uris[key] + m.group("q")
        return m.group(0)

    return ASSET_RE.sub(sub, text)


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css/app.css").read_text(encoding="utf-8")
    scripts = [
        (ROOT / "js/topics.js").read_text(encoding="utf-8"),
        (ROOT / "js/bank.js").read_text(encoding="utf-8"),
        (ROOT / "js/engine.js").read_text(encoding="utf-8"),
        (ROOT / "js/app.js").read_text(encoding="utf-8"),
    ]
    joined_js = "\n".join(scripts)
    icon = make_icon()
    (ROOT / "assets/icon-180.png").write_bytes(icon)

    blob = html + css + joined_js
    paths = collect_assets(blob)
    paths.add("assets/icon-180.png")
    paths.add("assets/diagrams/mark.svg")

    uris: dict[str, str] = {}
    for rel in sorted(paths):
        path = ROOT / rel
        if not path.exists():
            print("skip missing", rel)
            continue
        raw = icon if rel == "assets/icon-180.png" else None
        uris[rel] = data_uri(path, raw)

    html = replace_assets(html, uris)
    css = replace_assets(css, uris)
    joined_js = replace_assets(joined_js, uris)
    html = re.sub(
        r'<link rel="stylesheet" href="css/app.css">\s*',
        "<style>\n" + css + "\n</style>\n",
        html,
        count=1,
    )
    html = re.sub(r'<link rel="manifest" href="manifest.webmanifest">\s*', "", html, count=1)
    html = re.sub(r'<script src="js/[^"]+"></script>\s*', "", html)
    html = html.replace("</body>", "<script>\n" + joined_js + "\n</script>\n</body>", 1)
    if "assets/icon-180.png" in uris:
        html = html.replace('href="assets/icon-180.png"', f'href="{uris["assets/icon-180.png"]}"')
    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024:.0f} KB, {len(uris)} inlined assets)")


if __name__ == "__main__":
    main()
