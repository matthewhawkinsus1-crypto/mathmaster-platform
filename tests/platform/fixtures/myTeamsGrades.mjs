/*
 * WHAT getMyTeamsGrades ANSWERS — synthetic, in the server's shape.
 *
 * The callable is live (functions/shared/myTeamsGrades.mjs;
 * docs/plans/2026-12-02-teams-gradebook-and-student-average.md, "Steps 3 to 5
 * as built"). This is its answer as data: one class in every state a student
 * can meet, with every name, score and date invented. Tests, render tests,
 * the browser harness and the screenshots all read it, so they describe the
 * same gradebook. The sentences the server writes (the disclaimers, why a
 * grade cannot be asked for, why there is nothing to show) are imported from
 * the server's own module, never retyped.
 * The server's own tests (tests/platform/myTeamsGrades.test.mjs) read its real
 * answers through the same client module these fixtures are read through.
 *
 *   { classes: [{
 *       classId, className, markingPeriod, asOf,
 *       average,                       // TEAMS's own; a number, or null
 *       projected: { value, shown, disclaimer },
 *       items: [{
 *         key, name, category,         // 'Daily' | 'Test'
 *         dueDate, max,
 *         score,                       // a number, a TEAMS code ('EX'), or null
 *         status,                      // graded | missing | turnedInNotInTeams |
 *                                      // notCountedYet | excused | notDueYet |
 *                                      // teacherCode
 *         counts,                      // in TEAMS's average now
 *         source,                      // 'mathmaster' | 'teams'
 *         open,                        // { assignmentId, section } | null
 *                                      // section: warmup | classwork | practice | dol | null
 *         makeup,                      // { assignmentId, section, kind, label } | null
 *         reopened,                    // null today (plan step 6 is not built);
 *                                      // { capPercent, until } once it is
 *         whatIf,                      // { min, max } | null
 *         impact,                      // points this is costing the estimate now
 *         sendRequest,                 // { canRequest, status, requestedAt, sentAt, reason }
 *       }],
 *   }] }
 *   or { classes: [], reason } when there is nothing to show.
 *
 * Every number here is one the SERVER would have worked out. Nothing in the
 * student app computes an average, a projection, a cap or an impact, and no
 * test may pass by recomputing one from these items.
 */

import { NOTHING_TO_SHOW, PROJECTED_DISCLAIMER, SEND_REASONS, WHAT_IF_DISCLAIMER } from '../../../functions/shared/myTeamsGrades.mjs';

const DAY = 86_400_000;
const pad = (value) => String(value).padStart(2, '0');
// A calendar day as TEAMS stores a due date ('2026-12-01'), `days` from `now`.
const dateKey = (now, days) => {
  const date = new Date(now + days * DAY);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const TEAMS_FIXTURE_NOW = Date.parse('2026-12-02T17:00:00Z');
export const TEAMS_FIXTURE_CLASS_ID = 'c-alg1-p1';
// The MathMaster work the items name. A browser harness passes the ids of its
// own synthetic school (`work`), so a button opens a lesson that is there.
export const TEAMS_FIXTURE_WORK = Object.freeze({
  unit3Test: 'a-unit3-test',
  slopeLesson: 'a-slope-lesson',
  equationsLesson: 'a-equations-lesson',
  zerosLesson: 'a-zeros-lesson',
  notebookMakeup: 'a-notebook-makeup',
  unit4Test: 'a-unit4-test',
});
// The server's own sentences.
export const TEAMS_FIXTURE_DISCLAIMER = PROJECTED_DISCLAIMER;
export const TEAMS_FIXTURE_WHAT_IF_DISCLAIMER = WHAT_IF_DISCLAIMER;
// "Lock it in" (`sendRequest`): the one reason the server ever gives on an
// item (the teacher decided the grade, or is reviewing it: never which), and
// a refusal at the press.
export const TEAMS_FIXTURE_NEEDS_REVIEW = SEND_REASONS.NEEDS_REVIEW;
export const TEAMS_FIXTURE_REFUSAL = SEND_REASONS.NOTHING_TO_SEND;
export const TEAMS_FIXTURE_NOT_LINKED = NOTHING_TO_SHOW.NOT_LINKED;
// Nothing to send and nothing to say: most grades.
const NO_SEND = Object.freeze({ canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: null });

const item = (fields) => ({
  category: 'Daily',
  max: 100,
  score: null,
  status: 'graded',
  counts: true,
  source: 'mathmaster',
  open: null,
  makeup: null,
  reopened: null,
  whatIf: null,
  // "Try any score" (owner 2026-12-04): the range the sandbox takes. This
  // hand-written class has none; myTeamsSteps.mjs is the class that does.
  sandbox: null,
  impact: 0,
  sendRequest: { ...NO_SEND },
  ...fields,
});

/** The item the server answers a "lock it in" request with: the same item, now requested. */
export const buildRequestedTeamsItem = (sent, { now = TEAMS_FIXTURE_NOW } = {}) => ({
  ...sent,
  sendRequest: { canRequest: false, status: 'requested', requestedAt: new Date(now).toISOString(), sentAt: null, reason: null },
});

/**
 * One student's Algebra I class, three weeks into a marking period, as the
 * server would answer on `now`. The reopen window (the marking period's
 * "fix your grade" days) is open: grades under 50 can be raised to 50.
 *
 * `sendRequest` ("lock it in") is on every item, in each of its states: one
 * the student can ask for (col-daily-7), one asked for (col-daily-3), one
 * sent (col-daily-1), one the teacher has to review, with the server's one
 * sentence (col-daily-10), and the rest with nothing to send and nothing to
 * say. `sendRequests: false` is an answer without the field.
 *
 * `reopenWindow` is plan step 6, which the server does not send yet: pass
 * `false` for the class as the live server answers it today.
 */
export const buildMyTeamsGradesFixture = ({
  now = TEAMS_FIXTURE_NOW,
  reopenWindow = true,
  sendRequests = true,
  classId = TEAMS_FIXTURE_CLASS_ID,
  className = 'Algebra I — Period 1',
  work = {},
} = {}) => {
  const ids = { ...TEAMS_FIXTURE_WORK, ...work };
  const ago = (minutes) => new Date(now - minutes * 60_000).toISOString();
  // The window's last day, a few days before report-card grades post.
  const until = dateKey(now, 9);
  const reopened = reopenWindow ? { capPercent: 50, until } : null;
  const answer = {
    classes: [{
      classId,
      className,
      markingPeriod: '3',
      asOf: new Date(now - 20 * 3600_000).toISOString(),
      average: 68,
      projected: { value: 61, shown: true, disclaimer: TEAMS_FIXTURE_DISCLAIMER },
      items: [
        // A Test below 50, costing the most: reopened, and a retest.
        item({
          key: 'col-test-1',
          name: 'Unit 3 Test: Linear Functions',
          category: 'Test',
          dueDate: dateKey(now, -8),
          score: 42,
          open: { assignmentId: ids.unit3Test, section: null },
          makeup: { assignmentId: ids.unit3Test, section: null, kind: 'retest', label: 'Retest' },
          reopened,
          whatIf: { min: 42, max: 70 },
          impact: 6.4,
        }),
        // Missing Daily work the student can still do: reopened, to 50.
        item({
          key: 'col-daily-4',
          name: '4. Practice: Slope from two points',
          dueDate: dateKey(now, -6),
          status: 'missing',
          open: { assignmentId: ids.slopeLesson, section: 'practice' },
          reopened,
          // A closed lesson earns nothing more except through a reopen.
          whatIf: reopenWindow ? { min: 0, max: 50 } : null,
          impact: 4.1,
        }),
        // Between 50 and 69: the make-up raises it, the reopen does not.
        item({
          key: 'col-daily-2',
          name: '2. Exit ticket: Two-step equations',
          dueDate: dateKey(now, -13),
          score: 60,
          open: { assignmentId: ids.equationsLesson, section: 'dol' },
          makeup: { assignmentId: ids.equationsLesson, section: 'dol', kind: 'recovery', label: 'DOL Recovery' },
          reopened: null,
          whatIf: { min: 60, max: 90 },
          impact: 1.2,
        }),
        // A grade the teacher typed into TEAMS by hand, below 70, with a
        // MathMaster make-up chosen for it.
        item({
          key: 'col-daily-5',
          name: 'Notebook check',
          dueDate: dateKey(now, -5),
          score: 55,
          source: 'teams',
          makeup: { assignmentId: ids.notebookMakeup, section: null, kind: 'assignment', label: 'Make-up: Organizing your notes' },
          whatIf: { min: 55, max: 100 },
          impact: 1.6,
        }),
        // Missing with nothing to open: a paper assignment only TEAMS knows.
        item({
          key: 'col-daily-6',
          name: 'Signed syllabus',
          dueDate: dateKey(now, -19),
          status: 'missing',
          source: 'teams',
          impact: 2.9,
        }),
        // Good grades: nothing to fix.
        item({
          key: 'col-daily-1',
          name: '1. Classwork: Two-step equations',
          dueDate: dateKey(now, -13),
          score: 95,
          open: { assignmentId: ids.equationsLesson, section: 'classwork' },
          // Asked for yesterday, and sent since.
          sendRequest: { canRequest: false, status: 'sent', requestedAt: ago(20 * 60), sentAt: ago(19 * 60), reason: null },
        }),
        item({
          key: 'col-daily-3',
          name: '3. Classwork: Slope from two points',
          dueDate: dateKey(now, -6),
          score: 88,
          open: { assignmentId: ids.slopeLesson, section: 'classwork' },
          // Asked for this morning; the teacher's next sync has not run yet.
          sendRequest: { canRequest: false, status: 'requested', requestedAt: ago(46), sentAt: null, reason: null },
        }),
        // Turned in on MathMaster; the teacher has not sent it to TEAMS yet.
        item({
          key: 'col-daily-7',
          name: '7. Practice: Zeros and intercepts',
          dueDate: dateKey(now, -1),
          status: 'turnedInNotInTeams',
          counts: false,
          open: { assignmentId: ids.zerosLesson, section: 'practice' },
          // Something to send, and not asked for yet.
          sendRequest: { ...NO_SEND, canRequest: true },
        }),
        // In TEAMS, and TEAMS is not counting it yet.
        item({
          key: 'col-daily-8',
          name: '8. Warm-Up: Zeros and intercepts',
          dueDate: dateKey(now, -1),
          score: 80,
          status: 'notCountedYet',
          counts: false,
          open: { assignmentId: ids.zerosLesson, section: 'warmup' },
        }),
        // Excused with a TEAMS code.
        item({
          key: 'col-daily-9',
          name: 'Field trip reflection',
          dueDate: dateKey(now, -10),
          score: 'EX',
          status: 'excused',
          counts: false,
          source: 'teams',
        }),
        // A lower grade typed into TEAMS by hand that the teacher is
        // reviewing: it cannot be asked for, and the server says only this.
        item({
          key: 'col-daily-10',
          name: '5. Practice: Graphing lines',
          dueDate: dateKey(now, -4),
          score: 75,
          open: { assignmentId: ids.slopeLesson, section: 'practice' },
          sendRequest: { ...NO_SEND, reason: TEAMS_FIXTURE_NEEDS_REVIEW },
        }),
        // Another code the teacher typed: shown as the code, never "excused".
        item({
          key: 'col-daily-11',
          name: 'Group poster',
          dueDate: dateKey(now, -3),
          score: 'INC',
          status: 'teacherCode',
          counts: false,
          source: 'teams',
        }),
        // The teacher's own TEAMS assignment that nobody has a grade in yet:
        // past due, and not missing.
        item({
          key: 'col-daily-12',
          name: 'Chapter 4 quiz',
          dueDate: dateKey(now, -2),
          status: 'notCountedYet',
          counts: false,
          source: 'teams',
        }),
        // Not due yet.
        item({
          key: 'col-test-2',
          name: 'Unit 4 Test: Systems of equations',
          category: 'Test',
          dueDate: dateKey(now, 6),
          status: 'notDueYet',
          counts: false,
          open: { assignmentId: ids.unit4Test, section: null },
          whatIf: { min: 0, max: 100 },
        }),
      ],
    }],
  };
  if (!sendRequests) answer.classes[0].items.forEach((entry) => { delete entry.sendRequest; });
  return answer;
};

/** The answer to a what-if: the same class, with what those scores would give. */
export const buildMyTeamsWhatIfFixture = ({ average = 74, ...options } = {}) => {
  const answer = buildMyTeamsGradesFixture(options);
  answer.classes[0].whatIf = { average, disclaimer: TEAMS_FIXTURE_WHAT_IF_DISCLAIMER };
  return answer;
};

/** A class TEAMS has been read for, with nothing graded yet. */
export const buildEmptyTeamsClassFixture = ({ now = TEAMS_FIXTURE_NOW, classId = TEAMS_FIXTURE_CLASS_ID, className = 'Algebra I — Period 1' } = {}) => ({
  classes: [{
    classId,
    className,
    markingPeriod: '3',
    asOf: new Date(now - 2 * 3600_000).toISOString(),
    average: null,
    projected: { value: null, shown: false, disclaimer: TEAMS_FIXTURE_DISCLAIMER },
    items: [],
  }],
});

/**
 * A student TEAMS shows no average for ("NG": no grades yet). The server
 * gives no projected average and no what-if, and still lists what is missing.
 */
export const buildNoAverageTeamsFixture = ({ now = TEAMS_FIXTURE_NOW, classId = TEAMS_FIXTURE_CLASS_ID, className = 'Algebra I — Period 1', work = {} } = {}) => {
  const ids = { ...TEAMS_FIXTURE_WORK, ...work };
  return {
    classes: [{
      classId,
      className,
      markingPeriod: '3',
      asOf: new Date(now - 3 * 3600_000).toISOString(),
      average: null,
      projected: { value: null, shown: false, disclaimer: TEAMS_FIXTURE_DISCLAIMER },
      items: [
        item({ key: 'col-daily-4', name: '4. Practice: Slope from two points', dueDate: dateKey(now, -6), status: 'missing', counts: false, open: { assignmentId: ids.slopeLesson, section: 'practice' } }),
        item({ key: 'col-daily-6', name: 'Signed syllabus', dueDate: dateKey(now, -19), status: 'missing', counts: false, source: 'teams' }),
        item({ key: 'col-daily-7', name: '7. Practice: Zeros and intercepts', dueDate: dateKey(now, -1), status: 'turnedInNotInTeams', counts: false, open: { assignmentId: ids.zerosLesson, section: 'practice' }, sendRequest: { ...NO_SEND, canRequest: true } }),
      ],
    }],
  };
};

/** Nothing to show, and the server's sentence for why. */
export const buildNothingToShowFixture = ({ reason = TEAMS_FIXTURE_NOT_LINKED } = {}) => ({ classes: [], reason });
