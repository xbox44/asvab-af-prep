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

print("smoke ok " + window.BANK.length + " items, repair " + repair.questions.length);
