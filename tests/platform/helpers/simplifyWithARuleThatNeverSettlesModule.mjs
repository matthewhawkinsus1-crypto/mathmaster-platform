// What functions/shared/algebra/simplifyFirstMatch.mjs resolves to under
// simplifyWithARuleThatNeverSettles.mjs: the platform's own simplify, loop,
// limits and all, with two rules added to the rules it uses when none are
// given. The rules are made for the test. One rewrites neverSettles(n) as
// neverSettles(n + 1), so every pass writes a form that is new and no
// expression holding neverSettles(...) ever settles. The other rewrites
// keepsGrowing(n) as keepsGrowing(n) * keepsGrowing(n + 1), which never
// settles either and doubles on every pass. No other expression meets either
// rule, so every other answer is the one it was.
//
// The "?unchanged" on the import is what lets this file load the real one:
// the hook answers only for the bare name.
import * as unchanged from '../../../functions/shared/algebra/simplifyFirstMatch.mjs?unchanged';

export const {
  SIMPLIFY_PASS_LIMIT, SIMPLIFY_GROWTH_FACTOR, SIMPLIFY_GROWTH_ROOM, SIMPLIFY_DID_NOT_SETTLE, SimplifyDidNotSettleError,
} = unchanged;

export const NEVER_SETTLES_RULE = Object.freeze({ l: 'neverSettles(n)', r: 'neverSettles(n + 1)' });
export const KEEPS_GROWING_RULE = Object.freeze({ l: 'keepsGrowing(n)', r: 'keepsGrowing(n) * keepsGrowing(n + 1)' });

export const withSimplifyFirstMatch = (factories) => {
  const made = unchanged.withSimplifyFirstMatch(factories);
  const create = made.createSimplify;
  const createWithTheRule = (scope) => {
    const simplify = create(scope);
    simplify.rules = [...simplify.rules, NEVER_SETTLES_RULE, KEEPS_GROWING_RULE];
    return simplify;
  };
  createWithTheRule.isFactory = true;
  createWithTheRule.fn = create.fn;
  createWithTheRule.dependencies = [...create.dependencies];
  return Object.freeze({ ...made, createSimplify: createWithTheRule });
};
