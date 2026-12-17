// THE NEUTRAL PASS RECORD: a trip out of the room, in words any hall pass
// system uses (docs/plans/2026-12-16-restroom-pass-district-design.md, section
// 5.1; the owner's decision 4: "give each pass a neutral record (who, from, to,
// start, end, approver, status)").
//
// It is what a connected hall pass system would receive, one way, through the
// connector layer's `hallPass` slot (section 5.2). Nothing sends it yet: the
// slot, the outbox and the drain are later build steps, and every district's
// hall pass connector is "none".
//
// Built from a pass request by one pure function. It is tied to nothing on a
// screen: no line, no tokens, no place in line, no tier, no weekly count, no
// Not now, no "no limits apply" mark, no pause, no words. A change to its fields
// is a new version (HALL_PASS_RECORD_VERSION), never a quiet edit, as the
// rostering contract does (rosterContract.mjs).
//
// Pure and shared. It imports nothing.

export const HALL_PASS_RECORD_VERSION = 1;

/** Where a pass stands, in the neutral record's words. */
export const HALL_PASS_STATUSES = Object.freeze(['active', 'ended', 'endedUnconfirmed', 'cancelled']);

/** The request's status -> the neutral record's (design 4.2 and 5.1). */
const STATUS_OF_REQUEST = Object.freeze({
  out: 'active',
  backClaimed: 'active',
  back: 'ended',
  notMarkedBack: 'endedUnconfirmed',
  left: 'cancelled',
  closedAtBell: 'cancelled',
  closedAtWindowEnd: 'cancelled',
});

/** The fields a record carries, in order. `emergency` only for a connector that declares it needs it (the audit's F11). */
export const HALL_PASS_RECORD_FIELDS = Object.freeze(['contract', 'passId', 'district', 'school', 'who', 'from', 'to', 'start', 'end', 'approver', 'status', 'emergency']);

export class HallPassRecordError extends Error {
  constructor(message) {
    super(message);
    this.name = 'HallPassRecordError';
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const isoOf = (value) => {
  if (value === null || value === undefined) return null;
  const date = typeof value?.toDate === 'function' ? value.toDate() : value instanceof Date ? value : Number.isFinite(value) ? new Date(value) : new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new HallPassRecordError('A pass time is not a time.');
  return date.toISOString();
};

/**
 * The neutral record for one pass request.
 *
 * `request` is the stored pass record (restroomPassRequests, design 4.2): its id, district, school, classId,
 * period, studentId, kind, status, approvedAt, clearedAt or backClaimedAt, and approvedBy. A request that never
 * became a pass (still waiting) has no neutral record: there is no trip to tell anyone about.
 *
 * `connector` says what the connected system declared it needs: `{ emergencyFlag }` (false by default). Without
 * it an emergency is sent as an ordinary pass, approved by the class's teacher (`classTeacherEmail`), so it
 * shows neither by a flag nor by its approver.
 */
export const neutralPassRecord = (request, { connector = {}, classTeacherEmail = '' } = {}) => {
  if (!request || typeof request !== 'object') throw new HallPassRecordError('A neutral pass record needs the pass request.');
  const passId = text(request.id);
  const district = text(request.district);
  const studentId = text(request.studentId);
  const classId = text(request.classId);
  if (!passId || !district || !studentId || !classId) throw new HallPassRecordError('A pass request needs its id, district, student and class.');
  const status = STATUS_OF_REQUEST[request.status];
  // A request still waiting, or closed before anyone let the student go: no trip, so no record.
  if (!status || request.approvedAt === null || request.approvedAt === undefined) return null;
  const emergency = request.kind === 'emergency';
  const sendEmergency = connector?.emergencyFlag === true;
  const approverEmail = emergency && !sendEmergency ? text(classTeacherEmail) : text(request.approvedBy);
  const approver = emergency && sendEmergency ? { kind: 'none' } : { kind: 'teacher', email: approverEmail.toLowerCase() };
  if (approver.kind === 'teacher' && !approver.email) throw new HallPassRecordError('A pass record needs the teacher who let the student go.');
  const end = status === 'ended' ? isoOf(request.backClaimedAt ?? request.clearedAt) : null;
  const record = {
    contract: HALL_PASS_RECORD_VERSION,
    passId,
    district,
    school: text(request.school),
    who: { id: studentId },
    from: { kind: 'class', classId, period: text(request.period) },
    to: { kind: 'restroom' },
    start: isoOf(request.approvedAt),
    end,
    approver,
    status,
  };
  if (sendEmergency) record.emergency = emergency;
  return Object.freeze(record);
};
