// EVERY ATTEMPT'S ANSWER: THE RECORD, ITS LIMITS AND ITS SWITCHES
// (captures C1 and C2, docs/plans/2026-12-17-student-data-capture-inventory.md,
// part 3; approved with the design on 2026-12-19).
//
// One top-level document per question a student answers:
//
//   studentAnswerHistory/{student}__{assignment}__q{index}__v{variant}    an assignment question (C1)
//   studentAnswerHistory/{student}__{assignment}__rec-{section}__{item}   a Recovery question (C1)
//   studentAnswerHistory/{student}__path__{session}__{questionInstance}   a My Math Path question (C2)
//
// It keeps the FIRST attempt always, then the latest nine: at most ten. Each
// attempt's response is the submitted answer as stable JSON, normalised, and
// cut at 2,048 bytes. Only the server writes it (firestore.rules: nobody reads
// it from a browser), and only while BOTH district stamping and the capture's
// own switch are on, so every record carries its district from its first
// write. Nothing here sends a student's words anywhere: no outside AI provider
// ever reads this collection.
//
// Pure (it imports only the attempt policy's choice test):
// functions/lib/studentAnswerHistoryStore.js binds it to the database.

import { isChoiceOnlyQuestion } from './attemptPolicy.mjs';

export const STUDENT_ANSWER_HISTORY_COLLECTION = 'studentAnswerHistory';
export const ANSWER_HISTORY_SCHEMA_VERSION = 1;

/** The record's limits. */
export const MAX_ATTEMPTS_KEPT = 10;
export const MAX_RESPONSE_BYTES = 2048;
export const MAX_OVERRIDES_KEPT = 10;
export const MAX_MISCONCEPTION_CODES = 8;
const MAX_ID_PART = 200;
const MAX_TEXT = 120;

export const ANSWER_HISTORY_KIND = Object.freeze({
  ASSIGNMENT: 'assignment',
  RECOVERY: 'recovery',
  PATH: 'path',
});

/*
 * THE SWITCHES: platformFlags/studentDataCapture, one field per capture, off
 * unless it is exactly true. Written only by setStudentDataCaptureSwitch (root
 * administrator; who acted goes to the admin audit log, never onto the flag,
 * which every signed-in client may read).
 */
export const CAPTURE_FLAG_COLLECTION = 'platformFlags';
export const CAPTURE_FLAG_DOCUMENT = 'studentDataCapture';
export const CAPTURES = Object.freeze({
  /** C1: every attempt's answer on assignments (Recovery included). */
  assignmentAnswerHistory: 'assignmentAnswerHistory',
  /** C2: every attempt's answer on My Math Path. */
  pathAnswerHistory: 'pathAnswerHistory',
});
export const CAPTURE_IDS = Object.freeze(Object.keys(CAPTURES));
export const CAPTURES_ALL_OFF = Object.freeze(Object.fromEntries(CAPTURE_IDS.map((id) => [id, false])));

/** The switches a stored flag document says: each on only when it is exactly true. A missing or broken document is all off. */
export const captureSwitchesFromFlag = (data) => {
  const source = data && typeof data === 'object' ? data : {};
  return Object.freeze(Object.fromEntries(CAPTURE_IDS.map((id) => [id, source[id] === true])));
};

export class CaptureSwitchError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CaptureSwitchError';
    this.code = code;
  }
}

/**
 * One change asked of setStudentDataCaptureSwitch: one capture, on or off.
 * Turning one ON is refused while district stamping is off, because its
 * records would be written with no district and would need the backfill the
 * owner declined. Turning one OFF is never refused.
 */
export const decideCaptureSwitchChange = ({ current = null, capture, on, stampNewWrites } = {}) => {
  if (typeof capture !== 'string' || !CAPTURE_IDS.includes(capture)) {
    throw new CaptureSwitchError('invalid-argument', `Choose one capture: ${CAPTURE_IDS.join(' or ')}.`);
  }
  if (typeof on !== 'boolean') throw new CaptureSwitchError('invalid-argument', 'Say on (true) or off (false).');
  const before = captureSwitchesFromFlag(current);
  if (on && stampNewWrites !== true) {
    throw new CaptureSwitchError(
      'failed-precondition',
      'District stamping is off, so a record written now would carry no district. Turn stamping on first. Nothing was changed.',
    );
  }
  const after = { ...before, [capture]: on };
  return { before, after, changed: before[capture] !== on };
};

/* ---------------------------------------------------------------- ids */

const idPart = (value) => String(value ?? '').trim().replace(/[/\s]+/g, '-').slice(0, MAX_ID_PART);
const nonEmpty = (value) => idPart(value) !== '';

export const assignmentHistoryId = ({ studentId, assignmentId, questionIndex, variantIndex = 0 } = {}) => {
  if (!nonEmpty(studentId) || !nonEmpty(assignmentId) || !Number.isInteger(Number(questionIndex))) return null;
  const variant = Number.isInteger(Number(variantIndex)) ? Number(variantIndex) : 0;
  return `${idPart(studentId)}__${idPart(assignmentId)}__q${Number(questionIndex)}__v${variant}`;
};

export const recoveryHistoryId = ({ studentId, assignmentId, section, itemId } = {}) => {
  if (!nonEmpty(studentId) || !nonEmpty(assignmentId) || !nonEmpty(section) || !nonEmpty(itemId)) return null;
  return `${idPart(studentId)}__${idPart(assignmentId)}__rec-${idPart(section)}__${idPart(itemId)}`;
};

export const pathHistoryId = ({ studentId, sessionId, questionInstanceId } = {}) => {
  if (!nonEmpty(studentId) || !nonEmpty(sessionId) || !nonEmpty(questionInstanceId)) return null;
  return `${idPart(studentId)}__path__${idPart(sessionId)}__${idPart(questionInstanceId)}`;
};

/** The same record's id for another account (combining two accounts): only the leading student id changes. */
export const historyIdForStudent = (recordId, fromStudentId, toStudentId) => {
  const prefix = `${idPart(fromStudentId)}__`;
  const id = String(recordId || '');
  if (!nonEmpty(fromStudentId) || !nonEmpty(toStudentId) || !id.startsWith(prefix)) return null;
  return `${idPart(toStudentId)}__${id.slice(prefix.length)}`;
};

/* ------------------------------------------------------- the response */

// Control characters other than tab and newline are dropped; text is NFC.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const cleanText = (text) => String(text).normalize('NFC').replace(CONTROL, '');

const stable = (value, depth = 0) => {
  if (depth > 12) return null;
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return cleanText(value);
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.map((entry) => stable(entry, depth + 1));
  if (typeof value === 'object') {
    if (typeof value.toMillis === 'function') return value.toMillis();
    if (value instanceof Date) return value.getTime();
    const out = {};
    Object.keys(value).sort().forEach((key) => {
      if (value[key] === undefined || typeof value[key] === 'function') return;
      out[cleanText(key)] = stable(value[key], depth + 1);
    });
    return out;
  }
  return null;
};

const byteLength = (text) => new TextEncoder().encode(text).length;

/** Cut `text` to at most `limit` UTF-8 bytes, never inside a character. */
export const cutToBytes = (text, limit = MAX_RESPONSE_BYTES) => {
  if (byteLength(text) <= limit) return text;
  let out = '';
  let used = 0;
  for (const character of text) {
    const size = byteLength(character);
    if (used + size > limit) break;
    out += character;
    used += size;
  }
  return out;
};

/**
 * A submitted response as the history keeps it: { response, responseTruncated, oversize }.
 * `response` is stable JSON (keys sorted, text NFC, control characters dropped),
 * at most 2,048 bytes. A response the grader already refused as oversize is kept
 * as null with `oversize: true`.
 */
export const normalizeHistoryResponse = (response, { oversize = false } = {}) => {
  if (oversize === true) return { response: null, responseTruncated: false, oversize: true };
  if (response === undefined || response === null) return { response: null, responseTruncated: false, oversize: false };
  const text = JSON.stringify(stable(response));
  const cut = cutToBytes(text, MAX_RESPONSE_BYTES);
  return { response: cut, responseTruncated: cut.length !== text.length, oversize: false };
};

/* --------------------------------------------------------- an attempt */

const text = (value, limit = MAX_TEXT) => (typeof value === 'string' && value.trim() ? cleanText(value.trim()).slice(0, limit) : null);
const intOrNull = (value) => (Number.isFinite(Number(value)) && value !== null && value !== '' ? Math.trunc(Number(value)) : null);
const millis = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};

/** One attempt, in the record's shape. */
export const buildHistoryAttempt = ({
  attemptNumber = null,
  occurredAt = null,
  source = null,
  submissionId = null,
  response = null,
  oversize = false,
  isCorrect = false,
  score = null,
  misconceptionCodes = [],
  chosenOption = null,
  hintUsed = false,
  elapsedSeconds = null,
} = {}) => {
  const normalised = normalizeHistoryResponse(response, { oversize });
  const seconds = elapsedSeconds === null || elapsedSeconds === undefined ? NaN : Number(elapsedSeconds);
  const at = millis(occurredAt);
  const scoreNumber = Number(score);
  return {
    attemptNumber: intOrNull(attemptNumber),
    occurredAt: at === null ? null : new Date(at),
    source: text(source, 40),
    submissionId: text(submissionId, 200),
    response: normalised.response,
    responseTruncated: normalised.responseTruncated,
    oversize: normalised.oversize,
    isCorrect: isCorrect === true,
    score: Number.isFinite(scoreNumber) ? Math.max(0, Math.min(100, Math.round(scoreNumber))) : (isCorrect === true ? 100 : 0),
    misconceptionCodes: [...new Set((Array.isArray(misconceptionCodes) ? misconceptionCodes : [])
      .map((code) => text(code, 80)).filter(Boolean))].slice(0, MAX_MISCONCEPTION_CODES),
    chosenOption: chosenOption === null || chosenOption === undefined ? null : text(String(chosenOption), 200),
    hintUsed: hintUsed === true,
    // The server's bounded time on the question up to this attempt, in whole
    // seconds; null where the path does not know it (Recovery, My Math Path).
    elapsedSeconds: Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : null,
  };
};

/** The first attempt always, then the latest nine (by the order given). */
export const keepFirstAndLatest = (attempts = [], limit = MAX_ATTEMPTS_KEPT) => (
  attempts.length <= limit ? [...attempts] : [attempts[0], ...attempts.slice(attempts.length - (limit - 1))]
);

/* ---------------------------------------------------------- the record */

const NULL_FIELDS = Object.freeze({
  assignmentId: null,
  questionIndex: null,
  variantIndex: null,
  questionId: null,
  recoverySection: null,
  itemId: null,
  pathSessionId: null,
  questionInstanceId: null,
});

/** A new, empty record for one question. `base` names the kind and what the question is. */
export const newHistoryRecord = ({ kind, studentId, schoolYear = null, now = new Date(), ...rest } = {}) => {
  if (!Object.values(ANSWER_HISTORY_KIND).includes(kind)) throw new Error(`Unknown answer history kind: ${kind}`);
  const fields = { ...NULL_FIELDS };
  Object.keys(NULL_FIELDS).forEach((key) => {
    if (rest[key] === undefined || rest[key] === null) return;
    fields[key] = ['questionIndex', 'variantIndex'].includes(key) ? intOrNull(rest[key]) : text(String(rest[key]), MAX_ID_PART);
  });
  return {
    schemaVersion: ANSWER_HISTORY_SCHEMA_VERSION,
    kind,
    studentId: String(studentId),
    ...fields,
    schoolYear: text(schoolYear, 20),
    attemptsSeen: 0,
    attempts: [],
    overrides: [],
    combinedFrom: [],
    reducedAt: null,
    createdAt: now,
    updatedAt: now,
  };
};

/**
 * The record with one more attempt, or null when nothing changes (the same
 * submission delivered again is recorded once).
 */
export const appendHistoryAttempt = (record, attempt, { now = new Date() } = {}) => {
  const attempts = Array.isArray(record?.attempts) ? record.attempts : [];
  if (attempt.submissionId && attempts.some((entry) => entry?.submissionId === attempt.submissionId)) return null;
  return {
    ...record,
    attemptsSeen: (Number(record?.attemptsSeen) || attempts.length) + 1,
    attempts: keepFirstAndLatest([...attempts, attempt]),
    updatedAt: now,
  };
};

/** A teacher's decision beside the attempts (an override never changes an answer). Null when nothing changes. */
export const appendHistoryOverride = (record, override = {}, { now = new Date() } = {}) => {
  if (!record) return null;
  const entry = {
    at: new Date(millis(override.at) ?? millis(now) ?? Date.now()),
    kind: text(override.kind, 60),
    credit: Number.isFinite(Number(override.credit)) && override.credit !== null ? Number(override.credit) : null,
    byUid: text(override.byUid, 128),
  };
  const overrides = Array.isArray(record.overrides) ? record.overrides : [];
  return { ...record, overrides: [...overrides, entry].slice(-MAX_OVERRIDES_KEPT), updatedAt: now };
};

/**
 * COMBINING TWO ACCOUNTS (combineStudentAccounts): the retired account's
 * record copied into the kept account's, as the merge copies every other piece
 * of work (functions/shared/studentAccountMerge.mjs: RETIRE's records are never
 * rewritten). Attempts are put in time order, then the first and latest nine
 * kept. Null when this retired account was already combined in.
 */
export const combineHistoryRecords = ({ keepRecord = null, retireRecord, keepStudentId, retireStudentId, now = new Date() } = {}) => {
  const combinedFrom = Array.isArray(keepRecord?.combinedFrom) ? keepRecord.combinedFrom : [];
  if (combinedFrom.includes(retireStudentId)) return null;
  const base = keepRecord || { ...retireRecord, attemptsSeen: 0, attempts: [], overrides: [], combinedFrom: [], createdAt: now };
  const seen = new Set();
  const all = [...(base.attempts || []), ...(retireRecord.attempts || [])].filter((entry) => {
    if (!entry?.submissionId) return true;
    if (seen.has(entry.submissionId)) return false;
    seen.add(entry.submissionId);
    return true;
  });
  all.sort((left, right) => (millis(left.occurredAt) ?? 0) - (millis(right.occurredAt) ?? 0));
  const overrides = [...(base.overrides || []), ...(retireRecord.overrides || [])]
    .sort((left, right) => (millis(left.at) ?? 0) - (millis(right.at) ?? 0))
    .slice(-MAX_OVERRIDES_KEPT);
  // The district stays what the stored record says (the kept record's, or the
  // retired record's for a new copy): the stamp refuses a copy into another
  // district, and the merge then reports it as a failure to finish.
  return {
    ...base,
    studentId: String(keepStudentId),
    attemptsSeen: (Number(base.attemptsSeen) || 0) + (Number(retireRecord.attemptsSeen) || (retireRecord.attempts || []).length),
    attempts: keepFirstAndLatest(all),
    overrides,
    combinedFrom: [...combinedFrom, String(retireStudentId)],
    reducedAt: keepRecord?.reducedAt ?? retireRecord.reducedAt ?? null,
    updatedAt: now,
  };
};

/* ------------------------------------------------- the yearly reduction */

/*
 * WHEN A SCHOOL YEAR ENDS, FOR THE REDUCTION. There is no per-district
 * year-end date in the platform today: every district reads the one shared
 * calendar (functions/shared/schoolYearCalendar.mjs). This is the ONE place
 * the reduction asks, so a district's own date can replace it later.
 */
export const SCHOOL_YEAR_ENDS = Object.freeze({
  '2026-27': '2027-05-21',
});

// The table the functions below read: SCHOOL_YEAR_ENDS, or a test's stand-in.
let yearEnds = SCHOOL_YEAR_ENDS;
/** For tests only: read `table` instead of SCHOOL_YEAR_ENDS (a year added later). Returns the undo. */
export const standInSchoolYearEndsForTest = (table) => {
  const before = yearEnds;
  yearEnds = Object.freeze({ ...table });
  return () => { yearEnds = before; };
};

/** The last day of `schoolYear` as an ISO date, or null when it is not known (an unknown year is never reduced). */
// eslint-disable-next-line no-unused-vars
export const schoolYearEndDate = ({ schoolYear, district = null } = {}) => (
  Object.hasOwn(yearEnds, String(schoolYear)) ? yearEnds[String(schoolYear)] : null
);

/** The school year a moment belongs to: the first known year that has not ended by then, or null. */
export const schoolYearOf = (moment = Date.now(), { district = null } = {}) => {
  const at = millis(moment);
  if (at === null) return null;
  const day = new Date(at).toISOString().slice(0, 10);
  const found = Object.keys(yearEnds)
    .map((year) => [year, schoolYearEndDate({ schoolYear: year, district })])
    .filter(([, end]) => end !== null)
    .sort(([, left], [, right]) => left.localeCompare(right))
    .find(([, end]) => day <= end);
  return found ? found[0] : null;
};

/**
 * The school years whose records may be reduced at `now`: those whose last day
 * has passed (in UTC: the reduction starts the day after the last school day).
 */
export const endedSchoolYears = ({ now = Date.now(), district = null } = {}) => {
  const today = new Date(millis(now)).toISOString().slice(0, 10);
  return Object.keys(yearEnds).filter((year) => {
    const end = schoolYearEndDate({ schoolYear: year, district });
    return end !== null && today > end;
  });
};

/**
 * The school year of a record written when no year in the table covered its
 * date (schoolYear null): the year of its first attempt (else its creation),
 * asked again of the table as it is now. Null while the table still has no
 * year for that date. The reduction uses it, so a year added later picks
 * such records up.
 */
export const schoolYearForRecord = (record, { district = null } = {}) => {
  if (!record) return null;
  if (record.schoolYear) return String(record.schoolYear);
  const first = Array.isArray(record.attempts) && record.attempts.length ? record.attempts[0]?.occurredAt : null;
  const at = millis(first) ?? millis(record.createdAt);
  return at === null ? null : schoolYearOf(at, { district });
};

/** A record cut to its first attempt only. Null when it is already reduced, or its year has not ended. */
export const reduceHistoryRecord = (record, { now = Date.now(), district = null } = {}) => {
  if (!record || record.reducedAt) return null;
  if (!endedSchoolYears({ now, district }).includes(String(record.schoolYear))) return null;
  const attempts = Array.isArray(record.attempts) ? record.attempts : [];
  return {
    ...record,
    attempts: attempts.slice(0, 1),
    overrides: [],
    reducedAt: new Date(millis(now)),
    updatedAt: new Date(millis(now)),
  };
};

/* ------------------------------------- C1: an assignment's graded attempt */

/** How each path that records an answer on an assignment names itself in the history. */
export const ASSIGNMENT_HISTORY_SOURCES = Object.freeze({
  SUBMISSION: 'submission',
  DRAFT_RECOVERY: 'draft-recovery',
  DEADLINE_AUTO_SUBMIT: 'deadline-auto-submit',
  RECOVERY_PRACTICE: 'recovery-practice',
  RECOVERY_SUBMIT: 'recovery-submit',
});

const chosenOptionOf = (question, response) => {
  if (!question || !response || typeof response !== 'object' || !isChoiceOnlyQuestion(question)) return null;
  if (response.value !== undefined && response.value !== null && response.value !== '') return String(response.value);
  const fields = Array.isArray(response.fields) ? response.fields : [];
  const chosen = fields.map((field) => field?.value).filter((value) => value !== undefined && value !== null && value !== '');
  return chosen.length ? chosen.map(String).join('|') : null;
};

/**
 * One graded attempt on an assignment question, as the history records it, or
 * null when the work is not an attempt: a step (it never spends an attempt), a
 * replaced question, a finished question, work held for review, or a Modeling
 * Lab (its written answers are capture C12's question, not this one's).
 *
 * `built` is what the grading built for the attempt and the transaction wrote:
 * buildIngestedAttempt (submissions and draft recovery) or
 * buildCheckpointFinalization (deadline auto-submits): { record, result,
 * evidenceEvent, academicAt }. Read only after that transaction committed.
 */
export const assignmentAttemptForHistory = ({
  studentId, assignmentId, questionIndex, question = null, built = null, response = null,
  supportUsage = null, kind = 'ordinarySubmission', source = ASSIGNMENT_HISTORY_SOURCES.SUBMISSION,
} = {}) => {
  if (!built || built.blocked || built.final || !built.record) return null;
  if (kind !== 'ordinarySubmission') return null;
  if (question?.type === 'modelingLab') return null;
  const record = built.record;
  const variantIndex = Number.isInteger(Number(record.variantIndex)) ? Number(record.variantIndex) : 0;
  const recordId = assignmentHistoryId({ studentId, assignmentId, questionIndex, variantIndex });
  if (!recordId) return null;
  const performance = built.evidenceEvent?.performance || {};
  const isCorrect = built.result?.isCorrect === true || record.status === 'correct';
  const score = Number.isFinite(Number(performance.score))
    ? Number(performance.score) * 100
    : (isCorrect ? 100 : Number(record.partialCredit) || 0);
  const usage = supportUsage || record.supportUsage || {};
  return {
    capture: CAPTURES.assignmentAnswerHistory,
    recordId,
    base: {
      kind: ANSWER_HISTORY_KIND.ASSIGNMENT,
      studentId,
      assignmentId,
      questionIndex: Number(questionIndex),
      variantIndex,
      questionId: question?.questionId || question?.id || null,
    },
    attempt: {
      attemptNumber: record.totalAttempts ?? record.attemptCount ?? null,
      occurredAt: built.academicAt ?? null,
      source,
      submissionId: record.lastSubmissionId || null,
      response,
      oversize: response?.oversize === true,
      isCorrect,
      score,
      misconceptionCodes: Array.isArray(performance.misconceptionCodes) ? performance.misconceptionCodes : [],
      chosenOption: chosenOptionOf(question, response),
      hintUsed: usage.hintUsed === true,
      elapsedSeconds: Number.isFinite(Number(record.timeSpent)) ? Number(record.timeSpent) : null,
    },
  };
};

/* -------------------------------------------- C1: Recovery's graded items */

const codesFromEvidence = (entry) => {
  const findings = entry?.misconceptionEvidence?.findings;
  return Array.isArray(findings) ? findings.map((finding) => finding?.code).filter(Boolean) : [];
};

/**
 * The answers a Recovery action graded, as history attempts: Recovery
 * Practice (one item) and the Recovery itself (each item it graded now). A
 * forfeit, an unanswered item, an item MathMaster could not grade and an item
 * carried from an earlier submission are not attempts. `outcome` is what
 * runSectionRecoveryAction returned and the transaction wrote.
 */
export const recoveryAttemptsForHistory = ({
  studentId, assignmentId, section, action, payload = {}, outcome = null, at = null,
} = {}) => {
  if (!outcome?.changed) return [];
  const evidence = Array.isArray(outcome.misconceptionEvidence) ? outcome.misconceptionEvidence : [];
  const entry = (itemId, { response, isCorrect, storageIndex = null, source, attemptNumber, codes }) => {
    const recordId = recoveryHistoryId({ studentId, assignmentId, section, itemId });
    if (!recordId || response === null || response === undefined) return null;
    return {
      capture: CAPTURES.assignmentAnswerHistory,
      recordId,
      base: {
        kind: ANSWER_HISTORY_KIND.RECOVERY,
        studentId,
        assignmentId,
        questionIndex: Number.isInteger(Number(storageIndex)) && storageIndex !== null ? Number(storageIndex) : null,
        recoverySection: section,
        itemId,
      },
      attempt: {
        attemptNumber,
        occurredAt: at,
        source,
        submissionId: `${source}:${itemId}:${attemptNumber ?? 1}`,
        response,
        oversize: response?.oversize === true,
        isCorrect: isCorrect === true,
        score: isCorrect === true ? 100 : 0,
        misconceptionCodes: codes,
        chosenOption: null,
        hintUsed: payload?.supportUsage?.hintUsed === true,
      },
    };
  };
  if (action === 'practice') {
    if (payload.forfeit === true) return [];
    const itemId = Number.isInteger(Number(payload.practiceIndex)) && payload.practiceIndex !== null && payload.practiceIndex !== ''
      ? `p${Number(payload.practiceIndex)}`
      : (evidence[0]?.itemId || payload?.pin?.fingerprint || null);
    if (!itemId) return [];
    const one = entry(String(itemId), {
      response: payload.response ?? null,
      isCorrect: outcome.response?.isCorrect === true,
      storageIndex: evidence[0]?.storageIndex ?? null,
      source: ASSIGNMENT_HISTORY_SOURCES.RECOVERY_PRACTICE,
      attemptNumber: 1,
      codes: codesFromEvidence(evidence[0]),
    });
    return one ? [one] : [];
  }
  if (action === 'submit') {
    const responses = payload.responses && typeof payload.responses === 'object' ? payload.responses : {};
    const results = outcome.record?.results && typeof outcome.record.results === 'object' ? outcome.record.results : {};
    const items = Array.isArray(outcome.record?.plan?.items) ? outcome.record.plan.items : [];
    const opportunity = Number(outcome.record?.plan?.opportunity) || null;
    return items.map((item) => {
      const result = results[item?.itemId];
      // Graded now: correct or incorrect, and its answer is in this request.
      if (!item?.itemId || !result || !['correct', 'incorrect'].includes(result.status) || !Object.hasOwn(responses, item.itemId)) return null;
      return entry(String(item.itemId), {
        response: responses[item.itemId],
        isCorrect: result.status === 'correct',
        storageIndex: item.storageIndex ?? null,
        source: ASSIGNMENT_HISTORY_SOURCES.RECOVERY_SUBMIT,
        attemptNumber: opportunity,
        codes: codesFromEvidence(evidence.find((found) => found?.itemId === item.itemId)),
      });
    }).filter(Boolean);
  }
  return [];
};

/* ----------------------------------------- C2: a My Math Path attempt */

/**
 * One graded attempt on a My Math Path question, as the history records it,
 * or null when it is not one. `grading` is what submitPathResponse returned
 * to the student (its isCorrect, score 0–1 and attempt number), read only
 * after its transaction committed; a resent submission (duplicate) records
 * nothing new.
 */
export const pathAttemptForHistory = ({
  studentId, sessionId, questionInstanceId, submissionId, questionId = null, skillCode = null,
  grading = null, response = null, hintUsed = false, misconceptionCodes = [], at = null,
} = {}) => {
  const recordId = pathHistoryId({ studentId, sessionId, questionInstanceId });
  if (!recordId || !grading || !nonEmpty(submissionId)) return null;
  const score = Number(grading.score);
  return {
    capture: CAPTURES.pathAnswerHistory,
    recordId,
    base: {
      kind: ANSWER_HISTORY_KIND.PATH,
      studentId,
      pathSessionId: sessionId,
      questionInstanceId,
      questionId: questionId || null,
      itemId: skillCode || null,
    },
    attempt: {
      attemptNumber: grading.attemptNumber ?? null,
      occurredAt: at,
      source: 'path',
      submissionId,
      response,
      isCorrect: grading.isCorrect === true,
      score: Number.isFinite(score) ? score * 100 : null,
      misconceptionCodes: Array.isArray(misconceptionCodes) ? misconceptionCodes : [],
      chosenOption: null,
      hintUsed: hintUsed === true,
    },
  };
};
