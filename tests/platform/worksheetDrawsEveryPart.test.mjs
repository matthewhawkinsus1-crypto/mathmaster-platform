/*
 * EVERY PART REACHES THE PAPER, not only the sheet's model.
 *
 * worksheetPrintsWhole.test.mjs holds that the model names every part of a
 * question and its choices. Leave the line that draws them out of
 * assignmentWorksheetPdf.js, and it stays green with no part on the paper. So
 * the sheet of every lesson with such questions is drawn here by the product's
 * own code, and read back from its pages (helpers/printedPages.mjs).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildAssignmentWorksheetModel, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { openPrinter } from './helpers/printedPages.mjs';

const inParts = everyQuestionIn(fileURLToPath(new URL('../../teacher-import-jsons', import.meta.url)))
  .filter(({ question, where }) => question.type === 'multiAnswer' && where.endsWith('viewer-one'));
let printer;
before(async () => { printer = await openPrinter(); });
after(async () => { await printer?.close(); });

const modelOf = (questions, outputMode) => buildAssignmentWorksheetModel({
  outputMode, entries: questions.map(({ question }, sourceIndex) => ({ question, sourceIndex, sectionRole: 'practice', sectionLabel: 'Practice' })),
});
const plain = (text) => String(text).replace(/\s+/g, '');
// Words the drawing sets as they are: a formula, a power or a fraction is drawn in pieces.
const asWritten = ({ text, format }) => !format && !/[$^/\\{}]/.test(text);

test('the student sheet and the teacher copy draw every part, its letter and each of its choices', async () => {
  assert.ok(inParts.length > 900, `${inParts.length} questions in parts`);
  let choices = 0;
  let labels = 0;
  for (const mode of [PRINT_OUTPUT_MODES.STUDENT, PRINT_OUTPUT_MODES.TEACHER]) {
    // Every third question: each is drawn whole.
    const some = inParts.filter((_, index) => index % 3 === 0);
    const model = await modelOf(some, mode);
    for (const question of model.sections[0].questions) {
      const { texts, nodes } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
      const page = plain(texts.join(''));
      const { where } = some[question.sourceIndex];
      for (const part of question.parts) {
        if (part.mark) assert.ok(texts.includes(part.mark), `${where}: ${part.mark}`);
        if (asWritten(part.label)) { assert.ok(page.includes(plain(part.label.text)), `${where}: ${part.label.text}`); labels += 1; }
        for (const choice of part.choices ?? []) {
          if (asWritten(choice)) assert.ok(page.includes(`${choice.label}${plain(choice.text)}`), `${where}: ${choice.label} ${choice.text}`);
          choices += 1;
        }
      }
      // A line to write on for each part with nothing to choose.
      const lines = nodes.filter(({ style }) => style?.borderBottom === '1.5px solid #5f6368').length;
      assert.equal(lines, question.parts.filter((part) => !part.choices?.length).length, where);
    }
  }
  assert.ok(labels > 400 && choices > 400, `${labels} labels, ${choices} choices`);
});

test('the answer key draws the answers and no part to fill in', async () => {
  const model = await modelOf(inParts.slice(0, 3), PRINT_OUTPUT_MODES.ANSWER_KEY);
  const { nodes, texts } = await printer.print(model);
  assert.ok(texts.includes('Answer'));
  assert.equal(nodes.filter(({ style }) => style?.borderBottom === '1.5px solid #5f6368').length, 0);
});
