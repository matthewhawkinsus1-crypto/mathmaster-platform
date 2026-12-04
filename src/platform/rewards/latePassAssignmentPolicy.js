/*
 * THE LATE PASSES SWITCH ON ONE ASSIGNMENT (docs/plans/2026-12-04-late-pass.md,
 * Q3 and phase 4): the authoring side of `assignment.rewardPolicy.latePassEligible`.
 *
 * The field has three values, and its reader is the server
 * (functions/shared/latePass.mjs latePassAssignmentAllowed):
 *
 *   missing  "default": allowed, except a make-up (exempt by default, owner 2026-12-04)
 *   false    "off": no Late Pass on this assignment
 *   true     "allow": allowed, even when the assignment is a make-up
 *
 * As with the Practice Passes switch (practicePassPolicy.js), only a change is
 * written, beside whatever else the policy holds, and "default" is stored as
 * no field at all. Tests, quizzes and Test Cycles never take a Late Pass,
 * whatever is stored: the switch is not offered there.
 *
 * Pure: no React, no Firebase.
 */

export const LATE_PASS_CHOICE = Object.freeze({ DEFAULT: 'default', ALLOW: 'allow', OFF: 'off' });
const CHOICES = new Set(Object.values(LATE_PASS_CHOICE));
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** What the switch shows for a stored assignment. Only an explicit boolean says anything, as the server reads it. */
export const latePassChoiceOf = (assignment = null) => {
  const value = assignment?.rewardPolicy?.latePassEligible;
  if (value === false) return LATE_PASS_CHOICE.OFF;
  if (value === true) return LATE_PASS_CHOICE.ALLOW;
  return LATE_PASS_CHOICE.DEFAULT;
};

/**
 * The `rewardPolicy` after the switch says `choice`, starting from `stored`;
 * `undefined` for "leave what is stored as it is" (no change, or a switch
 * that never spoke).
 */
export const latePassPolicyAfterEdit = (stored, choice) => {
  if (!CHOICES.has(choice)) return undefined;
  const current = isObject(stored) ? stored : {};
  if (latePassChoiceOf({ rewardPolicy: current }) === choice) return undefined;
  const { latePassEligible: _previous, ...rest } = current;
  if (choice === LATE_PASS_CHOICE.DEFAULT) return rest;
  return { ...rest, latePassEligible: choice === LATE_PASS_CHOICE.ALLOW };
};

/**
 * Both switches of the Assignment Review, applied to what is stored: the
 * Practice Pass result first (practicePassPolicy.js), then the Late Pass.
 * `undefined` when neither changes anything.
 */
export const rewardPolicyAfterSwitches = (stored, practicePolicy, latePassChoice) => {
  const base = practicePolicy === undefined ? stored : practicePolicy;
  const next = latePassPolicyAfterEdit(base, latePassChoice);
  return next === undefined ? practicePolicy : next;
};

/** Whether the switch is worth showing: something a Late Pass reopens (Classwork or Practice), and not an assessment. */
export const latePassSwitchApplies = (roles = [], { testCycle = false } = {}) => {
  const list = (Array.isArray(roles) ? roles : []).map((role) => String(role ?? '').trim().toLowerCase());
  return (list.includes('classwork') || list.includes('practice'))
    && !list.includes('quiz') && !list.includes('test') && testCycle !== true;
};

/**
 * What Assignment Review shows: 'switch' (the choice), 'assessment' (one line:
 * never on a quiz, a test or a Test Cycle), or 'none' (nothing a Late Pass
 * reopens, such as a Warm-Up alone).
 */
export const latePassSwitchState = (roles = [], { testCycle = false } = {}) => {
  if (latePassSwitchApplies(roles, { testCycle })) return 'switch';
  const list = (Array.isArray(roles) ? roles : []).map((role) => String(role ?? '').trim().toLowerCase());
  return testCycle === true || list.includes('quiz') || list.includes('test') ? 'assessment' : 'none';
};
