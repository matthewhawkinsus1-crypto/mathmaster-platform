import { courseHasNoCalculator, isComputationItem } from '../../../functions/shared/courseCalculatorRule.mjs';

export const CALCULATOR_MODES = Object.freeze({
  NONE: 'none',
  BASIC: 'basic',
  SQUARE_ROOT: 'squareRoot',
  SCIENTIFIC: 'scientific',
  GRAPHING: 'graphing',
  TEACHER_CHOICE: 'teacherChoice',
  INHERIT: 'inherit',
});

const CONCRETE_MODES = new Set([
  CALCULATOR_MODES.NONE,
  CALCULATOR_MODES.BASIC,
  CALCULATOR_MODES.SQUARE_ROOT,
  CALCULATOR_MODES.SCIENTIFIC,
  CALCULATOR_MODES.GRAPHING,
]);

// The drawer draws these four to a row (the fraction key goes in before "="), so
// the function keys above the numbers are whole rows: seven of them put 7 at the
// end of a row and 8 at the start of the next.
const BASE_CALCULATOR_BUTTONS = Object.freeze(['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '^', '=']);
const SCIENTIFIC_CALCULATOR_BUTTONS = Object.freeze(['sin(', 'cos(', 'tan(', 'sqrt(', 'log(', 'ln(', 'π', '^', ...BASE_CALCULATOR_BUTTONS.filter((button) => button !== '^')]);
const SQUARE_ROOT_CALCULATOR_BUTTONS = Object.freeze(BASE_CALCULATOR_BUTTONS.map((button) => (button === '^' ? '√(' : button)));

export const getCalculatorButtonsForMode = (mode) => {
  if (mode === CALCULATOR_MODES.SQUARE_ROOT) return [...SQUARE_ROOT_CALCULATOR_BUTTONS];
  if ([CALCULATOR_MODES.SCIENTIFIC, CALCULATOR_MODES.GRAPHING].includes(mode)) {
    return [...SCIENTIFIC_CALCULATOR_BUTTONS];
  }
  return [...BASE_CALCULATOR_BUTTONS];
};

export const getCalculatorModeLabel = (mode) => {
  if (mode === CALCULATOR_MODES.SQUARE_ROOT) return 'SQUARE ROOT';
  if (mode === CALCULATOR_MODES.SCIENTIFIC) return 'SCIENTIFIC';
  if (mode === CALCULATOR_MODES.GRAPHING) return 'GRAPHING';
  if (mode === CALCULATOR_MODES.BASIC) return 'BASIC';
  return String(mode || CALCULATOR_MODES.BASIC).replace(/([a-z])([A-Z])/g, '$1 $2').toUpperCase();
};

/**
 * THE DRAWER IS TITLED BY WHAT IT IS: BY THE KEYS IT SHOWS, NOT BY THE SETTING
 * THAT OPENED IT (TL23, owner decision).
 *
 * A "graphing" setting reaches this drawer only where no graphing calculator
 * is drawn — an assessment item, a Path session, a graphing calculator that
 * could not load — and there the drawer has the scientific keys and cannot
 * draw a graph (the line under its title says so: calculatorKeys.js
 * keypadGraphingNote). So it is a scientific calculator, and its title says
 * SCIENTIFIC, as a "scientific" setting's drawer does. Titled "GRAPHING
 * CALCULATOR", it sent students told to "enter f(x) into the built-in graphing
 * calculator" to a keypad with nowhere to enter a function (live QA, Algebra I
 * DOL #2). Should a setting's keys ever change, its title follows them.
 */
const TITLED_KEY_SETS = [CALCULATOR_MODES.BASIC, CALCULATOR_MODES.SQUARE_ROOT, CALCULATOR_MODES.SCIENTIFIC];
export const getCalculatorDrawerLabel = (mode) => {
  if (!CONCRETE_MODES.has(mode) || mode === CALCULATOR_MODES.NONE) return getCalculatorModeLabel(mode);
  const keys = getCalculatorButtonsForMode(mode).join(' ');
  const sameKeys = TITLED_KEY_SETS.find((named) => getCalculatorButtonsForMode(named).join(' ') === keys);
  return getCalculatorModeLabel(sameKeys || mode);
};

/**
 * Mode-level guard used after expression normalization. The Square Root
 * calculator is intentionally narrower than the generic scientific evaluator:
 * students may use ordinary arithmetic and sqrt, but keyboard entry must not
 * unlock trig, logarithms, constants, or exponentiation that the UI does not
 * expose.
 */
export const calculatorModeAllowsExpression = (normalizedExpression, mode) => {
  if (mode !== CALCULATOR_MODES.SQUARE_ROOT) return true;
  const text = String(normalizedExpression ?? '');
  if (text.includes('^')) return false;
  const names = text.match(/[A-Za-z]+/g) || [];
  return names.every((name) => name === 'sqrt');
};

export const ASSESSMENT_CALCULATOR_CONTEXTS = Object.freeze({
  sat: Object.freeze({ mode: CALCULATOR_MODES.GRAPHING, forceAvailable: true, accommodationOverride: false }),
  digitalSat: Object.freeze({ mode: CALCULATOR_MODES.GRAPHING, forceAvailable: true, accommodationOverride: false }),
  asvab: Object.freeze({ mode: CALCULATOR_MODES.NONE, forceAvailable: false, accommodationOverride: false }),
});

const normalizeMode = (value) => {
  const text = String(value || '').trim();
  if (CONCRETE_MODES.has(text) || text === CALCULATOR_MODES.TEACHER_CHOICE || text === CALCULATOR_MODES.INHERIT || text === 'questionSpecific') return text;
  return null;
};

const normalizeAssessmentContext = (value) => {
  if (!value) return null;
  if (typeof value === 'string') return ASSESSMENT_CALCULATOR_CONTEXTS[value] || null;
  if (typeof value !== 'object' || Array.isArray(value)) return null;
  const mode = normalizeMode(value.mode);
  if (!CONCRETE_MODES.has(mode)) return null;
  return {
    mode,
    forceAvailable: value.forceAvailable === true,
    accommodationOverride: value.accommodationOverride === true,
  };
};

const supportSettings = (profile) => {
  const source = profile && typeof profile === 'object' && !Array.isArray(profile) ? profile : {};
  // Three shapes reach this function and all three have to work, because a
  // student must not lose a calculator by walking into a different part of the
  // platform:
  //   { accommodations: [...] }               the stored profile
  //   { supportProfile: { accommodations } }  a key several callers preferred
  //                                           and nothing in production writes
  //   { profile: { accommodations } }         a whole student record
  // The middle one is the reason this comment exists: four call sites read it
  // FIRST, so a caller passing a student record fell straight through to an
  // empty list and the accommodation silently vanished.
  const accommodations = [
    source.accommodations,
    source.supportProfile?.accommodations,
    source.profile?.accommodations,
  ].find(Array.isArray)?.map(String) || [];
  const calculatorAccommodation = accommodations.find((value) => [
    'calculator', 'calculator-basic', 'calculator-scientific', 'calculator-graphing',
  ].includes(value));
  const mode = calculatorAccommodation === 'calculator-basic'
    ? CALCULATOR_MODES.BASIC
    : calculatorAccommodation === 'calculator-graphing'
      ? CALCULATOR_MODES.GRAPHING
      : CALCULATOR_MODES.SCIENTIFIC;
  return {
    calculator: Boolean(calculatorAccommodation),
    mode,
    overrideComputation: accommodations.includes('calculator-override-computation') || source.calculatorOverrideComputation === true,
  };
};

const defaultForQuestion = () => CALCULATOR_MODES.BASIC;

// How much a calculator can do, for "the stricter of two settings". Basic and
// Square Root are equally strong: neither has the other's key.
const MODE_STRENGTH = Object.freeze({
  [CALCULATOR_MODES.NONE]: 0,
  [CALCULATOR_MODES.BASIC]: 1,
  [CALCULATOR_MODES.SQUARE_ROOT]: 1,
  [CALCULATOR_MODES.SCIENTIFIC]: 2,
  [CALCULATOR_MODES.GRAPHING]: 3,
});

// Exit tickets, quizzes and tests: the roles whose outcome feedback waits.
const ASSESSMENT_ACTIVITY_ROLES = new Set(['dol', 'quiz', 'test']);
const isAssessmentActivity = (activityPolicy = {}) => (
  ASSESSMENT_ACTIVITY_ROLES.has(String(activityPolicy?.role || '').toLowerCase())
  || (typeof activityPolicy?.feedback === 'string' && activityPolicy.feedback !== 'immediate')
);

/**
 * WHICH CALCULATOR A STUDENT GETS, IN THIS ORDER (pass 3, PR-25; the order
 * of levels 2 and 3 is the owner's, 2026-10-20: the question wins, as #239
 * had it):
 *
 *   1. Assessment rules — the active assessment context (a secure exam, a
 *      course Test's blueprint) decides outright.
 *   2. The question's own setting — its `calculatorPolicy`, the activity's
 *      default when that inherits, then the mode the item embeds. A question
 *      set to "teacher choice" uses the teacher's choice; with none set it
 *      has no setting of its own here.
 *   3. The assignment's setting — `toolPolicy.calculator` on the assignment
 *      ("graphing" for a whole lesson), for every item with no setting of its
 *      own on ordinary work. `inherit` (the schema default) and
 *      `questionSpecific` mean "no setting here".
 *   4. The platform default (basic).
 *
 * Two stricter rules hold whatever the assignment says:
 *   - a skill that is assessed without a calculator (the question says
 *     `none`) gets none — only a documented accommodation that overrides
 *     computation gives one back;
 *   - on an exit ticket, quiz or test the assignment setting may still narrow
 *     the question's own calculator but never widen it: the stricter of the
 *     two is used. There an item with no setting of its own counts as having
 *     the platform default, so "graphing" leaves it basic and "none" turns it
 *     off (owner, 2026-10-23). On other work the question's own is used as it
 *     is.
 *
 * A student's documented calculator accommodation applies after all of this,
 * exactly as before. Any assessment context skips level 2 entirely: what the
 * context does not force is the question's to decide, never the assignment's.
 *
 * `keyPointsAllowed` (every result): may a graphing calculator LIST zeros,
 * minimum and maximum here? Not on an exit ticket, quiz or test (or any
 * activity whose outcome feedback waits) unless the item itself authored a
 * graphing calculator — there a listed vertex or zero is the answer the item
 * asks for. Graph, trace and table still follow the policy. QuestionEngine
 * also allows them once outcome feedback is shown (released).
 */
/**
 * Does the graphing calculator list zeros, minimum and maximum right now?
 * Where the policy allows them, or once the WHOLE assessment's feedback is
 * released (`assessmentReviewReleased`). Not on one question's own release:
 * a DOL question that closes (correct, or out of tries) shows its feedback
 * while the exit ticket is still open, and a listed vertex on that question's
 * calculator would answer the next one (pass 3 review, B1').
 */
export const calculatorKeyPointsShown = ({ policy = null, assessmentReviewReleased = false } = {}) => (
  policy?.keyPointsAllowed === true || assessmentReviewReleased === true
);

/*
 * HOW MANY SOLUTIONS, AND WHERE TWO LINES MEET: NEVER ON ASSESSMENT WORK
 * (PR #705 review).
 *
 * The graphing calculator can say that an equation's two sides "never meet:
 * no solution" or that "every x is a solution", offer a tappable solution
 * point, and list where two lines meet. On a question that asks how many
 * solutions an equation has, or for the solution of a system, that IS the
 * answer. So `solutionHintsAllowed` (every result) is false on assessment
 * work, whatever the item authored and whatever keyPointsAllowed says:
 *
 *   - an exit ticket (DOL), a quiz or a test: the activity roles above;
 *   - anything graded as an assessment: an activity whose outcome feedback
 *     waits (`feedback`, or the enforced shape's `feedbackMode`, not
 *     'immediate');
 *   - any assessment context: a secure exam or practice test, a course Test.
 *
 * Practice, classwork, warm-ups and the Test Cycle's review and corrections
 * (feedback immediate) keep them. Graph, trace, table, zoom and one line's
 * intercepts, minimum and maximum are not affected (keyPointsAllowed decides
 * those). The calculator enforces this where it computes the hints
 * (graphingCalculatorPoints.js `solutions`), so the caption, the gray points
 * and every aria-live announcement follow it, and it fails closed: a host
 * that passes nothing gets no solution hints.
 */
const gradedAsAssessment = (activityPolicy = {}) => (
  isAssessmentActivity(activityPolicy)
  || (typeof activityPolicy?.feedbackMode === 'string' && activityPolicy.feedbackMode !== 'immediate')
);
export const solutionHintsAllowedFor = ({ activityPolicy = {}, assessmentContext = null } = {}) => (
  !assessmentContext && !gradedAsAssessment(activityPolicy || {})
);

/**
 * Does the graphing calculator say how many solutions an equation has, offer
 * its solution point, or say where two lines meet? Only where the policy
 * allows it (solutionHintsAllowed) — never on assessment work, released or
 * not.
 */
export const calculatorSolutionHintsShown = ({ policy = null } = {}) => (
  policy?.solutionHintsAllowed === true
);

export const resolveCalculatorPolicy = ({
  questionSpec = {},
  activityPolicy = {},
  studentSupportProfile = null,
  teacherCalculatorChoice = null,
  assignmentCalculatorMode = null,
  assessmentContext = null,
  // The course of the class the work is given for (courseCalculatorRule.mjs); null: no rule.
  course = null,
} = {}) => {
  const explicitQuestionMode = normalizeMode(questionSpec.calculatorPolicy) || CALCULATOR_MODES.INHERIT;
  const embeddedQuestionMode = normalizeMode(questionSpec?.rawSpec?.calculatorMode)
    || normalizeMode(questionSpec?.generator?.calculatorMode)
    || normalizeMode(questionSpec?.calculatorMode);
  const keyPointsAllowed = !isAssessmentActivity(activityPolicy)
    || explicitQuestionMode === CALCULATOR_MODES.GRAPHING
    || embeddedQuestionMode === CALCULATOR_MODES.GRAPHING;
  const solutionHintsAllowed = solutionHintsAllowedFor({ activityPolicy, assessmentContext });
  const policy = (result) => ({ ...result, keyPointsAllowed, solutionHintsAllowed });

  // THE COURSE RULE comes first, before the assessment context's grant and
  // before every setting: a grade 6 or 7 class gets no calculator, whatever the
  // teacher, the assignment, the question or an exam preset says. Only a
  // calculator accommodation passes (and on a computation item, only with
  // calculator-override-computation). Off, or with no course, this is skipped.
  if (globalThis.__COURSE_CALCULATOR_RULE__ && courseHasNoCalculator(course)) {
    const ruleSupport = supportSettings(studentSupportProfile);
    const computation = explicitQuestionMode === CALCULATOR_MODES.NONE
      || embeddedQuestionMode === CALCULATOR_MODES.NONE
      || isComputationItem(questionSpec);
    // The rule only TAKES a calculator away, never gives one: a student the rule
    // lets through (a calculator accommodation, with the override on a
    // computation item) goes on to today's steps below, so an assessment
    // context that says none, or a proctor's confirmation, still decides.
    if (!(ruleSupport.calculator && (!computation || ruleSupport.overrideComputation))) {
      return policy({ available: false, mode: CALCULATOR_MODES.NONE, source: 'courseRule', reason: 'No calculator is used in this course.' });
    }
  }

  const assessment = normalizeAssessmentContext(assessmentContext);
  if (assessment?.mode === CALCULATOR_MODES.NONE && !assessment.accommodationOverride) {
    return policy({ available: false, mode: CALCULATOR_MODES.NONE, source: 'assessmentContext', reason: 'Calculator disabled by the active assessment context.' });
  }
  if (assessment?.forceAvailable && assessment.mode !== CALCULATOR_MODES.NONE) {
    return policy({ available: true, mode: assessment.mode, source: 'assessmentContext', reason: 'Calculator mode set by the active assessment context.' });
  }

  const activityDefault = normalizeMode(activityPolicy.calculatorDefault) || 'questionSpecific';
  let basePolicy = explicitQuestionMode;
  let baseSource = 'questionDesign';

  if (basePolicy === CALCULATOR_MODES.INHERIT) {
    basePolicy = activityDefault;
    baseSource = 'activityPolicy';
  }
  if (basePolicy === 'questionSpecific') {
    basePolicy = embeddedQuestionMode || defaultForQuestion(questionSpec);
    baseSource = embeddedQuestionMode ? 'questionDesign' : 'platformDefault';
  }
  let teacherChoiceMissing = false;
  if (basePolicy === CALCULATOR_MODES.TEACHER_CHOICE) {
    const teacherMode = normalizeMode(teacherCalculatorChoice);
    teacherChoiceMissing = !CONCRETE_MODES.has(teacherMode);
    basePolicy = teacherChoiceMissing ? CALCULATOR_MODES.NONE : teacherMode;
    baseSource = 'teacherChoice';
  }

  const skillDeclaresNoCalculator = explicitQuestionMode === CALCULATOR_MODES.NONE
    || embeddedQuestionMode === CALCULATOR_MODES.NONE;

  // 3. The assignment's setting, for an item with none of its own.
  const assignmentSetting = normalizeMode(assignmentCalculatorMode);
  const assignmentMode = assignmentSetting === CALCULATOR_MODES.TEACHER_CHOICE
    ? normalizeMode(teacherCalculatorChoice)
    : assignmentSetting;
  if (!assessment && CONCRETE_MODES.has(assignmentMode)) {
    const assessmentActivity = isAssessmentActivity(activityPolicy);
    // A "teacher choice" question with no choice set has no mode of its own:
    // the assignment's setting is the teacher's choice.
    const questionAuthoredMode = baseSource === 'platformDefault' || teacherChoiceMissing ? null : basePolicy;
    // On an exit ticket, quiz or test an item with no setting of its own keeps
    // the platform default as its own, so the assignment may narrow it but
    // never widen it. A "graphing" assignment gave such an item the graph,
    // trace and table, which can show the integer zeros or the symmetry the
    // item asks for (owner, 2026-10-23: B-96 / C1-44). On other work it takes
    // the assignment's setting, as before.
    const questionOwnMode = questionAuthoredMode
      ?? (assessmentActivity && baseSource === 'platformDefault' ? basePolicy : null);
    if (skillDeclaresNoCalculator) {
      basePolicy = CALCULATOR_MODES.NONE;
      baseSource = 'questionDesign';
    } else if (
      CONCRETE_MODES.has(questionOwnMode)
      && (!assessmentActivity || MODE_STRENGTH[questionOwnMode] <= MODE_STRENGTH[assignmentMode])
    ) {
      // 2. The question's own: as it is on other work, and the stricter of
      // the two on an exit ticket, quiz or test.
    } else {
      basePolicy = assignmentMode;
      baseSource = 'assignmentToolPolicy';
      teacherChoiceMissing = false;
    }
  }
  if (teacherChoiceMissing) {
    return policy({ available: false, mode: CALCULATOR_MODES.NONE, source: 'teacherChoice', reason: 'Teacher calculator choice has not been set.' });
  }

  const support = supportSettings(studentSupportProfile);
  if (support.calculator && (!skillDeclaresNoCalculator || support.overrideComputation)) {
    const accommodationMode = assessment?.mode && assessment.mode !== CALCULATOR_MODES.NONE
      ? assessment.mode
      : support.mode;
    return policy({ available: true, mode: accommodationMode, source: 'accommodation', reason: 'Enabled per the student support plan.' });
  }
  // A context that allows a calculator only by accommodation, for a student
  // without one: none.
  if (assessment?.mode === CALCULATOR_MODES.NONE) {
    return policy({ available: false, mode: CALCULATOR_MODES.NONE, source: 'assessmentContext', reason: 'Calculator disabled by the active assessment context.' });
  }

  if (basePolicy === CALCULATOR_MODES.NONE || !CONCRETE_MODES.has(basePolicy)) {
    return policy({
      available: false,
      mode: CALCULATOR_MODES.NONE,
      source: baseSource,
      reason: skillDeclaresNoCalculator
        ? 'No calculator is allowed for this skill.'
        : baseSource === 'assignmentToolPolicy'
          ? 'Your teacher turned the calculator off for this assignment.'
          : 'Calculator disabled by activity/question policy.',
    });
  }
  return policy({
    available: true,
    mode: basePolicy,
    source: baseSource,
    reason: baseSource === 'assignmentToolPolicy' ? 'Calculator set by this assignment.' : 'Calculator allowed by the resolved question policy.',
  });
};
