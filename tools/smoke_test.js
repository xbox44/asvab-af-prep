var window = this;
var localStorage = {
  _d: {},
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem: function (k, v) { this._d[k] = String(v); },
  removeItem: function (k) { delete this._d[k]; }
};

load("js/topics.js");
load("js/bank.js");
load("js/engine.js");

function fail(msg) { throw new Error(msg); }

var state = Engine.load();
if (!window.BANK || window.BANK.length < 140) fail("bank too small: " + (window.BANK && window.BANK.length));

window.BANK.forEach(function (q) {
  if (q.answer < 0 || q.answer > 3) fail(q.id + " bad answer");
  if (q.choices.length !== 4) fail(q.id + " choices");
  var exams = { afqt: 1, technical: 1 };
  if (!exams[q.exam]) fail(q.id + " exam");
  var topics = Engine.topicsFor(q.exam).map(function (t) { return t.id; });
  if (topics.indexOf(q.topic) < 0) fail(q.id + " topic " + q.topic);
  var s = Engine.scramble(q);
  if (s.choices[s.answer] !== q.choices[q.answer]) fail(q.id + " scramble moved the correct text");
  if (q.lockChoices && (s.answer !== q.answer || s.choices.join("|") !== q.choices.join("|"))) {
    fail(q.id + " lockChoices failed");
  }
});

["afqt", "technical"].forEach(function (exam) {
  var weight = Engine.topicsFor(exam).reduce(function (s, t) { return s + t.weight; }, 0);
  if (Math.abs(weight - 1) > 1e-9) fail(exam + " weights " + weight);
  var full = Engine.startExam(state, exam, "full");
  var planned = Engine.plan(exam, "full");
  if (full.questions.length !== planned.n) fail(exam + " full length " + full.questions.length);
  var seen = {};
  full.questions.forEach(function (q) { seen[q.topic] = 1; });
  Engine.topicsFor(exam).forEach(function (t) {
    if (!seen[t.id]) fail(exam + " full missing " + t.id);
  });
  Engine.topicsFor(exam).forEach(function (t) {
    var section = Engine.startExam(state, exam, "section", t.id);
    var want = Engine.plan(exam, "section", t.id);
    if (section.questions.length !== want.n) fail(t.id + " section " + section.questions.length + " != " + want.n);
    if (section.duration !== want.n * t.paceSec * 1000) fail(t.id + " duration");
    section.questions.forEach(function (q) {
      if (q.topic !== t.id) fail(t.id + " leaked " + q.topic);
    });
  });
});

var exam = Engine.startExam(state, "afqt", "full");
exam.questions.forEach(function (q, i) { exam.answers[i] = q.answer; });
var good = Engine.grade(exam);
if (!good.pass || good.hits !== good.total) fail("perfect paper should meet target");
exam.answers = {};
var blank = Engine.grade(exam);
if (blank.pass || blank.hits !== 0) fail("blanks should be wrong");
exam.questions.forEach(function (q, i) { exam.answers[i] = (q.answer + 1) % 4; });
var bad = Engine.grade(exam);
if (bad.pass || bad.hits !== 0) fail("all wrong should miss the target");

var committed = Engine.commitExam(state, exam);
if (committed.hits !== 0) fail("commit");
if (Engine.attempts(state, "afqt") !== 1) fail("attempts");
var deck = Engine.studyDeck(state, "afqt", committed);
if (!deck.items.length) fail("study deck empty");
if (!deck.notes.length) fail("study notes empty");

state = Engine.reset();
if (Engine.plan("afqt", "repair", null, state).n !== 0) fail("repair should wait for a score");
var missed = Engine.startExam(state, "afqt", "section", "wk");
missed.questions.forEach(function (q, i) { missed.answers[i] = (q.answer + 1) % 4; });
Engine.commitExam(state, missed);
var repairPlan = Engine.plan("afqt", "repair", null, state);
if (!repairPlan.n) fail("repair empty after a miss");
if (repairPlan.topics.some(function (t) { return t.id !== "wk"; })) fail("repair included a subtest that was not below target");
var repair = Engine.startExam(state, "afqt", "repair");
if (repair.questions.length !== repairPlan.n) fail("repair length");
repair.questions.forEach(function (q) {
  if (q.topic !== "wk") fail("repair leaked " + q.topic);
});
var strong = Engine.startExam(state, "afqt", "section", "ar");
strong.questions.forEach(function (q, i) { strong.answers[i] = q.answer; });
Engine.commitExam(state, strong);
var still = Engine.plan("afqt", "repair", null, state);
if (still.topics.some(function (t) { return t.id === "ar"; })) fail("on-track subtest leaked into weak areas");

state = Engine.reset();
var before = JSON.stringify(state.mastery);
var emptySnap = Engine.careerSnapshot(state);
if (JSON.stringify(state.mastery) !== before) fail("snapshot wrote mastery");
if (emptySnap.tracks.length !== 2) fail("career tracks");
var flight = emptySnap.tracks[0];
var mech = flight.gates.filter(function (g) { return g.id === "M"; })[0];
if (!mech || mech.levels[0].min !== 60 || mech.status !== "empty" || mech.practice !== null) fail("mechanical 60 empty");
if (!mech.levels[0].jobs.some(function (j) { return j.afsc === "1A1X2"; })) fail("mobility force aviator");
var admin = flight.gates.filter(function (g) { return g.id === "A"; })[0];
var ema = admin.levels[0].jobs.filter(function (j) { return j.afsc === "1A1X8"; })[0];
if (!ema || ema.also.join(" ").indexOf("Mechanical 60") < 0) fail("executive aviator also needs mechanical");
var avionics = emptySnap.tracks[1];
if (avionics.gates.length !== 1 || avionics.gates[0].id !== "E") fail("avionics share electronics");
var mins = avionics.gates[0].levels.map(function (l) { return l.min; }).join(",");
if (mins !== "65,70") fail("avionics minimums " + mins);
if (!avionics.gates[0].levels[1].jobs.some(function (j) { return j.afsc === "2A0X1"; })) fail("test station");

["wk", "pc", "ar", "mk", "gs", "ei", "auto", "shop", "mc"].forEach(function (topic) {
  var examName = ["gs", "ei", "auto", "shop", "mc"].indexOf(topic) >= 0 ? "technical" : "afqt";
  var sec = Engine.startExam(state, examName, "section", topic);
  sec.questions.forEach(function (q, i) { sec.answers[i] = q.answer; });
  Engine.commitExam(state, sec);
});
var readySnap = Engine.careerSnapshot(state);
var readyE = readySnap.tracks[1].gates[0];
if (readyE.status !== "ready") fail("electronics should be ready, got " + readyE.status);
if (readySnap.tracks[0].gates.filter(function (g) { return g.id === "M"; })[0].status !== "ready") {
  fail("mechanical should be ready");
}
var onlyShop = Engine.reset();
var shop = Engine.startExam(onlyShop, "technical", "section", "shop");
shop.questions.forEach(function (q, i) { shop.answers[i] = q.answer; });
Engine.commitExam(onlyShop, shop);
var partial = Engine.careerSnapshot(onlyShop);
var partialM = partial.tracks[0].gates.filter(function (g) { return g.id === "M"; })[0];
if (partialM.status !== "partial") fail("shop alone should leave mechanical partial");
if (partialM.practice != null) fail("partial mechanical should not average a finished input");
if (partialM.startedPractice == null) fail("shop should move mechanical practice");
var asInput = partialM.inputs.filter(function (input) { return input.id === "as"; })[0];
if (asInput.complete) fail("auto and shop both required");
if (!partialM.gap || partialM.gap.id !== "auto") fail("partial auto and shop should drill auto, got " + (partialM.gap && partialM.gap.id));

var fundState = Engine.reset();
var fundPlan = Engine.plan("technical", "fundamentals", null, fundState);
if (fundPlan.n !== 20) fail("fundamentals plan " + fundPlan.n);
var fund = Engine.startExam(fundState, "technical", "fundamentals");
if (fund.questions.length !== 20) fail("fundamentals length " + fund.questions.length);
if (fund.duration !== 1080000) fail("fundamentals clock " + fund.duration);
var fundCounts = { ei: 0, auto: 0, shop: 0, mc: 0 };
fund.questions.forEach(function (q) {
  if (!Object.prototype.hasOwnProperty.call(fundCounts, q.topic)) fail("fundamentals leaked " + q.topic);
  fundCounts[q.topic] += 1;
});
if (fundCounts.ei !== 6 || fundCounts.auto !== 4 || fundCounts.shop !== 4 || fundCounts.mc !== 6) {
  fail("fundamentals counts " + JSON.stringify(fundCounts));
}
var afqtAsFund = Engine.plan("afqt", "fundamentals", null, Engine.reset());
if (afqtAsFund.n !== 32) fail("afqt fundamentals should stay the full form");
var sh01 = window.BANK.filter(function (q) { return q.id === "SH01"; })[0];
if (!sh01 || sh01.choices[sh01.answer] !== "Cross-head tip") fail("SH01 key");
if (sh01.why.toLowerCase().indexOf("crosscut") < 0) fail("SH01 why should name the saw");
var sh01Choices = sh01.choices.join(" ").toLowerCase();
if (sh01Choices.indexOf("crosscut") >= 0 || sh01Choices.indexOf("cross cut") >= 0) fail("SH01 choice labeled crosscut");
if (Engine.clipsFor("shop", { seen: 4, correct: 1 }, { mastery: {} }).length !== 2) fail("shop clips when under target");
if (Engine.clipsFor("shop", { seen: 4, correct: 3 }, { mastery: {} }).length !== 0) fail("shop clips when on target");
if (Engine.clipsFor("gs", { seen: 4, correct: 0 }, { mastery: {} }).length !== 0) fail("no gs clips");
["auto", "shop", "ei", "mc"].forEach(function (id) {
  var list = window.VIDEOS[id] || [];
  if (list.length < 1) fail(id + " missing videos");
  list.forEach(function (clip) {
    if (!/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+/.test(clip.url)) fail(id + " bad url " + clip.url);
  });
});
var missedShop = Engine.reset();
var shopMiss = Engine.startExam(missedShop, "technical", "section", "shop");
shopMiss.questions.forEach(function (q, i) { shopMiss.answers[i] = (q.answer + 1) % 4; });
var shopGrade = Engine.commitExam(missedShop, shopMiss);
var shopDeck = Engine.studyDeck(missedShop, "technical", shopGrade);
var shopNote = (shopDeck.notes || []).filter(function (n) { return n.topic === "shop"; })[0];
if (!shopNote || !shopNote.clips || shopNote.clips.length !== 2) fail("study note should offer shop clips after a miss");

print("smoke ok " + window.BANK.length + " items, repair " + repair.questions.length + ", fundamentals " + fund.questions.length);
