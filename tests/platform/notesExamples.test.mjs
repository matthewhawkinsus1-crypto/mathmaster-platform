import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NOTES_EXAMPLES } from '../../functions/shared/learningDesignSwitches.mjs';
import { classworkNotesSetting, MAX_NOTE_CARDS, noteCard, notesOf } from '../../functions/shared/classworkNotes.mjs';
import { exampleOnAssignment, hideInLine, sameMath, storedExamples } from '../../functions/shared/notesExamples.mjs';
import { blanksOf, notesProgress, progressCards } from '../../functions/shared/classworkNotesProgress.mjs';
import { buildWorkspaceDraftPatch, mergeWorkspaceDraftDocument } from '../../functions/shared/workspaceDraftSchema.mjs';
import { blanksLeft, classworkNotesFor, noteCards, NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX, notesRecord, placeWord } from '../../src/platform/notes/classworkNotes.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { blanksIn, EXAMPLE_REFUSAL, makeExample, withLineHidden } from '../../src/platform/notes/makeExample.js';

/*
 * FINISH THE EXAMPLE (NOTES_EXAMPLES): a note card that is a worked equation
 * with some of it left for the student. Off as shipped.
 */
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const withSwitch = (value, run) => {
  const before = globalThis.__NOTES_EXAMPLES__;
  globalThis.__NOTES_EXAMPLES__ = value;
  try { return run(); } finally { if (before === undefined) delete globalThis.__NOTES_EXAMPLES__; else globalThis.__NOTES_EXAMPLES__ = before; }
};
const on = (name, run) => test(name, () => withSwitch(true, run));
const made = (equation, lesson) => makeExample(equation, lesson).example;
const LINES = ['5x + 3 = 2x - 9', 'Subtract [[2x]] from both sides.', '3x + 3 = -9', 'Subtract 3 from both sides.', '[[3x = -12]]', 'Divide both sides by 3.', '[[x = -4]]'];
const WORDS = ['An [[equation]] says two expressions are equal.'];
const lessonWith = (...questions) => ({ sections: [{ role: 'dol', questions }] });

test('off as shipped: nothing of an example is stored, shown or counted, and the build folds it out', async () => {
  assert.equal(NOTES_EXAMPLES, false);
  const notes = { on: true, cards: WORDS, examples: [{ lines: LINES }] };
  assert.deepEqual(classworkNotesSetting(notes), { on: true, cards: WORDS });
  assert.deepEqual(notesOf({ classworkNotes: notes }), WORDS);
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [], examples: notes.examples }), { on: false, cards: [] });
  const { default: config } = await import('../../vite.config.js');
  const { define } = typeof config === 'function' ? await config({ command: 'build', mode: 'production' }) : config;
  assert.equal(define['globalThis.__NOTES_EXAMPLES__'], 'false');
  // Both places ask for the notes too: nothing else can show it while both are off.
  assert.match(read('vite.config.js'), /JSON\.stringify\(NOTES_EXAMPLES && CLASSWORK_NOTES\)/);
  assert.match(read('functions/shared/classworkNotes.mjs'), /__NOTES_EXAMPLES__ \?\? \(NOTES_EXAMPLES && CLASSWORK_NOTES\)\) === true/);
  assert.match(read('src/components/teacher/ClassworkNotesSetup.jsx'), /LazyExamplesSetup = globalThis\.__NOTES_EXAMPLES__ \? lazy\(/);
});

test('the lines are the step maker’s, and what is hidden first is an amount and each new line', () => {
  assert.deepEqual(made('5x+3=2x−9').lines, LINES);
  assert.deepEqual(made('2x + 4 = −8').lines, ['2x + 4 = -8', 'Subtract [[4]] from both sides.', '2x = -12', 'Divide both sides by 2.', '[[x = -6]]']);
  assert.deepEqual(made('x + 4 = 9').lines, ['x + 4 = 9', 'Subtract [[4]] from both sides.', '[[x = 5]]']);
  assert.equal(made('2x + 1 = 8').lines.at(-1), '[[x = 7/2]]');
  assert.equal(made('9 = X + 4').lines.at(-1), '[[5 = x]]', 'a capital X is x');
});

test('an equation the step maker does not take is refused, and nothing is made', () => {
  for (const equation of ['3(x - 2) = 12', 'x/3 - 2 = 5', '1/2 x = 4', '0.5x + 1 = 3', '2x + 3 < 9', 'y = 2x + 3', '2n + 4 = 10', 'x^2 = 9', '4x = 4x + 1', '4x + 1 = 4x + 1', '2x + 3x = 10', 'x = 5', '3 + 4 = 7', 'x + 1 = 2 = 3', 'hello', '$', '{"a":1}']) {
    const result = makeExample(equation);
    assert.ok([EXAMPLE_REFUSAL.KIND, EXAMPLE_REFUSAL.EMPTY].includes(result.refused), equation);
    assert.equal(result.example, undefined);
  }
  assert.equal(makeExample('  ').refused, EXAMPLE_REFUSAL.EMPTY);
  assert.equal(makeExample(null).refused, EXAMPLE_REFUSAL.EMPTY);
});

test('every example from many equations is right: each line has the same solution, and is whole when stored', () => {
  const value = (side, x) => side.replace(/\s/g, '').match(/[+-]?[^+-]+/g).reduce((sum, term) => {
    const [, sign, size, under, letter] = term.match(/^([+-]?)(\d*)(?:\/(\d+))?(x?)$/);
    return sum + (sign === '-' ? -1 : 1) * Number(size || 1) / Number(under || 1) * (letter ? x : 1);
  }, 0);
  let count = 0;
  for (let a = -4; a <= 5; a += 1) for (let b = -7; b <= 7; b += 7) for (let c = -2; c <= 3; c += 1) for (const d of [-9, 0, 12]) {
    const side = (m, n) => [m ? `${m}x` : '', n || !m ? `${n < 0 || !m ? '' : '+'}${n}` : ''].join('');
    const { example, refused } = makeExample(`${side(a, b)} = ${side(c, d)}`);
    if (refused) continue;
    count += 1;
    const x = (d - b) / (a - c);
    for (const line of example.lines.filter((_, index) => index % 2 === 0)) {
      const [left, right] = line.replace(/[[\]]/g, '').split('=');
      assert.ok(Math.abs(value(left, x) - value(right, x)) < 1e-9, `${example.lines[0]}: ${line}`);
    }
    assert.deepEqual(storedExamples([example]), [example]);
  }
  assert.ok(count > 300, `only ${count} were made`);
});

on('never a problem on the assignment: refused in Pre-Flight, and not shown or counted if it becomes one later', () => {
  const problem = lessonWith({ prompt: 'Solve $5x + 3 = 2x - 9$ for $x$.' });
  assert.equal(makeExample('5x + 3 = 2x - 9', problem).refused, EXAMPLE_REFUSAL.ON_ASSIGNMENT);
  assert.equal(makeExample('2x - 9 = 5x + 3', problem).refused, EXAMPLE_REFUSAL.ON_ASSIGNMENT, 'the other way round');
  assert.equal(makeExample('5x + 3 = 2x - 9', lessonWith({ equation: '5x+3=2x−9' })).refused, EXAMPLE_REFUSAL.ON_ASSIGNMENT);
  const classworkNotes = { on: true, cards: WORDS, examples: [{ lines: LINES }] };
  const role = { sectionRole: 'classwork', activityRole: 'classwork' };
  assert.equal(classworkNotesFor({ assignment: { classworkNotes, ...lessonWith({ prompt: 'Solve $x + 1 = 2$.' }) }, ...role }).length, 2);
  assert.deepEqual(classworkNotesFor({ assignment: { classworkNotes, ...problem }, ...role }), WORDS);
  assert.equal(progressCards({ classworkNotes, ...problem }).length, 1);
  assert.equal(classworkNotesFor({ assignment: { classworkNotes: { ...classworkNotes, cards: [] }, ...problem }, ...role }), null, 'and with no other card there are no notes');
});

test('the equation is found however the lesson writes it, wherever a question shows it', () => {
  const found = (question) => exampleOnAssignment('2x + 4 = -8', lessonWith(typeof question === 'string' ? { prompt: question } : question));
  for (const question of [
    '4 + 2x = -8', 'Solve $4 + 2x = -8$ for $x$.', '-8 = 2x + 4', 'Solve 2x+4=−8.', '(2x + 4 = -8)', 'Solve 2 x + 4 = -8 for x.', '2x + 4 = -8 a second time',
    'Solve \\(2x\\, + 4 = {-8}\\) now', '2\\cdot x + 4 = -8', '2x\\; + 4 = -8', '2·x + 4 = -8', 'Solve 2n + 4 = -8 for n.', 'First 12x + 4 = -8. Then 2x + 4 = -8.',
    // Beside a number, a lone letter, a bracket or another equation.
    'Solve for $x$. $2x+4=-8$', 'Solve for $x$\n$2x+4=-8$', 'Question 4\n$2x+4=-8$', 'Question 4\n2x+4=-8', '1. $2x+4=-8$', '1. 2x + 4 = -8', 'a. $2x+4=-8$', 'a) $2x+4=-8$', 'Solve for x $2x+4=-8$',
    '$2x+4=-8$\n$3x+1=7$', '$2x+4=-8$, $3x+1=7$', '$3x+1=7$ $2x+4=-8$', '2x + 4 = -8; 3x + 1 = 7', 'Solve $2x+4=-8$ (show your work).', 'Solve 2x + 4 = -8 (show your work).', 'Solve $2x+4=-8$ (2 points).',
    '$2x$ + $4$ = $-8$', '$$2x+4=-8$$', '1 \\(2x+4=-8\\) 2', '4 \\[2x+4=-8\\]', '\\begin{aligned}2x+4&=-8\\\\3x&=1\\end{aligned}',
    { equation: '4 + 2x = -8' }, { expression: '2x + 4 = -8' }, { equationLatex: '2x+4=-8' }, { equations: ['x + y = 3', '2x + 4 = -8'] },
    { workflow: [{ items: [{ math: '2x + 4 = -8' }] }] }, { variants: [{ prompt: 'Solve 2x + 4 = -8.' }] },
  ]) assert.equal(found(question), true, JSON.stringify(question));
  for (const question of [
    '12x + 4 = -8', '2x + 4 = -80', '2x + 4 = -8.5', '2x + 4 = -8x', '2x + 4 = -8 + x', '3 + 2x + 4 = -8', '3(2x + 4) = -8', '2x + 4 = -8(x + 1)', '$2x + 4 = -8(3)$', '\\frac{1}{3}(2x + 4) = -8', '|2x + 4| = -8', 'x^2 + 2x + 4 = -8', 'x^{2} + 2x + 4 = -8', '5x - 2x + 4 = -8',
    '2x + 4y = -8', 'y = 2x + 4', '2x + 4 < -8', '2x + 4 =', '',
    // A hint or a worked answer is not a problem.
    { hints: ['2x + 4 = -8'] }, { solutionReview: { reasoning: ['2x + 4 = -8'] } },
  ]) assert.equal(found(question), false, JSON.stringify(question));
  assert.equal(exampleOnAssignment('2x + 4 = -8', null), false);
  assert.equal(exampleOnAssignment('x = 2x + 4', lessonWith({ prompt: 'Graph y = 2x + 4.' })), false, 'two letters are not one');
  const long = Date.now();
  for (const text of [`${'1 + '.repeat(5000)}=`, `=${'- '.repeat(20000)}`, `${'1'.repeat(20000)}=`]) found(text);
  assert.ok(Date.now() - long < 2000, 'a very long text is read quickly');
});

test('every equation of the lesson files is refused in its own lesson: as written, turned round, and with its terms swapped', () => {
  const swapped = (side) => {
    const terms = side.replace(/\s/g, '').match(/[+-]?[^+-]+/g);
    return terms.length < 2 ? side : `${terms[1].replace(/^\+/, '')}${terms[0].startsWith('-') ? '' : '+'}${terms[0]}`;
  };
  let tried = 0;
  const folder = new URL('../../teacher-import-jsons/', import.meta.url);
  for (const file of readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.json'))) {
    const json = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    const lesson = json.sections ? json : json.assignment;
    for (const question of (lesson?.sections || []).flatMap((section) => section.questions || [])) {
      for (const written of [question.equation, ...(question.workflow || []).flatMap((step) => (step.items || []).map((item) => item.math))]) {
        const example = typeof written === 'string' && made(written);
        if (!example) continue;
        const [left, right] = example.lines[0].split(' = ');
        for (const typed of [written, `${right} = ${left}`, `${swapped(left)} = ${swapped(right)}`]) {
          tried += 1;
          assert.equal(makeExample(typed, lesson).refused, EXAMPLE_REFUSAL.ON_ASSIGNMENT, `${file} ${question.questionId}: ${typed}`);
        }
      }
    }
  }
  assert.ok(tried >= 24, `only ${tried} were tried`);
});

test('what a student types counts however it is written, and only if it is this step', () => {
  for (const typed of ['3x = -12', '3x=−12', '-12 = 3x', '3 * x = -12', '3·x = -12', '3X = -12']) assert.equal(sameMath(typed, '3x = -12'), true, typed);
  for (const typed of ['x = -4', '3x = 12', '3x', '-12', '6x = -24', '3x = -12 = 0', '', '=', '3y = -12']) assert.equal(sameMath(typed, '3x = -12'), false, typed);
  for (const typed of ['7/2 = x', 'x = 3.5', 'x=7/2']) assert.equal(sameMath(typed, 'x = 7/2'), true, typed);
  assert.equal(sameMath('3 + 3x = -9', '3x + 3 = -9'), true);
  assert.equal(sameMath('2x', '2x'), true);
  assert.equal(sameMath('2', '2x'), false);
  assert.equal(sameMath('-2x', '2x'), false);
  assert.equal(sameMath('4', '4'), true);
  assert.equal(sameMath('1/0', '4'), false);
});

on('what is stored: whole examples only, and with the words no more than the most cards a lesson has', () => {
  const extra = { lines: LINES, on: true, by: 'someone' };
  assert.deepEqual(classworkNotesSetting({ on: true, cards: WORDS, examples: [extra, { lines: LINES }] }), { on: true, cards: WORDS, examples: [{ lines: LINES }] });
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [], examples: [extra] }), { on: true, cards: [], examples: [{ lines: LINES }] }, 'examples alone are notes');
  assert.equal('examples' in classworkNotesSetting({ on: true, cards: WORDS }), false);
  const full = Array.from({ length: MAX_NOTE_CARDS }, (_, index) => `Card ${index} has a [[word]].`);
  assert.equal('examples' in classworkNotesSetting({ on: true, cards: full, examples: [extra] }), false);
  for (const lines of [[], ['x + 4 = 9'], LINES.slice(0, 4), ['[[x + 4 = 9]]', ...LINES.slice(1)], [LINES[0], 'Press the button.', LINES[2]], [LINES[0], LINES[1], 'the answer'], [LINES[0], LINES[1], 'x = <b>5</b>'], null, 'x']) {
    assert.deepEqual(storedExamples([{ lines }]), [], JSON.stringify(lines));
  }
  assert.deepEqual(storedExamples(null), []);
  const numbered = (n) => ({ lines: [`x + ${n} = 9`, `Subtract [[${n}]] from both sides.`, `x = ${9 - n}`] });
  assert.equal(storedExamples([1, 2, 3, 4, 5].map(numbered)).length, 4, 'four examples at most');
  const wide = (zeros) => ({ lines: [`x + 4 = ${'0'.repeat(zeros)}9`, 'Subtract [[4]] from both sides.', 'x = 5'] });
  assert.equal(wide(71).lines[0].length, 80);
  assert.equal(storedExamples([wide(71)]).length, 1);
  assert.equal(storedExamples([wide(72)]).length, 0, 'a line has 80 characters at most');
});

test('the teacher ticks what to hide, one line at a time', () => {
  const example = made('5x + 3 = 2x - 9');
  assert.equal(blanksIn(example), 3);
  const more = withLineHidden(example, 3, true);
  assert.equal(more.lines[3], 'Subtract [[3]] from both sides.');
  assert.equal(blanksIn(more), 4);
  assert.deepEqual(withLineHidden(more, 3, false), example);
  assert.equal(hideInLine('Divide both sides by -3.', true), 'Divide both sides by [[-3]].');
});

on('the card: a row a line, no word bank, and none of its answers in another card’s bank', () => {
  const [words, example] = noteCards([...WORDS, { lines: LINES }]);
  assert.deepEqual(words.bank, ['equation']);
  assert.deepEqual(example.bank, []);
  assert.deepEqual(example.answers, ['2x', '3x = -12', 'x = -4']);
  assert.deepEqual(example.rows[0], [{ math: '5x + 3 = 2x - 9' }]);
  assert.deepEqual(example.rows[1], ['Subtract ', { blank: 0 }, ' from both sides.']);
  assert.notEqual(noteCard({ lines: LINES }).id, noteCard({ lines: LINES.map((line, at) => (at === 1 ? 'Subtract 2x from both sides.' : line)) }).id);
});

on('filling one in keeps the lesson’s own answer, and the teacher’s count is the student’s', () => {
  const assignment = { classworkNotes: { on: true, cards: WORDS, examples: [{ lines: LINES }] } };
  const cards = noteCards(notesOf(assignment));
  let saved = notesRecord({});
  assert.equal(placeWord(saved, cards[1], 1, 'x = -4'), null);
  saved = placeWord(saved, cards[1], 1, '-12=3x');
  assert.equal(saved.filled[cards[1].id][1], '3x = -12');
  saved = placeWord(saved, cards[1], 0, '2x');
  saved = placeWord(saved, cards[1], 2, 'x = -4', { shown: true });
  assert.equal(blanksLeft(cards, saved), 1);
  const key = `${buildQuestionDraftKey({ studentId: 'student-a', assignmentId: 'notes', questionIndex: NOTES_DRAFT_INDEX })}:${NOTES_DRAFT_SUFFIX}`;
  const backup = mergeWorkspaceDraftDocument({ patch: buildWorkspaceDraftPatch({
    studentId: 'student-a', assignmentId: 'notes', classId: 'class-a',
    entries: [{ key, value: saved, savedAt: 6, questionIndex: NOTES_DRAFT_INDEX, variantIndex: 0 }],
  }) });
  assert.deepEqual(notesProgress(progressCards(assignment), backup), { state: 'started', filled: 3, shown: 1 });
  assert.equal(blanksOf(progressCards(assignment)), 4);
});

test('nothing here grades, and the student’s page never carries the step maker', () => {
  for (const file of ['functions/shared/notesExamples.mjs', 'src/platform/notes/makeExample.js', 'src/components/teacher/NotesExamplesSetup.jsx']) {
    assert.doesNotMatch(read(file).match(/^import[\s\S]*?;$/gm)?.join('\n') || '', /grad|attempt|mastery|progress|signal|firebase/i, file);
  }
  assert.equal(/^import/m.test(read('functions/shared/notesExamples.mjs')), false);
  for (const file of ['src/platform/notes/ClassworkNotes.jsx', 'src/platform/notes/classworkNotes.js', 'src/platform/notes/ClassworkNotesOpening.jsx', 'functions/shared/classworkNotes.mjs', 'src/components/teacher/ClassworkNotesSetup.jsx']) {
    assert.doesNotMatch(read(file), /(?:from|import\()\s*'[^']*(?:makeExample|stepAlgebraReplay)/, file);
  }
});
