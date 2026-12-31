import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  blanksLeft, classworkNotesFor, classworkNotesSetting, filledWords, noteCard, noteCards, noteLines, noteLinesFromTips, notesRecord, noteWarnings, placeWord,
} from '../../src/platform/notes/classworkNotes.js';
import { CLASSWORK_NOTES } from '../../functions/shared/learningDesignSwitches.mjs';
import { sanitizeWorkspaceDraftValue } from '../../functions/shared/workspaceDraftSchema.mjs';
import { assessWorkspaceDraftEntry, DRAFT_RECOVERY_STATUS } from '../../functions/shared/workspaceDraftRecovery.mjs';
import { buildQuestionDraftKey, parseQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX } from '../../src/platform/notes/classworkNotes.js';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const LINE = 'An [[equation]] uses an equals sign to show that two [[expressions]] are equal.';
const assignment = { classworkNotes: { on: true, cards: [LINE, 'A [[solution]] makes the equation true.'] } };

test('a line of the teacher\'s becomes a card: blanks where the brackets are, the finished sentence whole', () => {
  const card = noteCard(LINE);
  assert.deepEqual(card.answers, ['equation', 'expressions']);
  assert.equal(card.plain, 'An equation uses an equals sign to show that two expressions are equal.');
  assert.deepEqual(card.parts, ['An ', { blank: 0 }, ' uses an equals sign to show that two ', { blank: 1 }, ' are equal.']);
  // A formula is drawn whole: a word marked in one is shown, and the teacher is told.
  const formula = noteCard('In $y = [[2]]x$ the 2 is the slope.');
  assert.deepEqual([formula.answers, formula.plain], [[], 'In $y = 2x$ the 2 is the slope.']);
  assert.match(noteWarnings(['In $y = [[2]]x$ the 2 is the slope.'])[0], /has no blank/);
});

test('every card\'s bank holds its own words, and a few of the other cards\'', () => {
  const [first, second] = noteCards(assignment.classworkNotes.cards);
  assert.deepEqual(first.bank, ['equation', 'expressions', 'solution']);
  assert.ok(second.bank.includes('solution') && second.bank.length > 1);
  const many = noteCards(['[[a]] and [[b]] and [[c]] and [[d]] and [[e]] go', 'one [[f]] here']);
  assert.equal(many[0].bank.length, 5, 'never fewer words than blanks');
});

test('only the right word is ever kept, so a finished note is a correct note', () => {
  const [card, other] = noteCards(assignment.classworkNotes.cards);
  let saved = notesRecord({});
  assert.equal(placeWord(saved, card, 0, 'solution'), null);
  saved = placeWord(saved, card, 0, 'Equation');
  assert.deepEqual(filledWords(card, saved), ['equation', '']);
  saved = placeWord(saved, card, 1, 'expressions', { shown: true });
  assert.deepEqual(saved.helped[card.id], [false, true], 'Show me is remembered, and takes nothing away');
  assert.equal(blanksLeft([card], saved), 0);
  assert.equal(blanksLeft([card, other], saved), 1);
  // A record that says something else is read as its valid part.
  assert.deepEqual(filledWords(card, notesRecord({ filled: { [card.id]: ['wrong', 7] } })), ['', '']);
  assert.deepEqual(notesRecord('x'), { started: false, filled: {}, helped: {} });
  // The teacher adds a card in front: the words already in stay with their own sentence.
  const later = noteCards(['A [[term]] is part of an expression.', ...assignment.classworkNotes.cards]);
  assert.deepEqual(filledWords(later[1], saved), ['equation', 'expressions']);
});

test('off until a teacher turns them on, and only ever on Classwork and Practice', () => {
  const both = (role, running = role) => classworkNotesFor({ assignment, sectionRole: role, activityRole: running });
  assert.deepEqual(both('classwork'), assignment.classworkNotes.cards);
  assert.ok(both('practice'));
  for (const role of ['dol', 'quiz', 'test', 'checkpoint', 'warmup', undefined]) assert.equal(both(role), null, String(role));
  assert.equal(both('dol', 'practice'), null, 'a DOL practised after it closes is still a DOL');
  assert.equal(both('classwork', 'quiz'), null);
  for (const off of [undefined, {}, { cards: [LINE] }, { on: 'yes', cards: [LINE] }, { on: true, cards: [] }]) {
    assert.equal(classworkNotesFor({ assignment: { classworkNotes: off }, sectionRole: 'classwork', activityRole: 'classwork' }), null);
  }
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [' a  [[b]] ', '', 4], graded: 'yes' }), { on: true, cards: ['a [[b]]'] }, 'nothing else is stored');
});

test('a teacher is warned and never stopped', () => {
  const long = `The [[slope]] ${'is a number that says how steep a line is and '.repeat(3)}more.`;
  assert.match(noteWarnings([long])[0], /has \d+ words\. Try 25 or fewer/);
  assert.match(noteWarnings(['[[a]] [[b]] [[c]] [[d]] [[e]]'])[0], /5 blanks\. Try 4 or fewer/);
  assert.deepEqual(noteWarnings([LINE]), []);
  assert.equal(classworkNotesSetting({ on: true, cards: [long] }).on, true);
  assert.equal(noteLines(Array.from({ length: 20 }, (_, index) => `Card ${index} [[x]]`).join('\n')).length, 12);
});

test('cards from the tips a lesson already has: the sentence that says the tip\'s own title', () => {
  const lesson = JSON.parse(read('teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json'));
  const questions = (lesson.sections || lesson.assignment.sections).filter((section) => section.role === 'classwork').flatMap((section) => section.questions);
  const lines = noteLinesFromTips(questions);
  assert.equal(lines[0], 'An [[equation]] is a mathematical sentence that uses an equals sign to show that two expressions are equivalent.');
  assert.ok(lines.length >= 2 && lines.every((line) => noteCard(line).answers.length === 1 && !noteWarnings([line]).length));
  assert.deepEqual(noteLinesFromTips([{ guidedNotes: { steps: [{ title: 'Guidance 1', instruction: 'Divide both sides by the number in front of x.' }] } }]), []);
});

test('no grade, attempt, progress or mastery can move: a note is no question and calls nothing that records work', () => {
  const files = ['functions/shared/classworkNotes.mjs', 'functions/shared/notesExamples.mjs', 'src/platform/notes/classworkNotes.js', 'src/platform/notes/ClassworkNotes.jsx', 'src/platform/notes/ClassworkNotesOpening.jsx'];
  const imports = files.flatMap((file) => [...read(file).matchAll(/(?:from|import\()\s*'([^']+)'/g)].map((match) => match[1]));
  assert.deepEqual([...new Set(imports)].sort(), [
    '../../../functions/shared/classworkNotes.mjs', '../../../functions/shared/notesExamples.mjs',
    '../../components/common/MathText.jsx', '../../questionDraftStorage.js', '../../studentSupport.js', '../../ui/srOnly.js', '../../useLocalDraftState.js',
    '../language/speechText.js', '../persistence/checkedQuestionDraft.js', '../supports/SupportedText.jsx', './ClassworkNotes.jsx', './NotesWatch.jsx', './classworkNotes.js', './learningDesignSwitches.mjs', './notesExamples.mjs', 'react',
  ], 'a new import has to be read here first');
  for (const file of files) assert.doesNotMatch(executableSource(read(file)), /onGrade|onStepGrade|onSupportEvidence|onEvidence|onAttemptSignal|onResponseCheckpoint|firebase|fetch\(/, file);
  // Start Classwork takes the cards off the page with the same press: a state change could not save it any more.
  assert.match(read('src/platform/notes/ClassworkNotes.jsx'), /start: \(\) => writeQuestionDraft\(draftKey, \{ \.\.\.saved, started: true \}, \{ edit: true \}\)/);
  // The engine hands the notes the question to draw after them, and none of the question's callbacks but one: with "Watch it" on,
  // an example opened from the Notes button marks help, as asking for one does (the owner's Q726). Help never raises a grade.
  const engine = executableSource(read('src/QuestionEngine.jsx'));
  const gate = executableSource(read('src/QuestionEngineGate.jsx'));
  assert.match(gate, /<LazyClassworkNotesOpening notes=\{props\.classworkNotes\} studentProfile=\{props\.studentProfile\} skip=\{Boolean\(props\.assignmentLocked\) \|\| \(Number\(props\.questionRecord\?\.totalAttempts\) \|\| 0\) > 0\}>/);
  assert.match(engine, /<LazyClassworkNotes key=\{classworkNotes\.generation\} lines=\{classworkNotes\.lines\} draftKey=\{classworkNotes\.draftKey\} readAloud=\{supportedTextReadAloud\} translation=\{supportedTextTranslation\} \{\.\.\.\(globalThis\.__NOTES_WATCH_IT__ \? \{ watch: classworkNotes\.watch, onWatched: \(\) => \{ if \(!locked\) setWorkedExampleUsed\(true\); \} \} : \{\}\)\} \/>/);
  // A DOL is refused here as well as by classworkNotesFor, so one slip is not enough to show them.
  assert.match(engine, /const classworkNotesOffered = globalThis\.__CLASSWORK_NOTES__ && !dolMode && Boolean\(classworkNotes\);/);
  // Notes that cannot load never stand between a student and the question.
  assert.match(gate, /import\('\.\/platform\/notes\/ClassworkNotesOpening\.jsx'\)\s*\.catch\(\(\) => \(\{ default: \(\{ children \}\) => children \}\)\)/);
});

test('the record is kept with the student\'s drafts, belongs to no question, and is never read as an answer', () => {
  const key = `${buildQuestionDraftKey({ studentId: 's1', assignmentId: 'a1', questionIndex: NOTES_DRAFT_INDEX })}:${NOTES_DRAFT_SUFFIX}`;
  assert.equal(parseQuestionDraftKey(key).questionIndex, NOTES_DRAFT_INDEX);
  assert.ok(NOTES_DRAFT_INDEX >= 1000, 'past the last question of any lesson: a real question\'s number would put the notes on its draft');
  const [card] = noteCards([LINE]);
  const saved = placeWord(notesRecord({ started: true }), card, 0, 'equation');
  assert.equal(sanitizeWorkspaceDraftValue(saved, { key }).ok, true, 'the student\'s own backup takes it');
  const seen = assessWorkspaceDraftEntry({ entry: { key, value: saved, questionIndex: NOTES_DRAFT_INDEX, savedAt: 5 } });
  assert.equal(seen.status, DRAFT_RECOVERY_STATUS.NOT_A_RESPONSE_DRAFT);
});

test('the switch is off as shipped, and every place that offers, saves or draws notes asks it first', async () => {
  assert.equal(CLASSWORK_NOTES, false);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__CLASSWORK_NOTES__'], JSON.stringify(CLASSWORK_NOTES));
  const asks = [
    ['src/QuestionEngine.jsx', ["lazy(() => import('./platform/notes/ClassworkNotes.jsx", 'Boolean(classworkNotes)']],
    ['src/QuestionEngineGate.jsx', ["lazy(() => import('./platform/notes/ClassworkNotesOpening.jsx", '<LazyClassworkNotesOpening ']],
    ['src/app/student/assignmentWorkspaceView.jsx', ["renderMemo('classworkNotes'"]],
    ['src/app/teacher/TeacherWorkspace.jsx', ['{ classworkNotes: assignment.classworkNotes }']],
    ['src/components/teacher/LessonPreflightModal.jsx', ['<ClassworkNotesSetup']],
  ];
  for (const [file, places] of asks) {
    const source = executableSource(read(file));
    for (const place of places) {
      assert.equal(source.split(place).length, 2, `${file}: ${place}`);
      assert.match(source.slice(0, source.indexOf(place)).slice(-260), /globalThis\.__CLASSWORK_NOTES__ (?:&&|\?)/, `${file}: ${place}`);
    }
  }
  const actions = executableSource(read('src/app/teacher/workspaceAssignmentActions.js'));
  assert.equal(actions.match(/globalThis\.__CLASSWORK_NOTES__ && (?:teacherReview|draft)\.classworkNotes \? \{ classworkNotes: classworkNotesSetting\(/g).length, 2, 'a new assignment and an edited one');
  assert.equal(actions.split('classworkNotesSetting(').length, 3);
});

test('a locked section, or one with work in it, opens on the question and not on the notes', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Opening } = await server.ssrLoadModule('/src/platform/notes/ClassworkNotesOpening.jsx');
    const notes = { lines: [LINE], draftKey: 'notes-opening-test', generation: 1 };
    const drawn = (skip) => renderToStaticMarkup(React.createElement(Opening, { notes, studentProfile: null, skip }, React.createElement('p', null, 'The question')));
    assert.equal(drawn(true), '<p>The question</p>');
    assert.doesNotMatch(drawn(false), /The question/, 'a student who has not started meets the notes first');
  } finally { await server.close(); }
});
