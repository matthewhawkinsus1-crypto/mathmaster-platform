// CREATE FROM MY LESSON, FIRST SLICE: THE RULES THAT ARE DATA AND DECISIONS
// (docs/plans/2026-12-17-platform-ai-proposal.md, sections A, E2, F1 to F5).
//
// Pure: no database, no network, no clock but the one it is handed. The
// functions (functions/lessonImportFunctions.js) and the spend helper
// (functions/lib/aiSpend.js) call these; tests/platform/aiLessonImportPolicy.test.mjs
// holds each rule.

export const AI_LESSON_IMPORT_FEATURE = 'aiLessonImport';

export const LESSON_IMPORT_LIMITS = Object.freeze({
  maxFileBytes: 10 * 1024 * 1024,
  maxPages: 10,
  noteMaxChars: 500,
  fileNameMaxChars: 200,
  signedUrlMs: 10 * 60 * 1000,
  retentionMs: 30 * 24 * 60 * 60 * 1000,
  maxOpenImportsPerTeacher: 5,
});

export const LESSON_IMPORT_CONTENT_TYPE = 'application/pdf';
export const LESSON_IMPORT_COURSES = Object.freeze(['algebra1', 'algebra2', 'geometry', 'precalculus', 'grade6', 'grade7', 'grade8', 'other']);
export const LESSON_IMPORT_KINDS = Object.freeze(['classwork', 'practice', 'dol', 'quiz']);
/** Statuses a teacher still holds a file or draft for (not discarded, not expired). */
export const LESSON_IMPORT_OPEN_STATUSES = Object.freeze(['created', 'uploaded', 'drafting', 'drafted', 'failed']);

/** A refusal the callable turns into an HttpsError: `code` is a callable code. */
export class LessonImportInputError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'LessonImportInputError';
    this.code = code;
  }
}
const refuse = (message) => { throw new LessonImportInputError('invalid-argument', message); };

/** What the browser may send to startLessonImport, checked and cut to size. */
export const normalizeStartImportInput = (data) => {
  const input = data && typeof data === 'object' ? data : {};
  const course = String(input.course ?? '').trim();
  if (!LESSON_IMPORT_COURSES.includes(course)) refuse('Choose the course this lesson is for.');
  const kind = String(input.kind ?? '').trim();
  if (!LESSON_IMPORT_KINDS.includes(kind)) refuse('Choose the kind of assignment.');
  const contentType = String(input.contentType ?? '').trim().toLowerCase();
  if (contentType !== LESSON_IMPORT_CONTENT_TYPE) refuse('Only a PDF can be uploaded here.');
  const sizeBytes = Number(input.sizeBytes);
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) refuse('The file is empty.');
  if (sizeBytes > LESSON_IMPORT_LIMITS.maxFileBytes) refuse(`The file is larger than ${LESSON_IMPORT_LIMITS.maxFileBytes / (1024 * 1024)} MB.`);
  const fileName = String(input.fileName ?? '').trim();
  if (!fileName || fileName.length > LESSON_IMPORT_LIMITS.fileNameMaxChars || !/\.pdf$/i.test(fileName)) refuse('The file must be a PDF with a name.');
  const note = String(input.note ?? '').trim();
  if (note.length > LESSON_IMPORT_LIMITS.noteMaxChars) refuse(`The note is longer than ${LESSON_IMPORT_LIMITS.noteMaxChars} characters.`);
  return { course, kind, contentType, sizeBytes, fileName, note };
};

/** An import id: the browser never chooses one. */
export const IMPORT_ID_PATTERN = /^[A-Za-z0-9]{20}$/;
export const isImportId = (value) => typeof value === 'string' && IMPORT_ID_PATTERN.test(value);

/** The one object an import's file lives at: under the district and the import id, never a name the browser chose. */
export const importObjectPath = (district, importId) => {
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(String(district))) throw new Error('A district id is needed for the path.');
  if (!isImportId(importId)) throw new Error('An import id is needed for the path.');
  return `lessonImports/${district}/${importId}/lesson.pdf`;
};

/** The options handed to the signer: one PUT, the type fixed, the size bounded by the signature, ten minutes. */
export const signedUploadOptions = ({ nowMs, contentType = LESSON_IMPORT_CONTENT_TYPE, maxBytes = LESSON_IMPORT_LIMITS.maxFileBytes }) => ({
  version: 'v4',
  action: 'write',
  expires: nowMs + LESSON_IMPORT_LIMITS.signedUrlMs,
  contentType,
  extensionHeaders: { 'x-goog-content-length-range': `0,${maxBytes}` },
});

export const importExpiryMs = (nowMs) => nowMs + LESSON_IMPORT_LIMITS.retentionMs;

/** The calendar month a spend belongs to, in UTC: "2026-12". */
export const monthKey = (nowMs) => new Date(nowMs).toISOString().slice(0, 7);
export const monthDocId = (district, nowMs) => `${district}_${monthKey(nowMs)}`;

/**
 * The monthly budget when a district has no budget document: a fixed figure in
 * server configuration (micro-dollars). The root administrator's document, when
 * it exists, replaces it. No function of this slice writes either.
 */
export const DEFAULT_MONTHLY_BUDGET_MICROS = 25 * 1000 * 1000;

export const isWholeMicros = (value) => Number.isSafeInteger(value) && value >= 0;

// ---------------------------------------------------------------- the draft (patch B)

export const LESSON_DRAFT_LIMITS = Object.freeze({
  maxQuestions: 40,
  maxOutputTokens: 12000,
  maxRepairRounds: 2,
  maxDraftsPerTeacherPerWeek: 20,
  promptMaxChars: 2000,
  instructionTokens: 3000,
  // The function runs at most `functionTimeoutSeconds`; every model request is cut off after `providerTimeoutMs`, so the first
  // request and two repair rounds always fit inside it; a claim older than `claimStaleMs` is a process that died (out of memory,
  // or killed at the limit), and may be taken again.
  providerTimeoutMs: 150 * 1000,
  functionTimeoutSeconds: 540,
  claimStaleMs: 10 * 60 * 1000,
});
/** The large model's price in whole micro-dollars per token (the page's planning figures: $3 per million read, $15 written; cached read a tenth). */
export const LARGE_MODEL_MICROS = Object.freeze({ inputPerToken: 3, outputPerToken: 15, cachedInputPerToken: 0.3 });

/** The most one draft can cost, for reserving it first: the first request and every repair round at their largest. */
export const estimateDraftReserveMicros = ({ inputChars }) => {
  const rounds = 1 + LESSON_DRAFT_LIMITS.maxRepairRounds;
  const inputTokens = Math.ceil(Math.max(0, inputChars) / 3) + LESSON_DRAFT_LIMITS.instructionTokens;
  return rounds * (inputTokens * LARGE_MODEL_MICROS.inputPerToken + LESSON_DRAFT_LIMITS.maxOutputTokens * LARGE_MODEL_MICROS.outputPerToken);
};

/** What a request really cost, from the provider's own usage figures, rounded up to a whole micro-dollar. */
export const costMicrosOf = ({ tokensIn = 0, tokensOut = 0, tokensCached = 0 }) => {
  const cached = Math.min(Math.max(0, tokensCached), Math.max(0, tokensIn));
  return Math.ceil((Math.max(0, tokensIn) - cached) * LARGE_MODEL_MICROS.inputPerToken
    + cached * LARGE_MODEL_MICROS.cachedInputPerToken + Math.max(0, tokensOut) * LARGE_MODEL_MICROS.outputPerToken);
};
