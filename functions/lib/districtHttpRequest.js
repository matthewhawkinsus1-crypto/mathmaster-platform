"use strict";

/**
 * AN HTTP FUNCTION AS A REQUEST WHOSE DISTRICT IS NOT KNOWN UNTIL IT READS A
 * RECORD (the lead's decision of 2026-12-11 on the three http functions).
 *
 * An onRequest handler `(req, res)` has no sign-in: firebase-functions gives
 * it the raw request, and its caller is a browser sent back by another site.
 * The one that writes, oauthCallback, learns its district only from the
 * record it reads first (the OAuth state getGoogleAuthUrl made, stamped with
 * the teacher's district). So it runs as a request with district null, as a
 * callable before sign-in does, and settles the district from that record
 * (settleRequestDistrictFromRecord, functions/lib/districtSignIn.js: piece 3's
 * rule, behind requestDistrictFromAccount, on since R2).
 *
 *   withRequestBeforeSignIn(name, handler)   run handler(req, res) as one request of district null
 *
 * NOTHING IS AWAITED HERE. The handler runs at once, in the same tick, with
 * the same arguments and `this`; what it returns is returned. A request
 * inside a request keeps the outer one (the guard's rule).
 *
 * Not in functions/lib/districtRequest.js, which is another lane's file; it
 * is built on the same guard context.
 */

const { runWithDistrictRequest } = require("./districtGuard");

function withRequestBeforeSignIn(name, handler) {
  if (typeof handler !== "function") throw new Error("withRequestBeforeSignIn needs the handler it wraps.");
  return function requestBeforeSignInHandler(req, res, ...rest) {
    return runWithDistrictRequest({ district: null, name }, () => handler.call(this, req, res, ...rest));
  };
}

module.exports = { withRequestBeforeSignIn };
