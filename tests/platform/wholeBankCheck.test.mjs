/*
 * THE WHOLE BANK, CHECKED ON EVERY PULL REQUEST (scripts/lib/wholeBank/).
 *
 * The quick mode: every released question, every option and key marked by the
 * server's own grader, and a spread of the versions of each. The same check
 * looks at far more versions as a command: node scripts/check-whole-bank.mjs.
 *
 * Red here means one of three things, and the message says which:
 *   - a question now has a fault it did not have: fix the question;
 *   - a question's words, key or formulas changed and no rule can work its
 *     answer out: run `node scripts/check-whole-bank.mjs --accept-keys`, READ
 *     each answer it prints, and commit the record;
 *   - a question could not be checked at all.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compareRecord, recordFor, workedRows } from '../../scripts/lib/wholeBank/keyRecord.mjs';
import { faultKey, isNote, pathBanks, runWholeBank } from '../../scripts/lib/wholeBank/run.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../../scripts/${name}`, import.meta.url), 'utf8'));
const run = await runWholeBank({ mode: 'quick', threads: 2 });

test('every released question was checked, and none has a fault nobody holds', (t) => {
  t.diagnostic(`${run.rows.length} rows in ${Math.round(run.ms / 1000)} s`);
  assert.deepEqual(run.errors.map((entry) => `${entry.bank} ${entry.id}: ${entry.error}`), []);
  assert.ok(run.rows.length > 9000, `${run.rows.length} rows`);
  assert.ok(run.rows.reduce((sum, row) => sum + row.optionsMarked, 0) > 10000, 'the server marked the options');
  const known = new Set(read('whole-bank-known-faults.json').faults.map((entry) => entry.fault));
  const fresh = run.faults.filter((fault) => !isNote(fault) && !known.has(faultKey(fault)));
  assert.deepEqual([...new Set(fresh.map((fault) => `${faultKey(fault)}: ${fault.detail} ${fault.seen}`))], []);
});

test('no answer changed that nobody has read', () => {
  const { changed, added } = compareRecord(read('whole-bank-key-record.json'), recordFor(pathBanks()), workedRows(run.rows));
  assert.deepEqual([...changed, ...added], [], 'read each answer with: node scripts/check-whole-bank.mjs --accept-keys');
});
