(function (global) {
  const KEY = "asvab-af-prep-v1";
  const STUDY_N = 10;

  function now() { return Date.now(); }

  function defaultState() {
    return {
      created: now(),
      last: now(),
      streak: 0,
      lastStudyDay: null,
      mastery: {},
      items: {},
      history: [],
      name: ""
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function save(state) {
    state.last = now();
    localStorage.setItem(KEY, JSON.stringify(state));
    return state;
  }

  function bank() {
    return global.BANK || [];
  }

  function spec(exam) {
    const s = global.EXAMS && global.EXAMS[exam];
    if (!s) throw new Error("Unknown exam");
    return s;
  }

  function topicsFor(exam) {
    const topics = global.TOPICS && global.TOPICS[exam];
    if (!topics) throw new Error("No topics");
    return topics;
  }

  function byId(id) {
    return bank().find((q) => q.id === id);
  }

  function item(state, id) {
    if (!state.items[id]) {
      state.items[id] = { n: 0, c: 0, ease: 2.5, interval: 0, due: 0, last: 0, lapses: 0 };
    }
    return state.items[id];
  }

  function mastery(state, topic) {
    if (!state.mastery[topic]) state.mastery[topic] = { p: 0.45, seen: 0, correct: 0 };
    return state.mastery[topic];
  }

  function updateMastery(state, topic, correct) {
    const m = mastery(state, topic);
    m.seen += 1;
    if (correct) m.correct += 1;
    const lr = m.seen < 4 ? 0.28 : 0.16;
    m.p = m.p * (1 - lr) + (correct ? 1 : 0) * lr;
    if (!correct) m.p = Math.max(0.05, m.p * 0.82);
    m.p = Math.min(0.98, m.p);
  }

  function sm2(state, id, quality) {
    const it = item(state, id);
    it.n += 1;
    it.last = now();
    if (quality >= 3) it.c += 1;
    else it.lapses += 1;
    if (quality < 3) {
      it.interval = 0;
      it.ease = Math.max(1.3, it.ease - 0.2);
      it.due = now() + 20 * 60 * 1000;
      return;
    }
    if (it.interval === 0) it.interval = 1;
    else if (it.interval === 1) it.interval = 3;
    else it.interval = Math.round(it.interval * it.ease);
    it.ease = Math.max(1.3, it.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    it.due = now() + it.interval * 24 * 60 * 60 * 1000;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function scramble(q) {
    if (q.lockChoices) return { ...q, choices: q.choices.slice() };
    const order = q.choices.map((_, i) => i);
    const shuffled = shuffle(order);
    return {
      ...q,
      choices: shuffled.map((i) => q.choices[i]),
      answer: shuffled.indexOf(q.answer),
      _origAnswer: q.answer
    };
  }

  function attempts(state, exam) {
    return state.history.filter((h) => h.exam === exam && h.mode !== "study").length;
  }

  function weakTopics(state, exam, n = 3) {
    return topicsFor(exam)
      .map((t) => ({ id: t.id, p: mastery(state, t.id).p, seen: mastery(state, t.id).seen }))
      .sort((a, b) => a.p - b.p || b.seen - a.seen)
      .slice(0, n);
  }

  function topicMasteryList(state, exam) {
    return topicsFor(exam).map((t) => {
      const m = mastery(state, t.id);
      return { ...t, p: m.p, seen: m.seen, correct: m.correct };
    });
  }

  function workList(state, exam) {
    const pass = spec(exam).pass;
    const list = topicMasteryList(state, exam);
    const tried = list.filter((t) => t.seen > 0);
    const below = tried
      .filter((t) => t.p < pass - 1e-9)
      .sort((a, b) => a.p - b.p || b.seen - a.seen);
    return { tried, below, list };
  }

  function repairTopics(state, exam) {
    const info = workList(state, exam);
    if (!info.tried.length) return [];
    if (info.below.length) return info.below;
    return info.tried.slice().sort((a, b) => a.p - b.p || b.seen - a.seen).slice(0, 2);
  }

  function allocateCounts(weights, target, minEach) {
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    const exact = weights.map((w) => (w / sum) * target);
    const next = exact.map((x) => Math.floor(x));
    if (minEach) {
      for (let i = 0; i < next.length; i++) if (next[i] < 1) next[i] = 1;
    }
    let assigned = next.reduce((a, b) => a + b, 0);
    const order = exact
      .map((x, i) => ({ i, frac: x - Math.floor(x) }))
      .sort((a, b) => b.frac - a.frac);
    let k = 0;
    while (assigned < target && k < 200) {
      next[order[k % order.length].i] += 1;
      assigned += 1;
      k += 1;
    }
    k = 0;
    while (assigned > target && k < 200) {
      const i = order[order.length - 1 - (k % order.length)].i;
      if (next[i] > (minEach ? 1 : 0)) {
        next[i] -= 1;
        assigned -= 1;
      }
      k += 1;
    }
    return next;
  }

  function plan(exam, mode, section, state) {
    const s = spec(exam);
    if (mode === "focused") return { n: s.focusN, ms: s.focusMin * 60 * 1000, pass: s.pass };
    if (mode === "fundamentals" && exam !== "technical") mode = "full";
    if (mode === "fundamentals") {
      const ids = ["ei", "auto", "shop", "mc"];
      const share = { ei: 6, auto: 4, shop: 4, mc: 6 };
      const topics = topicsFor("technical").filter((t) => ids.includes(t.id));
      const counts = {};
      let n = 0;
      let ms = 0;
      topics.forEach((t) => {
        const have = bank().filter((q) => q.exam === "technical" && q.topic === t.id).length;
        const take = Math.min(share[t.id] || 0, have);
        counts[t.id] = take;
        n += take;
        ms += take * t.paceSec * 1000;
      });
      return { n, ms, pass: s.pass, topics, counts };
    }
    if (mode === "section") {
      const topic = topicsFor(exam).find((t) => t.id === section);
      if (!topic) throw new Error("Unknown section");
      const have = bank().filter((q) => q.exam === exam && q.topic === section).length;
      const n = Math.min(topic.sectionN, have);
      return { n, ms: topic.paceSec * n * 1000, pass: s.pass, topic };
    }
    if (mode === "repair") {
      const topics = state ? repairTopics(state, exam) : [];
      if (!topics.length) return { n: 0, ms: 0, pass: s.pass, topics: [] };
      const target = Math.min(16, Math.max(8, topics.length * 4));
      const weights = topics.map((t) => 0.45 + (1 - t.p));
      const raw = allocateCounts(weights, target, true);
      const counts = {};
      let n = 0;
      let ms = 0;
      topics.forEach((t, i) => {
        const have = bank().filter((q) => q.exam === exam && q.topic === t.id).length;
        const take = Math.min(raw[i], have);
        counts[t.id] = take;
        n += take;
        ms += take * t.paceSec * 1000;
      });
      return { n, ms, pass: s.pass, topics, counts };
    }
    return { n: s.fullN, ms: s.fullMin * 60 * 1000, pass: s.pass };
  }

  function pick(state, exam, mode, section) {
    if (mode === "fundamentals" && exam !== "technical") mode = "full";
    const pool = bank().filter((q) => q.exam === exam);
    const byTopic = {};
    for (const q of pool) (byTopic[q.topic] ||= []).push(q);
    const topics = topicsFor(exam);
    const planned = plan(exam, mode, section, state);
    const wanted = planned.n;
    const counts = {};

    const recent = new Set(
      state.history.slice(-3).flatMap((h) => h.questionIds || [])
    );
    const used = new Set();
    const picked = [];

    function takeFrom(topic, want) {
      const cand = (byTopic[topic] || [])
        .filter((q) => !used.has(q.id))
        .sort((a, b) => {
          const ia = item(state, a.id);
          const ib = item(state, b.id);
          const dueA = ia.due && ia.due < now() ? 1 : 0;
          const dueB = ib.due && ib.due < now() ? 1 : 0;
          const recA = recent.has(a.id) ? 1 : 0;
          const recB = recent.has(b.id) ? 1 : 0;
          return dueB - dueA || recA - recB || ia.n - ib.n || Math.random() - 0.5;
        });
      for (const q of cand.slice(0, want)) {
        used.add(q.id);
        picked.push(q);
      }
    }

    if (mode === "section") {
      takeFrom(section, wanted);
      return picked.map(scramble);
    }

    if (mode === "fundamentals") {
      const selected = planned.topics || [];
      for (const t of selected) takeFrom(t.id, (planned.counts && planned.counts[t.id]) || 0);
      const interleaved = [];
      const buckets = {};
      for (const q of picked) (buckets[q.topic] ||= []).push(q);
      while (interleaved.length < picked.length) {
        let moved = false;
        for (const t of selected) {
          if (buckets[t.id] && buckets[t.id].length) {
            interleaved.push(buckets[t.id].shift());
            moved = true;
          }
        }
        if (!moved) break;
      }
      return interleaved.map(scramble);
    }

    if (mode === "repair") {
      const selected = planned.topics || [];
      for (const t of selected) takeFrom(t.id, (planned.counts && planned.counts[t.id]) || 0);
      const interleaved = [];
      const buckets = {};
      for (const q of picked) (buckets[q.topic] ||= []).push(q);
      while (interleaved.length < picked.length) {
        let moved = false;
        for (const t of selected) {
          if (buckets[t.id] && buckets[t.id].length) {
            interleaved.push(buckets[t.id].shift());
            moved = true;
          }
        }
        if (!moved) break;
      }
      return interleaved.map(scramble);
    }

    function allocate(weightOf) {
      const raw = topics.map((t) => weightOf(t));
      const sum = raw.reduce((a, b) => a + b, 0) || 1;
      const exact = raw.map((w) => (w / sum) * wanted);
      const next = exact.map((x) => Math.floor(x));
      if (wanted >= topics.length) {
        for (let i = 0; i < next.length; i++) if (next[i] < 1) next[i] = 1;
      }
      let assigned = next.reduce((a, b) => a + b, 0);
      const order = exact
        .map((x, i) => ({ i, frac: x - Math.floor(x) }))
        .sort((a, b) => b.frac - a.frac);
      let k = 0;
      while (assigned < wanted && k < 200) {
        next[order[k % order.length].i] += 1;
        assigned += 1;
        k += 1;
      }
      k = 0;
      while (assigned > wanted && k < 200) {
        const i = order[order.length - 1 - (k % order.length)].i;
        const floor = wanted >= topics.length ? 1 : 0;
        if (next[i] > floor) {
          next[i] -= 1;
          assigned -= 1;
        }
        k += 1;
      }
      topics.forEach((t, i) => { counts[t.id] = next[i]; });
    }

    if (mode === "full") allocate((t) => t.weight);
    else {
      allocate((t) => {
        const m = mastery(state, t.id);
        return 0.12 + (1 - m.p) * 0.75 + (m.seen < 3 ? 0.2 : 0);
      });
    }

    for (const t of topics) takeFrom(t.id, counts[t.id] || 0);
    if (picked.length < wanted) {
      for (const q of shuffle(pool)) {
        if (picked.length >= wanted) break;
        if (!used.has(q.id)) {
          used.add(q.id);
          picked.push(q);
        }
      }
    }

    const interleaved = [];
    const buckets = {};
    for (const q of picked) (buckets[q.topic] ||= []).push(q);
    while (interleaved.length < picked.length) {
      let moved = false;
      for (const t of topics) {
        if (buckets[t.id] && buckets[t.id].length) {
          interleaved.push(buckets[t.id].shift());
          moved = true;
        }
      }
      if (!moved) break;
    }
    return interleaved.slice(0, wanted).map(scramble);
  }

  function startExam(state, exam, mode, section) {
    const questions = pick(state, exam, mode, section);
    const planned = plan(exam, mode, section, state);
    const paceOf = {};
    topicsFor(exam).forEach((t) => { paceOf[t.id] = t.paceSec; });
    const duration = mode === "section" || mode === "repair"
      ? questions.reduce((sum, q) => sum + (paceOf[q.topic] || 60) * 1000, 0)
      : planned.ms;
    return {
      id: "s" + now(),
      exam,
      mode,
      section: section || null,
      started: now(),
      duration,
      questions,
      index: 0,
      answers: {},
      flags: {},
      submitted: false
    };
  }

  function grade(session) {
    const passLine = spec(session.exam).pass;
    const results = session.questions.map((q, i) => {
      const chosen = session.answers[i];
      const correct = chosen === q.answer;
      return {
        i,
        id: q.id,
        topic: q.topic,
        chosen,
        answer: q.answer,
        correct: chosen == null ? false : correct,
        blank: chosen == null,
        q
      };
    });
    const hits = results.filter((r) => r.correct).length;
    const pct = results.length ? hits / results.length : 0;
    const byTopic = {};
    for (const r of results) {
      byTopic[r.topic] ||= { seen: 0, correct: 0 };
      byTopic[r.topic].seen += 1;
      if (r.correct) byTopic[r.topic].correct += 1;
    }
    return {
      hits,
      total: results.length,
      pct,
      pass: pct >= passLine - 1e-9,
      elapsed: Math.min(now() - session.started, session.duration),
      results,
      byTopic
    };
  }

  function touchStreak(state) {
    const day = new Date().toISOString().slice(0, 10);
    if (state.lastStudyDay && state.lastStudyDay !== day) {
      const diff = (new Date(day) - new Date(state.lastStudyDay)) / 86400000;
      state.streak = diff === 1 ? state.streak + 1 : 1;
    } else if (!state.lastStudyDay) {
      state.streak = 1;
    }
    state.lastStudyDay = day;
  }

  function commitExam(state, session) {
    const g = grade(session);
    for (const r of g.results) {
      updateMastery(state, r.topic, r.correct);
      sm2(state, r.id, r.blank ? 0 : r.correct ? 4 : 1);
    }
    touchStreak(state);
    state.history.push({
      id: session.id,
      exam: session.exam,
      mode: session.mode,
      section: session.section || null,
      date: now(),
      pct: g.pct,
      hits: g.hits,
      total: g.total,
      pass: g.pass,
      elapsed: g.elapsed,
      questionIds: session.questions.map((q) => q.id),
      weak: Object.entries(g.byTopic)
        .map(([id, v]) => ({ id, p: v.correct / v.seen }))
        .sort((a, b) => a.p - b.p)
        .slice(0, 3)
        .map((x) => x.id)
    });
    save(state);
    return g;
  }

  function studyDeck(state, exam, lastGrade) {
    const missed = (lastGrade?.results || []).filter((r) => !r.correct).map((r) => r.q);
    const ranked = weakTopics(state, exam, 4);
    const seen = ranked.filter((t) => t.seen > 0);
    const weak = (seen.length ? seen : ranked).map((t) => t.id);
    const extras = bank().filter((q) => q.exam === exam && weak.includes(q.topic) && !missed.some((m) => m.id === q.id));
    const deck = [];
    const usedIds = new Set();
    function add(q, kind) {
      if (!q || usedIds.has(q.id)) return;
      usedIds.add(q.id);
      deck.push({ kind, q: scramble(byId(q.id) || q) });
    }
    missed.forEach((q) => add(q, "miss"));
    shuffle(extras).slice(0, Math.max(0, STUDY_N - deck.length)).forEach((q) => add(q, "practice"));
    const formPct = {};
    for (const r of lastGrade?.results || []) {
      formPct[r.topic] ||= { seen: 0, correct: 0 };
      formPct[r.topic].seen += 1;
      if (r.correct) formPct[r.topic].correct += 1;
    }
    const formWeak = ["ei", "auto", "shop", "mc"].filter((id) => {
      const row = formPct[id];
      return row && row.seen && row.correct / row.seen < 0.7 - 1e-9 && global.STUDY_NOTES[id];
    });
    const noteIds = formWeak.slice();
    for (const id of weak) {
      if (noteIds.length >= 4) break;
      if (!noteIds.includes(id) && global.STUDY_NOTES[id]) noteIds.push(id);
    }
    const notes = noteIds.map((id) => ({
      kind: "note",
      note: global.STUDY_NOTES[id],
      topic: id,
      clips: clipsFor(id, formPct[id], state)
    }));
    return { notes, items: deck.slice(0, STUDY_N), weak };
  }

  function clipsFor(topicId, formRow, state) {
    const all = ((global.VIDEOS || {})[topicId] || []).slice(0, 2);
    if (!all.length) return [];
    const pass = 0.7;
    if (formRow && formRow.seen) {
      return formRow.correct / formRow.seen >= pass - 1e-9 ? [] : all;
    }
    if (state) {
      const row = (state.mastery || {})[topicId];
      if (row && row.seen && row.p >= pass - 1e-9) return [];
    }
    return all;
  }

  function recordStudy(state, id, topic, correct, quality) {
    updateMastery(state, topic, correct);
    sm2(state, id, quality);
    touchStreak(state);
    save(state);
  }

  function topicMetaMap() {
    const map = {};
    ["afqt", "technical"].forEach((exam) => {
      topicsFor(exam).forEach((topic) => {
        map[topic.id] = { ...topic, exam };
      });
    });
    return map;
  }

  function careerSnapshot(state) {
    const catalog = global.CAREERS;
    const mage = global.MAGE || [];
    const byCode = {};
    mage.forEach((row) => { byCode[row.id] = row; });
    const meta = topicMetaMap();
    const pass = spec("afqt").pass;
    const masteryBag = state.mastery || {};

    function peek(id) {
      const row = masteryBag[id];
      const seen = row && row.seen ? row.seen : 0;
      return { seen, p: seen ? row.p : null };
    }

    function measure(comp) {
      const inputs = comp.inputs.map((input) => {
        const topics = input.topics.map((id) => {
          const topic = meta[id];
          const score = peek(id);
          return {
            id,
            label: topic.label,
            short: topic.short,
            exam: topic.exam,
            seen: score.seen,
            p: score.p
          };
        });
        const measuredTopics = topics.filter((topic) => topic.seen > 0);
        const complete = topics.length > 0 && measuredTopics.length === topics.length;
        const p = measuredTopics.length
          ? measuredTopics.reduce((sum, topic) => sum + topic.p, 0) / measuredTopics.length
          : null;
        return {
          id: input.id,
          label: input.label,
          topics,
          p,
          complete,
          measured: measuredTopics.length
        };
      });
      const completeInputs = inputs.filter((input) => input.complete);
      const startedInputs = inputs.filter((input) => input.measured);
      const practice = completeInputs.length
        ? completeInputs.reduce((sum, input) => sum + input.p, 0) / completeInputs.length
        : null;
      const startedPractice = startedInputs.length
        ? startedInputs.reduce((sum, input) => sum + input.p, 0) / startedInputs.length
        : null;
      const allTopics = inputs.flatMap((input) => input.topics);
      const below = allTopics
        .filter((topic) => topic.seen && topic.p < pass - 1e-9)
        .sort((a, b) => a.p - b.p);
      const partialMissing = inputs.flatMap((input) => (
        input.measured && !input.complete ? input.topics.filter((topic) => !topic.seen) : []
      ));
      const missing = allTopics.filter((topic) => !topic.seen);
      const gap = below[0] || partialMissing[0] || missing[0] || null;
      let status = "empty";
      if (allTopics.length && allTopics.every((topic) => topic.seen && topic.p >= pass - 1e-9)) status = "ready";
      else if (allTopics.some((topic) => topic.seen)) status = missing.length ? "partial" : "short";
      return {
        id: comp.id,
        name: comp.name,
        inputs,
        practice,
        startedPractice,
        status,
        gap,
        measuredInputs: completeInputs.length,
        inputCount: inputs.length
      };
    }

    const measured = {};
    mage.forEach((comp) => { measured[comp.id] = measure(comp); });

    const tracks = catalog.tracks.map((track) => {
      const gates = [];
      const index = {};
      track.jobs.forEach((job) => {
        job.gates.forEach((gate) => {
          if (!index[gate.id]) {
            index[gate.id] = { ...measured[gate.id], levels: [] };
            gates.push(index[gate.id]);
          }
          const group = index[gate.id];
          let level = group.levels.find((row) => row.min === gate.min);
          if (!level) {
            level = { min: gate.min, jobs: [] };
            group.levels.push(level);
          }
          level.jobs.push({
            afsc: job.afsc,
            title: job.title,
            detail: job.detail,
            also: job.gates
              .filter((other) => other.id !== gate.id)
              .map((other) => `${byCode[other.id].name} ${other.min}`)
          });
        });
      });
      return { id: track.id, name: track.name, summary: track.summary, gates };
    });

    return {
      asOf: catalog.asOf,
      directory: catalog.directory,
      sourceUrl: catalog.sourceUrl,
      pass,
      tracks
    };
  }

  function readiness(state, exam) {
    const list = topicMasteryList(state, exam);
    const totalSeen = list.reduce((s, t) => s + t.seen, 0);
    const passLine = spec(exam).pass;
    if (!totalSeen) return { pct: 0, label: "Not started", ready: false };
    const weight = list.reduce((s, t) => s + t.weight, 0) || 1;
    const avg = list.reduce((s, t) => s + t.p * t.weight, 0) / weight;
    const last = [...state.history].reverse().find((h) => h.exam === exam && h.mode === "full");
    let label = "Foundation";
    if (avg >= 0.85 && last && last.pct >= passLine) label = "Strong practice";
    else if (avg >= 0.72) label = "Building well";
    else if (avg >= 0.55) label = "Building";
    return { pct: avg, label, ready: false };
  }

  function reset() {
    localStorage.removeItem(KEY);
    return defaultState();
  }

  global.Engine = {
    KEY,
    STUDY_N,
    load, save, reset, bank, byId, topicsFor, spec, plan,
    startExam, grade, commitExam, studyDeck, recordStudy, clipsFor,
    topicMasteryList, weakTopics, workList, readiness, attempts, scramble, shuffle,
    careerSnapshot
  };
})(window);
