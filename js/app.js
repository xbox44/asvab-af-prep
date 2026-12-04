(function () {
  const $ = (sel, el = document) => el.querySelector(sel);
  const view = () => $("#view");
  let state = Engine.load();
  let session = null;
  let lastGrade = null;
  let timerId = null;
  let study = null;
  const SESSION_KEY = "asvab-af-prep-session";
  const RESULT_KEY = "asvab-af-prep-result";
  const LETTERS = ["A", "B", "C", "D"];

  function persistSession() {
    if (session && !session.submitted) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }
  function persistResult() {
    if (!lastGrade || !session) return;
    localStorage.setItem(RESULT_KEY, JSON.stringify({
      session: {
        exam: session.exam,
        mode: session.mode,
        section: session.section || null,
        submitted: true
      },
      grade: lastGrade
    }));
  }
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) session = JSON.parse(raw);
  } catch (e) { session = null; }
  try {
    const raw = localStorage.getItem(RESULT_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      lastGrade = saved.grade;
      if (!session) session = saved.session;
    }
  } catch (e) { /* ignore broken storage */ }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function route() {
    const hash = (location.hash || "#/").replace(/^#/, "");
    const parts = hash.split("/").filter(Boolean);
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    document.body.classList.toggle("in-exam", parts[0] === "take");
    document.querySelectorAll(".nav a").forEach((a) => {
      const href = a.getAttribute("href");
      let on = false;
      if (href === "#/" && !parts.length) on = true;
      const subtestRoute = parts[0] === "subtests" || parts[2] === "section" || parts[2] === "repair";
      if (href === "#/exam/afqt/full" && parts[1] === "afqt" && !subtestRoute) on = true;
      if (href === "#/exam/technical/full" && parts[1] === "technical" && !subtestRoute) on = true;
      if (href === "#/subtests" && subtestRoute) on = true;
      if (href === "#/progress" && parts[0] === "progress") on = true;
      if (href === "#/sources" && parts[0] === "sources") on = true;
      a.classList.toggle("active", on);
    });
    if (!parts.length) return renderHome();
    if (parts[0] === "exam") return renderPreExam(parts[1], parts[2] || "full", parts[3]);
    if (parts[0] === "take") return resumeOrWarn();
    if (parts[0] === "results") return renderResults();
    if (parts[0] === "review") return renderReview();
    if (parts[0] === "study") return renderStudy();
    if (parts[0] === "subtests") return renderSubtests();
    if (parts[0] === "progress") return renderProgress();
    if (parts[0] === "sources") return renderSources();
    renderHome();
  }

  function pct(n) { return Math.round(n * 100); }

  function topicById(id) {
    const all = Engine.topicsFor("afqt").concat(Engine.topicsFor("technical"));
    return all.find((t) => t.id === id) || null;
  }
  function topicLabel(id) {
    return (topicById(id) || { label: id }).label;
  }
  function examTitle(id) {
    return (window.EXAMS[id] || { title: id }).title;
  }
  function formatMs(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }
  function formatSpan(ms) {
    const s = Math.round(ms / 1000);
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (!r) return `${m} min`;
    return `${m} min ${r} sec`;
  }
  function attemptLabel(h) {
    if (h.mode === "section") {
      const t = topicById(h.section);
      return `${t ? t.short : h.section} subtest`;
    }
    if (h.mode === "repair") return "Weak areas";
    if (h.mode === "focused") return "Focused";
    if (h.mode === "fundamentals") return "Fundamentals";
    return "Full form";
  }
  function clipHtml(clips, topicId) {
    if (!clips || !clips.length) return "";
    const caption = topicId === "shop"
      ? `<p class="fine">This clip calls the Phillips tip a cross slot. That is the cross-head tip. A crosscut is the wood saw.</p>`
      : "";
    return `${caption}${clips.map((clip) => `
      <a class="clip" href="${esc(clip.url)}" target="_blank" rel="noopener">
        <span><b>${esc(clip.title)}</b><span class="fine">${esc(clip.source)} · ${clip.minutes} min · ${esc(topicLabel(topicId))}</span></span>
        <span>Watch</span>
      </a>`).join("")}`;
  }
  function needsWork(topic, exam) {
    return topic.seen > 0 && topic.p < window.EXAMS[exam].pass - 1e-9;
  }
  function statusLabel(topic, exam) {
    if (!topic.seen) return "Not tried";
    if (needsWork(topic, exam)) return "Needs work";
    return "On track";
  }
  function timerClass(ms, duration) {
    const warn = duration >= 20 * 60 * 1000 ? 10 * 60 * 1000 : duration * 0.25;
    const danger = duration >= 20 * 60 * 1000 ? 5 * 60 * 1000 : Math.min(60 * 1000, duration * 0.12);
    if (ms <= danger) return "danger";
    if (ms <= warn) return "warn";
    return "";
  }

  function inputChip(input, pass) {
    let cls = "";
    let text = "no score";
    if (input.measured) {
      const onTrack = input.complete && input.topics.every((topic) => topic.p >= pass - 1e-9);
      cls = onTrack ? " ok" : " needs";
      text = input.topics.length === 1
        ? `${pct(input.p)}%`
        : input.topics.map((topic) => topic.seen ? `${topic.short} ${pct(topic.p)}%` : `${topic.short} —`).join(" · ");
    }
    return `<span class="chip${cls}">${esc(input.label)} ${esc(text)}</span>`;
  }

  function gateSentence(gate, target) {
    if (gate.status === "empty") {
      return `Feeds this composite: ${gate.inputs.map((input) => input.label).join(", ")}.`;
    }
    if (gate.status === "ready") {
      return `Every subtest behind ${gate.name} is at the ${target}% drill target.`;
    }
    const missing = gate.inputs.flatMap((input) => input.topics).filter((topic) => !topic.seen);
    const bits = [];
    if (gate.gap && gate.gap.seen) bits.push(`${gate.gap.label} is the lowest measured subtest`);
    if (missing.length) bits.push(`Still open: ${missing.map((topic) => topic.label).join(", ")}`);
    return `${bits.join(". ")}.`;
  }

  function attemptNote(grade) {
    if (!grade || !grade.byTopic) return "";
    const used = new Set();
    window.CAREERS.tracks.forEach((track) => {
      track.jobs.forEach((job) => {
        job.gates.forEach((gate) => {
          const comp = window.MAGE.find((row) => row.id === gate.id);
          comp.inputs.forEach((input) => input.topics.forEach((id) => used.add(id)));
        });
      });
    });
    const hit = Object.entries(grade.byTopic).filter(([id]) => used.has(id));
    if (!hit.length) {
      const names = Object.keys(grade.byTopic).map(topicLabel).join(", ");
      return `This attempt covered ${names}. The line-score board draws on the other subtests.`;
    }
    const line = hit.map(([id, v]) => `${topicLabel(id)} ${v.correct} of ${v.seen}`).join(", ");
    return `This attempt: ${line}.`;
  }

  function standardsBoard(grade) {
    const snap = Engine.careerSnapshot(state);
    const target = pct(snap.pass);
    const note = attemptNote(grade);
    const facts = window.FACTS;
    return `
      <section class="panel standards">
        <p class="kicker">Line scores</p>
        <h2>Flight crew and avionics</h2>
        <p>The numbers are the Air Force percentile minimums for these enlisted jobs, from the classification directory of ${esc(snap.asOf)}. Each bar is running practice on the subtests behind that composite, filled toward the ${target}% drill target.</p>
        ${note ? `<p>${esc(note)}</p>` : ""}
        <div class="grid-2">
          ${snap.tracks.map((track) => `
            <article class="track">
              <h3>${esc(track.name)}</h3>
              <p class="fine">${esc(track.summary)}</p>
              ${track.gates.map((gate) => {
                const shown = gate.measuredInputs === gate.inputCount ? gate.practice : gate.startedPractice;
                const width = shown == null ? 0 : Math.min(100, Math.round((shown / snap.pass) * 100));
                const practiceLine = gate.measuredInputs === gate.inputCount
                  ? `${pct(gate.practice)}% across all ${gate.inputCount} inputs`
                  : shown == null
                    ? "No practice on these subtests yet"
                    : `${pct(shown)}% on subtests tried · ${gate.measuredInputs} of ${gate.inputCount} inputs complete`;
                const drill = gate.status === "ready" || !gate.gap
                  ? ""
                  : `<div class="btn-row"><a class="btn" href="#/exam/${gate.gap.exam}/section/${gate.gap.id}">Drill ${esc(gate.gap.short)}</a></div>`;
                return `
                  <div class="gate ${esc(gate.status)}">
                    <div class="gate-top">
                      <div class="std-mins">
                        ${gate.levels.map((level) => `
                          <div class="std-min">
                            <b>${level.min}</b>
                            <span>${esc(gate.id)} minimum</span>
                          </div>`).join("")}
                      </div>
                      <div>
                        <strong>${esc(gate.name)}</strong>
                        <div class="fine">${esc(practiceLine)}</div>
                      </div>
                    </div>
                    <div class="bar" role="img" aria-label="${esc(gate.name)} practice, ${esc(practiceLine)}, drill target ${target}%">
                      <i style="width:${width}%"></i>
                    </div>
                    <div class="chips">${gate.inputs.map((input) => inputChip(input, snap.pass)).join("")}</div>
                    ${gate.levels.map((level) => `
                      ${gate.levels.length > 1 ? `<p class="meta">Minimum ${level.min}</p>` : ""}
                      <ul class="gate-jobs">
                        ${level.jobs.map((job) => `
                          <li>
                            <strong>${esc(job.afsc)}</strong> ${esc(job.title)}
                            <span class="fine"> — ${esc(job.detail)}${job.also.length ? `. Also ${esc(job.also.join(" and "))}` : ""}</span>
                          </li>`).join("")}
                      </ul>`).join("")}
                    ${drill}
                    <p class="fine">${esc(gateSentence(gate, target))}</p>
                  </div>`;
              }).join("")}
            </article>`).join("")}
        </div>
        <p class="fine">Source: ${esc(snap.directory)}. A recruiter uses the edition in force when you join. The AFQT floor on the Air Force recruiting page is ${facts.afqtHs} for a high-school diploma and ${facts.afqtGed} for a GED. Medical standards, vision, citizenship, and a background check sit alongside the line score. <a href="${esc(snap.sourceUrl)}">Classification directory, ${esc(snap.asOf)}</a></p>
      </section>`;
  }

  function renderHome() {
    const afqt = Engine.readiness(state, "afqt");
    const tech = Engine.readiness(state, "technical");
    const last = state.history[state.history.length - 1];
    const facts = window.FACTS;
    view().innerHTML = `
      <div class="opening">
        <div class="hero-copy">
          <p class="kicker">Unofficial Air Force enlistment study</p>
          <h1>Practice the ASVAB the way the Air Force uses the score.</h1>
          <p class="lede">The current form is auto, electrical, and mechanical: Electronics Information, Auto Information, Shop Information, and Mechanical Comprehension. The AFQT form is still here for the four subtests that become the enlistment percentile. After you submit, a short video follows any of those four that lands under the 70% study target. The board under this title tracks flight crew and avionics against the published line scores.</p>
          <div class="btn-row">
            ${session && !session.submitted ? `<a class="btn primary" href="#/take">Resume ${esc(examTitle(session.exam))}</a>` : ""}
            <a class="btn ${session && !session.submitted ? "" : "primary"}" href="#/exam/technical/fundamentals">Auto, electrical, and mechanical</a>
            <a class="btn" href="#/exam/afqt/full">AFQT form</a>
            <a class="btn ghost" href="#/exam/technical/full">Full technical form</a>
            <a class="btn ghost" href="#/progress">Mastery</a>
          </div>
        </div>
        <div class="hero-photo">
          <img src="assets/diagrams/hero.svg" alt="Stylized night flight line, original artwork">
          <div class="photo-caption">Original artwork. Not an Air Force photograph or insignia.</div>
        </div>
        ${standardsBoard()}
      </div>
      <div class="grid-stats">
        <div class="stat"><b>${pct(afqt.pct)}%</b><span>AFQT practice</span></div>
        <div class="stat"><b>${pct(tech.pct)}%</b><span>Technical practice</span></div>
        <div class="stat"><b>${state.streak}</b><span>Day streak</span></div>
        <div class="stat"><b>${state.history.length}</b><span>Sessions logged</span></div>
      </div>
      <div class="cycle">
        <div><em>01</em><strong>Simulate</strong> A fixed practice form. No hints until you submit. No calculator.</div>
        <div><em>02</em><strong>Debrief</strong> Score by subtest. Every miss comes with the reason.</div>
        <div><em>03</em><strong>Study round</strong> Notes on the weak subtests, a short video when auto, electrical, or mechanical is under 70%, then retrieval.</div>
        <div><em>04</em><strong>Retest</strong> Drill one weak subtest, or take a weak-area subtest that leaves out the ones already on track.</div>
      </div>
      ${weakPanel()}
      <div class="grid-2">
        ${examCard("afqt", afqt, "assets/diagrams/afqt-card.svg")}
        ${examCard("technical", tech, "assets/diagrams/technical-card.svg")}
      </div>
      <section class="panel stack">
        <h2>What the Air Force does with the score</h2>
        <p>The AFQT is a percentile from 1 to 99, built from standard scores on Arithmetic Reasoning, Mathematics Knowledge, and Verbal Expression (Word Knowledge and Paragraph Comprehension). It is not the percent you got right. On the Air Force recruiting page, a high-school senior or graduate needs an AFQT of at least ${facts.afqtHs}. A GED holder needs at least ${facts.afqtGed}. Officers take the AFOQT instead. Scores can be used for enlistment for up to ${facts.scoreYears} years. Retest rule published there: ${esc(facts.retest)}</p>
        <p>Job matching uses four composites called MAGE. The Air Force page lists the subtests in each one. It does not publish a raw-score formula, and this app does not invent one. The flight-crew and avionics board uses those same subtests as a practice readout next to the published percentile.</p>
        <table class="mage">
          <thead><tr><th>Composite</th><th>Subtests named by the Air Force</th></tr></thead>
          <tbody>
            ${window.MAGE.map((row) => `<tr><td>${esc(row.id)} · ${esc(row.name)}</td><td>${esc(row.parts)}</td></tr>`).join("")}
          </tbody>
        </table>
        <p class="fine">Confirm the current floor with a recruiter. The published minimum is not a promise of a job, a bonus, or a ship date.</p>
        ${last ? `<p>Last session: <strong>${esc(examTitle(last.exam))}</strong> ${esc(attemptLabel(last))} — ${pct(last.pct)}% ${last.pass ? "met the 70% study target" : "below the 70% study target"}.</p>` : `<p class="fine">No attempts yet. Start with auto, electrical, and mechanical. The AFQT form is still available.</p>`}
      </section>`;
  }

  function examCard(exam, ready, img) {
    const meta = window.EXAMS[exam];
    const weak = Engine.weakTopics(state, exam, 2).filter((t) => t.seen);
    const weakLine = weak.length
      ? "Emphasis next time: " + weak.map((t) => topicLabel(t.id)).join("; ")
      : "No weak-subtest data yet. A full form creates the map.";
    const focused = Engine.attempts(state, exam) > 0;
    const full = Engine.plan(exam, "full");
    const focus = Engine.plan(exam, "focused");
    const fund = exam === "technical" ? Engine.plan(exam, "fundamentals") : null;
    return `
      <article class="exam-card">
        <img src="${img}" alt="">
        <div>
          <p class="meta">${esc(ready.label)} · ${pct(ready.pct)}%</p>
          <h3>${esc(meta.title)}</h3>
          <p>${esc(meta.summary)}</p>
          <p class="fine">${esc(weakLine)}</p>
          <div class="btn-row">
            ${fund ? `<a class="btn primary" href="#/exam/technical/fundamentals">Fundamentals ${fund.n} / ${formatSpan(fund.ms)}</a>` : ""}
            <a class="btn ${fund ? "" : "primary"}" href="#/exam/${exam}/full">Full ${full.n} / ${formatSpan(full.ms)}</a>
            ${focused ? `<a class="btn" href="#/exam/${exam}/focused">Focused ${focus.n} / ${formatSpan(focus.ms)}</a>` : ""}
            ${repairLink(exam)}
          </div>
          <div class="chips">${sectionLinks(exam)}</div>
        </div>
      </article>`;
  }

  function sectionLinks(exam) {
    return Engine.topicMasteryList(state, exam)
      .slice()
      .sort((a, b) => (a.seen ? a.p : 2) - (b.seen ? b.p : 2))
      .map((t) => {
        const mark = !t.seen ? "" : needsWork(t, exam) ? " needs" : " ok";
        const note = !t.seen ? "" : needsWork(t, exam) ? " · needs work" : "";
        return `<a class="chip${mark}" href="#/exam/${exam}/section/${t.id}">${esc(t.short)}${esc(note)}</a>`;
      }).join("");
  }

  function repairLink(exam) {
    const plan = Engine.plan(exam, "repair", null, state);
    if (!plan.n) return "";
    return `<a class="btn" href="#/exam/${exam}/repair">${esc(examTitle(exam))} weak areas · ${plan.n}</a>`;
  }

  function weakPanel() {
    const rows = ["afqt", "technical"].flatMap((exam) => {
      return Engine.workList(state, exam).below.map((t) => ({ exam, topic: t }));
    }).sort((a, b) => a.topic.p - b.topic.p);
    if (!rows.length) {
      return `<section class="panel stack">
        <h2>Subtests</h2>
        <p>Each of the ten subtests has its own drill, at the official computerized pace. After a scored attempt, anything under the 70% study target is marked and can be combined into a weak-area subtest that skips what is already on track.</p>
        <div class="btn-row"><a class="btn" href="#/subtests">Choose a subtest</a></div>
      </section>`;
    }
    const shown = rows.slice(0, 3);
    return `<section class="panel stack">
      <h2>Needs work</h2>
      <p>These subtests are under the 70% study target. Drill one, or take the weak-area subtest for that form. Subtests already on track are left out of that set.</p>
      <div class="topic-list">
        ${shown.map((row) => `
          <div class="subtest-row">
            <div>
              <strong>${esc(row.topic.label)}</strong>
              <span class="fine">${esc(examTitle(row.exam))} · ${pct(row.topic.p)}%</span>
            </div>
            <a class="btn" href="#/exam/${row.exam}/section/${row.topic.id}">Drill ${esc(row.topic.short)}</a>
          </div>`).join("")}
      </div>
      <div class="btn-row">
        ${repairLink("afqt")}
        ${repairLink("technical")}
        <a class="btn ghost" href="#/subtests">All subtests</a>
      </div>
    </section>`;
  }

  function renderSubtests() {
    function block(exam) {
      const list = Engine.topicMasteryList(state, exam).slice().sort((a, b) => {
        const rank = (t) => !t.seen ? 1 : needsWork(t, exam) ? 0 : 2;
        return rank(a) - rank(b) || a.p - b.p;
      });
      const repair = Engine.plan(exam, "repair", null, state);
      return `
        <section class="panel">
          <h2>${esc(examTitle(exam))}</h2>
          <p class="fine">${repair.n
            ? `Weak-area subtest: ${repair.n} questions from ${repair.topics.map((t) => t.label).join(", ")} only.`
            : "Take any drill below. A weak-area subtest appears after the first scored attempt on this form."}</p>
          ${repair.n ? `<div class="btn-row"><a class="btn" href="#/exam/${exam}/repair">Start weak-area subtest</a></div>` : ""}
          <div class="subtest-list">
            ${list.map((t) => {
              const plan = Engine.plan(exam, "section", t.id);
              const status = statusLabel(t, exam);
              return `<article class="subtest-row">
                <div>
                  <p class="meta">${esc(t.short)} · ${esc(status)}</p>
                  <strong>${esc(t.label)}</strong>
                  <div class="bar"><i style="width:${t.seen ? pct(t.p) : 0}%"></i></div>
                  <span class="fine">${t.seen ? pct(t.p) + "% practice" : "No score yet"} · ${esc(t.official)}</span>
                </div>
                <a class="btn ${needsWork(t, exam) ? "" : "ghost"}" href="#/exam/${exam}/section/${t.id}">Drill · ${plan.n} / ${formatSpan(plan.ms)}</a>
              </article>`;
            }).join("")}
          </div>
        </section>`;
    }
    view().innerHTML = `
      <p class="kicker">Subtests</p>
      <h1 class="on-dark">Drill the part that needs the work</h1>
      <p class="lede on-dark">A subtest is one ASVAB area, timed at the real computerized pace. The weak-area subtest stitches together only the areas under 70% on that form. It does not mix back in the subtests that are already on track.</p>
      <div class="grid-2 stack">${block("afqt")}${block("technical")}</div>`;
  }

  function renderPreExam(exam, mode, section) {
    if (!window.EXAMS[exam]) return renderHome();
    const allowed = ["full", "focused", "section", "repair"];
    if (exam === "technical") allowed.push("fundamentals");
    if (!allowed.includes(mode)) mode = "full";
    if (mode === "focused" && Engine.attempts(state, exam) === 0) mode = "full";
    if (mode === "section" && !topicById(section)) return renderHome();
    if (mode === "section" && !Engine.topicsFor(exam).some((t) => t.id === section)) return renderHome();
    const planned = Engine.plan(exam, mode, section, state);
    const meta = window.EXAMS[exam];
    const topic = mode === "section" ? topicById(section) : null;
    const target = pct(meta.pass);
    const weak = Engine.weakTopics(state, exam, 3);
    const repairNames = (planned.topics || []).map((t) => t.label);
    const heading = mode === "section"
      ? `${topic.short} · ${topic.label}`
      : mode === "repair"
        ? `${meta.title} weak areas`
        : mode === "fundamentals"
          ? "Auto, electrical, and mechanical"
          : meta.title;
    const kicker = mode === "full"
      ? "Practice form"
      : mode === "focused"
        ? "Focused retest"
        : mode === "repair"
          ? "Weak-area subtest"
          : mode === "fundamentals"
            ? "Fundamentals"
            : "Subtest drill";
    const mix = mode === "section"
      ? `Official CAT-ASVAB ${esc(topic.label)} is ${esc(topic.official)} without tryout items. This drill is ${planned.n} questions at that same pace (${topic.paceSec} seconds each). Nothing from the other subtests is included.`
      : mode === "repair"
        ? `Only these subtests: ${esc(repairNames.join(", "))}. Anything already at or above the ${target}% study target is left out.`
        : mode === "focused"
          ? `This set oversamples ${esc(weak.map((t) => topicLabel(t.id)).join("; "))}, and still includes other subtests.`
          : mode === "fundamentals"
            ? `Twenty questions: Electronics Information 6, Auto Information 4, Shop Information 4, Mechanical Comprehension 6. General Science and Assembling Objects are left off this form. After you submit, a short video follows any of these four under the ${target}% study target. The video does not change the score.`
            : `Question mix follows the computerized test’s share of scored items. It is one clock, not ten separate subtest clocks.`;
    if (mode === "repair" && !planned.n) {
      view().innerHTML = `
        <section class="panel">
          <p class="kicker">${esc(meta.kicker)}</p>
          <h2>No weak-area subtest yet</h2>
          <p>This set is built from subtests under the ${target}% study target. Take a full form or any single subtest first so the app knows what to leave in.</p>
          <div class="btn-row">
            <a class="btn primary" href="#/exam/${exam}/full">Full form</a>
            <a class="btn" href="#/subtests">Choose a subtest</a>
          </div>
        </section>`;
      return;
    }
    view().innerHTML = `
      <section class="panel">
        <p class="kicker">${esc(meta.kicker)} · ${kicker}</p>
        <h2>${esc(heading)}</h2>
        <p><strong>${planned.n} questions · ${formatSpan(planned.ms)} · ${target}% study target.</strong> The ${target}% line is a drill target inside this app. It is not an Air Force cutoff and it is not an AFQT percentile.</p>
        <div class="rules">
          <strong>Same constraints as the real math and verbal items.</strong> No calculator. Scratch paper is fine. No hints until you submit. Blanks are wrong here. On the real CAT-ASVAB, unfinished items are penalized rather than left as free skips. Keyboard: 1–4 select, N next, P previous, F flag.
        </div>
        <p>${mix}</p>
        <p class="fine">The real CAT-ASVAB adapts the next item to your answers and may insert unscored tryout questions in two to four subtests, with extra time. This form does neither. PiCAT is the unproctored version: no subtest time limits and no tryout items, then a proctored confirmation. Do not use this app for either one.</p>
        <div class="btn-row">
          <button type="button" class="btn primary" id="begin">Begin</button>
          <a class="btn ghost" href="#/">Cancel</a>
        </div>
      </section>`;
    $("#begin").onclick = () => {
      if (session && !session.submitted) {
        if (!confirm("An attempt is already in progress. Starting a new one discards it. Continue?")) return;
      }
      session = Engine.startExam(state, exam, mode, section);
      study = null;
      persistSession();
      location.hash = "#/take";
    };
  }

  function resumeOrWarn() {
    if (!session || session.submitted || !session.questions) {
      view().innerHTML = `<section class="panel"><h2>No attempt in progress</h2><p><a href="#/">Return home</a> and start a form.</p></section>`;
      return;
    }
    if (remainingMs() <= 0) {
      finishExam();
      return;
    }
    renderExam();
  }

  function remainingMs() {
    return Math.max(0, session.started + session.duration - Date.now());
  }

  function renderExam() {
    const q = session.questions[session.index];
    if (!q) {
      view().innerHTML = `<section class="panel"><h2>This form has no questions</h2><p><a href="#/">Return home</a>.</p></section>`;
      return;
    }
    const chosen = session.answers[session.index];
    const left = remainingMs();
    const label = session.mode === "section"
      ? `${(topicById(session.section) || {}).short || session.section} subtest`
      : session.mode === "repair"
        ? `${examTitle(session.exam)} · weak areas`
        : session.mode === "fundamentals"
          ? "Auto, electrical, and mechanical"
          : `${examTitle(session.exam)} · ${session.mode === "focused" ? "focused" : "full form"}`;
    view().innerHTML = `
      <div class="exam-shell">
        <aside class="exam-side">
          <div class="meta">Time remaining</div>
          <div class="timer ${timerClass(left, session.duration)}" id="clock">${formatMs(left)}</div>
          <p class="fine">${esc(label)} · ${Object.keys(session.answers).length}/${session.questions.length} answered</p>
          <div class="nav-grid" id="qnav"></div>
          <div class="btn-row">
            <button type="button" class="btn primary" id="submit">Submit</button>
          </div>
        </aside>
        <article class="question">
          <div class="q-num">Question ${session.index + 1} of ${session.questions.length} · ${esc(topicLabel(q.topic))}</div>
          ${q.image ? `<div class="diagram"><img src="${esc(q.image)}" alt="Diagram for this question"></div>` : ""}
          <div class="stem">${esc(q.stem)}</div>
          <div class="choices">
            ${q.choices.map((c, i) => `
              <button type="button" class="choice ${chosen === i ? "selected" : ""}" data-i="${i}">
                <span class="letter">${LETTERS[i]}</span>
                <span>${esc(c)}</span>
              </button>`).join("")}
          </div>
          <div class="btn-row">
            <button type="button" class="btn ghost" id="prev" ${session.index === 0 ? "disabled" : ""}>Previous</button>
            <button type="button" class="btn ghost" id="flag">${session.flags[session.index] ? "Unflag" : "Flag"}</button>
            <button type="button" class="btn" id="next">${session.index === session.questions.length - 1 ? "Back to first" : "Next"}</button>
          </div>
        </article>
      </div>`;
    const nav = $("#qnav");
    session.questions.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = String(i + 1);
      if (i === session.index) b.classList.add("current");
      if (session.answers[i] != null) b.classList.add("answered");
      if (session.flags[i]) b.classList.add("flagged");
      b.onclick = () => { session.index = i; persistSession(); renderExam(); };
      nav.appendChild(b);
    });
    view().querySelectorAll(".choice").forEach((btn) => {
      btn.onclick = () => {
        session.answers[session.index] = Number(btn.dataset.i);
        persistSession();
        renderExam();
      };
    });
    $("#prev").onclick = () => { session.index = Math.max(0, session.index - 1); persistSession(); renderExam(); };
    $("#next").onclick = () => {
      session.index = session.index < session.questions.length - 1 ? session.index + 1 : 0;
      persistSession();
      renderExam();
    };
    $("#flag").onclick = () => {
      session.flags[session.index] = !session.flags[session.index];
      persistSession();
      renderExam();
    };
    $("#submit").onclick = confirmSubmit;
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => {
      const ms = remainingMs();
      const clock = $("#clock");
      if (clock) {
        clock.textContent = formatMs(ms);
        clock.className = "timer " + timerClass(ms, session.duration);
      }
      if (ms <= 0) {
        clearInterval(timerId);
        timerId = null;
        finishExam();
      }
    }, 250);
  }

  function confirmSubmit() {
    const blank = session.questions.filter((_, i) => session.answers[i] == null).length;
    const msg = blank
      ? `You have ${blank} unanswered. Submit anyway? Blanks are scored wrong.`
      : "Submit this attempt? You cannot change answers after the debrief.";
    if (confirm(msg)) finishExam();
  }

  function finishExam() {
    if (!session || session.submitted) return;
    session.submitted = true;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    lastGrade = Engine.commitExam(state, session);
    state = Engine.load();
    persistSession();
    persistResult();
    if ((location.hash || "") !== "#/results") location.hash = "#/results";
    else renderResults();
  }

  function renderResults() {
    if (!lastGrade || !session) {
      view().innerHTML = `<section class="panel"><h2>No results yet</h2><p><a href="#/">Start a form</a>.</p></section>`;
      return;
    }
    const g = lastGrade;
    const target = pct(window.EXAMS[session.exam].pass);
    const topics = Object.entries(g.byTopic).map(([id, v]) => ({
      id, p: v.correct / v.seen, seen: v.seen, correct: v.correct
    })).sort((a, b) => a.p - b.p);
    const afqtNote = session.exam === "afqt"
      ? "On the real test these four subtests are scaled, combined, and turned into a percentile. Word Knowledge and Paragraph Comprehension become Verbal Expression, which also sits inside the Mechanical, Administrative, and General composites. This percent is not that percentile."
      : "These subtests do not enter the AFQT. General Science, Electronics, Auto, Shop, and Mechanical Comprehension are the pieces the Air Force names in its MAGE composites. Assembling Objects is on the CAT-ASVAB; the Air Force MAGE list does not name it.";
    view().innerHTML = `
      <section class="score-hero">
        <div class="score-ring" style="--p:${pct(g.pct)}"><span>${pct(g.pct)}%</span></div>
        <div>
          <p class="kicker">${esc(examTitle(session.exam))} · ${esc(attemptLabel(session))}</p>
          <h2 class="${g.pass ? "met" : "short"}">${g.pass ? `Study target met — ${target}% or better` : `Below the ${target}% study target`}</h2>
          <p>${g.hits} of ${g.total} correct · ${formatMs(g.elapsed)} used · ${g.results.filter((r) => r.blank).length} blank</p>
          <p>${afqtNote}</p>
        </div>
      </section>
      ${standardsBoard(g)}
      <section class="panel stack">
        <h2>Subtest debrief</h2>
        <p class="fine">Bars are percent correct on this attempt only. The study round opens on the lowest ones. A video follows Electronics, Auto, Shop, or Mechanical Comprehension when that subtest is under ${target}% on this form.</p>
        <div class="topic-list">
          ${topics.map((t) => {
            const clips = ["ei", "auto", "shop", "mc"].includes(t.id)
              ? Engine.clipsFor(t.id, { seen: t.seen, correct: t.correct }, state)
              : [];
            return `
            <div class="topic-row">
              <div>${esc(topicLabel(t.id))}</div>
              <div class="bar"><i style="width:${pct(t.p)}%"></i></div>
              <div>${t.correct}/${t.seen}</div>
            </div>
            ${clipHtml(clips, t.id)}`;
          }).join("")}
        </div>
        <div class="btn-row">
          <a class="btn primary" href="#/study">Begin study round</a>
          <a class="btn" href="#/review">Item review</a>
          ${topics.filter((t) => t.p < window.EXAMS[session.exam].pass - 1e-9).map((t) => {
            const info = topicById(t.id);
            return `<a class="btn" href="#/exam/${session.exam}/section/${t.id}">Drill ${esc(info ? info.short : t.id)}</a>`;
          }).join("")}
          ${repairLink(session.exam)}
        </div>
      </section>`;
  }

  function renderReview() {
    if (!lastGrade) return renderHome();
    view().innerHTML = `
      <section class="panel">
        <p class="kicker">Answer review</p>
        <h2>Every item, with the reason</h2>
        ${lastGrade.results.map((r) => {
          const mark = r.correct ? "Correct" : r.blank ? "Blank" : "Missed";
          const yours = r.chosen == null ? "—" : `${LETTERS[r.chosen]}. ${r.q.choices[r.chosen]}`;
          return `<div class="review-item">
            <p class="meta">${esc(mark)} · ${esc(topicLabel(r.topic))}</p>
            ${r.q.image ? `<div class="diagram"><img src="${esc(r.q.image)}" alt=""></div>` : ""}
            <div class="stem">${esc(r.q.stem)}</div>
            <p><strong>Your answer:</strong> ${esc(yours)}</p>
            <p><strong>Correct:</strong> ${LETTERS[r.answer]}. ${esc(r.q.choices[r.answer])}</p>
            <div class="feedback-box ${r.correct ? "" : "bad"}">${esc(r.q.why)}</div>
          </div>`;
        }).join("")}
        <div class="btn-row">
          <a class="btn primary" href="#/study">Study round</a>
          <a class="btn ghost" href="#/results">Back to score</a>
        </div>
      </section>`;
  }

  function renderStudy() {
    if (!session) return renderHome();
    if (!study) study = Engine.studyDeck(state, session.exam, lastGrade);
    if (study.cursor == null) study.cursor = 0;
    const notes = study.notes || [];
    const items = study.items || [];
    const totalSteps = notes.length + items.length;
    if (!totalSteps) {
      view().innerHTML = `<section class="panel"><h2>Nothing queued</h2><p>Take another form and this round will have misses to work.</p><a class="btn" href="#/exam/${session.exam}/full">Full form</a></section>`;
      return;
    }
    if (study.cursor >= totalSteps) return renderStudyDone();
    if (study.cursor < notes.length) return renderNote(notes[study.cursor], study.cursor, totalSteps);
    return renderStudyItem(items[study.cursor - notes.length], study.cursor, totalSteps);
  }

  function renderNote(entry, i, total) {
    const note = entry.note;
    view().innerHTML = `
      <article class="study-card">
        <span class="tag">Study brief ${i + 1}/${total}</span>
        <h2>${esc(note.title)}</h2>
        <p class="fine">Read this before the questions. Covering a miss without the idea behind it is how the same trap comes back.</p>
        <h3>Keep these</h3>
        <ul>${note.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <h3>Traps</h3>
        <ul>${note.traps.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        ${entry.clips && entry.clips.length ? `<h3>Watch next</h3><p class="fine">These follow the session. Watching does not change the score.</p>${clipHtml(entry.clips, entry.topic)}` : ""}
        <div class="btn-row">
          <button type="button" class="btn primary" id="go">Quiz me</button>
        </div>
      </article>`;
    $("#go").onclick = () => { study.cursor += 1; renderStudy(); };
  }

  function renderStudyItem(entry, i, total) {
    const q = entry.q;
    const answered = entry.answered;
    view().innerHTML = `
      <article class="study-card">
        <span class="tag">${entry.kind === "miss" ? "From your misses" : "Weak-subtest drill"} · ${i + 1}/${total}</span>
        <p class="meta">${esc(topicLabel(q.topic))}</p>
        ${q.image ? `<div class="diagram"><img src="${esc(q.image)}" alt=""></div>` : ""}
        <div class="stem">${esc(q.stem)}</div>
        <div class="choices">
          ${q.choices.map((c, idx) => {
            let cls = "choice";
            if (answered != null) {
              if (idx === q.answer) cls += " correct";
              else if (idx === answered && answered !== q.answer) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-i="${idx}" ${answered != null ? "disabled" : ""}>
              <span class="letter">${LETTERS[idx]}</span><span>${esc(c)}</span>
            </button>`;
          }).join("")}
        </div>
        ${answered != null ? `
          <div class="feedback-box ${answered === q.answer ? "" : "bad"}">${esc(q.why)}</div>
          <p>After the explanation, how solid is it?</p>
          <div class="btn-row">
            <button type="button" class="btn" data-q="5">Knew it</button>
            <button type="button" class="btn primary" data-q="4">Mostly sure</button>
            <button type="button" class="btn ghost" data-q="2">Still shaky</button>
          </div>` : ""}
      </article>`;
    if (answered == null) {
      view().querySelectorAll(".choice").forEach((btn) => {
        btn.onclick = () => {
          entry.answered = Number(btn.dataset.i);
          renderStudy();
        };
      });
    } else {
      view().querySelectorAll("[data-q]").forEach((btn) => {
        btn.onclick = () => {
          const quality = Number(btn.dataset.q);
          Engine.recordStudy(state, q.id, q.topic, entry.answered === q.answer, quality);
          state = Engine.load();
          study.cursor += 1;
          renderStudy();
        };
      });
    }
  }

  function renderStudyDone() {
    const exam = session.exam;
    const focus = Engine.plan(exam, "focused");
    const full = Engine.plan(exam, "full");
    view().innerHTML = `
      <section class="panel">
        <p class="kicker">Study round complete</p>
        <h2>Take the focused retest while it is still fresh.</h2>
        <p>The focused form is ${focus.n} questions in ${formatSpan(focus.ms)} and still mixes other subtests in. A single-subtest drill, or the weak-area subtest, stays on what is under the study target.</p>
        <div class="btn-row">
          ${repairLink(exam) || `<a class="btn" href="#/subtests">Choose a subtest</a>`}
          <a class="btn" href="#/exam/${exam}/focused">Focused retest</a>
          <a class="btn ghost" href="#/exam/${exam}/full">Full ${full.n}</a>
        </div>
      </section>`;
  }

  function renderProgress() {
    function block(exam) {
      const list = Engine.topicMasteryList(state, exam);
      const r = Engine.readiness(state, exam);
      const hist = state.history.filter((h) => h.exam === exam);
      return `
        <section class="panel">
          <h2>${esc(examTitle(exam))} · ${esc(r.label)} (${pct(r.pct)}%)</h2>
          <div class="topic-list">
            ${list.map((t) => `
              <div class="topic-row">
                <div>${esc(t.label)}</div>
                <div class="bar"><i style="width:${t.seen ? pct(t.p) : 0}%"></i></div>
                <div>${t.seen ? pct(t.p) + "%" : "—"}</div>
              </div>`).join("")}
          </div>
          <h3>Attempt log</h3>
          ${hist.length ? `<table><thead><tr><th>When</th><th>Form</th><th>Score</th><th></th></tr></thead><tbody>
            ${hist.slice().reverse().map((h) => `<tr>
              <td>${esc(new Date(h.date).toLocaleString())}</td>
              <td>${esc(attemptLabel(h))}</td>
              <td>${pct(h.pct)}%</td>
              <td>${h.pass ? "Target met" : "Short"}</td>
            </tr>`).join("")}
          </tbody></table>` : `<p class="fine">No attempts yet.</p>`}
        </section>`;
    }
    view().innerHTML = `
      <p class="kicker">Mastery</p>
      <h1 class="on-dark">What the next form will emphasize</h1>
      <p class="lede on-dark">Each subtest keeps a running estimate, not just the last score. Misses drop it. Correct answers move it up more slowly. Focused forms draw more items from the low bars. Full forms still cover every subtest on that form. “Strong practice” means the estimate is high and a full form has hit the 70% drill target. It does not mean an AFQT of 70.</p>
      ${standardsBoard()}
      <div class="grid-2 stack">${block("afqt")}${block("technical")}</div>
      <div class="btn-row">
        <button type="button" class="btn danger" id="wipe">Reset progress on this browser</button>
      </div>`;
    $("#wipe").onclick = () => {
      if (!confirm("Erase scores, mastery, and history stored in this browser?")) return;
      state = Engine.reset();
      session = null;
      lastGrade = null;
      study = null;
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(RESULT_KEY);
      renderProgress();
    };
  }

  function renderSources() {
    const rows = Engine.topicsFor("afqt").concat(Engine.topicsFor("technical"));
    const facts = window.FACTS;
    view().innerHTML = `
      <section class="panel">
        <h2>Sources and limits</h2>
        <p>This is unofficial practice software. It is not produced or scored by the U.S. Air Force, the Department of Defense, MEPS, or the ASVAB Career Exploration Program. Passing a form here does not enlist you and does not produce an AFQT.</p>
        <p>The app does not use the Air Force seal, the Hap Arnold wings, or the Air Force star insignia. The mark, flight-line art, and diagrams are original drawings.</p>
        <h3>Scored CAT-ASVAB, without tryout items</h3>
        <p class="fine">From the official ASVAB timing table. Tryout items, which do not count, can be added in two to four subtests and the clock gets longer. The paper form uses more questions and different limits; check the current fact sheet before test day.</p>
        <table>
          <thead><tr><th>Subtest</th><th>Scored items</th><th>Time limit</th><th>AFQT</th></tr></thead>
          <tbody>
            ${rows.map((t) => `<tr>
              <td>${esc(t.short)} · ${esc(t.label)}</td>
              <td>${esc(t.official.split(",")[0])}</td>
              <td>${esc(t.official.split(",")[1] || "")}</td>
              <td>${t.weight && window.TOPICS.afqt.some((x) => x.id === t.id) ? "Yes" : "No"}</td>
            </tr>`).join("")}
          </tbody>
        </table>
        <h3>Air Force use of the score</h3>
        <ul>
          <li>High-school senior or graduate: minimum AFQT ${facts.afqtHs}. GED: minimum AFQT ${facts.afqtGed}. Published on the Air Force ASVAB page. Recruiters apply the standard in force when you join.</li>
          <li>AFQT is a percentile. Verbal Expression is formed from Word Knowledge and Paragraph Comprehension, then used with Arithmetic Reasoning and Mathematics Knowledge.</li>
          <li>MAGE composites, and the subtests in each, are listed on that same Air Force page and on the home screen here.</li>
          <li>Flight crew and avionics minimums below are MAGE percentiles from the ${esc(window.CAREERS.directory)}, edition of ${esc(window.CAREERS.asOf)}. The home screen and the results page place running practice on the feeding subtests next to those minimums. Practice here stays a drill estimate. The percentile comes from a proctored ASVAB.</li>
          <li>Retest: ${esc(facts.retest)} Scores may be used for enlistment for up to ${facts.scoreYears} years.</li>
          <li>PiCAT is the unproctored CAT-ASVAB: no per-subtest time limit and no tryout items. A proctored confirmation comes later.</li>
        </ul>
        <h3>Flight crew and avionics line scores</h3>
        <table>
          <thead><tr><th>Path</th><th>AFSC</th><th>Career field</th><th>Minimum</th></tr></thead>
          <tbody>
            ${window.CAREERS.tracks.map((track) => track.jobs.map((job) => {
              const req = job.gates.map((gate) => {
                const name = window.MAGE.find((row) => row.id === gate.id).name;
                return `${name} ${gate.min}`;
              }).join(" and ");
              return `<tr><td>${esc(track.name)}</td><td>${esc(job.afsc)}</td><td>${esc(job.title)}</td><td>${esc(req)}</td></tr>`;
            }).join("")).join("")}
          </tbody>
        </table>
        <p><a href="${facts.afqtPage}">Air Force ASVAB page</a> · <a href="${facts.catPage}">Official ASVAB — what to expect</a> · <a href="${facts.scorePage}">Official ASVAB — CAT timing and scoring</a> · <a href="${esc(window.CAREERS.sourceUrl)}">Classification directory, ${esc(window.CAREERS.asOf)}</a></p>
        <p class="fine">Question stems in this app are original. They are not retired ASVAB items and not copied from commercial practice books. Diagrams were drawn for this project. Study design follows the same loop as a squadron-style practice exam: delayed feedback on the form, immediate explanation in the study round, weak-topic oversampling, and a simple spaced-repetition schedule so missed items return.</p>
      </section>`;
  }

  document.addEventListener("keydown", (e) => {
    if (!session || session.submitted || (location.hash || "") !== "#/take") return;
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.key >= "1" && e.key <= "4") {
      session.answers[session.index] = Number(e.key) - 1;
      persistSession();
      renderExam();
    } else if (e.key === "n" || e.key === "N" || e.key === "ArrowRight") {
      session.index = Math.min(session.questions.length - 1, session.index + 1);
      persistSession();
      renderExam();
    } else if (e.key === "p" || e.key === "P" || e.key === "ArrowLeft") {
      session.index = Math.max(0, session.index - 1);
      persistSession();
      renderExam();
    } else if (e.key === "f" || e.key === "F") {
      session.flags[session.index] = !session.flags[session.index];
      persistSession();
      renderExam();
    } else if (e.key === "Enter" && session.index === session.questions.length - 1) {
      confirmSubmit();
    }
  });

  window.addEventListener("hashchange", route);
  route();

  (function honestyDialog() {
    const overlay = $("#honesty-overlay");
    const openBtn = $("#honesty-open");
    const closeBtn = $("#honesty-close");
    const modal = $("#honesty-modal");
    if (!overlay || !openBtn) return;
    let lastFocus = null;
    function openHonesty() {
      lastFocus = document.activeElement;
      overlay.hidden = false;
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      modal.focus();
    }
    function closeHonesty() {
      overlay.hidden = true;
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    openBtn.addEventListener("click", openHonesty);
    closeBtn.addEventListener("click", closeHonesty);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeHonesty(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !overlay.hidden) {
        e.preventDefault();
        closeHonesty();
      }
    });
  })();
})();
