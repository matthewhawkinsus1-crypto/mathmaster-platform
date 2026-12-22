// AUDIT SCRIPT (docs/handoffs/lanes/built-in-ai-audit.md). Reads the product, changes nothing, calls no AI.
// Which questions in the lesson files would show a tool's built-in sample problem? A question is compiled twice: as written,
// and with only its prompt and student actions. If the two come out the same, none of its mathematics was read.
import { readFileSync } from 'node:fs';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { validateQuestionsSemantics } from '../../src/platform/contract/semanticValidation.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { lessonFiles } from '../../scripts/lib/classworkExampleCoverageReport.mjs';

const root = new URL('../../', import.meta.url).pathname;
const NOT_MATH = new Set(['prompt', 'questionId', 'id', 'sectionId', 'hints', 'supportHints', 'misconceptions', 'attemptFeedback', 'solutionReview', 'guidedNotes', 'guidedSteps', 'referenceInfo', 'example', 'scaffold',
  'answer', 'questionWeight', 'questionWeightBasis', 'dok', 'difficultyBand', 'standard', 'primaryStandard', 'alignments', 'activityRole', 'calculatorPolicy', 'directionSteps', 'context', 'translations', 'referenceSheet', 'purpose', 'title', 'assessedConstruct', 'taskType', 'showEquation']);
const math = (question) => JSON.stringify(Object.fromEntries(Object.entries(question).filter(([key]) => !NOT_MATH.has(key)).sort(([a], [b]) => a.localeCompare(b))));
const compileOne = (assignment, question) => compileAuthoringIntentV5({ schemaVersion: 5, assignment, sections: [{ role: 'classwork', title: 'C', questions: [question] }] }).package.sections[0].questions[0];
const files = process.argv.slice(2).length ? process.argv.slice(2) : lessonFiles(root);
const total = { files: 0, questions: 0, pass: 0, errors: 0, warnings: 0, sample: 0 };
for (const file of files) {
  const raw = JSON.parse(readFileSync(new URL(file, `file://${root}`), 'utf8'));
  total.files += 1;
  try {
    const parsed = parseAssignmentBlueprintText(JSON.stringify(raw));
    validateAssignmentQuestions(parsed.questions);
    const semantic = validateQuestionsSemantics(parsed.questions);
    const model = buildAssignmentV5PreflightModel(parsed.assignmentV5);
    const errors = new Set([...semantic.errors, ...model.errors]);
    total.warnings += new Set([...parsed.warnings, ...semantic.warnings, ...model.warnings]).size;
    if (errors.size) { total.errors += 1; console.log('ERRORS', file, [...errors][0].slice(0, 200)); } else total.pass += 1;
  } catch (error) { total.errors += 1; console.log('REFUSED', file, String(error.message).slice(0, 200)); }
  const assignment = { title: 't', courseId: raw.assignment?.courseId || 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' };
  for (const question of (raw.sections || []).flatMap((section) => section.questions || [])) {
    total.questions += 1;
    let full; let bare;
    try { full = compileOne(assignment, question); } catch { continue; }
    try { bare = compileOne(assignment, { prompt: question.prompt, studentActions: question.studentActions, ...(question.type ? { type: question.type } : {}) }); } catch { continue; }
    if (math(full) === math(bare)) { total.sample += 1; console.log('SAMPLE PROBLEM', file, question.questionId || '', full.type, String(question.prompt).slice(0, 90)); }
  }
}
console.log(JSON.stringify(total));
