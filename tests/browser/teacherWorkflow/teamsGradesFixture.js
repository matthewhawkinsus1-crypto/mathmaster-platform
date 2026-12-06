/*
 * THE LESSONS BEHIND "MY TEAMS GRADE" IN THE HARNESS — synthetic. Opt-in:
 * `&teamsGrades=…` (fakeMyTeamsGradesService.js answers the grades themselves).
 *
 * The contract's fixture (tests/platform/fixtures/myTeamsGrades.mjs) names the
 * MathMaster work behind each TEAMS grade. Two of those grades are reopened
 * in the marking period's "fix your grade" window, and a reopened assignment
 * is one a student can open and work on again. So Algebra II — Period 3 gets
 * the two lessons those grades name, as the reopen leaves them:
 *
 *   a-teams-slope  a lesson due six days ago whose last day is now the end of
 *                  the window (nine days out): open again, and late.
 *                  910002 did its Classwork and never its Practice: the
 *                  missing work.
 *   a-teams-unit3  a review due eight days ago, open again the same way;
 *                  910002 missed most of what they answered, and left its
 *                  Practice undone.
 *
 * `&teamsGrades=closed` is the same school after the window: both lessons are
 * past their last day, and nothing says "reopened".
 *
 * All invented. Nothing here reaches a Firebase project.
 */
export const TEAMS_SLOPE_LESSON_ID = 'a-teams-slope';
export const TEAMS_SLOPE_LESSON_TITLE = 'Slope from Two Points — Lesson 6';
export const TEAMS_UNIT3_LESSON_ID = 'a-teams-unit3';
export const TEAMS_UNIT3_LESSON_TITLE = 'Unit 3 Review: Linear Functions';
export const TEAMS_GRADES_STUDENT_ID = '910002';
export const TEAMS_GRADES_CLASS_ID = 'c-alg2-p3';
/** When the harness's Late Passes end: nine days on, at 11:59 pm school time. */
export const TEAMS_LATE_PASS_ENDS = (now) => {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now + 9 * 24 * 60 * 60 * 1000));
  // 11:59:59 pm Chicago is 05:59:59 the next day in UTC in winter (CST, UTC-6).
  return new Date(Date.parse(`${day}T23:59:59.999-06:00`)).toISOString();
};

const DAY = 24 * 60 * 60 * 1000;
const correct = { status: 'correct', totalAttempts: 1, timeSpent: 40 };
const missed = { status: 'expired', partialCredit: 0, totalAttempts: 3, timeSpent: 90 };

/**
 * `lesson` is the fixture's own lesson builder (fixture.js), so these two are
 * built exactly as every other lesson of the school is.
 */
export const addTeamsGradesScenario = ({ fixture, now, lesson, mode }) => {
  // The window's last day, or five days ago once it has closed.
  // `passes` and `passesBuy` ("With your passes", teamsPassesJourneys.mjs) are `latePass` too.
  const withPasses = mode === 'latePass' || mode === 'passes' || mode === 'passesBuy';
  const lastDay = mode === 'closed' || withPasses ? now - 5 * DAY : now + 9 * DAY;
  // `latePass`: the student holds two Late Passes from the owner's grant,
  // ending in nine days (latePassStepJourneys.mjs).
  // `passesBuy`: 150 Class Points, enough for one Practice Pass.
  if (mode === 'passesBuy') {
    const classId = fixture[`grades/${TEAMS_GRADES_STUDENT_ID}`]?.classId || TEAMS_GRADES_CLASS_ID;
    // classPoints.mjs accountId (it loads node:crypto, so not imported here).
    fixture[`classPointAccounts/${TEAMS_GRADES_STUDENT_ID.length}:${TEAMS_GRADES_STUDENT_ID}:${classId}`] = {
      studentId: TEAMS_GRADES_STUDENT_ID, classId, balance: 150, lifetimeEarned: 150, lifetimeSpent: 0, updatedAt: new Date(now - DAY).toISOString(),
    };
  }
  if (withPasses) {
    const classId = fixture[`grades/${TEAMS_GRADES_STUDENT_ID}`]?.classId || TEAMS_GRADES_CLASS_ID;
    [1, 2].forEach((slot) => {
      fixture[`rewardGrants/lpg_harness_${slot}`] = {
        rewardCode: 'latePass', category: 'pass', studentId: TEAMS_GRADES_STUDENT_ID, classId, status: 'available',
        source: { type: 'program', id: 'late-pass-2026-27-mp3' }, label: null, history: [],
        awardedAt: new Date(now - 2 * DAY).toISOString(), expiresAt: TEAMS_LATE_PASS_ENDS(now),
      };
    });
  }
  [
    lesson({ id: TEAMS_SLOPE_LESSON_ID, title: TEAMS_SLOPE_LESSON_TITLE, classIds: [TEAMS_GRADES_CLASS_ID], releaseMs: now - 9 * DAY, dueMs: now - 6 * DAY, lateMs: lastDay, instructionMs: now - 9 * DAY, folder: 'Algebra II' }),
    lesson({ id: TEAMS_UNIT3_LESSON_ID, title: TEAMS_UNIT3_LESSON_TITLE, classIds: [TEAMS_GRADES_CLASS_ID], releaseMs: now - 12 * DAY, dueMs: now - 8 * DAY, lateMs: lastDay, instructionMs: now - 12 * DAY, folder: 'Algebra II' }),
  ].forEach(({ id, ...data }) => { fixture[`assignments/${id}`] = data; });
  const path = `grades/${TEAMS_GRADES_STUDENT_ID}`;
  const grades = fixture[path];
  if (!grades) return fixture;
  fixture[path] = {
    ...grades,
    gradesByAssignment: {
      ...grades.gradesByAssignment,
      // Storage order of a lesson: Warm-Up 0, Classwork 1–2, Practice 3–4, exit ticket 5.
      [TEAMS_SLOPE_LESSON_ID]: { 1: correct, 2: correct },
      [TEAMS_UNIT3_LESSON_ID]: { 0: missed, 1: correct, 2: missed },
    },
  };
  return fixture;
};
