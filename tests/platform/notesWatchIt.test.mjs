import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { classworkNotesSetting, noteLinesFromTips, picksAfterEdit } from '../../src/platform/notes/classworkNotes.js';
import { exampleMoves, keptPicks, noteExampleFor, noteExampleChoices, noteExampleForTip } from '../../src/platform/notes/noteExamples.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { assignmentProblemKeys, workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { generateQuestion } from '../../src/problemGenerator.js';
import { NOTES_WATCH_IT } from '../../functions/shared/learningDesignSwitches.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const lessonOf = (file) => compileAuthoringIntentV5(JSON.parse(read(`teacher-import-jsons/${file}`))).package;
const equations = lessonOf('algebra1-module3/T1_L1_Solving_Linear_Equations.json');
const LINE = 'To undo adding, [[subtract]] the same number.';
const watchedId = () => noteExampleChoices(equations)[0].id;
// Each switch's constant is read when a function runs, so a test sets it and puts it back.
const switchedOn = (run) => {
  const names = ['__NOTES_WATCH_IT__', '__MOVING_EXPLANATIONS__'];
  const before = names.map((name) => globalThis[name]);
  names.forEach((name) => { globalThis[name] = true; });
  try { return run(); } finally { names.forEach((name, index) => { globalThis[name] = before[index]; }); }
};

test('off as shipped: the build is told no, nothing is stored, and no card or teacher is offered it', async () => {
  assert.equal(NOTES_WATCH_IT, false);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__NOTES_WATCH_IT__'], 'false');
  // It plays a moving example on a note card: without either of those it is off whatever it says.
  assert.match(read('vite.config.js'), /JSON\.stringify\(NOTES_WATCH_IT && CLASSWORK_NOTES && MOVING_EXPLANATIONS\)/);
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [LINE], watch: ['q1'] }), { on: true, cards: [LINE] });
  // Every line that names it asks the build's constant first.
  for (const [file, places] of [
    ['src/platform/notes/ClassworkNotes.jsx', ["lazy(() => import('./NotesWatch.jsx'", 'watchedQuestion(watch, lines, card)', "WatchCard : 'div'"]],
    ['src/platform/notes/ClassworkNotesOpening.jsx', ['{ watch: notes.watch }']],
    ['src/QuestionEngine.jsx', ['{ watch: classworkNotes.watch, onWatched: ']],
    ['src/app/student/assignmentWorkspaceView.jsx', ['{ watch: { ids:']],
    ['src/components/teacher/LessonPreflightModal.jsx', ['{ lesson: workingAssignmentV5 }']],
    ['src/components/teacher/ClassworkNotesSetup.jsx', ["lazy(() => import('./NotesWatchSetup.jsx'", '<LazyWatchSetup ']],
  ]) {
    const source = executableSource(read(file));
    for (const place of places) {
      assert.equal(source.split(place).length, 2, `${file}: ${place}`);
      assert.match(source.slice(0, source.indexOf(place)).slice(-260), /globalThis\.__NOTES_WATCH_IT__ (?:&&|\?)/, `${file}: ${place}`);
    }
  }
});

test('on, a card\'s example is stored beside it, and only where one was picked', () => switchedOn(() => {
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [LINE, ' ', 'A [[solution]] is true.'], watch: ['', 'gone', 'q2'], graded: 'yes' }), { on: true, cards: [LINE, 'A [[solution]] is true.'], watch: ['', 'q2'] });
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [LINE], watch: [''] }), { on: true, cards: [LINE] });
  assert.deepEqual(classworkNotesSetting({ on: true, cards: [LINE], watch: 'q1' }), { on: true, cards: [LINE] });
  assert.deepEqual(classworkNotesSetting(null), { on: false, cards: [] });
}));

test('while the teacher types, an example stays with its own card', () => {
  assert.deepEqual(picksAfterEdit(['a', 'b'], ['q1', 'q2'], ['new', 'a', 'b']), ['', 'q1', 'q2']);
  assert.deepEqual(picksAfterEdit(['a', 'b'], ['q1', 'q2'], ['b']), ['q2']);
  assert.deepEqual(picksAfterEdit(['a', 'b'], ['q1', 'q2'], ['a', 'b reworded']), ['q1', 'q2']);
  assert.deepEqual(picksAfterEdit([], [], ['a']), ['']);
});

test('a teacher is offered only questions whose example moves, and the student gets that same example', () => switchedOn(() => {
  const choices = noteExampleChoices(equations);
  assert.ok(choices.length >= 1);
  const questions = equations.sections.flatMap((section) => section.questions.map((question) => ({ ...question, activityRole: section.role })));
  const items = assignmentProblemKeys(questions);
  for (const choice of choices) {
    assert.match(choice.place, /^(Classwork|Practice) question \d+$/);
    const example = noteExampleFor(questions.find((question) => question.questionId === choice.id), { questions, lessonSupports: equations.lessonSupports });
    assert.ok(exampleMoves(example));
    assert.equal(example.prompt, choice.plays);
    assert.equal(example.onNote, true);
    assert.ok(!items.has(example.prompt.toLowerCase().replace(/[\s$]+/g, '')), 'never an item on the assignment');
  }
  // A lesson with none offers none.
  assert.deepEqual(noteExampleChoices({ sections: [{ role: 'classwork', questions: [{ questionId: 'q', type: 'numeric', prompt: 'What is 2 + 2?' }] }] }), []);
  assert.deepEqual(noteExampleChoices(null), []);
}));

test('never a DOL, quiz or test question\'s example', () => switchedOn(() => {
  const moving = noteExampleChoices(equations)[0];
  const question = equations.sections.flatMap((section) => section.questions).find((entry) => entry.questionId === moving.id);
  for (const activityRole of ['dol', 'quiz', 'test']) assert.equal(noteExampleFor({ ...question, activityRole }), null, activityRole);
  assert.deepEqual(noteExampleChoices({ ...equations, sections: equations.sections.map((section) => ({ ...section, role: 'dol' })) }), []);
  assert.equal(noteExampleFor(null), null);
}));

test('only Classwork and Practice are offered, whatever moves in the other sections', () => switchedOn(() => {
  const [moving] = noteExampleChoices(equations);
  const question = equations.sections.flatMap((section) => section.questions).find((entry) => entry.questionId === moving.id);
  const lesson = { ...equations, sections: [{ role: 'warmup', questions: [question] }, { role: 'classwork', questions: [{ questionId: 'plain', type: 'numeric', prompt: 'What is 2 + 2?' }] }] };
  assert.ok(exampleMoves(noteExampleFor({ ...question, activityRole: 'warmup' }, { questions: [question] })), 'control: it does move');
  assert.deepEqual(noteExampleChoices(lesson), []);
}));

test('a question whose numbers vary by student is not offered, and plays nothing', () => switchedOn(() => {
  const [moving] = noteExampleChoices(equations);
  const fixed = { ...equations.sections.flatMap((section) => section.questions).find((entry) => entry.questionId === moving.id), activityRole: 'classwork' };
  // The same question, with two versions for students to be given.
  const varied = { ...fixed, variants: [{ prompt: fixed.prompt }, { prompt: `${fixed.prompt} ` }] };
  assert.ok(noteExampleFor(fixed, { questions: [fixed] }), 'control: with one version it plays');
  assert.equal(noteExampleFor(varied, { questions: [varied] }), null);
  assert.deepEqual(noteExampleChoices({ sections: [{ role: 'classwork', questions: [varied] }] }), []);

  // And in the lesson files that have both kinds: what is offered reads the same for every student.
  let offered = 0;
  let varies = 0;
  for (const file of ['T1_L1_Solving_Linear_Equations', 'T2_L1_Solving_Systems_by_Graphing']) {
    const lesson = lessonOf(`algebra1-module3/${file}.json`);
    const ids = new Set(noteExampleChoices(lesson).map((choice) => choice.id));
    for (const question of lesson.sections.filter((section) => ['classwork', 'practice'].includes(section.role)).flatMap((section) => section.questions)) {
      const versions = new Set(Array.from({ length: 30 }, (_, index) => JSON.stringify(generateQuestion(question, `lesson|student-${index}|${question.questionId}`))));
      if (versions.size > 1) { varies += 1; assert.ok(!ids.has(question.questionId), `${file}: ${question.questionId}`); }
      offered += ids.has(question.questionId) ? 1 : 0;
    }
  }
  assert.ok(offered >= 1, 'control: some are offered');
  assert.ok(varies >= 1, 'control: some vary');
}));

test('an item on the assignment is never the example, even where it would have been', () => switchedOn(() => {
  const questions = equations.sections.flatMap((section) => section.questions.map((question) => ({ ...question, activityRole: section.role })));
  let held = 0;
  for (const choice of noteExampleChoices(equations)) {
    const question = questions.find((entry) => entry.questionId === choice.id);
    // The teacher adds, on the DOL, the very problem the card would have played.
    const withIt = [...questions, { questionId: 'added', activityRole: 'dol', type: 'numeric', prompt: choice.plays }];
    assert.ok(assignmentProblemKeys(withIt).size > assignmentProblemKeys(questions).size, 'control: it is a new item');
    assert.notEqual(noteExampleFor(question, { questions: withIt, lessonSupports: equations.lessonSupports })?.prompt, choice.plays, choice.place);
    held += 1;
  }
  assert.ok(held >= 1);
}));

test('a generated example here is not the one its question opens with', () => switchedOn(() => {
  const stored = { questionId: 'q', type: 'stepAlgebra', equation: '3x + 5 = 20', activityRole: 'classwork' };
  const here = noteExampleFor(stored, { questions: [stored] });
  const there = workedExampleFor(stored, { seed: 0, sectionRole: 'classwork', assignmentProblems: assignmentProblemKeys([stored]) });
  assert.ok(here && there);
  assert.equal(here.source, there.source);
  assert.notEqual(here.prompt, there.prompt);
}));

test('a pick whose question changed is dropped in Pre-Flight, so the list and the card agree', () => {
  const choices = [{ id: 'q1' }, { id: 'q2' }];
  assert.deepEqual(keptPicks(['q1', 'gone', '', 'q2'], choices), ['q1', '', '', 'q2']);
  assert.deepEqual(keptPicks(['q1'], []), ['']);
});

test('"Match for me": a tip\'s own question first, then its standard, else nothing', () => {
  const choices = [{ id: 'q1', standard: 'A.5A' }, { id: 'q2', standard: 'A.5A' }];
  assert.equal(noteExampleForTip({ questionId: 'q2', primaryStandard: 'A.5A' }, choices), 'q2');
  assert.equal(noteExampleForTip({ questionId: 'q9', primaryStandard: 'A.5A' }, choices), 'q1');
  assert.equal(noteExampleForTip({ questionId: 'q9', primaryStandard: 'A.2C' }, choices), '');
  assert.equal(noteExampleForTip({ questionId: 'q9' }, [{ id: 'q1', standard: '' }]), '');
  assert.equal(noteExampleForTip(null, choices), '');
});

test('watching is not graded or kept, and is withheld wherever hints are', () => {
  for (const file of ['src/platform/notes/NotesWatch.jsx', 'src/platform/notes/noteExamples.js']) {
    assert.doesNotMatch(executableSource(read(file)), /onGrade|onStepGrade|onSupportEvidence|onEvidence|onAttemptSignal|onSpotTheMistake|writeQuestionDraft|localStorage|sessionStorage|firebase|fetch\(/, file);
  }
  assert.match(executableSource(read('src/app/student/assignmentWorkspaceView.jsx')), /globalThis\.__NOTES_WATCH_IT__ && runtimeQuestionActivityPolicy\?\.hintsAllowed !== false\s*\? \{ watch: \{/);
});

test('opened from Notes on a question it counts as help there; at the start of Classwork it marks nothing', () => {
  // What a submitted try then records is held in a browser: tests/browser/notesWatchIt.mjs.
  const engine = executableSource(read('src/QuestionEngine.jsx'));
  assert.match(engine, /globalThis\.__NOTES_WATCH_IT__ \? \{ watch: classworkNotes\.watch, onWatched: \(\) => \{ if \(!locked\) setWorkedExampleUsed\(true\); \} \}/);
  assert.doesNotMatch(executableSource(read('src/platform/notes/ClassworkNotesOpening.jsx')), /onWatched/);
  // Told only once there is an example to show.
  assert.match(executableSource(read('src/platform/notes/NotesWatch.jsx')), /if \(shown\) onWatched\?\.\(\);/);
});

test('an example that does not move is never played on a card', async () => {
  const question = { ...equations.sections.flatMap((section) => section.questions).find((entry) => entry.questionId === switchedOn(() => watchedId())), activityRole: 'classwork' };
  const drawnWith = async (moving) => {
    const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', define: { 'globalThis.__NOTES_WATCH_IT__': 'true', 'globalThis.__MOVING_EXPLANATIONS__': String(moving) } });
    try {
      const { default: NotesWatch } = await server.ssrLoadModule('/src/platform/notes/NotesWatch.jsx');
      return renderToStaticMarkup(React.createElement(NotesWatch, { question, watch: { questions: [question] }, onClose: () => {} }));
    } finally { await server.close(); }
  };
  assert.match(await drawnWith(true), /data-worked-example-player/, 'control: moving, it plays');
  assert.match(await drawnWith(false), /data-notes-watch-none/);
});

test('the button is on a card whose question is still in the lesson, and on no other', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', define: { 'globalThis.__NOTES_WATCH_IT__': 'true' } });
  try {
    const { ClassworkNotesCards } = await server.ssrLoadModule('/src/platform/notes/ClassworkNotes.jsx');
    const drawn = (watch) => renderToStaticMarkup(React.createElement(ClassworkNotesCards, { lines: [LINE], draftKey: 'notes-watch-test', watch }));
    const questions = [{ questionId: 'q1', activityRole: 'classwork' }];
    assert.match(drawn({ ids: ['q1'], questions }), /data-notes-watch-it=""[^>]*><span aria-hidden="true">▶ <\/span>Watch it</);
    for (const none of [null, undefined, {}, { ids: [''], questions }, { ids: ['gone'], questions }, { ids: ['q1'], questions: null }, { questions },
      // Moved to the DOL, a quiz or the Warm-Up since the teacher picked it.
      ...['dol', 'quiz', 'warmup'].map((activityRole) => ({ ids: ['q1'], questions: [{ questionId: 'q1', activityRole }] }))]) assert.doesNotMatch(drawn(none), /Watch it/);
  } finally { await server.close(); }
});

test('the tips of a real lesson can be matched to an example that moves', () => switchedOn(() => {
  const choices = noteExampleChoices(equations);
  const matched = equations.sections.filter((section) => section.role === 'classwork').flatMap((section) => section.questions)
    .flatMap((question) => noteLinesFromTips([question]).map(() => noteExampleForTip(question, choices)));
  assert.ok(matched.filter(Boolean).length >= 1, JSON.stringify(matched));
}));
