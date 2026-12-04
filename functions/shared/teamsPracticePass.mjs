// THE PRACTICE PASS IN TEAMS (owner 2026-12-04, plan
// docs/plans/2026-12-04-student-teams-gradebook-next.md, phase 3).
//
// A used Practice Pass still EXCUSES Practice in MathMaster's own grade and in
// Google Classroom. In TEAMS it now puts a 100 on that Practice:
//
//   Practice sent as its own TEAMS assignment (`<class>__<assignment>__practice`)
//       the student gets a row with grade 100, marked `pass`, in place of
//       being listed as excused;
//   a lesson sent as one grade (`<class>__<assignment>`)
//       Practice counts as 100 inside that grade (`passGrade`, worked out by
//       the builder), and the row takes it only when it is higher.
//
// It happens here, when the class's sync targets are stored
// (gradingFunctions.js writeTeamsSyncTargets), and nowhere else: Grade
// Transfer's files, the canonical grade and Classroom never see a 100. Both
// ways of publishing (the teacher's "Send current grades" and the schedule)
// pass through that one place, and the class's switch is on a document only
// the server reads.
//
// WHAT NEVER HAPPENS
//   - a grade is never lowered: a pass row is 100, a `passGrade` is taken only
//     when it is above the row's own grade;
//   - a teacher's confirmed integrity zero is never replaced (`verdict`), and
//     the builder marks no pass on a Practice the teacher zeroed;
//   - while the teacher's integrity review of that student's work on that
//     assignment is open, the 100 waits: the student stays excused (or keeps
//     their own grade) until the review is closed;
//   - a browser cannot put `pass` on a row: only this module does.
//
// THE CLASS'S SWITCH, on teamsSyncClasses/{classId} (server-only):
//   practicePassGrade   'hundred' (the default) or 'excused' (as before
//                       2026-12-04: no numeric TEAMS row)
//   practicePassLimit   passes a student may use in one marking period
//                       (default 3; 0 means no limit)
//
// Pure: no Firestore, no clock.

const text = (value) => String(value ?? '').trim();

export const TEAMS_PRACTICE_PASS_GRADES = Object.freeze({ HUNDRED: 'hundred', EXCUSED: 'excused' });
export const TEAMS_PRACTICE_PASS_DEFAULT_GRADE = TEAMS_PRACTICE_PASS_GRADES.HUNDRED;
export const PRACTICE_PASS_DEFAULT_LIMIT = 3;
export const PRACTICE_PASS_MAX_LIMIT = 50;
/** The reason Grade Transfer gives a student a pass excused (gradeTransferModel.js). */
export const PRACTICE_PASS_EXCUSED_REASON = 'Practice Pass';
/** A pass whose 100 waits on the teacher's open integrity review. */
export const PRACTICE_PASS_WAITING_REASON = 'Practice Pass (the 100 waits for your integrity review)';

export class TeamsPracticePassError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TeamsPracticePassError';
  }
}
const fail = (message) => { throw new TeamsPracticePassError(message); };

/** What a used pass gives in TEAMS for this class: 'hundred' unless the teacher chose 'excused'. */
export const teamsPracticePassGrade = (classState = null) => (
  classState?.practicePassGrade === TEAMS_PRACTICE_PASS_GRADES.EXCUSED
    ? TEAMS_PRACTICE_PASS_GRADES.EXCUSED
    : TEAMS_PRACTICE_PASS_GRADES.HUNDRED
);

/** Passes a student may use in one marking period: a whole number, 0 for no limit, 3 when nothing valid is stored. */
export const practicePassLimit = (classState = null) => {
  const stored = classState?.practicePassLimit;
  return Number.isInteger(stored) && stored >= 0 && stored <= PRACTICE_PASS_MAX_LIMIT ? stored : PRACTICE_PASS_DEFAULT_LIMIT;
};

/** The class's settings as the teacher's screen reads them. */
export const teamsPracticePassState = (classState = null) => ({
  grade: teamsPracticePassGrade(classState),
  limit: practicePassLimit(classState),
  at: text(classState?.practicePassUpdatedAt) || null,
});

/**
 * A teacher's change: `{ grade?, limit? }`, at least one. `grade` is
 * 'hundred' or 'excused'; `limit` is a whole number from 0 (no limit) to 50.
 * Answers only the fields to store.
 */
export const normalizeTeamsPracticePassRequest = (input = {}) => {
  const next = {};
  if (input?.grade !== undefined && input?.grade !== null) {
    const grade = text(input.grade);
    if (!Object.values(TEAMS_PRACTICE_PASS_GRADES).includes(grade)) fail('Choose what a Practice Pass gives in TEAMS: 100, or excused.');
    next.practicePassGrade = grade;
  }
  if (input?.limit !== undefined && input?.limit !== null) {
    const limit = Number(input.limit);
    if (!Number.isInteger(limit) || limit < 0 || limit > PRACTICE_PASS_MAX_LIMIT) fail(`Passes per marking period is a whole number from 0 (no limit) to ${PRACTICE_PASS_MAX_LIMIT}.`);
    next.practicePassLimit = limit;
  }
  if (!Object.keys(next).length) fail('Nothing to change.');
  return next;
};

/** `{ assignmentId, section }` of a lesson target key, or null (another class's, or no lesson). */
const lessonOfTargetKey = (classId, key) => {
  const prefix = `${text(classId)}__`;
  const raw = text(key);
  if (!text(classId) || !raw.startsWith(prefix) || raw.includes('__makeup:')) return null;
  const rest = raw.slice(prefix.length);
  const section = /__(warmup|classwork|practice|dol)$/.exec(rest);
  const assignmentId = section ? rest.slice(0, -section[0].length) : rest;
  return assignmentId ? { assignmentId, section: section ? section[1] : '' } : null;
};

/**
 * The class's targets as they are stored, with each active pass applied.
 *
 *   targets  normalized (teamsSyncServer.mjs normalizeTeamsTargets). The
 *            builder's marks are read and removed whatever the switch says:
 *            `pass: true` on an excused student of a Practice target, and
 *            `passGrade` on a row of a lesson sent as one grade.
 *   reviews  the class's open integrity reviews (integrityReviewHolds.mjs)
 *
 * Answers `{ targets, hundreds, raised, waiting }`: rows that became 100,
 * whole-lesson grades raised, and passes waiting on a review.
 */
export const applyTeamsPracticePassGrades = ({ classId = '', classState = null, targets = [], reviews = [] } = {}) => {
  const hundred = teamsPracticePassGrade(classState) === TEAMS_PRACTICE_PASS_GRADES.HUNDRED;
  const underReview = new Set((reviews || []).map((review) => `${text(review?.studentId)}\n${text(review?.assignmentId)}`));
  const report = { hundreds: 0, raised: 0, waiting: 0 };
  const out = (targets || []).map((target) => {
    const lesson = lessonOfTargetKey(classId, target?.key);
    const reviewing = (studentId) => Boolean(lesson) && underReview.has(`${text(studentId)}\n${lesson.assignmentId}`);
    const marked = (target?.rows || []).some((row) => row?.passGrade !== undefined || row?.pass !== undefined || row?.passFrom !== undefined || row?.passWaiting !== undefined)
      || (target?.excused || []).some((entry) => entry?.pass !== undefined);
    if (!marked) return target;

    // A LESSON SENT AS ONE GRADE: Practice at 100 inside it, when that is higher.
    const rows = (target.rows || []).map((row) => {
      // Whatever arrived under the names only this module writes is dropped.
      const { passGrade, pass: _pass, passFrom: _from, passWaiting: _waiting, ...own } = row;
      const higher = Number.isInteger(passGrade) && passGrade <= 100 && passGrade > own.grade;
      if (!hundred || !lesson || lesson.section !== '' || !higher || own.verdict === true) return own;
      if (reviewing(own.studentId)) { report.waiting += 1; return { ...own, passWaiting: passGrade }; }
      report.raised += 1;
      return { ...own, grade: passGrade, pass: true, passFrom: own.grade };
    });

    // PRACTICE AS ITS OWN TEAMS ASSIGNMENT: 100 in place of "excused".
    const graded = new Set(rows.map((row) => text(row.sisStudentId)));
    const excused = [];
    (target.excused || []).forEach((entry) => {
      const { pass, ...person } = entry;
      const sis = text(person.sisStudentId);
      // A Practice the teacher zeroed is never a 100, whatever else is marked.
      if (!hundred || pass !== true || person.verdict === true || !lesson || lesson.section !== 'practice' || !sis || graded.has(sis)) { excused.push(person); return; }
      if (reviewing(person.studentId)) { report.waiting += 1; excused.push({ ...person, reason: PRACTICE_PASS_WAITING_REASON }); return; }
      report.hundreds += 1;
      graded.add(sis);
      rows.push({ studentId: text(person.studentId), sisStudentId: sis, grade: 100, pass: true });
    });
    return { ...target, rows, excused };
  });
  return { targets: out, ...report };
};

/*
 * "WILL A PASS HERE CHANGE MY TEAMS GRADE?" The student's wallet asks before
 * a pass is used, so one is not spent where it does nothing. The answer is a
 * yes or no about the student's own class and one assignment, read from the
 * class's sync settings: no other student's data is in it.
 */
export const PRACTICE_PASS_TEAMS_EFFECTS = Object.freeze({
  HUNDRED: 'hundred',
  NOT_LINKED: 'not-linked',
  EXCUSED: 'excused',
  NOT_COUNTED: 'not-counted',
});
const EFFECT_SENTENCES = Object.freeze({
  hundred: 'In TEAMS this Practice will count as 100.',
  'not-linked': 'Your class does not send grades to TEAMS from MathMaster yet, so a pass will not change your TEAMS grade.',
  excused: 'In your class a pass excuses Practice. It does not put a 100 in TEAMS.',
  'not-counted': 'This Practice does not count in TEAMS. A pass here will not change your TEAMS grade.',
});

const routePost = (routes, key) => {
  const post = routes && typeof routes === 'object' ? routes[key]?.post : '';
  return post === 'zero' || post === 'none' ? post : '';
};

/** `{ effect, counts, sentence }` for one assignment's Practice in this class. */
export const practicePassTeamsEffect = ({ classId = '', classState = null, assignmentId = '' } = {}) => {
  const answer = (effect) => ({ effect, counts: effect === PRACTICE_PASS_TEAMS_EFFECTS.HUNDRED, sentence: EFFECT_SENTENCES[effect] });
  const state = classState && typeof classState === 'object' ? classState : {};
  if (!Array.isArray(state.sections) || !state.sections.length) return answer(PRACTICE_PASS_TEAMS_EFFECTS.NOT_LINKED);
  if (teamsPracticePassGrade(state) === TEAMS_PRACTICE_PASS_GRADES.EXCUSED) return answer(PRACTICE_PASS_TEAMS_EFFECTS.EXCUSED);
  // Practice as its own TEAMS assignment, or the lesson as one grade: either
  // key may be the one the class publishes, so both are asked.
  const keys = [`${text(classId)}__${text(assignmentId)}__practice`, `${text(classId)}__${text(assignmentId)}`];
  const removed = state.removals && typeof state.removals === 'object' ? state.removals : {};
  const chosen = state.selection?.mode === 'chosen' && Array.isArray(state.selection.targetKeys) ? new Set(state.selection.targetKeys.map(text)) : null;
  // Not sent, #Count 0 (a make-up that never counts), removed from TEAMS, or
  // left out of what the teacher syncs.
  const silent = keys.some((key) => routePost(state.routes, key) || removed[key]) || (chosen !== null && !keys.some((key) => chosen.has(key)));
  return answer(silent ? PRACTICE_PASS_TEAMS_EFFECTS.NOT_COUNTED : PRACTICE_PASS_TEAMS_EFFECTS.HUNDRED);
};
