#!/usr/bin/env node
import './lib/operatorLoadGuard.mjs';
/*
 * THREE ROWS THAT MATTER TODAY, INSIDE ONE DISTRICT (the lead, 2026-12-11; a measurement only).
 *
 * The callable isolation baseline measures district B against district A. Three of its rows do not need a second
 * district: they let any teacher act beyond their own students. Here two teachers of the SAME district (district A's
 * teacher of record, and a second district A teacher who teaches none of A's classes) and A's student call them, in
 * the emulators, on the baseline's own world (tests/integration/callableIsolation/callableIsolationWorld.mjs), and
 * what each can do and see is printed:
 *
 *   listClasses                    does any teacher see every class, and what of it?
 *   createSecureExamSession        can a teacher who does not teach the student set them a practice test, and what
 *                                  do the student, their teacher and the setter then see and do?
 *   withdrawQuestionFromPathBank   can any teacher deactivate a platform bank question, and for whom?
 *   the shared bank, whole         what else can any teacher do to the platform's question bank: add, edit,
 *                                  reactivate, refresh, rebuild (every callable that writes or reads it whole)?
 *
 *   npx firebase emulators:exec --only firestore,auth --project demo-callable-isolation \
 *     --config tests/integration/callableIsolation/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs scripts/measure-same-district-rows.mjs"
 *
 * Emulators only (the harness refuses anything else); synthetic people; every outside call refused. Prints JSON.
 */
await import('../tests/integration/callableIsolation/networkGuard.mjs');
const { harness } = await import('../tests/integration/callableIsolation/callableIsolationRunner.mjs');
const { A, B } = await import('../tests/integration/callableIsolation/callableIsolationWorld.mjs');

const { host } = harness;
// A refusal of the root administrator's tools names the administrator's address: never printed (the report is pasted
// into documents).
const { ROOT_ADMIN_EMAIL } = (await import('node:module')).createRequire(import.meta.url)('../functions/shared/rolePolicyIdentity.cjs');
const redact = (text) => (typeof text === 'string' ? text.split(ROOT_ADMIN_EMAIL).join('<the root administrator>') : text);
const codeOf = (error) => String(error?.code || 'unknown').replace(/^functions\//, '');
const attempt = async (person, name, data) => {
  try { return { outcome: 'accepted', answer: await person.call(name, data) }; } catch (error) { return { outcome: `refused: ${codeOf(error)}`, message: redact(error?.message) }; }
};
const changed = (before, after) => {
  const { added, removed, changed: altered } = host.changesBetween(before, after);
  return { added, changed: altered, removed };
};

const teacherOfRecord = await host.signedIn({ label: 'district-a-teacher', email: A.teacherEmail, claims: { role: 'teacher' } });
const otherTeacher = await host.signedIn({ label: 'district-a-second-teacher', email: A.secondTeacherEmail, claims: { role: 'teacher' } });
const student = await host.signedIn({ label: 'district-a-student', email: 'student.alpha@district-a.test', claims: { role: 'student', studentId: A.student } });
const fresh = () => harness.seedWorld({ teacherUid: teacherOfRecord.uid });
const report = {
  people: {
    teacherOfRecord: `${A.teacherEmail}: teacher of record of ${A.class} and ${A.noticeClass}, ${A.student}'s teacher`,
    otherTeacher: `${A.secondTeacherEmail}: a teacher of the same district who teaches none of these classes`,
    student: `${A.student}, in ${A.class}`,
  },
};

try {
  // 1. listClasses
  await fresh();
  const listed = await attempt(otherTeacher, 'listClasses', {});
  const classes = listed.answer?.classes ?? listed.answer ?? [];
  report.listClasses = {
    outcome: listed.outcome,
    classesReturned: Array.isArray(classes) ? classes.map((entry) => entry.classId ?? entry.id) : classes,
    fieldsOfAClass: Array.isArray(classes) ? [...new Set(classes.flatMap((entry) => Object.keys(entry)))].sort() : [],
    anotherTeachersClass: Array.isArray(classes) ? classes.find((entry) => (entry.classId ?? entry.id) === A.class) ?? null : null,
    answerMentionsAJoinCode: JSON.stringify(listed.answer ?? null).includes(A.joinCode),
    answerMentionsTheStudent: ['Aurelia', A.student, '1234567'].filter((word) => JSON.stringify(listed.answer ?? null).includes(word)),
    sameAsTheTeacherOfRecordSees: JSON.stringify(listed.answer) === JSON.stringify((await attempt(teacherOfRecord, 'listClasses', {})).answer),
    alsoReturnsAnotherDistrictsClass: Array.isArray(classes) && classes.some((entry) => (entry.classId ?? entry.id) === B.class),
  };

  // 2. createSecureExamSession
  await fresh();
  let before = await host.projectSnapshot();
  const created = await attempt(otherTeacher, 'createSecureExamSession', { studentId: A.student, examType: 'tsia2', questionCount: 1 });
  const examSessionId = created.answer?.session?.examSessionId ?? created.answer?.examSessionId;
  const afterCreate = await host.projectSnapshot();
  const studentList = await attempt(student, 'listStudentSecureExamSessions', {});
  const ownList = await attempt(teacherOfRecord, 'listProctorExamSessions', {});
  const setterList = await attempt(otherTeacher, 'listProctorExamSessions', {});
  const has = (result) => JSON.stringify(result.answer ?? null).includes(examSessionId ?? '\u0000');
  const start = await attempt(student, 'startSecureExamSession', { examSessionId });
  const issued = await attempt(student, 'issueSecureExamQuestion', { examSessionId, position: 0 });
  const submitted = await attempt(student, 'submitSecureExamResponse', {
    examSessionId, questionInstanceId: issued.answer?.questionInstance?.questionInstanceId, submissionId: 'same-district-0001', responsePayload: { responses: { answer: '0' } },
  });
  const afterAll = await host.projectSnapshot();
  const studentEntry = (studentList.answer?.sessions ?? []).find((entry) => JSON.stringify(entry).includes(examSessionId)) ?? null;
  // Proctoring, while the test is under way (a fresh world each: the setter's, then the student's teacher's).
  const proctorWhileInProgress = async (proctor) => {
    await fresh();
    const made = await attempt(otherTeacher, 'createSecureExamSession', { studentId: A.student, examType: 'tsia2', questionCount: 1 });
    const id = made.answer?.session?.examSessionId ?? made.answer?.examSessionId;
    await attempt(student, 'startSecureExamSession', { examSessionId: id });
    const locked = await attempt(proctor, 'proctorExamAction', { examSessionId: id, action: 'lock' });
    return locked.outcome + (locked.message ? ` (${locked.message})` : '');
  };
  const setterProctors = { outcome: await proctorWhileInProgress(otherTeacher) };
  const ownProctors = { outcome: await proctorWhileInProgress(teacherOfRecord) };
  report.createSecureExamSession = {
    outcome: created.outcome,
    message: created.message,
    writtenByTheCreate: changed(before, afterCreate),
    theStudentSeesItInTheirList: has(studentList),
    whatTheStudentsListShowsOfIt: studentEntry,
    theStudentsTeacherSeesItInProctoring: has(ownList),
    theSetterSeesItInProctoring: has(setterList),
    theStudentCanStartIt: start.outcome,
    theStudentCanAnswerIt: submitted.outcome,
    theSetterCanProctorIt: setterProctors.outcome,
    theStudentsTeacherCanProctorIt: ownProctors.outcome,
    theStudentsRosterRowChanged: changed(before, afterAll).changed.filter((p) => p.startsWith(`grades/${A.student}`)),
    everythingWrittenByTheWholeRun: changed(before, afterAll),
  };

  // 3. withdrawQuestionFromPathBank
  await fresh();
  before = await host.projectSnapshot();
  const bankId = 'mm_A_2A_v2_bounded-range';
  const startBefore = await attempt(student, 'startMyMathPathSession', { targetAlignmentKey: 'A.2A', requiredQuestions: 2 });
  await fresh();
  before = await host.projectSnapshot();
  const withdrawn = await attempt(otherTeacher, 'withdrawQuestionFromPathBank', { bankId });
  const afterWithdraw = await host.projectSnapshot();
  const startAfter = await attempt(student, 'startMyMathPathSession', { targetAlignmentKey: 'A.2A', requiredQuestions: 2 });
  report.withdrawQuestionFromPathBank = {
    outcome: withdrawn.outcome,
    message: withdrawn.message,
    written: changed(before, afterWithdraw),
    theBankQuestionAfterwards: (() => { const data = afterWithdraw.get(`pathQuestionBank/${bankId}`)?.data ?? {}; return { active: data.active, withdrawnAt: Boolean(data.withdrawnAt) }; })(),
    aStudentStartsThatSkillBefore: startBefore.outcome,
    aStudentStartsThatSkillAfter: startAfter.outcome,
    aStudentStartsThatSkillAfterMessage: startAfter.message ?? null,
  };

  // 4. Everything else that writes the shared bank, or reads it whole, called by a teacher who teaches nothing.
  const bankTouching = {
    promoteQuestionToPathBank: { assignmentId: A.assignment, questionId: 'w1' },
    seedPathQuestionBank: { items: [{ id: 'same-district-teacher-item', alignmentKeys: ['texas:A.2A'], active: true }] },
    initializeStarterPathQuestionBank: {},
    refreshBuiltInCoursePathBank: {},
    refreshReleasedAsvabPathBank: {},
    refreshReleasedCcmrPathBanks: {},
    rebuildPathCoverage: { courses: ['algebra1'] },
    diagnosePathSkill: { targetAlignmentKey: 'A.2A' },
    getPathRuntimeStatus: {},
  };
  report.theSharedBankByAnyTeacher = {};
  for (const [name, data] of Object.entries(bankTouching)) {
    await fresh();
    const bankBefore = await host.projectSnapshot();
    const result = await attempt(otherTeacher, name, data);
    const written = changed(bankBefore, await host.projectSnapshot());
    report.theSharedBankByAnyTeacher[name] = {
      outcome: result.outcome,
      message: result.message ?? null,
      wroteTheBankOrItsCoverage: [...written.added, ...written.changed, ...written.removed].filter((p) => /^(pathQuestionBank|pathCoverage|pathContentReleases)\//.test(p)).length,
    };
  }
} finally {
  await host.shutdown();
}
console.log(JSON.stringify(report, null, 2));
