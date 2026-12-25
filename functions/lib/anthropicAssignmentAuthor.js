"use strict";

/**
 * A TEACHER'S AI REQUESTS, ANSWERED BY ANTHROPIC: build, notes, one-question repair, Honors depth, and the self-test.
 *
 * The request text, MathMaster's instructions and what is accepted back are the ones the other provider gets
 * (lib/assignmentAi.js): only who answers changes. Off unless lib/aiProvider.js says otherwise.
 *
 * A whole assignment is asked for as JSON in words. Anthropic's structured output cannot describe it: that needs every
 * field of every object listed, and an assignment is open. acceptAssignmentAnswer reads and refuses it, as it does today.
 */

const { MAX_OUTPUT_TOKENS, acceptAssignmentAnswer, assignmentRequestText } = require("./assignmentAi");
const { ANTHROPIC_MODEL, anthropicReserveMicros, requestAnthropic } = require("./anthropicModel");
const { AI_PROVIDERS, aiProviderFor } = require("./aiProvider");
const { assertAiAllowed } = require("./aiSpend");
const config = require("./config");

// Each a little less than its function's own limit (300 and 120 seconds), so a slow answer is a plain message and a settled spend.
const TIMEOUT_MS = Object.freeze({ assignment: 280000, question: 110000 });
const OUTPUT_TOKENS = Object.freeze({ assignment: MAX_OUTPUT_TOKENS, question: 12000 });

const assignmentReserveMicros = ({ prompt, mode }) => {
  const text = assignmentRequestText({ prompt, mode });
  return anthropicReserveMicros({ characters: text.prompt.length + text.instructions.length, maxOutputTokens: OUTPUT_TOKENS[mode] });
};

async function callAnthropicAssignmentAuthor({ prompt, mode = "assignment", effort = "medium", ccmrEnrichment = false, fetchImpl = undefined }) {
  const text = assignmentRequestText({ prompt, mode });
  const { costMicros, text: responseText, ...common } = await requestAnthropic({
    apiKey: config.readAnthropicApiKey(), system: text.instructions, user: text.prompt, effort, mode,
    maxOutputTokens: OUTPUT_TOKENS[mode], timeoutMs: TIMEOUT_MS[mode], fetchImpl,
  });
  return { ...acceptAssignmentAnswer({ responseText, common, mode, prompt, ccmrEnrichment }), costMicros };
}

/** The administrator's self-test when Anthropic is on: the smallest real request. Null when it is off, for today's test to run. */
async function selfTestIfOn(db, { fetchImpl = undefined } = {}) {
  const requestedModel = ANTHROPIC_MODEL.id;
  try {
    if (await aiProviderFor(db) !== AI_PROVIDERS.ANTHROPIC) return null;
    await assertAiAllowed(db);
    const { text, diagnostics } = await requestAnthropic({
      apiKey: config.readAnthropicApiKey(), system: "Reply with the single word ready.", user: "MathMaster connectivity self-test.",
      effort: "low", mode: "probe", maxOutputTokens: 1000, timeoutMs: 45000, fetchImpl,
    });
    return { ok: true, stage: "provider", requestedModel, reply: text.slice(0, 120), diagnostics, message: `MathMaster reached Anthropic and ${diagnostics.servedModel || requestedModel} responded normally.` };
  } catch (error) {
    const known = ["AssignmentAiError", "AiSpendError"].includes(error?.name);
    return {
      ok: false, stage: error?.name === "AssignmentAiError" ? "provider" : "setting", requestedModel, code: known ? error.code : "internal", httpStatus: error?.status || null,
      diagnostics: error?.details || null, message: known ? error.message : "The Anthropic key could not be read, or something else went wrong before anything was sent.",
    };
  }
}

module.exports = { ANTHROPIC_MODEL, assignmentReserveMicros, callAnthropicAssignmentAuthor, selfTestIfOn };
