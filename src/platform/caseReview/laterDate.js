/*
 * WHY A STUDENT'S LAST DAY TO TURN IN MOVED — FROM WHAT IS ON RECORD.
 *
 * A student's own `lateDueAt` is set by an attendance extension, a Late Pass,
 * ending a Late Pass early, or a teacher's extra time. The date alone does not
 * say which, so a report names a reason only when a record does:
 *
 *   events        grades/{sid}/assignmentOverrideEvents — what each change set
 *   grants        grades/{sid}/attendanceExtensionGrants, plus the stub
 *   rewardGrants  the redeemed Late Pass: when it was received and used
 *
 * With nothing on record the answer is `notRecorded`: a later last day was
 * set, and no reason.
 */
export const LATER_DATE_REASON = Object.freeze({
  ATTENDANCE: 'attendanceExtension',
  LATE_PASS: 'latePass',
  LATE_PASS_ENDED: 'latePassEnded',
  NOT_RECORDED: 'notRecorded',
});

const clean = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);
const millis = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const parsed = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const REASON_OF_KIND = Object.freeze({
  attendanceExtension: LATER_DATE_REASON.ATTENDANCE,
  latePass: LATER_DATE_REASON.LATE_PASS,
  latePassFinished: LATER_DATE_REASON.LATE_PASS_ENDED,
  teacherExtension: LATER_DATE_REASON.NOT_RECORDED,
});

/** The newest recorded change that left the last day where it is now. */
const settingEvent = (events, assignmentId, lateDueAtMs) => list(events)
  .filter((event) => clean(event?.assignmentId) === assignmentId && REASON_OF_KIND[event?.kind]
    && millis(event.after?.lateDueAt) === lateDueAtMs && millis(event.before?.lateDueAt) !== lateDueAtMs)
  .sort((a, b) => (Number(b.revision) || 0) - (Number(a.revision) || 0))[0] || null;

const redeemedLatePass = (rewardGrants, assignmentId) => list(rewardGrants)
  .filter((grant) => grant?.rewardCode === 'latePass' && grant.status === 'redeemed'
    && clean(grant.redemption?.targetId) === assignmentId)
  .sort((a, b) => (millis(b.redeemedAt) ?? 0) - (millis(a.redeemedAt) ?? 0))[0] || null;

/**
 * { extensionRecorded, extensionFinalAtMs, laterDate }
 *
 * `grants` are this assignment's attendance extension grants, oldest first.
 * `classFinalAtMs` is the class's own last day. `laterDate` is null when there
 * is nothing to say beyond the attendance extension itself.
 */
export const describeLaterDate = ({
  assignmentId, studentOverride = null, grants = [], events, rewardGrants, classFinalAtMs = null, finalAtMs = null,
} = {}) => {
  const id = clean(assignmentId);
  const current = millis(studentOverride?.lateDueAt) === null ? null : finalAtMs ?? millis(studentOverride.lateDueAt);
  const stored = millis(studentOverride?.lateDueAt);
  const extensionRecorded = grants.length > 0 || Boolean(studentOverride?.extension);
  const latestGrantFinal = grants.length ? millis(grants[grants.length - 1].finalAtMs) : null;
  const event = stored === null ? null : settingEvent(events, id, stored);
  const pass = redeemedLatePass(rewardGrants, id);

  let reason = null;
  if (stored !== null) {
    if (event) reason = REASON_OF_KIND[event.kind];
    else if (latestGrantFinal !== null) reason = latestGrantFinal === stored ? LATER_DATE_REASON.ATTENDANCE : LATER_DATE_REASON.NOT_RECORDED;
    // An extension from before the grant history: only its stub. It is the
    // reason only while the history and grants were read and show no Late Pass.
    else if (studentOverride.extension && events !== undefined && rewardGrants !== undefined && !pass) reason = LATER_DATE_REASON.ATTENDANCE;
    else reason = LATER_DATE_REASON.NOT_RECORDED;
  }

  const extensionFinalAtMs = reason === LATER_DATE_REASON.ATTENDANCE ? current : latestGrantFinal;
  const isLatePass = reason === LATER_DATE_REASON.LATE_PASS || reason === LATER_DATE_REASON.LATE_PASS_ENDED;
  const movedLater = current !== null && (classFinalAtMs === null || current > classFinalAtMs);
  const laterDate = isLatePass || (reason === LATER_DATE_REASON.NOT_RECORDED && movedLater)
    ? {
      reason,
      finalAtMs: current,
      receivedAtMs: isLatePass ? millis(pass?.awardedAt) : null,
      usedAtMs: isLatePass ? millis(pass?.redeemedAt) ?? (reason === LATER_DATE_REASON.LATE_PASS ? millis(event?.at) : null) : null,
      endedAtMs: reason === LATER_DATE_REASON.LATE_PASS_ENDED ? millis(event?.at) : null,
    }
    : null;
  return { extensionRecorded, extensionFinalAtMs, laterDate };
};

/** The short words a table puts beside the assignment. */
export const laterDateLabel = (laterDate) => {
  if (!laterDate) return '';
  return laterDate.reason === LATER_DATE_REASON.NOT_RECORDED ? 'Later last day set' : 'Late Pass';
};
