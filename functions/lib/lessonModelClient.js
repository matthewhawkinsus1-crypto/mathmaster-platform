"use strict";

/**
 * THE MODEL, BEHIND ONE INJECTED FUNCTION (docs/plans/2026-12-17-platform-ai-proposal.md, A4, F5).
 *
 *   generate({ request })  ->  { text, tokensIn, tokensOut, tokensCached, model }
 *
 * `request` is what lessonDraft.mjs buildLessonDraftRequest returns: fixed instructions, the lesson's redacted text,
 * a strict schema and an output cap. Every test of the draft runs with `standInGeneratorForTest`: nothing in a test
 * or a gate calls a provider, needs a key or touches the network. The default below is the one place the real provider
 * is reached. `provider` "anthropic" (lib/aiProvider.js, off) sends it to lib/anthropicModel.js, whose answer also carries
 * its own `costMicros`. Otherwise it is asked with today's provider and today's key (lib/assignmentAi.js, lib/config.js): this slice changes neither,
 * and the model name is server configuration (OPENAI_LESSON_DRAFT_MODEL, else the assignment model's), not code.
 */

let generator = null;

async function generateOnAnthropic({ request }) {
  const { requestAnthropic } = require("./anthropicModel");
  const { readAnthropicApiKey } = require("./config");
  const { LESSON_DRAFT_LIMITS } = await import("../shared/aiLessonImportPolicy.mjs");
  const { text, usage, costMicros, model } = await requestAnthropic({
    apiKey: readAnthropicApiKey(), system: request.instructions, user: request.user, schema: request.schema,
    effort: "low", mode: "lessonDraft", maxOutputTokens: request.maxOutputTokens, timeoutMs: LESSON_DRAFT_LIMITS.providerTimeoutMs,
  });
  return { text, tokensIn: usage.inputTokens, tokensOut: usage.outputTokens, tokensCached: usage.cachedTokens, costMicros, model };
}

async function defaultGenerate({ request, provider }) {
  if (provider === "anthropic") return generateOnAnthropic({ request });
  const assignmentAi = require("./assignmentAi");
  const { readOpenAiApiKey, readPublicEnv } = require("./config");
  const model = String(readPublicEnv("OPENAI_LESSON_DRAFT_MODEL", readPublicEnv("OPENAI_ASSIGNMENT_MODEL", assignmentAi.DEFAULT_ASSIGNMENT_MODEL)) || "").trim() || assignmentAi.DEFAULT_ASSIGNMENT_MODEL;
  const requestBody = {
    model,
    input: [
      { role: "system", content: [{ type: "input_text", text: request.instructions }] },
      { role: "user", content: [{ type: "input_text", text: request.user }] },
    ],
    text: { format: { type: "json_schema", name: "lesson_draft", description: "Questions drafted from a teacher's lesson", strict: true, schema: request.schema } },
    max_output_tokens: request.maxOutputTokens,
    store: false,
  };
  if (assignmentAi.supportsReasoningEffort(model)) requestBody.reasoning = { effort: "low" };
  const { payload } = await assignmentAi.requestOpenAi({
    apiKey: readOpenAiApiKey(),
    requestBody,
    model,
    mode: "lessonDraft",
    // Every request ends within this, so a first request and two repair rounds fit inside the function's own limit.
    timeoutMs: (await import("../shared/aiLessonImportPolicy.mjs")).LESSON_DRAFT_LIMITS.providerTimeoutMs,
  });
  const usage = payload?.usage || {};
  return {
    text: assignmentAi.extractResponseText(payload),
    tokensIn: Number(usage.input_tokens) || 0,
    tokensOut: Number(usage.output_tokens) || 0,
    tokensCached: Number(usage.input_tokens_details?.cached_tokens) || 0,
    model: String(payload?.model || model),
  };
}

const generate = (arg) => (generator || defaultGenerate)(arg);

/** TESTS ONLY: answer every request with `stand` until the returned function is called. */
function standInGeneratorForTest(stand) {
  const original = generator;
  generator = stand;
  return () => { generator = original; };
}

module.exports = { generate, standInGeneratorForTest };
