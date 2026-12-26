/*
 * GRADING A FAMILY-BACKED QUESTION ON THE SERVER.
 *
 * For every other generated question the server cannot re-create what the
 * student saw, so it stores the browser's verdict (`gradedBy: 'client'`). A
 * family-backed question is different: the generator is shared code and the
 * student's work carries a delivery pin, so ingestion can rebuild the exact
 * instance and mark the raw response itself with the same grading contract the
 * browser used.
 *
 * WHICH PIN. The pin sent with this attempt describes precisely what that
 * device displayed, so it is preferred; the canonical record's pin (written by
 * an earlier attempt) is the fallback for envelopes from older clients. A pin
 * for a different variant is never used — after "New Question" the old
 * instance is not the question being answered.
 *
 * Pure: no Firestore, no clock.
 */

import {
  familySlotKey,
  isFamilyBackedQuestion,
  questionAtPinnedFamilyVersion,
  reproduceFamilyQuestionFromPin,
  resolveFamilyQuestionInstance,
} from './questionFamilyInstance.mjs';
import {
  ALLOCATION_BASIS,
  allocationIndexFor,
  learnerToken,
  normalizeDeliveryPin,
  readGenerationSeats,
  resolveLearnerSeat,
} from './questionGenerationIdentity.mjs';
// LIGHT: the support question is answered from the grading manifest alone.
// The graders themselves are in serverGrading/serverResponseGrading.mjs,
// which this module must not import — the student app imports this file.
import { serverResponseGradingSupport } from './serverGrading/gradingSupport.mjs';
import './answerUtils.mjs'; // the reader of a pair's key, which gradingSupport.mjs asks (pairKeyReader.mjs)
import { getPlatformQuestionFamily } from './questionFamilyRegistry.mjs';
import { deliveredQuestionForGrading, runtimeRepairedQuestion } from './serverGrading/deliveredQuestion.mjs';
import { gradeStepAlgebraFinalAnswer } from './serverGrading/stepAlgebraFinalAnswer.mjs';
import { effectiveFlatSupportProfile } from './supportProfileModel.mjs';

export const FAMILY_DELIVERY_VERIFICATION = Object.freeze({
  SEAT_VERIFIED: 'seat-verified',
  SEAT_MISMATCH: 'seat-mismatch',
  PROVISIONAL: 'provisional',
  SHARED: 'shared',
  UNSEATED_ASSIGNMENT: 'unseated-assignment',
});

/**
 * How the pin relates to the seat the server can see for this student.
 * Informational — recorded for diagnostics, never used to refuse work the
 * student has already done against the question they were shown.
 */
export const verifyDeliveryPinSeat = ({ assignment = null, studentId = null, classId = null, pin = null } = {}) => {
  const normalized = normalizeDeliveryPin(pin);
  if (!normalized) return null;
  if (normalized.basis === ALLOCATION_BASIS.SHARED) return FAMILY_DELIVERY_VERIFICATION.SHARED;
  const seatInfo = resolveLearnerSeat({ assignment, studentId, classId });
  if (seatInfo.basis !== ALLOCATION_BASIS.SEATED) {
    return normalized.basis === ALLOCATION_BASIS.PROVISIONAL
      ? FAMILY_DELIVERY_VERIFICATION.PROVISIONAL
      : FAMILY_DELIVERY_VERIFICATION.UNSEATED_ASSIGNMENT;
  }
  if (normalized.basis === ALLOCATION_BASIS.PROVISIONAL) return FAMILY_DELIVERY_VERIFICATION.PROVISIONAL;
  return normalized.seat === seatInfo.seat
    ? FAMILY_DELIVERY_VERIFICATION.SEAT_VERIFIED
    : FAMILY_DELIVERY_VERIFICATION.SEAT_MISMATCH;
};

/*
 * IS THIS PIN ONE THIS STUDENT COULD HAVE BEEN SHOWN?
 *
 * A pin names an instance by its allocation (seat, variant, stride, index),
 * and reproduction replays exactly what it names. Without this check a student
 * could send a classmate's pin — copied from their screen or their grade
 * document — together with the classmate's answer, and be marked against the
 * classmate's question. So, before a pin is used:
 *
 *   - it must be for THIS slot;
 *   - a `seated` pin must name a seat this student's learner token holds in
 *     the assignment's seat map, in any class (a student who changed classes
 *     keeps the seat they were shown questions on);
 *   - a `shared` pin is only valid in a section the teacher set to "same
 *     questions for all students", where everyone has seat 0;
 *   - the index must be the allocation formula for that seat, and walking the
 *     family from it, exactly as the browser did, must land on the pinned
 *     fingerprint — so a pin cannot point its `resolvedIndex` anywhere else.
 *
 * A `provisional` pin (shown before the teacher's app seated the student) is
 * accepted on its own word: the device chose that seat, and the server cannot
 * tell later which provisional seat it was. That residual is recorded in
 * docs/architecture/SERVER_GRADING_COVERAGE.md.
 *
 * `keepPinnedVersion`: the pin is the record's canonical one, so a slot since
 * upgraded to a newer version of its family is walked at the pin's version
 * (RT03, questionFamilyInstance.mjs questionAtPinnedFamilyVersion).
 *
 * Returns null, or the reason the pin is refused.
 */
const sectionVariantMode = (assignment, role) => {
  const policy = Number(assignment?.schemaVersion) === 5 && assignment?.variantPolicy && typeof assignment.variantPolicy === 'object'
    ? assignment.variantPolicy
    : {};
  const roleKey = String(role || '').trim().toLowerCase();
  return String(policy.sectionModes?.[roleKey] || policy.mode || 'personalized').trim().toLowerCase();
};

export const deliveryPinAllocationProblem = ({ assignment = null, question = null, questionIndex = 0, pin = null, studentId = null, keepPinnedVersion = false } = {}) => {
  const normalized = normalizeDeliveryPin(pin);
  if (!normalized) return 'pin-invalid';
  const assignmentId = assignment?.id || '';
  const slot = familySlotKey({ assignmentId, question, storageIndex: questionIndex });
  if (normalized.slot && normalized.slot !== slot) return 'pin-slot-mismatch';
  if (normalized.basis === ALLOCATION_BASIS.SEATED) {
    const token = learnerToken(assignmentId, studentId);
    if (!token) return 'pin-seat-unverifiable';
    const held = Object.values(readGenerationSeats(assignment).byClassId).some((seats) => seats[token] === normalized.seat);
    if (!held) return 'pin-seat-not-held';
  } else if (normalized.basis === ALLOCATION_BASIS.SHARED) {
    if (normalized.seat !== 0 || normalized.stride !== 1 || sectionVariantMode(assignment, question?.activityRole) !== 'shared') {
      return 'pin-shared-outside-shared-section';
    }
  } else if (normalized.basis !== ALLOCATION_BASIS.PROVISIONAL) {
    // `preview` and `anonymous` are never a signed-in student's delivery.
    return 'pin-basis-not-a-student-delivery';
  }
  if (normalized.index !== allocationIndexFor({ seat: normalized.seat, variant: normalized.variant, stride: normalized.stride })) {
    return 'pin-index-not-allocated';
  }
  const walkedQuestion = (keepPinnedVersion && questionAtPinnedFamilyVersion(question, normalized)) || question;
  const walkLandsOnPin = (legacyWrapExclusion) => {
    const walked = resolveFamilyQuestionInstance({
      question: walkedQuestion,
      assignmentId,
      storageIndex: questionIndex,
      slotKey: slot,
      support: normalized.support,
      legacyWrapExclusion,
      allocation: {
        seat: normalized.seat,
        variant: normalized.variant,
        stride: normalized.stride,
        index: normalized.index,
        basis: normalized.basis,
      },
    });
    return !walked.error && walked.instance?.fingerprint === normalized.fingerprint;
  };
  // A pin written before wrapped variants excluded the student's earlier
  // versions as delivered still names a question this student was really
  // allocated then, so it is verified against that walk too.
  if (walkLandsOnPin(false) || walkLandsOnPin(true)) return null;
  return 'pin-index-not-allocated';
};

/*
 * THE SUPPORTS A STUDENT'S PIN MAY NAME (SI03, VH-48).
 *
 * A family can narrow its numbers for a student support (`supportConstraints`,
 * e.g. "reduce-complexity"), and a delivery pin names the support its instance
 * was built under. The browser picks that support from the student's own
 * profile (src/problemGenerator.js, studentHasSupport), so without a check a
 * forged pin could choose the narrower list for a student who has no such
 * support. The server asks the same question of the same profile: the grade
 * document's `profile`, or the row itself when it has none (App.jsx reads
 * `studentData.profile || studentData`), through the same effective view
 * (supportProfileModel.mjs effectiveFlatSupportProfile, which
 * src/studentSupport.js normalizeStudentProfile uses too).
 *
 * A support counts if the profile granted it at ANY of the moments given — the
 * time the student did the work and the time the server heard of it — so a
 * plan that changes at midnight, or a queue that drains the next morning, never
 * refuses what the student was entitled to when they answered.
 */
export const familySupportsGranted = (gradeDocument = null, { at = [] } = {}) => {
  const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const row = isPlainObject(gradeDocument) ? gradeDocument : {};
  const stored = row.profile || row;
  const profile = isPlainObject(stored) ? stored : {};
  // A moment nobody recorded (null) is skipped, never read as 1970.
  const moments = (Array.isArray(at) ? at : [at])
    .filter((value) => value !== null && value !== undefined && value !== '')
    .map(Number)
    .filter((value) => Number.isFinite(value) && value > 0);
  const granted = new Set();
  (moments.length ? moments : [Date.now()]).forEach((nowValue) => {
    const flat = effectiveFlatSupportProfile(profile, { nowValue });
    [...flat.accommodations, ...flat.modifications].forEach((id) => granted.add(String(id).trim()));
  });
  granted.delete('');
  return [...granted].sort();
};

// The same delivery: everything that names the instance (its locator,
// `resolvedIndex`, may have been corrected by a rebuild).
const sameDelivery = (pin, other) => Boolean(pin && other)
  && pin.familyId === other.familyId
  && pin.familyVersion === other.familyVersion
  && pin.slot === other.slot
  && pin.variant === other.variant
  && pin.seat === other.seat
  && pin.stride === other.stride
  && pin.index === other.index
  && pin.basis === other.basis
  && pin.fingerprint === other.fingerprint
  && (pin.support || null) === (other.support || null);

/**
 * The question to grade against.
 *
 *   { familyBacked: false, question }                 any other question
 *   { familyBacked: true, question, pin, verification } rebuilt instance
 *   { familyBacked: true, question: null, reason }     cannot rebuild: the
 *                                                       caller keeps today's
 *                                                       client-verdict path
 */
export const resolveFamilyQuestionForGrading = ({
  assignment = null,
  question = null,
  questionIndex = 0,
  variantIndex = 0,
  canonicalRecord = null,
  claimedDelivery = null,
  studentId = null,
  classId = null,
  // The supports this student holds (familySupportsGranted). null: the caller
  // does not check — a teacher's inspection, or a regrade of records the
  // server already accepted, which must keep their verdicts.
  grantedSupports = null,
} = {}) => {
  if (!isFamilyBackedQuestion(question)) return { familyBacked: false, question, pin: null, reason: null };
  const variant = Math.max(0, Math.floor(Number(variantIndex) || 0));
  const granted = grantedSupports === null || grantedSupports === undefined ? null : new Set(grantedSupports);
  /*
   * A PIN THAT NAMES A SUPPORT THE STUDENT DOES NOT HOLD IS REFUSED (SI03).
   *
   * Refused rather than graded as the unsupported instance: that instance has
   * other numbers, so a student who was entitled when they were shown the
   * question would be marked wrong for a right answer. A refusal holds the work
   * for a teacher (needs-review), as for any pin the server cannot trust.
   *
   * The canonical record's own delivery is never refused for this: the server
   * accepted it with the student's first answer, so a support that has ended
   * since does not take away the question they started.
   */
  const supportNotHeld = (pin, canonicalDelivery) => Boolean(
    granted && pin?.support && !canonicalDelivery && !granted.has(pin.support),
  );
  const claimed = normalizeDeliveryPin(claimedDelivery);
  const canonical = normalizeDeliveryPin(canonicalRecord?.familyDelivery);
  // The pin this attempt carries first (it names what this device showed),
  // then the canonical record's — each only for the variant being answered.
  const candidates = [claimed, canonical]
    .filter((pin, index, all) => pin?.variant === variant && all.findIndex((other) => other?.fingerprint === pin.fingerprint && other?.index === pin.index) === index);
  if (!candidates.length) return { familyBacked: true, question: null, pin: null, reason: 'family-delivery-missing' };
  let refusal = null;
  for (const pin of candidates) {
    // Only the delivery the record's canonical pin names — written by the
    // server when it accepted this student's first answer — keeps its family
    // version after a content upgrade (RT03). A pin a submission claims for
    // anything else gets the slot as it is now.
    const keepPinnedVersion = sameDelivery(pin, canonical);
    if (supportNotHeld(pin, keepPinnedVersion)) {
      refusal ||= { pin, reason: 'family-pin-support-not-granted' };
      continue;
    }
    const reproduced = reproduceFamilyQuestionFromPin({
      question,
      assignmentId: assignment?.id || '',
      storageIndex: questionIndex,
      pin,
      keepPinnedVersion,
    });
    if (reproduced.error) {
      refusal ||= { pin, reason: `family-${reproduced.error}` };
      continue;
    }
    const problem = deliveryPinAllocationProblem({ assignment, question, questionIndex, pin, studentId, keepPinnedVersion });
    if (problem) {
      refusal ||= { pin, reason: `family-${problem}` };
      continue;
    }
    return {
      familyBacked: true,
      question: reproduced.question,
      pin,
      reason: null,
      // The generated parameters of the instance the SERVER reproduced, for a
      // registered platform family only (a teacher's assignment template has
      // no fixed parameter names). Read by the misconception classifiers
      // (misconceptionClassifiers.mjs) — never by grading.
      instanceValues: getPlatformQuestionFamily(reproduced.family?.id, reproduced.family?.version) === reproduced.family
        ? reproduced.instance?.values || null
        : null,
      verification: verifyDeliveryPinSeat({ assignment, studentId, classId, pin }),
      changedFromCanonical: Boolean(canonical && canonical.variant === variant && canonical.fingerprint !== pin.fingerprint),
    };
  }
  // A pin was offered and none can be trusted: the server cannot verify what
  // this student was shown. `refused` tells the caller to hold the work for a
  // teacher rather than fall back to the browser's verdict.
  return { familyBacked: true, question: null, pin: refusal.pin, reason: refusal.reason, refused: true };
};

/* ---------------------------------------------------------------------------
 * Marking a family instance's raw response — the server's view.
 *
 * Through the SAME shared grading registry every other path uses: an ordinary
 * type, a registry tool mode with a shared grader, or the Step Algebra
 * final-answer check. Recovery readiness, Pre-Flight and grading therefore
 * cannot disagree about which family tools the server can mark. The marking
 * itself is `gradeFamilyInstanceResponse` in
 * serverGrading/serverResponseGrading.mjs (heavy: it loads every grader).
 * ------------------------------------------------------------------------- */

/** Can the server mark a response to this built family instance? */
export const familyInstanceServerGradable = (question) => serverResponseGradingSupport(question).supported === true;

/** Why it cannot, when it cannot: the registry's reason and documented blocker. */
export const familyInstanceGradingSupport = (question) => serverResponseGradingSupport(question);

/**
 * THE QUESTION THE SERVER GRADES, for any stored question.
 *
 * Exactly what QuestionEngine renders: the stored question with the runtime
 * repair applied, then — for a Question Family slot — the instance rebuilt
 * from the validated delivery pin, then the word-problem layer's
 * normalization. Ingestion, the deadline finalizer and Recovery all call this,
 * so one raw response gets one verdict whichever path delivered it.
 *
 * Returns resolveFamilyQuestionForGrading's shape: `question` is null (with a
 * `reason`) only for a family slot whose instance cannot be rebuilt.
 */
export const resolveServerGradingQuestion = ({
  assignment = null,
  question = null,
  questionIndex = 0,
  variantIndex = 0,
  canonicalRecord = null,
  claimedDelivery = null,
  studentId = null,
  classId = null,
  grantedSupports = null,
} = {}) => {
  if (!question || typeof question !== 'object') return { familyBacked: false, question: null, pin: null, reason: 'question-index-not-found' };
  // In QuestionEngine's order: the family is resolved from the repaired
  // template, and only the instance it yields is normalized
  // (deliveredQuestion.mjs runtimeRepairedQuestion).
  const family = resolveFamilyQuestionForGrading({
    assignment,
    question: runtimeRepairedQuestion(question),
    questionIndex,
    variantIndex,
    canonicalRecord,
    claimedDelivery,
    studentId,
    classId,
    grantedSupports,
  });
  if (!family.familyBacked) return { ...family, question: deliveredQuestionForGrading(question) };
  if (!family.question) return family;
  return { ...family, question: deliveredQuestionForGrading(family.question) };
};

export { gradeStepAlgebraFinalAnswer };
