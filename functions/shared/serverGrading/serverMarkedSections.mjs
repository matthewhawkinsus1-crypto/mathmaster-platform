/*
 * WHO MARKS THIS QUESTION, AND THE SECTIONS THAT HOLD ONLY WHAT MATHMASTER
 * MARKS ITSELF.
 *
 * Read from the shared grading registry (gradingManifest.mjs), never from a
 * list of tool names here, against the question the student will actually be
 * shown (the runtime repair QuestionEngine applies). A DOL, a Quiz and a Test
 * give a score that stands on its own, so a question whose result would
 * come from the student's device is refused there; everywhere else Pre-Flight
 * says so in a note. One rule and one sentence for the browser's Pre-Flight
 * and the callables that write questions without it.
 */
import { GRADING_AUTHORITY } from './gradingAuthority.mjs';
import { serverResponseGradingSupport } from './gradingSupport.mjs';
import '../answerUtils.mjs'; // the reader of a pair's key, which gradingSupport.mjs asks (pairKeyReader.mjs)
import { deliveredQuestionForGrading } from './deliveredQuestion.mjs';

const clean = (value) => String(value ?? '').trim();
const SECTION_NAME = Object.freeze({ dol: 'DOL', quiz: 'Quiz', test: 'Test' });
const GENERATED_IN_BROWSER = new Set(['generated-question', 'variant-selection', 'adaptive-band-profile']);
const firstSentence = (value) => {
  const text = clean(value);
  const match = /^(.+?[.;])(\s|$)/.exec(text);
  return (match ? match[1] : text).replace(/[.;]$/, '');
};

export const staticQuestionGradingAuthority = (question = {}) => {
  let support;
  try {
    support = serverResponseGradingSupport(deliveredQuestionForGrading(question));
  } catch {
    return { gradedOn: 'unknown', reason: 'grading-support-unavailable', surfaceId: null };
  }
  const base = { surfaceId: support.surfaceId || null, mode: support.mode || null, reason: support.reason || null };
  if (support.supported) return { ...base, gradedOn: 'server', authority: support.authority };
  if (support.authority === GRADING_AUTHORITY.SPECIALIZED_SUBSYSTEM) return { ...base, gradedOn: 'server', authority: support.authority };
  if (GENERATED_IN_BROWSER.has(support.reason)) {
    return {
      ...base,
      gradedOn: 'device',
      authority: GRADING_AUTHORITY.CLIENT_GRADED,
      why: 'it is generated in the student\'s browser from a seed the server does not re-run; a Question Family would let the server mark it',
    };
  }
  if (support.authority === GRADING_AUTHORITY.CLIENT_GRADED) {
    return { ...base, gradedOn: 'device', authority: support.authority, why: firstSentence(support.blocker) || support.reason };
  }
  // Secure, teacher-excluded, non-graded, or missing its answer key: other
  // checks speak for those.
  return { ...base, gradedOn: 'other', authority: support.authority || null };
};

/** A DOL, a Quiz or a Test: only questions MathMaster marks itself. */
export const sectionNeedsServerMarking = (role) => Object.hasOwn(SECTION_NAME, clean(role).toLowerCase());

/*
 * Not marked by the server, whatever the reason: a type it does not know, a
 * question whose key it cannot find or read, and one declared never graded
 * would each be recorded from the student's device too. Let by: a question
 * the teacher left out, and a secure one (a Test's own server marks it).
 * Not in a Test section (`role`): the secure Test is given from its blueprint,
 * never from a section, so nothing marks a question called secure there.
 */
export const scoreWouldComeFromTheDevice = (grading, role = null) => grading.gradedOn !== 'server'
  && grading.reason !== 'teacher-excluded'
  && !(grading.reason === 'secure-question' && clean(role).toLowerCase() !== 'test');

/** What the teacher reads. `where` names the question: "Question 8 (DOL Q3)". */
export const deviceMarkedRefusal = ({ where, role, reason = null }) => (
  `${where} cannot be in a ${SECTION_NAME[clean(role).toLowerCase()]}: MathMaster cannot check its answer, so the score would come from the student's device. ${GENERATED_IN_BROWSER.has(reason)
    ? 'Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.'
    : 'Use another question type, or move this question to Classwork or Practice.'}`
);
