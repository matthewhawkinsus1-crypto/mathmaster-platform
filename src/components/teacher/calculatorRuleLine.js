import { courseHasNoCalculator } from '../../../functions/shared/courseCalculatorRule.mjs';

/*
 * THE TEACHER'S LINE UNDER THE ASSIGNMENT'S CALCULATOR SETTING, for a class the
 * no-calculator rule covers (owner-approved wording, 2026-12-18). The control
 * itself is unchanged; this only says that, for such a class, it has no effect,
 * so the screen never silently ignores the teacher's choice. Shown only while
 * the rule is on (courseCalculatorSwitch.js) and only when a class chosen for
 * the assignment has the course grade6 or grade7.
 */
export const CALCULATOR_RULE_LINE = 'Not used for this class: Grade 6 and Grade 7 classes have no calculator, except students with a calculator accommodation.';

export const calculatorRuleLineFor = (classChoices) => (
  globalThis.__COURSE_CALCULATOR_RULE__ && (Array.isArray(classChoices) ? classChoices : []).some((entry) => courseHasNoCalculator(entry?.course))
    ? CALCULATOR_RULE_LINE
    : null
);
