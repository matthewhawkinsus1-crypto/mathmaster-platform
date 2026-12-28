// ADDING THE DISTRICT TO RECORDS THAT ALREADY EXIST (scripts/lib/districtBackfill.mjs,
// scripts/backfill-district.mjs; priorities item 9; design decisions B1-B12 in
// docs/plans/2026-12-10-district-backfill-design.md). On the fake database:
// tests/integration/districtBackfill runs the real script in the emulator.
//
// Each decision has a test below that fails when its behaviour is broken.

import test from 'node:test';
import assert from 'node:assert/strict';
import { stepsAllowed } from './helpers/stepsAllowed.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  BACKFILL_JOURNAL_FILE, BACKFILL_REPORT_FILE, BACKFILL_STAMPED_LIST_FILE, BACKFILL_REPORT_TEXT_FILE, BROWSER_WRITES_WHOLE, COUNTERS, DEFAULT_PACING,
  DistrictBackfillRefused, EMULATOR_STAMPING_VARIABLE, TRIGGERED_COLLECTIONS, TRIGGERED_PACING,
  backfillCollection, backfillPlan, collectionProblem, countCollection, districtRecordReasons, sameStoredValue, stampingForRun,
} from '../../scripts/lib/districtBackfill.mjs';
import { readRunForUndo, undoBackfill } from '../../scripts/lib/districtBackfillUndo.mjs';
import { testDistrictRecord } from '../../scripts/lib/districtTestFixture.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-backfill-test';

const temporary = [];
const newDirectory = (name = 'out') => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-backfill-test-'));
  temporary.push(directory);
  return path.join(directory, name);
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const ACTIVE = { id: CURRENT, status: 'active' };
/** A district with `n` unstamped classes and assignments, records under them, and records that are not the classes'. */
const school = ({ classes = 5, record = ACTIVE } = {}) => {
  const seed = {};
  for (let index = 1; index <= classes; index += 1) {
    seed[`classes/c-${String(index).padStart(2, '0')}`] = { name: `Period ${index}`, teacherEmail: 't@example.org' };
    seed[`assignments/a-${String(index).padStart(2, '0')}`] = { title: `Lesson ${index}` };
  }
  seed['classes/c-01/classPointAnnouncements/n-1'] = { text: 'Well done' };
  seed['settings/classSchedule'] = { bells: ['8:00'] };
  seed['pathQuestionBank/q-1'] = { prompt: 'The platform\'s own' };
  if (record) seed[`districts/${CURRENT}`] = record;
  seed[`districts/${CURRENT}/settings/policy`] = { version: 1 };
  return new FakeDistrictDatabase(seed);
};
const updates = (db) => db.calls.filter((call) => call.op === 'update');

const run = (db, options = {}) => backfillCollection({
  db, collection: 'classes', district: CURRENT, project: PROJECT, operator: 'Pat Operator', outDir: newDirectory(), confirmWrites: true, stampingOn: true,
  sleep: async () => {}, ...options,
});
/** Refused for this reason, before anything is written. */
const refused = async (db, options, expected) => {
  const before = db.dump();
  const writesBefore = updates(db).length;
  const outDir = options.outDir ?? newDirectory();
  const entriesBefore = fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null;
  await assert.rejects(run(db, { ...options, outDir }), (error) => {
    assert.ok(error instanceof DistrictBackfillRefused, `${error.name}: ${error.message}`);
    assert.match(error.reasons.join('\n'), expected);
    return true;
  });
  assert.equal(updates(db).length, writesBefore, 'nothing was written');
  assert.deepEqual(db.dump(), before);
  assert.deepEqual(fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null, entriesBefore, 'no journal and no report');
};

test('B1: one collection per run, by name; there is no "all"', async () => {
  for (const name of ['', 'all', '*', undefined]) assert.match(collectionProblem(name), /one collection per run|not in the tenancy inventory/);
  await refused(school(), { collection: 'all' }, /"all" is not in the tenancy inventory/);
  await refused(school(), { collection: '' }, /one collection per run/);
});

test('B2: the plan opens no database; --count only reads; --execute needs every typed confirmation', async () => {
  const plan = backfillPlan();
  assert.ok(plan.length > 50 && plan.every((entry) => collectionProblem(entry.collection, { browserCarriesDistrict: true }) === null));
  const db = school();
  db.put('classes/c-03', { name: 'Period 3', [DISTRICT_FIELD]: CURRENT });
  db.put('classes/c-04', { name: 'Period 4', [DISTRICT_FIELD]: 'north-district' });
  db.calls = [];
  assert.deepEqual(await countCollection({ db, collection: 'classes', district: CURRENT, pageSize: 2 }), { collection: 'classes', records: 5, alreadyThisDistrict: 1, anotherDistrict: 1, none: 3, emptyDistrict: 0, notText: 0, named: { 'north-district': 1 } });
  assert.deepEqual([...new Set(db.calls.map((call) => call.op))], ['query'], 'reads only: pages of the collection');
  await refused(school(), { confirmWrites: false }, /--i-understand-this-writes/);
  // A run missing a typed confirmation does not even read the database.
  const untouched = school();
  untouched.calls = [];
  await refused(untouched, { confirmWrites: false, operator: '' }, /--i-understand-this-writes[\s\S]*name of the person/);
  assert.deepEqual(untouched.calls, []);
  await refused(school(), { project: '' }, /project id is needed/);
  await refused(school(), { district: '' }, /district is needed/);
  await refused(school(), { operator: '' }, /name of the person running it/);
  await refused(school(), { outDir: '' }, /directory for the journal and the report/);
  await refused(school(), { batchSize: 0 }, /batch size is a whole number from 1 to 500/);
  await refused(school(), { pauseMs: -1 }, /pause between batches/);
});

test('B3: it refuses unless stamping of new records is on; the stand-in is for the emulator alone', async () => {
  await refused(school(), { stampingOn: false }, /Stamping of new records is off/);
  // As shipped (release R1), stamping is on, so the real script may write once every other check passes.
  assert.equal(DISTRICT_TENANCY.stampNewWrites, true);
  assert.deepEqual(stampingForRun({ shipped: DISTRICT_TENANCY.stampNewWrites, env: {}, project: 'mathmaster-aleks' }), { on: true, problem: null });
  // With stamping off (the undo: a release with it off) the real script cannot write anywhere.
  assert.deepEqual(stampingForRun({ shipped: false, env: {}, project: 'mathmaster-aleks' }), { on: false, problem: null });
  assert.deepEqual(stampingForRun({ shipped: true, env: {}, project: 'mathmaster-aleks' }), { on: true, problem: null });
  const emulator = { [EMULATOR_STAMPING_VARIABLE]: 'on', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8188' };
  assert.deepEqual(stampingForRun({ shipped: false, env: emulator, project: 'demo-backfill' }), { on: true, problem: null });
  for (const [env, project] of [
    [{ [EMULATOR_STAMPING_VARIABLE]: 'on' }, 'demo-backfill'],
    [emulator, 'mathmaster-aleks'],
    [{ ...emulator, [EMULATOR_STAMPING_VARIABLE]: 'yes' }, 'demo-backfill'],
  ]) {
    const answer = stampingForRun({ shipped: false, env, project });
    assert.equal(answer.on, false);
    assert.match(answer.problem, new RegExp(EMULATOR_STAMPING_VARIABLE));
  }
  // The stand-in says "on" or "off", and either is taken only with the emulator's host and a demo- project,
  // whatever the checkout ships. Anywhere else each is refused: it never turns stamping on or off for a real project.
  for (const [asked, on] of [['on', true], ['off', false]]) {
    for (const shipped of [false, true]) {
      assert.deepEqual(stampingForRun({ shipped, env: { [EMULATOR_STAMPING_VARIABLE]: asked, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8188' }, project: 'demo-backfill' }), { on, problem: null }, `${asked}, shipped ${shipped}`);
      for (const [env, project] of [
        [{ [EMULATOR_STAMPING_VARIABLE]: asked, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8188' }, 'mathmaster-aleks'],
        [{ [EMULATOR_STAMPING_VARIABLE]: asked }, 'demo-backfill'],
        [{ [EMULATOR_STAMPING_VARIABLE]: asked, FIRESTORE_EMULATOR_HOST: '' }, 'demo-backfill'],
      ]) {
        const answer = stampingForRun({ shipped, env, project });
        assert.equal(answer.on, false, `${asked}, shipped ${shipped}, ${project}`);
        assert.match(answer.problem, /MATHMASTER_BACKFILL_EMULATOR_STAMPING works only against the Firestore emulator with a demo- project\. It is never a way to turn stamping on or off for a real project\./);
      }
    }
  }
  for (const asked of ['yes', 'ON', 'Off', 'true', '1']) {
    const answer = stampingForRun({ shipped: true, env: { ...emulator, [EMULATOR_STAMPING_VARIABLE]: asked }, project: 'demo-backfill' });
    assert.deepEqual(answer, { on: false, problem: 'MATHMASTER_BACKFILL_EMULATOR_STAMPING may only be "on" or "off".' }, asked);
  }
});

test('B3: the real script, with stamping off, refuses every --execute before it opens a database; as shipped stamping is on', () => {
  const out = newDirectory();
  const full = ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT, '--collection', 'classes', '--operator', 'Pat', '--out', out, '--i-understand-this-writes'];
  const env = { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent' };
  delete env.FIRESTORE_EMULATOR_HOST;
  delete env[EMULATOR_STAMPING_VARIABLE];
  // As shipped (release R1) stamping is on, so a complete --execute with nothing stood in would open the
  // database: it is not run here (unit tests open none). With stamping stood in as off (the emulator's stand-in,
  // pointed at a loopback port where nothing listens) the real script refuses before it opens anything.
  assert.equal(DISTRICT_TENANCY.stampNewWrites, true);
  const deadPort = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:1' };
  const off = spawnSync(process.execPath, ['scripts/backfill-district.mjs', ...full], { cwd: repoRoot, encoding: 'utf8', env: { ...env, ...deadPort, [EMULATOR_STAMPING_VARIABLE]: 'off' } });
  assert.equal(off.status, 1, off.stderr);
  assert.match(off.stderr, /REFUSED\. Nothing was read or written\.[\s\S]*Stamping of new records is off/);
  assert.equal(fs.existsSync(out), false);
  // The same refusal, where the script decides it: stampingForRun({ shipped }) answers off, and the script
  // refuses on that answer before any database is opened for --execute.
  assert.deepEqual(stampingForRun({ shipped: false, env, project: PROJECT }), { on: false, problem: null });
  assert.deepEqual(stampingForRun({ shipped: DISTRICT_TENANCY.stampNewWrites, env, project: PROJECT }), { on: true, problem: null });
  const script = fs.readFileSync(path.join(repoRoot, 'scripts/backfill-district.mjs'), 'utf8');
  assert.match(script, /const stamping = stampingForRun\(\{ shipped: DISTRICT_TENANCY\.stampNewWrites, env: process\.env, project \}\);/);
  const refusal = script.search(/if \(execute && !stamping\.on\) \{\n[^\n]*\n {2}console\.error\('REFUSED\. Nothing was read or written\.'\);\n {2}console\.error\('[^']*Stamping of new records is off[^']*'\);\n {2}process\.exit\(1\);\n\}/);
  assert.ok(refusal > 0, 'the refusal with stamping off is in the script');
  // Every database the script opens for --execute or --count is opened after that refusal. The one opened
  // before it is --count-all's, which takes no --execute (held by the CLI case below).
  const openings = [...script.matchAll(/\bopen(?:Database|AccountsAndDatabase)\(project\)/g)].map((match) => match.index);
  const countAllOpening = script.indexOf('if (countAll && !problems.length) {\n  const { db } = openDatabase(project);');
  assert.ok(countAllOpening > 0 && countAllOpening < refusal);
  assert.equal(openings.length, 3);
  assert.deepEqual(openings.filter((at) => at < refusal), [countAllOpening + 'if (countAll && !problems.length) {\n  const { db } = '.length]);
  // The stand-in, "on" or "off", is refused outside the emulator, before anything is opened.
  for (const asked of ['on', 'off']) {
    const standIn = spawnSync(process.execPath, ['scripts/backfill-district.mjs', ...full], { cwd: repoRoot, encoding: 'utf8', env: { ...env, [EMULATOR_STAMPING_VARIABLE]: asked } });
    assert.equal(standIn.status, 2, asked);
    assert.match(standIn.stderr, /works only against the Firestore emulator with a demo- project/);
  }
  // The plan opens nothing; mistakes stop before anything.
  const plan = spawnSync(process.execPath, ['scripts/backfill-district.mjs'], { cwd: repoRoot, encoding: 'utf8', env });
  assert.equal(plan.status, 0);
  assert.match(plan.stdout, /No database was opened[\s\S]*Stamping of new records is ON\./);
  assert.doesNotMatch(plan.stdout, /Stamping of new records is OFF/);
  for (const [args, expected] of [
    [['--execute', '--project', PROJECT], /--collection <name> is needed/],
    [full.filter((arg) => arg !== '--i-understand-this-writes'), /--execute needs --i-understand-this-writes/],
    [['--count', '--execute', '--project', PROJECT, '--collection', 'classes'], /give one of them/],
    [['--count-all', ...full], /--count-all counts every collection, reads only, and takes no --execute/],
    [['--resume'], /mean nothing without --execute/],
    [['--execte'], /Unknown argument/],
    [full.filter((arg, index) => arg !== '--confirm-project' && full[index - 1] !== '--confirm-project'), /--execute needs --confirm-project <project-id>, the same project typed a second time/],
  ]) {
    const result2 = spawnSync(process.execPath, ['scripts/backfill-district.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env });
    assert.equal(result2.status, 2, args.join(' '));
    assert.match(result2.stderr, expected);
  }
  // None of these runs made the journal's directory.
  assert.equal(fs.existsSync(out), false);
});

test('B4: it refuses unless the district\'s record exists and is active, and every other district\'s record is sound', async () => {
  await refused(school({ record: null }), {}, /There is no record for the district/);
  await refused(school({ record: { id: CURRENT, status: 'ended' } }), {}, /status "ended"\. A backfill runs only for an active district/);
  await refused(school({ record: { id: CURRENT, status: 'setup' } }), {}, /status "setup"/);
  // Another district with a record that is not sound: refused (gap 16 of the two-district rehearsal goes on
  // past another district's records only when that district's record is sound).
  const unsound = school();
  unsound.put('districts/north-district', { id: 'north-district', status: 'active' });
  await refused(unsound, {}, /The record of the district "north-district" is not sound/);
  const bare = school();
  bare.put('districts/north-district/settings/policy', { version: 1 });
  await refused(bare, {}, /"north-district" is not sound \(It has no record/);
});

// Gap 16 had let the typed run go on past a second district's sound record, counting and leaving its records.
// The lead's decision of 2026-12-13 replaces that: with a second district's record the typed run refuses, and
// names --district-from-anchors, whose tests (districtBackfillAnchors.test.mjs; in the emulator,
// fromAnchors.test.mjs) hold that another district's records are counted per district and never written.
test('a second district with a sound record: the typed run refuses, naming the anchors mode, and writes nothing; one district runs as before', async () => {
  const two = school();
  const north = testDistrictRecord('north-district');
  two.put('districts/north-district', north.record);
  two.put('districts/north-district/settings/policy', north.settings);
  ['classes/a-north', 'classes/c-03-north', 'classes/z-north'].forEach((documentPath) => two.put(documentPath, { name: 'North', [DISTRICT_FIELD]: 'north-district' }));
  await refused(two, { batchSize: 2 }, /Another district has a record \(north-district\)\. With two districts in the database a typed --district would stamp every unstamped record with it[\s\S]*--district-from-anchors/);
  // A record naming a district with no record is still a stop: a broken record, not a second district.
  const one = school();
  one.put('classes/c-04', { name: 'Period 4', [DISTRICT_FIELD]: 'ghost-district' });
  const ghost = await run(one, { batchSize: 2 });
  assert.deepEqual([ghost.outcome, ghost.stoppedAt], ['stopped', 'classes/c-04']);
  // The claims tool keeps the rule it had: any other district's record refuses it.
  assert.match((await districtRecordReasons(two, CURRENT)).join(' '), /Other districts have records \(north-district\)/);
});

test('B5: a record already of this district is counted and left; one of another district stops the run with its path', async () => {
  const db = school();
  db.put('classes/c-02', { name: 'Period 2', [DISTRICT_FIELD]: CURRENT });
  db.calls = [];
  const report = await run(db, { batchSize: 2 });
  assert.equal(report.counters.alreadyStamped, 1);
  assert.ok(!updates(db).some((call) => call.path === 'classes/c-02'), 'an already stamped record is not written');

  const mixed = school();
  mixed.put('classes/c-03', { name: 'Period 3', [DISTRICT_FIELD]: 'north-district' });
  const before = mixed.dump();
  const outDir = newDirectory();
  const stopped = await run(mixed, { batchSize: 2, outDir });
  assert.equal(stopped.outcome, 'stopped');
  assert.equal(stopped.stoppedAt, 'classes/c-03');
  assert.deepEqual(mixed.dump()['classes/c-03'], before['classes/c-03'], 'another district\'s record is untouched');
  assert.deepEqual([mixed.dump()['classes/c-04'], mixed.dump()['classes/c-05']], [before['classes/c-04'], before['classes/c-05']], 'nothing after it is written');
  assert.match(fs.readFileSync(path.join(outDir, BACKFILL_REPORT_TEXT_FILE), 'utf8'), /STOPPED\*\* at `classes\/c-03`/);
});

test('B5: a district field that is null or an empty text is no district: counted as none, stamped, and the run goes on; one that is no text stops it', async () => {
  for (const empty of [null, '']) {
    const db = school();
    db.put('classes/c-02', { name: 'Period 2', [DISTRICT_FIELD]: empty });
    // eslint-disable-next-line no-await-in-loop
    const counts = await countCollection({ db, collection: 'classes', district: CURRENT });
    assert.deepEqual([counts.none, counts.emptyDistrict, counts.anotherDistrict, counts.notText], [5, 1, 0, 0], JSON.stringify(empty));
    const outDir = newDirectory();
    // eslint-disable-next-line no-await-in-loop
    const report = await run(db, { batchSize: 2, outDir });
    assert.deepEqual([report.outcome, report.counters.stamped, report.counters.seen], ['complete', 5, 5], JSON.stringify(empty));
    assert.deepEqual(db.dump()['classes/c-02'], { name: 'Period 2', [DISTRICT_FIELD]: CURRENT });
    const listed = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
    assert.equal(listed.filter((entry) => entry.path === 'classes/c-02').length, 2, 'its intent and its stamp are both on the list the undo reads');
  }
  const odd = school();
  odd.put('classes/c-02', { name: 'Period 2', [DISTRICT_FIELD]: 42 });
  odd.put('classes/c-03', { name: 'Period 3', [DISTRICT_FIELD]: 'north-district' });
  const counts = await countCollection({ db: odd, collection: 'classes', district: CURRENT });
  assert.deepEqual([counts.none, counts.emptyDistrict, counts.anotherDistrict, counts.notText], [3, 0, 2, 1]);
  assert.deepEqual([(await run(odd)).outcome, odd.dump()['classes/c-02'][DISTRICT_FIELD]], ['stopped', 42]);
});

test('B6: each write is conditional on the record as read; changed is read again once, deleted is gone', async () => {
  const db = school();
  let changes = 0;
  db.beforeUpdate = (documentPath, database) => {
    if (documentPath === 'classes/c-02' && changes === 0) {
      changes += 1;
      database.put(documentPath, { name: 'Period 2 renamed', teacherEmail: 't@example.org' });
    }
    if (documentPath === 'classes/c-04') database.documents.delete(documentPath);
  };
  const report = await run(db);
  assert.deepEqual(report.counters, { seen: 5, stamped: 4, alreadyStamped: 0, changedAndReread: 2, gone: 1, couldNotBeStamped: 0 });
  // The changed record is stamped as it is now: the change survives.
  assert.deepEqual(db.dump()['classes/c-02'], { name: 'Period 2 renamed', teacherEmail: 't@example.org', [DISTRICT_FIELD]: CURRENT });
  assert.equal(db.dump()['classes/c-04'], undefined);
  assert.equal(updates(db).filter((call) => call.path === 'classes/c-04').length, 1, 'a record found gone is not written again');
  // Every write carried the precondition: one that ignored it would overwrite the change.
  const twice = school();
  twice.beforeUpdate = (documentPath, database) => {
    if (documentPath === 'classes/c-01') database.put(documentPath, { name: `changed ${Math.random()}` });
  };
  const again = await run(twice);
  assert.equal(again.counters.couldNotBeStamped, 1);
  assert.deepEqual(again.couldNotBeStamped, [{ path: 'classes/c-01', reason: 'It changed again while being stamped. Run the collection again.' }]);
  assert.equal(again.outcome, 'not-complete');
});

test('B6: only the field `district` is added; nothing else on any record changes', async () => {
  const db = school();
  const before = db.dump();
  await run(db);
  const after = db.dump();
  Object.keys(before).forEach((documentPath) => {
    const expected = /^classes\/c-\d+$/.test(documentPath) ? { ...before[documentPath], [DISTRICT_FIELD]: CURRENT } : before[documentPath];
    assert.deepEqual(after[documentPath], expected, documentPath);
  });
  assert.deepEqual(Object.keys(after).sort(), Object.keys(before).sort());
  assert.ok(updates(db).every((call) => call.fields.length === 1 && call.fields[0] === DISTRICT_FIELD));
});

test('B7: only top-level documents of a collection the writers stamp and the inventory gives to a district', async () => {
  for (const [name, expected] of [
    ['classes/c-01/classPointAnnouncements', /not a top-level collection/],
    ['pathQuestionBank', /platform collection/],
    ['settings', /fixed names/],
    ['disciplineStatus', /fixed names/],
    ['districts', /"districts" is not/],
    ['unclassifiedThing', /not in the tenancy inventory/],
  ]) {
    assert.match(collectionProblem(name), expected, name);
    // eslint-disable-next-line no-await-in-loop
    await refused(school(), { collection: name }, expected);
  }
  // A subcollection's documents are never stamped, even under a stamped record.
  const db = school();
  await run(db);
  assert.deepEqual(db.dump()['classes/c-01/classPointAnnouncements/n-1'], { text: 'Well done' });
});

test('B8: the four the browser writes whole only with --browser-carries-district; one list, shared with the stamping test', async () => {
  assert.deepEqual([...BROWSER_WRITES_WHOLE].sort(), BROWSER_WRITES_WHOLE);
  for (const name of BROWSER_WRITES_WHOLE) {
    assert.match(collectionProblem(name), /--browser-carries-district/);
    assert.equal(collectionProblem(name, { browserCarriesDistrict: true }), null);
  }
  const db = school();
  db.put('presence/stu-1', { online: true });
  await refused(db, { collection: 'presence' }, /written whole by the browser/);
  const report = await run(db, { collection: 'presence', browserCarriesDistrict: true });
  assert.equal(report.counters.stamped, 1);
  const stampingTest = fs.readFileSync(path.join(repoRoot, 'tests/platform/districtStamping.test.mjs'), 'utf8');
  assert.match(stampingTest, /listed\.forEach\(\(name\) => assert\.ok\(BROWSER_WRITES_WHOLE\.includes\(name\)/);
  const detector = fs.readFileSync(path.join(repoRoot, 'tests/platform/districtBrowserWholeWrites.test.mjs'), 'utf8');
  assert.match(detector, /assert\.deepEqual\(\[\.\.\.BROWSER_WRITES_WHOLE\], expected\);/, 'the detector holds the whole list');
});

test('B9: grades and assignments come last in the plan, before the four of B8, slower, outside class hours', () => {
  const plan = backfillPlan();
  const names = plan.map((entry) => entry.collection);
  const triggered = TRIGGERED_COLLECTIONS.map((name) => names.indexOf(name));
  const whole = BROWSER_WRITES_WHOLE.map((name) => names.indexOf(name));
  const rest = names.filter((name) => !TRIGGERED_COLLECTIONS.includes(name) && !BROWSER_WRITES_WHOLE.includes(name)).map((name) => names.indexOf(name));
  assert.ok(Math.max(...rest) < Math.min(...triggered), 'after every other collection');
  assert.ok(Math.max(...triggered) < Math.min(...whole), 'before the four the browser writes whole');
  assert.deepEqual(names.slice(-(TRIGGERED_COLLECTIONS.length + BROWSER_WRITES_WHOLE.length)), [...TRIGGERED_COLLECTIONS, ...BROWSER_WRITES_WHOLE]);
  TRIGGERED_COLLECTIONS.forEach((name) => {
    const entry = plan.find((item) => item.collection === name);
    assert.deepEqual([entry.batchSize, entry.pauseMs], [TRIGGERED_PACING.batchSize, TRIGGERED_PACING.pauseMs]);
    assert.match(entry.note, /outside class hours/);
  });
  assert.ok(TRIGGERED_PACING.batchSize < DEFAULT_PACING.batchSize && TRIGGERED_PACING.pauseMs > DEFAULT_PACING.pauseMs);
  assert.deepEqual(plan.find((item) => item.collection === 'classes'), { collection: 'classes', ...DEFAULT_PACING, note: '' });
});

test('B10: in id order, in batches with a pause between them, with a journal after each batch', async () => {
  const db = school({ classes: 7 });
  const pauses = [];
  const outDir = newDirectory();
  const journals = [];
  const report = await run(db, {
    batchSize: 3, pauseMs: 250, outDir,
    sleep: async (ms) => { pauses.push(ms); journals.push(JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_JOURNAL_FILE), 'utf8')).lastId); },
  });
  assert.equal(report.counters.stamped, 7);
  assert.deepEqual(updates(db).map((call) => call.path), ['01', '02', '03', '04', '05', '06', '07'].map((n) => `classes/c-${n}`));
  assert.deepEqual(pauses, [250, 250], 'a pause between batches, none after the last');
  assert.deepEqual(journals, ['c-03', 'c-06'], 'the journal holds the last id done when each pause begins');
  assert.deepEqual(db.calls.filter((call) => call.op === 'query').map((call) => [call.after, call.limit]), [[null, 3], ['c-03', 3], ['c-06', 3]]);
});

test('B10: --resume continues from the journal; a finished collection run again changes nothing', async () => {
  const db = school({ classes: 7 });
  const outDir = newDirectory();
  await assert.rejects(run(db, { batchSize: 3, outDir, sleep: async () => { throw new Error('The connection was lost.'); } }), /connection was lost/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_JOURNAL_FILE), 'utf8')).lastId, 'c-03');
  await refused(db, { batchSize: 3, outDir }, /journal of a run that did not finish/);
  await refused(db, { batchSize: 3, outDir, resume: true, collection: 'assignments' }, /different project, district or collection/);
  db.calls = [];
  const resumed = await run(db, { batchSize: 3, outDir, resume: true });
  assert.equal(resumed.resumed, true);
  assert.deepEqual(updates(db).map((call) => call.path), ['04', '05', '06', '07'].map((n) => `classes/c-${n}`), 'continues after the last id done');
  assert.deepEqual([resumed.counters.seen, resumed.counters.stamped], [7, 7], 'the counters carry over');
  await refused(db, { outDir, resume: true }, /already holds a report/);
  // Again, on a finished collection: nothing written, every record already stamped.
  db.calls = [];
  const again = await run(db);
  assert.deepEqual(updates(db), []);
  assert.deepEqual([again.counters.alreadyStamped, again.counters.stamped, again.outcome], [7, 0, 'complete']);
});

test('killed inside a batch and resumed: stamped is what the list\'s stamp lines say, and the run equals the dry run', async () => {
  const seeded = () => {
    const db = school({ classes: 7 });
    db.put('classes/c-08', { name: 'Period 8', [DISTRICT_FIELD]: CURRENT });
    return db;
  };
  const dry = await countCollection({ db: seeded(), collection: 'classes', district: CURRENT });
  assert.deepEqual([dry.records, dry.none, dry.alreadyThisDistrict], [8, 7, 1]);
  const db = seeded();
  // The kill: once classes/c-05 (the second of the second batch of 3) is stamped, reading the next record dies,
  // before the journal records the batch.
  const getAll = db.getAll.bind(db);
  let dying = false;
  db.getAll = async (...refs) => (await getAll(...refs)).map((snapshot) => Object.assign(Object.create(snapshot), {
    data: () => {
      if (dying) throw new Error('killed');
      return snapshot.data();
    },
  }));
  db.beforeUpdate = (documentPath) => {
    if (documentPath === 'classes/c-05') dying = true;
  };
  const outDir = newDirectory();
  await assert.rejects(run(db, { batchSize: 3, outDir }), /killed/);
  assert.equal(db.dump()['classes/c-05'][DISTRICT_FIELD], CURRENT, 'stamped before the kill');
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_JOURNAL_FILE), 'utf8')).lastId, 'c-03', 'the journal never saw the second batch');
  assert.equal(fs.existsSync(path.join(outDir, BACKFILL_REPORT_FILE)), false);
  dying = false;
  db.beforeUpdate = null;
  db.calls = [];
  const resumed = await run(db, { batchSize: 3, outDir, resume: true });
  assert.equal(resumed.resumed, true);
  assert.deepEqual(updates(db).map((call) => call.path), ['06', '07'].map((n) => `classes/c-${n}`), 'c-04 and c-05 are not written again');
  const stampLines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.deepEqual(stampLines.map((line) => line.path), ['01', '02', '03', '04', '05', '06', '07'].map((n) => `classes/c-${n}`));
  assert.equal(resumed.counters.stamped, stampLines.length, 'stamped == the list\'s stamp lines');
  assert.equal(resumed.counters.stamped, dry.none, 'stamped == the dry run\'s count of records without a district');
  assert.equal(resumed.counters.alreadyStamped, dry.alreadyThisDistrict, 'a record already of this district before the run is still alreadyStamped');
  assert.equal(resumed.counters.seen, dry.records);
  assert.equal(resumed.stampedList.lines, fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').split('\n').length - 1);
  assert.equal(resumed.outcome, 'complete');

  // A record with only an intent line (killed before its write) that something else stamped before the resume:
  // this run did not stamp it, so it is alreadyStamped, not stamped.
  const other = seeded();
  const read = other.getAll.bind(other);
  let killed = false;
  other.getAll = async (...refs) => (await read(...refs)).map((snapshot) => Object.assign(Object.create(snapshot), {
    data: () => {
      if (killed) throw new Error('killed');
      return snapshot.data();
    },
  }));
  other.beforeUpdate = (documentPath) => {
    if (documentPath === 'classes/c-05') killed = true;
  };
  const otherOut = newDirectory();
  await assert.rejects(run(other, { batchSize: 3, outDir: otherOut }), /killed/);
  killed = false;
  other.beforeUpdate = null;
  assert.ok(fs.readFileSync(path.join(otherOut, BACKFILL_STAMPED_LIST_FILE), 'utf8').includes('{"path":"classes/c-06","intent":true}'));
  other.put('classes/c-06', { ...other.dump()['classes/c-06'], [DISTRICT_FIELD]: CURRENT });
  const again = await run(other, { batchSize: 3, outDir: otherOut, resume: true });
  assert.deepEqual([again.counters.stamped, again.counters.alreadyStamped], [6, 2], 'c-06 was not stamped by this run');
});

test('a stamp that committed and lost its answer is counted stamped with its stamp line, and the undo removes it', async () => {
  const db = school({ classes: 4 });
  const before = db.dump();
  const readAt = db.documents.get('classes/c-02').updateTime;
  // c-02: the write commits, then the answer is lost. c-03: the write fails and nothing is stored.
  db.loseAnswer = { 'classes/c-02': { code: 4, message: 'DEADLINE_EXCEEDED: the answer was lost' } };
  db.rejectUpdate = { 'classes/c-03': { code: 14, message: 'UNAVAILABLE: no write' } };
  const outDir = newDirectory();
  const report = await run(db, { outDir });
  const stored = db.documents.get('classes/c-02');
  assert.equal(stored.data[DISTRICT_FIELD], CURRENT, 'the write committed');
  assert.ok(stored.updateTime.seconds > readAt.seconds);
  assert.equal(db.dump()['classes/c-03'][DISTRICT_FIELD], undefined, 'nothing was stored for c-03');
  assert.deepEqual([report.counters.stamped, report.counters.couldNotBeStamped], [3, 1]);
  assert.deepEqual(report.couldNotBeStamped.map((entry) => entry.path), ['classes/c-03']);
  const stampLines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.deepEqual(stampLines.map((line) => line.path), ['classes/c-01', 'classes/c-02', 'classes/c-04']);
  assert.equal(stampLines[1].stampedAt, `${stored.updateTime.seconds}.${String(stored.updateTime.nanoseconds).padStart(9, '0')}`, 'stampedAt is the update time read again');
  assert.equal(report.counters.stamped, stampLines.length);
  // A re-run counts it already of this district: it was stamped once, and only c-03 is left to stamp.
  db.loseAnswer = null;
  db.rejectUpdate = null;
  const rerun = await run(db);
  assert.deepEqual([rerun.counters.alreadyStamped, rerun.counters.stamped], [3, 1]);
  // The undo: the line's time is the record's, so it is removed.
  const typed = { project: PROJECT, district: CURRENT, collection: 'classes' };
  const DELETE = '(the field removed)'; // the fake stores the removal as this value
  assert.ok(readRunForUndo(outDir).stamped.some((entry) => entry.path === 'classes/c-02'));
  const undone = await undoBackfill({
    db, runDir: outDir, ...typed, execute: true, confirmProject: PROJECT, operator: 'Pat Operator', outDir: newDirectory('undo'), confirmWrites: true,
    deleteField: DELETE, sleep: async () => {},
  });
  assert.equal(db.documents.get('classes/c-02').data[DISTRICT_FIELD], DELETE, 'the undo wrote the removal of c-02\'s district');
  // The fake's writes give no time of a write, so the other lines carry none and are left; c-02's carries the time read again.
  assert.deepEqual([undone.counters.listed, undone.counters.removed], [1, 1]);
  assert.deepEqual(Object.keys(db.dump()).sort(), Object.keys(before).sort(), 'no record added or lost');

  // An error after which the record does not carry the district, or carries it with the update time it was read at: couldNotBeStamped.
  const unchanged = school({ classes: 1 });
  unchanged.rejectUpdate = { 'classes/c-01': { code: 4, message: 'DEADLINE_EXCEEDED' } };
  const left = await run(unchanged);
  assert.deepEqual([left.counters.stamped, left.counters.couldNotBeStamped], [0, 1]);
  const sameTime = school({ classes: 1 });
  sameTime.rejectUpdate = { 'classes/c-01': { code: 4, message: 'DEADLINE_EXCEEDED' } };
  sameTime.beforeUpdate = (documentPath, database) => {
    // Something else put this district there with the update time as read: not this write's.
    const record = database.documents.get(documentPath);
    record.data[DISTRICT_FIELD] = CURRENT;
  };
  const notOurs = await run(sameTime);
  assert.deepEqual([notOurs.counters.stamped, notOurs.counters.couldNotBeStamped], [0, 1], 'not newer than the read: not shown to be this write');
  const changedElse = school({ classes: 1 });
  changedElse.rejectUpdate = { 'classes/c-01': { code: 14, message: 'UNAVAILABLE' } };
  changedElse.beforeUpdate = (documentPath, database) => {
    // Something else changed the record (newer than the read), and this write did not commit: no district on it.
    database.put(documentPath, { ...database.documents.get(documentPath).data, name: 'Renamed' });
  };
  const elsewhere = await run(changedElse);
  assert.deepEqual([elsewhere.counters.stamped, elsewhere.counters.couldNotBeStamped], [0, 1], 'newer, without the district: not this write');
});

test('K2: a lost answer is counted stamped only when the record read again is the record as read plus its district', async () => {
  // The write commits and its answer is lost, then a teacher edits the record before it is read again: newer, it
  // carries the district, but it is not the record this write left. Not shown to be this write: listed.
  const edited = school({ classes: 1 });
  edited.loseAnswer = { 'classes/c-01': { code: 4, message: 'DEADLINE_EXCEEDED: the answer was lost' } };
  edited.afterUpdate = (documentPath, database) => {
    database.put(documentPath, { ...database.documents.get(documentPath).data, name: 'Renamed by the teacher' });
  };
  const outDir = newDirectory();
  const afterEdit = await run(edited, { outDir });
  assert.equal(edited.documents.get('classes/c-01').data[DISTRICT_FIELD], CURRENT, 'the write did commit');
  assert.deepEqual([afterEdit.counters.stamped, afterEdit.counters.couldNotBeStamped], [0, 1]);
  assert.deepEqual(afterEdit.couldNotBeStamped.map((entry) => entry.path), ['classes/c-01']);
  const stampLines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.deepEqual(stampLines, [], 'no stamp line: the undo leaves it');

  // The write never commits, and another writer saves the record with the same district and a change of its
  // own (newer, carrying the district): not this write.
  const other = school({ classes: 1 });
  other.rejectUpdate = { 'classes/c-01': { code: 14, message: 'UNAVAILABLE' } };
  other.beforeUpdate = (documentPath, database) => {
    database.put(documentPath, { ...database.documents.get(documentPath).data, name: 'Saved whole', [DISTRICT_FIELD]: CURRENT });
  };
  const notThisWrite = await run(other);
  assert.deepEqual([notThisWrite.counters.stamped, notThisWrite.counters.couldNotBeStamped], [0, 1]);

  // And the lost answer alone (the record as read plus its district) is still counted stamped, at its time.
  const lost = school({ classes: 1 });
  lost.loseAnswer = { 'classes/c-01': { code: 14, message: 'UNAVAILABLE: the answer was lost' } };
  const stamped = await run(lost);
  assert.deepEqual([stamped.counters.stamped, stamped.counters.couldNotBeStamped], [1, 0]);
});

test('K2: sameStoredValue compares stored values exactly', () => {
  assert.equal(sameStoredValue({ a: [1, { b: 'x' }], when: new Date(5), bytes: Buffer.from('ab') }, { a: [1, { b: 'x' }], when: new Date(5), bytes: Buffer.from('ab') }), true);
  for (const [a, b] of [[{ a: 1 }, { a: 1, b: 2 }], [{ a: [1, 2] }, { a: [2, 1] }], [{ when: new Date(5) }, { when: new Date(6) }], [{ bytes: Buffer.from('ab') }, { bytes: Buffer.from('ac') }], [{ a: null }, { a: {} }], [{ a: '1' }, { a: 1 }], [[1], { 0: 1 }]]) {
    assert.equal(sameStoredValue(a, b), false, JSON.stringify([a, b]));
  }
  const left = Object.assign(Object.create({ isEqual(other) { return other.seconds === this.seconds; } }), { seconds: 1 });
  const right = Object.assign(Object.create(Object.getPrototypeOf(left)), { seconds: 1 });
  assert.equal(sameStoredValue(left, right), true, 'Firestore\'s own types by isEqual');
  assert.equal(sameStoredValue(left, Object.assign(Object.create(Object.getPrototypeOf(left)), { seconds: 2 })), false);
});

test('the re-check of 1afd2ede: a link planted at the journal\'s or the list\'s name is never written through', async () => {
  const victims = fs.mkdtempSync(path.join(os.tmpdir(), 'backfill-victims-'));
  try {
    // An interrupted run, then the journal replaced by a link to someone else's file holding the same text.
    const db = school({ classes: 7 });
    const outDir = newDirectory();
    await assert.rejects(run(db, { batchSize: 3, outDir, sleep: async () => { throw new Error('The connection was lost.'); } }), /connection was lost/);
    const journalFile = path.join(outDir, BACKFILL_JOURNAL_FILE);
    const victim = path.join(victims, 'someone-elses.json');
    fs.copyFileSync(journalFile, victim);
    const victimBefore = fs.readFileSync(victim, 'utf8');
    fs.rmSync(journalFile);
    fs.symlinkSync(victim, journalFile);
    const resumed = await run(db, { batchSize: 3, outDir, resume: true });
    assert.equal(resumed.resumed, true);
    assert.equal(fs.readFileSync(victim, 'utf8'), victimBefore, 'the file the link pointed at is unchanged');
    assert.equal(fs.lstatSync(journalFile).isSymbolicLink(), false, 'the link was replaced by the journal itself');
    // The list of what was stamped replaced by a link: the run stops before stamping anything, the file untouched.
    const db2 = school({ classes: 7 });
    const outDir2 = newDirectory();
    await assert.rejects(run(db2, { batchSize: 3, outDir: outDir2, sleep: async () => { throw new Error('The connection was lost.'); } }), /connection was lost/);
    const listFile = path.join(outDir2, BACKFILL_STAMPED_LIST_FILE);
    const victim2 = path.join(victims, 'someone-elses.jsonl');
    fs.writeFileSync(victim2, 'theirs\n');
    fs.rmSync(listFile);
    fs.symlinkSync(victim2, listFile);
    db2.calls = [];
    await assert.rejects(run(db2, { batchSize: 3, outDir: outDir2, resume: true }), /ELOOP|symbolic link/);
    assert.equal(fs.readFileSync(victim2, 'utf8'), 'theirs\n', 'nothing was appended to the file the link pointed at');
    assert.deepEqual(updates(db2), [], 'nothing was stamped');
  } finally {
    fs.rmSync(victims, { recursive: true, force: true });
  }
});

test('B11: a record that cannot be stamped is counted with its path and reason and left; the run is not complete', async () => {
  const db = school();
  db.rejectUpdate = { 'classes/c-03': { code: 3, message: 'Document exceeds the maximum size.' } };
  const before = db.dump()['classes/c-03'];
  const report = await run(db);
  assert.equal(report.outcome, 'not-complete');
  assert.deepEqual(report.couldNotBeStamped, [{ path: 'classes/c-03', reason: 'Document exceeds the maximum size.' }]);
  assert.deepEqual([report.counters.couldNotBeStamped, report.counters.stamped], [1, 4], 'the rest are stamped');
  assert.deepEqual(db.dump()['classes/c-03'], before);
});

test('B12: every run that writes ends with a report: who, what, when, the tool, and every counter', async () => {
  const outDir = newDirectory();
  const report = await run(school(), { outDir, tool: { name: 'scripts/backfill-district.mjs', gitSha: 'abc123' } });
  const stored = JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_REPORT_FILE), 'utf8'));
  assert.deepEqual(stored, report);
  assert.deepEqual([report.project, report.district, report.collection, report.operator], [PROJECT, CURRENT, 'classes', 'Pat Operator']);
  assert.deepEqual(report.tool, { name: 'scripts/backfill-district.mjs', gitSha: 'abc123' });
  assert.ok(!Number.isNaN(Date.parse(report.startedAt)) && !Number.isNaN(Date.parse(report.completedAt)));
  assert.deepEqual(Object.keys(report.counters).sort(), [...COUNTERS].sort());
  assert.deepEqual(report.counters, { seen: 5, stamped: 5, alreadyStamped: 0, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 });
  const text = fs.readFileSync(path.join(outDir, BACKFILL_REPORT_TEXT_FILE), 'utf8');
  COUNTERS.forEach((name) => assert.match(text, new RegExp(`\\| ${name} \\| ${report.counters[name]} \\|`)));
  assert.match(text, /Carried out by: Pat Operator[\s\S]*Tool: scripts\/backfill-district\.mjs abc123/);
});

test('--count on assignments tallies the legacy ones the answer-key shadow\'s short cut does not cover, by the shadow\'s own test', async () => {
  const db = school({ classes: 2 });
  db.put('assignments/a-03', { title: 'Legacy, no version' });
  db.put('assignments/a-04', { schemaVersion: 5, title: 'Version 5 without sections' });
  db.put('assignments/a-05', { schemaVersion: 5, sections: [{ id: 'practice', role: 'practice', questions: [{ questionId: 'q1', type: 'literal', prompt: 'x + 1 = 3', acceptedAnswers: ['2'] }] }] });
  db.calls = [];
  const counts = await countCollection({ db, collection: 'assignments', district: CURRENT });
  // a-01 and a-02 (title only), a-03 and a-04 are legacy; a-05 is a version-5 assignment with sections.
  assert.deepEqual(counts, { collection: 'assignments', records: 5, alreadyThisDistrict: 0, anotherDistrict: 0, none: 5, emptyDistrict: 0, notText: 0, named: {}, legacyAssignments: 4 });
  assert.deepEqual([...new Set(db.calls.map((call) => call.op))], ['query'], 'still reads only');
  assert.equal(Object.hasOwn(await countCollection({ db, collection: 'classes', district: CURRENT }), 'legacyAssignments'), false, 'only for assignments');
  assert.match(backfillPlan().find((entry) => entry.collection === 'assignments').note, /legacy \(not version-5\) assignment[\s\S]*--count tallies them/);
  assert.doesNotMatch(backfillPlan().find((entry) => entry.collection === 'grades').note, /legacy/);
  // The test is imported from the shadow's module, not copied.
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/lib/districtBackfill.mjs'), 'utf8');
  assert.match(source, /assignmentKeyShadow\.planAssignmentKeys\(\{ assignment, existing: null \}\)\)\.outcome === assignmentKeyShadow\.SHADOW_OUTCOME\.NOT_V5/);
  assert.doesNotMatch(source, /schemaVersion\) === 5/);
});

test('--during-closing: when the closing runs out it stops before the next batch, and --resume finishes it', async () => {
  const db = school({ classes: 7 });
  const outDir = newDirectory();
  await assert.rejects(run(db, { batchSize: 3, outDir, beforeStep: stepsAllowed(1) }), /Stopped before the next step/);
  assert.deepEqual(updates(db).map((call) => call.path), ['classes/c-01', 'classes/c-02', 'classes/c-03'], 'the first batch, whole');
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_JOURNAL_FILE), 'utf8')).lastId, 'c-03');
  db.calls = [];
  const resumed = await run(db, { batchSize: 3, outDir, resume: true, beforeStep: stepsAllowed(9) });
  assert.deepEqual(updates(db).map((call) => call.path), ['04', '05', '06', '07'].map((n) => `classes/c-${n}`));
  assert.deepEqual([resumed.outcome, resumed.counters.seen, resumed.counters.stamped], ['complete', 7, 7]);
});
