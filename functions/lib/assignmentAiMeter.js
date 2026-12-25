"use strict";

/**
 * WHAT ONE ASSIGNMENT AI REQUEST MAY COST, AND SETTLING IT.
 *
 * Shared by the assignment AI callables in functions/authoringFunctions.js and
 * the Honors builder in functions/entry.js, so that one meter counts them all
 * (functions/lib/aiSpend.js keeps the budget and the ledger).
 */

const logger = require("firebase-functions/logger");
const assignmentAi = require("./assignmentAi");
const { settleAiSpend } = require("./aiSpend");

let aiPolicyModule = null;
async function aiPolicy() {
  if (!aiPolicyModule) aiPolicyModule = await import("../shared/aiLessonImportPolicy.mjs");
  return aiPolicyModule;
}
/** The most one request can cost: its input (a third of a token a character, plus the fixed instructions) and the output cap. */
async function assignmentAiReserveMicros(promptCharacters) {
  const { LARGE_MODEL_MICROS, LESSON_DRAFT_LIMITS } = await aiPolicy();
  const inputTokens = Math.ceil(Math.max(0, promptCharacters) / 3) + LESSON_DRAFT_LIMITS.instructionTokens;
  return inputTokens * LARGE_MODEL_MICROS.inputPerToken + assignmentAi.MAX_OUTPUT_TOKENS * LARGE_MODEL_MICROS.outputPerToken;
}
/** Settles a reservation to what the provider says it used (nothing when there is no usage). A settle that fails never replaces the answer or the real error. */
async function settleAssignmentAiSpend({ db, stamp, spend, usage, model, outcome, costMicros = null }) {
  const { costMicrosOf } = await aiPolicy();
  const tokensIn = Number(usage?.inputTokens) || 0;
  const tokensOut = Number(usage?.outputTokens) || 0;
  // Anthropic's own prices and its cache are counted where it is called (lib/anthropicModel.js); the others by the planning price.
  const tokensCached = Number(usage?.cachedTokens) || 0;
  const actualMicros = Number.isSafeInteger(costMicros) ? costMicros : costMicrosOf({ tokensIn, tokensOut });
  // Tried twice. If both fail the reservation stays held against the month (its amount is in the month's reservedMicros; the ledger line is
  // missing, so the district's spend page would show it as held, not spent): the log names it so an operator can clear it. The request's own
  // answer or error is never replaced by this.
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await settleAiSpend({ db, stamp, reservation: spend, actualMicros, outcome, tier: "large", tokensIn, tokensOut, tokensCached });
      return;
    } catch (error) {
      if (error?.name === "AiSpendError" && error.code === "failed-precondition") return; // already settled: nothing is held
      if (attempt === 2) logger.error("An assignment AI spend could not be settled; its reservation stays held", { ledgerId: spend?.ledgerId, monthId: spend?.monthId, maxMicros: spend?.maxMicros, message: String(error?.message ?? error).slice(0, 200) });
    }
  }
}

module.exports = { assignmentAiReserveMicros, settleAssignmentAiSpend };
