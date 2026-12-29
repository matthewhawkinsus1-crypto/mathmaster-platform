// THE DISTRICT AN OPERATOR'S RUN IS FOR (scripts/lib/operatorRunDistrict.mjs): --district on the three tools
// that make one pass over the whole project and write one adminAuditLog entry for it. Left out, a run is as
// before while one district is known and no other has a record, and refused after. The runs themselves:
// tests/platform/upwardRegrade.test.mjs, tests/integration/integrityNoteMigration.test.mjs and
// tests/integration/studentIdentity/studentIdentityRepair.test.mjs; each tool as a process:
// tests/integration/studentIdentity/operatorToolsAsProcesses.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_USAGE, districtOn, isOfRun, leftAs, leftByRun, readKnownDistricts, runEntryDistrict, runReadFields, runThatUndoes, settleRunDistrict, typedRunDistrict } from '../../scripts/lib/operatorRunDistrict.mjs';
import { parseApplyArgs } from '../../scripts/apply-upward-regrade.mjs';
import { parseMigrationArgs } from '../../scripts/migrate-integrity-override-notes.mjs';
import { parseRepairArgs } from '../../scripts/student-identity-repair.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HERE = CURRENT_DISTRICT_ID;
const SECOND = 'second-isd';
const NOTHING_READ = /No student's record has been read\.$/;

/** The district records of a database, as functions/lib/districtRecords.js reads them. */
const recordsDb = (statuses = {}) => {
  const documents = {};
  Object.entries(statuses).forEach(([id, status]) => {
    // 'active, not valid': marked active, and failing its own checks.
    if (status === 'active, not valid') { documents[`districts/${id}`] = { status: 'active' }; return; }
    const { record, settings } = districtRecordFromProfile(resolveDistrictProfile(), status === 'ended' ? { status, endedAt: '2026-06-30' } : { status });
    documents[`districts/${id}`] = { ...record, id };
    documents[`districts/${id}/settings/policy`] = settings;
  });
  const snapshot = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) });
  return {
    doc: (where) => ({ get: async () => snapshot(where.split('/').pop(), documents[where]) }),
    collection: (name) => ({
      select: () => ({
        get: async () => ({ docs: Object.keys(documents).filter((where) => where.split('/').length === 2 && where.startsWith(`${name}/`)).map((where) => snapshot(where.split('/')[1], documents[where])) }),
      }),
      where: (field, op, value) => ({
        get: async () => ({
          docs: Object.entries(documents)
            .filter(([where, data]) => where.split('/').length === 2 && where.startsWith(`${name}/`) && data?.[field] === value)
            .map(([where, data]) => snapshot(where.split('/')[1], data)),
        }),
      }),
    }),
  };
};

test('what is typed after --district is an id or is refused before anything is read', () => {
  assert.equal(typedRunDistrict(' tx-desoto '), 'tx-desoto');
  for (const bad of ['', 'TX-Desoto', 'a', '-isd', 'two words', 'a/b', '--execute']) {
    assert.throws(() => typedRunDistrict(bad), /is not a district id .* Nothing has been read\.$/, JSON.stringify(bad));
  }
});

test('what is known is read from the database: the program\'s own list and every record marked active', async () => {
  assert.deepEqual(await readKnownDistricts(recordsDb()), { only: HERE, known: [HERE], recorded: [] }, 'no record yet');
  assert.deepEqual(await readKnownDistricts(recordsDb({ [HERE]: 'active' })), { only: HERE, known: [HERE], recorded: [HERE] });
  for (const status of ['setup', 'suspended', 'ended']) {
    assert.deepEqual(await readKnownDistricts(recordsDb({ [HERE]: 'active', [SECOND]: status })), { only: HERE, known: [HERE], recorded: [HERE, SECOND] }, `a record that is ${status} is not a second known district, and is a record all the same`);
  }
  assert.deepEqual(await readKnownDistricts(recordsDb({ [HERE]: 'active', [SECOND]: 'active' })), { only: null, known: [HERE, SECOND], recorded: [HERE, SECOND] });
  assert.deepEqual(await readKnownDistricts(recordsDb({ [SECOND]: 'active' })), { only: null, known: [HERE, SECOND], recorded: [SECOND] }, 'another\'s alone');
  assert.deepEqual(await readKnownDistricts(recordsDb({ [HERE]: 'active', [SECOND]: 'active, not valid' })), { only: null, known: [HERE, SECOND], recorded: [HERE, SECOND] }, 'marked active and not valid: a second district all the same, and one that can be named');
});

test('a run that names no district is as before while one is known, and refused once a second is', async () => {
  const one = async () => ({ only: HERE, known: [HERE], recorded: [HERE] });
  const two = async () => ({ only: null, known: [HERE, SECOND], recorded: [HERE, SECOND] });
  assert.deepEqual(await settleRunDistrict({ read: one }), { district: null, only: HERE });
  await assert.rejects(settleRunDistrict({ read: two }), (error) => /--district <id> is required now that more than one district is known/.test(error.message) && NOTHING_READ.test(error.message));
  // Over the records themselves.
  assert.deepEqual(await settleRunDistrict({ db: recordsDb() }), { district: null, only: HERE });
  assert.deepEqual(await settleRunDistrict({ db: recordsDb({ [HERE]: 'active' }) }), { district: null, only: HERE });
  await assert.rejects(settleRunDistrict({ db: recordsDb({ [HERE]: 'active', [SECOND]: 'active' }) }), /--district <id> is required/);
});

test('a run that names no district is refused from the moment another district has a record, whatever its status', async () => {
  const REFUSED = /--district <id> is required now that another district has a record \(second-isd\), whatever its status: a run for no district would cross them\. No student's record has been read\.$/;
  await assert.rejects(settleRunDistrict({ read: async () => ({ only: HERE, known: [HERE], recorded: [HERE, SECOND] }) }), REFUSED);
  for (const status of ['setup', 'suspended', 'ended']) {
    const db = recordsDb({ [HERE]: 'active', [SECOND]: status });
    await assert.rejects(settleRunDistrict({ db }), REFUSED, status);
    // Named, the run is this district's, and a row naming none is still its own: one district is known.
    assert.deepEqual(await settleRunDistrict({ named: HERE, db }), { district: HERE, only: HERE }, status);
    // The other cannot be named: it is not one MathMaster knows.
    await assert.rejects(settleRunDistrict({ named: SECOND, db }), /--district second-isd is not a district MathMaster knows/, status);
  }
  assert.deepEqual(await settleRunDistrict({ named: SECOND, db: recordsDb({ [HERE]: 'active', [SECOND]: 'active, not valid' }) }), { district: SECOND, only: null });
});

test('the rows a run leaves are counted apart, and the way back is its own district\'s', () => {
  const rows = [{ district: HERE }, { district: SECOND }, {}, { district: '' }, { exists: true, data: () => ({ district: SECOND }) }];
  assert.deepEqual(rows.map(leftAs), ['another', 'another', 'none', 'none', 'another']);
  assert.deepEqual(leftByRun({ district: HERE, only: null }, rows), { anotherDistrict: 2, namingNoDistrict: 2 });
  assert.deepEqual(leftByRun({ district: HERE, only: HERE }, rows), { anotherDistrict: 2, namingNoDistrict: 0 });
  assert.deepEqual(leftByRun(null, rows), { anotherDistrict: 0, namingNoDistrict: 0 });
  assert.equal(districtOn({ district: SECOND }), SECOND);
  assert.equal(districtOn({}), undefined);

  const run = { district: HERE, only: null };
  assert.deepEqual(runThatUndoes(run, HERE), { district: HERE, only: HERE }, 'its own run: the rows naming none that run stamped are its own');
  assert.equal(isOfRun(runThatUndoes(run, HERE), {}), true);
  assert.equal(isOfRun(runThatUndoes(run, HERE), { district: SECOND }), false);
  assert.equal(runThatUndoes(run, undefined), run, 'a run whose entry carries no district: as the run is');
  assert.equal(isOfRun(runThatUndoes(run, undefined), {}), false);
  assert.throws(() => runThatUndoes(run, SECOND), /^Error: That run was for second-isd, not tx-desoto\. Nothing has been written\.$/);
  const asBefore = { district: null, only: HERE };
  assert.equal(runThatUndoes(asBefore, SECOND), asBefore);
  assert.equal(runThatUndoes(null, SECOND), null);
});

test('a run for a district: one MathMaster knows, or refused; and never settled on records that could not be read', async () => {
  const one = async () => ({ only: HERE, known: [HERE] });
  const two = async () => ({ only: null, known: [HERE, SECOND] });
  assert.deepEqual(await settleRunDistrict({ named: HERE, read: one }), { district: HERE, only: HERE });
  assert.deepEqual(await settleRunDistrict({ named: SECOND, read: two }), { district: SECOND, only: null });
  await assert.rejects(settleRunDistrict({ named: SECOND, read: one }), (error) => /--district second-isd is not a district MathMaster knows/.test(error.message) && NOTHING_READ.test(error.message));
  const failing = async () => { throw new Error('the database could not be reached'); };
  for (const named of [null, HERE]) {
    await assert.rejects(settleRunDistrict({ named, read: failing }), (error) => /could not be read \(the database could not be reached\)/.test(error.message) && NOTHING_READ.test(error.message));
  }
});

test('whose a roster row is: the run\'s district\'s own; one naming none only while that district is the one known', () => {
  const rows = { here: { district: HERE }, second: { district: SECOND }, none: {}, empty: { district: '' } };
  const of = (run) => Object.fromEntries(Object.entries(rows).map(([name, row]) => [name, isOfRun(run, row)]));
  assert.deepEqual(of(null), { here: true, second: true, none: true, empty: true }, 'a run as before: every row');
  assert.deepEqual(of({ district: null, only: HERE }), { here: true, second: true, none: true, empty: true });
  assert.deepEqual(of({ district: HERE, only: HERE }), { here: true, second: false, none: true, empty: true });
  assert.deepEqual(of({ district: HERE, only: null }), { here: true, second: false, none: false, empty: false }, 'a second known: a row naming none is nobody\'s');
  assert.deepEqual(of({ district: SECOND, only: null }), { here: false, second: true, none: false, empty: false });
  // A snapshot answers as its data does.
  assert.equal(isOfRun({ district: SECOND, only: null }, { exists: true, data: () => ({ district: SECOND }) }), true);
  assert.equal(isOfRun({ district: SECOND, only: null }, { exists: true, data: () => ({ district: HERE }) }), false);
});

test('the run\'s own entry carries the district named and nothing for a run as before; the row\'s district is read only for a named run', () => {
  assert.deepEqual(runEntryDistrict({ district: SECOND, only: null }), { district: SECOND });
  assert.deepEqual(runEntryDistrict({ district: null, only: HERE }), {});
  assert.deepEqual(runEntryDistrict(null), {});
  assert.deepEqual(runReadFields({ district: SECOND, only: null }), ['district']);
  assert.deepEqual(runReadFields({ district: null, only: HERE }), []);
  assert.deepEqual(runReadFields(null), []);
});

test('each of the three tools takes --district, refuses a value that is no id, settles it before its run and passes it on', () => {
  const parsers = {
    'scripts/apply-upward-regrade.mjs': (extra) => parseApplyArgs(['--project', 'p', '--from', 'r.json', ...extra], {}),
    'scripts/migrate-integrity-override-notes.mjs': (extra) => parseMigrationArgs(['--project', 'p', ...extra]),
    'scripts/student-identity-repair.mjs': (extra) => parseRepairArgs(['--project', 'p', ...extra]),
  };
  assert.match(DISTRICT_USAGE, /^ {2}--district <id> {2,}/);
  for (const [file, parse] of Object.entries(parsers)) {
    assert.equal(parse([]).district, null, `${file}: left out`);
    assert.equal(parse(['--district', SECOND]).district, SECOND, file);
    assert.throws(() => parse(['--district', 'Second ISD']), /is not a district id/, file);
    assert.throws(() => parse(['--district']), /--district needs a value/, file);
    const source = fs.readFileSync(path.join(repoRoot, file), 'utf8');
    const settled = source.indexOf('run = await settleRunDistrict({ named: options.district, db });');
    const started = source.search(/await run(UpwardRegrade|IntegrityOverrideNoteMigration|StudentIdentityRepair)\(\{/);
    assert.ok(settled > 0 && started > settled, `${file}: the district is settled before the run starts`);
    assert.match(source.slice(settled, started), /process\.exitCode = 2;[\s\S]*return;/, `${file}: a refusal ends the tool`);
    const call = source.slice(started, source.indexOf('});', started));
    assert.match(call, /[{,\s]run,?\s/, `${file}: the settled district is passed on to the run`);
    assert.match(source, /^\$\{DISTRICT_USAGE\}$|^ {2}--district <id> {2,}/m, `${file}: its --help says so`);
  }
});
