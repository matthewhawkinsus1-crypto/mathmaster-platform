/*
 * PAPER SPEAKS OF PAPER.
 *
 * Some questions tell the student to press a button, click a cell or write "in
 * the tool". On the sheet the same question says what to do with a pencil. The
 * lesson is not changed, and the screen says what it always did. Each rule is
 * for one kind of question, so a "tool" in a story stays a tool.
 */
const RULES = {
  functionCharacteristics: [[/\bor the All Real Numbers button where it applies/g, 'or write “all real numbers” where it applies']],
  systemsWorkspace: [
    [/\bEnter (?=[^.;:?!]* in the tool\b)/g, 'Write '],
    [/ in the tool\b(?=[.,:;]| —| first\b| and\b| \()/g, ''],
  ],
  matrixLab: [
    [/\bselect the cell of each named element \(click or tap it, or Tab to it and press Enter\)/g, 'circle each named element'],
    [/\s*\bClick or tap a cell of the product, or Tab to it, to see which row and column it pairs\./g, ''],
  ],
  stepAlgebra: [[/\bUse the workspace to do the same thing to both sides\b/g, 'Do the same thing to both sides']],
};

/** A question of the sheet's, its words as paper says them. */
export const askedOnPaper = (question = {}) => {
  const rules = RULES[question.type];
  if (!rules || typeof question.prompt !== 'string') return question;
  return { ...question, prompt: rules.reduce((words, [screen, paper]) => words.replace(screen, paper), question.prompt).trim() };
};
