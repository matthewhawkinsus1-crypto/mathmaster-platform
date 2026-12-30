/*
 * What simplify throws when it gives up on an expression that never settles
 * (simplifyFirstMatch.mjs, WHERE IT GIVES UP). In a file of its own so that
 * whoever must tell it from another error can name it without loading the
 * simplifier. Its message is one a student may be shown.
 */
export const SIMPLIFY_DID_NOT_SETTLE = 'simplify-did-not-settle';

export class SimplifyDidNotSettleError extends Error {
  constructor() {
    super('This expression could not be worked out. Write it another way.');
    this.name = 'SimplifyDidNotSettleError';
    this.code = SIMPLIFY_DID_NOT_SETTLE;
  }
}
