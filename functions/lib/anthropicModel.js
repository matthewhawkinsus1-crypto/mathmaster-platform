"use strict";

/**
 * THE ONE PLACE MATHMASTER CALLS THE ANTHROPIC API.
 *
 *   requestAnthropic({ apiKey, system, user, schema, effort, maxOutputTokens, timeoutMs, mode })
 *     -> { text, model, responseId, usage, costMicros, diagnostics }
 *
 * Reached only when platformSettings/aiProvider says so (lib/aiProvider.js). Teachers only: nothing a student types
 * comes here (the owner's AI-8). No request text, answer text or key is logged, stored or put in an error.
 *
 * THE MODEL AND ITS PRICE were read from Anthropic's documentation on 2026-12-22, and are here and nowhere else:
 *   platform.claude.com/docs/en/about-claude/pricing      "Start with Claude Opus 5.6 for most workloads"
 *   platform.claude.com/docs/en/manage-claude/api-and-data-retention   this model keeps requests for 30 days
 * MathMaster names no fallback model, so a request is answered, and priced, by this one or not at all.
 *
 * THE LONG AUTHORING SHEET IS THE SAME ON EVERY REQUEST, so it is sent first and marked for the provider's cache: a
 * second build of the same course on the same day, within five minutes, reads it at a twentieth of the price.
 */

const { AssignmentAiError } = require("./assignmentAi");

const ANTHROPIC_BASE_URL = "https://api.anthropic.com";
const ANTHROPIC_MODEL = Object.freeze({
  id: "claude-opus-5-6",
  readOn: "2026-12-22",
  // Whole or part micro-dollars a token: $4 a million read, $5 written to the cache, $0.20 read from it, $20 written.
  micros: Object.freeze({ input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 }),
});

/** Where the long sheet ends and the teacher's own request starts (src/components/teacher/assignmentCreatorPlan.js). */
const TEACHER_REQUEST_MARK = "\n# Teacher build request\n";

/** The sheet, marked for the cache, then the rest. Joined again they are the text that came in, letter for letter. */
function userBlocks(user) {
  const at = user.indexOf(TEACHER_REQUEST_MARK);
  if (at <= 0) return [{ type: "text", text: user }];
  return [
    { type: "text", text: user.slice(0, at), cache_control: { type: "ephemeral" } },
    { type: "text", text: user.slice(at) },
  ];
}

function buildAnthropicRequest({ system, user, schema = null, effort = "medium", maxOutputTokens }) {
  return {
    model: ANTHROPIC_MODEL.id,
    max_tokens: maxOutputTokens,
    system,
    messages: [{ role: "user", content: userBlocks(user) }],
    output_config: { effort, ...(schema ? { format: { type: "json_schema", schema: supportedSchema(schema) } } : {}) },
  };
}

// Structured outputs refuse these limits. MathMaster checks every one of them itself when the answer arrives.
const UNSUPPORTED = new Set(["minimum", "maximum", "maxLength", "minLength", "maxItems"]);
function supportedSchema(schema) {
  if (Array.isArray(schema)) return schema.map(supportedSchema);
  if (!schema || typeof schema !== "object") return schema;
  return Object.fromEntries(Object.entries(schema)
    .filter(([key, value]) => !(UNSUPPORTED.has(key) && typeof value === "number"))
    .map(([key, value]) => [key, supportedSchema(value)]));
}

/** What the provider says a request used, and what that costs, rounded up to a whole micro-dollar. */
function usageOf(usage) {
  const count = (value) => Math.max(0, Number(value) || 0);
  const fresh = count(usage?.input_tokens);
  const written = count(usage?.cache_creation_input_tokens);
  const cachedTokens = count(usage?.cache_read_input_tokens);
  const outputTokens = count(usage?.output_tokens);
  const { micros } = ANTHROPIC_MODEL;
  return {
    inputTokens: fresh + written + cachedTokens,
    cachedTokens,
    cacheWriteTokens: written,
    outputTokens,
    totalTokens: fresh + written + cachedTokens + outputTokens,
    costMicros: Math.ceil(fresh * micros.input + written * micros.cacheWrite + cachedTokens * micros.cacheRead + outputTokens * micros.output),
  };
}

/**
 * The most a request can cost: two characters to a token (its text runs nearer three), all of it written to the cache,
 * and the whole answer allowance. Thinking is inside that allowance.
 */
function anthropicReserveMicros({ characters, maxOutputTokens, requests = 1 }) {
  const { micros } = ANTHROPIC_MODEL;
  return requests * (Math.ceil(Math.max(0, characters) / 2) * micros.cacheWrite + maxOutputTokens * micros.output);
}

const REFUSED = "Nothing was saved.";
/** One failure, as the code and the words a teacher is shown. Branches on the status, never on the provider's words. */
function failureOf(status) {
  if (status === 401 || status === 403) return ["failed-precondition", "MathMaster's AI key was refused by Anthropic. The ANTHROPIC_API_KEY secret needs administrator attention."];
  if (status === 402) return ["resource-exhausted", "Anthropic could not bill MathMaster's account. An administrator needs to look at the account's credit."];
  if (status === 404) return ["failed-precondition", "Anthropic does not serve the configured model to this account. An administrator needs to look at it."];
  if (status === 413) return ["invalid-argument", "The AI request is too large. Shorten unusually long teacher directions or split the lesson."];
  if (status === 429) return ["resource-exhausted", "Anthropic is limiting how fast MathMaster may ask, or the account's own monthly limit is reached. Wait a little and try again."];
  if (status >= 500) return ["unavailable", "The AI service is busy or not available right now. Try again shortly."];
  return ["failed-precondition", "The AI service did not accept this request."];
}

async function requestAnthropic({
  apiKey, system, user, schema = null, effort = "medium", maxOutputTokens, timeoutMs, mode = null, fetchImpl = undefined,
}) {
  const key = String(apiKey || "").trim();
  if (!key) throw new AssignmentAiError("failed-precondition", "MathMaster AI authoring is not configured yet.");
  // Loaded only when it is used, so a server that never calls Anthropic never reads the library.
  const Anthropic = require("@anthropic-ai/sdk");
  // Nothing about a request comes from the server's environment: the address, the key, silence and no tracing are given here,
  // and extra headers, which the library reads from there and no setting turns off, are taken away first.
  delete process.env.ANTHROPIC_CUSTOM_HEADERS;
  // No automatic second try: a build is long and paid for, and the function's own time limit leaves no room for two.
  const client = new Anthropic({ apiKey: key, authToken: null, webhookKey: null, baseURL: ANTHROPIC_BASE_URL, maxRetries: 0, logLevel: "off", openTelemetry: false, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  const request = buildAnthropicRequest({ system, user, schema, effort, maxOutputTokens });
  const startedAt = Date.now();
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, Math.max(1000, timeoutMs));
  let started = null;

  const diagnosticsOf = (message, more = {}) => {
    const usage = usageOf(message?.usage);
    return {
      provider: "anthropic", mode, requestedModel: ANTHROPIC_MODEL.id, servedModel: message?.model || null, responseId: message?.id || null,
      responseStatus: message?.stop_reason || null, ...usage, elapsedMs: Date.now() - startedAt, ...more,
    };
  };
  const fail = (code, words, details) => new AssignmentAiError(code, words, { status: details.httpStatus ?? null, details });

  let message;
  try {
    // Streamed, so a long answer is never an idle connection that something on the way closes.
    const stream = client.messages.stream(request, { signal: controller.signal });
    // Kept from the first event on: the library forgets the message when a stream fails.
    stream.on("streamEvent", (event, snapshot) => { started = snapshot; });
    message = await stream.finalMessage();
  } catch (error) {
    // An answer that had started and was cut off, or that never came in time, may have been paid for, and how much is not
    // known: the most it can cost is charged.
    const cut = started || timedOut ? { costMicros: anthropicReserveMicros({ characters: system.length + user.length, maxOutputTokens }), costIsTheMost: true } : {};
    if (timedOut) {
      throw fail("deadline-exceeded", `The AI took too long and MathMaster stopped waiting after ${Math.round((Date.now() - startedAt) / 1000)}s. Try again or use the outside-AI workflow.`, diagnosticsOf(started, cut));
    }
    if (error instanceof Anthropic.APIConnectionError || !(error instanceof Anthropic.APIError) || !error.status) {
      throw fail("unavailable", "MathMaster lost its connection to the AI service. Try again shortly.", diagnosticsOf(started, cut));
    }
    const [code, words] = failureOf(error.status);
    throw fail(code, words, diagnosticsOf(started, { ...cut, httpStatus: error.status, providerCode: String(error.type || "").slice(0, 60) || null }));
  } finally {
    clearTimeout(timer);
  }

  const diagnostics = diagnosticsOf(message);
  if (message.stop_reason === "max_tokens") {
    throw fail("resource-exhausted", `The AI ran out of its ${maxOutputTokens.toLocaleString()}-token allowance before finishing. ${REFUSED} Build a smaller assignment.`, diagnostics);
  }
  if (message.stop_reason === "refusal") throw fail("failed-precondition", `The AI declined this request. ${REFUSED} Reword it and try again.`, diagnostics);
  if (message.stop_reason !== "end_turn") throw fail("internal", `The AI's answer could not be used. ${REFUSED} Try again.`, diagnostics);
  const text = message.content.filter((block) => block.type === "text").map((block) => block.text).join("").trim();
  if (!text) throw fail("internal", `The AI returned an empty response. ${REFUSED}`, diagnostics);
  const { costMicros, ...usage } = usageOf(message.usage);
  return { text, model: message.model, responseId: message.id, usage, costMicros, diagnostics };
}

module.exports = { ANTHROPIC_MODEL, TEACHER_REQUEST_MARK, buildAnthropicRequest, usageOf, anthropicReserveMicros, requestAnthropic };
