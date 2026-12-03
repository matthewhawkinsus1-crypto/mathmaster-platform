/*
 * WHICH WORK IS "UNDER REVIEW"? (owner 2026-12-03)
 *
 * A teacher marked a student's work on an assignment for academic-integrity
 * review, and has not closed that review. While it is open, the TEAMS sync
 * does not raise a lower grade typed into TEAMS for that student and
 * assignment (the target row's `holdRaise`, teamsSyncEngine.mjs). It changes
 * no grade, and it is not a finding.
 *
 * THE RECORD IS THE TEACHER'S OWN SUPPORT LOG (`studentSupportEvents`), which
 * is append-only and which no student can read (firestore.rules). Nothing is
 * copied out of it into a second place that could drift: the server reads the
 * class's few review events each time it publishes the class's sync targets
 * (gradingFunctions.js writeTeamsSyncTargets) and works the answer out here.
 *
 *   opened by   kind integrityReview, stage teacherConfirmed, naming a
 *               student and an assignment ("Log integrity review" in the
 *               live monitor, "Log for review" in Student Support). The
 *               automatic "unusual response pattern" signal is not stored
 *               and opens nothing.
 *   closed by   any of these, at or after the mark:
 *               - a dismissal (kind signalDismissed, stage dismissed) for the
 *                 same student: of the same work session when both name one,
 *                 else of the same assignment. This is how the teacher's
 *                 screens pair them (studentSupportSignals.js
 *                 hasDismissedSignal);
 *               - a resolution (kind or stage resolved) that points at the
 *                 mark (teacherActionCenter.js resolutionReferences);
 *               - a confirmed consequence for the same student and
 *                 assignment (kind academicIntegrityIncident, written by
 *                 overrideStudentAssignmentGrade): the review has ended in a
 *                 decision, and the decision's own 0 is the row's `verdict`.
 *
 * Only ids leave this module: no note, summary, evidence, actor or name.
 * Pure; shared by the server and the tests.
 */
export const INTEGRITY_REVIEW_EVENT_KINDS = Object.freeze(['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident']);

const text = (value) => String(value ?? '').trim();
const timeOf = (event) => {
  const server = event?.createdAtServer;
  const millis = typeof server?.toMillis === 'function' ? server.toMillis() : NaN;
  if (Number.isFinite(millis)) return millis;
  const parsed = Date.parse(event?.createdAt || event?.recordedAt || '');
  return Number.isFinite(parsed) ? parsed : Number(event?.createdAtMs) || 0;
};
const references = (event) => [
  event?.resolvesEventId, event?.sourceEventId, event?.parentEventId,
  event?.evidence?.resolvesEventId, event?.evidence?.sourceEventId,
].map(text).filter(Boolean);

const isMark = (event) => text(event?.kind) === 'integrityReview' && !['dismissed', 'resolved', 'systemSignal'].includes(text(event?.stage));

/**
 * The open reviews among `events` (one class's support events of the kinds
 * above; others are ignored). Returns `[{ studentId, assignmentId }]`, one
 * per student and assignment, sorted.
 */
export const openIntegrityReviews = (events = []) => {
  const list = (Array.isArray(events) ? events : []).filter((event) => event && typeof event === 'object');
  const dismissals = list.filter((event) => text(event.kind) === 'signalDismissed' && text(event.stage) === 'dismissed');
  const resolved = new Set(list.filter((event) => text(event.kind) === 'resolved' || text(event.stage) === 'resolved').flatMap(references));
  const incidents = list.filter((event) => text(event.kind) === 'academicIntegrityIncident');
  const open = new Map();
  for (const mark of list.filter(isMark)) {
    const studentId = text(mark.studentId);
    const assignmentId = text(mark.assignmentId);
    // A mark that names no assignment can hold no assignment's grade.
    if (!studentId || !assignmentId) continue;
    const at = timeOf(mark);
    const sameStudentLater = (event) => text(event.studentId) === studentId && timeOf(event) >= at;
    const dismissed = dismissals.some((event) => sameStudentLater(event) && (
      text(mark.sessionKey) && text(event.sessionKey)
        ? text(event.sessionKey) === text(mark.sessionKey)
        : text(event.assignmentId) === assignmentId
    ));
    const decided = incidents.some((event) => sameStudentLater(event) && text(event.assignmentId) === assignmentId);
    if (dismissed || decided || (text(mark.id) && resolved.has(text(mark.id)))) continue;
    open.set(`${studentId}\n${assignmentId}`, { studentId, assignmentId });
  }
  return [...open.values()].sort((left, right) => left.studentId.localeCompare(right.studentId) || left.assignmentId.localeCompare(right.assignmentId));
};

/** The assignment of a sync target key `${classId}__${assignmentId}[__${section}]`. */
const assignmentOfTargetKey = (classId, key) => {
  const prefix = `${text(classId)}__`;
  const rest = text(key).startsWith(prefix) ? text(key).slice(prefix.length) : '';
  const section = /__(warmup|classwork|practice|dol)$/.exec(rest);
  return section ? rest.slice(0, -section[0].length) : rest;
};

/**
 * The class's targets with `holdRaise` as the open reviews say, on every
 * lesson section of the assignment (a mark names no section). Whatever a
 * browser sent in `holdRaise` is replaced: only the log decides. A row whose
 * 0 is a confirmed consequence (`verdict`) is never held: the decision wins.
 */
export const applyIntegrityReviewHolds = ({ classId, targets = [], reviews = [] }) => {
  const held = new Set(reviews.map((review) => `${text(review.studentId)}\n${text(review.assignmentId)}`));
  return targets.map((target) => {
    const assignmentId = assignmentOfTargetKey(classId, target?.key);
    return {
      ...target,
      rows: (target?.rows || []).map((row) => {
        const { holdRaise: _sent, ...rest } = row;
        return assignmentId && rest.verdict !== true && held.has(`${text(rest.studentId)}\n${assignmentId}`) ? { ...rest, holdRaise: true } : rest;
      }),
    };
  });
};
