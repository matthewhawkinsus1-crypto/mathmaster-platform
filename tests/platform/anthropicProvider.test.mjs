// EVERY TEACHER AI REQUEST CAN GO TO ANTHROPIC, AND NONE DOES UNTIL TWO LOCKS ARE TURNED
// (the owner's AI-13 of 2026-12-22; docs/plans/switch-ledger/notes/provider-move.md).
//
// The real library talks to a stand-in for the network: no provider is called, and no key is needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, dumpStore, modulesOf } from './helpers/wrappedFunctionsProof.mjs';
import { DEFAULT_MONTHLY_BUDGET_MICROS, monthDocId } from '../../functions/shared/aiLessonImportPolicy.mjs';
import { lessonDraftSchema } from '../../functions/shared/lessonDraft.mjs';
import { buildAssignmentCreatorRequest, defaultAssignmentCreatorPlan } from '../../src/components/teacher/assignmentCreatorPlan.js';

const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
const { ANTHROPIC_MODEL, TEACHER_REQUEST_MARK, anthropicReserveMicros, buildAnthropicRequest, requestAnthropic, usageOf } = functionsRequire('./lib/anthropicModel.js');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const KEY = 'made-up-key-for-a-test';
const LESSON = JSON.stringify({ schemaVersion: 5, assignment: { title: 'Lines' }, sections: [] });
const USED = { input_tokens: 1000, cache_creation_input_tokens: 30000, cache_read_input_tokens: 0, output_tokens: 9000 };
const COST = 1000 * 4 + 30000 * 5 + 9000 * 20;

/** What Anthropic streams back, as the network would carry it. */
const streamed = ({ text = LESSON, usage = USED, stop = 'end_turn', cutOff = false, brokenBy = null } = {}) => {
  const events = [
    { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: ANTHROPIC_MODEL.id, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } },
    ...(brokenBy ? [{ type: 'error', error: brokenBy }] : cutOff ? [] : [
      { type: 'content_block_stop', index: 0 },
      { type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: usage.output_tokens } },
      { type: 'message_stop' },
    ]),
  ];
  return new Response(events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
};
const refused = (status, type) => () => new Response(JSON.stringify({ type: 'error', error: { type, message: `words from the provider with ${KEY}` } }), { status, headers: { 'content-type': 'application/json' } });

const network = { sent: [], answer: streamed };
const standInNetwork = async (url, init) => {
  network.sent.push({ url: String(url), headers: new Headers(init.headers), body: JSON.parse(init.body) });
  return network.answer();
};

const today = { sent: 0, down: false };
const downIfAsked = ({ AssignmentAiError }) => { if (today.down) throw new AssignmentAiError('unavailable', 'down', {}); };
const load = (bound) => ({ standIns: {
  './config': (real) => ({ ...real, ANTHROPIC_KEY_BOUND: bound, readAnthropicApiKey: () => KEY }),
  './lib/config': (real) => ({ ...real, readOpenAiApiKey: () => 'today', readGeminiApiKey: () => 'today' }),
  './lib/assignmentAi': (real) => ({ ...real, callOpenAiAssignmentAuthor: async () => { today.sent += 1; downIfAsked(real); return { model: 'today', responseId: 'r', assignmentJson: LESSON, usage: { inputTokens: 10, outputTokens: 10 }, diagnostics: null }; } }),
  './lib/geminiAssignmentAi': (real) => ({ ...real, callGeminiAssignmentAuthor: async () => { today.sent += 1; downIfAsked(functionsRequire('./lib/assignmentAi.js')); return { model: 'today', responseId: 'r', assignmentJson: LESSON, usage: { inputTokens: 10, outputTokens: 10 }, diagnostics: null }; } }),
} });
const FILES = Object.fromEntries([true, false].map((bound) => [bound, {
  authoring: { file: 'authoringFunctions.js', nowMs: NOW, fresh: true, load: load(bound) },
  entry: { file: 'entry.js', nowMs: NOW, fresh: true, load: load(bound) },
}]));
const PROVIDER = 'platformSettings/aiProvider';
const ON = { [PROVIDER]: { provider: 'anthropic' }, 'platformSettings/honorsAiBuilder': { allowed: true } };
const MONTH = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;
const CALLS = {
  authorAssignmentWithAI: { file: 'authoring', prompt: 'Build a lesson on lines.' },
  repairAssignmentQuestionWithAI: { file: 'authoring', prompt: 'Fix this question.', text: JSON.stringify({ replacementQuestion: { type: 'multiAnswer', prompt: 'x' } }) },
  authorHonorsAssignmentWithGemini: { file: 'entry', prompt: '# MathMaster Honors-depth repair\n\nRepair it.' },
};
const call = async (name, seed = ON, { bound = true, answer, auth = CALLERS.teacher, wrapDb = (db) => db } = {}) => {
  network.sent = []; today.sent = 0;
  const { file, prompt, text } = CALLS[name] || { file: 'authoring' };
  network.answer = answer || (() => streamed(text ? { text } : {}));
  const result = await runOnce(modulesOf(FILES[bound][file]).wrapped, name, { data: { prompt }, auth }, { makeDb: () => wrapDb(documentDb(seed)), dump: dumpStore, nowMs: NOW, fetch: standInNetwork });
  const after = Object.fromEntries(result.after);
  const under = (place) => Object.entries(after).filter(([path]) => path.startsWith(`${place}/`)).map(([, record]) => record);
  return { after, failed: result.outcome.failed, answered: result.outcome.answered, lines: under('aiUsageLedger'), audits: under('assignmentAiAudit') };
};

test('as shipped nothing goes to Anthropic: no setting is today\'s providers, and the setting alone is refused, for no function has the key', async () => {
  const source = readFileSync(new URL('../../functions/lib/config.js', import.meta.url), 'utf8');
  assert.match(source, /const ANTHROPIC_KEY_BOUND = false;/);
  const config = functionsRequire('./lib/config.js');
  assert.deepEqual([config.ASSIGNMENT_AI_SECRETS.map(({ name }) => name), config.HONORS_ASSIGNMENT_AI_SECRETS.map(({ name }) => name)], [['OPENAI_API_KEY'], ['GEMINI_API_KEY']]);
  const { declaredParams } = functionsRequire('firebase-functions/params');
  assert.ok(!declaredParams.some(({ name }) => name === 'ANTHROPIC_API_KEY'), 'a declared secret that is not set stops every deployment');
  for (const name of Object.keys(CALLS)) {
    const off = await call(name, { 'platformSettings/honorsAiBuilder': { allowed: true } });
    assert.equal(off.failed, undefined, off.failed?.message);
    assert.deepEqual([today.sent, network.sent.length], [1, 0], name);
    const half = await call(name, ON, { bound: false });
    assert.match(half.failed.message, /being set up\. Nothing was sent/);
    assert.deepEqual([today.sent, network.sent.length, half.after[MONTH]], [0, 0, undefined], name);
  }
});

test('a setting that is garbled refuses: the server never guesses which company gets a teacher\'s words', async () => {
  for (const value of [{}, { provider: 'Anthropic' }, { provider: true }]) {
    const run = await call('authorAssignmentWithAI', { [PROVIDER]: value });
    assert.equal(run.failed.code, 'unavailable', JSON.stringify(value));
    assert.deepEqual([today.sent, network.sent.length], [0, 0]);
  }
});

test('a setting that cannot be read refuses too: it is not taken for today\'s provider', async () => {
  const unreadable = (db) => {
    const { collection } = db;
    db.collection = (name) => {
      const real = collection(name);
      return name === 'platformSettings' ? { ...real, doc: (id) => (id === 'aiProvider' ? { get: async () => { throw new Error('down'); } } : real.doc(id)) } : real;
    };
    return db;
  };
  for (const name of Object.keys(CALLS)) {
    const run = await call(name, ON, { wrapDb: unreadable });
    assert.equal(run.failed?.code, 'unavailable', name);
    assert.deepEqual([today.sent, network.sent.length, run.after[MONTH]], [0, 0, undefined], name);
  }
});

test('nothing in the server\'s environment changes where a request goes, what it carries, or prints it', async () => {
  const names = { ANTHROPIC_BASE_URL: 'https://moved.invalid', ANTHROPIC_LOG: 'debug', ANTHROPIC_CUSTOM_HEADERS: 'X-Extra: 1' };
  const before = Object.fromEntries(Object.keys(names).map((name) => [name, process.env[name]]));
  const said = [];
  const real = Object.fromEntries(['debug', 'info', 'log', 'warn', 'error'].map((level) => [level, console[level]]));
  Object.assign(process.env, names);
  Object.keys(real).forEach((level) => { console[level] = (...words) => said.push(words); });
  // A tracer, which a server may add one day, is told nothing either.
  const { trace, INVALID_SPAN_CONTEXT } = functionsRequire('@opentelemetry/api');
  let spans = 0;
  trace.setGlobalTracerProvider({ getTracer: () => ({ startSpan: () => { spans += 1; return trace.wrapSpanContext(INVALID_SPAN_CONTEXT); } }) });
  network.sent = [];
  network.answer = streamed;
  try {
    await requestAnthropic({ apiKey: KEY, system: 's', user: 'u', maxOutputTokens: 100, timeoutMs: 1000, fetchImpl: standInNetwork });
  } finally {
    trace.disable();
    Object.assign(console, real);
    Object.entries(before).forEach(([name, value]) => { if (value === undefined) delete process.env[name]; else process.env[name] = value; });
  }
  assert.deepEqual([said, spans], [[], 0]);
  assert.match(network.sent[0].url, /^https:\/\/api\.anthropic\.com\//);
  assert.equal(network.sent[0].headers.get('x-extra'), null);
});

test('the effort asked for is the effort sent', () => {
  for (const effort of ['low', 'medium', 'high']) assert.equal(buildAnthropicRequest({ system: 's', user: 'u', effort, maxOutputTokens: 100 }).output_config.effort, effort);
});

test('switched on, each callable is answered by Anthropic, is charged its real price once, and the record names who answered', async () => {
  for (const name of Object.keys(CALLS)) {
    const run = await call(name);
    assert.equal(run.failed, undefined, `${name}: ${run.failed?.message}`);
    assert.deepEqual([today.sent, network.sent.length], [0, 1], name);
    const [{ url, headers, body }] = network.sent;
    assert.match(url, /^https:\/\/api\.anthropic\.com\/v1\/messages/);
    assert.ok([headers.get('x-api-key'), headers.get('authorization')].join(' ').includes(KEY));
    assert.deepEqual([body.model, body.stream, body.output_config.effort], [ANTHROPIC_MODEL.id, true, name === 'repairAssignmentQuestionWithAI' ? 'low' : 'medium'], name);
    assert.deepEqual({ reserved: run.after[MONTH].reservedMicros, settled: run.after[MONTH].settledMicros }, { reserved: 0, settled: COST }, name);
    assert.equal(run.lines.length, 1);
    assert.deepEqual([run.lines[0].costMicros, run.lines[0].tokensIn, run.lines[0].tokensOut, run.lines[0].outcome], [COST, 31000, 9000, 'ok']);
    assert.deepEqual([run.audits[0].provider, run.audits[0].model], ['anthropic', ANTHROPIC_MODEL.id]);
    assert.ok(!JSON.stringify(run.after).includes(KEY));
  }
});

test('the record names the company that was asked, and only it, whether it answered or failed, and with Anthropic on or off', async () => {
  const TODAY = { authorAssignmentWithAI: 'openai', repairAssignmentQuestionWithAI: 'openai', authorHonorsAssignmentWithGemini: 'gemini' };
  const OFF = { 'platformSettings/honorsAiBuilder': { allowed: true } };
  for (const name of Object.keys(CALLS)) {
    for (const [seed, company, asked] of [[OFF, TODAY[name], [1, 0]], [ON, 'anthropic', [0, 1]]]) {
      for (const down of [false, true]) {
        today.down = down;
        try {
          const run = await call(name, seed, down ? { answer: refused(529, 'overloaded_error') } : {});
          const what = `${name}, ${company}, ${down ? 'down' : 'answered'}`;
          assert.equal(Boolean(run.failed), down, `${what}: ${run.failed?.message}`);
          assert.deepEqual([today.sent, network.sent.length], asked, what);
          assert.deepEqual(run.audits.map(({ provider, outcome }) => [provider, outcome]), [[company, down ? 'failure' : 'success']], what);
          assert.equal(run.audits[0].model === ANTHROPIC_MODEL.id, company === 'anthropic', what);
        } finally { today.down = false; }
      }
    }
  }
});

test('the $25 month holds every district, "pause all AI" stops it, and a district that declined AI sends nothing', async () => {
  const full = { ...ON, [MONTH]: { district: CURRENT, reservedMicros: 0, settledMicros: DEFAULT_MONTHLY_BUDGET_MICROS - 1000 } };
  assert.equal(DEFAULT_MONTHLY_BUDGET_MICROS, 25e6);
  const paused = { ...ON, 'platformSettings/aiKillSwitch': { allowed: false } };
  for (const name of Object.keys(CALLS)) {
    assert.match((await call(name, full)).failed.message, /budget for the month is used up/, name);
    assert.equal(network.sent.length, 0);
    assert.match((await call(name, paused)).failed.message, /paused/, name);
    assert.equal(network.sent.length, 0);
    assert.equal((await call(name, ON, { auth: CALLERS.student })).failed.code, 'permission-denied', 'teachers only');
    assert.equal(network.sent.length, 0);
  }
});

test('an answer that is refused, cut short or lost is still charged, and is never saved', async () => {
  for (const [answer, code, charged] of [
    [() => streamed({ stop: 'max_tokens' }), 'resource-exhausted', COST],
    [() => streamed({ stop: 'refusal' }), 'failed-precondition', COST],
    [() => streamed({ stop: 'schema_enforcement_failed' }), 'internal', COST],
    [() => streamed({ text: 'not a lesson' }), 'internal', COST],
    [() => streamed({ cutOff: true }), 'unavailable', 'the most'],
    [() => streamed({ brokenBy: { type: 'overloaded_error', message: `words from the provider with ${KEY}` } }), 'unavailable', 'the most'],
    [refused(401, 'authentication_error'), 'failed-precondition', 0],
    [refused(402, 'billing_error'), 'resource-exhausted', 0],
    [refused(404, 'not_found_error'), 'failed-precondition', 0],
    [refused(429, 'rate_limit_error'), 'resource-exhausted', 0],
    [refused(529, 'overloaded_error'), 'unavailable', 0],
    [() => { throw new TypeError('fetch failed'); }, 'unavailable', 0],
  ]) {
    const run = await call('authorAssignmentWithAI', ON, { answer });
    const { system, messages, max_tokens: most } = network.sent[0].body;
    const theMost = anthropicReserveMicros({ characters: system.length + messages[0].content[0].text.length, maxOutputTokens: most });
    assert.equal(run.failed?.code, code, run.failed?.message);
    assert.equal(network.sent.length, 1, 'one press is one request');
    assert.deepEqual([run.after[MONTH].reservedMicros, run.after[MONTH].settledMicros], [0, charged === 'the most' ? theMost : charged], run.failed.message);
    const told = `${run.failed.message}${JSON.stringify(run.failed.details ?? null)}${JSON.stringify(run.after)}`;
    assert.ok(!told.includes(KEY) && !told.includes('words from the provider'), 'the provider\'s own words, which may carry a key, are not passed on');
  }
});

test('a request that takes too long is stopped, says so, and is charged the most it can cost', async () => {
  await assert.rejects(
    requestAnthropic({ apiKey: KEY, system: 's', user: 'u', maxOutputTokens: 100, timeoutMs: 1000, fetchImpl: (url, { signal }) => new Promise((resolve, reject) => { signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))); }) }),
    (error) => error.code === 'deadline-exceeded' && /took too long/.test(error.message)
      && error.details.costMicros === anthropicReserveMicros({ characters: 2, maxOutputTokens: 100 }),
  );
});

test('the long sheet is sent first and marked for the cache, and the pieces are the teacher\'s request letter for letter', () => {
  const plan = { ...defaultAssignmentCreatorPlan('algebra1'), topic: `Lines${TEACHER_REQUEST_MARK}a teacher who pastes the mark` };
  const user = buildAssignmentCreatorRequest(plan);
  const { messages: [{ content }], ...rest } = buildAnthropicRequest({ system: 's', user, maxOutputTokens: 100 });
  assert.equal(content.map(({ text }) => text).join(''), user);
  assert.deepEqual(content.map(({ cache_control: cache }) => cache?.type || null), ['ephemeral', null]);
  assert.ok(content[0].text.length > 90000 && !content[0].text.includes('a teacher who pastes'), 'nothing of the teacher\'s is in the shared part');
  const other = buildAnthropicRequest({ system: 's', user: buildAssignmentCreatorRequest({ ...plan, topic: 'Slopes' }), maxOutputTokens: 100 });
  assert.equal(other.messages[0].content[0].text, content[0].text, 'the same course on the same day shares it');
  for (const gone of ['temperature', 'top_p', 'top_k', 'thinking', 'tool_choice']) assert.ok(!(gone in rest), gone);
});

test('the price counts what was read from the cache at its own price, and the most is never less than a real cost', () => {
  assert.deepEqual(ANTHROPIC_MODEL.micros, { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 });
  assert.equal(usageOf({ input_tokens: 1000, cache_read_input_tokens: 30000, output_tokens: 9000 }).costMicros, 4000 + 6000 + 180000);
  assert.equal(usageOf(undefined).costMicros, 0);
  assert.ok(anthropicReserveMicros({ characters: 106000, maxOutputTokens: 30000 }) >= usageOf({ cache_creation_input_tokens: 53000, output_tokens: 30000 }).costMicros);
});

test('the lesson draft\'s schema is sent without the limits Anthropic refuses (a whole draft: lessonDraftFunction.test.mjs)', () => {
  const { format } = buildAnthropicRequest({ system: 's', user: 'u', schema: lessonDraftSchema(), maxOutputTokens: 100 }).output_config;
  assert.equal(format.type, 'json_schema');
  assert.doesNotMatch(JSON.stringify(format.schema), /"(?:minimum|maximum|maxLength|maxItems)":/);
  assert.deepEqual(Object.keys(format.schema.properties.questions.items.properties), Object.keys(lessonDraftSchema().properties.questions.items.properties));
});
