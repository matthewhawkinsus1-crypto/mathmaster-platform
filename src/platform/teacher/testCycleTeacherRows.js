/*
 * ONE TEACHER ROW, READ IN PLAIN WORDS — AND ONLY THE ACTIONS THAT APPLY.
 *
 * The Test Cycle table used to put eight buttons on every student row whatever
 * their state: "Waive Review" next to a student who had finished the cycle,
 * "Reset Test session" (which force-submits a Test) one tap from a student
 * mid-exam, and nothing that said who was in progress, who had submitted and
 * was waiting for the teacher, or how far Review and Corrections had got.
 *
 * This projects a row from `listTeacherTestCycleRecords` (server-computed
 * stage, review progress, session states and the canonical grade numbers)
 * into column text and the subset of teacher actions that make sense for that
 * student now. It decides nothing about grades or stages; the server does.
 * Pure: no React, no Firestore.
 */

import { lacksClassroom } from '../rewards/practicePassWords.js';

export const TEACHER_BUCKET_LABEL = Object.freeze({
  notStarted: 'Not started',
  inReview: 'In Review',
  readyForTest: 'Ready for Test',
  testing: 'Testing now',
  awaitingRelease: 'Submitted — release needed',
  passed: 'Passed',
  inCorrections: 'In corrections',
  retestOpen: 'Retest open',
  retestAwaitingRelease: 'Retest submitted — release needed',
  complete: 'Complete',
  retestClosed: 'Retest closed',
  needsAttention: 'Needs attention — Test locked',
  // Never started the Test before its class-time window closed.
  missedTest: 'Missed Test — Retest at home',
});

/** The order a teacher scans for "who needs me?". */
export const TEACHER_BUCKET_ORDER = Object.freeze([
  'needsAttention', 'awaitingRelease', 'retestAwaitingRelease', 'testing', 'missedTest', 'readyForTest', 'inReview', 'notStarted',
  'inCorrections', 'retestOpen', 'passed', 'complete', 'retestClosed',
]);

const progress = (done, total) => (Number(total) > 0 ? `${Number(done) || 0}/${Number(total)}` : '—');

/*
 * An EXTERNAL-ORIGINAL cycle (the district DOL) has no MathMaster Test: the
 * original score comes from another system, and the one secure session — the
 * record's `test` — is the retest. The same rows read in those words.
 */
const EXTERNAL_BUCKET_LABEL = Object.freeze({
  readyForTest: 'Ready for retest',
  testing: 'Retesting now',
  awaitingRelease: 'Retest submitted — release needed',
  passed: 'Complete',
  retestClosed: 'Retest closed',
  needsAttention: 'Needs attention — retest locked',
});

export const describeTeacherRow = (row = {}, { external = false } = {}) => {
  const review = row.review || {};
  const test = row.test || {};
  const retest = row.retest || {};
  const corrections = row.corrections || {};
  const controls = row.teacherControls || {};

  const masteryGated = review.minimumMastery !== undefined && review.minimumMastery !== null;
  const reviewText = controls.reviewWaived
    ? 'Waived'
    : review.complete
      ? 'Done'
      : masteryGated
        ? `${progress(review.attempted, review.total)} · ${Math.floor(Number(review.mastery) || 0)}% of ${review.minimumMastery}%`
        : progress(review.attempted, review.total);

  const attention = row.attention || null;
  const lockedText = attention
    ? (attention.lockedBy === 'teacher'
      ? 'Locked by you'
      : `Locked · ${attention.violationCount || 0} integrity event${attention.violationCount === 1 ? '' : 's'}`)
    : null;
  const sessionText = (session, { opened }, stageId) => {
    if (attention && attention.stage === stageId) return lockedText;
    if (session.state === 'released') return 'Released';
    if (session.state === 'submitted') return 'Submitted · release needed';
    if (session.state === 'inProgress') return `In progress ${progress(session.answeredQuestions, session.totalQuestions)}`;
    if (session.state === 'assigned') return opened;
    return '—';
  };
  // No session is "Not opened" whatever the stage. A student whose Review was
  // waived (or finished) before sessions were opened is at the Test stage with
  // nothing to enter, and a bare dash there hid that the teacher still owes them one.
  // A missed Test is said as one, whether or not a session was ever opened;
  // and a session waiting on its class-time window is not "Ready".
  const testText = row.missedTest
    ? 'Missed'
    : !test.examSessionId
      ? 'Not opened'
      : row.windowClosed === 'test' && test.state === 'assigned'
        ? 'Opened · waits for class time'
        : sessionText(test, { opened: row.stage === 'test' ? 'Ready' : 'Opened' }, 'test');

  let correctionsText = '—';
  if (controls.correctionsWaived || corrections.waived) correctionsText = 'Waived';
  else if (corrections.complete) correctionsText = Number(corrections.total) > 0 ? 'Complete' : 'Nothing to correct';
  else if (corrections.required) correctionsText = progress(corrections.completedTargets, corrections.total);
  else if (test.state === 'released') correctionsText = 'Not required';

  const retestText = controls.retestDisabled && retest.state !== 'released'
    ? 'Closed'
    : row.windowClosed === 'followUp' && retest.state === 'assigned'
      ? 'Opened · home window closed'
      : sessionText(retest, { opened: 'Ready' }, 'retest');

  if (external) {
    return {
      bucketLabel: EXTERNAL_BUCKET_LABEL[row.bucket] || TEACHER_BUCKET_LABEL[row.bucket] || row.statusLabel || '—',
      reviewText,
      testText: row.originalTestGrade === null || row.originalTestGrade === undefined ? 'Not entered' : 'Entered',
      correctionsText: 'Not used',
      retestText: controls.retestDisabled && test.state !== 'released'
        ? 'Closed'
        : sessionText(test, { opened: 'Ready' }, 'test'),
      needsRelease: test.state === 'submitted',
      fewerItemsText: fewerItemsTextFor(row),
    };
  }
  return {
    bucketLabel: TEACHER_BUCKET_LABEL[row.bucket] || row.statusLabel || '—',
    reviewText,
    testText,
    correctionsText,
    retestText,
    needsRelease: test.state === 'submitted' || retest.state === 'submitted',
    fewerItemsText: fewerItemsTextFor(row),
  };
};

/*
 * FEWER QUESTIONS (TC15), said on the row: a student whose teacher excused
 * Test questions for a fewer-items plan answers N of the Test's M. Null for
 * everyone else. Only the teacher's table says it; the student is told only
 * how many questions their Test has.
 */
function fewerItemsTextFor(row = {}) {
  const reduced = row.reducedItems;
  // A choice made for a Test since replaced: the whole Test applies.
  if (reduced?.stale) return 'Fewer questions: choose again (the Test was replaced)';
  if (!reduced || !Array.isArray(reduced.excusedSlotIds) || !reduced.excusedSlotIds.length) return null;
  return `Fewer questions: ${reduced.questions} of ${reduced.testQuestions}`;
}

/*
 * The fewer-questions action (TC15): offered while the student has not started
 * the Test, to choose for a student whose plan lists fewer items, or to change
 * or remove a choice already made. A locked choice is said in the panel, not
 * offered as a button that would only be refused.
 */
function fewerItemsAction(row = {}, { external = false } = {}) {
  const reduced = row.reducedItems;
  if (!reduced || reduced.locked) return null;
  const chosen = Array.isArray(reduced.excusedSlotIds) && reduced.excusedSlotIds.length > 0;
  if (!chosen && !reduced.stale && !reduced.planListsFewerItems) return null;
  const noun = external ? 'Retest' : 'Test';
  return {
    key: 'fewerItems',
    kind: 'fewerItems',
    label: chosen || reduced.stale ? 'Change fewer questions' : 'Choose fewer questions',
    detail: reduced.stale
      ? `The ${noun} was replaced after you chose, so they have the whole ${noun} for now. Choose again, or leave it whole.`
      : chosen
        ? `Answers ${reduced.questions} of ${reduced.testQuestions} questions. Change which ${noun} questions they skip, or give back the whole ${noun}. It locks once they start.`
        : `Their support plan lists fewer items. Choose the ${noun} questions they skip; their score counts only the questions they answer. Set it before they start: it locks once they do.`,
  };
}

/* The external-original actions: Review, then the one secure retest session. */
const externalActionsForRow = (row, actions) => {
  const test = row.test || {};
  const controls = row.teacherControls || {};
  if (test.state === 'submitted') {
    actions.push({
      key: 'release',
      label: 'Release retest result',
      kind: 'release',
      stage: 'test',
      detail: 'Shows this student their retest score and their own answers. Their recorded grade becomes the higher of the original and the capped retest. A released score cannot be hidden again.',
    });
  }
  if (!controls.reviewWaived && row.stage === 'review') {
    actions.push({
      key: 'waiveReview',
      action: 'waiveReview',
      label: 'Waive Review',
      detail: test.examSessionId
        ? 'Lets this student start the retest without finishing Review.'
        : 'Lets this student skip Review. Their retest session is not open yet: enter their original score and open retest sessions so they can start.',
      doneNote: test.examSessionId ? null : 'Their retest opens once you enter their original score and open retest sessions.',
    });
  }
  if (controls.reviewWaived && !['inProgress', 'submitted', 'released'].includes(test.state)) {
    actions.push({ key: 'requireReview', action: 'requireReview', label: 'Require Review', detail: 'Review must be finished again before the retest.' });
  }
  if (!controls.retestDisabled && test.state !== 'released') {
    actions.push({ key: 'disableRetest', action: 'disableRetest', label: 'Close retest', detail: 'This student can no longer retest; the original score stands.', confirm: true });
  }
  if (controls.retestDisabled && test.state !== 'released') {
    actions.push({ key: 'unlockRetest', action: 'unlockRetest', label: 'Reopen retest', detail: 'This student can take the retest again.' });
  }
  const fewerItems = fewerItemsAction(row, { external: true });
  if (fewerItems) actions.push(fewerItems);
  // What the retest showed (TC02): its recorded mistakes are read in the plans panel.
  if (['submitted', 'released'].includes(test.state)) actions.push({ key: 'plans', kind: 'plans', label: 'View what the Retest showed' });
  if (test.examSessionId) {
    actions.push({
      key: 'resetTest',
      action: 'resetSecureSession',
      stage: 'test',
      label: 'Reset Retest session',
      detail: test.state === 'released'
        ? 'Discards the released retest score and issues a new retest with different questions.'
        : 'Issues a new retest with different questions.',
      confirm: true,
    });
  }
  actions.push(adjustGradeAction(row));
  return actions;
};

/*
 * The actions that apply to this student now. Each names its consequence so
 * the menu can say it before the teacher commits; `confirm` marks the ones
 * that throw work away or change a grade path, which the panel asks about.
 */
export const teacherActionsForRow = (row = {}, { external = false } = {}) => {
  const test = row.test || {};
  const retest = row.retest || {};
  const controls = row.teacherControls || {};
  const stage = row.stage;
  const testReleased = test.state === 'released';
  const actions = [];

  // A locked Test is a student waiting: unlocking comes first, and says what
  // it does. (Review the integrity events in the Secure Exams monitor.)
  if (row.attention?.kind === 'locked' && row.attention.examSessionId) {
    actions.push({
      key: 'unlock',
      kind: 'unlock',
      examSessionId: row.attention.examSessionId,
      label: row.attention.stage === 'retest' || external ? 'Unlock the locked retest' : 'Unlock the locked Test',
      detail: 'The student continues where they stopped, with the answers already recorded.',
    });
  }
  if (external) return externalActionsForRow(row, actions);
  if (test.state === 'submitted' || retest.state === 'submitted') {
    // What a release shows, said beside the button: the score and the
    // student's own answers now; the correct answers and worked solutions
    // only once no one else can still sit that stage, or the teacher releases them.
    const releasingTest = test.state === 'submitted';
    actions.push({
      key: 'release',
      label: releasingTest ? 'Release Test result' : 'Release retest result',
      kind: 'release',
      stage: releasingTest ? 'test' : 'retest',
      detail: releasingTest
        ? 'Shows this student their score and, for each question, their own answer and whether it was right. Below passing, their corrections open. The correct answers and worked solutions follow once every student assigned the Test has submitted it, or when you release them. A released score cannot be hidden again.'
        : globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? 'Shows this student their retest score and their own answers, and updates their recorded grade under the retest policy. The correct answers and worked solutions follow once no student can still take the retest, or when you release them.' : 'Shows this student their retest score and their own answers, and updates their recorded grade (and Google Classroom) under the retest policy. The correct answers and worked solutions follow once no student can still take the retest, or when you release them.',
    });
  }
  if (!testReleased && !controls.reviewWaived && stage === 'review') {
    actions.push({
      key: 'waiveReview',
      action: 'waiveReview',
      label: 'Waive Review',
      detail: row.missedTest
        ? 'Lets this student start the Retest without finishing Review. They missed the Test, so the Retest is opened for them.'
        : test.examSessionId
          ? 'Lets this student start the Test without finishing Review.'
          : 'Lets this student skip Review. Their Test is not open yet, so open it afterwards with "Open this student\'s Test session".',
      // Said after it succeeds: the waiver alone does not let them start.
      doneNote: row.missedTest || test.examSessionId ? null : 'Their Test is not open yet. Use "Open this student\'s Test session" below so they can start it.',
    });
  }
  /*
   * THE WINDOWS, FOR ONE STUDENT. A student who has not started the Test and
   * cannot start it now (it has not opened for their class, or it has closed
   * and they missed it) can be given a window of their own. A student whose
   * Retest has not been started, submitted or released can still be sent back
   * to the original Test this way: starting it closes the Retest that stood in.
   */
  const testNotStarted = !['inProgress', 'submitted', 'released'].includes(test.state);
  const retestNotStarted = !['inProgress', 'submitted', 'released'].includes(retest.state);
  if (testNotStarted && retestNotStarted && (row.missedTest || row.windowClosed === 'test')) {
    actions.push({
      key: 'reopenTest',
      kind: 'reopenTest',
      label: row.missedTest ? 'Reopen the Test for this student' : 'Open the Test for this student at another time',
      detail: row.missedTest
        ? 'They take the original Test, between two times you choose, instead of the Retest. Starting it closes the Retest that was opened in its place.'
        : 'Lets this student start the Test between two times you choose, outside their class period.',
    });
  }
  // Longer for Corrections and the Retest, for this student only.
  const inFollowUp = ['corrections', 'retest', 'retestReady'].includes(stage) || row.missedTest;
  if (inFollowUp && retest.state !== 'released' && retest.state !== 'submitted' && row.schedule?.followUp?.state !== 'unset') {
    actions.push({
      key: 'extendHome',
      kind: 'extendHome',
      label: row.windowClosed === 'followUp' ? 'Reopen Corrections and the Retest for this student' : 'Give this student longer for Corrections and the Retest',
      detail: 'Sets a closing time for this student only. It can only give them longer than the class has.',
    });
  }
  // A student who missed the Test has no released Test, so the two retest
  // controls below (which wait for one) would never be offered to them.
  if (row.missedTest && retest.state !== 'released') {
    actions.push(controls.retestDisabled
      ? { key: 'unlockRetest', action: 'unlockRetest', label: 'Reopen retest', detail: 'This student can take the Retest again.' }
      : { key: 'disableRetest', action: 'disableRetest', label: 'Close retest', detail: 'This student can no longer retest. With no Test and no Retest, no grade is recorded unless you set one.', confirm: true });
  }
  /*
   * Waiving Review (or finishing it) before any Test session exists leaves the
   * student at the Test stage with nothing to enter: their card says "Your
   * teacher has not opened the secure test session yet." The class-wide button
   * fixes it but is a screen away from the row, so the row offers it for this
   * student. It is the same callable, scoped to one student; the server still
   * checks they are in the assignment's audience and re-runs preflight.
   */
  if (!test.examSessionId && (controls.reviewWaived || stage === 'test')) {
    actions.push({
      key: 'openTest',
      kind: 'openSession',
      label: 'Open this student\'s Test session',
      detail: 'Issues this student\'s secure Test now so they can start it.',
    });
  }
  if (controls.reviewWaived && !['inProgress', 'submitted', 'released'].includes(test.state)) {
    actions.push({ key: 'requireReview', action: 'requireReview', label: 'Require Review', detail: 'Review must be finished again before the Test.' });
  }
  const fewerItems = fewerItemsAction(row);
  if (fewerItems) actions.push(fewerItems);
  if (stage === 'corrections') {
    actions.push({ key: 'waiveCorrections', action: 'waiveCorrections', label: 'Waive corrections', detail: 'Opens the retest now without corrections.' });
  }
  if (testReleased && (controls.correctionsWaived || !controls.requireCorrections) && !retest.examSessionId) {
    actions.push({ key: 'requireCorrections', action: 'requireCorrections', label: 'Require corrections', detail: 'Corrections must be finished before the retest.' });
  }
  if (testReleased && !retest.examSessionId && (stage === 'passed' || stage === 'corrections' || stage === 'retestClosed')) {
    actions.push({ key: 'unlockRetest', action: 'unlockRetest', label: 'Unlock retest', detail: stage === 'passed' ? 'Gives a passing student a retest. It can only raise the grade, to the cap.' : 'Opens the retest now.' });
  }
  if (testReleased && !controls.retestDisabled && retest.state !== 'released' && stage !== 'passed') {
    actions.push({ key: 'disableRetest', action: 'disableRetest', label: 'Close retest', detail: 'This student can no longer retest; the recorded grade stands.', confirm: true });
  }
  if (test.examSessionId) {
    actions.push({
      key: 'resetTest',
      action: 'resetSecureSession',
      stage: 'test',
      label: 'Reset Test session',
      detail: test.state === 'released'
        ? 'Discards the released Test score and issues a new Test with different questions.'
        : test.state === 'inProgress'
          ? 'Ends the Test this student is taking now and issues a new one.'
          : 'Issues a new Test with different questions.',
      confirm: true,
    });
  }
  if (retest.examSessionId) {
    actions.push({ key: 'resetRetest', action: 'resetSecureSession', stage: 'retest', label: 'Reset Retest session', detail: 'Discards this retest and issues a new one.', confirm: true });
  }
  // Once the Retest is turned in, the same panel also says what it showed (TC02).
  const retestTurnedIn = ['submitted', 'released'].includes(retest.state);
  if (testReleased) actions.push({ key: 'plans', kind: 'plans', label: retestTurnedIn ? 'View plans and what the Retest showed' : 'View correction and retest plans' });
  // A student who missed the Test sat the Retest in its place: no released Test, so
  // no plans to view, but what the Retest showed is read the same way (TC02).
  else if (row.missedTest && retestTurnedIn) actions.push({ key: 'plans', kind: 'plans', label: 'View what the Retest showed' });
  actions.push(adjustGradeAction(row));
  return actions;
};

/*
 * A grade set by hand is offered for every student: it is how a teacher uses
 * the Review score, or the Retest's actual score, for this assessment. The
 * panel names the sources and what each would record before anything is saved.
 */
function adjustGradeAction(row) {
  return {
    key: 'adjustGrade',
    kind: 'adjustGrade',
    label: row.gradeAdjustment ? 'Change or remove the grade you set' : 'Set this grade by hand',
    detail: row.gradeAdjustment
      ? 'You set this student\'s recorded grade. Change where it comes from, or remove it to return to the grade rule.'
      : 'Record the Review score, the actual Retest score, or a grade you enter. The secure scores are kept as they are, and the change is logged.',
  };
}
