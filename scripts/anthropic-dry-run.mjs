#!/usr/bin/env node
// PROVES THE ANTHROPIC KEY WORKS, BEFORE ANY SWITCH (docs/handoffs/lanes/anthropic-key-steps.md).
//
//   node scripts/anthropic-dry-run.mjs                  prints what it would send. Sends nothing, needs no key, costs nothing.
//   node scripts/anthropic-dry-run.mjs --send           counts the tokens of a made-up lesson request, then sends two tiny ones.
//   node scripts/anthropic-dry-run.mjs --send --build   also builds that one made-up lesson, to time and price a real build.
//
// The key is read from ANTHROPIC_API_KEY in this terminal, and is never printed. The lesson is made up: no teacher, no
// student, no project is read. Nothing is stored: not here, not in Firebase.
import './lib/operatorLoadGuard.mjs';
import { createRequire } from 'node:module';
import { buildAssignmentCreatorRequest, defaultAssignmentCreatorPlan } from '../src/components/teacher/assignmentCreatorPlan.js';

const functionsRequire = createRequire(new URL('../functions/index.js', import.meta.url));
const { ANTHROPIC_MODEL, anthropicReserveMicros, buildAnthropicRequest, requestAnthropic, usageOf } = functionsRequire('./lib/anthropicModel.js');
const { MAX_OUTPUT_TOKENS, acceptAssignmentAnswer, assignmentRequestText } = functionsRequire('./lib/assignmentAi.js');

const say = (words) => console.log(words);
const dollars = (micros) => `$${(micros / 1e6).toFixed(4)}`;
const count = (number) => number.toLocaleString('en-US');
const send = process.argv.includes('--send');
const build = process.argv.includes('--build');

const plan = { ...defaultAssignmentCreatorPlan('algebra1'), topic: 'Solving two-step equations. A made-up request to test the connection.' };
const { prompt, instructions } = assignmentRequestText({ prompt: buildAssignmentCreatorRequest(plan) });
const request = buildAnthropicRequest({ system: instructions, user: prompt, maxOutputTokens: MAX_OUTPUT_TOKENS });
const sheet = request.messages[0].content[0];

async function countTokens(apiKey) {
  const Anthropic = functionsRequire('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey, authToken: null, baseURL: 'https://api.anthropic.com', logLevel: 'off' });
  const tokensOf = async (content) => {
    const counted = await client.messages.countTokens({ model: request.model, system: request.system, messages: [{ role: 'user', content }], output_config: request.output_config });
    return counted.input_tokens;
  };
  const whole = await tokensOf(request.messages[0].content);
  const shared = await tokensOf([sheet]);
  const rest = whole - shared;
  say(`\nCounted by Anthropic (free): ${count(whole)} tokens to read, ${count(shared)} of them the sheet.`);
  say(`  Reading them with no cache: ${dollars(usageOf({ input_tokens: whole }).costMicros)}`);
  say(`  The first build, which fills the cache: ${dollars(usageOf({ input_tokens: rest, cache_creation_input_tokens: shared }).costMicros)}`);
  say(`  A build that finds the sheet in the cache: ${dollars(usageOf({ input_tokens: rest, cache_read_input_tokens: shared }).costMicros)}`);
}

async function sendTiny(apiKey, turn) {
  const { usage, costMicros, diagnostics } = await requestAnthropic({ apiKey, system: 'Reply with the single word ready.', user: 'MathMaster connection test.', effort: 'low', maxOutputTokens: 1000, timeoutMs: 45000, mode: 'dryRun' });
  say(`${turn} tiny request: answered in ${(diagnostics.elapsedMs / 1000).toFixed(1)} s, ${usage.inputTokens} tokens read, ${usage.outputTokens} written, ${dollars(costMicros)}.`);
}

async function buildOnce(apiKey) {
  say('\nBuilding the made-up lesson. This can take a few minutes.');
  const { text, usage, costMicros, diagnostics } = await requestAnthropic({ apiKey, system: instructions, user: prompt, maxOutputTokens: MAX_OUTPUT_TOKENS, timeoutMs: 600000, mode: 'dryRun' });
  const seconds = Math.round(diagnostics.elapsedMs / 1000);
  say(`Built in ${seconds} s. ${count(usage.inputTokens)} tokens read (${count(usage.cachedTokens)} from the cache), ${count(usage.outputTokens)} written, ${dollars(costMicros)}.`);
  if (seconds > 280) say('That is LONGER than the 280 s MathMaster waits. Tell the lane before any switch is turned.');
  acceptAssignmentAnswer({ responseText: text, common: { diagnostics }, mode: 'assignment', prompt });
  say('MathMaster could read the answer as a lesson. It was not saved.');
}

async function main() {
  say(`Model: ${ANTHROPIC_MODEL.id} (documentation read ${ANTHROPIC_MODEL.readOn})`);
  say(`One lesson request: ${count(prompt.length)} characters, ${count(sheet.text.length)} of them the sheet that is the same every time.`);
  say(`The most one build may cost, held against the month before it is sent: ${dollars(anthropicReserveMicros({ characters: prompt.length + instructions.length, maxOutputTokens: MAX_OUTPUT_TOKENS }))}`);
  if (!send) {
    say('\nNothing was sent. Add --send to test the key.');
    return 0;
  }
  const apiKey = String(process.env.ANTHROPIC_API_KEY || '').trim();
  if (!apiKey) {
    say('\nSTOP: ANTHROPIC_API_KEY is not set in this terminal. Nothing was sent.');
    return 2;
  }
  try {
    await countTokens(apiKey);
    await sendTiny(apiKey, 'First');
    await sendTiny(apiKey, 'Second');
    if (build) await buildOnce(apiKey);
    say('\nThe key works. No switch was changed and nothing was stored.');
    return 0;
  } catch (error) {
    // The library's own words can repeat what was sent, so only the kind of failure is shown.
    const why = error?.name === 'AssignmentAiError' ? error.message : `Anthropic answered ${error?.status || 'nothing'} (${String(error?.type || error?.name || 'unknown').slice(0, 60)}).`;
    say(`\nSTOP: it did not work. ${why}`);
    return 1;
  }
}

process.exitCode = await main();
