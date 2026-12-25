// "BUILD HONORS DEPTH WITH MATHMASTER AI" IS OFF, AND WHEN IT IS ON IT OBEYS WHAT THE OTHER AI CALLABLES OBEY
// (the owner's AI-12 of 2026-12-22; docs/plans/switch-ledger/notes/honors-builder-off.md).
//
// Two locks, both off: the server's setting (functions/lib/honorsAiBuilder.js) and the browser's constant. With the
// server's on, "pause all AI" and the district's budget hold it, and its cost is in the ledger. Google's AI is stood in for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, dumpStore, modulesOf } from './helpers/wrappedFunctionsProof.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { costMicrosOf, monthDocId } from '../../functions/shared/aiLessonImportPolicy.mjs';

const { assignmentAiReserveMicros } = createRequire(new URL('../../functions/index.js', import.meta.url))('./lib/assignmentAiMeter.js');
const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const USAGE = { inputTokens: 5000, outputTokens: 800, totalTokens: 5800 };
let sent = 0;
let answer = USAGE;
const ENTRY = {
  file: 'entry.js', nowMs: NOW, fresh: true,
  load: { standIns: {
    './lib/config': (real) => ({ ...real, readGeminiApiKey: () => 'test-key' }),
    './lib/geminiAssignmentAi': (real) => ({
      ...real,
      callGeminiAssignmentAuthor: async (request) => {
        const { model } = request;
        sent += 1;
        // The real client, given a stand-in for the network.
        if (typeof answer === 'function') return real.callGeminiAssignmentAuthor({ ...request, fetchImpl: answer });
        return { model, responseId: 'response-1', assignmentJson: '{}', usage: answer, diagnostics: null };
      },
    }),
  } },
};
const SETTING = 'platformSettings/honorsAiBuilder';
const PAUSE = 'platformSettings/aiKillSwitch';
const ON = { [SETTING]: { allowed: true } };
const MONTH = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;
const COUNTER = `assignmentAiUsage/${CALLERS.teacher.uid}`;
const PROMPT = '# MathMaster Honors-depth repair\n\nRepair the depth of this assignment.';
const call = async (seed = {}, { auth = CALLERS.teacher, wrapDb = (db) => db } = {}) => {
  sent = 0;
  const result = await runOnce(modulesOf(ENTRY).wrapped, 'authorHonorsAssignmentWithGemini', { data: { prompt: PROMPT }, auth }, { makeDb: () => wrapDb(documentDb(seed)), dump: dumpStore, nowMs: NOW });
  const after = Object.fromEntries(result.after);
  const under = (place) => Object.entries(after).filter(([path]) => path.startsWith(`${place}/`)).map(([, record]) => record);
  return { after, failed: result.outcome.failed, lines: under('aiUsageLedger'), audits: under('assignmentAiAudit') };
};

test('the Honors builder ships off: with no setting, a false one or a garbled one, nothing is sent, held or counted, and the teacher is told so', async () => {
  for (const seed of [{}, { [SETTING]: { allowed: false } }, { [SETTING]: { allowed: 'true' } }, { [SETTING]: {} }]) {
    // eslint-disable-next-line no-await-in-loop
    const run = await call(seed);
    assert.equal(run.failed?.code, 'failed-precondition', JSON.stringify(seed));
    assert.equal(run.failed.message, 'Building Honors depth with MathMaster AI is turned off. Nothing was sent.');
    assert.equal(sent, 0);
    assert.equal(run.after[MONTH], undefined, 'nothing is held against the budget');
    assert.equal(run.after[COUNTER], undefined, 'the daily count is untouched');
    assert.deepEqual([run.lines, run.audits], [[], []]);
  }
});

test('a setting that cannot be read is off', async () => {
  const run = await call(ON, { wrapDb: (db) => {
    const collection = db.collection;
    db.collection = (name) => {
      const real = collection(name);
      return name === 'platformSettings' ? { ...real, doc: (id) => (id === 'honorsAiBuilder' ? { get: async () => { throw new Error('down'); } } : real.doc(id)) } : real;
    };
    return db;
  } });
  assert.match(run.failed.message, /turned off/);
  assert.equal(sent, 0);
});

test('"pause all AI" stops the Honors builder even when its own setting is on; a pause that is garbled refuses too', async () => {
  const paused = await call({ ...ON, [PAUSE]: { allowed: false } });
  assert.equal(paused.failed.code, 'failed-precondition');
  assert.match(paused.failed.message, /paused for the whole platform/);
  assert.equal(sent, 0);
  assert.equal(paused.after[COUNTER], undefined);
  assert.equal((await call({ ...ON, [PAUSE]: { allowed: 'no' } })).failed.code, 'unavailable');
  assert.equal(sent, 0);
});

test('turned on, it is held against the district\'s month and settled to what was used, with one ledger line; a district over its budget is refused with nothing sent', async () => {
  const run = await call(ON);
  assert.equal(run.failed, undefined, run.failed?.message);
  assert.equal(sent, 1);
  assert.deepEqual([run.after[MONTH].reservedMicros, run.after[MONTH].settledMicros], [0, costMicrosOf({ tokensIn: 5000, tokensOut: 800 })]);
  assert.equal(run.lines.length, 1);
  assert.deepEqual([run.lines[0].part, run.lines[0].outcome, run.lines[0].district, run.lines[0].teacherUid], ['authoring', 'ok', CURRENT, CALLERS.teacher.uid]);
  assert.equal(run.lines[0].reservedMicros, await assignmentAiReserveMicros(PROMPT.length), 'the whole of what it can cost is held');
  // A district nobody has set a budget for is counted, not refused, however much it has used.
  const unset = await call({ ...ON, [MONTH]: { district: CURRENT, reservedMicros: 0, settledMicros: 1e12 } });
  assert.equal(unset.failed, undefined, unset.failed?.message);
  assert.equal(sent, 1);
  const tight = await call({ ...ON, [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 1000 } });
  assert.equal(tight.failed.code, 'resource-exhausted');
  assert.match(tight.failed.message, /budget for the month is used up/);
  assert.equal(sent, 0);
  assert.equal(tight.after[COUNTER], undefined);
});

test('an answer that is cut off or refused still costs what it used, thinking included; a failure that used nothing costs nothing; nothing stays held', async () => {
  try {
    answer = async () => ({ ok: true, status: 200, text: async () => JSON.stringify({
      candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{' }] } }],
      usageMetadata: { promptTokenCount: 5000, candidatesTokenCount: 800, totalTokenCount: 9000 },
    }) });
    const cut = await call(ON);
    assert.equal(cut.failed.code, 'resource-exhausted');
    assert.deepEqual([cut.after[MONTH].reservedMicros, cut.after[MONTH].settledMicros], [0, costMicrosOf({ tokensIn: 5000, tokensOut: 4000 })]);
    assert.equal(cut.lines[0].outcome, 'failed');
    answer = async () => { throw new Error('the network is down'); };
    const down = await call(ON);
    assert.equal(down.failed.code, 'unavailable');
    assert.deepEqual([down.after[MONTH].reservedMicros, down.after[MONTH].settledMicros], [0, 0]);
  } finally { answer = USAGE; }
});

test('Pre-Flight offers no Honors build button, and says in plain words what a teacher can do instead', () => {
  const service = executableSource(readFileSync('src/services/assignmentAiService.js', 'utf8'));
  assert.match(service, /export const HONORS_AI_BUILDER_ON = false;/);
  assert.match(service, /export const HONORS_AI_BUILD_OFFERED = AI_BUILD_OFFERED && HONORS_AI_BUILDER_ON;/);
  const modal = executableSource(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'));
  // Shown only where the district has AI (a district without it never had the button), and only while the builder is off.
  const note = modal.match(/\{AI_BUILD_OFFERED && !HONORS_AI_BUILD_OFFERED && \(\s*<div data-honors-ai-builder="off"[\s\S]*?<\/div>\s*\)\}/)?.[0];
  assert.ok(note, 'the note stands where the button was');
  assert.doesNotMatch(note, /turned off|MathMaster AI/, 'a teacher is told what works, not which switch is off (polish walk row 518)');
  assert.match(note, /write the Honors questions yourself/);
  assert.match(note, /copy the request/);
  assert.doesNotMatch(note, /Google|Gemini|server|configur|deploy|secret/i, 'no internal words');
  // Nothing else in the Honors step sends the teacher to a button that is not there.
  const recipes = readFileSync('src/platform/rigor/honorsExtensionRecipes.js', 'utf8');
  assert.doesNotMatch(recipes, /Use the MathMaster AI/);
  // The routes the note names are still there, outside any AI gate.
  assert.match(modal, /onClick=\{copyHonorsDepthRepairRequest\}/);
  assert.match(modal, /onClick=\{pasteHonorsDepthResult\}/);
});

test('the amount held is the right amount, worked out by hand', async () => {
  // 3,000 letters are 1,000 tokens, plus 3,000 for the fixed instructions, at 3 millionths of a dollar: 12,000.
  // The longest answer is 30,000 tokens at 15 millionths: 450,000. Together 462,000, which is 46.2 cents.
  assert.equal(await assignmentAiReserveMicros(3000), 462_000);
});
