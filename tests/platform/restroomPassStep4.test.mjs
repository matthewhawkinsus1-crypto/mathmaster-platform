// THE RESTROOM PASS, STEP 4: THE TEACHER'S SIDE (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.1, 11
// and 12, step 4), R-CLOSE, and the owner's T1 to T4 of 2026-12-18 (the class settings, the server's clock for the
// strip, and the yearly "Still applies?"), which are new fields on the teacher's restroomPassState answer only.
//
//   1. Nothing joins a first load: no first load reaches the teacher's starter's chunk, the strip or its model.
//   2. The starter: RESTROOM_PASS_TEACHER_MAY_ASK is false, written inline in RestroomPassTeacherStarter.jsx (drawn by DistrictConnectorBridges.jsx), equal to
//      the student's RESTROOM_PASS_MAY_ASK, and the only way to the pass is an import() inside its branch.
//   3. The strip's model: quiet, one out, a line (amber), an Emergency (red); Names off draws no name anywhere; the
//      browser tab never carries a name.
//   4. The teacher's start: an "off" answer, the district's own switch-off refusal, or no class on, kept the hour;
//      the quiet strip when a class may be turned on (T1).
//   5. The class settings form: every choice it offers is one the server accepts (T1, T2); the clock is the server's (T3).
// The browser journeys, the pictures and the accessibility checks are tests/browser/restroomPassTeacher.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import {
  classSettingsForm, clockOf, localDateKey, policyFromForm, refusalWords, shortName, skewOf, teacherStrip, todayChoiceOf,
} from '../../src/platform/restroomPass/teacherPassModel.js';
import { classPolicyProblems } from '../../functions/shared/restroomPass.mjs';
import { OFF_KEPT_MS, startRestroomPassForTeacher } from '../../src/platform/restroomPass/restroomPassStart.js';
import { firstLoadGraph, repo, signInGraph, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';

const read = (file) => readFileSync(path.join(repo, file), 'utf8');

/* ------------------------------------------------------------------ 1. nothing in a first load */

test('no first load reaches the teacher\'s side: the bridges\' chunk, the strip or its model', () => {
  const later = ['src/app/teacher/DistrictConnectorBridges.jsx', 'src/app/teacher/RestroomPassTeacherStarter.jsx', 'src/components/teacher/restroomPass/RestroomPassStrip.jsx', 'src/platform/restroomPass/teacherPassModel.js', 'src/platform/restroomPass/restroomPassStart.js'];
  for (const [name, graph] of [['signIn', signInGraph()], ['studentHome', firstLoadGraph()], ['teacherHome', teacherFirstLoadGraph()]]) {
    const files = [...graph.keys()].map((file) => path.relative(repo, file));
    assert.ok(files.length > 20, `${name}: the walk found its modules`);
    for (const file of later) assert.ok(!files.includes(file), `${name} reaches ${file}`);
  }
  // The bridges are their own chunk, mounted on every teacher screen in both views.
  assert.match(read('src/app/lazyScreens.js'), /DistrictConnectorBridges = lazy\(\(\) => import\('\.\.\/app\/teacher\/DistrictConnectorBridges\.jsx'\)\)/);
  assert.equal(read('src/app/teacher/TeacherWorkspace.jsx').match(/\{connectorBridges\}/g).length, 2, 'drawn in both returns (classic and new view)');
});

/* ------------------------------------------------------------------ 2. the starter */

test('the teacher\'s starter: RESTROOM_PASS_TEACHER_MAY_ASK false, inline, equal to the student\'s, and the pass only through an import() inside it', () => {
  // The starter is its own small file, drawn by the bridges (which keep no state: appShellSplit.test.mjs).
  const holder = read('src/app/teacher/DistrictConnectorBridges.jsx');
  assert.match(holder, /^import RestroomPassTeacherStarter from '\.\/RestroomPassTeacherStarter\.jsx';$/m);
  assert.match(holder, /return <RestroomPassTeacherStarter classes=\{classes\} students=\{students\} \/>;/);
  assert.doesNotMatch(holder, /restroomPass\/|import\('/, 'the holder reaches the pass only through the starter');
  const bridges = read('src/app/teacher/RestroomPassTeacherStarter.jsx');
  const student = read('src/components/student/WorkAtAGlance.jsx');
  const constant = (source, name) => source.match(new RegExp(`^const ${name} = (true|false);$`, 'm'))?.[1];
  assert.equal(constant(bridges, 'RESTROOM_PASS_TEACHER_MAY_ASK'), 'false', 'as shipped: no teacher\'s device asks the server');
  assert.equal(constant(bridges, 'RESTROOM_PASS_TEACHER_MAY_ASK'), constant(student, 'RESTROOM_PASS_MAY_ASK'), 'the two starters\' constants are equal: both turn in one release');
  assert.equal(bridges.match(/RESTROOM_PASS_TEACHER_MAY_ASK = /g).length, 1);
  assert.doesNotMatch(bridges, /^const RESTROOM_PASS_MAY_ASK\b|\(RESTROOM_PASS_MAY_ASK\)/m, 'the student\'s name is not declared or read here (the switch ledger lists each constant once)');
  assert.doesNotMatch(bridges, /^import[^;]*restroomPass/im, 'no static import of the pass');
  const branch = bridges.slice(bridges.indexOf('if (RESTROOM_PASS_TEACHER_MAY_ASK) {'));
  assert.ok(bridges.includes('if (RESTROOM_PASS_TEACHER_MAY_ASK) {'), 'the branch');
  assert.match(branch.slice(0, branch.indexOf('}')), /import\('\.\.\/\.\.\/platform\/restroomPass\/restroomPassStart\.js'\)/);
  assert.equal(bridges.match(/import\('/g).length, 1, 'the only dynamic import in the file');
  // The strip's chunk is fetched only when the answer names a class with the pass on.
  const start = read('src/platform/restroomPass/restroomPassStart.js');
  assert.equal(start.match(/import\('\.\.\/\.\.\/components\/teacher\/restroomPass\/RestroomPassStrip\.jsx'\)/g).length, 1, 'one place fetches the strip');
  const teacher = start.slice(start.indexOf('export const startRestroomPassForTeacher'));
  const fetched = teacher.indexOf('await loadStrip()');
  const refused = teacher.indexOf('if (!onClasses.length && !closingClasses.length && !mayTurnOn)');
  assert.ok(refused > 0 && fetched > refused, 'the strip is fetched only after "no class on, nobody out and none may be turned on" has returned');
});

/* ------------------------------------------------------------------ 3. the strip's model */

const NOW = Date.parse('2027-01-11T15:30:00.000Z');
const ago = (minutes) => new Date(NOW - minutes * 60_000).toISOString();
const NAMES = { S1: { firstName: 'Ada', lastName: 'Lovelace' }, S2: { firstName: 'Ben', lastName: 'Okafor' }, S3: { firstName: 'Cy', lastName: 'Young' } };
const pass = (id, studentId, status, extra = {}) => ({ id, classId: 'C1', studentId, status, kind: 'regular', sequence: 1, open: true, ...extra });
const strip = (open, namesOn = true) => teacherStrip({ open, namesById: NAMES, namesOn, nowMs: NOW });

test('the strip: quiet, one out with the time counting up, a line in amber with who is next, an Emergency in red', () => {
  const quiet = strip([]);
  assert.deepEqual([quiet.tone, quiet.summary, quiet.title], ['quiet', 'Nobody is out.', '']);
  const one = strip([pass('r1', 'S1', 'out', { approvedAt: ago(4.5) })]);
  assert.equal(one.tone, 'out');
  assert.equal(one.summary, 'Ada L. is out.');
  assert.equal(one.out[0].clock, '4:30');
  assert.equal(one.title, '1 out');
  const line = strip([
    pass('r1', 'S1', 'out', { approvedAt: ago(2) }),
    pass('r3', 'S3', 'waiting', { sequence: 3 }),
    pass('r2', 'S2', 'notNow', { sequence: 2 }),
  ]);
  assert.equal(line.tone, 'line');
  assert.deepEqual(line.waiting.map((entry) => entry.id), ['r2', 'r3'], 'in the order students asked');
  assert.equal(line.next.id, 'r3', 'Not now is not next');
  assert.equal(line.summary, '1 out · 2 waiting · next: Cy Y.');
  const emergency = strip([pass('r1', 'S1', 'out', { kind: 'emergency', approvedAt: ago(1) }), pass('r2', 'S2', 'waiting')]);
  assert.equal(emergency.tone, 'emergency');
  assert.equal(emergency.summary, 'Emergency: Ada L. went at once. 1 student waiting.');
  // Back pressed by the student: still out, saying so.
  assert.equal(strip([pass('r1', 'S1', 'backClaimed', { approvedAt: ago(5) })]).out[0].backClaimed, true);
});

test('Names off draws no name anywhere on the strip or its line, and the browser tab never carries a name', () => {
  const open = [pass('r1', 'S1', 'out', { kind: 'emergency', approvedAt: ago(3) }), pass('r2', 'S2', 'waiting', { sequence: 2 }), pass('r3', 'S3', 'out', { approvedAt: ago(1) })];
  const off = strip(open, false);
  assert.equal(off.summary, '2 out · 1 waiting');
  assert.ok([...off.out, ...off.waiting].every((entry) => entry.name === null));
  const everything = JSON.stringify(off);
  for (const name of ['Ada', 'Lovelace', 'Ben', 'Okafor', 'Cy', 'Young']) assert.ok(!everything.includes(name), name);
  // The tab's words are numbers only, with names on or off.
  assert.equal(strip(open, true).title, '2 out · 1 waiting');
  assert.equal(off.title, strip(open, true).title);
});

test('R-CLOSE on the strip: a closing class shows only who is out, never its line; with every class closing, the pass is off', () => {
  const open = [pass('r1', 'S1', 'out', { approvedAt: ago(3), classId: 'C2' }), pass('r2', 'S2', 'waiting', { classId: 'C2' }), pass('r3', 'S3', 'waiting', { classId: 'C1' })];
  const mixed = teacherStrip({ open, namesById: NAMES, nowMs: NOW, closing: ['C2'] });
  assert.deepEqual(mixed.out.map((entry) => entry.id), ['r1'], 'the student still out, to mark back');
  assert.deepEqual(mixed.waiting.map((entry) => entry.id), ['r3'], 'only the line of the class that is on');
  const off = teacherStrip({ open: open.filter((entry) => entry.classId === 'C2'), namesById: NAMES, nowMs: NOW, closing: ['C2'], closingOnly: true });
  assert.equal(off.summary, 'The restroom pass is off. Still out: Ada L.');
  assert.equal(off.waiting.length, 0);
  assert.equal(teacherStrip({ open: off.out.length ? [] : [], closing: ['C2'], closingOnly: true, nowMs: NOW }).summary, 'The restroom pass is off. Nobody is out.');
  assert.equal(teacherStrip({ open: open.filter((entry) => entry.classId === 'C2'), namesById: NAMES, nowMs: NOW, closing: ['C2'], closingOnly: true, namesOn: false }).summary, 'The restroom pass is off. Still out: 1.');
});

test('names, clocks and refusals read plainly', () => {
  assert.equal(shortName({ firstName: 'Ada', lastName: 'lovelace' }), 'Ada L.');
  assert.equal(shortName({ firstName: 'Ada' }), 'Ada');
  assert.equal(shortName({}), 'A student');
  assert.equal(clockOf(NOW - 65_000, NOW), '1:05');
  assert.equal(clockOf(NOW + 5_000, NOW), '0:00', 'never negative');
  assert.deepEqual(refusalWords({ message: '2 already out. Approve anyway?', details: { restroomPassOverMax: 2 } }), { overMax: 2, words: '2 already out. Approve anyway?' });
  assert.equal(refusalWords({ message: 'That student has used this week\'s passes.', details: { restroomPassLimit: true } }).overLimit, true);
  assert.equal(refusalWords(null).words, 'That did not go through. Try again.');
});

/* ------------------------------------------------------------------ 4. the teacher's start */

test('the teacher\'s start keeps "off", the district\'s own switch-off refusal and "no class on" for the hour, apart from the student\'s', async () => {
  const stored = new Map();
  const storage = { getItem: (key) => (stored.has(key) ? stored.get(key) : null), setItem: (key, value) => stored.set(key, String(value)) };
  const hadWindow = 'window' in globalThis;
  const before = globalThis.window;
  globalThis.window = { sessionStorage: storage };
  try {
    let calls = 0;
    const answering = (answer) => ({ state: async () => { calls += 1; return answer; } });
    for (const answer of [{ on: false, classes: [] }, { on: true, classes: [] }]) {
      stored.clear();
      const asked = calls;
      assert.equal(await startRestroomPassForTeacher({ client: answering(answer), nowMs: NOW }), null);
      assert.equal(stored.get('mm.restroomPass.teacherOffUntil'), String(NOW + OFF_KEPT_MS), JSON.stringify(answer));
      assert.equal(stored.has('mm.restroomPass.offUntil'), false, 'the student\'s key is untouched');
      assert.equal(await startRestroomPassForTeacher({ client: answering(answer), nowMs: NOW + OFF_KEPT_MS - 1 }), null);
      assert.equal(calls, asked + 1, 'not asked again within the hour');
    }
    stored.clear();
    const refused = { state: async () => { calls += 1; throw Object.assign(new Error('off'), { details: { districtFeatureOff: 'restroomPass' } }); } };
    await startRestroomPassForTeacher({ client: refused, nowMs: NOW });
    assert.equal(stored.get('mm.restroomPass.teacherOffUntil'), String(NOW + OFF_KEPT_MS));
    stored.clear();
    await startRestroomPassForTeacher({ client: { state: async () => { throw new Error('internal'); } }, nowMs: NOW });
    assert.equal(stored.size, 0, 'any other failure keeps nothing');

    // R-CLOSE: with the district's switch off, each of the teacher's classes is read once for a student still out.
    stored.clear();
    const reads = [];
    const offWith = (openByClass) => ({
      state: async () => { throw Object.assign(new Error('off'), { details: { districtFeatureOff: 'restroomPass' } }); },
      callerDistrict: async () => 'district-a',
      readOpenRequests: async (classId, district) => { reads.push(`${classId}@${district}`); return openByClass[classId] || []; },
    });
    const loadStrip = async () => 'Strip';
    const nobody = await startRestroomPassForTeacher({ client: offWith({ C1: [{ status: 'waiting' }] }), nowMs: NOW, classIds: ['C1', 'C2', 'C1'], loadStrip });
    assert.equal(nobody, null, 'nobody out (a waiting request is not out): nothing drawn');
    assert.deepEqual(reads, ['C1@district-a', 'C2@district-a'], 'one read per class, in the sign-in\'s own district');
    assert.equal(stored.get('mm.restroomPass.teacherClosingCheckedUntil'), String(NOW + OFF_KEPT_MS), 'nothing found: kept the hour');
    assert.equal(stored.get('mm.restroomPass.teacherOffUntil'), String(NOW + OFF_KEPT_MS));
    reads.length = 0;
    assert.equal(await startRestroomPassForTeacher({ client: offWith({}), nowMs: NOW + 60_000, classIds: ['C1', 'C2'], loadStrip }), null);
    assert.deepEqual(reads, [], 'within the hour: no read at all');
    stored.clear();
    const found = await startRestroomPassForTeacher({ client: offWith({ C2: [{ status: 'out' }] }), nowMs: NOW, classIds: ['C1', 'C2'], loadStrip });
    assert.equal(found.Strip, 'Strip');
    assert.deepEqual(found.answer.classes, [], 'no class on');
    assert.deepEqual(found.closingClasses, ['C2'], 'the class with a student still out, to mark back');
    assert.equal(stored.size, 0, 'someone out: nothing kept, so the next Home looks again');
    // The district on, one class turned off: the others are read once; the class that is on is not read.
    stored.clear();
    reads.length = 0;
    const mixed = {
      state: async () => ({ on: true, classes: ['C1'] }),
      callerDistrict: async () => 'district-a',
      readOpenRequests: async (classId) => { reads.push(classId); return classId === 'C3' ? [{ status: 'backClaimed' }] : []; },
    };
    const both = await startRestroomPassForTeacher({ client: mixed, nowMs: NOW, classIds: ['C1', 'C2', 'C3'], loadStrip });
    assert.deepEqual(reads, ['C2', 'C3']);
    assert.deepEqual([both.answer.classes, both.closingClasses, both.district], [['C1'], ['C3'], 'district-a']);
    // A sign-in that carries no district: nothing is read (the rules would refuse it), and nothing drawn when no class is on.
    stored.clear();
    reads.length = 0;
    const noDistrict = { ...offWith({ C1: [{ status: 'out' }] }), callerDistrict: async () => '' };
    assert.equal(await startRestroomPassForTeacher({ client: noDistrict, nowMs: NOW, classIds: ['C1'], loadStrip }), null);
    assert.deepEqual(reads, []);
    // The server answers on, but the sign-in carries no district: no strip at all (it could read nothing), nothing kept.
    stored.clear();
    let loaded = 0;
    const onNoLabel = { state: async () => ({ on: true, classes: ['C1'] }), callerDistrict: async () => '', readOpenRequests: async () => { reads.push('read'); return []; } };
    assert.equal(await startRestroomPassForTeacher({ client: onNoLabel, nowMs: NOW, classIds: ['C1', 'C2'], loadStrip: async () => { loaded += 1; return 'Strip'; } }), null);
    assert.equal(loaded, 0, 'the strip\'s chunk is not even fetched');
    assert.deepEqual(reads, []);
    assert.equal(stored.size, 0);
  } finally {
    if (hadWindow) globalThis.window = before; else delete globalThis.window;
  }
});

test('the teacher\'s calls are the step 2 callables, with no new name, input or answer field', () => {
  const client = read('src/platform/restroomPass/restroomPassClient.js');
  const called = [...client.matchAll(/call\('([A-Za-z]+)'/g)].map((match) => match[1]).sort();
  // saveRestroomPassClassPolicy is step 2's function 7, called by the class settings (T1 and T2, the owner's yes of 2026-12-18).
  assert.deepEqual(called, ['decideRestroomPass', 'leaveRestroomPassLine', 'listClassRestroomPasses', 'listMyRestroomPasses', 'markRestroomPassBack', 'requestRestroomPass', 'restroomPassState', 'saveRestroomPassClassPolicy', 'setRestroomPassStudentStatus']);
  const functions = read('functions/restroomPassFunctions.js');
  for (const name of called) assert.match(functions, new RegExp(`exports\\.${name} = onCall`), name);
  // The teacher's decide sends only the inputs decideRestroomPass already reads.
  const decide = client.slice(client.indexOf('decide: ('), client.indexOf('setStudentStatus:'));
  for (const field of [...decide.matchAll(/\b(action|classId|requestId|studentId|approveOverMax|countToLimit)\b/g)].map((match) => match[1])) {
    assert.match(functions, new RegExp(`\\b${field}\\b`), field);
  }
  // The class settings send only the two inputs saveRestroomPassClassPolicy already reads.
  assert.match(client, /saveClassPolicy: \(classId, policy\) => call\('saveRestroomPassClassPolicy', \{ classId: clean\(classId\), policy \}\)/);
  assert.match(functions, /const \{ classId, policy \} = data\(request\);/);
  // The live reads are the two the rules allow the class's current teacher: open requests and marks of one class.
  assert.match(client, /collection\(db, 'restroomPassRequests'\), where\('classId', '==', clean\(classId\)\), where\('open', '==', true\), where\('district', '==', clean\(district\)\)/, 'the open passes, in the sign-in\'s own district (the rules ask it)');
  assert.match(client, /collection\(db, 'restroomPassMarks'\), where\('classId', '==', clean\(classId\)\), where\('district', '==', clean\(district\)\)/, 'the marks, in the sign-in\'s own district');
});

test('the teacher\'s browser journeys run in CI, in the restroom pass job of the student runtime browser workflow', () => {
  const workflow = read('.github/workflows/student-runtime-browser-gates.yml');
  const job = workflow.slice(workflow.indexOf('\n  restroom-pass-student:\n'), workflow.indexOf('\n  response-formats:'));
  assert.match(job, /run: node tests\/browser\/restroomPassTeacher\.mjs/);
  assert.match(job, /tests\/browser\/artifacts\/restroomPassTeacher/);
  assert.match(read('scripts/lib/ciAreas.mjs'), /'tests\/browser\/restroomPass\*'/, 'its files are in the area');
});

test('T4: "Still applies?" is asked only of a mark confirmed for an earlier school year than the server names, never guessed', () => {
  const strip = read('src/components/teacher/restroomPass/RestroomPassStrip.jsx');
  assert.match(strip, /schoolYear=\{answer\?\.schoolYear \?\? null\}/, 'the year comes from the server\'s answer');
  assert.match(strip, /\.filter\(\(mark\) => schoolYear && mark\.confirmedForYear !== schoolYear\)/, 'no year, no question');
  assert.match(strip, /change\(student\.id, 'confirmMark'\)/, 'the confirm is the step 2 action');
  assert.doesNotMatch(strip, /new Date\(\)\.getFullYear|getMonth\(\)/, 'the browser works out no school year of its own');
});

/* ------------------------------------------------------------------ 4. the quiet strip (T1) */

test('T1: with no class on, the strip is drawn quietly only when one of the teacher\'s own classes may be turned on', async () => {
  const stored = new Map();
  const hadWindow = 'window' in globalThis;
  const before = globalThis.window;
  globalThis.window = { sessionStorage: { getItem: (key) => (stored.has(key) ? stored.get(key) : null), setItem: (key, value) => stored.set(key, String(value)) } };
  try {
    const loadStrip = async () => 'Strip';
    const client = (answer, district = 'district-a') => ({ state: async () => answer, callerDistrict: async () => district, readOpenRequests: async () => [] });
    const state = (mayTurnOn) => ({ classId: 'C1', enabled: false, mayTurnOn, why: mayTurnOn ? null : 'The restroom pass is not on for this school.', policy: {} });
    const may = { on: false, classes: [], classStates: [state(true)], allowed: {}, at: new Date(NOW).toISOString() };
    const found = await startRestroomPassForTeacher({ client: client(may), nowMs: NOW, classIds: ['C1'], loadStrip });
    assert.equal(found.Strip, 'Strip');
    assert.deepEqual([found.answer.classes, found.closingClasses], [[], []], 'quiet: no class on, nothing closing');
    assert.equal(stored.has('mm.restroomPass.teacherOffUntil'), false, 'not kept as off: the teacher may turn a class on');
    // No class may be turned on: nothing drawn, kept the hour, as today.
    stored.clear();
    const mayNot = { ...may, classStates: [state(false)] };
    assert.equal(await startRestroomPassForTeacher({ client: client(mayNot), nowMs: NOW, classIds: ['C1'], loadStrip }), null);
    assert.equal(stored.get('mm.restroomPass.teacherOffUntil'), String(NOW + OFF_KEPT_MS));
    // A sign-in with no district: no strip, even for the settings (the lead's ruling: no strip without a district).
    stored.clear();
    assert.equal(await startRestroomPassForTeacher({ client: client(may, ''), nowMs: NOW, classIds: ['C1'], loadStrip }), null);
  } finally {
    if (hadWindow) globalThis.window = before; else delete globalThis.window;
  }
});

/* ------------------------------------------------------------------ 5. the class settings form (T1 to T3) */

const ANSWERED_BOUNDS = { weeklyLimit: [1, 10], maxOutAtOnce: [1, 5], reminderMinutes: [3, 10], longAbsenceMinutes: [8, 20] };
const DISTRICTS = [
  ['a weekly limit allowed, no tiers', { schoolsOn: 'all' }],
  ['no weekly limit, tiers allowed', { schoolsOn: 'all', weeklyLimitAllowed: false, passTiersAllowed: true }],
  ['both allowed', { schoolsOn: 'all', passTiersAllowed: true }],
  ['neither', { schoolsOn: 'all', weeklyLimitAllowed: false }],
];
const allowedOf = (setting) => ({
  weeklyLimitAllowed: setting.weeklyLimitAllowed !== false, passTiersAllowed: setting.passTiersAllowed === true, bounds: ANSWERED_BOUNDS,
  noPassStartMinutes: 0, noPassEndMinutes: 0, noPassPeriods: [],
});

test('T2: every choice the class settings form offers is one the server accepts, in every kind of district', () => {
  const dateKey = '2027-01-11';
  const state = { classId: 'C1', enabled: false, mayTurnOn: true, why: null, policy: { enabled: false, weeklyLimit: null, maxOutAtOnce: 1, reminderMinutes: 5, longAbsenceMinutes: 10, nudgeWaiting: false, passTiers: false, today: null } };
  let checked = 0;
  for (const [label, setting] of DISTRICTS) {
    const allowed = allowedOf(setting);
    for (const period of ['Period 2', 'Homeroom', '']) {
      const form = classSettingsForm({ state, allowed, period });
      assert.equal(form.weeklyLimits === null, !allowed.weeklyLimitAllowed, `${label}: a weekly limit offered only where allowed`);
      assert.equal(form.tiers, allowed.passTiersAllowed, `${label}: tiers offered only where allowed`);
      assert.equal(form.today, period === 'Period 2', `${label}: "today" only for a numbered period`);
      for (const weeklyLimit of [null, ...(form.weeklyLimits || [])]) {
        for (const passTiers of form.tiers ? [false, true] : [false]) {
          for (const maxOutAtOnce of form.maxOut) {
            for (const todayChoice of form.today ? ['usual', 'closed', 'openNow'] : ['usual']) {
              for (const [reminderMinutes, longAbsenceMinutes] of [[form.reminder[0], form.longAbsence.at(-1)], [form.reminder.at(-1), form.longAbsence[0]]]) {
                const draft = { enabled: true, weeklyLimit, passTiers, maxOutAtOnce, reminderMinutes, longAbsenceMinutes, nudgeWaiting: passTiers };
                const policy = policyFromForm({ draft, form, todayChoice, dateKey, period, nowMs: NOW });
                assert.deepEqual(classPolicyProblems(policy, setting), [], `${label} ${JSON.stringify(policy)}`);
                assert.deepEqual(Object.keys(policy).sort(), ['enabled', 'longAbsenceMinutes', 'maxOutAtOnce', 'nudgeWaiting', 'passTiers', 'reminderMinutes', 'today', 'weeklyLimit']);
                checked += 1;
              }
            }
          }
        }
      }
    }
  }
  assert.ok(checked > 1000, `every combination checked (${checked})`);
  // The numbers offered are exactly the answer's bounds: never one past either end.
  const form = classSettingsForm({ state, allowed: allowedOf({}), period: 'Period 2' });
  assert.deepEqual([form.maxOut.at(0), form.maxOut.at(-1), form.reminder.at(0), form.reminder.at(-1), form.longAbsence.at(0), form.longAbsence.at(-1), form.weeklyLimits.at(0), form.weeklyLimits.at(-1)], [1, 5, 3, 10, 8, 20, 1, 10]);
  // A value the form did not offer is never sent: it falls back to the first offered.
  const odd = policyFromForm({ draft: { enabled: true, weeklyLimit: 99, maxOutAtOnce: 9, reminderMinutes: 1, longAbsenceMinutes: 99, passTiers: true }, form, todayChoice: 'usual', dateKey, period: 'Period 2', nowMs: NOW });
  assert.deepEqual(odd, { enabled: true, weeklyLimit: null, maxOutAtOnce: 1, reminderMinutes: 3, longAbsenceMinutes: 8, nudgeWaiting: false, passTiers: false, today: null });
});

test('T1: a class that may not be turned on offers no choice, only its reason; "today" keeps what was stored', () => {
  const allowed = allowedOf({});
  const closed = classSettingsForm({ state: { classId: 'C1', mayTurnOn: false, why: 'The restroom pass is not on for this school.' }, allowed, period: 'Period 2' });
  assert.deepEqual([closed.mayTurnOn, closed.why], [false, 'The restroom pass is not on for this school.']);
  assert.equal(policyFromForm({ draft: { enabled: true }, form: closed, todayChoice: 'usual', dateKey: '2027-01-11', period: 'Period 2', nowMs: NOW }).enabled, false, 'never turned on');
  const open = classSettingsForm({ state: { classId: 'C1', mayTurnOn: true, why: null }, allowed, period: 'Period 2' });
  const stored = { dateKey: '2027-01-11', period: 'Period 2', mode: 'openNow', atMs: NOW - 60_000 };
  assert.equal(todayChoiceOf(stored, { dateKey: '2027-01-11', period: 'Period 2' }), 'openNow');
  assert.equal(todayChoiceOf(stored, { dateKey: '2027-01-12', period: 'Period 2' }), 'usual', 'yesterday\'s choice is not today\'s');
  const base = { draft: { enabled: true, maxOutAtOnce: 1, reminderMinutes: 5, longAbsenceMinutes: 10 }, form: open, stored, dateKey: '2027-01-11', period: 'Period 2', nowMs: NOW };
  assert.deepEqual(policyFromForm({ ...base, todayChoice: 'openNow' }).today, stored, 'unchanged: the moment it was chosen is kept');
  assert.deepEqual(policyFromForm({ ...base, todayChoice: 'closed' }).today, { dateKey: '2027-01-11', period: 'Period 2', mode: 'closed' });
  assert.equal(policyFromForm({ ...base, todayChoice: 'usual' }).today, null);
  assert.equal(localDateKey(Date.UTC(2027, 0, 11, 12)).length, 10);
});

test('T3: the strip\'s time out is worked out on the server\'s clock (the answer\'s at), not the device\'s', () => {
  // The device's clock is five minutes slow; the server says 15:30.
  const deviceNow = NOW - 5 * 60_000;
  const skew = skewOf({ at: new Date(NOW).toISOString() }, deviceNow);
  assert.equal(skew, 5 * 60_000);
  const open = [{ id: 'r1', classId: 'C1', studentId: 'S1', status: 'out', approvedAt: new Date(NOW - 65_000).toISOString() }];
  assert.equal(teacherStrip({ open, nowMs: deviceNow + skew }).out[0].clock, '1:05', 'the server\'s time out');
  assert.equal(skewOf({}, deviceNow), 0, 'no `at`: the device\'s clock');
  const strip = read('src/components/teacher/restroomPass/RestroomPassStrip.jsx');
  assert.match(strip, /teacherStrip\(\{ open, namesById, namesOn, nowMs: nowMs \+ skewMs,/, 'the strip asks its model with the server\'s time');
  assert.match(strip, /setSkewMs\(skewOf\(next\)\)/, 'asked again after a save, the clock follows the new answer');
  // The form's choices come only from the answer: the strip passes classStates and allowed, nothing of its own.
  assert.match(strip, /classStates=\{classStates\} allowed=\{answer\?\.allowed \?\? null\}/);
  assert.match(strip, /client\.saveClassPolicy\(state\.classId, policy\)/);
  assert.doesNotMatch(strip, /localStorage\.setItem\([^)]*[Pp]olicy/, 'nothing of the settings kept in the browser');
});
