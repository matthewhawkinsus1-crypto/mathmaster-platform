// Grade Export builds its list a lesson at a time, between the teacher's
// clicks (gradeTransferUnitsJob.js), instead of in one piece that held the
// screen for over half a second on the teacher's Chromebook (owner,
// 2026-12-02). The list has to be the one projectGradeTransferUnits gives:
// every export, and everything sent to TEAMS, is made from it.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createGradeTransferProjection, projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { createGradeTransferUnitsJob, sameTransferValue } from '../../src/platform/gradeTransfer/gradeTransferUnitsJob.js';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';
import { assertSameRecords, gradeExportSchool, projectionOptions, SCHOOL_NOW } from './helpers/gradeExportSchool.mjs';

const DAY = 24 * 60 * 60 * 1000;

test('a list built a lesson at a time is the list built at once, in the same order', () => {
  for (const school of [gradeExportSchool(), gradeExportSchool({ scale: true })]) {
    const options = projectionOptions(school);
    const whole = projectGradeTransferUnits(options);
    const job = createGradeTransferUnitsJob({ options });
    assert.equal(job.total, whole.units.length);
    assert.equal(job.done(), whole.units.length === 0);
    assert.throws(() => job.result(), /still being built/, 'a list that is not finished is never handed out');
    let steps = 0;
    while (!job.done()) { job.step(); steps += 1; }
    assert.equal(steps, whole.units.length, 'one lesson of one class at each step');
    assert.equal(job.step(), false, 'nothing is built twice');
    const built = job.result();
    assertSameRecords(built.units, whole.units, 'built a lesson at a time');
    assert.deepEqual(built.authorizedClassIds, whole.authorizedClassIds);
    assert.equal(built.projectedAt, school.now, 'every unit was judged at the one moment asked for');
  }
});

test('finish() builds whatever is left at once: an export never starts from a half-built list', () => {
  const school = gradeExportSchool();
  const options = projectionOptions(school);
  const job = createGradeTransferUnitsJob({ options });
  job.step();
  job.step();
  assert.equal(job.built(), 2);
  job.finish();
  assert.equal(job.done(), true);
  assertSameRecords(job.result().units, projectGradeTransferUnits(options).units, 'finished at once');
});

test('the pass judges every lesson at the moment it began, however long the building takes', () => {
  const school = gradeExportSchool();
  // A lesson exported whole (no Warm-Up/Classwork/Practice/DOL parts) beside the sectioned ones: both are judged the same way.
  const whole = { ...school.assignments.find((assignment) => assignment.id === 'a-today'), id: 'a-whole', sections: [] };
  // No `now` given: the pass takes the clock once, when it is made.
  const { now: _fixed, ...options } = projectionOptions({ ...school, assignments: [...school.assignments, whole] });
  const realNow = Date.now;
  try {
    Date.now = () => SCHOOL_NOW;
    const job = createGradeTransferUnitsJob({ options });
    job.step();
    // The clock moves past every deadline while the list is half built.
    Date.now = () => SCHOOL_NOW + 90 * DAY;
    job.finish();
    assert.equal(job.result().projectedAt, SCHOOL_NOW);
    assertSameRecords(job.result().units, projectGradeTransferUnits({ ...options, now: SCHOOL_NOW }).units, 'judged at the moment the pass began');
    const wholeUnits = job.result().units.filter((unit) => unit.assignmentId === 'a-whole');
    assert.ok(wholeUnits.length > 0 && wholeUnits.every((unit) => !unit.sectionUnits), 'a whole-assignment lesson was among them');
    assert.notEqual(projectGradeTransferUnits({ ...options, now: SCHOOL_NOW + 90 * DAY }).units.find((unit) => unit.assignmentId === 'a-whole').state, wholeUnits[0].state, 'and the clock would have changed it');
  } finally {
    Date.now = realNow;
  }
});

test('lessons can be built in any order and at any time: each is the unit the whole pass gives', () => {
  const school = gradeExportSchool();
  const options = projectionOptions(school);
  const whole = projectGradeTransferUnits(options).units;
  const pass = createGradeTransferProjection(options);
  assert.equal(pass.pairs.length, whole.length);
  // Backwards, so every memo is filled by a later lesson first.
  const backwards = pass.pairs.map((pair, index) => [index, pair]).reverse().map(([index, pair]) => [index, pass.projectPair(pair)]);
  backwards.forEach(([index, unit]) => assertSameRecords([unit], [whole[index]], `lesson ${index}`));
});

test('a unit that comes out the same keeps the object it had; one that changed is new', () => {
  const school = gradeExportSchool();
  const options = projectionOptions(school);
  const first = createGradeTransferUnitsJob({ options });
  first.finish();
  const before = first.result().units;

  // One student's grade on one lesson changes (a new record, as Firestore delivers it).
  const changedId = school.students.find((student) => student.classId === 'c-alg2-p3' && student.gradesByAssignment?.['a-lastweek']).id;
  const students = school.students.map((student) => (student.id === changedId
    ? { ...student, gradesByAssignment: { ...student.gradesByAssignment, 'a-lastweek': { 0: { status: 'expired', partialCredit: 0, totalAttempts: 3 } } } }
    : { ...student }));
  const next = createGradeTransferUnitsJob({ options: { ...options, students }, previousUnits: before });
  next.finish();
  const after = next.result().units;

  assertSameRecords(after, projectGradeTransferUnits({ ...options, students }).units, 'the list is still exactly the projection');
  const changed = after.filter((unit, index) => unit !== before[index]);
  assert.ok(changed.length >= 1, 'the lesson whose grade moved is a new unit');
  assert.ok(changed.every((unit) => unit.classId === 'c-alg2-p3' && unit.assignmentId === 'a-lastweek'), 'and only that lesson');
  assert.ok(after.length - changed.length >= 5, 'every other line keeps its object, so it is not drawn again');
});

test('"the same" means exactly equal, all the way down', () => {
  const unit = { key: 'c__a', rows: [{ studentId: '1', grade: 90 }], withheld: [], ordinaryDeadline: 5, sectionUnits: [{ key: 'c__a__warmup', rows: [] }] };
  assert.equal(sameTransferValue(unit, structuredClone(unit)), true);
  assert.equal(sameTransferValue(unit, { ...unit, rows: [{ studentId: '1', grade: 91 }] }), false, 'a grade');
  assert.equal(sameTransferValue(unit, { ...unit, rows: [...unit.rows, { studentId: '2', grade: 90 }] }), false, 'a row more');
  assert.equal(sameTransferValue(unit, { ...unit, extra: undefined }), false, 'a field more');
  assert.equal(sameTransferValue({ a: null }, { a: undefined }), false);
  assert.equal(sameTransferValue({ a: 0 }, { a: '0' }), false);
  assert.equal(sameTransferValue({ a: NaN }, { a: NaN }), true);
  assert.equal(sameTransferValue([1, 2], { 0: 1, 1: 2 }), false);
  // Anything that is not plain data is the same only as the same object.
  assert.equal(sameTransferValue({ at: new Date(5) }, { at: new Date(5) }), false);
  const at = new Date(5);
  assert.equal(sameTransferValue({ at }, { at }), true);
});

// ------------------------------------------------------------------ the screen

const center = () => executableSource(componentSource('src/components/teacher/GradeTransferCenter.jsx'));
const hook = () => executableSource(componentSource('src/components/teacher/useGradeTransferUnits.js'));

test('Grade Export builds its list in the background from the same records as before, once the history is in', () => {
  const source = center();
  const input = region(source, 'const projectionInput = useMemo(', 'const { units,', 'the list\'s records');
  for (const record of ['classes', 'assignments', 'students: projectedStudents', 'teacherEmail', 'isRootAdmin', 'snapshots', 'practicePasses', 'resolveStudentFinalDeadline']) {
    assert.ok(input.includes(record), `the list is built from ${record}`);
  }
  assert.match(input, /historyReady \? \{/, 'no line is drawn before its export history is known');
  assert.match(source, /const historyReady = stateLoaded \|\| historyFailed;/, 'a history that could not load still shows the list (nothing exports)');
  assert.match(source, /const \{ units, projectedAt, built: listBuilt, firstClasses, ensureCurrent: currentList \} = useGradeTransferUnits\(projectionInput\);/);
});

test('the first time, each class is listed as soon as it is built; nothing is exported or sent from that list', () => {
  const source = center();
  assert.match(source, /const listed = listBuilt \? units : firstClasses;/, 'the classes built so far, until there is a finished list');
  // The lines, the counts and the selection read `listed`.
  assert.match(source, /const summaries = useMemo\(\(\) => new Map\(listed\.map\(/);
  assert.match(source, /\(\) => listed\.filter\(\(unit\) => inScope\(unit, \{ ignoreStatus: true \}\)\)/);
  // The notice says more is coming until the whole list is there.
  assert.match(source, /!listBuilt \? 'Loading your classes\\u2019 grades…'/);
  // A file is made from the finished list, and what is shown of the TEAMS sync is built from it too.
  const review = region(source, 'const openReview = (requested, title) => {', '\n  };', 'openReview');
  assert.doesNotMatch(review, /\blisted\b|firstClasses/);
  const shown = region(source, 'const shownTargetsFor = useCallback((classId) => {', '}, [shownTargets]);', 'shownTargetsFor');
  assert.match(shown, /const built = listBuilt \? buildTeamsSyncTargets\(\{[\s\S]*currentUnits: units,\s*\}\) : buildSyncTargets\(classId\);/, 'no finished list yet: the class is projected whole, on its own');
  assert.doesNotMatch(shown, /\blisted\b|firstClasses/);

  const hookSource = hook();
  const work = region(hookSource, 'const work = (deadline) => {', 'cancelIdle.current = whenIdle(work);\n  }, [publish]);', 'one slice of work');
  assert.match(work, /if \(shown\.current\.options === null\) \{\s*const ready = current\.job\.wholeClasses\(\);/, 'only while there is no finished list to show');
  assert.match(hookSource, /firstClasses: built \? EMPTY\.units : firstClasses,/, 'and never once there is one');
});

test('the classes finished so far are the head of the finished list, whole classes only', () => {
  const school = gradeExportSchool({ scale: true });
  const options = projectionOptions(school);
  const whole = projectGradeTransferUnits(options).units;
  const job = createGradeTransferUnitsJob({ options });
  assert.deepEqual(job.wholeClasses(), [], 'nothing before the first class is whole');
  const sizes = new Set();
  let last = 0;
  while (!job.done()) {
    job.step();
    const ready = job.wholeClasses();
    assert.ok(ready.length >= last, 'a class shown is never taken back');
    last = ready.length;
    sizes.add(ready.length);
    assert.ok(ready.every((unit, index) => unit && unit.key === whole[index].key), 'the same lessons, in the list\'s order');
    if (ready.length < whole.length) {
      assert.notEqual(whole[ready.length].classId, ready.length ? ready[ready.length - 1].classId : null, 'a class part-built is not shown');
    }
  }
  assert.equal(sizes.size, school.classes.length + 1, `one more class at a time (${[...sizes].join(', ')})`);
  assertSameRecords(job.wholeClasses(), whole, 'every class, when the pass is done');
  // Built out of the list's order, there is no head to show until the end.
  const reordered = createGradeTransferUnitsJob({ options, firstClassIds: [whole[whole.length - 1].classId] });
  reordered.step();
  while (reordered.built() < 40) reordered.step();
  assert.deepEqual(reordered.wholeClasses(), []);
  reordered.finish();
  assertSameRecords(reordered.wholeClasses(), whole, 'out of order, then whole');
});

// The roster under Grade Export (app/teacher/useTeacherRosterData.js): each
// student's saved-work detail arrives on its own listener. Publishing the whole
// roster after each one was 165 rosters when the screen opened, and Grade
// Export began its list again for each.
test('students\' details that arrive together are published as one roster', () => {
  const source = executableSource(componentSource('src/app/teacher/useTeacherRosterData.js'));
  const detail = region(source, 'stopDetailRoster = subscribeResponseDetailRoster(db, ids, (loaded) => {', '}, (error) => {', 'a detail arriving');
  assert.match(detail, /detailByStudent = loaded;\s*if \(detailTimer === null\) detailTimer = setTimeout\(publish, 0\);/);
  assert.doesNotMatch(detail, /publish\(\)/, 'never the whole roster for one student\'s detail');
  const publish = region(source, 'const publish = () => {', '};', 'publish');
  assert.match(publish, /if \(detailTimer !== null\) \{ clearTimeout\(detailTimer\); detailTimer = null; \}/, 'a roster published now is not published again a moment later');
  const stop = region(source, 'return () => {\n      stopGrades();', '};', 'leaving');
  assert.match(stop, /if \(detailTimer !== null\) clearTimeout\(detailTimer\);/, 'nothing is published after the teacher has left');
});

test('every file is made from the list as the records are now, never the one on screen', () => {
  const source = center();
  const review = region(source, 'const openReview = (requested, title) => {', '\n  };', 'openReview');
  assert.ok(review.indexOf('currentList()') >= 0 && review.indexOf('currentList()') < review.indexOf('buildExportPlan('), 'the list is finished before the plan is made');
  assert.match(review, /requested\.map\(\(entry\) => \(\{ \.\.\.entry, unit: current\.get\(entry\.unit\.key\) \}\)\)\.filter\(\(entry\) => entry\.unit\)/, 'each line asked for is taken from the finished list');
  // The only way to a download is through the reviewed plan.
  assert.match(region(source, 'const runExport = async () => {', '\n  };', 'runExport'), /plan\.packageUnits/);
  // "Send now" and the extension project at the click, on their own.
  const build = region(source, 'const buildSyncTargets = useCallback((classId) => buildTeamsSyncTargets({', '}), [', 'buildSyncTargets');
  assert.doesNotMatch(build, /currentUnits|projectedAt/, 'what is sent is never built from the list on screen');
});

test('the background pass yields to the browser, finishes before the next starts, and can be finished at once', () => {
  const source = hook();
  const work = region(source, 'const work = (deadline) => {', 'cancelIdle.current = whenIdle(work);\n  }, [publish]);', 'one slice of work');
  // A slice is a few lessons: as long as the browser says it is idle, and never long enough to be felt.
  assert.match(work, /const idle = deadline && typeof deadline\.timeRemaining === 'function' && !deadline\.didTimeout \? deadline\.timeRemaining\(\) - 2 : 0;/);
  assert.match(work, /const budget = Math\.max\(SLICE_MS, Math\.min\(LONG_SLICE_MS, idle\)\);/);
  assert.match(work, /current\.job\.step\(\);\s*if \(performance\.now\(\) - started >= budget\) break;/);
  assert.ok(Number(/const SLICE_MS = (\d+);/.exec(source)[1]) <= 16, 'with no word from the browser, a slice fits inside one frame');
  assert.ok(Number(/const LONG_SLICE_MS = (\d+);/.exec(source)[1]) < 50, 'and an idle one stays under what the browser counts as a long task');
  assert.match(work, /if \(!current\.job\.done\(\)\) \{[\s\S]*?cancelIdle\.current = whenIdle\(work\);\s*return;\s*\}/, 'the rest waits for the browser');
  assert.match(work, /publish\(current\.job, current\.options\);[\s\S]*if \(wanted\.current && wanted\.current !== current\.options\)/, 'records that changed meanwhile start the next pass after this one is shown');
  const start = region(source, 'useEffect(() => {\n    if (!options) return;', '}, [options, minute, pump]);', 'starting a pass');
  assert.match(start, /if \(running\.current\) \{ setPending\(true\); return; \}/, 'a pass under way is never thrown away, so the list cannot be held back for ever');
  const ensure = region(source, 'const ensureCurrent = useCallback(() => {', '}, [publish]);', 'ensureCurrent');
  assert.match(ensure, /running\.current\.job\.finish\(\);/);
  assert.match(ensure, /const job = createGradeTransferUnitsJob\(\{ options: now, previousUnits: shown\.current\.list\.units \}\);\s*job\.finish\(\);/, 'older records on screen: the list is built for the records as they are now');
});
