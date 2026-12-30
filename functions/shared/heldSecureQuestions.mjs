/*
 * A SECURE TEST IS ON HOLD WHILE ITS QUESTIONS ARE THE PUBLISHED ONES.
 *
 * The owner's decision of 23 December 2026: a secure Test whose questions are stored in this repository (functions/seeds/
 * secureAssessments) is not given again until it has new numbers. This compares the questions a Test would draw with the ones
 * stored there. Nothing is switched back on by hand: when every version of a question has new numbers, it is no longer held.
 *
 * No student starts it, on a Test day already set or by way of its Retest (Q274). A student part way through one finishes it, and
 * what a student has earned stays theirs to read. It names no Test and writes no question anywhere. Pure; the caller brings both lists.
 */
export const TEST_ON_HOLD = 'This Test is on hold until its questions have new numbers, so that no student can have seen them before. No student can start it or its Retest, even on a Test day already set. Please use another Test for now.';
/** What a student reads. It does not say why: that would send them looking. */
export const TEST_ON_HOLD_STUDENT = 'This Test is on hold, so you cannot start it or its Retest right now. Your teacher will tell you what to do next. All the work you have done is saved.';
/** What a student reads in place of Corrections, when they never started the Test (heldForAStudentWhoNeverBegan). */
export const CORRECTIONS_ON_HOLD_STUDENT = 'This Test is on hold, so its Corrections are not open for you right now. Your teacher will tell you what to do next. All the work you have done is saved.';

const list = (value) => (Array.isArray(value) ? value : []);
/** One spelling for a value, whatever order its fields come back from the database in. */
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${key}:${canonical(value[key])}`).join(',')}}`;
  return String(value ?? '');
};
const familyIdOf = (family) => String(family?.id || family?.familyId || '').trim();
/** Every version a student could be given. A question with no versions is its own one version. */
const versionsOf = (family) => (list(family?.variants).length ? family.variants.map((variant) => ({ ...family, ...variant })) : [family]);
/** What the student reads and what is right: the question, its picture's data, and each box's answer and choices. */
const contentOf = (version) => canonical([version?.prompt, version?.stimulus, list(version?.responseFields).map((field) => [field?.expected, field?.choices])]);
const wordsKey = (version) => contentOf(version).replace(/\s+/g, '');
const numbersKey = (version) => (contentOf(version).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).join(' ');

/** The published questions, ready to compare with: every version's text, and each question's numbers by its id. */
export const publishedQuestionIndex = (published) => {
  const words = new Set();
  const numbers = new Map();
  list(published).forEach((family) => {
    versionsOf(family).forEach((version) => words.add(wordsKey(version)));
    numbers.set(familyIdOf(family), new Set(versionsOf(family).map(numbersKey)));
  });
  return { words, numbers };
};

/**
 * Is this question still a published one? Under its own id, a version with the same numbers is the same question, however its
 * words were changed. Under another id, a version with the same text is a copy. One old version is enough: a student may get it.
 */
export const isPublishedQuestion = (family, index) => {
  const numbers = index.numbers.get(familyIdOf(family));
  return versionsOf(family).some((version) => index.words.has(wordsKey(version)) || numbers?.has(numbersKey(version)) === true);
};

/** The sentence for a Test that would draw any held question; null for every other Test. */
export const testHoldMessage = (families, index) => (list(families).some((family) => isPublishedQuestion(family, index)) ? TEST_ON_HOLD : null);

/** Does the student's card offer, now or later, a Test or Retest they have not started? Then the hold has something to stop. */
export const cardOffersAStart = (state, record) => {
  if (state?.stage === 'test') return record?.test?.state !== 'inProgress';
  return ['retest', 'retestReady'].includes(state?.stage) && record?.retest?.state !== 'inProgress';
};
/** The card of a student who cannot start: the stage they have earned, with the hold in place of its button and its times. */
export const cardOnHold = (state, detail = TEST_ON_HOLD_STUDENT) => ({ ...state, canEnter: false, actionLabel: 'On hold', detail });
