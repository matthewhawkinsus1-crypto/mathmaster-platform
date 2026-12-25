/*
 * A STUDENT'S SAVED RECOVERY ANSWERS, READ THE SAME WAY BY THE PAGE AND THE SERVER.
 *
 * The page saves them to `studentWorkspaceDrafts/{student}__{assignment}-recovery`
 * (src/platform/recovery/recoveryAnswerDrafts.js: what is stored, in what
 * order, and how two devices merge). When a Recovery's time ends the server
 * turns in what is saved there (sectionRecoveryTurnIn.mjs). This is the part
 * both need: the document's name, each answer's key, and how a stored answer
 * is read. It moved here from that file unchanged; only
 * savedRecoveryResponses is new.
 *
 * The document is written by the student's own browser, so nothing in it is
 * trusted: each answer is rebuilt from an allowlist, and it is only ever an
 * answer, never a verdict. Pure: no Firestore, no clock.
 */
import { FORBIDDEN_DRAFT_KEYS, workspaceDraftDocumentId } from './workspaceDraftSchema.mjs';
import { NON_WORK_KEYS, normalizeToolResponse, readToolWork } from './serverGrading/toolResponseContract.mjs';

export const RECOVERY_ANSWER_DRAFT_VERSION = 1;
export const RECOVERY_ANSWER_DRAFT_PURPOSE = 'sectionRecoveryAnswers';
// A Recovery has a handful of questions per opportunity; this keeps the
// newest answers if a student somehow accumulates far more.
export const MAX_RECOVERY_ANSWER_ENTRIES = 120;
// A tool may send 24,000 characters of work, which JSON escaping inside
// `valueJson` can nearly double; room for that and the envelope.
export const MAX_RECOVERY_ANSWER_BYTES = 60_000;
export const MAX_RECOVERY_DOCUMENT_BYTES = 400_000;

/*
 * A STORED VALUE IS READ AS TEXT OR A NUMBER WITHOUT THROWING. This device's
 * copy, an older build's key and the server's copy are each whatever some
 * build wrote, or damage left; a record whose toString is not a function
 * cannot be turned into text or a number at all, and String or Number threw on
 * it. Reading this device's copy, that took the whole Recovery down as it
 * opened; reading the server's, it failed the read, so every answer the
 * account held was missing on every device. Such a value reads as nothing.
 */
const asText = (value) => {
  try { return String(value ?? ''); } catch { return ''; }
};
const asNumber = (value) => {
  try { return Number(value); } catch { return Number.NaN; }
};
// A time a copy was saved at: a finite number of milliseconds, else none.
export const asStamp = (value) => {
  const stamp = asNumber(value);
  return Number.isFinite(stamp) ? Math.max(0, stamp) : 0;
};

/** The draft document's own assignment id: never the assignment's, so no assignment-draft reader sees it. */
export const recoveryDraftAssignmentId = (assignmentId) => `${String(assignmentId ?? '')}-recovery`;

export const recoveryDraftDocumentId = ({ studentId, assignmentId } = {}) => workspaceDraftDocumentId({
  studentId,
  assignmentId: recoveryDraftAssignmentId(assignmentId),
});

/** One question of one Recovery opportunity. */
export const recoveryAnswerKey = ({ section, opportunity = 1, itemId } = {}) => (
  `recovery-answer:${encodeURIComponent(String(section || ''))}:o${Math.max(1, Number(opportunity) || 1)}:${encodeURIComponent(String(itemId || ''))}`
);

export const parseRecoveryAnswerKey = (key) => {
  const match = /^recovery-answer:([^:]*):o(\d+):([^:]+)$/.exec(asText(key || ''));
  if (!match) return null;
  try {
    return { section: decodeURIComponent(match[1]), opportunity: Number(match[2]), itemId: decodeURIComponent(match[3]) };
  } catch {
    return null;
  }
};

/* ------------------------------------------------------------------ guard */

// Keys that would make a draft a cheat sheet or a forged result: the server
// draft guard's list, the tool contract's non-work keys, and the grade-bearing
// fields the Security Rules refuse on a draft. A tool's own work keeps its
// student-written fields (an `explanation` the student typed is theirs).
export const RECOVERY_DRAFT_FORBIDDEN_KEYS = Object.freeze([...new Set([
  ...FORBIDDEN_DRAFT_KEYS,
  ...NON_WORK_KEYS,
  'correctAnswers', 'workedSolution', 'gradesByAssignment', 'evidence', 'evidenceEvent', 'mastery',
  'partialCredit', 'totalAttempts', 'attemptCount',
])]);
const FORBIDDEN = new Set(RECOVERY_DRAFT_FORBIDDEN_KEYS);

/** The path of the first forbidden key anywhere in `value`, or null. */
export const forbiddenRecoveryDraftPath = (value, path = '', depth = 0) => {
  if (depth > 12 || !value || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const found = forbiddenRecoveryDraftPath(value[index], `${path}[${index}]`, depth + 1);
      if (found) return found;
    }
    return null;
  }
  for (const [key, nested] of Object.entries(value)) {
    const here = path ? `${path}.${key}` : key;
    if (FORBIDDEN.has(key)) return here;
    const found = forbiddenRecoveryDraftPath(nested, here, depth + 1);
    if (found) return found;
  }
  return null;
};

const text = (value, max) => asText(value).slice(0, max);

/**
 * The student's answer, and nothing else, or null when it cannot be stored.
 *
 * Rebuilt field by field from the normalized response the runner submits
 * (normalizeCheckpointResponse), so anything a future caller adds to that
 * object is left behind rather than backed up.
 */
export const projectRecoveryAnswer = (response) => {
  if (!response || typeof response !== 'object' || Array.isArray(response)) return null;
  // A stored response read back may hold what nothing can read (above): then
  // it is no answer this can store, as any other it cannot.
  try {
    return projectedRecoveryAnswer(response);
  } catch {
    return null;
  }
};
const projectedRecoveryAnswer = (response) => {
  let projected;
  if (response.kind === 'tool') {
    const tool = normalizeToolResponse(response);
    if (!tool) return null;
    // The work is serialized inside `value`: check what it parses to as well.
    const work = readToolWork(tool);
    if (work.ok && forbiddenRecoveryDraftPath(work.work)) return null;
    projected = {
      kind: 'tool',
      schemaVersion: tool.schemaVersion,
      type: tool.type,
      toolId: tool.toolId,
      mode: tool.mode,
      contractVersion: tool.contractVersion,
      value: tool.value,
      fields: [],
      ...(tool.oversize ? { oversize: true } : {}),
    };
  } else if (response.kind === 'fields') {
    projected = {
      kind: 'fields',
      type: text(response.type, 80),
      value: '',
      fields: (Array.isArray(response.fields) ? response.fields : []).slice(0, 60).map((field, index) => ({
        id: text(field?.id ?? `part-${index + 1}`, 120),
        value: text(field?.value, 240),
        isComplete: field?.isComplete === true,
      })),
    };
  } else if (response.kind === 'scalar' || response.kind === 'opaque') {
    projected = { kind: response.kind, type: text(response.type, 80), value: text(response.value, 2000), fields: [] };
  } else {
    return null;
  }
  if (forbiddenRecoveryDraftPath(projected)) return null;
  return projected;
};

/**
 * What one stored entry says about one question: the answer (or null when
 * there is none), whether its tries are used up, and which pinned instance it
 * answers — an answer is only ever restored onto that same instance.
 */
export const buildRecoveryAnswerValue = ({ itemId, fingerprint = '', response = null, closed = false } = {}) => {
  const answer = closed ? null : projectRecoveryAnswer(response);
  if (!closed && response && !answer) return null;
  return {
    v: RECOVERY_ANSWER_DRAFT_VERSION,
    itemId: text(itemId, 200),
    fingerprint: text(fingerprint, 200),
    response: answer,
    closed: closed === true,
  };
};

/** A stored value read back, re-projected on the way in (a stored copy is never trusted). */
export const readRecoveryAnswerValue = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (value.closed === true) return buildRecoveryAnswerValue({ itemId: value.itemId, fingerprint: value.fingerprint, closed: true });
  if (value.response == null) return buildRecoveryAnswerValue({ itemId: value.itemId, fingerprint: value.fingerprint });
  return buildRecoveryAnswerValue({ itemId: value.itemId, fingerprint: value.fingerprint, response: value.response });
};

/** One entry as stored, or null when it may not be. */
export const storableRecoveryEntry = (entry) => {
  const key = asText(entry?.key || '');
  if (!parseRecoveryAnswerKey(key)) return null;
  let value = entry?.value;
  if (value === undefined && typeof entry?.valueJson === 'string') {
    try { value = JSON.parse(entry.valueJson); } catch { return null; }
  }
  const clean = readRecoveryAnswerValue(value);
  if (!clean) return null;
  const valueJson = JSON.stringify(clean);
  if (valueJson.length > MAX_RECOVERY_ANSWER_BYTES) return null;
  return {
    key,
    valueJson,
    savedAt: asStamp(entry?.savedAt),
    // The workspace-draft entry shape (workspaceDraftSchema.mjs); a Recovery
    // answer has no assignment question/variant index of its own.
    questionIndex: null,
    variantIndex: null,
    writer: text(entry?.writer, 80),
    revision: Math.max(0, Math.floor(asNumber(entry?.revision) || 0)),
  };
};

/** Decode a stored document's entries. */
export const readRecoveryDraftEntries = (document) => (Array.isArray(document?.entries) ? document.entries : [])
  .map(storableRecoveryEntry)
  .filter(Boolean)
  .map((entry) => ({ ...entry, value: JSON.parse(entry.valueJson) }));

/**
 * What a stored document holds for one Recovery: `responses` by plan item (what
 * Submit sends) and `closed`, the questions whose tries are used up. Only the
 * items given, of this section and opportunity, and only an answer to the very
 * question the item names: one saved for a replaced question is left behind.
 */
export const savedRecoveryResponses = ({ document = null, section, opportunity = 1, items = [] } = {}) => {
  const byKey = new Map(readRecoveryDraftEntries(document).map((entry) => [entry.key, entry.value]));
  const responses = {};
  const closed = [];
  (Array.isArray(items) ? items : []).forEach((item) => {
    const value = byKey.get(recoveryAnswerKey({ section, opportunity, itemId: item.itemId }));
    const fingerprint = item?.pin?.fingerprint || '';
    if (!value || (value.fingerprint && fingerprint && value.fingerprint !== fingerprint)) return;
    if (value.closed) closed.push(item.itemId);
    else if (value.response) responses[item.itemId] = value.response;
  });
  return { responses, closed };
};
