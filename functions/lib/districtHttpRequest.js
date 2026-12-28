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
 * While MathMaster is closed for maintenance (functions/lib/maintenance.js
 * holdWhileClosed, off) the visitor gets a short page that says so, and the
 * handler does not run: a teacher connects Classroom again afterwards.
 *
 * WITH THAT SWITCH OFF NOTHING IS AWAITED HERE. The handler runs at once, in the same tick, with
 * the same arguments and `this`; what it returns is returned. A request
 * inside a request keeps the outer one (the guard's rule).
 *
 * Not in functions/lib/districtRequest.js, which is another lane's file; it
 * is built on the same guard context.
 */

const { runWithDistrictRequest } = require("./districtGuard");
const { closedRefusal, holdIsOn, maintenanceState } = require("./maintenance");

/** Answer "closed" and give true, or false when MathMaster is open. */
async function answeredClosed(res) {
  if ((await maintenanceState()).phase !== "closed") return false;
  res.status(503).type("text/plain").send((await closedRefusal()).message);
  return true;
}

function withRequestBeforeSignIn(name, handler) {
  if (typeof handler !== "function") throw new Error("withRequestBeforeSignIn needs the handler it wraps.");
  return function requestBeforeSignInHandler(req, res, ...rest) {
    const run = () => runWithDistrictRequest({ district: null, name }, () => handler.call(this, req, res, ...rest));
    if (!holdIsOn()) return run();
    return answeredClosed(res).then((closed) => (closed ? undefined : run()));
  };
}

module.exports = { withRequestBeforeSignIn };
