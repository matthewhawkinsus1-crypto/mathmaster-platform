/*
 * THE DEMO SCHOOL'S ALGEBRA II CLASS HAS DONE ITS WORK (`&demo=1`).
 *
 * Two real lessons, Algebra II Period 3:
 *
 *   remainder  Remainder & Factor Theorems, last week's, closed now: most of
 *              the class finished, some stopped part way, three finished
 *              late, one earned a better exit ticket grade through Recovery.
 *              Its grades were exported the morning after
 *              late work closed (Grade Export has none to give before then).
 *   threeBy3   3×3 Systems, today: the students at work now have done what
 *              the live room says they have.
 *
 * NO GRADE HERE IS WRITTEN BY HAND. A student's work is what they answered,
 * and when. Each answer goes the way the student's page and the server send it:
 *
 *   - the question the student is dealt (their seat, the family engine, a
 *     delivery pin) and the page's own envelope (buildSubmissionEnvelope);
 *   - the server's decision to accept it (decideSubmissionIngestion) and its
 *     whole attempt (buildIngestedAttempt: it grades the raw answer, counts the
 *     try, writes the evidence and the Classwork grade), kept in the documents
 *     gradingFunctions.js ingestOneSubmission writes;
 *   - the Recovery through the server's own actions (runSectionRecoveryAction:
 *     Practice to mastery, Start, Submit);
 *   - the export through Grade Export's own projection and snapshot.
 *
 * An answer the server does not accept, or grades other than the plan says,
 * stops the seed: the demo can never show work a student could not have done.
 *
 * Node and browser. All invented. Nothing here reaches a Firebase project.
 */
import { buildSubmissionEnvelope, captureSectionAccessProof } from '../../../functions/shared/submissionEnvelope.mjs';
import { buildIngestedAttempt, decideSubmissionIngestion, dolSectionProjection } from '../../../functions/shared/submissionIngestion.mjs';
import { getQuestionCredit } from '../../../functions/shared/attemptPolicy.mjs';
import { buildToolResponse } from '../../../functions/shared/serverGrading/toolResponseContract.mjs';
import { deliveredQuestionForGrading } from '../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { isFamilyBackedQuestion } from '../../../functions/shared/questionFamilySlot.mjs';
import { reproduceFamilyQuestionFromPin, resolveFamilyQuestionInstance } from '../../../functions/shared/questionFamilyInstance.mjs';
import { planSeatAdditions, resolveGenerationAllocation, resolveLearnerSeat } from '../../../functions/shared/questionGenerationIdentity.mjs';
import { evaluateEquationSides } from '../../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';
import {
  integerFactorPairForMonicQuadratic, syntheticAsks, syntheticDivision, syntheticRemainderDivisor,
} from '../../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { RECOVERY_ACTION, RECOVERY_STATE, nextRecoveryPracticeItem } from '../../../functions/shared/sectionRecoveryService.mjs';
import { runSectionRecoveryAction } from '../../../functions/shared/sectionRecoveryActions.mjs';
import { buildStudentEvidenceEvent } from '../../../functions/shared/supportEvidenceModel.mjs';
import { zonedTimeOnDate } from '../../../functions/shared/instructionalCalendar.mjs';
import { SCHOOL_TIME_ZONE, assignmentFinalCloseAt } from '../../../functions/shared/sectionDeadline.mjs';
import { getSectionAccessState, recordAssignmentActivity } from '../../../src/assignmentLifecycle.js';
import { weightedQuestionTotals } from '../../../src/platform/grading/questionWeights.js';
import { projectGradeTransferUnits } from '../../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { createExportSnapshot, transferSnapshotId } from '../../../src/platform/gradeTransfer/gradeTransferModel.js';
import { recoveryContextFor } from './recoveryFixture.js';
import { DEMO_ALGEBRA2_CLASS, DEMO_ASSIGNMENTS, DEMO_TEACHER, schoolDayBefore } from './demoSchool.js';

const MINUTE = 60_000;
const DAY = 86_400_000;
const REMAINDER = DEMO_ASSIGNMENTS.remainder;
const THREE_BY_3 = DEMO_ASSIGNMENTS.threeBy3;

const fail = (message) => { throw new Error(`Demo school seed (Algebra II): ${message}`); };
const questionsOf = (assignment) => (assignment.sections || []).flatMap((section) => (section.questions || []).map((question) => ({ question, role: section.role })));
const at = (day, time) => zonedTimeOnDate(day, time, SCHOOL_TIME_ZONE);

// ------------------------------------------------------------------ the answers
// The right answer to a question as it was dealt, and a wrong one a student
// really gives: the sign of the zero (x − r read as −r), a pair with its signs
// changed, a list with a candidate left out.
const swapSigns = (text) => text.replace(/[+-]/g, (sign) => (sign === '+' ? '-' : '+'));
const slipOn = (field) => {
  const answer = String(field.answer);
  if (field.type === 'choice') return field.options.find((option) => option !== answer);
  if (/^\{.*,.*\}$/.test(answer)) return answer.includes('±') ? answer.replace(/,[^,]*\}$/, '}') : `{${answer.slice(1, -1).split(',').map((value) => String(-Number(value))).join(', ')}}`;
  if (/^-?\d+(\/\d+)?$/.test(answer)) return answer.startsWith('-') ? answer.slice(1) : answer === '0' ? '1' : `-${answer}`;
  return swapSigns(answer);
};
const polynomialText = (coefficients) => coefficients.map((value, index) => {
  const power = coefficients.length - 1 - index;
  return value ? `${value < 0 ? '-' : '+'}${Math.abs(value) === 1 && power ? '' : Math.abs(value)}${power ? 'x' : ''}${power > 1 ? `^${power}` : ''}` : '';
}).join('').replace(/^\+/, '') || '0';

const workshopWork = (question, right) => {
  if (question.mode === 'factorQuadratic') {
    const [p, q] = integerFactorPairForMonicQuadratic(question.coefficients).map((value) => String(right ? value : -value));
    return { p, q };
  }
  if (question.mode === 'factorZero') {
    const root = Number(question.candidateRoot);
    const value = syntheticDivision(question.coefficients, right ? root : -root).remainder;
    return { value: String(value), factorChoice: Math.abs(value) < 1e-9 ? 'yes' : 'no' };
  }
  if (question.mode !== 'synthetic') fail(`no way to answer the workshop's ${question.mode} view`);
  // The slip is the common one: the box holds −r, and the rest follows from it.
  const { root } = syntheticRemainderDivisor(question);
  const table = syntheticDivision(question.dividend, right ? root : -root);
  const asks = syntheticAsks(question);
  return {
    root: String(table.root),
    top: table.top.map(String),
    middle: table.middle.map(String),
    bottom: table.bottom.map(String),
    ...(asks.includes('value') ? { value: String(table.remainder) } : {}),
    ...(asks.includes('quotient') ? { quotient: polynomialText(table.quotient) } : {}),
    ...(asks.includes('factor') ? { factorChoice: table.remainder === 0 ? 'yes' : 'no' } : {}),
  };
};

// The solutions of today's systems (the server's grader checks every one).
const SOLUTIONS = Object.freeze({
  '3x3-d1-wu-1': { x: -3, y: -4 },
  '3x3-d1-wu-2': { x: 5, y: -3 },
  '3x3-d1-cw-2': { x: 3, y: 1, z: 5 },
});
const systemsWork = (question, right) => {
  if (question.mode === 'spatial') return { responses: question.answerFields.map((field) => ({ id: field.id, value: right ? field.answer : slipOn(field) })) };
  const solution = SOLUTIONS[question.questionId] || fail(`no solution for ${question.questionId}`);
  const values = right ? solution : { ...solution, x: -solution.x };
  return {
    dimension: question.variables.length,
    method: 'elimination',
    values,
    verification: Object.fromEntries(question.equations.map((equation, index) => {
      const sides = evaluateEquationSides(equation, values);
      return [`E${index + 1}`, { left: String(sides.left), right: String(sides.right) }];
    })),
    ...(question.variables.length === 2 ? { reducedStatement: null, specialCase: { statementTruth: '', solutionCount: '', classification: '' } } : {}),
  };
};

/** A student's response to the question they were dealt, as its page sends it. */
export const demoResponse = (question, right) => {
  if (question.type === 'multiAnswer') {
    return {
      kind: 'fields', type: 'multiAnswer', value: '',
      fields: question.answerFields.map((field) => ({ id: field.id, value: right ? String(field.answer) : slipOn(field), isComplete: true })),
    };
  }
  if (question.type === 'polynomialWorkshop') return buildToolResponse({ question, toolId: 'polynomialWorkshop', mode: question.mode, work: workshopWork(question, right) });
  if (question.type === 'systemsWorkspace') return buildToolResponse({ question, toolId: 'systemsWorkspace', mode: question.mode, work: systemsWork(question, right) });
  return fail(`no way to answer a ${question.type} question`);
};

// ------------------------------------------------------------- one submission
const dealt = ({ assignment, question, questionIndex, student }) => {
  if (!isFamilyBackedQuestion(question)) return { question: deliveredQuestionForGrading(question), pin: null };
  const seatInfo = resolveLearnerSeat({ assignment, studentId: student.id, classId: student.classId });
  const instance = resolveFamilyQuestionInstance({
    question, assignmentId: assignment.id, storageIndex: questionIndex, allocation: resolveGenerationAllocation({ seatInfo }),
  });
  if (instance.error) fail(`${question.questionId} could not be dealt (${instance.error})`);
  return { question: deliveredQuestionForGrading(instance.question), pin: instance.delivery };
};

/**
 * One answer, from the student's page to the documents the server writes. The
 * record on the student's grade document is always kept; the two documents
 * beside it (the inspector's snapshot of the answer, the evidence event) only
 * for `keepEvidence`: the browser stores the whole school in 5 MB, and these
 * for thirty students are most of that.
 */
const submit = ({ fixture, assignment, entries, student, questionIndex, right, when, seconds, keepEvidence }) => {
  const gradePath = `grades/${student.id}`;
  const grade = fixture[gradePath];
  const { question, role } = entries[questionIndex];
  const record = grade.gradesByAssignment?.[assignment.id]?.[questionIndex] ?? null;
  const delivered = dealt({ assignment, question, questionIndex, student });
  const sectionAccess = getSectionAccessState({ assignment, activityRole: role, classId: student.classId, classPeriod: grade.classPeriod, nowValue: when, studentId: student.id });
  const envelope = buildSubmissionEnvelope({
    actionId: `demo-${student.id}-${assignment.id}-${questionIndex}-${Number(record?.totalAttempts) || 0}`,
    kind: 'ordinarySubmission',
    studentId: student.id,
    assignmentId: assignment.id,
    questionIndex,
    questionId: question.questionId,
    activityRole: role,
    capturedAt: when,
    previousTotalAttempts: Number(record?.totalAttempts) || 0,
    record,
    response: demoResponse(delivered.question, right),
    capturedSectionAccess: captureSectionAccessProof({ sectionAccess, capturedAt: when }),
    timeSpentSeconds: seconds,
    familyDelivery: delivered.pin,
  });
  const named = `${student.id}, ${question.questionId}`;
  const decision = decideSubmissionIngestion({
    envelope, assignmentExists: true, gradeRecordExists: true, authorizedForClass: true,
    assignmentClosedAtCapture: when > assignmentFinalCloseAt(assignment, SCHOOL_TIME_ZONE, student.id, grade.profile),
    question, canonicalRecord: record, now: when + 1000,
  });
  if (decision.disposition !== 'accepted') fail(`the server would not accept ${named} (${decision.reason})`);
  const indicesOf = (name) => entries.flatMap((entry, index) => (entry.role === name ? [index] : []));
  const built = buildIngestedAttempt({
    envelope, assignment, question, canonicalRecord: record, gradeDocument: grade,
    classworkIndices: indicesOf('classwork'), dolIndices: indicesOf('dol'), occurredAt: when, ingestedAt: when + 1000,
  });
  if (built.blocked || built.final || built.gradedBy !== 'server') fail(`the server would not grade ${named} (${built.reason})`);
  if ((built.record.status === 'correct') !== right) fail(`the server graded ${named} ${built.record.status}, and the plan says ${right ? 'right' : 'wrong'}`);
  const put = (field, value) => { grade[field] = { ...grade[field], [assignment.id]: value }; };
  put('gradesByAssignment', { ...grade.gradesByAssignment?.[assignment.id], [questionIndex]: built.record });
  put('supportUsageByAssignment', built.supportUsage);
  if (built.classworkGrade) put('classworkGradesByAssignment', built.classworkGrade);
  if (role === 'dol') {
    const indices = indicesOf('dol');
    const totals = weightedQuestionTotals({ tracker: built.assignmentTracker, questions: entries.map((entry) => entry.question), indices, creditForRecord: (entry) => getQuestionCredit(entry) });
    const existing = grade.dolGradesByAssignment?.[assignment.id] || null;
    put('dolGradesByAssignment', {
      ...existing,
      [built.dolDateKey]: dolSectionProjection({ existing, dateKey: built.dolDateKey, score: totals.score ?? 0, questionIndices: indices, recordedAt: new Date(when).toISOString(), finalize: false, correctionReason: 'server-ingestion' }),
    });
  }
  // The student's time on the lesson, on time or late, as their page counts it.
  put('assignmentActivity', recordAssignmentActivity({ activity: grade.assignmentActivity?.[assignment.id], assignment, seconds, nowValue: when, studentId: student.id }));
  if (!keepEvidence) return;
  fixture[`${gradePath}/responseInspectionEvidence/${built.gradingEvidenceDocumentId}`] = {
    schemaVersion: Number(built.gradingEvidence.schemaVersion) || 1,
    assignmentId: assignment.id, questionIndex, questionId: question.questionId,
    submissionId: built.record.lastSubmissionId, variantIndex: Number(built.record.variantIndex ?? 0), totalAttempts: built.record.totalAttempts,
    evidence: built.gradingEvidence, source: 'server-ingestion',
  };
  if (built.evidenceEvent?.eventKey) fixture[`${gradePath}/evidenceEvents/${built.evidenceEvent.eventKey}`] = built.evidenceEvent;
};

// -------------------------------------------------- what each student answered
// Remainder & Factor Theorems by storage index: the Warm-Up 0–2, the Classwork
// 3–13, the Practice 14–26, the exit ticket 27–28. A question is right the
// first time unless it is named: `retry` right on the second try, `missed`
// wrong until the tries run out (one on the exit ticket). `practiceLate`: the
// Practice done that many days after the due date.
const FULL = Object.freeze({ warmup: 3, classwork: 11, practice: 13, dol: 2 });
export const REMAINDER_WORK = Object.freeze([
  { retry: [4], missed: [24] }, // the class's first student
  { retry: [7, 11], missed: [10, 20] }, // the student with support records
  { retry: [5, 16], missed: [2, 6, 8, 9, 10, 13, 18, 20, 21, 22, 23, 24, 28] },
  { retry: [18] },
  { retry: [9], missed: [8, 13, 19, 21, 24, 26, 28], practiceLate: 1 },
  { retry: [4, 12], missed: [6, 10], practice: 5 }, // stopped part way through the Practice
  { classwork: 7, practice: 0, dol: 0, retry: [6], missed: [8] },
  { classwork: 0, practice: 0, dol: 0, missed: [1] }, // left after the Warm-Up
  { retry: [2, 13], missed: [20, 23] },
  { retry: [10], missed: [8, 18, 27, 28], recovers: true },
  { retry: [10], missed: [6, 9, 13, 20, 22, 23, 28] },
  { missed: [1, 6, 9, 10, 18], practice: 9 },
  { retry: [18], missed: [8, 23] },
  { retry: [4, 15], missed: [0, 2, 6, 8, 9, 10, 13, 19, 20, 21, 23, 24, 26, 28] },
  { classwork: 4, practice: 0, dol: 2, missed: [0, 27], retry: [3] },
  { retry: [8, 17], missed: [10, 21, 23] },
  { missed: [6, 8, 13, 21, 26], practiceLate: 1 },
  { retry: [] },
  { retry: [5, 6, 21], missed: [9, 13, 22, 24, 27] },
  { retry: [11], missed: [23] },
  { missed: [0, 6, 8, 9], practice: 0 },
  { retry: [14, 25], missed: [10, 20] },
  { retry: [9], missed: [2, 6, 8, 10, 13, 19, 21, 22, 23, 24, 27, 28] },
  { retry: [16], missed: [18, 23] },
  { retry: [7], missed: [8, 9, 20, 23, 26], practiceLate: 2 },
  { retry: [], missed: [24] },
  { retry: [4, 19], missed: [6, 13, 20, 21, 28] },
  { retry: [12], missed: [10] },
  { classwork: 9, practice: 0, dol: 2, missed: [8, 28] },
  { retry: [2, 24], missed: [9, 23] },
]);
export const RECOVERY_PLACE = REMAINDER_WORK.findIndex((plan) => plan.recovers);

const remainderSubmissions = ({ place, plan, days }) => {
  const counts = { ...FULL, ...Object.fromEntries(Object.entries(plan).filter(([key]) => key in FULL)) };
  const starts = {
    warmup: at(days.taught, '10:14'),
    classwork: at(days.taught, '10:32'),
    dol: at(days.taught, '12:21'),
    practice: at(plan.practiceLate ? days.due + plan.practiceLate * DAY : days.taught + DAY, '17:05'),
  };
  const pace = { warmup: 2, classwork: 7, practice: 4, dol: 3 };
  let first = 0;
  return Object.keys(FULL).flatMap((role) => {
    const from = first;
    first += FULL[role];
    return Array.from({ length: counts[role] }, (_, index) => {
      const questionIndex = from + index;
      const tries = plan.missed?.includes(questionIndex) ? Array(role === 'dol' ? 1 : 3).fill(false) : plan.retry?.includes(questionIndex) ? [false, true] : [true];
      return tries.map((right, attempt) => ({
        questionIndex, right,
        when: starts[role] + (index * pace[role] + attempt) * MINUTE + (place * 7 % 40) * 1000,
        seconds: 45 + ((place * 13 + questionIndex * 29) % 70),
      }));
    }).flat();
  });
};

// Today's 3×3 lesson: the Warm-Up 0–1, the Classwork 2–4. How far each student
// at work now has got; a third of them are on a second or third try.
const threeBy3Submissions = ({ place, now }) => {
  const done = 2 + (place % 3);
  const answers = Array.from({ length: done }, (_, index) => ({ questionIndex: index, right: true }));
  // The 3×3 elimination: two wrong tries and still on it.
  if (place % 4 === 2) answers.splice(3, answers.length, { questionIndex: 2, right: true }, { questionIndex: 3, right: false }, { questionIndex: 3, right: false });
  const unique = answers.filter((answer, index) => answer.right === false || answers.findIndex((other) => other.questionIndex === answer.questionIndex) === index);
  return unique.map((answer, index) => ({ ...answer, when: now - (unique.length - index) * MINUTE - (place % 20) * 1000, seconds: 50 + ((place * 17 + index * 23) % 45) }));
};

// ------------------------------------------------------------------ Recovery
/** The exit ticket's second try, through the server's Recovery: Practice to mastery, Start, Submit. */
const recoverExitTicket = ({ fixture, assignment, student, from }) => {
  const grade = fixture[`grades/${student.id}`];
  let when = from;
  const context = () => recoveryContextFor({ assignment, gradeData: grade, studentId: student.id, nowValue: when });
  const answerTo = (item) => {
    const { error, question } = reproduceFamilyQuestionFromPin({ question: questionsOf(assignment)[item.storageIndex].question, assignmentId: assignment.id, storageIndex: item.storageIndex, pin: item.pin });
    if (error) fail(`a Recovery question could not be dealt (${error})`);
    return demoResponse(question, true);
  };
  const act = (action, payload = {}) => {
    const { record } = runSectionRecoveryAction({ context: context(), action, payload, at: when });
    grade.sectionRecoveryByAssignment = { ...grade.sectionRecoveryByAssignment, [assignment.id]: { ...grade.sectionRecoveryByAssignment?.[assignment.id], dol: record } };
    when += 2 * MINUTE;
    return record;
  };
  for (let practice = 0; practice < 24; practice += 1) {
    const now = context();
    if (now.eligibility.state !== RECOVERY_STATE.LOCKED) break;
    const item = nextRecoveryPracticeItem(now);
    act(RECOVERY_ACTION.PRACTICE, { pin: item.pin, practiceIndex: item.practiceIndex, response: answerTo(item) });
  }
  const { plan } = act(RECOVERY_ACTION.START);
  when += 6 * MINUTE;
  const done = act(RECOVERY_ACTION.SUBMIT, { responses: Object.fromEntries(plan.items.map((item) => [item.itemId, answerTo(item)])) });
  if (done.status !== 'completed') fail(`the Recovery is ${done.status}, not completed`);
};

// -------------------------------------------------------------------- export
const documentsOf = (fixture, collection) => Object.entries(fixture)
  .filter(([path]) => path.startsWith(`${collection}/`) && path.split('/').length === 2)
  .map(([path, data]) => [path.split('/')[1], data]);

/** The class's grades as Grade Export wrote them that morning. */
const exportGrades = ({ fixture, when, Timestamp }) => {
  const unit = projectGradeTransferUnits({
    classes: documentsOf(fixture, 'classes').map(([classId, data]) => ({ ...data, classId })),
    assignments: documentsOf(fixture, 'assignments').map(([id, data]) => ({ ...data, id })),
    students: documentsOf(fixture, 'grades').map(([id, data]) => ({ ...data, id })),
    teacherEmail: DEMO_TEACHER.email,
    snapshots: [],
    now: when,
  }).units.find((entry) => entry.classId === DEMO_ALGEBRA2_CLASS && entry.assignmentId === REMAINDER);
  const parts = (unit?.sectionUnits?.length ? unit.sectionUnits : [unit]).filter((part) => part?.rows?.length);
  if (!parts.length) fail('Grade Export has no grades to export for Remainder & Factor Theorems');
  parts.forEach((part) => {
    const snapshot = createExportSnapshot({ unit: part, transferId: transferSnapshotId(part), teacherUid: 'demo-teacher', teacherEmail: DEMO_TEACHER.email, packageId: `package_${when}` });
    fixture[`gradeTransferSnapshots/${snapshot.transferId}`] = {
      ...snapshot,
      sectionKey: snapshot.sectionKey || null,
      createdAt: Timestamp.fromMillis(when),
      uploadConfirmedAt: Timestamp.fromMillis(when + 4 * MINUTE),
      uploadConfirmedByEmail: DEMO_TEACHER.email,
    };
  });
};

// ----------------------------------------------------------------- live room
/** What the live room says of a student at work now, read from what they have done. */
const liveFrom = (live, assignment, grade) => {
  const entries = questionsOf(assignment);
  const tracker = grade.gradesByAssignment?.[assignment.id] || {};
  const states = entries.map((_, index) => ({ correct: 'c', expired: 'x', attempted: 'a' })[tracker[index]?.status] || '.').join('');
  const questionIndex = states.search(/[a.]/);
  const role = entries[questionIndex].role;
  const section = entries.flatMap((entry, index) => (entry.role === role ? [index] : []));
  const correct = states.split('c').length - 1;
  const answered = correct + states.split('x').length - 1;
  Object.assign(live, {
    activityRole: role, questionIndex, questionCount: entries.length,
    sectionQuestionIndex: section.indexOf(questionIndex), sectionQuestionCount: section.length,
    questionStates: states, currentAttempts: Number(tracker[questionIndex]?.attemptCount) || 0,
    answeredCount: answered, correctCount: correct, accuracy: answered ? Math.round((100 * correct) / answered) : null,
  });
};

/** The students whose every answer keeps its evidence: finished, part done, late and recovered are all among them. */
export const EVIDENCE_KEPT_FOR = 10;

/** The student of shot 4 and of the harness's student view: today's lesson is theirs to start. */
const STARTS_TODAY = '910002';

/** The Algebra II class's work, its export and its live room, on a demo fixture whose lessons are filled in. */
export const addAlgebraTwoWork = ({ fixture, now, Timestamp }) => {
  const students = documentsOf(fixture, 'grades').filter(([, data]) => data.classId === DEMO_ALGEBRA2_CLASS).map(([id, data], place) => ({ id, classId: data.classId, keepEvidence: place < EVIDENCE_KEPT_FOR }));
  const lesson = (id) => {
    const path = `assignments/${id}`;
    // Every student has a seat, so no two are dealt one set of numbers, as a teacher's roster gives them.
    const assignment = { ...fixture[path], id };
    fixture[path] = { ...fixture[path], generationSeats: { version: 1, byClassId: { [DEMO_ALGEBRA2_CLASS]: planSeatAdditions({ assignment, classId: DEMO_ALGEBRA2_CLASS, studentIds: students.map((student) => student.id) }) } } };
    return { ...fixture[path], id };
  };
  students.forEach(({ id }) => { fixture[`grades/${id}`] = { ...fixture[`grades/${id}`] }; });

  const remainder = lesson(REMAINDER);
  const entries = questionsOf(remainder);
  Object.entries(FULL).forEach(([role, count]) => {
    if (entries.filter((entry) => entry.role === role).length !== count) fail(`Remainder & Factor Theorems no longer has ${count} ${role} questions`);
  });
  const days = { taught: Date.parse(remainder.releaseAt) + DAY / 2, due: Date.parse(remainder.dueAt) - DAY / 2, closed: Date.parse(remainder.lateDueAt) - DAY / 2 };
  const work = students.flatMap((student, place) => remainderSubmissions({ place, plan: REMAINDER_WORK[place % REMAINDER_WORK.length], days })
    .map((answer) => ({ ...answer, student })))
    .sort((left, right) => left.when - right.when);
  const send = (assignment, list, answers) => answers.forEach((answer) => submit({ fixture, assignment, entries: list, keepEvidence: answer.student.keepEvidence, ...answer }));
  send(remainder, entries, work);
  if (students[RECOVERY_PLACE]) recoverExitTicket({ fixture, assignment: remainder, student: students[RECOVERY_PLACE], from: at(days.due + DAY, '20:40') });
  exportGrades({ fixture, when: at(days.closed + DAY, '07:50'), Timestamp });

  // One support, used in that lesson and recorded as the student's page records it.
  const supported = fixture[`grades/${STARTS_TODAY}`];
  const { payload, errors } = buildStudentEvidenceEvent({
    studentId: STARTS_TODAY, classId: supported.classId, assignmentId: REMAINDER, activityRole: 'classwork', questionIndex: 4,
    supportId: 'text-to-speech', profileRevisionId: 'rev-2', assignedTeacherEmail: supported.assignedTeacherEmail, durationSeconds: 24,
  });
  if (errors.length) fail(errors.join(' '));
  fixture[`grades/${STARTS_TODAY}/supportEvidence/ev-remainder-read-aloud`] = { ...payload, occurredAt: Timestamp.fromMillis(at(days.taught, '10:38')) };

  const threeBy3 = lesson(THREE_BY_3);
  const today = questionsOf(threeBy3);
  students.forEach((student, place) => {
    const live = fixture[`presence/${student.id}`];
    if (live?.assignmentId !== THREE_BY_3) return;
    if (student.id !== STARTS_TODAY) send(threeBy3, today, threeBy3Submissions({ place, now }).map((answer) => ({ ...answer, student })));
    liveFrom(live, threeBy3, fixture[`grades/${student.id}`]);
  });
  return fixture;
};
