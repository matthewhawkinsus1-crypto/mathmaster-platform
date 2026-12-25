/*
 * EVERY QUESTION OF EVERY LESSON IN THE FOLDERS NAMED, as the worksheet is made from it:
 * brought in by the platform's own importer and resolved by the worksheet's own
 * builder, for two made-up viewers (a Question Family gives each its own
 * numbers). `where` names a question in a failure.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseAssignmentBlueprintText } from '../../../src/assignmentBlueprint.js';
import { teacherWorksheetEntries } from '../../../src/platform/resources/teacherAssignmentWorksheetExport.js';

const lessonFiles = (folder) => readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.json')).sort();

// The caller names each folder: the built-in lessons, and our own test lessons in
// tests/fixtures/lessons, whose kinds of question the others lack. So a browser driver that read lessons this way
// would name it too, where ciPlan.test.mjs looks (DRIVER_LESSONS).
export const everyQuestionIn = (...folders) => folders.flatMap((folder) => lessonFiles(folder).flatMap((name) => {
  const { assignmentV5 } = parseAssignmentBlueprintText(readFileSync(path.join(folder, name), 'utf8'));
  return ['made-up-viewer-one', 'made-up-viewer-two'].flatMap((id) => (
    teacherWorksheetEntries({ assignment: { id: path.basename(name, '.json'), ...assignmentV5 }, student: { id } })
      .printableEntries.map(({ question, sourceIndex }) => ({ question, where: `${name} question ${question.questionId || sourceIndex} for ${id}` }))
  ));
}));
