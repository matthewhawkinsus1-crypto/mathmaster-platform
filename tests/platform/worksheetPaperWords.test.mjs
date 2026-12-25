/*
 * PAPER SPEAKS OF PAPER: over every question of every built-in lesson, the
 * sheet does not ask for a button, a click or "the tool", and changes nothing
 * else a question says.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildAssignmentWorksheetModel, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { askedOnPaper } from '../../src/platform/resources/worksheetPaperWords.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { openPrinter } from './helpers/printedPages.mjs';

let printer;
before(async () => { printer = await openPrinter(); });
after(async () => { await printer?.close(); });

const every = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const on = (type, prompt) => askedOnPaper({ type, prompt }).prompt;

test('each sentence the owner read is said for paper', () => {
  assert.equal(on('functionCharacteristics', 'State the domain. Use inequalities, or the All Real Numbers button where it applies.'), 'State the domain. Use inequalities, or write “all real numbers” where it applies.');
  assert.equal(on('systemsWorkspace', 'Rewrite it with y alone in the tool first.'), 'Rewrite it with y alone first.');
  assert.equal(on('systemsWorkspace', 'First rewrite it with y alone in the tool — watch what happens to the symbol — then graph it.'), 'First rewrite it with y alone — watch what happens to the symbol — then graph it.');
  assert.equal(on('systemsWorkspace', 'Rewrite each inequality with y alone in the tool (notice the symbols), build both boundaries and shade.'), 'Rewrite each inequality with y alone (notice the symbols), build both boundaries and shade.');
  assert.equal(on('systemsWorkspace', 'Enter the model in the tool — coefficients, symbol and the $50 — then build the boundary.'), 'Write the model — coefficients, symbol and the $50 — then build the boundary.');
  assert.equal(on('systemsWorkspace', 'Enter the inequality in the tool: its coefficients, its symbol and the $10.'), 'Write the inequality: its coefficients, its symbol and the $10.');
  assert.equal(on('systemsWorkspace', 'Write the inequality in the tool, then graph it.'), 'Write the inequality, then graph it.');
  assert.equal(on('systemsWorkspace', 'Emma’s system is graphed for you in the tool, the way technology would graph it.'), 'Emma’s system is graphed for you, the way technology would graph it.');
  assert.equal(on('matrixLab', 'Give the dimensions of A, then select the cell of each named element (click or tap it, or Tab to it and press Enter).'), 'Give the dimensions of A, then circle each named element.');
  assert.equal(on('matrixLab', 'Find AB. Click or tap a cell of the product, or Tab to it, to see which row and column it pairs. Show your work.'), 'Find AB. Show your work.');
  assert.equal(on('stepAlgebra', 'Use the workspace to do the same thing to both sides, one step at a time.'), 'Do the same thing to both sides, one step at a time.');
});

test('a teacher’s own words are left alone', () => {
  ['Drills in the tool box cost $5 and saws $9. Graph the constraint.', 'Enter the park at gate A. Which tool in the tool shed is heavier?', 'Enter your name. The hammer in the tool belt weighs 2 lb.'].forEach((prompt) => assert.equal(on('systemsWorkspace', prompt), prompt));
  assert.equal(on('multiAnswer', 'Which bolt in the tool, A or B, is longer?'), 'Which bolt in the tool, A or B, is longer?');
  const bare = { type: 'systemsWorkspace' };
  assert.equal(askedOnPaper(bare), bare);
});

test('no built-in question is left speaking of the tool or a button, and only those that did are changed', async () => {
  assert.ok(every.length >= 1729);
  const entries = every.map(({ question }) => ({ question }));
  const { questions } = (await buildAssignmentWorksheetModel({ entries })).sections[0];
  // "The old press uses 7 milliliters of ink" is a printing press, not a button.
  const speaks = /\bin the tool\b|\bbutton\b|\b(?:click|tap)\b|(?<!\b(?:old|new) )\bpress\b|\bUse the workspace\b/i;
  const changed = questions.filter((question, index) => {
    const { prompt, ...rest } = askedOnPaper(question);
    assert.doesNotMatch(prompt, speaks, every[index].where);
    const { prompt: before, ...same } = question;
    assert.deepEqual(rest, same, every[index].where);
    if (prompt !== before) assert.match(before, speaks, every[index].where);
    // Nothing is lost with the words: each number still stands.
    assert.deepEqual(prompt.match(/\d+(?:\.\d+)?/g), before.match(/\d+(?:\.\d+)?/g), every[index].where);
    return prompt !== before;
  });
  assert.equal(changed.length, 2 * 44);
});

test('the finished page has the paper’s words, on the sheet, the teacher copy and the key', async () => {
  for (const outputMode of Object.values(PRINT_OUTPUT_MODES)) {
    const { nodes } = await printer.print({ title: 'A made-up lesson', outputMode, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'systemsWorkspace', prompt: 'Enter the model in the tool and graph it.', answerLines: ['y = x'] }] }] });
    const words = nodes.map(({ textContent }) => textContent).join(' ');
    assert.match(words, /Write the model and graph it\./, outputMode);
    assert.doesNotMatch(words, /in the tool/, outputMode);
  }
});
