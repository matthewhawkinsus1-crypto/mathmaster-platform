// THE RESTROOM PASS, STEP 3: THE STUDENT'S SIDE (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.2 to
// 2.4, 11 and 12, step 3).
//
//   1. Nothing joins a first load: no module whose name says restroomPass, RestroomPass or hallPass is reached
//      statically from the sign-in page, the student's first load or the teacher's (the closure test of section 11).
//   2. The starter: RESTROOM_PASS_MAY_ASK is false, written inline in WorkAtAGlance.jsx, and the only way to the pass
//      is an import() inside `if (RESTROOM_PASS_MAY_ASK)`: with it false, no call and no fetch.
//   3. Each state's model (src/platform/restroomPass/studentPassModel.js): from the server's answer, the live ticket
//      and line, and what the student is doing, the card shows #775's state with its words, ending with the in-person
//      line, and the buttons that do what they say.
//   4. The student's own passes this school year (item 4; the owner's answer to N10): through listMyRestroomPasses,
//      which step 2 built, in its own chunk fetched only when the student asks; date, period, time out and pass or
//      emergency; no total, no count and no comparison.
// The browser journeys, the pictures and the accessibility checks are tests/browser/restroomPassStudent.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { IN_PERSON_LINE, STUDENT_STATES, studentPassWords } from '../../functions/shared/restroomPass.mjs';
import { HISTORY_WORDS, studentPassCard, studentPassHistory, windowNow } from '../../src/platform/restroomPass/studentPassModel.js';
import { OFF_KEPT_MS, startRestroomPass } from '../../src/platform/restroomPass/restroomPassStart.js';
import { firstLoadGraph, repo, signInGraph, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';

/* ------------------------------------------------------------------ 1. nothing in a first load */

test('no first load reaches a module of the pass: sign-in, the student\'s Home and the teacher\'s Home', () => {
  const PASS = /restroomPass|RestroomPass|hallPass/;
  for (const [name, graph] of [['signIn', signInGraph()], ['studentHome', firstLoadGraph()], ['teacherHome', teacherFirstLoadGraph()]]) {
    const reached = [...graph.keys()].filter((file) => PASS.test(path.basename(file)));
    assert.deepEqual(reached, [], `${name} reaches the pass`);
    assert.ok(graph.size > 20, `${name}: the walk found its modules (${graph.size})`);
  }
  // The walk itself sees the starter's file (later, through StudentDashboardView's lazy import), not its import().
  const studentFiles = [...firstLoadGraph().keys()].map((file) => path.relative(repo, file));
  assert.ok(!studentFiles.includes('src/components/student/WorkAtAGlance.jsx'), 'WorkAtAGlance stays a later chunk');
  assert.ok(studentFiles.includes('src/components/student/StudentDashboardView.jsx'));
});

/* ------------------------------------------------------------------ 2. the starter */

test('the starter: RESTROOM_PASS_MAY_ASK is false, inline, and the pass is reached only through an import() inside it', () => {
  const source = readFileSync(path.join(repo, 'src/components/student/WorkAtAGlance.jsx'), 'utf8');
  assert.match(source, /^const RESTROOM_PASS_MAY_ASK = false;$/m, 'as shipped: no device asks the server');
  assert.equal(source.match(/RESTROOM_PASS_MAY_ASK = /g).length, 1, 'one copy, written here');
  // No static import of anything of the pass; one import(), inside the constant's branch.
  assert.doesNotMatch(source, /^import[^;]*restroomPass/im);
  const branch = source.slice(source.indexOf('if (RESTROOM_PASS_MAY_ASK) {'));
  assert.ok(source.includes('if (RESTROOM_PASS_MAY_ASK) {'), 'the branch');
  assert.match(branch.slice(0, branch.indexOf('}')), /import\('\.\.\/\.\.\/platform\/restroomPass\/restroomPassStart\.js'\)/);
  assert.equal(source.match(/import\('/g).length, 1, 'the only dynamic import in the file');
  // The starter is drawn whatever else the row draws: before the glance's own early answer.
  assert.match(source, /<RestroomPassStarter \/>\s*\{glance\}/);
  // The card's chunk is fetched only when the server says "on" (restroomPassStart.js).
  const start = readFileSync(path.join(repo, 'src/platform/restroomPass/restroomPassStart.js'), 'utf8');
  assert.ok(start.indexOf("if (answer?.on !== true)") < start.indexOf("import('../../components/student/restroomPass/RestroomPassCard.jsx')"));
});

/* ------------------------------------------------------------------ 3. each state's model */

const NOW = Date.parse('2027-01-11T15:30:00.000Z');
const iso = (offsetMinutes) => new Date(NOW + offsetMinutes * 60_000).toISOString();
const base = (extra = {}) => ({
  on: true, window: 'open', opensAt: iso(-10), closesAt: iso(40), endsAt: iso(60), noPassStartMinutes: 20, noPassEndMinutes: 10,
  nextWeekStarts: '2027-01-18', waiting: 0, classId: 'C1', at: iso(0), ...extra,
});
const show = (answer, live = {}) => studentPassCard({ answer, nowMs: NOW, ...live });
const ids = (shown) => shown.actions.map((action) => action.id);

test('every state ends with the in-person line, and each card is studentPassWords\' words exactly', () => {
  const cases = [
    [base({ window: 'notInSession' }), {}, 'S1', ['confirmEmergency']],
    [base({ window: 'beforeOpen', opensAt: iso(5) }), {}, 'S2', ['request', 'confirmEmergency']],
    [base({ window: 'afterClose' }), {}, 'S3', ['confirmEmergency']],
    [base({ window: 'noPassPeriod' }), {}, 'S4', ['confirmEmergency']],
    [base({ window: 'tooShort' }), {}, 'S5', ['confirmEmergency']],
    [base(), {}, 'S6', ['request', 'confirmEmergency']],
    [base({ waiting: 3 }), { board: { waiting: ['a', 'b', 'c'] } }, 'S7', ['request', 'confirmEmergency']],
    [base({ ticket: { status: 'waiting', lineToken: 'c' }, requestId: 'r' }), { board: { waiting: ['a', 'b', 'c'] } }, 'S8', ['leave', 'confirmEmergency']],
    [base({ ticket: { status: 'waiting', lineToken: 'a' }, requestId: 'r' }), { board: { waiting: ['a', 'b'] } }, 'S9', ['leave', 'confirmEmergency']],
    [base({ ticket: { status: 'out', goAt: iso(-3) }, requestId: 'r' }), {}, 'S10', ['back']],
    [base({ ticket: { status: 'backClaimed', goAt: iso(-3) }, requestId: 'r' }), {}, 'S11', []],
    [base({ ticket: { status: 'notNow', lineToken: 'a' }, requestId: 'r' }), { board: { waiting: ['a'] } }, 'S12', ['leave', 'confirmEmergency']],
    [base({ passesLeftThisWeek: 0, weeklyLimit: 2 }), {}, 'S13', ['confirmEmergency']],
    [base(), { ui: { confirmingEmergency: true } }, 'S16', ['emergency', 'cancel']],
    [base({ ticket: { status: 'out', goAt: iso(0) }, requestId: 'r' }), { ui: { emergency: true } }, 'S17', ['back']],
    [base({ window: 'closedToday' }), {}, 'S19', ['confirmEmergency']],
    [{ on: true, state: 'S20' }, {}, 'S20', []],
    [base({ window: 'timesUnknown' }), {}, 'S21', ['request', 'confirmEmergency']],
    [base({ passes: ['gold', 'bronze'], usableTiers: ['gold', 'bronze'] }), { ui: { choosingTier: true } }, 'S22', ['request', 'request', 'cancel']],
    [base({ passes: [], usableTiers: [] }), {}, 'S23', ['confirmEmergency']],
    [base({ passes: ['bronze'], usableTiers: [] }), {}, 'S24', ['confirmEmergency']],
    [base({ window: 'beforeOpen', opensAt: iso(5), ticket: { status: 'waiting', lineToken: 'a' }, requestId: 'r' }), { board: { waiting: ['a'] } }, 'S25', ['leave', 'confirmEmergency']],
    [base(), { ui: { closed: true } }, 'S26', []],
  ];
  const seen = new Set();
  for (const [answer, live, state, actions] of cases) {
    const shown = show(answer, live);
    assert.equal(shown.state, state, `${state}: ${JSON.stringify(answer).slice(0, 80)}`);
    assert.equal(shown.lines.at(-1), IN_PERSON_LINE, state);
    assert.deepEqual(ids(shown), actions, state);
    assert.deepEqual(shown.actions.map((action) => action.label), [...studentPassWords(state, valuesOf(shown, state)).buttons], state);
    assert.doesNotMatch(`${shown.title} ${shown.lines.join(' ')}`, /\{|undefined|NaN|denied/i, `${state} reads cleanly`);
    seen.add(state);
  }
  // S14 and S15 are not states of their own in the words; S18 and S27 (closed at the bell) need the server to close a
  // request when class ends, which step 2's job does only that night: not reachable yet, and never shown by guess.
  assert.deepEqual(STUDENT_STATES.filter((state) => !seen.has(state)), ['S18', 'S27']);
});
// Placeholder values for every state's words; only S22's buttons depend on them (the passes the card offers).
const valuesOf = (shown, state) => ({
  minutes: 0, startMinutes: 0, endMinutes: 0, minutesLeft: 0, waiting: 0, place: 0, startedAt: '', limit: 0, nextDay: '', choices: '', tier: '',
  higher: state === 'S22' ? shown.actions[0].label.slice(4) : '', lower: state === 'S22' ? shown.actions[1].label.slice(4) : '',
});

test('the words carry the values: minutes to open, place in line, the limit and the day, the time the pass began', () => {
  assert.equal(show(base({ window: 'beforeOpen', opensAt: iso(5) })).title, 'Passes open in 5 min.');
  assert.equal(show(base({ window: 'beforeOpen', opensAt: iso(5) })).lines[0], 'No passes in the first 20 minutes of class. You can get in line now.');
  assert.equal(show(base({ window: 'afterClose' })).lines[0], 'No passes in the last 10 minutes. Class ends in 60 min.');
  const s7 = show(base({ waiting: 3 }), { board: { waiting: ['a', 'b', 'c'] } });
  assert.equal(s7.lines[0], '3 people are waiting. You would be number 4.');
  assert.deepEqual(s7.line, { count: 3, place: 4, yours: false });
  const s8 = show(base({ ticket: { status: 'waiting', lineToken: 'c' }, requestId: 'r' }), { board: { waiting: ['a', 'b', 'c'] } });
  assert.equal(s8.title, 'You are number 3 in line.');
  assert.deepEqual(s8.line, { count: 3, place: 3 });
  assert.equal(show(base({ passesLeftThisWeek: 0, weeklyLimit: 2 })).title, 'You have used your 2 passes this week.');
  assert.equal(show(base({ passesLeftThisWeek: 0, weeklyLimit: 2 })).lines[0], 'New passes start Monday. If you need to go, ask your teacher.');
  assert.match(show(base({ ticket: { status: 'out', goAt: '2027-01-11T15:27:00.000Z' }, requestId: 'r' })).lines[0], /^Your pass started at \d{1,2}:27 [AP]M\. Come straight back\.$/);
  assert.equal(show(base({ passes: ['silver'], usableTiers: [] })).title, 'You have used your pass for this week.');
  assert.equal(show(base({ passes: ['silver'], usableTiers: [] })).lines[0], 'You can use your Silver pass next week. If you need to go, ask your teacher.');
});

test('the line is numbers only, and a marked student\'s card is an unmarked student\'s in a class with no limit', () => {
  const s7 = show(base({ waiting: 2 }), { board: { waiting: ['tok-x', 'tok-y'] } });
  assert.doesNotMatch(JSON.stringify(s7), /tok-/, 'no token reaches the card');
  // The server sends a marked student no limit and no passes (restroomPassStep2.test.mjs); the card then reads exactly
  // as a class with no limit, whatever the class's limit is.
  assert.equal(show(base()).state, 'S6');
  assert.notEqual(show(base({ passesLeftThisWeek: 0, weeklyLimit: 3 })).state, 'S6', 'an unmarked student at the limit is told');
});

test('the buttons: Ask to go uses the best pass held, two passes open the choice, and Emergency always confirms first', () => {
  const one = show(base({ passes: ['silver'], usableTiers: ['silver'] }));
  assert.deepEqual(one.actions[0], { id: 'request', tone: 'primary', label: 'Ask to go', tier: 'silver' });
  const two = show(base({ passes: ['gold', 'bronze'], usableTiers: ['bronze', 'gold'] }));
  assert.equal(two.actions[0].id, 'chooseTier');
  const choice = show(base({ passes: ['gold', 'bronze'], usableTiers: ['bronze', 'gold'] }), { ui: { choosingTier: true } });
  assert.equal(choice.lines[0], 'You have a Gold pass and a Bronze pass.');
  assert.deepEqual(choice.actions.map(({ label, tier }) => [label, tier ?? null]), [['Use Gold', 'gold'], ['Use Bronze', 'bronze'], ['Cancel', null]]);
  for (const answer of [base(), base({ window: 'notInSession' }), base({ passesLeftThisWeek: 0, weeklyLimit: 1 }), base({ ticket: { status: 'waiting', lineToken: 'a' }, requestId: 'r' })]) {
    const emergency = show(answer, { board: { waiting: ['a'] } }).actions.find((action) => action.label === 'Emergency');
    assert.equal(emergency.id, 'confirmEmergency', 'one confirm before an Emergency pass');
  }
  assert.equal(show(base(), { ui: { confirmingEmergency: true } }).actions[0].id, 'emergency');
});

test('the window follows the server\'s clock: passes open, close and class ends without asking again', () => {
  const before = base({ window: 'beforeOpen', opensAt: iso(5), closesAt: iso(40) });
  assert.equal(windowNow(before, NOW), 'beforeOpen');
  assert.equal(windowNow(before, NOW + 5 * 60_000), 'open');
  assert.equal(windowNow(base(), NOW + 40 * 60_000), 'afterClose');
  assert.equal(windowNow(base(), NOW + 60 * 60_000), 'notInSession');
  assert.equal(studentPassCard({ answer: before, nowMs: NOW + 6 * 60_000 }).state, 'S6');
});

test('no card when the pass is not on for the student', () => {
  assert.equal(studentPassCard({ answer: null }), null);
  assert.equal(studentPassCard({ answer: { on: false } }), null);
});

/* ------------------------------------------------------------------ 4. the student's own passes */

const PASSES = [
  { date: '2027-01-11', period: 'Period 3', start: '2027-01-11T15:20:00.000Z', end: '2027-01-11T15:24:00.000Z', minutes: 4, emergency: false },
  { date: '2027-01-08', period: 'Period 3', start: '2027-01-08T15:20:00.000Z', end: '2027-01-08T15:21:00.000Z', minutes: 1, emergency: true },
  { date: '2027-01-07', period: 'Period 5', start: '2027-01-07T18:00:00.000Z', end: '2027-01-07T18:00:20.000Z', minutes: 0, emergency: false },
  { date: '2027-01-11', period: 'Period 6', start: '2027-01-11T19:00:00.000Z', end: null, minutes: null, emergency: false },
];

test('the student\'s own passes: one row a pass, in the server\'s order, date, period, time out and type only', () => {
  const shown = studentPassHistory(PASSES);
  assert.equal(shown.title, 'My passes this school year');
  assert.equal(shown.empty, null);
  assert.deepEqual(shown.rows.map(({ key, ...row }) => row), [
    { date: 'Mon, Jan 11', period: 'Period 3', minutes: '4 minutes', kind: 'Pass' },
    { date: 'Fri, Jan 8', period: 'Period 3', minutes: '1 minute', kind: 'Emergency' },
    { date: 'Thu, Jan 7', period: 'Period 5', minutes: 'Under 1 minute', kind: 'Pass' },
    { date: 'Mon, Jan 11', period: 'Period 6', minutes: 'Still open', kind: 'Pass' },
  ]);
  assert.equal(new Set(shown.rows.map((row) => row.key)).size, PASSES.length, 'each row its own key');
  // Nothing measured: no total, count, average, limit or comparison anywhere in what is shown.
  assert.deepEqual(Object.keys(shown).sort(), ['empty', 'rows', 'title']);
  const words = JSON.stringify({ shown, HISTORY_WORDS });
  assert.doesNotMatch(words, /total|average|count|limit|left|more than|less than|others|class/i);
  // No pass, and odd rows, still read plainly.
  assert.deepEqual(studentPassHistory([]), { title: 'My passes this school year', empty: 'You have no passes this school year.', rows: [] });
  assert.equal(studentPassHistory(undefined).empty, 'You have no passes this school year.');
  assert.deepEqual(studentPassHistory([{ date: 'x', period: '', end: 'y', minutes: null }]).rows.map(({ key, ...row }) => row),
    [{ date: 'Date not recorded', period: 'Period not recorded', minutes: 'Time not recorded', kind: 'Pass' }]);
});

test('the list comes through listMyRestroomPasses, in its own chunk, asked for only when the student presses', () => {
  const read = (file) => readFileSync(path.join(repo, file), 'utf8');
  assert.match(read('src/platform/restroomPass/restroomPassClient.js'), /history: \(\) => call\('listMyRestroomPasses'\)/);
  const card = read('src/components/student/restroomPass/RestroomPassCard.jsx');
  assert.match(card, /const RestroomPassHistory = lazy\(\(\) => import\('\.\/RestroomPassHistory\.jsx'\)\);/);
  assert.doesNotMatch(card, /^import[^;]*RestroomPassHistory/m, 'never a static import');
  assert.doesNotMatch(card, /client\.history/, 'the card itself never asks');
  assert.match(card, /\{historyOpen && \(\s*<Suspense fallback=\{[^\n]*\}>\s*<RestroomPassHistory client=\{client\} \/>/, 'drawn only when opened');
  assert.match(card, /const \[historyOpen, setHistoryOpen\] = useState\(false\);/, 'closed until pressed');
  const history = read('src/components/student/restroomPass/RestroomPassHistory.jsx');
  assert.equal(history.match(/client\.history\(\)/g).length, 1, 'one ask, when shown');
  // The heading is the title, nothing else: no count beside it (audit two's M on "My passes this school year (4)").
  assert.match(history, /<h3 id="mm-restroom-pass-history-title"[^>]*>\{HISTORY_WORDS\.title\}<\/h3>/);
  assert.doesNotMatch(history, /\.length/, 'nothing in the list is counted');
  // No other function, rule or index: step 2's function 5 serves it.
  assert.match(read('functions/restroomPassFunctions.js'), /exports\.listMyRestroomPasses = onCall/);
});

/* ------------------------------------------------------------------ 5. audit two's pins (step 3's read) */

test('an "off" answer is kept for an hour on the device: one call, then none until the hour is out', async () => {
  const stored = new Map();
  const storage = { getItem: (key) => (stored.has(key) ? stored.get(key) : null), setItem: (key, value) => stored.set(key, String(value)) };
  const hadWindow = 'window' in globalThis;
  const before = globalThis.window;
  globalThis.window = { sessionStorage: storage };
  try {
    let calls = 0;
    const off = { callerDistrict: async () => 'district-a', state: async () => { calls += 1; return { on: false }; } };
    assert.equal(OFF_KEPT_MS, 60 * 60 * 1000);
    assert.equal(await startRestroomPass({ client: off, nowMs: NOW }), null);
    assert.equal(calls, 1, 'asked once');
    assert.equal(stored.get('mm.restroomPass.offUntil'), String(NOW + OFF_KEPT_MS));
    assert.equal(await startRestroomPass({ client: off, nowMs: NOW + OFF_KEPT_MS - 1 }), null);
    assert.equal(calls, 1, 'not asked again within the hour');
    assert.equal(await startRestroomPass({ client: off, nowMs: NOW + OFF_KEPT_MS }), null);
    assert.equal(calls, 2, 'asked again once the hour is out');
    // A failed ask keeps nothing: the next Home asks again.
    stored.clear();
    const failing = { callerDistrict: async () => 'district-a', state: async () => { calls += 1; throw new Error('offline'); } };
    assert.equal(await startRestroomPass({ client: failing, nowMs: NOW }), null);
    assert.equal(stored.size, 0);
    // The district's own switch off: the server refuses with districtFeatureOff 'restroomPass'. Kept the hour, as "off".
    stored.clear();
    const refusal = (feature) => Object.assign(new Error('This is not turned on for your district.'), { code: 'functions/failed-precondition', details: { districtFeatureOff: feature } });
    const switchedOff = { callerDistrict: async () => 'district-a', state: async () => { calls += 1; throw refusal('restroomPass'); } };
    let asked = calls;
    assert.equal(await startRestroomPass({ client: switchedOff, nowMs: NOW }), null);
    assert.equal(stored.get('mm.restroomPass.offUntil'), String(NOW + OFF_KEPT_MS), 'the switch-off refusal is kept the hour');
    assert.equal(await startRestroomPass({ client: switchedOff, nowMs: NOW + OFF_KEPT_MS - 1 }), null);
    assert.equal(calls, asked + 1, 'not asked again within the hour');
    // Another feature's refusal, or any other failure, keeps nothing.
    stored.clear();
    const otherSwitch = { callerDistrict: async () => 'district-a', state: async () => { calls += 1; throw refusal('disciplineTracker'); } };
    await startRestroomPass({ client: otherSwitch, nowMs: NOW });
    assert.equal(stored.size, 0, 'another switch\'s refusal keeps nothing');
    const plainFailure = { callerDistrict: async () => 'district-a', state: async () => { calls += 1; throw Object.assign(new Error('internal'), { code: 'functions/internal' }); } };
    await startRestroomPass({ client: plainFailure, nowMs: NOW });
    assert.equal(stored.size, 0, 'a plain failure keeps nothing');
    // A sign-in that carries no district: nothing is asked or read, the card stays off, and nothing is kept.
    stored.clear();
    let askedWithout = 0;
    const noDistrict = { callerDistrict: async () => '', state: async () => { askedWithout += 1; return { on: true }; } };
    assert.equal(await startRestroomPass({ client: noDistrict, nowMs: NOW }), null);
    assert.equal(askedWithout, 0, 'no call');
    assert.equal(stored.size, 0, 'nothing kept');
    // Without storage, every Home asks: one more call, never a wrong answer.
    globalThis.window = { sessionStorage: { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } } };
    asked = calls;
    await startRestroomPass({ client: off, nowMs: NOW });
    await startRestroomPass({ client: off, nowMs: NOW + 1 });
    assert.equal(calls, asked + 2);
  } finally {
    if (hadWindow) globalThis.window = before; else delete globalThis.window;
  }
});

test('Escape never ends the pass: the timer\'s dialog does not close on Escape, and only "I\'m back" calls back', () => {
  const timer = readFileSync(path.join(repo, 'src/components/student/restroomPass/RestroomPassTimer.jsx'), 'utf8');
  assert.match(timer, /<Dialog[^>]*closeOnEscape=\{false\}/);
  assert.doesNotMatch(timer, /onKeyDown|keydown|addEventListener/, 'no key handler of its own');
  const card = readFileSync(path.join(repo, 'src/components/student/restroomPass/RestroomPassCard.jsx'), 'utf8');
  assert.equal(card.match(/client\.back\(/g).length, 1, 'one way to say "I\'m back"');
  assert.match(card, /action\.id === 'back'\) \{\s*await client\.back\(requestId\);/);
  // The browser journey presses Escape on the timer and checks nothing changed (tests/browser/restroomPassStudent.mjs).
  assert.match(readFileSync(path.join(repo, 'tests/browser/restroomPassStudent.mjs'), 'utf8'), /keyboard\.press\('Escape'\)/);
});

test('after a reload an Emergency pass still shows as Emergency, from the server\'s answer', () => {
  const out = { ticket: { status: 'out', goAt: iso(-2) }, requestId: 'r' };
  assert.equal(show(base({ ...out, emergency: true })).state, 'S17', 'the answer says Emergency: the teacher has been told');
  assert.equal(show(base({ ...out, emergency: false })).state, 'S10');
  assert.equal(show(base(out)).state, 'S10');
  assert.equal(show(base({ ...out, emergency: false }), { ui: { emergency: true } }).state, 'S17', 'just taken on this screen');
  const words = studentPassWords('S17');
  const shown = show(base({ ...out, emergency: true }));
  assert.equal(shown.title, words.title);
  assert.deepEqual(shown.lines, words.lines);
});

test('the browser journeys run in CI: the student runtime browser workflow, in its area', () => {
  const workflow = readFileSync(path.join(repo, '.github/workflows/student-runtime-browser-gates.yml'), 'utf8');
  assert.match(workflow, /\n {2}restroom-pass-student:\n/);
  assert.match(workflow, /run: node tests\/browser\/restroomPassStudent\.mjs/);
  const areas = readFileSync(path.join(repo, 'scripts/lib/ciAreas.mjs'), 'utf8');
  const area = areas.slice(areas.indexOf("'student-runtime-browser-gates': ["));
  const list = area.slice(0, area.indexOf('\n  ],'));
  for (const pattern of ["'src/**'", "'functions/shared/**'", "'tests/browser/restroomPass*'", "'tests/browser/accessibilityAudit.mjs'", "'tests/browser/support/touchEmulation*'"]) {
    assert.ok(list.includes(pattern), `the area has ${pattern}`);
  }
});
