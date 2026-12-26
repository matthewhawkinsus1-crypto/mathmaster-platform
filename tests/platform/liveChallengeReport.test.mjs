import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  buildChallengeReport,
  summarizePlayers,
  summarizeRounds,
  summarizeStandards,
} from '../../functions/shared/liveChallengeReport.mjs';
import { askUntilWritten, watchGameReport, watchReportUntilWritten } from '../../src/platform/liveChallenge/challengeReportWatch.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclarationsBetween } from './helpers/functionsBackendSource.mjs';

// functions/index.js names the backend: index.js and the modules it loads.
const codeOf = (path) => (path === 'functions/index.js' ? functionsBackendSource() : readFileSync(path, 'utf8'))
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:])\/\/[^\n]*/g, '$1');

const base = {
  room: { title: 'P3 Challenge', className: 'Period 3', roundSeconds: 45, standardCode: 'mixed', teacherEmail: 't@x.edu' },
  scheduledRoundCount: 3,
  roundMisses: { 0: 2, 1: 8, 2: 0 },
  roundStandards: { 0: 'A.2A', 1: 'A.7A', 2: 'A.2A' },
  answeredCounts: { 0: 10, 1: 10, 2: 9 },
  secondChanceOf: { 3: 1 },
  players: [
    { studentId: 's1', alias: 'Prime Fox 12', joined: true, score: 3200, correctCount: 3, roundsAnswered: 3, comebackCount: 1, bestStreak: 3 },
    { studentId: 's2', alias: 'Nova Owl 20', joined: true, score: 900, correctCount: 1, roundsAnswered: 3, recoveryCount: 1 },
    { studentId: 's3', alias: 'Delta Hawk 44', joined: false },
  ],
};

test('a missed round is reported against the people who answered it', () => {
  // "8 missed it" cannot be told apart from "8 of 10" and "8 of 24" without a
  // denominator, and a teacher reads accuracy, not raw misses.
  const rounds = summarizeRounds(base);
  assert.equal(rounds[1].missed, 8);
  assert.equal(rounds[1].answered, 10);
  assert.equal(rounds[1].correct, 2);
  assert.equal(rounds[1].accuracyPercent, 20);
});

test('a student who never answered is not a student who got it wrong', () => {
  const rounds = summarizeRounds({ ...base, answeredCounts: { 0: 4 }, roundMisses: { 0: 1 } });
  assert.equal(rounds[0].answered, 4);
  assert.equal(rounds[0].correct, 3);
  // Rounds nobody reached report nothing rather than 0%.
  assert.equal(rounds[1].answered, 0);
  assert.equal(rounds[1].accuracyPercent, null);
});

test('a replayed round is marked, not listed twice', () => {
  // A teacher wants to know how question 2 went, not that it appeared twice.
  const rounds = summarizeRounds(base);
  assert.equal(rounds.length, 3);
  assert.equal(rounds[1].replayed, true);
  assert.equal(rounds[0].replayed, false);
});

test('standards are ranked hardest first, which is the line a teacher acts on', () => {
  const standards = summarizeStandards(summarizeRounds(base));
  assert.equal(standards[0].standard, 'A.7A');
  assert.equal(standards[0].accuracyPercent, 20);
  // The two A.2A rounds combine into one row.
  const a2a = standards.find((entry) => entry.standard === 'A.2A');
  assert.equal(a2a.rounds, 2);
  assert.equal(a2a.answered, 19);
});

test('a round nobody reached says nothing about its standard', () => {
  const standards = summarizeStandards(summarizeRounds({
    ...base, answeredCounts: { 0: 10 }, roundMisses: { 0: 5 },
  }));
  assert.equal(standards.length, 1);
  assert.equal(standards[0].standard, 'A.2A');
});

test('students who never joined are kept, because that is a question the report answers', () => {
  const report = buildChallengeReport(base);
  assert.equal(report.playedCount, 2);
  assert.equal(report.eligibleCount, 3);
  assert.deepEqual(report.neverJoined, [{ studentId: 's3', alias: 'Delta Hawk 44' }]);
});

test('the teacher report names students', () => {
  // The anonymity in this game protects students from each other, not from the
  // person teaching them.
  const report = buildChallengeReport(base);
  assert.ok(report.players.every((entry) => 'studentId' in entry));
  assert.equal(report.players[0].studentId, 's1');
});

test('the report states facts and never a verdict on a student', () => {
  // A student who lost wifi produces the same record as one who gave up.
  const report = buildChallengeReport(base);
  const text = JSON.stringify(report).toLowerCase();
  for (const word of ['disengaged', 'off task', 'offtask', 'lazy', 'refused', 'unmotivated']) {
    assert.ok(!text.includes(word), `report must not judge: ${word}`);
  }
  assert.equal(report.players[1].participationPercent, 100);
  assert.equal(report.players[1].accuracyPercent, 33);
});

test('players sort by score, and a non-player sorts last without a fake zero', () => {
  const players = summarizePlayers({ players: base.players, totalRounds: 3 });
  assert.deepEqual(players.map((entry) => entry.alias), ['Prime Fox 12', 'Nova Owl 20', 'Delta Hawk 44']);
  assert.equal(players[2].accuracyPercent, null);
  assert.equal(players[2].participationPercent, 0);
});

test('perseverance shows up in the record', () => {
  const report = buildChallengeReport(base);
  assert.equal(report.players[0].comebacks, 1);
  assert.equal(report.players[1].recoveries, 1);
  assert.equal(report.players[0].bestStreak, 3);
});

test('a correct count larger than the answered count cannot invent accuracy', () => {
  const players = summarizePlayers({
    players: [{ alias: 'X', joined: true, correctCount: 99, roundsAnswered: 3 }],
    totalRounds: 3,
  });
  assert.equal(players[0].correct, 3);
  assert.equal(players[0].accuracyPercent, 100);
});

test('an empty game produces an empty report rather than throwing', () => {
  const report = buildChallengeReport({});
  assert.equal(report.scheduledRoundCount, 0);
  assert.deepEqual(report.rounds, []);
  assert.deepEqual(report.standards, []);
  assert.equal(report.weakestStandard, null);
  assert.equal(report.classAccuracyPercent, null);
});

const regionOf = (source, startNeedle, endNeedle) => {
  const start = source.indexOf(startNeedle);
  assert.notEqual(start, -1, `could not find ${startNeedle}`);
  const end = source.indexOf(endNeedle, start + startNeedle.length);
  assert.notEqual(end, -1, `could not find ${endNeedle}`);
  return source.slice(start, end);
};

test('the report is written before the state it reads is deleted', () => {
  // Deleting private state removes roundStandards, the question set and the
  // per-player answers. A report assembled from it afterwards would be empty,
  // which is how a report quietly becomes useless rather than obviously broken.
  //
  // The report no longer reads private state at all: the finishing
  // transaction copies everything it needs into the durable match result, and
  // the report is built from that. Private state is deleted last.
  const source = codeOf('functions/index.js');
  // The writer and the classic report it stores (classicChallengeReportFromResult, beside it).
  const writerAndReport = topLevelDeclarationsBetween(source, 'function writeLiveChallengeReportFromResult', 'function classicChallengeReportFromResult');
  assert.deepEqual(writerAndReport.map(({ name }) => name), ['function writeLiveChallengeReportFromResult', 'function classicChallengeReportFromResult']);
  const writer = writerAndReport.map(({ text }) => text).join('\n');
  assert.match(writer, /const report = await classicChallengeReportFromResult\(result\);/);
  assert.match(writer, /const players = Array\.isArray\(result\.standings\) \? result\.standings : \[\]/);
  assert.match(writer, /roundStandards: result\.roundStandards/);
  assert.doesNotMatch(writer, /LIVE_CHALLENGE_PRIVATE|privateRef|loadPrivateChallengePlayers/);
  const effects = regionOf(source, 'async function runLiveChallengeFinalizationEffects', 'async function finalizeLiveChallengeMatch');
  assert.ok(
    effects.indexOf('report: () => writeLiveChallengeReportFromResult(db, result)') > 0
      && effects.indexOf('report: () => writeLiveChallengeReportFromResult') < effects.indexOf('recursiveDelete(db.collection(LIVE_CHALLENGE_PRIVATE)'),
    'the report must be built before private state is deleted',
  );
});

test('a failed report never strands a room the teacher cannot end', () => {
  // The room is terminal the moment the finishing transaction commits; every
  // effect after it — the report included — is caught, logged and retried by
  // the scheduled sweep instead of surfacing to the teacher.
  const source = codeOf('functions/index.js');
  const effects = regionOf(source, 'async function runLiveChallengeFinalizationEffects', 'async function finalizeLiveChallengeMatch');
  assert.match(effects, /catch \(error\) \{\s*outcomes\[name\] = "failed";\s*logger\.error\("liveChallenge\.finalization\.effect\.failed"/);
  const finalize = regionOf(source, 'async function finalizeLiveChallengeMatch', 'exports.joinLiveChallenge');
  assert.match(finalize, /await runLiveChallengeFinalizationEffects\(db, roomId\)\.catch\(/);
  assert.ok(finalize.indexOf('db.runTransaction') < finalize.indexOf('await runLiveChallengeFinalizationEffects'));
});

test('the standard for each round is captured when the room is built', () => {
  // Re-reading the bank after the game would give whatever the question says
  // today rather than what the class actually answered.
  const source = codeOf('functions/index.js');
  assert.match(source, /roundStandards: Object\.fromEntries\(selected\.map/);
});

test('every answer is counted, not only the misses', () => {
  // Without a denominator, "8 missed it" cannot be told from "8 of 10" or
  // "8 of 24". Both numbers used to be incremented on a shared document per
  // submission; they are now derived from the player records, but the report
  // must still receive both.
  const source = codeOf('functions/index.js');
  const writerAndReport = topLevelDeclarationsBetween(source, 'function writeLiveChallengeReportFromResult', 'function classicChallengeReportFromResult');
  assert.deepEqual(writerAndReport.map(({ name }) => name), ['function writeLiveChallengeReportFromResult', 'function classicChallengeReportFromResult']);
  const writer = writerAndReport.map(({ text }) => text).join('\n');
  assert.match(writer, /const report = await classicChallengeReportFromResult\(result\);/, 'the classic report, beside the writer');
  // The answered count is the denominator the report builder actually reads.
  assert.match(writer, /answeredCounts: derivedTallies\.roundAnswers/);
  assert.match(writer, /roundMisses: derivedTallies\.roundMisses/);
  const built = buildChallengeReport({
    scheduledRoundCount: 1,
    roundMisses: { 0: 8 },
    answeredCounts: { 0: 24 },
    roundStandards: { 0: 'texas:A.3(C)' },
    players: [],
  });
  assert.equal(built.rounds[0].answered, 24);
  assert.equal(built.rounds[0].missed, 8);
  assert.equal(built.rounds[0].accuracyPercent, 67, '8 of 24 missed is told apart from 8 of 10');
});

// Who reads and writes a report (the teacher who ran the game by their verified address and the
// root administrator read it; another teacher, the same address unverified, a student and someone
// signed out are refused; nobody writes it from a browser; a report not written yet reads as
// nothing to a teacher only) is asserted against the real rules in the emulator:
// tests/rules/serverOnlyCollectionsRules.test.mjs. It was pinned here to the rule's text.

test('mastery evidence is deliberately not written by the report', () => {
  // Whether a timed, gamified round counts as evidence of what a student knows
  // is a policy decision that has not been made. Writing it while building a
  // report would decide it by accident.
  const source = codeOf('functions/shared/liveChallengeReport.mjs');
  assert.doesNotMatch(source, /mastery|evidence[A-Z]|masteryEvidence/);
});

/* ---------- the console follows the report until it is written ---------- */

// The room turns finished first and the report is written a moment after it
// (the finalization's first effect), so the console's single read on
// finishing found nothing and the report showed only after a refresh
// (challengeReportWatch.js). A fake database: one document, its listeners.
const reportDocument = () => {
  const listeners = new Set();
  return {
    listeners,
    listen: (next, fail) => {
      const entry = { next, fail };
      listeners.add(entry);
      next(null); // the first snapshot: not written yet
      return () => listeners.delete(entry);
    },
    write: (value) => [...listeners].forEach((entry) => entry.next(value)),
    fail: (error) => [...listeners].forEach((entry) => entry.fail?.(error)),
  };
};

test('a report written after the room finished reaches the console without a refresh, and the watch then closes', () => {
  const database = reportDocument();
  const shown = [];
  const leave = watchReportUntilWritten({ listen: database.listen, onValue: (value) => shown.push(value) });
  assert.deepEqual(shown, [null], 'the room has finished; no report yet');
  assert.equal(database.listeners.size, 1, 'and it is followed');
  const report = buildChallengeReport(base);
  database.write(report);
  assert.deepEqual(shown, [null, report], 'the report appears when it is written');
  assert.equal(database.listeners.size, 0, 'and the listener closes: a report is written once');
  leave();
  assert.equal(database.listeners.size, 0, 'leaving the room afterwards closes nothing twice');
});

test('leaving the room before the report is written closes the watch, and nothing arrives after', () => {
  const database = reportDocument();
  const shown = [];
  const errors = [];
  const leave = watchReportUntilWritten({ listen: database.listen, onValue: (value) => shown.push(value), onError: (error) => errors.push(error) });
  const [inFlight] = [...database.listeners];
  leave();
  assert.equal(database.listeners.size, 0, 'New Challenge or Play Again closes it');
  inFlight.next(buildChallengeReport(base));
  inFlight.fail(new Error('late'));
  assert.deepEqual(shown, [null], 'a snapshot already on its way is not shown');
  assert.deepEqual(errors, [], 'nor an error');
});

test('a report the listener already holds is shown once and the listener closed at once; a refusal is reported', () => {
  const report = buildChallengeReport(base);
  let closed = 0;
  const shown = [];
  const leave = watchReportUntilWritten({ listen: (next) => { next(report); return () => { closed += 1; }; }, onValue: (value) => shown.push(value) });
  assert.deepEqual(shown, [report]);
  assert.equal(closed, 1, 'closed as soon as it answered');
  leave();
  assert.equal(closed, 1, 'and only once');
  const database = reportDocument();
  const errors = [];
  watchReportUntilWritten({ listen: database.listen, onValue() {}, onError: (error) => errors.push(error.message) });
  database.fail(new Error('permission-denied'));
  assert.deepEqual(errors, ['permission-denied']);
});

test('the console follows a finished room\'s report from its own effect, and no single read is left', () => {
  const teacher = executableSource(readFileSync('src/components/liveChallenge/LiveChallengeTeacher.jsx', 'utf8'));
  const effect = region(teacher, 'const [report, setReport] = useState(null);', '}, [room?.status, room?.roomId, room?.id]);', 'the report effect');
  assert.match(effect, /setReport\(null\);\s*if \(room\?\.status !== 'finished' \|\| !finishedRoomId\) return undefined;\s*return watchChallengeReport\(\s*finishedRoomId,\s*setReport,/, 'followed from the moment the room finishes, closed by the effect when the room is left');
  assert.doesNotMatch(teacher, /readChallengeReport/);
  const service = executableSource(readFileSync('src/platform/liveChallenge/liveChallengeService.js', 'utf8'));
  const watch = region(service, 'export const watchChallengeReport = (roomId, onValue, onError = console.warn, askServer = getLiveChallengeHostRoster) => {', '\n};', 'the service watch');
  assert.match(watch, /import\('\.\/challengeReportWatch\.js'\)/, 'loaded with the first watch, off the student first load');
  assert.match(watch, /if \(!cancelled\) stop = watchGameReport\(id, onValue, onError, askServer\);/);
  assert.doesNotMatch(service, /'liveChallengeReports'/, 'no browser reads the stored report itself');
  assert.match(watch, /return \(\) => \{\s*cancelled = true;\s*stop\?\.\(\);\s*\};/, 'closed whether the room is left before or after the module loads');
  assert.doesNotMatch(service, /readChallengeReport/);
});

test('the server is asked until the report is written, less and less often, and not after the room is left', async () => {
  // A clock the test turns: each wait is kept, and run when the test says so.
  const clock = () => {
    const waits = [];
    return {
      waits, wait: (run, ms) => { const entry = { run, ms }; waits.push(entry); return entry; },
      cancel: (entry) => { entry.cancelled = true; },
      turn: async () => { const entry = waits.at(-1); if (!entry.cancelled) await entry.run(); },
    };
  };
  const report = buildChallengeReport(base);
  const answers = [null, new Error('offline'), new Error('offline'), report];
  let time = clock();
  const shown = [];
  const errors = [];
  let asked = 0;
  const ask = async () => { const answer = answers[asked]; asked += 1; if (answer instanceof Error) throw answer; return answer; };
  askUntilWritten({ ask, next: (value) => shown.push(value), fail: (error) => errors.push(error.message), ...time });
  await Promise.resolve(); await Promise.resolve();
  await time.turn(); await time.turn(); await time.turn();
  assert.deepEqual(shown, [null, report]);
  assert.deepEqual(errors, ['offline'], 'a dropped connection is said once, and asked again');
  assert.deepEqual([asked, time.waits.length], [4, 3], 'and nothing is asked once it is written');

  time = clock();
  let left = 0;
  const leave = askUntilWritten({ ask: async () => { left += 1; return null; }, next() {}, ...time });
  await Promise.resolve(); await Promise.resolve();
  leave();
  await time.turn();
  assert.equal(left, 1, 'leaving the room stops it');

  time = clock();
  const refused = [];
  askUntilWritten({ ask: async () => { throw Object.assign(new Error('no'), { code: 'functions/permission-denied' }); }, next() {}, fail: (error) => refused.push(error.message), ...time });
  await Promise.resolve(); await Promise.resolve();
  assert.deepEqual([refused, time.waits.length], [['no'], 0], 'a refusal is final');

  time = clock();
  let count = 0;
  askUntilWritten({ ask: async () => { count += 1; return null; }, next() {}, ...time });
  await Promise.resolve(); await Promise.resolve();
  for (let turn = 0; turn < 100; turn += 1) { const before = time.waits.length; await time.turn(); if (time.waits.length === before) break; }
  assert.ok(count > 10 && count < 50, `it ends by itself (asked ${count} times)`);
  assert.ok(time.waits.reduce((sum, entry) => sum + entry.ms, 0) <= 15 * 60 * 1000);
});

test('a room\'s report is asked of the server by its room, and shown once', async () => {
  const report = buildChallengeReport(base);
  const asked = [];
  const shown = [];
  const stop = watchGameReport('room-1', (value) => shown.push(value), assert.fail, async (payload) => { asked.push(payload); return { roomId: 'room-1', report }; });
  await new Promise((resolve) => { setImmediate(resolve); });
  stop();
  assert.deepEqual(asked, [{ roomId: 'room-1', report: true }]);
  assert.deepEqual(shown, [report]);
});
