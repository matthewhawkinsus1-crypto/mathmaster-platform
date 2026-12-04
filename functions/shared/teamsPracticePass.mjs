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

/*
 * A PASS'S RAISE IS NEVER TAKEN BACK DOWN (review of #690, 2026-12-04).
 * Each grade a pass gives is recorded on the class document, the way the
 * make-up rules record theirs (teamsMakeupRules.mjs makeupRaised):
 *
 *   passRaised["<targetKey>"]["<studentId>"] = { g, b, at }
 *       g   the grade the pass gave (100, or the lesson's grade with Practice at 100)
 *       b   the student's TEAMS grade there before the pass, from the class's
 *           stored gradebook copy (null: blank, or not read)
 *       at  when it was given
 *
 * and every publish stores the higher of that and the student's grade. So the
 * grade stays when an integrity review opens later, when the class is
 * switched to "excused", and when a browser that has not been reloaded
 * publishes without the pass marks. Only two things change it:
 *
 *   - a confirmed integrity zero: the zero wins, and the record goes;
 *   - the teacher undoes the use (undoPracticePassRedemption writes
 *     passUndone["<classId>__<assignmentId>"]["<studentId>"] = when): the
 *     record becomes `{ f: b }`, a floor at the TEAMS grade the student had
 *     before the pass, so the undo never leaves them below it. With no TEAMS
 *     grade before, the record goes and the student's own grade counts.
 *
 * A NEW 100 IS GIVEN ONLY ONCE THE LESSON HAS CLOSED. On an open lesson a
 * passed student stays excused (or keeps their score so far): an early 100,
 * sent at #Count 0, could not be told apart from a provisional score, and if
 * the student were excused before the close it would be cleared, or hold the
 * whole lesson's #Count at 0 where TEAMS cannot clear a cell.
 */
const RECORD_BYTES = 200000;
const isGrade = (value) => Number.isInteger(value) && value >= 0 && value <= 100;
const asMap = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

/** The record as stored, cleaned: `{ [targetKey]: { [studentId]: { g, b, at } | { f } } }`. */
export const teamsPracticePassRaisedState = (classState = null) => {
  const out = {};
  Object.entries(asMap(classState?.passRaised)).forEach(([targetKey, students]) => {
    const kept = Object.entries(asMap(students)).flatMap(([studentId, entry]) => {
      if (!text(studentId) || !entry || typeof entry !== 'object') return [];
      if (isGrade(entry.g)) return [[studentId, { g: entry.g, b: isGrade(entry.b) ? entry.b : null, at: text(entry.at) }]];
      if (isGrade(entry.f)) return [[studentId, { f: entry.f }]];
      return [];
    });
    if (text(targetKey) && kept.length) out[targetKey] = Object.fromEntries(kept);
  });
  return out;
};

const lessonKeyOf = (classId, lesson) => `${text(classId)}__${lesson.assignmentId}`;
const undoneAt = (classState, classId, lesson, studentId) => text(asMap(asMap(classState?.passUndone)[lessonKeyOf(classId, lesson)])[studentId]);

// Whether this publish may give a pass a NEW grade on this target (closed, the
// class gives 100, and the builder marked a pass there).
const offersNew = (target, lesson, hundred) => hundred && target?.closed === true && Boolean(lesson) && (
  (lesson.section === '' && (target.rows || []).some((row) => row?.passGrade !== undefined))
  || (lesson.section === 'practice' && (target.excused || []).some((entry) => entry?.pass === true))
);

/**
 * The linked sections whose stored gradebook copy the publish must read, so a
 * new pass can record the TEAMS grade the student had before it (`b`): all of
 * them when a closed target holds a pass not yet on record, else none.
 */
export const teamsPracticePassCopySections = ({ classId = '', classState = null, targets = [] } = {}) => {
  const hundred = teamsPracticePassGrade(classState) === TEAMS_PRACTICE_PASS_GRADES.HUNDRED;
  const record = teamsPracticePassRaisedState(classState);
  const pending = (targets || []).some((target) => {
    const lesson = lessonOfTargetKey(classId, target?.key);
    if (!offersNew(target, lesson, hundred)) return false;
    const mine = record[text(target.key)] || {};
    const marked = [...(target.rows || []).filter((row) => row?.passGrade !== undefined), ...(target.excused || []).filter((entry) => entry?.pass === true)];
    return marked.some((entry) => !isGrade(mine[text(entry.studentId)]?.g));
  });
  return pending ? (Array.isArray(classState?.sections) ? classState.sections : []).map((entry) => text(entry?.sectionRef)).filter(Boolean) : [];
};

// The student's TEAMS grade on a target's assignment, from the stored copies.
const teamsGradeBefore = ({ classState, copies, targetKey, sisStudentId }) => {
  for (const [sectionRef, copy] of Object.entries(asMap(copies))) {
    const ledgerKey = `${text(targetKey)}@${text(sectionRef)}`;
    const columnId = text(asMap(classState?.columnMap)[ledgerKey]) || text(asMap(classState?.matches)[ledgerKey]?.columnId);
    if (!columnId || !Array.isArray(copy?.students)) continue;
    const row = copy.students.find((entry) => text(entry?.sis) === text(sisStudentId));
    const value = row?.grades?.[columnId];
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.min(100, Math.round(value)));
  }
  return null;
};

/**
 * The class's targets as they are stored, with each pass applied.
 *
 *   targets  normalized (teamsSyncServer.mjs normalizeTeamsTargets). The
 *            builder's marks are read and removed whatever the switch says:
 *            `pass: true` on an excused student of a Practice target, and
 *            `passGrade` on a row of a lesson sent as one grade.
 *   reviews  the class's open integrity reviews (integrityReviewHolds.mjs)
 *   copies   { [sectionRef]: gradebook copy } for teamsPracticePassCopySections
 *   at       now, as an ISO string (this module has no clock)
 *
 * Answers `{ targets, hundreds, raised, waiting, kept, recordFull,
 * passRaised, passRaisedChanged }`: rows that became 100, whole-lesson grades
 * raised, passes waiting on a review, grades held up by the record, new
 * passes not given because the record is full, and the record to store when
 * it changed.
 */
export const applyTeamsPracticePassGrades = ({ classId = '', classState = null, targets = [], reviews = [], copies = {}, at = '' } = {}) => {
  const hundred = teamsPracticePassGrade(classState) === TEAMS_PRACTICE_PASS_GRADES.HUNDRED;
  const underReview = new Set((reviews || []).map((review) => `${text(review?.studentId)}\n${text(review?.assignmentId)}`));
  const report = { hundreds: 0, raised: 0, waiting: 0, kept: 0, recordFull: 0 };
  const record = teamsPracticePassRaisedState(classState);
  let changed = false;
  let bytes = JSON.stringify(record).length;
  const forget = (targetKey, studentId) => {
    if (!record[targetKey]?.[studentId]) return;
    const { [studentId]: _gone, ...rest } = record[targetKey];
    if (Object.keys(rest).length) record[targetKey] = rest; else delete record[targetKey];
    changed = true;
  };
  const remember = (targetKey, studentId, entry) => {
    const before = record[targetKey]?.[studentId];
    const cost = JSON.stringify(entry).length + studentId.length + 6 - (before ? JSON.stringify(before).length + studentId.length + 6 : 0) + (record[targetKey] ? 0 : targetKey.length + 6);
    if (bytes + cost > RECORD_BYTES) return false;
    bytes += cost;
    record[targetKey] = { ...record[targetKey], [studentId]: entry };
    changed = true;
    return true;
  };

  const out = (targets || []).map((target) => {
    const key = text(target?.key);
    const lesson = lessonOfTargetKey(classId, key);
    const marked = (target?.rows || []).some((row) => row?.passGrade !== undefined || row?.pass !== undefined || row?.passFrom !== undefined || row?.passWaiting !== undefined || row?.passUndone !== undefined)
      || (target?.excused || []).some((entry) => entry?.pass !== undefined);
    if (!marked && !record[key]) return target;
    // Not this class's lesson: the marks are dropped, and nothing is given.
    if (!lesson) {
      return {
        ...target,
        rows: (target.rows || []).map(({ passGrade: _g, pass: _p, passFrom: _f, passWaiting: _w, passUndone: _u, ...own }) => own),
        excused: (target.excused || []).map(({ pass: _p, ...person }) => person),
      };
    }
    const reviewing = (studentId) => underReview.has(`${text(studentId)}\n${lesson.assignmentId}`);
    // What the record holds for a student now, after an undo the teacher made since.
    const keptFor = (studentId) => {
      const entry = record[key]?.[studentId];
      if (!entry) return null;
      const undone = undoneAt(classState, classId, lesson, studentId);
      if (isGrade(entry.g) && undone && undone > entry.at) {
        if (isGrade(entry.b)) { record[key][studentId] = { f: entry.b }; changed = true; } else forget(key, studentId);
        return record[key]?.[studentId] || null;
      }
      return entry;
    };
    const keptGrade = (entry) => (entry ? (isGrade(entry.g) ? entry.g : entry.f) : null);
    // A new pass on record (false: the record is full, and nothing is given).
    const give = (studentId, sisStudentId, grade) => {
      const entry = record[key]?.[studentId];
      if (isGrade(entry?.g) && entry.g >= grade) return true;
      const b = isGrade(entry?.f) ? entry.f : teamsGradeBefore({ classState, copies, targetKey: key, sisStudentId });
      if (remember(key, studentId, { g: grade, b, at: text(at) })) return true;
      report.recordFull += 1;
      return false;
    };
    const mark = (own, grade, entry) => (isGrade(entry?.f) && !isGrade(entry?.g)
      ? { ...own, grade, pass: true, passUndone: true, ...(Number.isInteger(own.grade) ? { passFrom: own.grade } : {}) }
      : { ...own, grade, pass: true, ...(Number.isInteger(own.grade) ? { passFrom: own.grade } : {}) });

    // ROWS: a lesson sent as one grade takes Practice at 100 inside it, when
    // that is higher; any row is held up to what the record keeps.
    const rows = (target.rows || []).map((row) => {
      // Whatever arrived under the names only this module writes is dropped.
      const { passGrade, pass: _pass, passFrom: _from, passWaiting: _waiting, passUndone: _undone, ...own } = row;
      const studentId = text(own.studentId);
      // The teacher's integrity decision wins over any pass, kept ones too.
      if (own.verdict === true) { forget(key, studentId); return own; }
      let entry = keptFor(studentId);
      const offered = hundred && lesson.section === '' && Number.isInteger(passGrade) && passGrade <= 100 && passGrade > own.grade;
      if (offered && target.closed === true) {
        if (reviewing(studentId) && !(keptGrade(entry) >= passGrade)) {
          report.waiting += 1;
          const kept = keptGrade(entry);
          return kept > own.grade ? { ...mark(own, kept, entry), passWaiting: passGrade } : { ...own, passWaiting: passGrade };
        }
        if (give(studentId, own.sisStudentId, passGrade)) { entry = record[key][studentId]; report.raised += 1; }
      }
      const kept = keptGrade(entry);
      if (isGrade(kept) && kept > own.grade) {
        if (!(offered && target.closed === true)) report.kept += 1;
        return mark(own, kept, entry);
      }
      return own;
    });

    // PRACTICE AS ITS OWN TEAMS ASSIGNMENT: 100 in place of "excused".
    const graded = new Set(rows.map((row) => text(row.studentId)));
    const excused = [];
    const asRow = (person, grade, entry) => {
      graded.add(text(person.studentId));
      rows.push(mark({ studentId: text(person.studentId), sisStudentId: text(person.sisStudentId) }, grade, entry));
    };
    (target.excused || []).forEach((item) => {
      const { pass, ...person } = item;
      const studentId = text(person.studentId);
      // A Practice the teacher zeroed is never a 100, whatever else is marked.
      if (person.verdict === true) { forget(key, studentId); excused.push(person); return; }
      if (!text(person.sisStudentId) || graded.has(studentId)) { excused.push(person); return; }
      let entry = keptFor(studentId);
      if (hundred && pass === true && lesson.section === 'practice' && target.closed === true && !(entry?.g >= 100)) {
        if (reviewing(studentId)) {
          if (isGrade(keptGrade(entry))) { report.kept += 1; asRow(person, keptGrade(entry), entry); return; }
          report.waiting += 1; excused.push({ ...person, reason: PRACTICE_PASS_WAITING_REASON }); return;
        }
        if (give(studentId, person.sisStudentId, 100)) { entry = record[key][studentId]; report.hundreds += 1; asRow(person, 100, entry); return; }
      }
      const kept = keptGrade(entry);
      if (isGrade(kept)) { report.kept += 1; asRow(person, kept, entry); return; }
      excused.push(person);
    });

    // NOTHING TURNED IN, after an undo: held at the TEAMS grade from before the pass.
    const unresolved = (target.unresolved || []).filter((person) => {
      const studentId = text(person?.studentId);
      if (graded.has(studentId)) return true;
      const entry = keptFor(studentId);
      const kept = keptGrade(entry);
      if (!isGrade(kept) || !text(person.sisStudentId)) return true;
      report.kept += 1;
      asRow(person, kept, entry);
      return false;
    });
    return { ...target, rows, excused, ...(target.unresolved ? { unresolved } : {}) };
  });
  return { targets: out, ...report, passRaised: record, passRaisedChanged: changed };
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
  // "Once it is closed": no 100 is sent while the lesson is open (review of #690).
  hundred: 'In TEAMS this Practice will count as 100 once it is closed.',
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
