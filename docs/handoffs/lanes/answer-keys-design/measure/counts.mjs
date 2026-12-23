// WHAT WOULD MOVE: Exit Ticket and Quiz questions in this repository's lesson files, by kind, and whether today's
// server can already mark them. Reads files only; opens no database and no network; writes nothing but its output.
//   node docs/handoffs/lanes/answer-keys-design/measure/counts.mjs [students, default 5]
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const load = (file) => import(path.join(ROOT, file));
const { parseAssignmentBlueprintText } = await load('src/assignmentBlueprint.js');
const { getStoredAssignmentQuestions } = await load('src/platform/contract/storedAssignmentV5.js');
const { serverResponseGradingSupport } = await load('functions/shared/serverGrading/gradingSupport.mjs');
const { deliveredQuestionForGrading } = await load('functions/shared/serverGrading/deliveredQuestion.mjs');
const { resolveFamilyPreviewInstance } = await load('functions/shared/questionFamilyInstance.mjs');

const STUDENTS = Math.max(1, Number(process.argv[2]) || 5);
const MOVES = ['dol', 'quiz'];
const lessonFiles = (folder) => readdirSync(path.join(ROOT, folder), { recursive: true }).map(String).filter((name) => name.endsWith('.json')).sort().map((name) => `${folder}/${name}`);

const countSet = (folder) => {
  const files = lessonFiles(folder);
  const out = { folder, files: files.length, filesThatDidNotCompile: 0 };
  for (const role of MOVES) out[role] = { lessons: 0, questions: 0, builtPerStudent: 0, versionsTried: 0, versionsServerCanMark: 0, byKind: {} };
  for (const file of files) {
    let questions;
    try {
      questions = getStoredAssignmentQuestions(parseAssignmentBlueprintText(readFileSync(path.join(ROOT, file), 'utf8')).assignmentV5);
    } catch {
      out.filesThatDidNotCompile += 1;
      continue;
    }
    for (const role of MOVES) {
      const mine = questions.filter((question) => question.activityRole === role);
      const tally = out[role];
      if (mine.length) tally.lessons += 1;
      for (const question of mine) {
        tally.questions += 1;
        tally.byKind[question.type] = (tally.byKind[question.type] || 0) + 1;
        const perStudent = Boolean(question.questionFamily);
        if (perStudent) tally.builtPerStudent += 1;
        for (let index = 0; index < (perStudent ? STUDENTS : 1); index += 1) {
          const version = perStudent ? resolveFamilyPreviewInstance(question, { index }).question : question;
          tally.versionsTried += 1;
          if (version && serverResponseGradingSupport(deliveredQuestionForGrading(version)).supported) tally.versionsServerCanMark += 1;
        }
      }
    }
  }
  return out;
};

console.log(JSON.stringify({ madeUpStudentsPerQuestion: STUDENTS, sets: ['teacher-import-jsons', 'docs/assignments'].map(countSet) }, null, 2));
