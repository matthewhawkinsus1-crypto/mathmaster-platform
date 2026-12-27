// Replay marks a stored response with the SAME shared grading registry that
// ingestion, the deadline finalizer and Recovery use (server-only module), so
// "Apply Corrected Grade" can never disagree with how the attempt would be
// marked today — for an ordinary type, a rich tool or a Question Family.
import { gradeServerResponse, serverResponseGradingSupport } from './serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from './serverGrading/deliveredQuestion.mjs';
import { resolveServerGradingQuestion } from './questionFamilyGrading.mjs';
import { isFamilyBackedQuestion } from './questionFamilyInstance.mjs';
import { answerCandidatesForField, matchesFieldAnswer, normalizeMathAnswer, parseNumericAnswer } from './answerUtils.mjs';
import './formSpecificFieldGrading.mjs';
import { withLineFormPolicy } from './lineFormPolicy.mjs';
import { withImproperFractionPolicy } from './improperFractionPolicy.mjs';
import { beforeLatePoints, creditAfterLate, getQuestionCredit, normalizeQuestionRecord } from './attemptPolicy.mjs';
import { dolSectionProjection } from './assignmentProjections.mjs';
import { readWorkspaceDraftEntries } from './workspaceDraftSchema.mjs';
import { STUDENT_NAME_UNAVAILABLE, studentIdLabel, studentNameForStorage } from './studentIdentity.mjs';
import {
  answerKeyChangeReason,
  answerKeyFingerprint,
  equivalentRejectionReason,
  findAnswerKeyChange,
  findEquivalentRejections,
  findParserChanges,
  parserChangeReason,
} from './responseInspectorReasons.mjs';
import { buildResponseView } from './responseInspectorView.mjs';
import { followThroughKeys } from './followThrough.mjs';

export const GRADER_VERSION = 'ordinary-response-v3';
export const GRADING_EVIDENCE_VERSION = 3;
export const RESPONSE_INSPECTION_EVIDENCE_COLLECTION = 'responseInspectionEvidence';

export const responseInspectionEvidenceDocumentId = ({ assignmentId, questionIndex } = {}) => {
  const assignment = encodeURIComponent(String(assignmentId ?? '').trim());
  const index = Number(questionIndex);
  if (!assignment || !Number.isInteger(index) || index < 0) {
    throw new Error('Response inspection evidence requires assignment and question identity.');
  }
  return `${assignment}__q${index}`.slice(0, 1400);
};

export const NORMALIZED_UNAVAILABLE = 'Unavailable — grader does not expose normalized representation';
export const EXPECTED_UNAVAILABLE = 'Unavailable — authoritative delivered question instance was not retained.';
export const OVERRIDE_REASONS = Object.freeze([
  'Correct response was incorrectly graded',
  'Equivalent answer accepted by teacher',
  'Partial credit awarded',
  'Platform/grader issue',
  'Other',
]);

const list = (value) => (Array.isArray(value) ? value : []);
const clamp = (value) => Math.max(0, Math.min(100, Number.isFinite(Number(value)) ? Number(value) : 0));
const json = (value) => JSON.stringify(value ?? null);
const millis = (value) => {
  if (!value) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (Number.isFinite(Number(value))) return Number(value);
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};

export const scoreGradingResult = (result = {}) => {
  if (result.isCorrect === true) return 100;
  const parts = list(result.parts).filter((part) => part?.graded !== false);
  const possible = parts.reduce((sum, part) => sum + (Number(part?.weight ?? part?.scoreWeight) > 0 ? Number(part.weight ?? part.scoreWeight) : 1), 0);
  const earned = parts.reduce((sum, part) => {
    const weight = Number(part?.weight ?? part?.scoreWeight) > 0 ? Number(part.weight ?? part.scoreWeight) : 1;
    const credit = Number.isFinite(Number(part?.credit))
      ? Math.max(0, Math.min(1, Number(part.credit)))
      : (part?.isCorrect ? 1 : 0);
    return sum + (part?.isComplete === false ? 0 : credit * weight);
  }, 0);
  return possible ? Math.round((earned / possible) * 100) : 0;
};

// `keyed` (SP-3): the keys built from the student's earlier answer for a
// follow-through part, which the grader takes besides the part's own answer
// (followThrough.mjs withFollowThroughKeys). They are the key it used, so they
// are listed first; the verdict is still the recorded one.
const traceField = (field, rawValue, result, keyed = null) => {
  const own = answerCandidatesForField(field);
  const accepted = keyed?.length ? [...new Set([...keyed, ...own])] : own;
  const raw = String(rawValue ?? '');
  const numericStudent = parseNumericAnswer(raw);
  const numericAccepted = accepted.map(parseNumericAnswer);
  const numericComparison = numericStudent !== null && numericAccepted.some((value) => value !== null);
  // A form-specific mode compares mathematics, not a normalized string, so a
  // normalized text would mislead the reviewer.
  const comparatorByMode = {
    equivalentExpression: 'equivalent-expression',
    factoredForm: 'factored-form',
    simplestRadicalForm: 'simplest-radical-form',
  };
  const modeComparator = comparatorByMode[field?.gradingMode] || null;
  const normalized = modeComparator
    ? null
    : numericComparison
      ? { kind: 'number', student: numericStudent, accepted: numericAccepted.filter((value) => value !== null) }
      : { kind: 'canonical-text', student: normalizeMathAnswer(raw), accepted: accepted.map(normalizeMathAnswer) };
  return {
    id: String(field?.id || result?.id || ''),
    raw,
    normalized,
    normalizedAvailable: normalized !== null,
    normalizedUnavailableReason: normalized === null ? NORMALIZED_UNAVAILABLE : null,
    expected: accepted,
    ...(keyed?.length ? { followThroughKeys: [...keyed], authoredExpected: own } : {}),
    comparator: modeComparator
      ? modeComparator
      : numericComparison
        ? 'numeric-or-math-equivalence'
        : 'canonical-math-or-text-equivalence',
    isCorrect: result?.isCorrect ?? (raw.trim() !== '' && matchesFieldAnswer(raw, field)),
    credit: result?.credit ?? (result?.isCorrect ? 1 : 0),
  };
};

export const buildGradingTrace = ({ question, response, grading } = {}) => {
  if (question?.type !== 'multiAnswer' || response?.kind !== 'fields') {
    return { available: false, reason: NORMALIZED_UNAVAILABLE, fields: [] };
  }
  const values = Object.fromEntries(list(response.fields).map((field) => [String(field?.id), field?.value]));
  const resultById = new Map(list(grading?.parts).map((part) => [String(part?.id), part]));
  let keyed = new Map();
  try { keyed = followThroughKeys(list(question.answerFields).filter((field) => field?.id), values); } catch { keyed = new Map(); }
  return {
    available: true,
    reason: null,
    // Read as the grader reads it (gradeMultiAnswerResponse): a line field
    // that asks for no form takes any equation of its line (GR03).
    fields: list(question.answerFields)
      .filter((field) => field?.id)
      .map((field) => traceField(withImproperFractionPolicy(question, withLineFormPolicy(question, field)), values[String(field.id)], resultById.get(String(field.id)), keyed.get(String(field.id)))),
  };
};

export const captureAutomaticGradingEvidence = ({
  response,
  grading,
  question,
  submittedAt,
  source = 'manual-submit',
  deliveredInstanceAuthority = null,
  gradingAuthority = 'server',
  graderVersion = GRADER_VERSION,
  automaticScore = null,
} = {}) => ({
  schemaVersion: GRADING_EVIDENCE_VERSION,
  submittedResponse: structuredClone(response ?? null),
  submissionProvenance: 'exact-server-ingested-snapshot',
  gradingTrace: (() => {
    const trace = buildGradingTrace({ question, response, grading });
    return {
      ...trace,
      fields: trace.fields.map(({ expected: _expected, normalized, ...field }) => ({
        ...field,
        normalized: normalized && typeof normalized === 'object'
          ? Object.fromEntries(Object.entries(normalized).filter(([key]) => key !== 'accepted'))
          : normalized,
      })),
    };
  })(),
  automaticResult: structuredClone(grading ?? null),
  automaticScore: automaticScore !== null
    && automaticScore !== undefined
    && Number.isFinite(Number(automaticScore))
    ? clamp(automaticScore)
    : scoreGradingResult(grading),
  submittedAt: submittedAt || new Date().toISOString(),
  source,
  gradingAuthority,
  graderVersion,
  contentVersion: question?.contentVersion ?? question?.version ?? null,
  answerKeyVersion: question?.answerKeyVersion ?? question?.version ?? null,
  // What the attempt was graded against, so the inspector can say when the
  // key has changed since: the question's id and a fingerprint of its key
  // (responseInspectorReasons.mjs) — never the key itself.
  questionId: question?.questionId ?? null,
  answerKeyFingerprint: answerKeyFingerprint(question),
  deliveredInstanceAuthority: deliveredInstanceAuthority?.authoritative === true
    ? structuredClone(deliveredInstanceAuthority)
    : null,
});

export const legacyRecordedResponse = (record) => {
  const parts = list(record?.partGrades)
    .filter((part) => part?.id && Object.prototype.hasOwnProperty.call(part, 'response'));
  if (!parts.length) return null;
  return {
    kind: 'fields',
    type: 'legacy',
    value: '',
    fields: parts.map((part) => ({
      id: String(part.id),
      value: part.response,
      isComplete: part.isComplete === true,
    })),
    provenance: 'legacy-grader-recorded-parts',
    label: 'Recorded grader response (legacy)',
  };
};

export const resolveGradedWorkspace = ({
  document,
  questionIndex,
  variantIndex = 0,
  submittedAt = null,
} = {}) => {
  const entries = readWorkspaceDraftEntries(document).filter((entry) => (
    entry.questionIndex === Number(questionIndex)
    && Number(entry.variantIndex ?? 0) === Number(variantIndex)
    && !String(entry.key).split(':').includes('practice')
    && String(entry.key).split(':').includes('student')
  ));
  if (!entries.length) {
    return {
      available: false,
      reason: 'No server-backed graded workspace is available. Work held only on a disconnected device cannot be inspected yet.',
      entries: [],
    };
  }
  const savedAt = Math.max(...entries.map((entry) => Number(entry.savedAt) || 0));
  const documentUpdatedAt = millis(document?.updatedAt);
  const submittedMs = millis(submittedAt);
  return {
    available: true,
    provenance: 'server-workspace-draft',
    sessionBucket: 'student',
    variantIndex: Number(variantIndex) || 0,
    savedAt,
    documentUpdatedAt,
    relationToSubmission: submittedMs === null
      ? 'unknown'
      : savedAt > submittedMs
        ? 'newer'
        : savedAt < submittedMs
          ? 'older'
          : 'same-time',
    entries: entries.map((entry) => ({
      key: entry.key,
      scope: String(entry.key).split(':').slice(9).join(':') || 'question',
      value: entry.value,
      savedAt: entry.savedAt,
    })),
  };
};

export const automaticQuestionScore = (record) => Math.round(
  getQuestionCredit({ ...normalizeQuestionRecord(record), gradeOverride: null }) * 100,
);

export const overrideAppliesToRecord = (record, override = null) => {
  if (override?.active !== true || !Number.isFinite(Number(override.score))) return false;
  const recordAttempts = Number(record?.totalAttempts ?? record?.attemptCount ?? 0);
  const overrideAttempts = Number(override?.totalAttempts);
  if (!Number.isFinite(overrideAttempts) || overrideAttempts !== recordAttempts) return false;
  const recordVariant = Number(record?.variantIndex ?? 0);
  const overrideVariant = Number(override?.variantIndex);
  if (!Number.isFinite(overrideVariant) || overrideVariant !== recordVariant) return false;

  const overrideSubmissionId = String(override?.submissionId || '');
  if (overrideSubmissionId) {
    return overrideSubmissionId === String(record?.lastSubmissionId || '');
  }
  const overrideLastAttemptAt = String(override?.lastAttemptAt || '');
  return Boolean(overrideLastAttemptAt)
    && overrideLastAttemptAt === String(record?.lastAttemptAt || record?.academicOccurredAt || '');
};

export const effectiveQuestionScore = (record, override = null) => (
  overrideAppliesToRecord(record, override)
    ? clamp(override.score)
    : automaticQuestionScore(record)
);

/*
 * A SECTION'S ACADEMIC-INTEGRITY ZERO HOLDS WHATEVER THE ATTEMPTS. A confirmed
 * section consequence is a teacher's decision, not a correction of one
 * attempt: the gradebook and Classroom apply it to every question of the
 * section though the record's attempts no longer match it
 * (classroomSectionGrade.js and functionsCommon.js
 * teacherOverrideAppliesToRecord), where overrideAppliesToRecord, which reads
 * one attempt's correction, does not. Apply Corrected Grade read the question
 * under such a zero at its automatic score, and a replay above that wrote an
 * attempt's override over the zero, lifting it on that question.
 */
export const sectionZeroHolds = (override = null) => Boolean(
  override?.active === true
  && override.persistent === true
  && override.source === 'teacher-section-zero'
  && Number.isFinite(Number(override.score)),
);

/*
 * APPLY CORRECTED GRADE RAISES A SCORE, AND NEVER LOWERS ONE (the owner,
 * 2026-11-19).
 *
 * The replay grades the response the record holds, the student's last one, so
 * its score can be lower than the score the student stands on, which counts
 * their best attempt or a teacher's override: a question with a best attempt
 * of 50% and a last of 0% went to 0% when a teacher pressed a button named
 * "corrected". The replay now applies only when it raises the standing score.
 * Otherwise nothing is written, not even an override at the same score, which
 * would hold the question there against a later re-grade, and the teacher is
 * told why. A teacher who means to lower a score still can, with Set Score.
 */
export const correctedGradeFromReplay = ({ replayScore, standingScore, sectionZero = false } = {}) => {
  // A section's academic-integrity zero is the teacher's decision about the
  // whole section, not a grade a replay corrects (sectionZeroHolds).
  if (sectionZero) {
    return { apply: false, reason: 'This question is under its section\'s academic-integrity zero, which a corrected grade does not lift.' };
  }
  const replay = Number(replayScore);
  const standing = Number(standingScore);
  if (replayScore === null || replayScore === undefined || !Number.isFinite(replay)) {
    return { apply: false, reason: 'The replay has no score to apply.' };
  }
  if (Number.isFinite(standing) && replay < standing) {
    return {
      apply: false,
      reason: `The corrected grade (${replay}%) is lower than the student's current score (${standing}%), and Apply Corrected Grade never lowers a score. To lower it, enter the score and press Set Score.`,
    };
  }
  if (Number.isFinite(standing) && replay === standing) {
    return { apply: false, reason: `The corrected grade is the student's current score (${standing}%), so there is nothing to change.` };
  }
  return { apply: true, score: clamp(replay) };
};

export const effectiveGradeStatus = (record, override = null) => {
  const score = effectiveQuestionScore(record, override);
  const overridden = overrideAppliesToRecord(record, override);
  return {
    score,
    overridden,
    automaticStatus: record?.status || 'unattempted',
    status: overridden
      ? (score >= 100 ? 'correct' : score > 0 ? 'partial' : 'incorrect')
      : (record?.status || 'unattempted'),
    label: overridden
      ? (score >= 100 ? 'Teacher assigned · Correct' : `Teacher assigned · ${score}%`)
      : null,
  };
};

const questionNeedsDeliveredAuthority = (question = {}) => Boolean(
  ['algebra', 'fraction', 'numberLine'].includes(String(question?.type || ''))
  // A Question Family slot is a template, generator or not: the student
  // answered an instance built from it, and ingestion graded that instance,
  // rebuilt from the attempt's delivery pin (questionFamilyGrading.mjs).
  || isFamilyBackedQuestion(question)
  || question?.generator
  || question?.variantGenerator
  || (Array.isArray(question?.variants) && question.variants.length)
  || question?.personalized
  || question?.autoDifferentiation
  || question?.adaptation
  || question?.differentiation?.mode === 'auto'
  || question?.differentiation?.bandProfiles,
);

export const authoritativeQuestionForInspection = ({ question, evidence } = {}) => {
  if (evidence?.deliveredInstanceAuthority?.authoritative === true
      && evidence.deliveredInstanceAuthority.question) {
    return {
      authoritative: true,
      question: evidence.deliveredInstanceAuthority.question,
      source: 'stored-delivered-instance',
    };
  }
  if (questionNeedsDeliveredAuthority(question)) {
    return {
      authoritative: false,
      question: null,
      source: 'template-not-authoritative',
      reason: EXPECTED_UNAVAILABLE,
    };
  }
  return { authoritative: true, question, source: 'identity-delivered-assignment-question' };
};

/*
 * The question to replay against: a delivered instance the evidence stored;
 * a Question Family instance rebuilt from the record's validated delivery pin
 * (when the caller supplies the assignment); or the stored question with the
 * runtime repair QuestionEngine applies — exactly what ingestion graded.
 */
const replayQuestion = ({ question, attemptRecord, evidence, assignment, questionIndex, studentId, classId }) => {
  const authority = authoritativeQuestionForInspection({ question, evidence });
  if (authority.authoritative) {
    return {
      ...authority,
      question: authority.source === 'stored-delivered-instance' ? authority.question : deliveredQuestionForGrading(authority.question),
    };
  }
  if (assignment && isFamilyBackedQuestion(question) && attemptRecord?.familyDelivery) {
    let family = null;
    try {
      family = resolveServerGradingQuestion({
        assignment,
        question,
        questionIndex: Number(questionIndex) || 0,
        variantIndex: Number(attemptRecord?.variantIndex) || 0,
        canonicalRecord: attemptRecord,
        studentId,
        classId,
      });
    } catch {
      // A pin that cannot be read rebuilds nothing: the template stays
      // unauthoritative, and the inspector says so rather than fail.
    }
    if (family?.question) return { authoritative: true, question: family.question, source: 'family-delivery-pin' };
  }
  return authority;
};

/*
 * WHAT A PART'S GRADE IS, AND NOTHING ABOUT HOW IT IS SPELLED.
 *
 * The recorded parts are the attempt record's own shape (attemptPolicy.mjs
 * compactParts: `graded: true` written out, its own key order, the response cut
 * to 240 characters, the label as it was), while a replay's parts are the
 * grader's (gradingResult.mjs). Compared as text, the two never matched, so
 * every replay of a real attempt — a correct one included — reported a grading
 * discrepancy. They are compared by verdict: graded, complete, correct, credit
 * and weight. A relabelled part is not a different grade.
 */
const partCredit = (part) => (Number.isFinite(Number(part?.credit))
  ? Math.max(0, Math.min(1, Number(part.credit)))
  : (part?.isCorrect === true ? 1 : 0));
const partWeight = (part) => (Number(part?.weight ?? part?.scoreWeight) > 0
  ? Math.min(20, Number(part.weight ?? part.scoreWeight))
  : 1);
const partVerdict = (part) => ({
  graded: part?.graded !== false,
  isComplete: part?.isComplete === true,
  isCorrect: part?.isCorrect === true,
  credit: Math.round(partCredit(part) * 1000) / 1000,
  weight: partWeight(part),
});
const gradedPartDifferences = (originalResult, currentResult) => {
  const original = new Map(list(originalResult?.parts).map((part) => [String(part?.id), part]));
  const current = new Map(list(currentResult?.parts).map((part) => [String(part?.id), part]));
  const ids = [...new Set([...current.keys(), ...original.keys()])];
  return ids
    .filter((id) => !original.has(id) || !current.has(id) || json(partVerdict(original.get(id))) !== json(partVerdict(current.get(id))))
    .map((id) => ({ id, original: original.get(id) || null, current: current.get(id) || null }));
};

/** A replay's score as this answer's grade: its late points still come off (latePoints.mjs), so correcting a key never undoes them. */
export const scoreAfterLate = (score, record) => (record?.latePoints && Number.isFinite(score) ? Math.round(creditAfterLate(score / 100, record) * 100) : score);

/*
 * The replay, and the question it marked against. The question stays on the
 * server: the inspector's reasons read it (responseInspectorReasons.mjs), and
 * the model the teacher's screen receives carries only its key's fingerprint.
 */
const replayWithQuestion = ({
  question,
  attemptRecord,
  gradingEvidence,
  assignment = null,
  questionIndex = null,
  studentId = null,
  classId = null,
  // The question already resolved by replayQuestion, when the caller has it.
  graded = null,
} = {}) => {
  const evidence = gradingEvidence || null;
  if (!evidence?.submittedResponse) {
    return {
      question: null,
      replay: {
        available: false,
        adapter: 'none',
        reason: 'The historical submitted response snapshot is unavailable, so exact replay is unavailable.',
      },
    };
  }
  const authority = graded || replayQuestion({ question, attemptRecord, evidence, assignment, questionIndex, studentId, classId });
  if (!authority.authoritative) {
    return {
      question: null,
      replay: {
        available: false,
        adapter: 'unsupported-safe-inspection',
        reason: authority.reason,
      },
    };
  }
  const deliveredQuestion = authority.question;
  const support = serverResponseGradingSupport(deliveredQuestion);
  if (!support.supported) {
    return {
      question: deliveredQuestion,
      replay: {
        available: false,
        adapter: 'unsupported-safe-inspection',
        reason: `Replay unavailable for this question type or delivery mode (${support.reason}). Stored response and grading evidence remain inspectable.`,
      },
    };
  }
  const currentResult = gradeServerResponse({
    question: deliveredQuestion,
    response: evidence.submittedResponse,
  });
  if (!currentResult.graded) {
    return {
      question: deliveredQuestion,
      replay: {
        available: false,
        adapter: 'shared-grading-registry',
        reason: `The shared grader could not replay this response (${currentResult.reason || 'unknown reason'}).`,
      },
    };
  }
  const originalResult = evidence.automaticResult || null;
  const originalScore = Number.isFinite(Number(evidence.automaticScore))
    ? Number(evidence.automaticScore)
    : null;
  const currentScore = scoreGradingResult(currentResult);
  const fieldDifferences = gradedPartDifferences(originalResult, currentResult);
  const verdictChanged = typeof originalResult?.isCorrect === 'boolean'
    && originalResult.isCorrect !== (currentResult.isCorrect === true);
  const partless = !list(originalResult?.parts).length && !list(currentResult.parts).length;
  return {
    question: deliveredQuestion,
    replay: {
      available: true,
      adapter: 'shared-grading-registry',
      questionSource: authority.source || null,
      originalResult,
      originalScore: scoreAfterLate(originalScore, attemptRecord),
      currentResult,
      currentScore: scoreAfterLate(currentScore, attemptRecord),
      fieldDifferences,
      // A discrepancy is a different VERDICT for the same snapshot: a part
      // marked differently, or the whole. `originalScore` is the question's
      // automatic credit (its best attempt), not this snapshot's, so it decides
      // only where neither result has parts to compare.
      discrepancy: fieldDifferences.length > 0 || verdictChanged || (partless && originalScore !== currentScore),
      gradingTrace: buildGradingTrace({
        question: deliveredQuestion,
        response: evidence.submittedResponse,
        grading: currentResult,
      }),
      // The key this replay marked against, as a fingerprint: compared with
      // the one stored at grading to say whether the key has changed since.
      answerKey: answerKeyFingerprint(deliveredQuestion),
    },
  };
};

export const replayResponse = (options = {}) => replayWithQuestion(options).replay;

export const replayStoredResponse = ({
  question,
  record,
  gradingEvidence = null,
  assignment = null,
  questionIndex = null,
  studentId = null,
  classId = null,
} = {}) => replayResponse({
  question,
  attemptRecord: record,
  gradingEvidence,
  assignment,
  questionIndex,
  studentId,
  classId,
});

const submittedFieldMap = (submitted) => {
  if (submitted?.kind !== 'fields') return null;
  return Object.fromEntries(
    list(submitted.fields)
      .filter((field) => field?.id)
      .map((field) => [String(field.id), field.value]),
  );
};

const comparableWorkspaceResponse = (workspace, submitted) => {
  if (!workspace?.available) return { comparable: false, equal: null };
  const submittedFields = submittedFieldMap(submitted);
  if (submittedFields) {
    const ids = Object.keys(submittedFields);
    for (const entry of workspace.entries || []) {
      const candidates = [
        entry?.value,
        entry?.value?.answers,
        entry?.value?.responses,
        entry?.value?.fields,
      ];
      for (const candidate of candidates) {
        if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) continue;
        if (!ids.some((id) => Object.prototype.hasOwnProperty.call(candidate, id))) continue;
        const comparable = Object.fromEntries(ids.map((id) => [id, candidate[id] ?? '']));
        return {
          comparable: true,
          equal: json(comparable) === json(submittedFields),
          workspaceValue: comparable,
          submittedValue: submittedFields,
        };
      }
    }
    return { comparable: false, equal: null };
  }

  if ((workspace.entries || []).length === 1 && submitted?.value !== undefined) {
    const workspaceValue = workspace.entries[0]?.value;
    if (
      workspaceValue === null
      || ['string', 'number', 'boolean'].includes(typeof workspaceValue)
    ) {
      return {
        comparable: true,
        equal: json(workspaceValue) === json(submitted.value),
        workspaceValue,
        submittedValue: submitted.value,
      };
    }
  }
  return { comparable: false, equal: null };
};

/*
 * "WHY WAS THIS MARKED WRONG?" — EVERY REASON THE EVIDENCE SUPPORTS, IN ORDER.
 *
 * `reasons` lists each one that is true, most telling first; the first is also
 * spread on the diagnosis itself (`code`, `explanation`, `values`), which is
 * what this returned before the list existed. The order: no history, the key
 * changed since grading, replay disagrees, a blank box, not saved before the
 * close, read differently from how it was typed, equal to the key but refused
 * by a form rule, the saved workspace differs, some parts wrong — and only when
 * nothing else explains it, "does not match the accepted answer".
 *
 * `question` is the question the replay marked against (replayWithQuestion):
 * the three key-reading reasons are decided against it, and never without a
 * replay of the stored snapshot, so they speak of the grader and key as they
 * are now (responseInspectorReasons.mjs).
 */
const gradedPartCount = (result) => Math.max(1, list(result?.parts).filter((part) => part?.graded !== false).length);

export const diagnoseResponse = ({
  record,
  workspace = null,
  replay = null,
  gradingEvidence = null,
  question = null,
} = {}) => {
  const evidence = gradingEvidence;
  const submitted = evidence?.submittedResponse;
  if (!submitted) {
    const only = legacyRecordedResponse(record)
      ? {
        code: 'legacy-evidence',
        explanation: 'An exact submitted snapshot was not retained. The field values below are the responses recorded by the historical grader.',
      }
      : {
        code: 'insufficient-history',
        explanation: 'Insufficient historical data to determine the cause. The submitted response snapshot is unavailable.',
      };
    return { ...only, reasons: [only] };
  }
  const reasons = [];
  const keyChange = question
    ? findAnswerKeyChange({
      evidence,
      question,
      currentFingerprint: replay?.answerKey ?? answerKeyFingerprint(question),
      currentTrace: replay?.gradingTrace ?? null,
    })
    : { known: false, changed: false, unsettled: false, details: [] };
  if (keyChange.changed) reasons.push(answerKeyChangeReason(keyChange, { replayAvailable: replay?.available === true }));
  if (replay?.discrepancy) {
    reasons.push({
      code: 'grader-version-discrepancy',
      explanation: 'The current grader result differs from the original grader result.',
      values: { original: replay.originalResult, current: replay.currentResult },
    });
  }
  if (submitted.kind === 'fields'
      && list(submitted.fields).some((field) => String(field?.value ?? '').trim() === '')) {
    reasons.push({
      code: 'missing-submitted-field',
      explanation: 'At least one submitted field was blank or missing, even if a saved workspace contains a value.',
      values: { submitted },
    });
  }
  if (record?.persistencePending === true) {
    reasons.push({
      code: 'not-persisted-before-close',
      explanation: 'The response was not persisted before the assignment closed.',
    });
  }
  // Only against a key known to be the one graded: an older fingerprint that
  // cannot say whether a box's key changed settles nothing (unsettled).
  if (question && replay?.available === true && !keyChange.changed && !keyChange.unsettled) {
    const graded = { question, response: submitted, original: evidence.automaticResult, current: replay.currentResult };
    const totalParts = gradedPartCount(evidence.automaticResult);
    const misread = findParserChanges(graded);
    if (misread.length) reasons.push(parserChangeReason(misread, { totalParts }));
    const explained = new Set(misread.map((finding) => finding.id));
    const equivalent = findEquivalentRejections(graded).filter((finding) => !explained.has(finding.id));
    if (equivalent.length) reasons.push(equivalentRejectionReason(equivalent, { totalParts }));
  }
  const workspaceComparison = comparableWorkspaceResponse(workspace, submitted);
  if (workspaceComparison.comparable && !workspaceComparison.equal) {
    const timing = workspace?.relationToSubmission || 'unknown';
    const explanation = timing === 'older'
      ? 'The saved workspace differs from the submitted response, but the workspace is older than the submission. The submitted snapshot is the response that was graded.'
      : timing === 'newer'
        ? 'The saved workspace differs from the submitted response and was saved after submission. This may represent later editing; the submitted snapshot remains the response that was graded.'
        : 'The saved workspace differs from the submitted response. The submitted snapshot is the response that was graded.';
    reasons.push({
      code: 'workspace-submission-divergence',
      explanation,
      values: workspaceComparison,
    });
  }
  const result = replay?.currentResult || evidence.automaticResult;
  if (list(result?.parts).length > 1 && list(result.parts).some((part) => !part.isCorrect)) {
    reasons.push({
      code: 'multipart-partial',
      explanation: 'One or more parts of this multi-part response were missing or incorrect.',
      values: { parts: result.parts },
    });
  }
  if (!reasons.length) {
    reasons.push(result?.isCorrect === false
      ? {
        code: 'genuinely-incorrect',
        explanation: 'The stored submitted response does not match the accepted answer under the grader used here.',
      }
      : {
        code: 'correct',
        explanation: 'The stored submitted response matches the accepted answer.',
      });
  }
  const [primary] = reasons;
  return {
    code: primary.code,
    explanation: primary.explanation,
    ...(primary.values !== undefined ? { values: primary.values } : {}),
    reasons,
  };
};

const expectedFor = (authority) => {
  if (!authority.authoritative) {
    return { available: false, reason: authority.reason, value: null };
  }
  const authoritativeQuestion = authority.question || {};
  const value = list(authoritativeQuestion.answerFields).length
    ? Object.fromEntries(authoritativeQuestion.answerFields.map((field) => [
      field.id,
      answerCandidatesForField(field),
    ]))
    : (authoritativeQuestion.acceptedAnswers
      || authoritativeQuestion.answer
      || authoritativeQuestion.solution
      || authoritativeQuestion.target
      || null);
  return { available: true, reason: null, value };
};

export const expectedAnswers = ({ question, evidence } = {}) => expectedFor(authoritativeQuestionForInspection({ question, evidence }));

export const buildInspectorModel = ({
  assignment,
  question,
  questionIndex = null,
  section,
  student,
  record,
  workspace = null,
  override = null,
  gradingEvidence = null,
  auditHistory = [],
} = {}) => {
  const evidence = gradingEvidence || null;
  // The question this attempt was graded against, resolved once for the
  // replay, the diagnosis and the teacher's columns alike (replayQuestion).
  const graded = replayQuestion({
    question,
    attemptRecord: record,
    evidence,
    assignment,
    questionIndex,
    studentId: student?.id || null,
    classId: student?.classId || null,
  });
  // The trace and Expected read the stored question when it is the one
  // delivered; for a Question Family slot, the instance its pin rebuilds —
  // never the template, whose key is no student's.
  const authority = graded.source === 'family-delivery-pin'
    ? graded
    : authoritativeQuestionForInspection({ question, evidence });
  const { replay, question: replayedQuestion } = replayWithQuestion({
    question,
    attemptRecord: record,
    gradingEvidence: evidence,
    graded,
  });
  const legacy = evidence?.submittedResponse ? null : legacyRecordedResponse(record);
  const teacherTrace = evidence?.submittedResponse && authority.authoritative
    ? buildGradingTrace({
      question: authority.question,
      response: evidence.submittedResponse,
      grading: evidence.automaticResult,
    })
    : null;
  const expected = expectedFor(authority);
  const automaticResult = evidence?.automaticResult || {
    parts: record?.partGrades || [],
    isCorrect: record?.status === 'correct',
  };
  const gradingTrace = teacherTrace || replay?.gradingTrace || evidence?.gradingTrace || null;
  return {
    assignment: {
      id: assignment?.id || assignment?.assignmentId || null,
      title: assignment?.title || 'Unavailable',
    },
    section: {
      title: section?.title || 'Unavailable',
      role: section?.role || question?.activityRole || 'Unavailable',
    },
    question: {
      id: question?.questionId || 'Unavailable',
      // A Question Family slot's own prompt has the family's placeholders,
      // not the student's numbers: the instance's is the one they were shown.
      prompt: (authority.source === 'family-delivery-pin' ? authority.question?.prompt : null) || question?.prompt || 'Unavailable',
      type: question?.type || question?.toolId || 'Unavailable',
    },
    // The student's name, or the explicit 'Name unavailable' — never the id,
    // which is reported separately (idLabel) for the screen to show as an id.
    student: {
      id: student?.id || null,
      name: studentNameForStorage({ ...student, studentId: student?.id }) || STUDENT_NAME_UNAVAILABLE,
      idLabel: studentIdLabel(student?.id) || null,
    },
    attemptNumber: Number(record?.totalAttempts || record?.attemptCount) || null,
    automaticScore: evidence?.automaticScore ?? (record?.latePoints ? Math.round(getQuestionCredit(beforeLatePoints(record)) * 100) : automaticQuestionScore(record)),
    ...(record?.latePoints ? { latePoints: record.latePoints, scoreAfterLate: automaticQuestionScore(record) } : {}),
    assignedScore: effectiveQuestionScore(record, override),
    effectiveStatus: effectiveGradeStatus(record, override),
    override: overrideAppliesToRecord(record, override) ? override : null,
    states: {
      rawInput: null,
      workspace,
      submitted: evidence?.submittedResponse ?? null,
      submittedProvenance: evidence?.submissionProvenance ?? null,
      legacyRecorded: legacy,
      gradingTrace,
    },
    expected: expected.value,
    expectedAvailable: expected.available,
    expectedUnavailableReason: expected.reason,
    automaticResult,
    timestamps: {
      inputUpdatedAt: null,
      workspaceSavedAt: workspace?.savedAt || null,
      workspaceDocumentUpdatedAt: workspace?.documentUpdatedAt || null,
      submittedAt: evidence?.submittedAt || record?.lastAttemptAt || null,
      finalizedAt: record?.finalizedAt || null,
    },
    versions: {
      content: evidence?.contentVersion ?? null,
      answerKey: evidence?.answerKeyVersion ?? null,
      grader: evidence?.graderVersion ?? null,
      // The question's versions today, beside the ones it was graded with.
      currentContent: question?.contentVersion ?? question?.version ?? null,
      currentAnswerKey: question?.answerKeyVersion ?? question?.version ?? null,
    },
    replay,
    // What Apply Corrected Grade would do with this replay: it applies only
    // when it raises the score the student stands on (correctedGradeFromReplay).
    correctedGrade: replay?.available
      ? correctedGradeFromReplay({ replayScore: replay.currentScore, standingScore: effectiveQuestionScore(record, override), sectionZero: sectionZeroHolds(override) })
      : null,
    diagnosis: diagnoseResponse({ record, workspace, replay, gradingEvidence: evidence, question: replayedQuestion }),
    // The field-by-field view, for every question type (responseInspectorView.mjs):
    // read with the question the student was shown when it is known.
    view: buildResponseView({
      question: replayedQuestion || (authority.authoritative ? authority.question : question),
      response: evidence?.submittedResponse ?? legacy,
      provenance: evidence?.submittedResponse ? 'submitted' : legacy ? 'legacy' : 'none',
      result: automaticResult,
      workspace,
      expected,
      trace: gradingTrace,
    }),
    auditHistory: list(auditHistory),
  };
};

export const scoreWithFieldOverride = (record, overrides) => {
  const parts = list(record?.partGrades).filter((part) => part?.graded !== false);
  if (!parts.length) throw new Error('Part-level credit is unavailable for this historical attempt.');
  let earned = 0;
  let possible = 0;
  parts.forEach((part) => {
    const weight = Number(part?.weight ?? part?.scoreWeight) > 0
      ? Number(part.weight ?? part.scoreWeight)
      : 1;
    const automaticCredit = Number.isFinite(Number(part?.credit))
      ? clamp(Number(part.credit) * 100)
      : (part?.isCorrect ? 100 : 0);
    const key = String(part.id);
    const credit = Object.prototype.hasOwnProperty.call(overrides || {}, key)
      ? clamp(overrides[key])
      : automaticCredit;
    earned += credit * weight;
    possible += 100 * weight;
  });
  return possible ? Math.round((earned / possible) * 100) : 0;
};

export const buildGradeOverride = ({
  record,
  previousOverride = null,
  score,
  fieldId = null,
  reason,
  note = '',
  actor,
  at = new Date().toISOString(),
  source = 'teacher-override',
} = {}) => {
  if (!OVERRIDE_REASONS.includes(reason)) throw new Error('A valid override reason is required.');
  if (!actor?.uid) throw new Error('An authenticated teacher identity is required.');
  const requested = Number(score);
  if (!Number.isFinite(requested) || requested < 0 || requested > 100) {
    throw new Error('Score must be between 0 and 100.');
  }
  const previousApplies = overrideAppliesToRecord(record, previousOverride);
  const previousScore = effectiveQuestionScore(record, previousOverride);
  const fieldOverrides = { ...(previousApplies ? previousOverride?.fieldOverrides : {}) };
  if (fieldId) {
    const parts = list(record?.partGrades).filter((part) => part?.graded !== false);
    if (!parts.some((part) => String(part?.id) === String(fieldId))) {
      throw new Error('That response part is not available for a part-level override.');
    }
    fieldOverrides[String(fieldId)] = requested;
  }
  const nextScore = fieldId
    ? scoreWithFieldOverride(record, fieldOverrides)
    : requested;
  const audit = {
    type: source,
    actor: {
      uid: actor.uid,
      email: actor.email || null,
      name: actor.name || null,
    },
    at,
    previousScore,
    newScore: nextScore,
    reason,
    note: String(note || '').slice(0, 1000),
    fieldId: fieldId ? String(fieldId) : null,
  };
  return {
    // This projection lives on the student-readable grades document because
    // the normal Grade Center must be able to show the assigned score. Keep it
    // deliberately free of teacher identity and private notes; those belong
    // only in the server-only gradeOverrideAudits subcollection.
    override: {
      active: true,
      score: nextScore,
      fieldOverrides,
      updatedAt: at,
      source,
      // The fixed reason the teacher picked (OVERRIDE_REASONS), so the
      // student's "What changed" can say why (NV15). The label only: the
      // teacher's note stays in the audit.
      reason,
      automaticScore: automaticQuestionScore(record),
      submissionId: record?.lastSubmissionId ? String(record.lastSubmissionId) : null,
      lastAttemptAt: record?.lastAttemptAt || record?.academicOccurredAt || null,
      variantIndex: Number(record?.variantIndex ?? 0),
      totalAttempts: Number(record?.totalAttempts ?? record?.attemptCount ?? 0),
    },
    audit,
  };
};

export const restoreAutomaticScore = ({
  record,
  previousOverride = null,
  actor,
  reason,
  note = '',
  at = new Date().toISOString(),
} = {}) => {
  if (!OVERRIDE_REASONS.includes(reason)) throw new Error('A valid override reason is required.');
  if (!actor?.uid) throw new Error('An authenticated teacher identity is required.');
  if (!overrideAppliesToRecord(record, previousOverride)) {
    throw new Error('There is no active teacher override for this submitted attempt to restore.');
  }
  const automaticScore = automaticQuestionScore(record);
  return {
    override: null,
    audit: {
      type: 'restore-automatic',
      actor: {
        uid: actor.uid,
        email: actor.email || null,
        name: actor.name || null,
      },
      at,
      previousScore: effectiveQuestionScore(record, previousOverride),
      newScore: automaticScore,
      reason,
      note: String(note || '').slice(0, 1000),
      fieldId: null,
    },
  };
};

export const correctedDolProjection = ({
  existingByDate = {},
  dateKey,
  score,
  questionIndices,
  correctedAt = new Date().toISOString(),
} = {}) => {
  const previous = existingByDate?.[dateKey] || null;
  const projection = dolSectionProjection({
    existing: existingByDate,
    dateKey,
    score,
    questionIndices,
    recordedAt: correctedAt,
    finalize: previous?.finalized === true,
    correctionReason: 'teacher-grade-override',
  });
  if (!projection) throw new Error('The DOL correction could not produce a safe projection.');
  return projection;
};
