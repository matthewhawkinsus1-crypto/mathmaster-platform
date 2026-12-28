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
//   - the three saves use it, and the Dates & Classes save says so when it is refused.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  MOST_CLASSES_ADDED_IN_ONE_SAVE, MOST_CLASSES_IN_ONE_SAVE, classSaveSteps, classesNotSavedMessage, periodsOfClassIds, saveLaterClassSteps,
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
  assert.match(source, /const classSteps = classSaveSteps\(\{ storedClassIds: \[\], nextClassIds: destination\.classIds \|\| \[\] \}\);/);
  assert.match(source, /assignedClassIds: classSteps\[0\],\n\s+sections:/, 'the create commit names the first step');
  assert.match(source, /assignedClassPeriods: classSteps\.length > 1 \? periodsOfClassIds\(classSteps\[0\], classes\) : destination\.periods,/, 'and within the limit, the periods it always named');
  assert.match(source, /classSaveSteps\(\{ storedClassIds: existing\.assignedClassIds, nextClassIds: assignedClassIds \}\)/);
  assert.match(source, /classSaveSteps\(\{ storedClassIds: assignment\.assignedClassIds, nextClassIds: editedClassIds \}\)/);
  assert.equal(source.match(/\.\.\.\(classSteps\.length > 1 && \{ assignedClassIds: classSteps\[0\], assignedClassPeriods: periodsOfClassIds\(classSteps\[0\], classes\) \}\),/g).length, 2, 'an edit within the limit writes the patch it always wrote');
  assert.equal(source.match(/await saveLaterClassSteps\(\{/g).length, 3);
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
