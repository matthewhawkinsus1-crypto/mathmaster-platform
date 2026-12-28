// A LESSON'S CLASSES, SAVED IN STEPS WHEN ONE SAVE CANNOT CARRY THEM
// (src/platform/authoring/assignmentClassSaves.js, used by the three saves in
// src/app/teacher/workspaceAssignmentActions.js that name a lesson's classes).
//
// Held here:
//   - WITHIN THE LIMIT NOTHING CHANGES: one step, the very list that was asked, so the save is what it was;
//   - past it, every step is one a single save can carry (six on a lesson with no class, five more on a lesson
//     that has some), every step is the lesson's whole list in the order asked, and the last is the list asked;
//   - removing classes never takes a step of its own, and a kept class is never dropped on the way;
//   - a step that is refused stops the rest, and the classes that have the lesson and the classes that do not
//     are both said, by name;
//   - the three saves use it, and the Dates & Classes save says so when it is refused;
//   - A PUBLISH WRITES EVERY VERSION IN ONE COMMIT, and the rules count the whole commit: the first commit gives
//     each version its share of what one commit carries (one more counted for a version with a modeling lab), a
//     publish that fitted before is the commit it was, and the classes left over go in the later steps;
//   - a save that stopped can be finished: the teacher is asked, and "Try the rest again" writes only the steps
//     that were not saved, to the same lesson; it never makes another (the owner's yes to Q408).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CLASSES_CHANGED_MEANWHILE, LOOKUPS_ONE_COMMIT_CARRIES, MOST_CLASSES_ADDED_IN_ONE_SAVE, MOST_CLASSES_IN_ONE_SAVE, TRY_THE_REST_AGAIN, classSaveSteps, classesNotSavedMessage,
  classesNotSavedQuestion, periodsOfClassIds, publishFirstRooms, saveLaterClassSteps, saveLaterClassStepsOrAsk,
} from '../../src/platform/authoring/assignmentClassSaves.js';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ids = (count, prefix = 'c') => Array.from({ length: count }, (_unused, index) => `${prefix}${index + 1}`);

// What one save may carry, as the rules count it: every class named on a lesson with none, and on a lesson that
// has some, the classes added (its first class is looked at as well, so one fewer).
const oneSaveCarries = (stored, next) => next.filter((id) => !stored.includes(id)).length <= (stored.length ? MOST_CLASSES_ADDED_IN_ONE_SAVE : MOST_CLASSES_IN_ONE_SAVE);

test('the limits are the ones a save has: six classes on a lesson with none, five more on a lesson that has some', () => {
  assert.equal(MOST_CLASSES_IN_ONE_SAVE, 6);
  assert.equal(MOST_CLASSES_ADDED_IN_ONE_SAVE, 5);
});

test('within the limit there is one step and it is the very list asked: the save is what it was', () => {
  for (let count = 0; count <= 6; count += 1) {
    const asked = ids(count);
    const steps = classSaveSteps({ storedClassIds: [], nextClassIds: asked });
    assert.equal(steps.length, 1, `${count} on a new lesson`);
    assert.equal(steps[0], asked, 'the same list, not a copy');
  }
  for (const stored of [undefined, null, 'not a list', []]) assert.deepEqual(classSaveSteps({ storedClassIds: stored, nextClassIds: ids(6) }), [ids(6)]);
  // A lesson that has classes: five more, a reorder, a removal, a swap of five, each one save.
  const had = ['k1', 'k2'];
  for (const asked of [[...had, ...ids(5)], ['k2', 'k1'], ['k1'], [], ids(5), ['k1', ...ids(5)]]) {
    const steps = classSaveSteps({ storedClassIds: had, nextClassIds: asked });
    assert.equal(steps.length, 1, asked.join(','));
    assert.equal(steps[0], asked);
  }
});

test('past the limit every step is one a save can carry, in the order asked, ending on the list asked', () => {
  const cases = [];
  for (let count = 7; count <= 23; count += 1) cases.push({ stored: [], asked: ids(count) });
  for (let added = 6; added <= 17; added += 1) {
    cases.push({ stored: ['k1', 'k2', 'k3'], asked: ['k1', ...ids(added), 'k3'] });
    cases.push({ stored: ['k1'], asked: ids(added) });
    cases.push({ stored: ids(9, 'k'), asked: [...ids(added), ...ids(9, 'k')] });
  }
  for (const { stored, asked } of cases) {
    const steps = classSaveSteps({ storedClassIds: stored, nextClassIds: asked });
    const label = `${stored.length} stored, ${asked.length} asked`;
    assert.ok(steps.length > 1, label);
    assert.deepEqual(steps.at(-1), asked, `${label}: the last step is the list asked`);
    let before = stored;
    // The stored first class, when the change takes it off, is held in first place until the last step.
    const held = stored.length && !asked.includes(stored[0]) ? [stored[0]] : [];
    steps.forEach((step, index) => {
      const last = index === steps.length - 1;
      assert.ok(oneSaveCarries(before, step), `${label}: a step adds no more than one save carries`);
      const own = last ? step : step.slice(held.length);
      if (!last) assert.deepEqual(step.slice(0, held.length), held, `${label}: the stored first class stays first until the last step`);
      assert.deepEqual(own, asked.filter((id) => own.includes(id)), `${label}: in the order asked`);
      assert.ok(asked.filter((id) => stored.includes(id)).every((id) => step.includes(id)), `${label}: a kept class is in every step`);
      assert.ok(own.every((id) => asked.includes(id)), `${label}: any other class taken off is off from the first step`);
      before = step;
    });
    assert.equal(steps.length, 1 + Math.ceil((asked.filter((id) => !stored.includes(id)).length - (stored.length ? 5 : 6)) / 5), `${label}: no more steps than needed`);
  }
  // Seven on a new lesson: six, then the seventh.
  assert.deepEqual(classSaveSteps({ storedClassIds: [], nextClassIds: ids(7) }), [ids(6), ids(7)]);
  // Six added to a lesson with one: five, then the sixth.
  assert.deepEqual(classSaveSteps({ storedClassIds: ['k1'], nextClassIds: ['k1', ...ids(6)] }), [['k1', ...ids(5)], ['k1', ...ids(6)]]);
  // A SHARED LESSON (audit nine's fault). Its classes are [mine, a colleague's]; I take mine off and add eight
  // of my own. Whose lesson it is goes by its first class, so at every step but the last my class must still
  // be first: otherwise step one hands the lesson to the colleague and every later step is refused.
  const mine = ids(8, 't');
  const shared = classSaveSteps({ storedClassIds: ['t0', 'a'], nextClassIds: ['a', ...mine] });
  assert.deepEqual(shared, [['t0', 'a', ...mine.slice(0, 5)], ['a', ...mine]]);
  assert.deepEqual(classSaveSteps({ storedClassIds: ['t0', 'a'], nextClassIds: ['a', ...ids(13, 't')] }).map((step) => step[0]), ['t0', 't0', 'a']);
  // A first class that stays is first in every step without being held twice.
  assert.deepEqual(classSaveSteps({ storedClassIds: ['t0', 'a'], nextClassIds: ['t0', ...mine] }), [['t0', ...mine.slice(0, 5)], ['t0', ...mine]]);
  // Only the FIRST stored class is held: another class taken off is off from the first step.
  assert.deepEqual(classSaveSteps({ storedClassIds: ['t0', 'a', 'b'], nextClassIds: ['t0', 'b', ...mine] })[0], ['t0', 'b', ...mine.slice(0, 5)]);
  // The first class and another both taken off: the first is held, the other is off from the first step.
  assert.deepEqual(classSaveSteps({ storedClassIds: ['t0', 'a', 'b'], nextClassIds: ['b', ...mine] }), [['t0', 'b', ...mine.slice(0, 5)], ['b', ...mine]]);
  // Repeats and blanks in what was asked are not classes.
  assert.deepEqual(classSaveSteps({ storedClassIds: [], nextClassIds: [...ids(7), 'c1', '', null] }), [ids(6), ids(7)]);
});

test('a refused step stops the rest, and what was saved and what was not is said', async () => {
  const steps = classSaveSteps({ storedClassIds: [], nextClassIds: ids(17) });
  assert.equal(steps.length, 4);
  const written = [];
  const all = await saveLaterClassSteps({ steps, write: async (classIds) => { written.push(classIds); } });
  assert.deepEqual(all, { savedClassIds: ids(17), notSavedClassIds: [], error: null });
  assert.deepEqual(written, steps.slice(1), 'the first step is the save itself; the rest are written in order');
  const refused = new Error('Missing or insufficient permissions.');
  const tried = [];
  const part = await saveLaterClassSteps({ steps, write: async (classIds) => { tried.push(classIds.length); if (classIds.length > 11) throw refused; } });
  assert.deepEqual(tried, [11, 16], 'nothing is tried after a refusal');
  assert.deepEqual(part, { savedClassIds: ids(11), notSavedClassIds: ids(17).slice(11), stillOnClassIds: [], error: refused });
  const first = await saveLaterClassSteps({ steps, write: async () => { throw refused; } });
  assert.deepEqual(first.savedClassIds, ids(6));
  assert.deepEqual(first.notSavedClassIds, ids(17).slice(6));
  // One step: nothing to write.
  assert.deepEqual(await saveLaterClassSteps({ steps: [ids(3)], write: async () => { throw new Error('never'); } }), { savedClassIds: ids(3), notSavedClassIds: [], error: null });
  const classes = [{ classId: 'c1', name: 'Algebra I, 1st', period: 'P1' }, { classId: 'c7', name: 'Algebra I, 7th', period: 'P7' }, { classId: 'c8', period: 'P8' }];
  const words = classesNotSavedMessage({ savedClassIds: ['c1', 'c2'], notSavedClassIds: ['c7', 'c8', 'c9'], classes, error: refused });
  assert.equal(words, 'These classes have it now: Algebra I, 1st, c2. These do NOT have it: Algebra I, 7th, P8, c9. Open Dates & Classes on this assignment and add those classes again. MathMaster will make a separate copy of this lesson for them.\n(Missing or insufficient permissions.)');
  assert.equal(classesNotSavedMessage({ savedClassIds: ['c1'], notSavedClassIds: ['c7'], classes, error: null }), 'These classes have it now: Algebra I, 1st. These do NOT have it: Algebra I, 7th. Open Dates & Classes on this assignment and add that class again. MathMaster will make a separate copy of this lesson for it.');
  assert.equal(classesNotSavedMessage({ savedClassIds: [], notSavedClassIds: ['c7'], classes: null, error: null }), 'No class has it yet. These do NOT have it: c7. Open Dates & Classes on this assignment and add that class again. MathMaster will make a separate copy of this lesson for it.');
});

test('a class taken off that is still on the lesson when the save stops is said, by name', async () => {
  const mine = ids(13).map((id) => `m${id}`);
  // The first class taken off and thirteen added: it is held in first place until the last step.
  const steps = classSaveSteps({ storedClassIds: ['t0', 'b'], nextClassIds: ['b', ...mine] });
  assert.ok(steps.length > 2 && steps.slice(0, -1).every((step) => step[0] === 't0') && !steps.at(-1).includes('t0'));
  const refused = new Error('Missing or insufficient permissions.');
  const stopped = await saveLaterClassSteps({ steps, write: async () => { throw refused; } });
  assert.deepEqual(stopped.stillOnClassIds, ['t0'], 'the class taken off is still on what was saved');
  assert.ok(stopped.savedClassIds.includes('t0') && !stopped.notSavedClassIds.includes('t0'));
  // Stopped at the last step only: still on it.
  const late = await saveLaterClassSteps({ steps, write: async (classIds) => { if (!classIds.includes('t0')) throw refused; } });
  assert.deepEqual(late.stillOnClassIds, ['t0']);
  // Every step saved: nothing is still on it, and the outcome is as it was.
  assert.deepEqual(await saveLaterClassSteps({ steps, write: async () => {} }), { savedClassIds: steps.at(-1), notSavedClassIds: [], error: null });
  // What counts is what was last saved, not what the first step held.
  const handMade = await saveLaterClassSteps({ steps: [['x', 'a'], ['a', 'b'], ['a', 'b', 'c']], write: async (classIds) => { if (classIds.length > 2) throw refused; } });
  assert.deepEqual(handMade, { savedClassIds: ['a', 'b'], notSavedClassIds: ['c'], stillOnClassIds: [], error: refused });
  // Nothing taken off: nothing to say.
  const added = await saveLaterClassSteps({ steps: classSaveSteps({ storedClassIds: ['b'], nextClassIds: ['b', ...mine] }), write: async () => { throw refused; } });
  assert.deepEqual(added.stillOnClassIds, []);

  const classes = [{ classId: 't0', name: 'Period 1' }, { classId: 't4', name: 'Period 4' }, { classId: 't5', period: 'P5' }, { classId: 'c2', name: 'Period 2' }, { classId: 'c7', name: 'Period 7' }, { classId: 'c8', name: 'Period 8' }];
  assert.equal(
    classesNotSavedMessage({ savedClassIds: ['t0', 'c2'], stillOnClassIds: ['t0'], notSavedClassIds: ['c7', 'c8'], classes, error: null }),
    'These classes have it now: Period 1, Period 2. Period 1 is still on it. Open Dates & Classes and take it off again. These do NOT have it: Period 7, Period 8. Open Dates & Classes on this assignment and add those classes again. MathMaster will make a separate copy of this lesson for them.',
  );
  assert.equal(
    classesNotSavedMessage({ savedClassIds: ['t0', 't4', 'c2'], stillOnClassIds: ['t0', 't4'], notSavedClassIds: ['c7'], classes, error: null }),
    'These classes have it now: Period 1, Period 4, Period 2. Period 1 and Period 4 are still on it. Open Dates & Classes and take them off again. These do NOT have it: Period 7. Open Dates & Classes on this assignment and add that class again. MathMaster will make a separate copy of this lesson for it.',
  );
  assert.match(
    classesNotSavedMessage({ savedClassIds: ['t0', 't4', 't5'], stillOnClassIds: ['t0', 't4', 't5'], notSavedClassIds: ['c7'], classes, error: refused }),
    /now: Period 1, Period 4, P5\. Period 1, Period 4 and P5 are still on it\. Open Dates & Classes and take them off again\. These do NOT/,
  );
  // None still on it, or the list not given: the sentence is not there at all.
  for (const stillOnClassIds of [[], undefined, null]) {
    assert.doesNotMatch(classesNotSavedMessage({ savedClassIds: ['c2'], stillOnClassIds, notSavedClassIds: ['c7'], classes, error: null }), /still on it|take (it|them) off/);
  }
});

test('the periods of a step are its own classes\', each once, never an archived class\'s', () => {
  const classes = [{ classId: 'c1', period: 'P1' }, { classId: 'c2', period: 'P2' }, { classId: 'c3', period: 'P1' }, { classId: 'c4', period: 'P4', status: 'archived' }, { classId: 'c5' }];
  assert.deepEqual(periodsOfClassIds(['c1', 'c3', 'c4', 'c5'], classes), ['P1']);
  assert.deepEqual(periodsOfClassIds(['c2', 'c1'], classes), ['P1', 'P2']);
  assert.deepEqual(periodsOfClassIds([], classes), []);
  assert.deepEqual(periodsOfClassIds(['c1'], null), []);
});

test('the three saves that name a lesson\'s classes use the steps, and a refusal is worded in one place', () => {
  const source = executableSource(readFileSync(path.join(repoRoot, 'src/app/teacher/workspaceAssignmentActions.js'), 'utf8'));
  // Every write of assignedClassIds to an assignment in this file: the create payload, and the two edits.
  assert.equal(source.match(/classSaveSteps\(\{/g).length, 3);
  // The create names this version's share of the one commit (publishFirstRooms, below), counted from the classes
  // it asks for and whether it has a modeling lab.
  assert.match(source, /const classSteps = classSaveSteps\(\{ storedClassIds: \[\], nextClassIds: destination\.classIds \|\| \[\], firstRoom \}\);/);
  assert.match(source, /const firstRooms = publishFirstRooms\(destinationVariants\.map\(\(\{ destination, questions \}\) => \(\{\n\s+classCount: new Set\(\(destination\.classIds \|\| \[\]\)\.filter\(\(id\) => typeof id === 'string' && id\)\)\.size,\n\s+hasLab: questions\.some\(\(question\) => question\?\.type === 'modelingLab' && question\.labDefinition\?\.labId\),\n\s+\}\)\)\);/);
  assert.match(source, /return destinationVariants\.map\(\(variant, at\) => planAssignmentVariantWrite\(\{ \.\.\.variant, firstRoom: firstRooms\[at\] \}\)\);/);
  assert.equal(source.match(/publishFirstRooms\(/g).length, 1);
  assert.equal(source.match(/planAssignmentVariantWrite\(\{/g).length, 2, 'the library copy (no class, no version) and the versions');
  assert.match(source, /assignedClassIds: classSteps\[0\],\n\s+sections:/, 'the create commit names the first step');
  assert.match(source, /assignedClassPeriods: classSteps\.length > 1 \? periodsOfClassIds\(classSteps\[0\], classes\) : destination\.periods,/, 'and within the limit, the periods it always named');
  assert.match(source, /classSaveSteps\(\{ storedClassIds: existing\.assignedClassIds, nextClassIds: assignedClassIds \}\)/);
  assert.match(source, /classSaveSteps\(\{ storedClassIds: assignment\.assignedClassIds, nextClassIds: editedClassIds \}\)/);
  assert.equal(source.match(/\.\.\.\(classSteps\.length > 1 && \{ assignedClassIds: classSteps\[0\], assignedClassPeriods: periodsOfClassIds\(classSteps\[0\], classes\) \}\),/g).length, 2, 'an edit within the limit writes the patch it always wrote');
  assert.equal(source.match(/await saveLaterClassStepsOrAsk\(\{/g).length, 3);
  assert.doesNotMatch(source, /await saveLaterClassSteps\(\{/, 'each of the three asks before it gives up');
  // Each of the three says so when a class was left off.
  for (const title of ['Published, but not for every class', 'Setup saved, but not for every class', 'Dates saved, but not for every class']) assert.ok(source.includes(`toastWarning('${title}'`), title);
  // The later steps of a create run after the one commit, never inside it, and what is reported is what was saved.
  assert.match(source, /await publishBatch\.commit\(\);\n\s+committed = true;\n\s+const classesLeftOff = \[\];\n\s+for \(const \{ assignmentRef, payload, classSteps \} of plannedWrites\) \{\n\s+if \(classSteps\.length < 2\) continue;/);
  assert.match(source, /payload\.assignedClassIds = outcome\.savedClassIds;\n\s+payload\.assignedClassPeriods = periodsOfClassIds\(outcome\.savedClassIds, classes\);/);
  // Both edits keep the one place a refusal is worded (lessonClassSave.js lessonSaveRefusal), and nothing after it runs.
  assert.match(source, /\} catch \(error\) \{\n\s+toastError\('Assignment setup not saved', lessonSaveRefusal\(error, \{ storedClassIds: existing\.assignedClassIds, savedClassIds: assignedClassIds \}\)\);\n\s+return;\n\s+\}\n\s+if \(classSteps\.length > 1\) \{/);
  assert.match(source, /\} catch \(error\) \{\n\s+toastError\('Dates and classes not saved', lessonSaveRefusal\(error, \{ storedClassIds: assignment\.assignedClassIds, savedClassIds: editedClassIds \}\)\);\n\s+return;\n\s+\}\n\s+if \(classSteps\.length > 1\) \{/);
  assert.doesNotMatch(source, /MathMaster refused this change|put it only on classes you teach/, 'no second wording of a refusal');
  // The steps are taken from the list in the lesson's own class order (lessonClassSave.js inLessonClassOrder).
  assert.match(source, /const assignedClassIds = inLessonClassOrder\(existing\.assignedClassIds, \(draft\.assignedClassIds \|\| \[\]\)\.filter\(Boolean\)\);/);
  assert.match(source, /const editedClassIds = inLessonClassOrder\(assignment\.assignedClassIds, editingAssignmentDates\.assignedClassIds\);/);
  // Both edits go on with what was saved, not what was asked: the list on the screen and the Classroom step follow it.
  assert.equal(source.match(/patch\.assignedClassIds = outcome\.savedClassIds;\n\s+patch\.assignedClassPeriods = periodsOfClassIds\(outcome\.savedClassIds, classes\);/g).length, 2);
  // After "Setup saved, but not for every class" the green "Assignment setup updated" is not said.
  assert.match(source, /if \(!classesLeftOff\) toastSuccess\('Assignment setup updated',/);
  assert.equal(source.match(/toastSuccess\('Assignment setup updated',/g).length, 1);
});

test('a refused class list is worded once, and the words hold for both reasons the rules refuse it', async () => {
  const { lessonSaveRefusal } = await import('../../src/platform/teacher/lessonClassSave.js');
  const refused = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
  // Not the first class's teacher, or the first class's teacher adding a class that is not theirs: one sentence, true of both.
  assert.equal(
    lessonSaveRefusal(refused, { storedClassIds: ['a', 't1'], savedClassIds: ['a', 't1', 't2'] }),
    'Only the teacher of this lesson’s first class can change which classes have it, and only by adding classes they teach. Nothing was saved. To change only the dates, put the classes back as they were.',
  );
  // The class list unchanged: the other sentence, as it was.
  assert.equal(lessonSaveRefusal(refused, { storedClassIds: ['a', 't1'], savedClassIds: ['a', 't1'] }), 'Only a teacher of one of this lesson’s classes can change it. Nothing was saved.');
});

test('a save that stopped can be finished: "Try the rest again" writes only the steps not saved, to the same lesson', async () => {
  const steps = classSaveSteps({ storedClassIds: [], nextClassIds: ids(17) });
  assert.equal(steps.length, 4);
  const refused = new Error('Missing or insufficient permissions.');
  // The second write fails once, then is taken.
  let failures = 1;
  const written = [];
  const asked = [];
  const finished = await saveLaterClassStepsOrAsk({
    steps,
    write: async (classIds) => { written.push(classIds); if (classIds.length === 16 && failures) { failures -= 1; throw refused; } },
    ask: async (outcome) => { asked.push(outcome); return true; },
  });
  assert.deepEqual(finished, { savedClassIds: ids(17), notSavedClassIds: [], error: null });
  assert.deepEqual(written, [steps[1], steps[2], steps[2], steps[3]], 'the step that was saved is not written again; the first step never is');
  assert.equal(asked.length, 1);
  assert.deepEqual(asked[0], { savedClassIds: ids(11), notSavedClassIds: ids(17).slice(11), stillOnClassIds: [], error: refused }, 'the teacher is asked with what was and was not saved');
  // "Not now": nothing more is written, and the outcome is the stopped save's.
  const tried = [];
  const left = await saveLaterClassStepsOrAsk({ steps, write: async (classIds) => { tried.push(classIds.length); if (classIds.length > 11) throw refused; }, ask: async () => false });
  assert.deepEqual(tried, [11, 16]);
  assert.deepEqual(left, { savedClassIds: ids(11), notSavedClassIds: ids(17).slice(11), stillOnClassIds: [], error: refused });
  // Refused again: asked again, each time with where it stands; it stops when the teacher does.
  const again = [];
  let answers = 2;
  const still = await saveLaterClassStepsOrAsk({
    steps,
    write: async (classIds) => { again.push(classIds.length); if (classIds.length > 11) throw refused; },
    ask: async (outcome) => { assert.deepEqual(outcome.savedClassIds, ids(11)); answers -= 1; return answers >= 0; },
  });
  assert.deepEqual(again, [11, 16, 16, 16], 'each try starts at the first step not saved');
  assert.equal(answers, -1, 'asked after every refusal');
  assert.deepEqual(still.notSavedClassIds, ids(17).slice(11));
  // The very first later step refused: the retry starts there, and the save itself (step one) is never repeated.
  let once = 1;
  const early = [];
  const fromFirst = await saveLaterClassStepsOrAsk({ steps, write: async (classIds) => { early.push(classIds.length); if (once) { once -= 1; throw refused; } }, ask: async () => true });
  assert.deepEqual(early, [11, 11, 16, 17]);
  assert.equal(fromFirst.error, null);
  // Nothing refused: nobody is asked. No way to ask: the stopped save's outcome, as before.
  let never = 0;
  assert.deepEqual(await saveLaterClassStepsOrAsk({ steps, write: async () => {}, ask: async () => { never += 1; return true; } }), { savedClassIds: ids(17), notSavedClassIds: [], error: null });
  assert.equal(never, 0);
  const plain = await saveLaterClassStepsOrAsk({ steps, write: async () => { throw refused; } });
  assert.deepEqual(plain.savedClassIds, ids(6));
  assert.equal(plain.error, refused);
  // A class taken off and held in first place comes off with the last step of the retry.
  const shared = classSaveSteps({ storedClassIds: ['mine', 'theirs'], nextClassIds: ['theirs', ...ids(7)] });
  let fail = 1;
  const held = [];
  const done = await saveLaterClassStepsOrAsk({
    steps: shared,
    write: async (classIds) => { held.push(classIds); if (fail) { fail -= 1; throw refused; } },
    ask: async (outcome) => { assert.deepEqual(outcome.stillOnClassIds, ['mine']); return true; },
  });
  assert.deepEqual(done.savedClassIds, ['theirs', ...ids(7)]);
  assert.equal(held.at(-1).includes('mine'), false);
});

test('before a try the lesson is read again: if its classes are not the ones the last saved step wrote, nothing is written', async () => {
  const steps = classSaveSteps({ storedClassIds: [], nextClassIds: ids(17) });
  const refused = new Error('Missing or insufficient permissions.');
  // A yes that gives up: a fault that lets the try go on fails here instead of asking for ever.
  const yesAFewTimes = () => { let left = 3; return async () => { left -= 1; return left >= 0; }; };
  const failing = (log) => async (classIds) => { log.push(classIds.length); if (classIds.length > 11) throw refused; };
  // Unchanged: the try goes on as before, and the lesson is read once for each try.
  let reads = 0;
  let failures = 1;
  const written = [];
  const fine = await saveLaterClassStepsOrAsk({
    steps,
    write: async (classIds) => { written.push(classIds.length); if (classIds.length === 16 && failures) { failures -= 1; throw refused; } },
    ask: yesAFewTimes(),
    readStored: async () => { reads += 1; return [...ids(11)]; },
  });
  assert.equal(fine.error, null);
  assert.deepEqual(written, [11, 16, 16, 17]);
  assert.equal(reads, 1);
  // A colleague put a class on while the question stood open: no write, no second question, and what is said
  // is what the lesson has NOW, with the reason.
  const tried = [];
  let asked = 0;
  const changed = await saveLaterClassStepsOrAsk({
    steps, write: failing(tried), ask: async () => { asked += 1; return asked < 4; }, readStored: async () => [...ids(11), 'theirs'],
  });
  assert.deepEqual(tried, [11, 16], 'nothing is written after the lesson was found changed');
  assert.equal(asked, 1);
  assert.deepEqual(changed.savedClassIds, [...ids(11), 'theirs']);
  assert.deepEqual(changed.notSavedClassIds, ids(17).slice(11));
  assert.deepEqual(changed.stillOnClassIds, [], 'a class a colleague put on is never called one to take off');
  assert.equal(changed.error.message, CLASSES_CHANGED_MEANWHILE);
  assert.equal(CLASSES_CHANGED_MEANWHILE, 'This lesson’s classes were changed while the question was open, so nothing more was saved.');
  // A colleague took one off, or the order is another: changed all the same.
  for (const stored of [ids(10), [...ids(11)].reverse(), [], null, undefined, 'c1']) {
    const log = [];
    // eslint-disable-next-line no-await-in-loop
    const outcome = await saveLaterClassStepsOrAsk({ steps, write: failing(log), ask: yesAFewTimes(), readStored: async () => stored });
    assert.deepEqual(log, [11, 16], JSON.stringify(stored));
    assert.equal(outcome.error.message, CLASSES_CHANGED_MEANWHILE);
    assert.deepEqual(outcome.savedClassIds, Array.isArray(stored) ? stored : []);
  }
  // The held first class: still said when it is still there, not when the colleague's change took it off.
  const shared = classSaveSteps({ storedClassIds: ['mine', 'theirs'], nextClassIds: ['theirs', ...ids(7)] });
  const heldThere = await saveLaterClassStepsOrAsk({ steps: shared, write: async () => { throw refused; }, ask: yesAFewTimes(), readStored: async () => [...shared[0], 'new'] });
  assert.deepEqual(heldThere.stillOnClassIds, ['mine']);
  const heldGone = await saveLaterClassStepsOrAsk({ steps: shared, write: async () => { throw refused; }, ask: yesAFewTimes(), readStored: async () => shared[0].filter((id) => id !== 'mine') });
  assert.deepEqual(heldGone.stillOnClassIds, []);
  // The read itself fails: it cannot be known, so nothing is written and the stopped save's outcome stands.
  const blind = [];
  const unread = await saveLaterClassStepsOrAsk({ steps, write: failing(blind), ask: yesAFewTimes(), readStored: async () => { throw new Error('offline'); } });
  assert.deepEqual(blind, [11, 16]);
  assert.deepEqual(unread, { savedClassIds: ids(11), notSavedClassIds: ids(17).slice(11), stillOnClassIds: [], error: refused });
  // "Not now" reads nothing.
  let none = 0;
  await saveLaterClassStepsOrAsk({ steps, write: failing([]), ask: async () => false, readStored: async () => { none += 1; return ids(11); } });
  assert.equal(none, 0);
  // Each of the three saves gives the retry a read of that same lesson.
  const source = executableSource(readFileSync(path.join(repoRoot, 'src/app/teacher/workspaceAssignmentActions.js'), 'utf8'));
  assert.equal(source.match(/readStored: async \(\) => \(await getDoc\([^\n]+\)\)\.data\(\)\?\.assignedClassIds,/g).length, 3);
  assert.match(source, /readStored: async \(\) => \(await getDoc\(assignmentRef\)\)/);
  assert.match(source, /readStored: async \(\) => \(await getDoc\(doc\(db, 'assignments', existing\.id\)\)\)/);
  assert.match(source, /readStored: async \(\) => \(await getDoc\(doc\(db, 'assignments', assignmentId\)\)\)/);
});

test('the question after a stopped save: what has it, what does not, and that trying again finishes this lesson', () => {
  assert.equal(TRY_THE_REST_AGAIN, 'Try the rest again');
  const classes = [{ classId: 'c1', name: 'Algebra I, 1st' }, { classId: 'c7', name: 'Algebra I, 7th' }, { classId: 'c8', name: 'Algebra I, 8th' }, { classId: 'old', name: 'Geometry, 2nd' }];
  const refused = new Error('Missing or insufficient permissions.');
  assert.equal(
    classesNotSavedQuestion({ savedClassIds: ['c1'], notSavedClassIds: ['c7', 'c8'], stillOnClassIds: [], classes, error: refused }),
    'These classes have it now: Algebra I, 1st. These do NOT have it yet: Algebra I, 7th, Algebra I, 8th. Try the rest again? It finishes this same lesson; no copy is made.\n(Missing or insufficient permissions.)',
  );
  assert.equal(
    classesNotSavedQuestion({ savedClassIds: ['old', 'c1'], notSavedClassIds: ['c7'], stillOnClassIds: ['old'], classes, error: null }),
    'These classes have it now: Geometry, 2nd, Algebra I, 1st. Geometry, 2nd is still on it and comes off when the rest is saved. This one does NOT have it yet: Algebra I, 7th. Try the rest again? It finishes this same lesson; no copy is made.',
  );
  assert.equal(
    classesNotSavedQuestion({ savedClassIds: [], notSavedClassIds: ['c7'], classes: null, error: null }),
    'No class has it yet. This one does NOT have it yet: c7. Try the rest again? It finishes this same lesson; no copy is made.',
  );
  // The question never tells the teacher to add the classes again, which would make a second lesson.
  assert.doesNotMatch(classesNotSavedQuestion({ savedClassIds: ['c1'], notSavedClassIds: ['c7'], classes, error: null }), /Dates & Classes|separate copy/);
});

test('each of the three saves asks with the confirm dialog, and says the stopped save\'s words only when the teacher says not now', () => {
  const source = executableSource(readFileSync(path.join(repoRoot, 'src/app/teacher/workspaceAssignmentActions.js'), 'utf8'));
  const asks = source.match(/ask: \(stopped\) => confirmAction\(\{ title: '[^']+', message: [^\n]*classesNotSavedQuestion\(\{ \.\.\.stopped, classes \}\)[^\n]*, confirmLabel: TRY_THE_REST_AGAIN, cancelLabel: 'Not now' \}\),/g) || [];
  assert.equal(asks.length, 3);
  for (const title of ['Published, but not for every class', 'Setup saved, but not for every class', 'Dates saved, but not for every class']) {
    assert.equal(asks.filter((ask) => ask.includes(`title: '${title}'`)).length, 1, title);
    assert.ok(source.includes(`toastWarning('${title}'`), `${title}: still said when the teacher leaves it`);
  }
  // The module that decides the steps writes nothing itself and can make no lesson.
  const module = readFileSync(path.join(repoRoot, 'src/platform/authoring/assignmentClassSaves.js'), 'utf8');
  assert.doesNotMatch(module, /^import /m);
  assert.doesNotMatch(executableSource(module), /addDoc|setDoc|collection\(/);
});

// ONE COMMIT FOR EVERY VERSION OF A LESSON. What the commit costs, counted at the most the rules can ask
// (tests/rules/publishFirstCommitFits.test.mjs sends these very commits to both rules files).
const commitCost = (versions, rooms) => rooms.reduce((sum, room) => sum + room, 0) + versions.length + versions.filter((version) => version.hasLab).length;
const version = (classCount, hasLab = false) => ({ classCount, hasLab });

// The rules allow 20 lookups in a commit; the app counts the most the rules can ask and keeps two in hand.
test('one commit carries eighteen lookups: classes named, plus one for each version, plus one for each version with a modeling lab', () => {
  assert.equal(LOOKUPS_ONE_COMMIT_CARRIES, 18);
});

test('a publish that fits in one commit is the commit it was: every version names every class it asked for, up to six', () => {
  // One version, with or without a lab, any number of classes: what a single save gives.
  for (let count = 0; count <= 12; count += 1) {
    for (const hasLab of [false, true]) assert.deepEqual(publishFirstRooms([version(count, hasLab)]), [Math.min(count, MOST_CLASSES_IN_ONE_SAVE)]);
  }
  // Standard and Honors, six each, with labs or without: both whole.
  assert.deepEqual(publishFirstRooms([version(6), version(6)]), [6, 6]);
  assert.deepEqual(publishFirstRooms([version(6, true), version(6, true)]), [6, 6]);
  assert.deepEqual(publishFirstRooms([version(9, true), version(7, true)]), [6, 6]);
  // Three versions that fit: five each, or four each with labs; fewer asked, fewer named.
  assert.deepEqual(publishFirstRooms([version(5), version(5), version(5)]), [5, 5, 5]);
  assert.deepEqual(publishFirstRooms([version(4, true), version(4, true), version(4, true)]), [4, 4, 4]);
  assert.deepEqual(publishFirstRooms([version(1), version(2), version(3), version(4)]), [1, 2, 3, 4]);
  assert.deepEqual(publishFirstRooms([]), []);
  assert.deepEqual(publishFirstRooms(null), []);
});

test('past what one commit carries, each version names its share and no commit costs more than eighteen', () => {
  // The teacher this was built for: one lesson, three versions, six classes each, with a modeling lab.
  assert.deepEqual(publishFirstRooms([version(6, true), version(6, true), version(6, true)]), [4, 4, 4]);
  // The same without a lab.
  assert.deepEqual(publishFirstRooms([version(6), version(6), version(6)]), [5, 5, 5]);
  // Only the version with the lab pays for it; shares are given in turn, a class at a time.
  assert.deepEqual(publishFirstRooms([version(6, true), version(6), version(6)]), [5, 5, 4]);
  // What a small version does not use goes to the others.
  assert.deepEqual(publishFirstRooms([version(2), version(9), version(9), version(0)]), [2, 6, 6, 0]);
  assert.deepEqual(publishFirstRooms([version(1, true), version(8, true), version(8, true)]), [1, 6, 5]);
  // Every shape of up to five versions, each asking for 0 to 8 classes, with and without labs.
  const counts = [0, 1, 3, 6, 8];
  let shapes = 0;
  const walk = (versions) => {
    if (versions.length) {
      const rooms = publishFirstRooms(versions);
      shapes += 1;
      assert.equal(rooms.length, versions.length);
      rooms.forEach((room, at) => {
        assert.ok(Number.isInteger(room) && room >= Math.min(1, versions[at].classCount) && room <= Math.min(versions[at].classCount, MOST_CLASSES_IN_ONE_SAVE), JSON.stringify([versions, rooms]));
      });
      const cost = commitCost(versions, rooms);
      const least = commitCost(versions, versions.map((entry) => Math.min(1, entry.classCount)));
      assert.ok(cost <= Math.max(LOOKUPS_ONE_COMMIT_CARRIES, least), JSON.stringify([versions, rooms, cost]));
      // Nothing held back that the commit could have carried: either every version has all it may name, or the commit is full.
      const allGiven = rooms.every((room, at) => room === Math.min(versions[at].classCount, MOST_CLASSES_IN_ONE_SAVE));
      assert.ok(allGiven || cost >= LOOKUPS_ONE_COMMIT_CARRIES, JSON.stringify([versions, rooms, cost]));
      // And fairly: no version that still wants a class is two behind another.
      rooms.forEach((room, at) => rooms.forEach((other) => {
        if (room < Math.min(versions[at].classCount, MOST_CLASSES_IN_ONE_SAVE)) assert.ok(other - room <= 1, JSON.stringify([versions, rooms]));
      }));
    }
    if (versions.length === 5) return;
    for (const count of counts) for (const hasLab of [false, true]) walk([...versions, version(count, hasLab)]);
  };
  walk([]);
  assert.ok(shapes > 100000, `shapes walked: ${shapes}`);
});

test('a version that asked for a class always names one, even when the commit is past what it carries', () => {
  // Seven versions with labs cost 21 with one class each: more than a commit carries. The app does not drop a
  // version's first class (it says whose lesson it is); the rules decide, as they did before.
  assert.deepEqual(publishFirstRooms(Array.from({ length: 7 }, () => version(3, true))), [1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(publishFirstRooms(Array.from({ length: 20 }, () => version(2))), Array.from({ length: 20 }, () => 1));
});

test('the steps of a version that names fewer than six first: the first step is its share, the rest five at a time, the last the list asked', () => {
  const asked = ids(13);
  for (let firstRoom = 1; firstRoom <= 6; firstRoom += 1) {
    const steps = classSaveSteps({ storedClassIds: [], nextClassIds: asked, firstRoom });
    assert.deepEqual(steps[0], asked.slice(0, firstRoom));
    assert.deepEqual(steps.at(-1), asked);
    steps.forEach((step, at) => {
      assert.deepEqual(step, asked.slice(0, step.length), 'the order asked');
      if (at) assert.ok(step.length - steps[at - 1].length <= MOST_CLASSES_ADDED_IN_ONE_SAVE && step.length > steps[at - 1].length);
    });
    assert.equal(steps.length, 1 + Math.ceil((13 - firstRoom) / MOST_CLASSES_ADDED_IN_ONE_SAVE));
  }
  // Within its share: one step, the very list asked.
  const few = ids(3);
  assert.equal(classSaveSteps({ storedClassIds: [], nextClassIds: few, firstRoom: 4 })[0], few);
  assert.equal(classSaveSteps({ storedClassIds: [], nextClassIds: few, firstRoom: 3 }).length, 1);
  // No share given, or a share that is not a count: what a single save carries, as before.
  for (const firstRoom of [undefined, null, 0, -2, 'x', 99, Number.NaN]) {
    assert.deepEqual(classSaveSteps({ storedClassIds: [], nextClassIds: asked, firstRoom }).map((step) => step.length), [6, 11, 13], String(firstRoom));
  }
  // A lesson that already has classes is not a publish: the share is not looked at.
  assert.deepEqual(classSaveSteps({ storedClassIds: ['c1'], nextClassIds: asked, firstRoom: 2 }).map((step) => step.length), [6, 11, 13]);
});

// WHILE THE QUESTION STOOD OPEN THE MISSING CLASSES GOT ONTO THE LESSON ANOTHER WAY (a colleague or a second tab
// added them, or the last step was saved and only its reply was lost). Nothing is missing, so the teacher is never
// sent to "add those classes again", which makes a second lesson (audit nine's finding on the retry).
test('a try that finds every class asked for already on the lesson, and no other, is a finished save: no error, nothing to say', async () => {
  const refused = new Error('Missing or insufficient permissions.');
  const asked = ids(8);
  const steps = classSaveSteps({ storedClassIds: [], nextClassIds: asked });
  assert.deepEqual(steps.map((step) => step.length), [6, 8]);
  for (const stored of [asked, [...asked].reverse()]) {
    const written = [];
    // eslint-disable-next-line no-await-in-loop
    const outcome = await saveLaterClassStepsOrAsk({
      steps, write: async (classIds) => { written.push(classIds); throw refused; }, ask: async () => true, readStored: async () => stored,
    });
    assert.deepEqual(outcome, { savedClassIds: stored, notSavedClassIds: [], error: null });
    assert.equal(written.length, 1, 'the refused step, and nothing after the re-read');
  }
  // The same when the change also took a class off and it is off: the lesson is the list asked.
  const moved = classSaveSteps({ storedClassIds: ['old'], nextClassIds: asked });
  const done = await saveLaterClassStepsOrAsk({ steps: moved, write: async () => { throw refused; }, ask: async () => true, readStored: async () => asked });
  assert.deepEqual(done, { savedClassIds: asked, notSavedClassIds: [], error: null });
});

test('nothing missing but a class still to come off, or a colleague\'s class there too: still said, and never "add those classes again"', async () => {
  const refused = new Error('Missing or insufficient permissions.');
  const asked = ids(8);
  const classes = [...asked, 'old', 'theirs'].map((classId) => ({ classId, name: `Class ${classId}` }));
  const noAddAgain = (message) => {
    assert.doesNotMatch(message, /do NOT have it|add (that class|those classes) again|separate copy/);
    assert.ok(message.endsWith(`\n(${CLASSES_CHANGED_MEANWHILE})`), message);
  };
  // The class the teacher took off is held in first place until the last step; here everything asked is on, and so is it.
  const moved = classSaveSteps({ storedClassIds: ['old'], nextClassIds: asked });
  assert.equal(moved[0][0], 'old');
  const held = await saveLaterClassStepsOrAsk({ steps: moved, write: async () => { throw refused; }, ask: async () => true, readStored: async () => ['old', ...asked] });
  assert.deepEqual(held.notSavedClassIds, []);
  assert.deepEqual(held.stillOnClassIds, ['old']);
  assert.equal(held.error.message, CLASSES_CHANGED_MEANWHILE);
  const heldWords = classesNotSavedMessage({ ...held, classes });
  noAddAgain(heldWords);
  assert.equal(heldWords, `These classes have it now: Class old, ${asked.map((id) => `Class ${id}`).join(', ')}. Class old is still on it. Open Dates & Classes and take it off again.\n(${CLASSES_CHANGED_MEANWHILE})`);
  // A colleague's class is on the lesson as well as every class asked: theirs is not one to take off, and nothing is missing.
  const steps = classSaveSteps({ storedClassIds: [], nextClassIds: asked });
  const theirs = await saveLaterClassStepsOrAsk({ steps, write: async () => { throw refused; }, ask: async () => true, readStored: async () => [...asked, 'theirs'] });
  assert.deepEqual(theirs.notSavedClassIds, []);
  assert.deepEqual(theirs.stillOnClassIds, []);
  assert.equal(theirs.error.message, CLASSES_CHANGED_MEANWHILE);
  const theirWords = classesNotSavedMessage({ ...theirs, classes });
  noAddAgain(theirWords);
  assert.equal(theirWords, `These classes have it now: ${[...asked, 'theirs'].map((id) => `Class ${id}`).join(', ')}.\n(${CLASSES_CHANGED_MEANWHILE})`);
  // A class really missing is still said, with the warning about a second lesson, as before.
  const missing = await saveLaterClassStepsOrAsk({ steps, write: async () => { throw refused; }, ask: async () => true, readStored: async () => asked.slice(0, 7) });
  assert.deepEqual(missing.notSavedClassIds, ['c8']);
  assert.match(classesNotSavedMessage({ ...missing, classes }), /These do NOT have it: Class c8\. Open Dates & Classes on this assignment and add that class again\. MathMaster will make a separate copy of this lesson for it\./);
});
