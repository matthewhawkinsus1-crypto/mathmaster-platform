// The backend that fills in the district's Campus Violation Tracker form
// (functions/lib/disciplineFormBatch.js), against a Firestore stand-in and a
// stand-in for Google Forms. Nothing here reaches the real form: a response
// there is a violation on a real student's district record.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { requestDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';

// R7 (knownDistrictsFromRecords on as shipped): nothing here holds a district's record, and these cases measure
// their own subject, not which districts are known: knownDistrictsFromRecords is stood in as off, by name, and
// every assertion is as it was (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is
// measured).
test.after(standInDistrictsFromTheList());

const require = createRequire(import.meta.url);
const { submitDisciplineForms, districtDisciplineForm, newIncidentFormState, SENDING_STALE_MS, MAX_RETRIES } = require('../../functions/lib/disciplineFormBatch.js');
const { withEachDistrict } = require('../../functions/lib/districtRequest.js');

// With requestDistrictFromAccount on (R2, as shipped), the form is read only inside a district's request:
// the scheduled job's pass or a teacher's Send now (functions/disciplineFunctions.js). So every run here goes
// through the scheduled job's own wrapper, as one district's pass. Outside any request: the last tests.
const inAPass = (fn) => withEachDistrict('submitDisciplineFormsOnSchedule', undefined, fn)();

const FORM_PAGE = readFileSync(new URL('./fixtures/campusViolationTrackerForm.html', import.meta.url), 'utf8');
const at = (hhmm, day = '2026-11-30') => Date.parse(`${day}T${hhmm}:00-06:00`);

// ---- a Firestore stand-in: documents, equality queries, getAll, transactions
const fakeDb = (seed) => {
  const store = new Map(Object.entries(seed).flatMap(([collection, docs]) => Object.entries(docs).map(([id, data]) => [`${collection}/${id}`, structuredClone(data)])));
  const valueAt = (data, field) => field.split('.').reduce((value, key) => value?.[key], data);
  const snapshot = (path) => {
    const data = store.get(path);
    return { id: path.split('/').at(-1), exists: data !== undefined, data: () => structuredClone(data), ref: ref(path) };
  };
  const write = (path, data, options) => { store.set(path, options?.merge ? { ...store.get(path), ...structuredClone(data) } : structuredClone(data)); };
  // A document's subcollections, as real Firestore has them (a district's own copy of a shared settings
  // document lives at districts/{id}/status/{name}).
  const collectionAt = (prefix) => ({
    doc: (id) => ref(`${prefix}/${id}`),
    where: (field, op, value) => ({
      get: async () => ({
        docs: [...store.keys()]
          .filter((path) => path.startsWith(`${prefix}/`) && path.split('/').length === prefix.split('/').length + 1 && valueAt(store.get(path), field) === value)
          .map(snapshot),
      }),
    }),
  });
  const ref = (path) => ({
    path,
    id: path.split('/').at(-1),
    get: async () => snapshot(path),
    set: async (data, options) => { write(path, data, options); },
    collection: (name) => collectionAt(`${path}/${name}`),
  });
  let queue = Promise.resolve();
  const db = {
    store,
    collection: (name) => collectionAt(name),
    // A batch, as real Firestore's: the writes are applied together at commit, one result each.
    batch: () => {
      const writes = [];
      return {
        set(entry, data, options) { writes.push([entry.path, structuredClone(data), options]); return this; },
        commit: async () => { for (const [path, data, options] of writes) write(path, data, options); return writes.map(() => ({})); },
      };
    },
    getAll: async (...refs) => refs.filter((entry) => entry?.path).map((entry) => snapshot(entry.path)),
    // Transactions run one at a time, as Firestore's contention makes them.
    runTransaction: (fn) => {
      const run = queue.then(() => fn({
        getAll: async (...refs) => refs.map((entry) => snapshot(entry.path)),
        update: (entry, data) => { store.set(entry.path, { ...store.get(entry.path), ...structuredClone(data) }); },
      }));
      queue = run.catch(() => {});
      return run;
    },
  };
  return db;
};

// ---- a Google Forms stand-in
const fakeForms = ({ page = FORM_PAGE, reply = () => ({ status: 200 }) } = {}) => {
  const posts = [];
  const fetchImpl = async (url, options = {}) => {
    if (options.method === 'POST') {
      posts.push({ url, body: options.body });
      const answer = reply(posts.length);
      if (answer.throws) throw Object.assign(new Error(answer.throws), { code: answer.code });
      return { status: answer.status, ok: answer.status === 200, url: answer.url || url, text: async () => '' };
    }
    return { status: 200, ok: true, url, text: async () => page };
  };
  return { fetchImpl, posts };
};

const incident = (id, overrides = {}) => {
  const occurredAtMs = overrides.occurredAtMs ?? at('08:05');
  return {
    classId: 'alg1-p1', classPeriod: 'Period 1', studentId: 'u-ada', type: 'tardy', detail: '',
    occurredAtMs, dateKey: '2026-11-30', teacherOfRecord: 'teacher@example.com',
    form: { state: 'pending', attempts: 0 }, ...overrides,
  };
};
const world = (incidents) => fakeDb({
  disciplineIncidents: incidents,
  grades: {
    'u-ada': { classId: 'alg1-p1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
    'u-ben': { classId: 'alg1-p1', displayName: 'Ortiz, Ben', sisStudentId: '1500102' },
    'u-dee': { classId: 'alg1-p1', firstName: 'Dee', lastName: 'Park' },
  },
  classes: { 'alg1-p1': { period: 'Period 1', teacherOfRecord: 'teacher@example.com' } },
  settings: {
    classSchedule: {
      version: 2,
      daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '08:00', end: '09:30' } } }, B: { periods: {} } },
      weeklyDayTypes: { 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: null },
    },
  },
});
const stateOf = (db, id) => db.store.get(`disciplineIncidents/${id}`).form;
const quiet = { warn() {} };
const run = (db, forms, now, extra = {}) => inAPass(() => submitDisciplineForms({ db, fetchImpl: forms.fetchImpl, now, delayMs: 0, logger: quiet, ...extra }));

test('after the period ends, each student gets one response with every category they had', async () => {
  const db = world({
    t1: incident('t1'),
    t2: incident('t2', { type: 'idViolation', detail: 'noLanyard', occurredAtMs: at('08:40') }),
    t3: incident('t3', { studentId: 'u-ben', type: 'deviceCollected' }),
  });
  const forms = fakeForms();
  // 9:00: Period 1 (8:00-9:30) is still on. Nothing is sent.
  let summary = await run(db, forms, at('09:00'));
  assert.equal(forms.posts.length, 0);
  assert.deepEqual(summary.waiting.map((entry) => [entry.key, entry.dueAtMs]), [['alg1-p1|2026-11-30|u-ada', at('09:40')], ['alg1-p1|2026-11-30|u-ben', at('09:40')]]);
  // 9:41: sent.
  summary = await run(db, forms, at('09:41'));
  // Every question the district form requires: ID, first name, last name, class period, categories.
  assert.deepEqual(forms.posts.map((post) => post.body), [
    'entry.53561676=1500101&entry.1778257346=Ada&entry.516660125=Lovelace&entry.601474741=1st+period&entry.420745546=Tardy&entry.420745546=ID+Violation&fvv=1&pageHistory=0',
    'entry.53561676=1500102&entry.1778257346=Ben&entry.516660125=Ortiz&entry.601474741=1st+period&entry.420745546=Electronic+Device+Collected&fvv=1&pageHistory=0',
  ]);
  assert.ok(forms.posts.every((post) => post.url.endsWith('/1FAIpQLSfYSd6Z_xOg2btdwGG3RqzjZnQ0QTE0r2BkYcC77gbIQg2ZAw/formResponse')));
  assert.deepEqual(['t1', 't2', 't3'].map((id) => stateOf(db, id).state), ['submitted', 'submitted', 'submitted']);
  assert.deepEqual(stateOf(db, 't1').options, ['Tardy', 'ID Violation']);
  assert.equal(summary.submitted.length, 2);
  // A later run sends nothing again.
  await run(db, forms, at('10:30'));
  assert.equal(forms.posts.length, 2);
});

test('an undone tap is never sent, and a later tap goes out as its own response', async () => {
  const db = world({ t1: incident('t1', { voidedAtMs: at('08:06') }), t2: incident('t2', { type: 'dressCode' }) });
  const forms = fakeForms();
  await run(db, forms, at('09:41'));
  assert.equal(forms.posts.length, 1);
  assert.match(forms.posts[0].body, /entry\.420745546=Dress\+Code&fvv/);
  assert.equal(stateOf(db, 't1').state, 'pending', 'the undone tap is left alone');
});

test('Send now goes out before the period ends', async () => {
  const db = world({ t1: incident('t1') });
  const forms = fakeForms();
  await run(db, forms, at('08:20'), { force: true });
  assert.equal(forms.posts.length, 1);
  assert.equal(stateOf(db, 't1').state, 'submitted');
});

test('a changed district form stops the batch and says why; nothing is guessed', async () => {
  const changed = FORM_PAGE.replace('["Electronic Device Collected",null,null,null,0]', '["Phone",null,null,null,0]');
  const db = world({ t1: incident('t1', { type: 'deviceCollected' }) });
  const forms = fakeForms({ page: changed });
  const summary = await run(db, forms, at('09:41'));
  assert.equal(forms.posts.length, 0);
  assert.match(summary.formProblems[0], /no longer offers: Electronic Device Collected/);
  assert.equal(db.store.get('disciplineStatus/form').ok, false);
  // The district's own copy is written with it, the same (dualWriteDistrictSettings, on as shipped).
  // (The district is read inside a pass: R5 on, outside any request there is no district to read.)
  assert.deepEqual(db.store.get(`districts/${await inAPass(() => requestDistrict())}/status/disciplineForm`), db.store.get('disciplineStatus/form'));
  assert.equal(stateOf(db, 't1').state, 'pending', 'still waiting, to go once the form is fixed');
  // A sign-in page instead of the form: also stopped.
  const signIn = fakeForms({ page: '<html>Sign in</html>' });
  assert.match((await run(db, signIn, at('09:42'))).formProblems[0], /could not be read/);
});

test('no reply from the form: marked unknown, and never posted again by itself', async () => {
  const db = world({ t1: incident('t1') });
  const forms = fakeForms({ reply: () => ({ throws: 'The operation was aborted due to timeout' }) });
  const summary = await run(db, forms, at('09:41'));
  assert.equal(summary.unknown.length, 1);
  assert.equal(stateOf(db, 't1').state, 'unknown');
  await run(db, forms, at('10:41'));
  await run(db, forms, at('11:41'));
  assert.equal(forms.posts.length, 1, 'one post only: a second could be a duplicate violation');
});

test('a form that answers 503 is tried again on later runs, then reported', async () => {
  const db = world({ t1: incident('t1') });
  const forms = fakeForms({ reply: () => ({ status: 503 }) });
  for (let attempt = 1; attempt <= MAX_RETRIES + 2; attempt += 1) {
    // eslint-disable-next-line no-await-in-loop
    await run(db, forms, at('09:41') + attempt * 600000);
  }
  assert.equal(forms.posts.length, MAX_RETRIES);
  assert.equal(stateOf(db, 't1').state, 'failed');
  assert.match(stateOf(db, 't1').reason, /Tried 5 times/);
  // Nothing reached Google at all: also tried again.
  const offline = world({ t1: incident('t1') });
  const dns = fakeForms({ reply: () => ({ throws: 'fetch failed', code: 'ENOTFOUND' }) });
  await run(offline, dns, at('09:41'));
  assert.equal(stateOf(offline, 't1').state, 'pending');
});

test('a teacher\'s Send now leaves out a student they no longer teach, whose tap waits for the scheduled run', async () => {
  const db = world({ t1: incident('t1'), t2: incident('t2', { studentId: 'u-ben' }) });
  db.store.get('grades/u-ben').classId = 'geo-p2';
  db.store.set('classes/geo-p2', { period: 'Period 2', teacherOfRecord: 'another.teacher@example.test' });
  const forms = fakeForms();
  const teacher = incident('t1').teacherOfRecord;
  const scope = { teacherEmail: teacher, taughtBy: teacher };
  const summary = await run(db, forms, at('08:20'), { force: true, scope });
  assert.deepEqual(forms.posts.map((post) => /entry\.53561676=(\d+)/.exec(post.body)[1]), ['1500101']);
  assert.doesNotMatch(JSON.stringify(summary), /u-ben|Ortiz|1500102/, 'nor does the answer name them');
  assert.equal(stateOf(db, 't2').state, 'pending');
  // The administrator's send, and the scheduled one, are for the class as it was.
  await run(db, forms, at('09:41'));
  assert.equal(stateOf(db, 't2').state, 'submitted');
});

test('a refusal, or a redirect to a sign-in, is reported and not retried', async () => {
  const refused = world({ t1: incident('t1') });
  await run(refused, fakeForms({ reply: () => ({ status: 400 }) }), at('09:41'));
  assert.deepEqual([stateOf(refused, 't1').state, stateOf(refused, 't1').reason], ['failed', 'The form refused the response (400).']);
  const signIn = world({ t1: incident('t1') });
  await run(signIn, fakeForms({ reply: () => ({ status: 200, url: 'https://accounts.google.com/v3/signin/identifier' }) }), at('09:41'));
  assert.match(stateOf(signIn, 't1').reason, /requires a sign-in/);
});

test('a student with no district ID waits, and goes through once one is on file', async () => {
  const db = world({ t1: incident('t1', { studentId: 'u-dee' }) });
  const forms = fakeForms();
  const summary = await run(db, forms, at('09:41'));
  assert.deepEqual(summary.blocked, [{ key: 'alg1-p1|2026-11-30|u-dee', reason: 'Missing or invalid district student ID' }]);
  assert.equal(forms.posts.length, 0);
  db.store.get('grades/u-dee').sisStudentId = '1500104';
  await run(db, forms, at('09:51'));
  assert.match(forms.posts[0].body, /entry\.53561676=1500104&entry\.1778257346=Dee&entry\.516660125=Park&entry\.601474741=1st\+period/);
});

test('the form as it was before Last Name and Class Period stops the batch: it is not the form the answers fit', async () => {
  const before = FORM_PAGE
    .replace(/\[289368738,"Last Name"[\s\S]*?\[null,"Last Name"\]\],/, '')
    .replace(/\[127951486,"Class Period"[\s\S]*?\[null,"Class Period"\]\],/, '');
  assert.ok(!before.includes('"Last Name"') && !before.includes('"Class Period"'), 'the fixture edit took');
  const db = world({ t1: incident('t1') });
  const forms = fakeForms({ page: before });
  const summary = await run(db, forms, at('09:41'));
  assert.equal(forms.posts.length, 0);
  assert.deepEqual(summary.formProblems, ['The district form has no "Last Name" question.', 'The district form has no "Class Period" question.']);
  assert.equal(stateOf(db, 't1').state, 'pending');
});

test('the scheduled run and Send now at the same moment post each response once', async () => {
  const db = world({ t1: incident('t1'), t2: incident('t2', { studentId: 'u-ben' }) });
  const forms = fakeForms();
  await Promise.all([run(db, forms, at('09:41')), run(db, forms, at('09:41'), { force: true })]);
  assert.equal(forms.posts.length, 2);
  assert.deepEqual(forms.posts.map((post) => /entry\.53561676=(\d+)/.exec(post.body)[1]).sort(), ['1500101', '1500102']);
});

test('a send cut off mid-way becomes unknown for the teacher, not a silent resend', async () => {
  const db = world({ t1: incident('t1', { form: { state: 'sending', attempts: 1, attemptAtMs: at('09:41') } }) });
  const forms = fakeForms();
  await run(db, forms, at('09:41') + SENDING_STALE_MS + 1000);
  assert.equal(stateOf(db, 't1').state, 'unknown');
  assert.equal(forms.posts.length, 0);
});

test('Send now for one class and one day leaves the rest alone', async () => {
  const db = world({
    t1: incident('t1'),
    t2: incident('t2', { classId: 'alg1-p5', classPeriod: 'Period 5' }),
    t3: incident('t3', { dateKey: '2026-11-19', occurredAtMs: at('08:05', '2026-11-19') }),
    t4: incident('t4', { teacherOfRecord: 'other@example.com' }),
  });
  const forms = fakeForms();
  await run(db, forms, at('08:20'), { force: true, scope: { teacherEmail: 'teacher@example.com', classIds: ['alg1-p1'], dateKey: '2026-11-30' } });
  assert.deepEqual(['t1', 't2', 't3', 't4'].map((id) => stateOf(db, id).state), ['submitted', 'pending', 'pending', 'pending']);
});

test('in SchoolStatus test mode a test student\'s violations never reach the district form, even after going live', async () => {
  const db = world({ t1: incident('t1'), t2: incident('t2', { studentId: 'u-ben', type: 'deviceCollected' }) });
  db.store.set('disciplineStatus/familyMessaging', { mode: 'test', testDistrictIds: ['1500101'] });
  const forms = fakeForms();
  const summary = await run(db, forms, at('09:41'));
  assert.deepEqual(forms.posts.map((post) => new URLSearchParams(post.body).get('entry.53561676')), ['1500102'], 'only the real student is posted');
  assert.equal(stateOf(db, 't1').state, 'testOnly');
  assert.deepEqual(summary.testOnly.map((entry) => entry.key), ['alg1-p1|2026-11-30|u-ada']);
  // Live now: the test student's taps stay off the district record.
  db.store.set('disciplineStatus/familyMessaging', { mode: 'live', testDistrictIds: ['1500101'] });
  await run(db, forms, at('10:30'), { force: true });
  assert.equal(forms.posts.length, 1);
  // In live mode the list means nothing: a listed student's new violation is posted.
  db.store.set('disciplineIncidents/t3', incident('t3', { occurredAtMs: at('10:31') }));
  await run(db, forms, at('10:40'), { force: true });
  assert.deepEqual(forms.posts.map((post) => new URLSearchParams(post.body).get('entry.53561676')), ['1500102', '1500101']);
});

// ---- THE FORM IS THE DISTRICT'S, AND OPTIONAL (priorities item 14, decision D5)

test('the form a run posts to is the district profile\'s; handed another district\'s form, the same run posts there instead', async () => {
  const { districtSetting } = await import('../../functions/shared/districtProfile.mjs');
  assert.deepEqual(await inAPass(() => districtDisciplineForm()), districtSetting('disciplineForm'), 'the current district has a form, and it is its profile\'s');
  // Another district: its own address, its own entry ids (read from its live form), its own words.
  const other = {
    formId: 'OTHER_district_form_id_0123456789',
    title: 'Conduct referral',
    fields: {
      studentId: { title: 'ID number', entry: '11' }, firstName: { title: 'Given name', entry: '12' }, lastName: { title: 'Family name', entry: '13' },
      classPeriod: { title: 'Block', entry: '14' }, violations: { title: 'What happened', entry: '15' },
    },
    options: ['Late', 'Uniform', 'Phone'],
    periodOptions: ['Block A', 'Block B'],
    optionByViolation: { tardy: 'Late', dressCode: 'Uniform', deviceCollected: 'Phone' },
  };
  const question = (title, entry, options = []) => [1, title, null, options.length ? 4 : 0, [[entry, options.length ? options.map((option) => [option]) : null, 1]]];
  const page = `<script>var FB_PUBLIC_LOAD_DATA_ = ${JSON.stringify([null, [null, [
    question('ID number', 11), question('Given name', 12), question('Family name', 13), question('Block', 14, other.periodOptions), question('What happened', 15, other.options),
  ], null, null, null, null, null, null, 'Conduct referral']])};</script>`;
  const db = world({ t1: incident('t1'), t2: incident('t2', { type: 'deviceCollected', occurredAtMs: at('08:40') }) });
  const forms = fakeForms({ page });
  const gets = [];
  const fetchImpl = (url, options = {}) => { if (options.method !== 'POST') gets.push(url); return forms.fetchImpl(url, options); };
  const summary = await inAPass(() => submitDisciplineForms({ db, fetchImpl, now: at('09:41'), delayMs: 0, logger: quiet, districtForm: other }));
  assert.deepEqual(summary.formProblems, []);
  assert.deepEqual(gets, ['https://docs.google.com/forms/d/e/OTHER_district_form_id_0123456789/viewform']);
  assert.deepEqual(forms.posts, [{
    url: 'https://docs.google.com/forms/d/e/OTHER_district_form_id_0123456789/formResponse',
    body: 'entry.11=1500101&entry.12=Ada&entry.13=Lovelace&entry.14=Block+A&entry.15=Late&entry.15=Phone&fvv=1&pageHistory=0',
  }]);
  assert.deepEqual(stateOf(db, 't1').options, ['Late', 'Phone']);
});

test('a district with no form: a run reads nothing, writes nothing and posts nowhere, even on Send now', async () => {
  const touched = [];
  const refuse = (what) => () => { touched.push(what); throw new Error(`the database was reached: ${what}`); };
  const db = { collection: refuse('collection'), getAll: refuse('getAll'), runTransaction: refuse('runTransaction') };
  const fetched = [];
  const fetchImpl = async (url) => { fetched.push(url); throw new Error('something was fetched'); };
  for (const force of [false, true]) {
    const summary = await inAPass(() => submitDisciplineForms({ db, fetchImpl, now: at('16:45'), delayMs: 0, logger: quiet, force, districtForm: null }));
    assert.deepEqual(summary, { submitted: [], waiting: [], blocked: [], retry: [], failed: [], unknown: [], testOnly: [], formProblems: [], noForm: true });
  }
  assert.deepEqual([touched, fetched], [[], []]);
  // With a form, the same world is read (so the refusal above is the missing form's doing).
  await assert.rejects(inAPass(() => submitDisciplineForms({ db, fetchImpl, now: at('16:45'), delayMs: 0, logger: quiet })), /the database was reached/);
  // And a run with a form does not say noForm.
  const withForm = await run(world({}), fakeForms(), at('16:45'));
  assert.equal('noForm' in withForm, false);
});

test('a new tap waits for the district\'s form; in a district with no form it is recorded as going nowhere', async () => {
  assert.deepEqual(newIncidentFormState(await inAPass(() => districtDisciplineForm())), { state: 'pending', attempts: 0 }, 'the current district: exactly what a tap has always started as');
  assert.deepEqual(newIncidentFormState(null), { state: 'none', attempts: 0 });
  // A tap in state `none` is never picked up by a run, whatever form the run is given.
  const db = world({ t1: incident('t1', { form: newIncidentFormState(null) }) });
  const forms = fakeForms();
  const summary = await run(db, forms, at('16:45'), { force: true });
  assert.equal(forms.posts.length, 0);
  assert.deepEqual([summary.submitted, summary.waiting, summary.blocked], [[], [], []]);
  assert.deepEqual(stateOf(db, 't1'), { state: 'none', attempts: 0 });
});

// ---- OUTSIDE ANY REQUEST (requestDistrictFromAccount, R2)

test('as shipped (R2): outside any request the form is refused, and nothing is read or posted', async () => {
  const touched = [];
  const refuse = (what) => () => { touched.push(what); throw new Error(`the database was reached: ${what}`); };
  const db = { collection: refuse('collection'), getAll: refuse('getAll'), runTransaction: refuse('runTransaction') };
  const forms = fakeForms();
  const outside = /The discipline form is read only inside a district's request \(a callable, or one district's pass of a job\)\. Nothing was sent\./;
  await assert.rejects(districtDisciplineForm(), outside);
  await assert.rejects(submitDisciplineForms({ db, fetchImpl: forms.fetchImpl, now: at('09:41'), delayMs: 0, logger: quiet }), outside);
  assert.deepEqual([touched, forms.posts], [[], []]);
});

test('with both R2 switches off (the undo): outside any request a run is the current district\'s, as before R2', async () => {
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false });
  try {
    const { districtSetting } = await import('../../functions/shared/districtProfile.mjs');
    assert.deepEqual(await districtDisciplineForm(), districtSetting('disciplineForm'));
    assert.deepEqual(newIncidentFormState(await districtDisciplineForm()), { state: 'pending', attempts: 0 });
    const db = world({ t1: incident('t1'), t3: incident('t3', { studentId: 'u-ben', type: 'deviceCollected' }) });
    const forms = fakeForms();
    const summary = await submitDisciplineForms({ db, fetchImpl: forms.fetchImpl, now: at('09:41'), delayMs: 0, logger: quiet });
    assert.deepEqual(forms.posts.map((post) => post.body), [
      'entry.53561676=1500101&entry.1778257346=Ada&entry.516660125=Lovelace&entry.601474741=1st+period&entry.420745546=Tardy&fvv=1&pageHistory=0',
      'entry.53561676=1500102&entry.1778257346=Ben&entry.516660125=Ortiz&entry.601474741=1st+period&entry.420745546=Electronic+Device+Collected&fvv=1&pageHistory=0',
    ]);
    assert.equal(summary.submitted.length, 2);
    assert.deepEqual(['t1', 't3'].map((id) => stateOf(db, id).state), ['submitted', 'submitted']);
  } finally {
    restore();
  }
});
