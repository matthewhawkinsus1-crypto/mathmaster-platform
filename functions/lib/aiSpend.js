"use strict";

/**
 * THE AI SPEND HELPER: THE KILL SWITCH, THE BUDGET, RESERVE-THEN-SETTLE AND THE
 * LEDGER (docs/plans/2026-12-17-platform-ai-proposal.md, section E2).
 *
 * Collections (server-only: firestore.rules refuses every browser read and write):
 *   platformSettings/aiKillSwitch   { allowed: boolean } written by an operator; absent = allowed
 *   aiUsageBudgets/{district}       { monthlyBudgetMicros } written by an operator; absent = the fixed default
 *   aiUsageMonths/{district_YYYY-MM} { reservedMicros, settledMicros } kept by this file
 *   aiUsageLedger/{id}              one line per request: district, part, tier, tokens, cost, outcome, teacherUid; no text, no email
 * No function of this slice writes the first two (the owner or an operator does).
 *
 * A READ THAT FAILS FAILS CLOSED. A kill switch or a budget that cannot be read
 * (an error, or a document that is not what it must be) refuses the request
 * with `unavailable`; only a document that is absent reads as the default.
 *
 * RESERVE, THEN SETTLE. A request first reserves its largest possible cost
 * against the district's month in one transaction, and is refused if the
 * reservation does not fit; only then is the provider called; afterwards the
 * reservation is settled to the real cost (a failure that never reached the
 * provider settles to zero) and one ledger line is written. Many requests that
 * each fit cannot together pass the budget, because each reserves before the
 * next looks.
 *
 * The stamp is the caller's, handed in, so every record carries its
 * district from its first write.
 */

let policyModule = null;
async function policy() {
  if (!policyModule) policyModule = await import("../shared/aiLessonImportPolicy.mjs");
  return policyModule;
}

const KILL_SWITCH = ["platformSettings", "aiKillSwitch"];
const BUDGETS = "aiUsageBudgets";
const MONTHS = "aiUsageMonths";
const LEDGER = "aiUsageLedger";

/** A refusal the callable turns into an HttpsError of the same code. */
class AiSpendError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "AiSpendError";
    this.code = code;
  }
}
const UNAVAILABLE = "AI features are not available right now. Nothing was sent. Try again later.";
const unavailable = () => new AiSpendError("unavailable", UNAVAILABLE);

/** Passes when the platform allows AI: an absent document allows it; an unreadable or malformed one refuses (fail closed). */
async function assertAiAllowed(db) {
  let snapshot;
  try {
    snapshot = await db.collection(KILL_SWITCH[0]).doc(KILL_SWITCH[1]).get();
  } catch {
    throw unavailable();
  }
  if (!snapshot.exists) return;
  const allowed = snapshot.data()?.allowed;
  if (allowed === true) return;
  if (allowed === false) throw new AiSpendError("failed-precondition", "AI features are paused for the whole platform.");
  throw unavailable();
}

/**
 * The district's budget as it stands: { micros, set }. `set` is true when the district has a budget document. Absent: the
 * fixed default, and set false. Unreadable, or a document that is not a whole number of micro-dollars, refuses (fail closed).
 */
async function readBudget(db, district) {
  const { DEFAULT_MONTHLY_BUDGET_MICROS, isWholeMicros } = await policy();
  let snapshot;
  try {
    snapshot = await db.collection(BUDGETS).doc(district).get();
  } catch {
    throw unavailable();
  }
  if (!snapshot.exists) return { micros: DEFAULT_MONTHLY_BUDGET_MICROS, set: false };
  const value = snapshot.data()?.monthlyBudgetMicros;
  if (!isWholeMicros(value)) throw unavailable();
  return { micros: value, set: true };
}

/** The district's monthly budget in micro-dollars: its document, else the fixed default; unreadable or malformed refuses. */
async function readMonthlyBudgetMicros(db, district) {
  return (await readBudget(db, district)).micros;
}

/**
 * Reserves `maxMicros` against the district's month, or refuses with
 * resource-exhausted (see `enforce` below). Returns the reservation to settle.
 */
async function reserveAiSpend({ db, stamp, district, uid, part, maxMicros, nowMs = Date.now(), enforce = "always" }) {
  const { monthDocId, isWholeMicros } = await policy();
  if (!isWholeMicros(maxMicros)) throw new Error("reserveAiSpend needs a whole number of micro-dollars.");
  const { micros: budget, set } = await readBudget(db, district);
  // enforce "always": the fixed default applies to a district with no budget document (Create from my lesson, new). "whenSet":
  // a district with no budget document is metered, not refused, so a district that already uses AI is not throttled by a default.
  const enforced = enforce === "always" || set;
  const monthId = monthDocId(district, nowMs);
  const monthRef = db.collection(MONTHS).doc(monthId);
  const ledgerRef = db.collection(LEDGER).doc();
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(monthRef);
    const month = snapshot.exists ? snapshot.data() || {} : {};
    const reserved = Number(month.reservedMicros) || 0;
    const settled = Number(month.settledMicros) || 0;
    if (enforced && reserved + settled + maxMicros > budget) {
      throw new AiSpendError("resource-exhausted", "This district's AI budget for the month is used up. Nothing was sent.");
    }
    transaction.set(monthRef, stamp(monthRef, { district, reservedMicros: reserved + maxMicros, settledMicros: settled }, { stored: snapshot }), { merge: true });
  });
  return { monthId, ledgerId: ledgerRef.id, district, uid: uid ?? null, part, maxMicros, nowMs };
}

/**
 * Settles a reservation to the real cost (`actualMicros`; zero for a request
 * that never reached the provider) and writes the ledger line. A reservation
 * settles once: a settle that finds its ledger line already there refuses and changes nothing.
 */
async function settleAiSpend({ db, stamp, reservation, actualMicros, outcome, tier = null, tokensIn = 0, tokensOut = 0, tokensCached = 0 }) {
  const { isWholeMicros } = await policy();
  if (!isWholeMicros(actualMicros)) throw new Error("settleAiSpend needs a whole number of micro-dollars.");
  const monthRef = db.collection(MONTHS).doc(reservation.monthId);
  const ledgerRef = db.collection(LEDGER).doc(reservation.ledgerId);
  await db.runTransaction(async (transaction) => {
    const [snapshot, line] = [await transaction.get(monthRef), await transaction.get(ledgerRef)];
    // A reservation settles once. Its ledger line is the proof: a second settle finds it and changes nothing, so the
    // held amount cannot be given back twice and the spend cannot be counted twice.
    if (line.exists) throw new AiSpendError("failed-precondition", "That spend was already settled.");
    const month = snapshot.exists ? snapshot.data() || {} : {};
    const reserved = Math.max(0, (Number(month.reservedMicros) || 0) - reservation.maxMicros);
    const settled = (Number(month.settledMicros) || 0) + actualMicros;
    transaction.set(monthRef, stamp(monthRef, { district: reservation.district, reservedMicros: reserved, settledMicros: settled }, { stored: snapshot }), { merge: true });
    transaction.create(ledgerRef, stamp(ledgerRef, {
      district: reservation.district,
      part: reservation.part,
      tier,
      tokensIn: Number(tokensIn) || 0,
      tokensOut: Number(tokensOut) || 0,
      tokensCached: Number(tokensCached) || 0,
      costMicros: actualMicros,
      reservedMicros: reservation.maxMicros,
      outcome,
      teacherUid: reservation.uid,
      monthId: reservation.monthId,
      atMs: reservation.nowMs,
    }));
  });
}

module.exports = { AiSpendError, assertAiAllowed, readMonthlyBudgetMicros, reserveAiSpend, settleAiSpend };
