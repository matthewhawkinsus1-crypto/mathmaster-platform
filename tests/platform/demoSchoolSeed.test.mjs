// THE DEMO SCHOOL'S CLASS WORK IS WORK THE PRODUCT WOULD HAVE RECORDED
// (docs/plans/2026-12-12-demo-school.md; tests/browser/teacherWorkflow/demoSchoolSeed.js).
//
// The demo school (`&demo=1`) is built here in node as the page builds it:
// fixture.js's school, then demoSchoolSeed.js with the six lessons compiled
// by the chain a teacher's publish runs (the three real lesson files read here,
// as demoSchoolPage.js reads them with `?raw`). Checked:
//   - every demo question carries a primary TEKS the registry knows and a DOK
//     level, so the question editor shows its TEKS and no "Metadata incomplete";
//   - the Algebra I class is twelve students, and its work on the balance
//     lesson is what the board and the server record: the featured student's
//     slip is a rejected step that earns nothing, followed by credited steps
//     and a correct submission; a classmate who stopped after one step holds
//     the step's partial credit; the student who films shot 1 has no work;
//   - the board's saved history is the board's own words, and reads back
//     through the board's own draft reader;
//   - a plan the board would not have accepted stops the seed;
//   - the Algebra II class's work on its two real lessons went through the
//     server's own ingestion, Recovery and Grade Export (demoSchoolAlgebraTwo.js).
// The rendered screens are driven by demoSchoolJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.window = { location: { search: '?reset=1&fullClass=1&demo=1&questions=systems' } };
const { DEMO_ASSIGNMENTS, DEMO_FORBIDDEN_WORDS, DEMO_SCHOOL, DEMO_TEACHER } = await import('../browser/teacherWorkflow/demoSchool.js');
const { buildTeacherWorkflowFixture } = await import('../browser/teacherWorkflow/fixture.js');
const { FEATURED_EQUATION, TWO_STEP_LESSON, TWO_STEP_PRACTICE, compileLesson } = await import('../browser/teacherWorkflow/demoSchoolLessons.js');
const { lessonSectionsFor: staarLessonSections } = await import('../browser/teacherWorkflow/staarLesson.js');
const { CLASS_WORK, addDemoSchoolScenario, demoShotStudents, playOnBoard } = await import('../browser/teacherWorkflow/demoSchoolSeed.js');
const { projectGradeTransferUnits } = await import('../../src/platform/gradeTransfer/gradeTransferProjection.js');
const { getQuestionMetadataIssues, normalizeQuestionInstructionalMetadata } = await import('../../functions/shared/questionMetadata.mjs');
const { getSupportPolicy } = await import('../../functions/shared/algebra/algebraSupportLevels.mjs');
const { rehydrateAlgebraDraft } = await import('../../src/algebraDraftState.js');
const { workspaceDraftDocumentId } = await import('../../functions/shared/workspaceDraftSchema.mjs');
const { responseInspectionEvidenceDocumentId } = await import('../../functions/shared/responseInspector.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const THREE_BY_3 = fs.readFileSync(path.resolve(here, '../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json'), 'utf8');
const SOLVING = fs.readFileSync(path.resolve(here, '../../teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json'), 'utf8');
const REMAINDER = fs.readFileSync(path.resolve(here, '../../teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json'), 'utf8');

const NOW = Date.parse('2026-12-02T17:00:00Z');
const Timestamp = { fromMillis: (ms) => ({ toMillis: () => ms }) };
const sections = () => ({
  balance: compileLesson(TWO_STEP_LESSON),
  staar: staarLessonSections(),
  practice: compileLesson(TWO_STEP_PRACTICE),
  threeBy3: compileLesson(THREE_BY_3),
  solving: compileLesson(SOLVING),
  remainder: compileLesson(REMAINDER),
});
const school = () => {
  const fixture = buildTeacherWorkflowFixture({ now: NOW, Timestamp, params: new URLSearchParams(window.location.search) });
  return addDemoSchoolScenario({ fixture, now: NOW, sections: sections() });
};
const questionsOf = (assignment) => assignment.sections.flatMap((section) => section.questions);
const tracker = (fixture, studentId) => fixture[`grades/${studentId}`].gradesByAssignment[DEMO_ASSIGNMENTS.balance] || {};

test('every lesson in the Library is one of the demo\'s own, and no record speaks of a lesson that is not there', () => {
  const fixture = school();
  const lessons = Object.keys(fixture).filter((key) => /^assignments\/[^/]+$/.test(key)).map((key) => key.split('/')[1]);
  assert.deepEqual(lessons.sort(), Object.values(DEMO_ASSIGNMENTS).sort());
  // Different titles, different questions.
  const contents = lessons.map((id) => JSON.stringify(questionsOf(fixture[`assignments/${id}`]).map((question) => question.prompt || question.question)));
  assert.equal(new Set(contents).size, lessons.length);
  const all = JSON.stringify(fixture);
  assert.deepEqual([...new Set(all.match(/"a-[a-z0-9-]+"/g) || [])], []);
  // The live room has the Algebra II class at work on the lesson it is taught today.
  const live = Object.entries(fixture).filter(([key]) => key.startsWith('presence/')).map(([, entry]) => entry);
  assert.ok(live.length >= 20);
  const lesson = fixture[`assignments/${DEMO_ASSIGNMENTS.threeBy3}`];
  live.forEach((entry) => {
    assert.equal(entry.assignmentId, DEMO_ASSIGNMENTS.threeBy3);
    assert.equal(entry.assignmentTitle, lesson.title);
    assert.equal(entry.questionCount, questionsOf(lesson).length);
    assert.equal(entry.questionStates.length, entry.questionCount);
    const section = lesson.sections.findIndex((candidate) => candidate.role === entry.activityRole);
    const before = lesson.sections.slice(0, section).flatMap((candidate) => candidate.questions).length;
    assert.equal(entry.sectionQuestionCount, lesson.sections[section].questions.length);
    assert.equal(entry.questionIndex, before + entry.sectionQuestionIndex);
  });
});

test('every demo question has a primary TEKS the registry knows and a DOK level', () => {
  assert.equal(DEMO_SCHOOL, true);
  const fixture = school();
  Object.values(DEMO_ASSIGNMENTS).forEach((id) => {
    const assignment = fixture[`assignments/${id}`];
    const questions = questionsOf(assignment);
    assert.ok(questions.length >= 4, `${assignment.title}: ${questions.length} questions`);
    questions.forEach((question) => {
      assert.deepEqual(getQuestionMetadataIssues(question), [], `${assignment.title} · ${question.questionId}`);
      assert.ok(normalizeQuestionInstructionalMetadata(question).standards.primary.length, `${question.questionId} has a primary TEKS`);
    });
  });
  // The practice the teacher assigns on camera is A.5A throughout, and in the Library.
  const practice = fixture[`assignments/${DEMO_ASSIGNMENTS.practice}`];
  assert.deepEqual(practice.assignedClassIds, []);
  assert.deepEqual([...new Set(questionsOf(practice).map((question) => normalizeQuestionInstructionalMetadata(question).standards.primary[0].code))], ['A.5A']);
  // The STAAR review's Practice is in STAAR mode; the 3×3 lesson has a 3×3 elimination and three planes.
  assert.ok(fixture[`assignments/${DEMO_ASSIGNMENTS.staar}`].sections.some((section) => section.presentation === 'staar'));
  const threeBy3 = questionsOf(fixture[`assignments/${DEMO_ASSIGNMENTS.threeBy3}`]);
  assert.equal(threeBy3[3].mode, 'algebraic');
  assert.equal(threeBy3[3].variables.length, 3);
  assert.equal(threeBy3[2].mode, 'spatial');
  assert.deepEqual(threeBy3[2].equations, threeBy3[3].equations, 'the planes are the same system as the elimination');
});

test('the balance lesson is two-step equations at the support level that keeps a slip', () => {
  const questions = questionsOf(school()[`assignments/${DEMO_ASSIGNMENTS.balance}`]);
  assert.ok(questions.every((question) => question.type === 'stepAlgebra'));
  assert.ok(questions.every((question) => getSupportPolicy(Number(question.workspaceDifficulty)).recordsSlips === true));
  assert.equal(questions[1].equationLatex, FEATURED_EQUATION);
});

test('the class is twelve, and its work is what the board and the server record', () => {
  const fixture = school();
  const shot = demoShotStudents(fixture);
  const classmates = Object.entries(fixture).filter(([key, data]) => /^grades\/[^/]+$/.test(key) && data.classId === 'c-alg1-p1');
  assert.equal(classmates.length, CLASS_WORK.length);
  assert.equal(classmates.length, 12);

  // The featured student: a slip that earns nothing, then the two credited steps and a correct submission.
  const featured = tracker(fixture, shot.featured.id)[1];
  assert.deepEqual(featured.stepGrades.map((step) => [step.kind, step.accepted, step.earned, step.possible]), [
    ['rejected-operation', false, 0, 1],
    ['balanced-operation', true, 2, 2],
    ['balanced-operation', true, 2, 2],
  ]);
  assert.deepEqual(featured.stepGrades.map((step) => step.equationAfter), ['4 x+7 = 31', '4 x = 24', ' x = 6']);
  assert.equal(featured.status, 'correct');
  assert.equal(featured.partialCredit, 100);
  assert.equal(featured.attemptCount, 1, 'a slip never spends a try');
  // Its submission is kept for the Response Inspector as ingestion keeps it.
  const evidence = fixture[`grades/${shot.featured.id}/responseInspectionEvidence/${responseInspectionEvidenceDocumentId({ assignmentId: DEMO_ASSIGNMENTS.balance, questionIndex: 1 })}`];
  assert.equal(evidence.evidence.source, 'ordinarySubmission');
  assert.equal(evidence.totalAttempts, 1);

  // A classmate who stopped after the first step: the step's credit, no submission.
  const partial = tracker(fixture, shot.partial.id)[1];
  assert.equal(partial.status, 'attempted');
  assert.equal(partial.partialCredit, 33);
  assert.equal(partial.attemptCount, 0);
  assert.equal(fixture[`grades/${shot.partial.id}/responseInspectionEvidence/${responseInspectionEvidenceDocumentId({ assignmentId: DEMO_ASSIGNMENTS.balance, questionIndex: 1 })}`], undefined);

  // The student who films shot 1 has not started.
  assert.deepEqual(tracker(fixture, shot.fresh.id), {});
  assert.equal(fixture[`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId: shot.fresh.id, assignmentId: DEMO_ASSIGNMENTS.balance })}`], undefined);
});

test('the saved history is the board\'s own words, and reads back through the board\'s draft reader', () => {
  const fixture = school();
  const { featured } = demoShotStudents(fixture);
  const document = fixture[`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId: featured.id, assignmentId: DEMO_ASSIGNMENTS.balance })}`];
  const entry = document.entries.find((candidate) => candidate.questionIndex === 1);
  assert.equal(entry.key, `mathmaster:draft:v2::${featured.id}:${DEMO_ASSIGNMENTS.balance}:1:0:student:step-algebra`);
  const draft = JSON.parse(entry.valueJson);
  const read = rehydrateAlgebraDraft({ draft, initialEquation: draft.equation });
  assert.deepEqual(read.workSteps.map((step) => [step.description, `${step.before.left} = ${step.before.right}`, `${step.after.left} = ${step.after.right}`]), [
    ['Subtracted 7 from both sides', '4x + 7 = 31', '4 x = 24'],
    ['Divided both sides by 4', '4 x = 24', 'x = 6'],
  ]);
  assert.deepEqual({ left: read.equation.left, right: read.equation.right }, { left: 'x', right: '6' });
});

test('a plan the board would not have accepted stops the seed', () => {
  const question = questionsOf(school()[`assignments/${DEMO_ASSIGNMENTS.balance}`])[1];
  const play = (actions) => () => playOnBoard({ question, actions, startAt: NOW });
  assert.doesNotThrow(play([{ move: 'subtract', operand: '7', side: '24' }, { move: 'divide', operand: '4', side: '6' }, 'submit']));
  assert.throws(play([{ move: 'subtract', operand: '7', side: '25' }]), /is not the simplified side/);
  assert.throws(play([{ move: 'subtract', operand: '7', slip: '24', side: '24' }]), /is not a slip/);
  // A step the server does not credit stops it too: the same moves, on a
  // question the server's step verifier does not take (stepCreditContext).
  assert.throws(() => playOnBoard({ question: { ...question, type: 'graphing2' }, actions: [{ move: 'subtract', operand: '7', side: '24' }], startAt: NOW }), /would not credit/);
  // The board refuses this move itself (algebraAstEngine applyBalancedOperation).
  assert.throws(play([{ move: 'multiply', operand: '0', side: '0' }]), /zero is not allowed/);
});

test('the Algebra II gradebook holds finished, part-done, late and recovered work, all graded by the server, and its export', () => {
  const fixture = school();
  const { threeBy3, remainder } = DEMO_ASSIGNMENTS;
  const lesson = { ...fixture[`assignments/${remainder}`], id: remainder };
  const students = Object.entries(fixture).filter(([key, data]) => /^grades\/[^/]+$/.test(key) && data.classId === 'c-alg2-p3').map(([key, data]) => ({ ...data, id: key.split('/')[1] }));
  assert.equal(students.length, 30);
  const work = students.map((student) => Object.values(student.gradesByAssignment[remainder] || {}));
  work.flat().forEach((record) => {
    assert.equal(record.gradedBy, 'server');
    assert.equal(record.submissionOrigin, 'server-ingestion');
    assert.ok(['correct', 'expired'].includes(record.status));
  });
  assert.equal(work.filter((records) => records.length === 29).length, 23, 'finished');
  assert.equal(work.filter((records) => records.length > 0 && records.length < 29).length, 7, 'part done');
  assert.ok(work.flat().some((record) => record.status === 'correct' && record.attemptCount === 2), 'right on a second try');

  // Late: after the due date, before late work closed, and counted as late.
  const late = students.filter((student) => student.assignmentActivity[remainder]?.lateSeconds > 0);
  assert.equal(late.length, 3);
  const times = (student) => Object.values(student.gradesByAssignment[remainder]).map((record) => Date.parse(record.academicOccurredAt));
  late.forEach((student) => assert.ok(times(student).some((when) => when > Date.parse(lesson.dueAt))));
  students.filter((student) => student.gradesByAssignment[remainder]).forEach((student) => assert.ok(times(student).every((when) => when <= Date.parse(lesson.lateDueAt) && when > Date.parse(lesson.releaseAt))));

  // One Recovery, finished: Practice to mastery and a second exit ticket, the recorded grade the capped one.
  const recovered = students.filter((student) => student.sectionRecoveryByAssignment);
  assert.equal(recovered.length, 1);
  const recovery = recovered[0].sectionRecoveryByAssignment[remainder].dol;
  assert.equal(recovery.status, 'completed');
  assert.equal(recovery.masteryEvidence.met, true);
  const { units } = projectGradeTransferUnits({
    classes: Object.entries(fixture).filter(([key]) => key.startsWith('classes/')).map(([key, data]) => ({ ...data, classId: key.split('/')[1] })),
    assignments: [lesson], students, teacherEmail: DEMO_TEACHER.email, now: NOW,
    snapshots: Object.entries(fixture).filter(([key]) => key.startsWith('gradeTransferSnapshots/')).map(([, data]) => data),
  });
  // Its export: a file for each part of the lesson, uploaded, with nothing changed since.
  const unit = units.find((entry) => entry.assignmentId === remainder);
  const snapshots = Object.entries(fixture).filter(([key]) => key.startsWith('gradeTransferSnapshots/')).map(([, data]) => data);
  assert.deepEqual(snapshots.map((snapshot) => snapshot.sectionKey).sort(), ['classwork', 'dol', 'practice', 'warmup']);
  assert.ok(snapshots.every((snapshot) => snapshot.rows.length === 30 && snapshot.uploadConfirmedAt));
  assert.equal(snapshots.find((snapshot) => snapshot.sectionKey === 'dol').rows.find((row) => row.studentId === recovered[0].id).grade, 90);
  assert.ok(new Set(snapshots.find((snapshot) => snapshot.sectionKey === 'practice').rows.map((row) => row.grade)).size > 4, 'grades differ');
  assert.equal(unit.state, 'UPLOAD_CONFIRMED');
  assert.equal(unit.changedCount, 0);

  // One support record, on that lesson, by the student it is for.
  const support = Object.entries(fixture).filter(([key]) => key.includes('/supportEvidence/')).map(([, data]) => data);
  assert.deepEqual(support.map((entry) => [entry.studentId, entry.assignmentId, entry.supportId, entry.eventType]), [['910002', remainder, 'text-to-speech', 'used']]);

  // Today's lesson: the live room says what each student at work has really done; shot 4's student has not started.
  const names = { correct: 'c', expired: 'x', attempted: 'a' };
  students.forEach((student) => {
    const live = fixture[`presence/${student.id}`];
    const states = Object.entries(student.gradesByAssignment[threeBy3] || {}).map(([index, record]) => `${index}${names[record.status]}`);
    assert.deepEqual(states, live ? [...live.questionStates].flatMap((state, index) => (state === '.' ? [] : [`${index}${state}`])) : []);
  });
  assert.equal(fixture['grades/910002'].gradesByAssignment[threeBy3], undefined);
  assert.ok(Object.keys(fixture['grades/910001'].gradesByAssignment[threeBy3]).length > 0);
});

test('the class\'s work is accepted whatever day the school is opened', () => {
  const compiled = sections();
  for (let day = 1; day < 7; day += 1) {
    const now = NOW + day * 86_400_000;
    const fixture = buildTeacherWorkflowFixture({ now, Timestamp, params: new URLSearchParams(window.location.search) });
    assert.doesNotThrow(() => addDemoSchoolScenario({ fixture, now, sections: compiled }), new Date(now).toUTCString());
  }
});

test('nothing the demo assignments show says test, sample or the like', () => {
  const fixture = school();
  Object.values(DEMO_ASSIGNMENTS).forEach((id) => {
    const assignment = fixture[`assignments/${id}`];
    const shown = [assignment.title, ...questionsOf(assignment).flatMap((question) => [question.prompt, ...(question.hints || [])])].filter(Boolean);
    shown.forEach((text) => assert.doesNotMatch(String(text), DEMO_FORBIDDEN_WORDS, `${assignment.title}: ${text}`));
  });
});

test('the script page names the shots\' students and lesson as the school has them', () => {
  const page = fs.readFileSync(path.resolve(here, '../../docs/plans/2026-12-12-demo-school.md'), 'utf8');
  const shot = demoShotStudents(school());
  [shot.featured, shot.partial, shot.fresh].forEach((student) => {
    assert.ok(page.includes(`**${student.roster}**`), `the page names ${student.roster}`);
  });
  assert.ok(page.includes(`studentId=${shot.fresh.id}`), `Devon's tab is studentId=${shot.fresh.id}`);
  assert.ok(page.includes(shot.fresh.name) && page.includes(shot.featured.name.split(' ')[0]), 'the page names the students it opens');
  assert.ok(page.includes(`/assignments/${DEMO_ASSIGNMENTS.threeBy3}/classwork/2?`) && page.includes(`studentId=${shot.algebra2.id}`), 'shot 4 opens the 3×3 lesson as the Algebra II student');
  assert.ok(page.includes(shot.algebra2.name));
});

