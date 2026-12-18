/*
 * THE NO-CALCULATOR RULE FOR GRADES 6 AND 7: ITS ONE SWITCH.
 *
 * ON as shipped (the owner, 2026-12-17: "the no-calculator rule for grades 6
 * and 7 ships switched on"). The build turns it into the constant
 * globalThis.__COURSE_CALCULATOR_RULE__ (vite.config.js); the two calculator
 * resolvers (calculatorPolicy.js, examPolicyResolver.js) ask that constant, so
 * set to false the built files are byte for byte what they were before the
 * rule, and set to true the rule is enforced. In node, where nothing defines
 * it, it reads undefined: off, as every script and test that does not set it.
 * Flipping it is this one line. tests/platform/courseCalculatorRule.test.mjs
 * holds both states.
 *
 * It is a browser rule: the server never grades by calculator, and Live
 * Challenge carries no calculator signal to it.
 */
export const COURSE_CALCULATOR_RULE = true;
