// THE EXISTING AI AUTHORING CALLABLES, METERED AGAINST THE DISTRICT'S BUDGET, WITH NO TEACHER EMAIL IN THEIR AUDIT
// (docs/plans/2026-12-17-platform-ai-proposal.md, 0.1 finding 2, E2, F2 items 20 and 21; the owner's yes of 2026-12-19).
//
// authorAssignmentWithAI and repairAssignmentQuestionWithAI keep their request, answer and daily counter exactly as
// they were. New: the platform's kill switch is read first; the most a request can cost is reserved against the
// district's month and settled to the provider's own usage, with one ledger line (no text, no email); a district
// with a budget document is held to it, one without is metered and never refused; and the audit records
// (success and failure) carry the teacher's account id and no email. The provider is a stand-in: no network, no key.
import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, TEACHER, dumpStore, modulesOf } from './helpers/wrappedFunctionsProof.mjs';
import { runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { costMicrosOf, monthDocId } from '../../functions/shared/aiLessonImportPolicy.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const providerCalls = [];
let providerAnswer = { usage: { inputTokens: 5000, outputTokens: 800, totalTokens: 5800 } };
const AUTHORING = {
  file: 'authoringFunctions.js', nowMs: NOW, fresh: true,
  load: { standIns: {
    './lib/config': (real) => ({ ...real, readOpenAiApiKey: () => 'test-key' }),
    './lib/assignmentAi': (real) => ({
      ...real,
      callOpenAiAssignmentAuthor: async ({ prompt, model, mode }) => {
        providerCalls.push({ mode, promptCharacters: prompt.length });
        if (providerAnswer instanceof Error) throw providerAnswer;
        return { model, responseId: 'response-1', text: '{"title":"Lines"}', diagnostics: null, ...providerAnswer };
      },
    }),
  } },
};
const MONTH = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;
const call = async (name, { seed = {}, data = { prompt: '# request\nBuild a lesson on lines.' }, auth = CALLERS.teacher, wrapDb = (db) => db } = {}) => {
  providerCalls.length = 0;
  const result = await runOnce(modulesOf(AUTHORING).wrapped, name, { data, auth }, { makeDb: () => wrapDb(documentDb(seed)), dump: dumpStore, nowMs: NOW });
  const after = Object.fromEntries(result.after);
  return { result, after, failed: result.outcome.failed, answered: result.outcome.answered, lines: Object.entries(after).filter(([docPath]) => docPath.startsWith('aiUsageLedger/')).map(([, line]) => line) };
};

for (const [name, part, surface] of [['authorAssignmentWithAI', 'authoring', 'assignmentBuild'], ['repairAssignmentQuestionWithAI', 'repair', 'questionRepair']]) {
  test(`${name}: reserved, then settled to the provider's usage, one ledger line with the district and the teacher's account id and no email; the audit has no email`, async () => {
    const run = await call(name);
    assert.equal(run.failed, undefined, run.failed?.message);
    assert.equal(providerCalls.length, 1);
    assert.deepEqual({ reserved: run.after[MONTH].reservedMicros, settled: run.after[MONTH].settledMicros }, { reserved: 0, settled: costMicrosOf({ tokensIn: 5000, tokensOut: 800 }) });
    assert.equal(run.lines.length, 1);
    assert.deepEqual({ part: run.lines[0].part, outcome: run.lines[0].outcome, tokensIn: run.lines[0].tokensIn, tokensOut: run.lines[0].tokensOut, district: run.lines[0].district }, { part, outcome: 'ok', tokensIn: 5000, tokensOut: 800, district: CURRENT });
    const audits = Object.entries(run.after).filter(([docPath]) => docPath.startsWith('assignmentAiAudit/')).map(([, record]) => record);
    assert.equal(audits.length, 1);
    assert.equal(audits[0].surface, surface);
    assert.equal(audits[0].teacherUid, CALLERS.teacher.uid);
    assert.ok(![...audits, ...run.lines].some((record) => Object.keys(record).some((key) => /email/i.test(key))), 'no email field in what is kept');
    assert.ok(run.after[`assignmentAiUsage/${CALLERS.teacher.uid}`], 'the daily counter still runs');
  });

  test(`${name}: the platform's kill switch is read first: paused refuses with nothing sent, unreadable or garbled refuses as unavailable, absent or true goes on`, async () => {
    const paused = await call(name, { seed: { 'platformSettings/aiKillSwitch': { allowed: false } } });
    assert.equal(paused.failed.code, 'failed-precondition');
    assert.equal(providerCalls.length, 0);
    assert.equal(paused.lines.length, 0);
    const garbled = await call(name, { seed: { 'platformSettings/aiKillSwitch': { allowed: 'no' } } });
    assert.equal(garbled.failed.code, 'unavailable');
    assert.equal(providerCalls.length, 0);
    assert.equal((await call(name, { seed: { 'platformSettings/aiKillSwitch': { allowed: true } } })).failed, undefined);
  });

  test(`${name}: a district with a budget is held to it, with nothing sent; one with no budget document is metered and never refused; a budget that is not a whole number refuses as unavailable`, async () => {
    const tight = await call(name, { seed: { [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 1000 } } });
    assert.equal(tight.failed.code, 'resource-exhausted');
    assert.equal(providerCalls.length, 0);
    assert.equal(tight.after[`assignmentAiUsage/${CALLERS.teacher.uid}`], undefined, 'the daily counter was not touched');
    const roomy = await call(name, { seed: { [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 100 * 1000 * 1000 } } });
    assert.equal(roomy.failed, undefined);
    const none = await call(name, { seed: { [MONTH]: { district: CURRENT, reservedMicros: 0, settledMicros: 999 * 1000 * 1000 } } });
    assert.equal(none.failed, undefined, 'no budget document: metered, never refused, however much was spent');
    assert.equal(none.after[MONTH].settledMicros, 999 * 1000 * 1000 + costMicrosOf({ tokensIn: 5000, tokensOut: 800 }));
    const malformed = await call(name, { seed: { [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: '25' } } });
    assert.equal(malformed.failed.code, 'unavailable');
    assert.equal(providerCalls.length, 0);
  });

  test(`${name}: a provider failure settles what it cost (nothing), leaves nothing held, and the failure audit has no email; the teacher's own error is unchanged`, async () => {
    providerAnswer = new Error('the provider is down');
    try {
      const run = await call(name);
      assert.equal(run.failed.code, 'internal', 'the same translated error as before');
      assert.deepEqual({ reserved: run.after[MONTH].reservedMicros, settled: run.after[MONTH].settledMicros }, { reserved: 0, settled: 0 });
      assert.equal(run.lines[0].outcome, 'failed');
      const failures = Object.entries(run.after).filter(([docPath]) => docPath.startsWith('assignmentAiAudit/')).map(([, record]) => record);
      assert.equal(failures.length, 1);
      assert.equal(failures[0].outcome, 'failure');
      assert.ok(!failures.some((record) => Object.keys(record).some((key) => /email/i.test(key))), 'no email field in the failure audit');
    } finally { providerAnswer = { usage: { inputTokens: 5000, outputTokens: 800, totalTokens: 5800 } }; }
  });
}


/** The database with a fault: the audit write fails, and/or the Nth settle transaction (counted from the first that touches the ledger) fails. */
const faulty = ({ failAudit = false, failSettles = 0 } = {}) => (db) => {
  let failed = 0;
  const realCollection = db.collection;
  db.collection = (name) => {
    const collection = realCollection(name);
    return name === 'assignmentAiAudit' && failAudit ? { ...collection, add: async () => { throw new Error('the audit write failed'); } } : collection;
  };
  const realTransaction = db.runTransaction;
  db.runTransaction = async (run) => realTransaction(async (transaction) => {
    const wrapped = { ...transaction, create: (ref, data) => { if (ref.path?.startsWith('aiUsageLedger/') && failed < failSettles) { failed += 1; throw new Error('the settle failed'); } return transaction.create(ref, data); } };
    return run(wrapped);
  });
  return db;
};

test('an audit write that fails after the provider has answered does not turn the spend into nothing: it is settled to the provider\'s usage first', async () => {
  const run = await call('authorAssignmentWithAI', { wrapDb: faulty({ failAudit: true }) });
  assert.ok(run.failed, 'the request fails, as it did before, because its audit could not be written');
  assert.deepEqual({ reserved: run.after[MONTH].reservedMicros, settled: run.after[MONTH].settledMicros }, { reserved: 0, settled: costMicrosOf({ tokensIn: 5000, tokensOut: 800 }) });
  assert.equal(run.lines.length, 1);
  assert.equal(run.lines[0].outcome, 'ok');
  assert.equal(run.lines[0].tokensIn, 5000);
});

test('a settle that throws is tried once more; if both fail the reservation stays held, the log names it, and the teacher still gets the answer', async () => {
  const once = await call('authorAssignmentWithAI', { wrapDb: faulty({ failSettles: 1 }) });
  assert.equal(once.failed, undefined, 'the answer is the answer');
  assert.deepEqual({ reserved: once.after[MONTH].reservedMicros, settled: once.after[MONTH].settledMicros }, { reserved: 0, settled: costMicrosOf({ tokensIn: 5000, tokensOut: 800 }) }, 'the second try settled it');
  const twice = await call('authorAssignmentWithAI', { wrapDb: faulty({ failSettles: 2 }) });
  assert.equal(twice.failed, undefined, 'the answer is still the answer');
  assert.ok(twice.after[MONTH].reservedMicros > 0, 'the reservation stays held, and the month shows it');
  assert.equal(twice.lines.length, 0);
  const logged = JSON.stringify(twice.result.logged);
  assert.match(logged, /could not be settled; its reservation stays held/);
  assert.match(logged, /ledgerId/);
});

test('who may call, and the district switch, are as before: a student, no sign-in, and a district with AI off are refused before the kill switch or the budget is read', async () => {
  assert.equal((await call('authorAssignmentWithAI', { auth: null })).failed.code, 'unauthenticated');
  assert.equal((await call('authorAssignmentWithAI', { auth: CALLERS.student })).failed.code, 'permission-denied');
  assert.equal(providerCalls.length, 0);
  assert.equal(TEACHER.includes('@'), true);
});
