// THE SERVER'S OWN MARKING STEP, ALONE: the one function the server marks with, run here on the Exit Ticket questions
// of teacher-import-jsons/. No emulator, no network, no database; it writes nothing but its output.
//   node docs/handoffs/lanes/answer-keys-design/measure/serverTime.mjs [rounds, default 5]
// Two groups, never added together:
//   answerBoxes  a full right answer, as the screen sends it
//   tools        made-up work in the tool's field names, built by the repository's own parity audit. It is not what a
//                student would send, so a tool may stop early: read these times as a floor.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spread } from './stats.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const load = (file) => import(path.join(ROOT, file));
const { realItems } = await load('scripts/lib/gradingParityAudit/realItems.mjs');
const { toolWorkCasesFor } = await load('scripts/lib/gradingParityAudit/audit.mjs');
const { gradeServerResponse } = await load('functions/shared/serverGrading/serverResponseGrading.mjs');
const { deliveredQuestionForGrading } = await load('functions/shared/serverGrading/deliveredQuestion.mjs');
const { gradeMultiAnswerResponse, normalizeOrdinaryResponse } = await load('functions/shared/ordinaryResponseGrading.mjs');
const { buildToolResponse } = await load('functions/shared/serverGrading/toolResponseContract.mjs');
const { createRng } = await load('scripts/lib/graderFuzz/prng.mjs');

const ROUNDS = Math.max(1, Number(process.argv[2]) || 5);
const plain = (value) => JSON.parse(JSON.stringify(value));
const items = realItems({ seats: 2 }).items.filter((item) => item.question.activityRole === 'dol' || item.section === 'dol');
const cases = [];
const rng = createRng('answer-keys-measure');
for (const item of items) {
  const question = deliveredQuestionForGrading(item.question);
  if (question.type === 'multiAnswer') {
    const answers = Object.fromEntries((question.answerFields || []).map((field) => [field.id, String(field.answer ?? '')]));
    const graded = gradeMultiAnswerResponse(question, answers);
    cases.push({ group: 'answerBoxes', kind: item.question.type, question, response: plain(normalizeOrdinaryResponse({ question, answerState: { parts: graded.parts } })) });
    continue;
  }
  const work = toolWorkCasesFor(item, rng, 3);
  work.forEach((made) => cases.push({ group: 'tools', kind: item.question.type, question: made.question, response: buildToolResponse({ question: made.question, work: made.work }) }));
}
const times = { answerBoxes: {}, tools: {} };
const outcome = { answerBoxes: { right: 0, notRight: 0, refused: 0 }, tools: { right: 0, notRight: 0, refused: 0 } };
const first = [];
for (let round = 0; round < ROUNDS; round += 1) {
  for (const entry of cases) {
    const started = performance.now();
    const result = gradeServerResponse({ question: entry.question, response: entry.response });
    const ms = performance.now() - started;
    if (round === 0) outcome[entry.group][!result.graded ? 'refused' : result.isCorrect ? 'right' : 'notRight'] += 1;
    if (!result.graded) continue; // refused before marking: its time says nothing
    if (round === 0) first.push(ms);
    (times[entry.group][entry.kind] ||= []).push(ms);
  }
}
const summary = (group) => ({ questionsVersionsOrCases: cases.filter((entry) => entry.group === group).length, outcome: outcome[group], all: spread(Object.values(times[group]).flat()), byKind: Object.fromEntries(Object.entries(times[group]).map(([kind, list]) => [kind, spread(list)])) });
console.log(JSON.stringify({ rounds: ROUNDS, madeUpStudentsPerQuestion: 2, versionsRead: items.length, answerBoxes: summary('answerBoxes'), tools: summary('tools'), firstTimeEachCaseRan: spread(first), noTimeForTheseKinds: [...new Set(items.map((item) => item.question.type))].filter((kind) => !times.answerBoxes[kind] && !times.tools[kind]) }, null, 2));
