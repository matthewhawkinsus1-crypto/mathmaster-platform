// functions/liveChallengeFunctions.js UNDER THE REQUEST WRAPPER behaves exactly
// as before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers and the
// students of the class, tests/platform/helpers/wrappedFunctionsProof.mjs).
// Twenty-seven callables and two scheduled jobs. Every state a case starts
// from is built by the platform's own functions, one after another: a room
// created by the teacher from the real Algebra I bank and the class roster
// (the createLiveChallenge running case), joined by two students, started,
// answered, closed, advanced, finished; a dry run; a Graph Feature Rush room
// and a Graph the Line room, each running. No room is built by hand.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, RAN, TEACHER, UNKNOWN, WROTE, callerRequest, compareCase, proveIdentical, stateAfter, studentAccount, tableOf } from './helpers/wrappedFunctionsProof.mjs';

const require = createRequire(import.meta.url);
const algebra1 = require('../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const at = (nowMs) => ({ file: 'liveChallengeFunctions.js', nowMs, fresh: true });
const LIVE = at(NOW);
const ADA = studentAccount('u-ada');
const BEN = studentAccount('u-ben');
const STUDENTS = {
  'student of the class': ADA,
  'student of the class, unknown district': studentAccount('u-ada', { [DISTRICT_FIELD]: UNKNOWN }),
};
const BASE = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER },
  'grades/u-ben': { classId: 'c1', firstName: 'Ben', lastName: 'Ortiz', assignedTeacherEmail: TEACHER },
  ...Object.fromEntries(algebra1.documents.map((question) => [`pathQuestionBank/${question.id}`, question])),
});
const RUSH = {
  graphFeatureRush: { presetId: 'algebra1Quick' },
  inequalityRush: { presetId: 'graphIt' },
  systemsRush: { presetId: 'noneOrInfinite' },
  lineGraph: { presetId: 'graphAndName', format: 'rush' },
};

/** One callable run by the platform, its state kept: the next step starts from it. */
const chain = (seed) => {
  let state = seed;
  const step = async (name, data, auth, nowMs = NOW) => {
    const ran = await stateAfter(at(nowMs), name, { data, auth }, state);
    assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
    state = ran.seed;
    return ran.outcome.answered;
  };
  return { step, state: () => state };
};
const roundOf = (seed, roomId) => {
  const room = seed[`liveChallengeRooms/${roomId}`];
  return { roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken, afterGo: Date.parse(room.startsAt) + 1000 };
};

let built = null;
/** Every state the cases start from, built once by the platform's own functions. */
const states = async () => {
  if (built) return built;
  const match = chain(BASE);
  const created = await match.step('createLiveChallenge', { classId: 'c1' }, CALLERS.teacher);
  const roomId = created.roomId;
  await match.step('joinLiveChallenge', { roomId }, ADA);
  const lobby = match.state();
  await match.step('joinLiveChallenge', { roomId }, BEN);
  await match.step('startLiveChallenge', { roomId }, CALLERS.teacher);
  const running = match.state();
  const round = roundOf(running, roomId);
  await match.step('submitLiveChallengeResponse', { roomId, roundIndex: round.roundIndex, roundVersion: round.roundVersion, roundToken: round.roundToken, submissionId: 'submission-1', responsePayload: { responses: { answer: '0' } } }, ADA, round.afterGo);
  const answered = match.state();
  await match.step('closeLiveChallengeRound', { roomId, force: true }, CALLERS.teacher);
  const closed = match.state();
  await match.step('advanceLiveChallenge', { roomId }, CALLERS.teacher);
  await match.step('finishLiveChallenge', { roomId }, CALLERS.teacher);
  const finished = match.state();

  const rehearsal = chain(BASE);
  const dry = await rehearsal.step('createChallengeDryRun', { courseId: 'algebra1', standardCode: 'mixed', roundCount: 3, roundSeconds: 45 }, CALLERS.teacher);

  const rush = {};
  for (const [mode, config] of [['graphFeatureRush', { graphFeatureRush: RUSH.graphFeatureRush }], ['lineGraphRush', { lineGraph: RUSH.lineGraph }]]) {
    const game = chain(BASE);
    // eslint-disable-next-line no-await-in-loop
    const room = await game.step('createLiveChallenge', { classId: 'c1', challengeMode: mode, ...config }, CALLERS.teacher);
    // eslint-disable-next-line no-await-in-loop
    await game.step('joinLiveChallenge', { roomId: room.roomId }, ADA);
    // eslint-disable-next-line no-await-in-loop
    await game.step('startLiveChallenge', { roomId: room.roomId }, CALLERS.teacher);
    rush[mode] = { seed: game.state(), round: roundOf(game.state(), room.roomId) };
  }
  built = { roomId, lobby, running, round, answered, closed, finished, dry: rehearsal.state(), dryRunId: dry.dryRunId, rush };
  return built;
};

test('liveChallengeFunctions: the twenty-seven callables, wrapped, behave exactly as before', async () => {
  const s = await states();
  const from = (seed) => () => documentDb(seed);
  const { roomId, round } = s;
  const roundData = { roomId, roundIndex: round.roundIndex, roundVersion: round.roundVersion, roundToken: round.roundToken };
  const gfr = s.rush.graphFeatureRush;
  const gfrRound = { roomId: gfr.round.roomId, roundIndex: gfr.round.roundIndex, roundVersion: gfr.round.roundVersion, roundToken: gfr.round.roundToken };
  const line = s.rush.lineGraphRush;
  const lineRound = { roomId: line.round.roomId, roundIndex: line.round.roundIndex, roundVersion: line.round.roundVersion, roundToken: line.round.roundToken };
  const cases = [
    ['createLiveChallenge', { 'the class': { classId: 'c1' }, 'no class': {} }, from(BASE), LIVE],
    ['joinLiveChallenge', { 'the room': { roomId }, 'no room': {} }, from(s.lobby), LIVE],
    ['startLiveChallenge', { 'the room': { roomId }, 'no room': {} }, from(s.lobby), LIVE],
    ['cancelLiveChallenge', { 'the room': { roomId }, 'no room': {} }, from(s.lobby), LIVE],
    ['getLiveChallengeHostRoster', { 'the room': { roomId }, 'no room': {} }, from(s.running), LIVE],
    ['updateLiveChallengePacing', { 'a threshold': { roomId, roundClosingThreshold: 2 }, 'no room': {} }, from(s.running), LIVE],
    ['calibrateLiveChallengeClock', { 'the room': { roomId, quality: 'good' }, 'no room': {} }, from(s.running), LIVE],
    ['submitLiveChallengeResponse', { 'an answer after GO': { ...roundData, submissionId: 'submission-2', responsePayload: { responses: { answer: '0' } } }, 'no room': {} }, from(s.running), at(round.afterGo)],
    ['reportLiveChallengeProgress', { 'progress after GO': { ...roundData, responsePayload: { responses: { answer: '0' } }, provisionalPoints: 0 }, 'no room': {} }, from(s.running), at(round.afterGo)],
    ['closeLiveChallengeRound', { 'the round, forced': { roomId, force: true }, 'no room': {} }, from(s.answered), LIVE],
    ['advanceLiveChallenge', { 'the room': { roomId }, 'no room': {} }, from(s.closed), LIVE],
    ['finishLiveChallenge', { 'the room': { roomId }, 'no room': {} }, from(s.closed), LIVE],
    ['ensureLiveChallengeFinalStandings', { 'the room': { roomId }, 'no room': {} }, from(s.finished), LIVE],
    ['publishLiveChallengeStandings', { 'the room': { roomId }, 'no room': {} }, from(s.finished), LIVE],
    ['getLiveChallengeMatchRecap', { 'the room': { roomId }, 'no room': {} }, from(s.finished), LIVE],
    ['createChallengeDryRun', { algebra1: { courseId: 'algebra1', standardCode: 'mixed', roundCount: 3, roundSeconds: 45 }, 'no course': {} }, from(BASE), LIVE],
    ['swapChallengeDryRunRound', { 'round one': { dryRunId: s.dryRunId, roundIndex: 0 }, 'no dry run': {} }, from(s.dry), LIVE],
    ['gradeChallengeDryRunResponse', { 'an answer': { dryRunId: s.dryRunId, roundIndex: 0, responsePayload: { responses: { answer: '0' } } }, 'no dry run': {} }, from(s.dry), LIVE],
    ['discardChallengeDryRun', { 'the dry run': { dryRunId: s.dryRunId }, 'no dry run': {} }, from(s.dry), LIVE],
    ['previewGraphFeatureRush', { 'a preset': { graphFeatureRush: RUSH.graphFeatureRush, count: 2 }, 'no settings': {} }, from(BASE), LIVE],
    ['previewInequalityRush', { 'a preset': { inequalityRush: RUSH.inequalityRush, count: 2 }, 'no settings': {} }, from(BASE), LIVE],
    ['previewLineGraph', { 'a preset': { format: 'rush', lineGraph: RUSH.lineGraph, count: 2 }, 'no settings': {} }, from(BASE), LIVE],
    ['previewSystemsRush', { 'a preset': { systemsRush: RUSH.systemsRush, count: 2 }, 'no settings': {} }, from(BASE), LIVE],
    ['getGraphFeatureRushRound', { 'the round': { ...gfrRound, fromIndex: 0, count: 2 }, 'no room': {} }, from(gfr.seed), at(gfr.round.afterGo)],
    ['submitGraphFeatureRushAttempts', { 'a tap': { ...gfrRound, attempts: [{ attemptId: 'attempt-1', questionIndex: 0, kind: 'tap', x: 0, y: 0 }] }, 'no room': {} }, from(gfr.seed), at(gfr.round.afterGo)],
    ['getLineGraphRound', { 'the round': { ...lineRound, fromIndex: 0, count: 2 }, 'no room': {} }, from(line.seed), at(line.round.afterGo)],
    ['submitLineGraphAttempts', { 'a line': { ...lineRound, attempts: [{ attemptId: 'attempt-1', questionIndex: 0, kind: 'line', points: [{ x: 0, y: 0 }, { x: 1, y: 1 }] }] }, 'no room': {} }, from(line.seed), at(line.round.afterGo)],
  ];
  const tables = {};
  for (const [name, inputs, setup, spec] of cases) {
    // eslint-disable-next-line no-await-in-loop
    tables[name] = tableOf(inputs, await proveIdentical(spec, name, inputs, setup, { extraCallers: STUDENTS }), STUDENTS);
  }
  // Per input, one letter per caller in the order of CALLERS (no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district), then a student of the class and that student with an unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; F failed-precondition; N not-found. An unknown district
  // is answered, or refused by the function's own check, exactly as before.
  const expected = {
    createLiveChallenge: { 'the class': 'U P P A P A P F F P P', 'no class': 'U P P I I I I I I P P' },
    joinLiveChallenge: { 'the room': 'U P P P P P P P P A P', 'no room': 'U P P P P P P P P I I' },
    startLiveChallenge: { 'the room': 'U P P A P A P A P P P', 'no room': 'I I I I I I I I I I I' },
    cancelLiveChallenge: { 'the room': 'U P P A A A P A A P P', 'no room': 'I I I I I I I I I I I' },
    getLiveChallengeHostRoster: { 'the room': 'U P P A A A P A A P P', 'no room': 'I I I I I I I I I I I' },
    updateLiveChallengePacing: { 'a threshold': 'U P P A P A P A P P P', 'no room': 'I I I I I I I I I I I' },
    calibrateLiveChallengeClock: { 'the room': 'U P P A P A A A P A P', 'no room': 'U P P A P A A A P A P' },
    submitLiveChallengeResponse: { 'an answer after GO': 'U P P P P P P P P A P', 'no room': 'U P P P P P P P P I I' },
    reportLiveChallengeProgress: { 'progress after GO': 'U P P P P P P P P A P', 'no room': 'U P P P P P P P P I I' },
    closeLiveChallengeRound: { 'the round, forced': 'U P P A A A P A A P P', 'no room': 'I I I I I I I I I I I' },
    advanceLiveChallenge: { 'the room': 'U P P A P A P A P P P', 'no room': 'I I I I I I I I I I I' },
    finishLiveChallenge: { 'the room': 'U P P A A A P A A P P', 'no room': 'I I I I I I I I I I I' },
    ensureLiveChallengeFinalStandings: { 'the room': 'U P P A A A P A A A A', 'no room': 'I I I I I I I I I I I' },
    publishLiveChallengeStandings: { 'the room': 'U P P A A A P A A P P', 'no room': 'I I I I I I I I I I I' },
    getLiveChallengeMatchRecap: { 'the room': 'U P P P P P P P P A A', 'no room': 'U P P P P P P P P I I' },
    createChallengeDryRun: { 'algebra1': 'U P P A P A A A P P P', 'no course': 'U P P A P A A A P P P' },
    swapChallengeDryRunRound: { 'round one': 'U P P A P A P A P P P', 'no dry run': 'I I I I I I I I I I I' },
    gradeChallengeDryRunResponse: { 'an answer': 'U P P A A A P A A P P', 'no dry run': 'I I I I I I I I I I I' },
    discardChallengeDryRun: { 'the dry run': 'U P P A A A P A A P P', 'no dry run': 'U P P N N N N N N P P' },
    previewGraphFeatureRush: { 'a preset': 'U P P A A A A A A P P', 'no settings': 'U P P I I I I I I P P' },
    previewInequalityRush: { 'a preset': 'U P P A A A A A A P P', 'no settings': 'U P P I I I I I I P P' },
    previewLineGraph: { 'a preset': 'U P P A A A A A A P P', 'no settings': 'U P P I I I I I I P P' },
    previewSystemsRush: { 'a preset': 'U P P A A A A A A P P', 'no settings': 'U P P I I I I I I P P' },
    getGraphFeatureRushRound: { 'the round': 'U P P P P P P P P A A', 'no room': 'U P P P P P P P P I I' },
    submitGraphFeatureRushAttempts: { 'a tap': 'U P P P P P P P P A P', 'no room': 'U P P P P P P P P I I' },
    getLineGraphRound: { 'the round': 'U P P P P P P P P A A', 'no room': 'U P P P P P P P P I I' },
    submitLineGraphAttempts: { 'a line': 'U P P P P P P P P A P', 'no room': 'U P P P P P P P P I I' },
  };
  assert.deepEqual(tables, expected);
});

test('liveChallengeFunctions: the two scheduled jobs, wrapped, behave exactly as before', async () => {
  const outcomes = [];
  const job = async (name, label, nowMs, setup) => {
    const ran = await compareCase(at(nowMs), name, { scheduleTime: new Date(nowMs).toISOString() }, setup, { district: CURRENT, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([name, label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : 'failed') : 'done', ran.wrote ? 'wrote' : 'wrote nothing']);
  };
  const s = await states();
  // The sweep: a round left running two minutes past its end is closed by the server.
  const overdue = Date.parse(s.running[`liveChallengeRooms/${s.roomId}`].roundEndsAt) + 120_000;
  await job('closeOverdueLiveChallengeRounds', 'a round two minutes overdue', overdue, () => documentDb(s.running));
  await job('closeOverdueLiveChallengeRounds', 'nothing due', NOW, () => documentDb(s.running));
  await job('closeOverdueLiveChallengeRounds', 'the database down', NOW, () => documentDb({}, { failing: true }));
  // The retry: a finish whose evidence effect failed (the evidence library threw
  // in that one run) leaves the result pending; three minutes later the job resumes it.
  const game = chain(BASE);
  const { roomId } = await game.step('createLiveChallenge', { classId: 'c1' }, CALLERS.teacher);
  await game.step('joinLiveChallenge', { roomId }, ADA);
  await game.step('startLiveChallenge', { roomId }, CALLERS.teacher);
  const round = roundOf(game.state(), roomId);
  await game.step('submitLiveChallengeResponse', { roomId, roundIndex: round.roundIndex, roundVersion: round.roundVersion, roundToken: round.roundToken, submissionId: 'submission-1', responsePayload: { responses: { answer: '0' } } }, ADA, round.afterGo);
  await game.step('closeLiveChallengeRound', { roomId, force: true }, CALLERS.teacher);
  const brokenEvidence = { ...LIVE, load: { standIns: { './lib/mathPath': (real) => ({ ...real, opaqueId: () => { throw new Error('evidence store unavailable'); } }) } } };
  const finished = await stateAfter(brokenEvidence, 'finishLiveChallenge', { data: { roomId }, auth: CALLERS.teacher }, game.state());
  assert.ok(finished.outcome.answered);
  const result = finished.seed[`liveChallengeMatchResults/${roomId}`];
  assert.equal(result.effectsPending, true);
  assert.equal(result.effects.evidence, 'failed');
  await job('retryLiveChallengeAchievementJobs', 'a finish whose evidence failed', NOW + 3 * 60_000, () => documentDb(finished.seed));
  await job('retryLiveChallengeAchievementJobs', 'nothing pending', NOW + 3 * 60_000, () => documentDb(s.finished));
  await job('retryLiveChallengeAchievementJobs', 'the database down', NOW, () => documentDb({}, { failing: true }));
  // Both run as the current district (one district: nothing caught or logged by
  // the wrapper; the database's own error reaches the platform). The retry logs
  // its query failures and carries on, then its last pass (rooms finished before
  // match results existed) meets the database's error, as before.
  assert.deepEqual(outcomes, [
    ['closeOverdueLiveChallengeRounds', 'a round two minutes overdue', 'done', 'wrote'],
    ['closeOverdueLiveChallengeRounds', 'nothing due', 'done', 'wrote nothing'],
    ['closeOverdueLiveChallengeRounds', 'the database down', 'the database\'s own error', 'wrote nothing'],
    ['retryLiveChallengeAchievementJobs', 'a finish whose evidence failed', 'done', 'wrote'],
    ['retryLiveChallengeAchievementJobs', 'nothing pending', 'done', 'wrote nothing'],
    ['retryLiveChallengeAchievementJobs', 'the database down', 'the database\'s own error', 'wrote nothing'],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10). Most write in the
// table above; these four answered there without writing, and are driven here
// from the state that makes them write.
test('liveChallengeFunctions: every writer, driven to a write, wrapped, behaves exactly as before', async () => {
  const s = await states();
  const prove = async (name, auth, data, from, spec = LIVE) => {
    const ran = await compareCase(spec, name, { data, auth, rawRequest: { headers: {} } }, () => documentDb(from), callerRequest(name, auth), `${name}, its success path`);
    assert.ok(ran.outcome.answered, `${name} reaches its success path: ${JSON.stringify(ran.outcome.failed)}`);
    assert.ok(ran.wrote, `${name} wrote`);
    return ran;
  };
  // A second student joins the lobby (in the table, Ada had joined already).
  await prove('joinLiveChallenge', BEN, { roomId: s.roomId }, s.lobby);
  // The teacher moves the closing threshold to a value the room does not hold.
  await prove('updateLiveChallengePacing', CALLERS.teacher, { roomId: s.roomId, roundClosingThreshold: 90 }, s.running);
  // Live standings are published while the room is in its lobby (a question
  // round still open keeps them back; a finished room has its final ones).
  await prove('publishLiveChallengeStandings', CALLERS.teacher, { roomId: s.roomId }, s.lobby);
});

test('liveChallengeFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show
  // (the four previews; a student's round of a rush game; the host roster;
  // the recap; a dry run's grading, which scores and stores nothing).
  const READS = [
    'getGraphFeatureRushRound', 'getLineGraphRound', 'getLiveChallengeHostRoster', 'getLiveChallengeMatchRecap', 'gradeChallengeDryRunResponse',
    'previewGraphFeatureRush', 'previewInequalityRush', 'previewLineGraph', 'previewSystemsRush',
  ];
  // ensureLiveChallengeFinalStandings writes final standings only for a
  // finished room that lacks them (one finished before the finish wrote them
  // itself). Every finish the platform makes now writes them, so no state it
  // builds lacks them: it answers "ensured, existing", as in its table.
  const CANNOT = ['ensureLiveChallengeFinalStandings'];
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [...READS, ...CANNOT].sort());
});
