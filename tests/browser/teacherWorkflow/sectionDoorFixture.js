/*
 * A CLOSED WARM-UP AND EXIT TICKET, EACH WITH A SECOND TRY — synthetic
 * (sectionDoorJourneys.mjs). Opt-in: `&recovery=doors`.
 *
 * Algebra I — Period 1 has a whole lesson (Warm-Up, Classwork, Practice, exit
 * ticket) taught two days ago (a Monday on the journeys' school clock) and
 * still open. Its Warm-Up and exit
 * ticket have closed, so each offers a Recovery; its own Practice questions
 * practise the same skills, so they count toward the unlock. Three students
 * stand at the three places a closed section's tab can lead:
 *
 *   910981  LOCKED: missed the Warm-Up, one of three right on the exit
 *           ticket, two Practice questions right on their own. The tab says
 *           what unlocks the second try and leads to the Practice that counts.
 *   910982  UNLOCKED: practised to mastery (server-graded). The exit ticket's
 *           tab starts the second try.
 *   910983  IN PROGRESS: started the second try. The tab continues it.
 *
 * Every Recovery record is produced by the REAL shared server code
 * (runSectionRecoveryAction), as recoveryFixture.js does. All invented.
 */
import {
  RECOVERY_ACTION,
  RECOVERY_STATE,
  nextRecoveryPracticeItem,
} from '../../../functions/shared/sectionRecoveryService.mjs';
import { runSectionRecoveryAction } from '../../../functions/shared/sectionRecoveryActions.mjs';
import { planSeatAdditions } from '../../../functions/shared/questionGenerationIdentity.mjs';
import { RECOVERY_CLASS_ID, recoveryContextFor, recoveryFieldAnswers } from './recoveryFixture.js';

export const SECTION_DOOR_ASSIGNMENT_ID = 'a-section-doors';
export const SECTION_DOOR_ASSIGNMENT_TITLE = 'Linear Equations — Lesson 4: Zeros and Intercepts';
export const DOOR_LOCKED_STUDENT_ID = '910981';
export const DOOR_UNLOCKED_STUDENT_ID = '910982';
export const DOOR_STARTED_STUDENT_ID = '910983';

const DAY = 86_400_000;
const pad = (value) => String(value).padStart(2, '0');
const dateKey = (ms) => { const date = new Date(ms); return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; };
const endOfDay = (ms) => new Date(new Date(ms).setHours(23, 59, 0, 0)).toISOString();

const family = (questionId, activityRole, familyId, prompt) => ({
  questionId, id: questionId, activityRole, type: 'multiAnswer', prompt, questionFamily: { id: familyId },
});

const lesson = ({ now, studentIds }) => {
  const assignment = {
    id: SECTION_DOOR_ASSIGNMENT_ID,
    title: SECTION_DOOR_ASSIGNMENT_TITLE,
    schemaVersion: 5,
    assignmentType: 'notesClasswork',
    folder: 'Algebra I',
    contentVersion: 1,
    assignedClassIds: [RECOVERY_CLASS_ID],
    assignedClassPeriods: ['Period 1'],
    releaseAt: new Date(now - 2 * DAY).toISOString(),
    // Still on time: the Warm-Up's and the exit ticket's class day has passed,
    // the lesson's due date has not.
    dueAt: endOfDay(now + 2 * DAY),
    lateDueAt: endOfDay(now + 6 * DAY),
    sections: [
      { id: 'sd-wu', role: 'warmup', title: 'Warm-Up', questions: [
        family('sd-w1', 'warmup', 'linear.twoStepEquation', 'Solve for x.'),
        family('sd-w2', 'warmup', 'linear.slopeFromPoints', 'Find the slope.'),
      ] },
      { id: 'sd-cw', role: 'classwork', title: 'Classwork', questions: [
        { questionId: 'sd-c1', activityRole: 'classwork', type: 'multiAnswer', prompt: 'Write 6/8 in lowest terms.', answerFields: [{ id: 'f', label: 'Fraction', answer: '3/4' }] },
      ] },
      { id: 'sd-pr', role: 'practice', title: 'Practice', questions: [
        family('sd-p1', 'practice', 'linear.twoStepEquation', 'Solve for x.'),
        family('sd-p2', 'practice', 'linear.slopeFromPoints', 'Find the slope.'),
        family('sd-p3', 'practice', 'functions.identifyZeros', 'Find the zeros.'),
        family('sd-p4', 'practice', 'functions.identifyIntercepts', 'Find both intercepts.'),
        family('sd-p5', 'practice', 'linear.twoStepEquation', 'Solve for x.'),
      ] },
      { id: 'sd-dol', role: 'dol', title: 'DOL', questions: [
        family('sd-d1', 'dol', 'linear.twoStepEquation', 'Solve for x.'),
        family('sd-d2', 'dol', 'functions.identifyZeros', 'Find the zeros.'),
        family('sd-d3', 'dol', 'functions.identifyIntercepts', 'Find both intercepts.'),
      ] },
    ],
    warmup: { enabled: true, instructionDate: dateKey(now - 2 * DAY), minutesBeforeStart: 7, closeMinutesAfterStart: 10 },
    dol: { enabled: true, instructionDate: dateKey(now - 2 * DAY), minutesBeforeEnd: 10, closeMinutesBeforeEnd: 5 },
    gradingPeriod: { id: 'mp2', label: '2nd Marking Period', order: 2 },
    createdAt: new Date(now - 3 * DAY).toISOString(),
  };
  assignment.generationSeats = { version: 1, byClassId: { [RECOVERY_CLASS_ID]: planSeatAdditions({ assignment, classId: RECOVERY_CLASS_ID, studentIds }) } };
  return assignment;
};

// Storage order: Warm-Up 0–1, Classwork 2, Practice 3–7, exit ticket 8–10.
const answered = (status, now, extra = {}) => ({
  status, attemptCount: 1, totalAttempts: 1, variantIndex: 0, lastAttemptAt: new Date(now - 2 * DAY).toISOString(), ...extra,
});
// A Practice answer the server marked: the student's own evidence
// (functions/shared/assignmentPracticeEvidence.mjs).
const ownPractice = (now) => answered('correct', now, { gradedBy: 'server', lastAttemptAt: new Date(now - DAY).toISOString() });

const studentRow = (id, firstName, lastName, teacherEmail) => ({
  id,
  firstName,
  lastName,
  displayName: `${firstName} ${lastName}`,
  classId: RECOVERY_CLASS_ID,
  classPeriod: 'Period 1',
  assignedTeacherEmail: teacherEmail,
  status: 'active',
  profile: {},
  gradesByAssignment: {},
  assignmentActivity: {},
  sisStudentId: id,
});

const responseFor = (assignment, item) => ({
  kind: 'fields',
  type: 'multiAnswer',
  value: '',
  fields: recoveryFieldAnswers(assignment, item).map((field) => ({ id: field.id, value: field.value, isComplete: true })),
});

/** Recovery Practice answered correctly until the server unlocks the second try. */
const practisedToMastery = ({ assignment, gradeData, studentId, now }) => {
  let record = null;
  for (let step = 0; step < 24; step += 1) {
    const context = recoveryContextFor({ assignment, gradeData: { ...gradeData, sectionRecoveryByAssignment: { [assignment.id]: { dol: record } } }, studentId, nowValue: now });
    if (context.eligibility.state !== RECOVERY_STATE.LOCKED) break;
    const item = nextRecoveryPracticeItem(context);
    record = runSectionRecoveryAction({
      context,
      action: RECOVERY_ACTION.PRACTICE,
      payload: { pin: item.pin, practiceIndex: item.practiceIndex, response: responseFor(assignment, item) },
      at: now - 2 * 3600_000 + step * 60_000,
    }).record;
  }
  return record;
};

export const addSectionDoorScenario = ({ fixture, now, teacherEmail }) => {
  const people = [
    studentRow(DOOR_LOCKED_STUDENT_ID, 'Ana', 'Sample', teacherEmail),
    studentRow(DOOR_UNLOCKED_STUDENT_ID, 'Ben', 'Example', teacherEmail),
    studentRow(DOOR_STARTED_STUDENT_ID, 'Cam', 'Placeholder', teacherEmail),
  ];
  const classmates = Object.entries(fixture)
    .filter(([path, data]) => path.startsWith('grades/') && path.split('/').length === 2 && data?.classId === RECOVERY_CLASS_ID)
    .map(([path]) => path.split('/')[1]);
  const assignment = lesson({ now, studentIds: [...classmates, ...people.map((row) => row.id)] });

  // The Warm-Up never answered; the exit ticket one of three; Classwork done.
  const missedBoth = {
    2: answered('correct', now),
    8: answered('expired', now),
    9: answered('correct', now),
    10: answered('expired', now),
  };
  const [locked, unlocked, started] = people;
  // Two Practice questions right on their own; three still to answer.
  locked.gradesByAssignment = { [assignment.id]: { ...missedBoth, 3: ownPractice(now), 5: ownPractice(now) } };
  unlocked.gradesByAssignment = { [assignment.id]: { ...missedBoth, 0: answered('correct', now), 1: answered('correct', now) } };
  started.gradesByAssignment = { [assignment.id]: { ...missedBoth, 0: answered('correct', now), 1: answered('correct', now) } };

  unlocked.sectionRecoveryByAssignment = {
    [assignment.id]: { dol: practisedToMastery({ assignment, gradeData: unlocked, studentId: unlocked.id, now }) },
  };
  const mastered = practisedToMastery({ assignment, gradeData: started, studentId: started.id, now });
  const startContext = recoveryContextFor({ assignment, gradeData: { ...started, sectionRecoveryByAssignment: { [assignment.id]: { dol: mastered } } }, studentId: started.id, nowValue: now });
  started.sectionRecoveryByAssignment = {
    [assignment.id]: { dol: runSectionRecoveryAction({ context: startContext, action: RECOVERY_ACTION.START, at: now - 90 * 60_000 }).record },
  };

  const { id: _assignmentId, ...assignmentDoc } = assignment;
  fixture[`assignments/${SECTION_DOOR_ASSIGNMENT_ID}`] = assignmentDoc;
  people.forEach(({ id, ...data }) => { fixture[`grades/${id}`] = data; });
  return fixture;
};
