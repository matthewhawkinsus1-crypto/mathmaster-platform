// THE STUDENT APP'S READER OF getMyTeamsGrades, COPIED FOR THE SERVER'S TESTS.
//
// The client (src/platform/student/myTeamsGrades.js, in the student redesign
// that is not merged yet) drops anything malformed before a screen draws it.
// The server's tests read their answers through the same code, so an answer
// the client would drop a field from fails here. Copied from that file as of
// 2026-12-03, unchanged but for `reopenedOf` (see below). When the client is
// on main, import its own module in tests/platform/myTeamsGrades.test.mjs and
// delete this file.

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

export const TEAMS_ITEM_STATUS = Object.freeze({
  GRADED: 'graded',
  MISSING: 'missing',
  TURNED_IN_NOT_IN_TEAMS: 'turnedInNotInTeams',
  NOT_COUNTED_YET: 'notCountedYet',
  EXCUSED: 'excused',
  NOT_DUE_YET: 'notDueYet',
});
const STATUSES = new Set(Object.values(TEAMS_ITEM_STATUS));

export const TEAMS_CATEGORY = Object.freeze({ DAILY: 'Daily', TEST: 'Test' });
export const TEAMS_MAKEUP_KIND = Object.freeze({ RECOVERY: 'recovery', RETEST: 'retest', ASSIGNMENT: 'assignment' });
const MAKEUP_KINDS = new Set(Object.values(TEAMS_MAKEUP_KIND));

// The MathMaster work an item names: an assignment, and the section of it.
const workTarget = (value) => {
  const assignmentId = clean(value?.assignmentId);
  return assignmentId ? { assignmentId, section: clean(value?.section) || null } : null;
};

const makeupOf = (value) => {
  const target = workTarget(value);
  const kind = clean(value?.kind);
  if (!target || !MAKEUP_KINDS.has(kind)) return null;
  return { ...target, kind, label: clean(value?.label) || null };
};

// The client checks `until` with its own date helpers; the server sends null
// until reopening (plan step 6) exists, so only "both, or nothing" is kept.
const reopenedOf = (value) => {
  const capPercent = finite(value?.capPercent);
  const until = clean(value?.until);
  if (capPercent === null || capPercent <= 0 || !until) return null;
  return { capPercent, until };
};

/*
 * "LOCK IT IN" (`sendRequest`): a student asks for one grade to go first in
 * the teacher's next TEAMS sync. The server decides everything about it:
 * whether there is anything to ask for (`canRequest`), where a request stands
 * (`status`, with its times) and, when it cannot be asked for, why (`reason`,
 * a sentence a student can read). Nothing here works any of that out, and
 * the reason is kept as the server wrote it.
 */
export const TEAMS_SEND_STATUS = Object.freeze({ NONE: 'none', REQUESTED: 'requested', SENT: 'sent' });
const SEND_STATUSES = new Set(Object.values(TEAMS_SEND_STATUS));

// Null when the server sent none (a server older than the field): nothing is drawn.
const sendRequestOf = (value) => {
  if (!isObject(value)) return null;
  const status = clean(value.status);
  return {
    canRequest: value.canRequest === true,
    status: SEND_STATUSES.has(status) ? status : TEAMS_SEND_STATUS.NONE,
    requestedAt: clean(value.requestedAt) || null,
    sentAt: clean(value.sentAt) || null,
    // As given: never trimmed into other words, never built here.
    reason: typeof value.reason === 'string' && clean(value.reason) ? value.reason : null,
  };
};

const whatIfOf = (value) => {
  const min = finite(value?.min);
  const max = finite(value?.max);
  return min === null || max === null || max < min ? null : { min, max };
};

// A number, a code the teacher typed ('EX'), or nothing.
const scoreOf = (value) => (finite(value) !== null ? value : clean(typeof value === 'string' ? value : '') || null);

const itemOf = (raw) => {
  const key = clean(raw?.key);
  const name = clean(raw?.name);
  if (!isObject(raw) || !key || !name) return null;
  const status = clean(raw.status);
  return {
    key,
    name,
    category: clean(raw.category) || null,
    dueDate: clean(raw.dueDate) || null,
    max: finite(raw.max),
    score: scoreOf(raw.score),
    status: STATUSES.has(status) ? status : null,
    counts: raw.counts === true,
    source: raw.source === 'teams' ? 'teams' : 'mathmaster',
    open: workTarget(raw.open),
    makeup: makeupOf(raw.makeup),
    reopened: reopenedOf(raw.reopened),
    sendRequest: sendRequestOf(raw.sendRequest),
    whatIf: whatIfOf(raw.whatIf),
    // Never negative, never NaN: an item with no impact costs nothing.
    impact: Math.max(0, finite(raw.impact) ?? 0),
  };
};

const classOf = (raw) => {
  const classId = clean(raw?.classId);
  if (!isObject(raw) || !classId) return null;
  const projected = isObject(raw.projected) ? raw.projected : {};
  const whatIf = isObject(raw.whatIf) ? raw.whatIf : null;
  return {
    classId,
    className: clean(raw.className) || null,
    markingPeriod: clean(raw.markingPeriod) || null,
    asOf: clean(raw.asOf) || null,
    average: finite(raw.average),
    projected: {
      value: finite(projected.value),
      // A number is shown only when the server says so AND sent one.
      shown: projected.shown === true && finite(projected.value) !== null,
      disclaimer: clean(projected.disclaimer) || null,
    },
    // Present only on the answer to a what-if (services/myTeamsGradesService.js).
    whatIf: whatIf ? { average: finite(whatIf.average), disclaimer: clean(whatIf.disclaimer) || null } : null,
    items: list(raw.items).map(itemOf).filter(Boolean),
  };
};

/**
 * The server's answer, or null when there is nothing to show: not wired yet,
 * the class is not linked to TEAMS, or the answer names no class.
 */
export const normalizeMyTeamsGrades = (payload) => {
  const classes = list(payload?.classes).map(classOf).filter(Boolean);
  return classes.length ? { classes } : null;
};

/** One item as a screen is handed it (the answer to a "lock it in" request), or null. */
export const normalizeMyTeamsItem = (raw) => itemOf(raw);
