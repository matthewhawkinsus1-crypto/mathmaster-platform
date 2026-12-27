import assert from 'node:assert/strict';
import { test } from 'node:test';

/*
 * GUESSING DOES NOT PAY (LC-4, LIVE_CHALLENGE_FAIR_GUESSING). The switch is on
 * for this file; what it does while off is held by the off tests at the end,
 * the build comparison in the patch's note, and every older test of these games.
 *
 * Each simulated student plays on the student's real device session
 * (rushSession.js, lineGraphSession.js) and is marked by the server's own
 * attempt code, so a disagreement between the two fails here as well.
 */
globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ = true;

const shared = (name) => import(`../../functions/shared/${name}.mjs`);
const device = (name) => import(`../../src/platform/liveChallenge/${name}.js`);
const [modes, scoring, results, switches, fair, rush, rules, graphs, graphConfig, ineq, sysRules, sysGen, lineAttempts, lineGen, lineConfig, lineRules, lineMath, sets, seeded, responses] = await Promise.all([
  'liveChallengeModes', 'liveChallengeScoring', 'liveChallengeResults', 'liveChallengeSwitches', 'liveChallengeFairGuessing', 'graphFeatureRush', 'graphFeatureRushRules',
  'graphFeatureGenerator', 'graphFeatureRushConfig', 'inequalityRush', 'systemsRush', 'systemsGenerator', 'lineGraphAttempts', 'lineGraphGenerator', 'lineGraphConfig',
  'lineGraphRules', 'lineGraphMath', 'numberLineSets', 'seededRandom', 'liveChallengeResponses',
].map(shared));
const [rushSession, lineSession] = await Promise.all([device('rushSession'), device('lineGraphSession')]);

const { RUSH_ATTEMPT_KIND: KIND, RUSH_VERDICT, rushPressAnswer } = rules;
const GAMES = {
  graphFeatureRush: { generate: graphs.generateRushQuestion, publicQuestion: graphs.publicRushQuestion },
  inequalityRush: { generate: ineq.generateInequalityQuestion, publicQuestion: ineq.publicInequalityQuestion },
  systemsRush: { generate: sysGen.generateSystemsQuestion, publicQuestion: sysGen.publicSystemsQuestion },
};
const roomConfig = (modeId, settings, { fairRoom = true } = {}) => {
  const mode = modes.getChallengeMode(modeId);
  const key = modeId.startsWith('lineGraph') ? 'lineGraph' : modeId;
  const normalized = modes.normalizeModeConfig(mode, { [key]: settings });
  return (fairRoom ? fair.withGuessRule(normalized) : normalized)[key];
};
const sourceOf = (modeId) => fair.fairRushSource(GAMES[modeId]);

/* -------------------------------- a rush round ------------------------------ */

const rushPlayer = ({ modeId, config, seed, who, strategyId = 'grandPrix', poolSize = 150 }) => {
  const source = sourceOf(modeId);
  const issued = new Map();
  const issue = (index) => {
    if (!issued.has(index)) issued.set(index, source.generate({ seed, studentKey: who, roundIndex: 0, questionIndex: index, config }));
    return issued.get(index);
  };
  let player = { studentId: who, playerKey: `k-${who}`, alias: who, joined: true, submissionReceipts: {}, attemptSequence: 0 };
  let session = rushSession.createRushSession({ poolSize });
  let sent = 0;
  const strategy = scoring.getScoringStrategy(strategyId);
  const upcoming = () => {
    for (let ahead = 0; ahead < 2; ahead += 1) {
      const index = rushSession.effectiveCursor(session) + ahead;
      if (index < poolSize) session = rushSession.withQuestions(session, [source.publicQuestion(issue(index))]);
    }
  };
  const act = (step, nowMs, roundMs) => {
    const id = `${who}-${sent += 1}`;
    const at = { nowMs, elapsedMs: nowMs, attemptId: id };
    let out;
    if (step.kind === 'tap') {
      const { view } = rushSession.currentQuestion(session);
      out = rushSession.recordTap(session, { ...at, x: step.x, y: step.y, pointer: 'mouse', tolerance: { x: 0.035 * (view.xMax - view.xMin), y: 0.035 * (view.yMax - view.yMin) } });
    } else if (step.kind === 'check') out = rushSession.recordCheck({ ...session, drawing: step.drawing }, at);
    else if (step.kind === 'skip') out = rushSession.recordSkip(session, at);
    else if (step.kind === KIND.OFF_SCREEN) out = rushSession.recordOffScreen(session, at);
    else if (step.kind === KIND.INFINITELY_MANY) out = rushSession.recordInfinitelyMany(session, at);
    else if (step.kind === KIND.CANNOT_DETERMINE) out = rushSession.recordCannotDetermine(session, at);
    else out = rushSession.recordDoesNotExist(session, at);
    session = out.session;
    if (!out.attempt) return null;
    const applied = rush.applyRushAttempts({
      player, roundIndex: 0, roundVersion: 1, attempts: [out.attempt], questionFor: issue, arrivedAtMs: nowMs, arrivalElapsedMs: nowMs, roundDurationMs: roundMs, strategy, poolSize,
    });
    player = { ...player, submissionReceipts: applied.receipts, attemptSequence: applied.attemptSequence, score: applied.totals.score };
    const before = session;
    const acknowledged = rushSession.acknowledge(session, { sent: [out.attempt], reply: applied });
    assert.equal(acknowledged.resynced, false, `device and server agree after ${step.kind} on ${JSON.stringify(rushSession.currentQuestion(before))}`);
    assert.deepEqual(before.counts, acknowledged.session.counts, 'and count the same');
    session = acknowledged.session;
    return applied.verdicts[0];
  };
  return {
    act,
    upcoming,
    issue,
    settle: (nowMs) => { session = rushSession.settle(session, nowMs); },
    get session() { return session; },
    get player() { return player; },
  };
};

const pickOf = (rng, list) => list[Math.floor(rng() * list.length)];
const randomTap = (rng, view) => ({ kind: 'tap', x: view.xMin + rng() * (view.xMax - view.xMin), y: view.yMin + rng() * (view.yMax - view.yMin) });
const wrongTap = (question) => {
  const { view, targets } = question;
  const corners = [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92], [0.3, 0.9], [0.7, 0.1]].map(([u, v]) => ({ kind: 'tap', x: view.xMin + u * (view.xMax - view.xMin), y: view.yMin + v * (view.yMax - view.yMin) }));
  const near = (point) => targets.some((target) => (target.geometry === 'line'
    ? (target.orientation === 'vertical' ? Math.abs(target.x - point.x) < 0.1 * (view.xMax - view.xMin) : Math.abs(target.y - point.y) < 0.1 * (view.yMax - view.yMin))
    : Math.hypot((target.x - point.x) / (view.xMax - view.xMin), (target.y - point.y) / (view.yMax - view.yMin)) < 0.1));
  return corners.find((point) => !near(point)) || corners[0];
};
const ray = (value, closed, right) => ({ points: [{ value, closed }], left: !right, right });

// A careful student: reads, takes the item's careful time, and slips one time in ten.
const careful = ({ rng, question, found, tries }) => {
  const slip = rng() < 0.1;
  const setTarget = (question.targets || []).find((target) => target.geometry === 'set');
  const whole = fair.carefulRushSeconds(question, question.guessRule ? question.weight / 2 : question.weight) * 1000 * (0.85 + 0.3 * rng());
  if (setTarget || rules.isNumberLineQuestion(question)) {
    const takes = tries === 0 ? whole : whole / 2;
    if (!setTarget) return slip ? { takes, kind: 'check', drawing: ray(3, true, true) } : { takes, kind: rushPressAnswer(question) };
    return { takes, kind: 'check', drawing: slip ? ray(-9, false, false) : sets.drawingForSet(sets.setFromPlain(setTarget.set)) };
  }
  if (!question.targets.length) return slip ? { takes: whole, ...wrongTap(question) } : { takes: tries === 0 ? whole : whole / 2, kind: rushPressAnswer(question) };
  const takes = whole / question.targets.length;
  if (slip) return { takes, ...wrongTap(question) };
  const target = question.targets.find((entry) => !found.includes(String(entry.id)));
  return { takes, kind: 'tap', x: target.x ?? 0, y: target.y ?? 0 };
};

// Students who never read: every one of them as fast as a hand allows.
const press = (kind) => ({ tries }) => (tries === 0 ? { takes: 900, kind } : { takes: 500, kind: 'skip' });
const tapThenPress = (kind) => ({ rng, question, tries }) => (tries === 0 && !rules.isNumberLineQuestion(question) ? { takes: 700, ...randomTap(rng, question.view) } : { takes: 700, kind });
const anyPress = (kinds) => ({ rng, tries }) => (tries === 0 ? { takes: 900, kind: pickOf(rng, kinds) } : { takes: 500, kind: 'skip' });
const spray = ({ rng, question, tries }) => (tries > 8 ? { takes: 300, kind: 'skip' } : { takes: 500, ...randomTap(rng, question.view) });
const axisSpray = ({ rng, question }) => ({ takes: 500, ...randomTap(rng, question.view), ...(question.feature === 'yIntercept' ? { x: 0 } : { y: 0 }) });
const anyRay = ({ rng }) => ({ takes: 1_800, kind: 'check', drawing: ray(Math.floor(rng() * 13) - 6, rng() < 0.5, rng() < 0.5) });
const pressIn = (modeId, config) => {
  if (modeId === 'systemsRush') return [...sysRules.systemAnswerButtons(config).map((button) => button.press), ...(config.questions.some((id) => id !== 'solution') ? [KIND.DOES_NOT_EXIST] : [])];
  return modeId === 'graphFeatureRush' && config.offScreen ? [KIND.DOES_NOT_EXIST, KIND.OFF_SCREEN] : [KIND.DOES_NOT_EXIST];
};
const rushGuessers = (modeId, config) => {
  const presses = [...new Set(pressIn(modeId, config))];
  return {
    ...Object.fromEntries(presses.flatMap((kind) => [[`always ${kind}`, press(kind)], [`tap, then ${kind}`, tapThenPress(kind)]])),
    ...(presses.length > 1 ? { 'any button': anyPress(presses) } : {}),
    ...(modeId === 'inequalityRush' ? { 'any arrow': anyRay } : { spray, 'spray along the axis': axisSpray }),
  };
};

const playRush = ({ modeId, config, roundMs, seed, who, student, strategyId }) => {
  const rng = seeded.createRng(`${seed}|${who}`);
  const next = () => rng.next();
  const game = rushPlayer({ modeId, config, seed, who, strategyId });
  let now = 0;
  while (now < roundMs) {
    game.settle(now);
    game.upcoming();
    const { session } = game;
    const question = game.issue(session.cursor);
    if (!question) break;
    const step = student({ rng: next, question, found: session.found, tries: session.missesOnGraph });
    now = Math.max(now, session.lockedUntil) + step.takes;
    if (now >= roundMs) break;
    // A drawing on a graph question is nothing to check: the student taps instead.
    const doable = step.kind === 'check' && !rules.isNumberLineQuestion(question) ? { ...step, ...randomTap(next, question.view) } : step;
    const verdict = game.act(doable, now, roundMs);
    assert.ok(!verdict || [RUSH_VERDICT.HIT, RUSH_VERDICT.MISS, RUSH_VERDICT.SKIPPED].includes(verdict.verdict), `${who}: ${JSON.stringify(verdict)}`);
    if (game.session.transition) now = game.session.transition.until;
  }
  return game.player;
};

/* -------------------------------- a line round ------------------------------ */

const lineGuess = ({ rng, question }) => {
  const { view } = question;
  const at = (low, high) => low + Math.floor(rng() * (high - low + 1));
  if (question.answerStyle === 'choice') return { takes: 1_200, choiceId: pickOf(rng, question.choices).id };
  if (question.answerStyle === 'build') return { takes: 2_500, fields: Object.fromEntries((question.build.fields || []).map((field) => [field.id ?? field, String(at(-4, 4) || 1)])) };
  return { takes: 1_500, points: [{ x: at(view.xMin, -1), y: at(view.yMin, view.yMax) }, { x: at(1, view.xMax), y: at(view.yMin, view.yMax) }] };
};
// Always through the origin with slope 1 or −1: the likeliest line of all.
const lineDiagonal = ({ rng, question }) => (question.answerStyle === 'graph'
  ? { takes: 1_200, points: [{ x: 0, y: 0 }, { x: 1, y: rng() < 0.5 ? 1 : -1 }] }
  : lineGuess({ rng, question }));
const LINE_SECONDS = { graph: { easy: 10, standard: 14, challenge: 20 }, name: { easy: 9, standard: 13, challenge: 18 } };
const carefulLine = ({ rng, question, tries }) => {
  const seconds = LINE_SECONDS[question.itemType][question.tier] * (question.answerStyle === 'build' ? 1.4 : 1);
  const takes = seconds * 1000 * (0.85 + 0.3 * rng()) * (tries ? 0.5 : 1);
  if (rng() < 0.1) return { ...lineGuess({ rng, question }), takes };
  if (question.answerStyle === 'choice') return { takes, choiceId: question.answerChoice };
  if (question.answerStyle === 'graph') return { takes, points: question.reveal.points };
  return { takes, right: true };
};

const playLines = ({ modeId, config, roundMs, seed, who, student, strategyId }) => {
  const rng = seeded.createRng(`${seed}|${who}`);
  const next = () => rng.next();
  const strategy = scoring.getScoringStrategy(strategyId);
  const poolSize = lineConfig.lineRoundQuestionCount(config.format, config);
  let player = { studentId: who, playerKey: `k-${who}`, alias: who, joined: true, submissionReceipts: {}, attemptSequence: 0 };
  // A Classic round is one line; a game of six rounds is six lines.
  const rounds = config.format === 'classic' ? 6 : 1;
  for (let roundIndex = 0; roundIndex < rounds; roundIndex += 1) {
    let session = lineSession.createLineSession({ roundIndex, poolSize, rules: config });
    let now = 0;
    for (let count = 0; now < roundMs && count < 400; count += 1) {
      session = lineSession.settle(session, now);
      if (session.cursor >= poolSize) break;
      const question = lineGen.generateLineQuestion({ seed, studentKey: who, roundIndex, questionIndex: session.cursor, config });
      session = lineSession.withQuestions(session, [lineGen.publicLineQuestion(question)]);
      const step = student({ rng: next, question, tries: session.missesOnItem });
      now = Math.max(now, session.lockedUntil) + step.takes;
      if (now >= roundMs) break;
      const at = { nowMs: now, elapsedMs: now, attemptId: `${who}-${roundIndex}-${count}` };
      let out;
      if (step.right) out = rightEquation({ session, question, at });
      else if (step.choiceId) out = lineSession.recordChoice(session, { ...at, choiceId: step.choiceId });
      else if (step.fields) out = lineSession.recordEquation(session, { ...at, fields: step.fields });
      else out = lineSession.recordLine(session, { ...at, points: step.points });
      session = out.session;
      if (out.attempt) {
        const applied = lineAttempts.applyLineGraphAttempts({
          player, roundIndex, roundVersion: 1, attempts: [out.attempt], questionFor: () => question, config, arrivedAtMs: now, arrivalElapsedMs: now, roundDurationMs: roundMs, strategy, poolSize,
        });
        player = { ...player, submissionReceipts: applied.receipts, attemptSequence: applied.attemptSequence, score: applied.totals.score };
        const acknowledged = lineSession.acknowledge(session, { sent: [out.attempt], reply: applied });
        assert.equal(acknowledged.resynced, false, 'device and server agree');
        session = acknowledged.session;
      }
      if (session.transition) now = session.transition.until;
    }
  }
  return player;
};
// The right boxes of a built equation, from the line itself.
const text = (value) => (value.d === 1 ? String(value.n) : `${value.n}/${value.d}`);
const rightFields = (question) => {
  const { line, form, marked } = question;
  if (form === 'standard') return { A: String(line.a), B: String(line.b), C: String(line.c) };
  const m = text(lineMath.slopeOf(line));
  if (form === 'slopeIntercept') return { m, b: text(lineMath.yInterceptOf(line)) };
  const at = marked || question.reveal.points[0];
  return { m, x1: String(at.x), y1: String(at.y) };
};
const rightEquation = ({ session, question, at }) => {
  const wanted = Object.fromEntries(Object.entries(rightFields(question)).map(([id, value]) => [id.toLowerCase(), value]));
  const fields = Object.fromEntries(question.build.fields.map((field) => {
    const id = String(field.id ?? field);
    return [id, wanted[id.toLowerCase()]];
  }));
  const out = lineSession.recordEquation(session, { ...at, fields });
  assert.equal(out.verdict, 'correct', `the right equation is right: ${JSON.stringify({ fields, spec: question.spec, line: question.line })}`);
  return out;
};

/* ------------------------------ the comparison ------------------------------ */

const STRATEGIES = ['grandPrix', 'correctCount'];
const workOf = (modeId, asPlayed, strategyId) => {
  const player = { playerKey: 'k', alias: 'a', joined: true, ...asPlayed };
  if (strategyId === 'correctCount') return Number(player.score) || 0;
  const rounds = new Set(Object.values(player.submissionReceipts).map((receipt) => receipt.roundIndex));
  return [...rounds].reduce((sum, roundIndex) => sum + results.buildRoundResult({ roomId: 'r', roundIndex, modeId, scoringStrategyId: strategyId, players: [player] }).standings[0].metrics.workScore, 0);
};
const GAMES_EACH = 24;
const sharesFor = ({ modeId, settings, seconds, label, fairRoom = true }) => {
  const config = roomConfig(modeId, settings, { fairRoom });
  const lines = modeId.startsWith('lineGraph');
  const play = lines ? playLines : playRush;
  const guessers = lines ? { 'any line': lineGuess, 'the diagonal': lineDiagonal } : rushGuessers(modeId, config);
  const total = (who, student, strategyId) => Array.from({ length: GAMES_EACH }, (_, game) => workOf(modeId, play({ modeId, config, roundMs: seconds * 1000, seed: `${label}|${game}`, who, student, strategyId }), strategyId)).reduce((a, b) => a + b, 0);
  return STRATEGIES.flatMap((strategyId) => {
    const best = total('careful', lines ? carefulLine : careful, strategyId);
    assert.ok(best > 0, `${label}: the careful student scores`);
    return Object.entries(guessers).map(([name, student]) => ({ game: modeId, label, guesser: name, strategyId, share: total(name.replace(/[^a-z]/gi, '-'), student, strategyId) / best }));
  });
};

const DIFFICULTIES = ['easy', 'standard', 'challenge'];
const setups = () => [
  ...graphConfig.GRAPH_FEATURE_RUSH_PRESETS.map((preset) => ({ modeId: 'graphFeatureRush', settings: { ...preset, presetId: preset.id }, seconds: preset.roundSeconds, label: preset.id })),
  ...DIFFICULTIES.map((difficulty) => ({ modeId: 'graphFeatureRush', settings: { ...graphConfig.GRAPH_FEATURE_RUSH_PRESETS[1], presetId: 'custom', difficulty }, seconds: 60, label: `graphs, ${difficulty}` })),
  ...ineq.INEQUALITY_RUSH_PRESETS.map((preset) => ({ modeId: 'inequalityRush', settings: { ...preset, presetId: preset.id }, seconds: preset.roundSeconds, label: preset.id })),
  ...ineq.INEQUALITY_ITEM_IDS.map((id) => ({ modeId: 'inequalityRush', settings: { presetId: 'custom', itemTypes: [id], difficulty: 'challenge' }, seconds: 90, label: `only ${id}` })),
  ...sysRules.SYSTEMS_RUSH_PRESETS.map((preset) => ({ modeId: 'systemsRush', settings: { ...preset, presetId: preset.id }, seconds: preset.roundSeconds, label: preset.label })),
  ...DIFFICULTIES.flatMap((difficulty) => [
    { modeId: 'systemsRush', settings: { presetId: 'custom', questions: ['solution'], kinds: ['slanted', 'cannotDetermine', 'parallel', 'sameLine'], difficulty }, seconds: 60, label: `three buttons, ${difficulty}` },
    { modeId: 'systemsRush', settings: { presetId: 'custom', questions: ['yIntercept', 'xIntercept'], kinds: ['levelUpright'], difficulty }, seconds: 60, label: `level and upright, ${difficulty}` },
    ...['Rush', 'Sprint', 'Classic'].map((format) => ({ modeId: `lineGraph${format}`, settings: { presetId: 'custom', itemTypes: ['name'], forms: ['slopeIntercept', 'standard', 'pointSlope'], specialLines: true, nameStyle: 'choice', triesPerItem: 0, difficulty }, seconds: format === 'Sprint' ? 180 : 60, label: `${format}: only name it, ${difficulty}` })),
  ]),
  ...lineConfig.LINE_GRAPH_PRESETS.flatMap((preset) => ['Rush', 'Sprint', 'Classic'].map((format) => ({ modeId: `lineGraph${format}`, settings: { ...preset, presetId: preset.id }, seconds: format === 'Sprint' ? 180 : 60, label: `${format}: ${preset.id}` }))),
];

test('no simulated guesser earns half of what a careful student earns, in any rush or line game, on either scoring', () => {
  const rows = setups().flatMap(sharesFor);
  assert.ok(rows.length > 200, `${rows.length} comparisons`);
  if (process.env.GUESS_TABLE) rows.sort((a, b) => b.share - a.share).slice(0, Number(process.env.GUESS_TABLE)).forEach((row) => console.log(`${Math.round(row.share * 100)}% ${row.game} · ${row.label} · ${row.guesser} · ${row.strategyId}`));
  const over = rows.filter((row) => !(row.share < 0.5));
  assert.deepEqual(over, []);
});

test('the same students, in rooms with the old rules: the guesser beats half in Levels 5 and 6 and "name it", so this measure can fail', () => {
  const old = setups().filter(({ label }) => /^Level [56]/.test(label) || label === 'Rush: only name it, easy').map((setup) => ({ ...setup, fairRoom: false }));
  assert.equal(old.length, 3);
  old.forEach((setup) => {
    const best = Math.max(...sharesFor(setup).filter((row) => row.strategyId === 'correctCount').map((row) => row.share));
    assert.ok(best > 0.5, `${setup.label}: ${best}`);
  });
});

/* ---------------------------- Standard questions ---------------------------- */

// The choices a Standard question is answered from, one list for each box, or
// null for a box a guesser would have to fill in.
const choiceBoxes = (question) => {
  const fields = question.fields || question.answerFields || question.parts || [];
  const optionsOf = (field) => field?.options || field?.choices || null;
  const own = question.options || question.choices;
  if (Array.isArray(own) && own.length > 1) return [own.length];
  return (Array.isArray(fields) ? fields : []).map((field) => (Array.isArray(optionsOf(field)) && optionsOf(field).length > 1 ? optionsOf(field).length : null));
};

test('Standard Challenge: a student who presses any choice at once earns under half of a careful student, over each playable bank, on every scoring', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const live = await shared('liveChallenge');
  const folder = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
  let choosing = 0;
  for (const file of readdirSync(folder).filter((name) => name.endsWith('_seed.json'))) {
    const playable = JSON.parse(readFileSync(new URL(file, folder), 'utf8')).documents
      .filter((question) => question.active !== false && live.liveChallengeEligible(question) && question.pathToolId !== 'stepAlgebra');
    for (const strategyId of ['accuracyFirst', 'grandPrix', 'correctCount']) {
      const strategy = scoring.getScoringStrategy(strategyId);
      const score = (gradeScore, elapsedMs) => strategy.scoreResponse({ gradeScore, isCorrect: gradeScore === 1, elapsedMs, totalMs: 60_000 }).pointsAwarded;
      const quick = score(1, 1_000);
      const slow = score(1, 30_000);
      assert.ok(quick >= slow && slow > 0, `${strategyId}: ${quick}, ${slow}`);
      const guess = playable.reduce((sum, question) => {
        const boxes = choiceBoxes(question);
        if (!boxes.some(Boolean)) return sum;
        if (strategyId === 'accuracyFirst') choosing += 1;
        // A partly right answer earns its share of the 1,000, which only Accuracy First and Grand Prix pay.
        const share = boxes.reduce((total, count) => total + (count ? 1 / count : 0), 0) / boxes.length;
        const whole = boxes.every(Boolean) ? boxes.reduce((chance, count) => chance / count, 1) : 0;
        return sum + quick * (strategyId === 'correctCount' ? whole : share);
      }, 0);
      if (process.env.GUESS_TABLE) console.log(file, strategyId, Math.round((100 * guess) / (0.9 * slow * playable.length)));
      assert.ok(guess < 0.5 * 0.9 * slow * playable.length, `${file}, ${strategyId}: a guesser's ${guess / playable.length} against ${0.9 * slow}`);
    }
  }
  assert.ok(choosing > 100, `the banks' choices are seen: ${choosing}`);
});

/* --------------------------------- the rules -------------------------------- */

const systemsConfig = (settings = {}) => roomConfig('systemsRush', { presetId: 'custom', questions: ['solution'], kinds: ['slanted', 'cannotDetermine'], difficulty: 'standard', ...settings });
const LEVEL_5 = sysRules.SYSTEMS_RUSH_PRESETS.find((preset) => preset.label.startsWith('Level 5'));

// The first item of a student's round that fits, played alone.
const at = ({ modeId, config, wanted }) => {
  for (let student = 0; student < 60; student += 1) {
    const game = rushPlayer({ modeId, config, seed: 'rules', who: `s${student}` });
    game.upcoming();
    if (wanted(game.issue(0))) return game;
  }
  throw new Error('no such item');
};
const receiptsOf = (game) => Object.values(game.player.submissionReceipts);
const targetTap = (question, index = 0) => ({ kind: 'tap', x: question.targets[index].x ?? 0, y: question.targets[index].y ?? 0 });

test('placing: the first try is worth the item\'s full points, the second half, and two wrong end it with the answer shown', () => {
  const config = systemsConfig({ kinds: ['slanted'] });
  const fresh = () => at({ modeId: 'systemsRush', config, wanted: (question) => question.targets.length === 1 });

  const first = fresh();
  first.act(targetTap(first.issue(0)), 5_000, 60_000);
  assert.equal(receiptsOf(first)[0].pointsAwarded, 2);
  assert.equal(first.session.feedback.points, 2);

  const second = fresh();
  const miss = second.act(wrongTap(second.issue(0)), 5_000, 60_000);
  assert.equal(miss.verdict, RUSH_VERDICT.MISS);
  assert.equal(second.session.transition, null, 'the item is still there');
  second.act(targetTap(second.issue(0)), 9_000, 60_000);
  assert.deepEqual(receiptsOf(second).map((receipt) => receipt.pointsAwarded), [0, 1]);
  assert.equal(second.session.feedback.points, 1);
  assert.equal(workOf('systemsRush', second.player, 'grandPrix'), 1, 'half of 2, and nothing taken off for the miss');

  const third = fresh();
  third.act(wrongTap(third.issue(0)), 5_000, 60_000);
  const last = third.act(wrongTap(third.issue(0)), 9_000, 60_000);
  assert.equal(last.autoSkipped, true);
  assert.equal(receiptsOf(third).length, 2, 'the miss that ends the item is one record');
  assert.equal(third.session.transition.kind, rushSession.RUSH_FEEDBACK.AUTO_SKIPPED);
  assert.equal(third.session.transition.until, 9_000 + rules.RUSH_REVEAL_PAUSE_MS);
  assert.match(rushSession.feedbackMessage(third.session.feedback, third.issue(0)), /The solution is \(/);
  assert.equal(workOf('systemsRush', third.player, 'grandPrix'), 0);
});

test('an item with several answers: each found before a miss is worth its full share, each after it half', () => {
  const config = roomConfig('graphFeatureRush', { ...graphConfig.GRAPH_FEATURE_RUSH_PRESETS[1], presetId: 'custom', features: ['xIntercept'], families: ['quadratic'] });
  const game = at({ modeId: 'graphFeatureRush', config, wanted: (question) => question.targets.length === 2 && !question.offScreen });
  const question = game.issue(0);
  assert.equal(question.weight, 4);
  game.act(targetTap(question, 0), 4_000, 60_000);
  game.act(wrongTap(question), 6_000, 60_000);
  game.act(targetTap(question, 1), 9_000, 60_000);
  assert.deepEqual(receiptsOf(game).map((receipt) => receipt.pointsAwarded), [2, 0, 1]);
  assert.equal(workOf('graphFeatureRush', game.player, 'grandPrix'), 3);
});

test('one press: one try; a wrong one shows the answer for the item\'s careful time, and the server refuses a faster hand', () => {
  const config = systemsConfig();
  const game = at({ modeId: 'systemsRush', config, wanted: (question) => question.targets.length === 1 });
  const question = game.issue(0);
  assert.equal(question.waitMs, Math.min(10_000, Math.round(fair.carefulRushSeconds(question, question.weight / 2) * 1000)));
  assert.ok(question.waitMs > 3_000 && question.waitMs <= fair.MAX_WAIT_MS);
  const verdict = game.act({ kind: KIND.CANNOT_DETERMINE }, 1_500, 60_000);
  assert.equal(verdict.autoSkipped, true);
  assert.equal(game.session.transition.until, 1_500 + question.waitMs);
  assert.equal(receiptsOf(game)[0].waitMs, question.waitMs);
  // A changed page that sends its next answer during the wait is refused.
  const early = (elapsedMs) => rush.applyRushAttempts({
    player: game.player, roundIndex: 0, roundVersion: 1, questionFor: game.issue, arrivedAtMs: elapsedMs, arrivalElapsedMs: elapsedMs, roundDurationMs: 60_000,
    strategy: scoring.getScoringStrategy('grandPrix'), poolSize: 150,
    attempts: [{ attemptId: 'early', questionIndex: 1, kind: KIND.CANNOT_DETERMINE, clientElapsedMs: elapsedMs }],
  }).verdicts[0].verdict;
  const soonest = rush.rushNextAttemptRequiredMs({ receipts: game.player.submissionReceipts, roundIndex: 0, questionIndex: 1 });
  assert.equal(soonest, 2 * rules.RUSH_PACING.firstLookMs + question.waitMs, 'the wait is part of the server\'s own pace');
  assert.equal(early(soonest - rules.RUSH_PACING.slackMs - 1), RUSH_VERDICT.TOO_FAST);
  assert.notEqual(early(soonest), RUSH_VERDICT.TOO_FAST);
});

test('the wait never passes ten seconds, and every item that is sent to a device carries its tries and its wait but no answer more than before', () => {
  setups().filter(({ modeId }) => GAMES[modeId]).forEach(({ modeId, settings }) => {
    const config = roomConfig(modeId, settings);
    const source = sourceOf(modeId);
    for (let index = 0; index < 18; index += 1) {
      const input = { seed: 'wait', studentKey: 's', roundIndex: 0, questionIndex: index, config };
      const question = source.generate(input);
      assert.equal(question.tries, 2);
      assert.ok(question.waitMs >= 3_000 && question.waitMs <= 10_000, `${question.waitMs}`);
      assert.ok(question.weight <= responses.MAX_QUESTION_WEIGHT, 'the marks code holds the weight');
      const sent = source.publicQuestion(question);
      const plain = GAMES[modeId].publicQuestion(question);
      assert.deepEqual(Object.keys(sent).filter((key) => !(key in plain)).sort(), ['guessRule', 'tries', 'waitMs'].filter((key) => !(key in plain)));
    }
  });
});

test('the miss that ends an item is one record, whatever its tries: a drawing never ends twice', () => {
  const config = roomConfig('inequalityRush', { presetId: 'custom', itemTypes: ['simple'], difficulty: 'easy' });
  const question = { ...sourceOf('inequalityRush').generate({ seed: 'once', studentKey: 's', roundIndex: 0, questionIndex: 0, config }), tries: rules.rushAutoSkipMisses({ kind: 'inequality', targets: [{ geometry: 'set' }] }) };
  let player = { submissionReceipts: {}, attemptSequence: 0 };
  for (let turn = 1; turn <= question.tries; turn += 1) {
    const reply = rush.applyRushAttempts({
      player, roundIndex: 0, roundVersion: 1, questionFor: () => question, arrivedAtMs: turn * 9_000, arrivalElapsedMs: turn * 9_000, roundDurationMs: 90_000,
      strategy: scoring.getScoringStrategy('grandPrix'), poolSize: 150,
      attempts: [{ attemptId: `t${turn}`, questionIndex: 0, kind: 'check', drawing: ray(-9 + turn, false, false), clientElapsedMs: turn * 9_000 }],
    });
    assert.equal(reply.verdicts[0].verdict, RUSH_VERDICT.MISS);
    player = { submissionReceipts: reply.receipts, attemptSequence: reply.attemptSequence };
  }
  const receipts = Object.values(player.submissionReceipts);
  assert.equal(receipts.length, question.tries);
  assert.equal(receipts.filter((receipt) => receipt.forfeit).length, 1);
});

test('nothing is ever taken off: a miss leaves the round\'s points where they were, on every scoring', () => {
  ['grandPrix', 'correctCount'].forEach((strategyId) => {
    const config = systemsConfig({ kinds: ['slanted'] });
    const game = rushPlayer({ modeId: 'systemsRush', config, seed: 'never', who: 'n', strategyId });
    let now = 0;
    let before = 0;
    for (let turn = 0; turn < 24; turn += 1) {
      now = Math.max(now, game.session.lockedUntil, game.session.transition?.until || 0) + 3_000;
      game.settle(now);
      game.upcoming();
      const question = game.issue(game.session.cursor);
      game.act(turn % 4 === 0 ? targetTap(question) : wrongTap(question), now, 600_000);
      const after = workOf('systemsRush', game.player, strategyId);
      assert.ok(after >= before, `turn ${turn}: ${before} to ${after}`);
      before = after;
    }
    assert.ok(before > 0);
    assert.ok(Object.values(game.player.submissionReceipts).filter((receipt) => !receipt.isCorrect).length > 10);
  });
});

test('Level 5 and the others: no answer button is right more than one time in four, in any two blocks of any student', () => {
  const lists = [...sysRules.SYSTEMS_RUSH_PRESETS, ...DIFFICULTIES.map((difficulty) => ({ id: 'custom', questions: ['solution'], kinds: ['slanted', 'cannotDetermine', 'parallel', 'sameLine'], difficulty }))]
    .filter((preset) => preset.questions.includes('solution'));
  assert.ok(lists.includes(LEVEL_5));
  lists.forEach((preset) => {
    const config = roomConfig('systemsRush', { ...preset, presetId: preset.id });
    const seen = {};
    for (let room = 0; room < 40; room += 1) {
      for (let start = 0; start < 36; start += 12) {
        const counts = {};
        for (let index = start; index < start + 12; index += 1) {
          const question = sourceOf('systemsRush').generate({ seed: `quarter-${room}`, studentKey: 's', roundIndex: 0, questionIndex: index, config });
          const press = question.targets.length || question.feature !== 'solution' ? null : rushPressAnswer(question);
          if (press) { counts[press] = (counts[press] || 0) + 1; seen[press] = (seen[press] || 0) + 1; }
        }
        Object.entries(counts).forEach(([press, count]) => assert.ok(count <= 3, `${preset.label || preset.difficulty}: ${press} is right ${count} times in 12`));
      }
    }
    // The buttons are still sometimes right, or they would teach "never press it".
    sysRules.systemAnswerButtons(config).filter((button) => (button.press === KIND.CANNOT_DETERMINE && config.kinds.includes('cannotDetermine')))
      .forEach((button) => assert.ok(seen[button.press] > 40, `${preset.label || preset.difficulty}: ${button.press} ${seen[button.press]}`));
  });
});

test('a room with the old rules still deals the old mix: Level 5 has its button right more than one time in four', () => {
  const config = roomConfig('systemsRush', { ...LEVEL_5, presetId: LEVEL_5.id }, { fairRoom: false });
  let right = 0;
  for (let room = 0; room < 40; room += 1) {
    for (let index = 0; index < 12; index += 1) {
      if (GAMES.systemsRush.generate({ seed: `quarter-${room}`, studentKey: 's', roundIndex: 0, questionIndex: index, config }).answerPress === KIND.CANNOT_DETERMINE) right += 1;
    }
  }
  assert.ok(right > 0.3 * 480, `${right} of 480`);
});

test('"name it" in a rush is built, never chosen; horizontal and vertical lines are only drawn there; Classic still chooses', () => {
  const settings = { presetId: 'custom', itemTypes: ['graph', 'name'], forms: ['slopeIntercept', 'standard'], specialLines: true, nameStyle: 'choice', difficulty: 'standard', triesPerItem: 0 };
  ['lineGraphRush', 'lineGraphSprint'].forEach((modeId) => {
    const config = roomConfig(modeId, settings);
    assert.equal(config.triesPerItem, 2);
    const items = Array.from({ length: 60 }, (_, index) => lineGen.generateLineQuestion({ seed: 'name', studentKey: 's', roundIndex: 0, questionIndex: index % 48, config }));
    assert.ok(items.every((item) => item.answerStyle !== 'choice'));
    assert.ok(items.some((item) => item.answerStyle === 'build'));
    const special = items.filter((item) => item.line.a === 0 || item.line.b === 0);
    assert.ok(special.length && special.every((item) => item.answerStyle === 'graph'));
  });
  const classic = roomConfig('lineGraphClassic', settings);
  assert.equal(classic.nameStyle, 'choice');
  assert.ok(Array.from({ length: 12 }, (_, roundIndex) => lineGen.generateLineQuestion({ seed: 'name', studentKey: 's', roundIndex, questionIndex: 0, config: classic })).some((item) => item.answerStyle === 'choice'));
  assert.equal(roomConfig('lineGraphRush', { ...settings, triesPerItem: 1 }).triesPerItem, 1, 'one try stays one');
  assert.equal(roomConfig('lineGraphRush', { ...settings, itemTypes: ['name'] }).specialLines, false, 'nothing to draw them on');
});

test('a line: two points, then one, then the line is shown', () => {
  const config = roomConfig('lineGraphRush', { ...lineConfig.LINE_GRAPH_PRESETS[0], presetId: 'custom', itemTypes: ['graph'] });
  const question = lineGen.generateLineQuestion({ seed: 'line', studentKey: 's', roundIndex: 0, questionIndex: 0, config });
  const wrong = (shift) => question.reveal.points.map((point, index) => ({ x: point.x, y: index ? shift : 5 }));
  const play = (tries) => {
    let session = lineSession.withQuestions(lineSession.createLineSession({ roundIndex: 0, poolSize: 48, rules: config }), [lineGen.publicLineQuestion(question)]);
    let player = { studentId: 's', submissionReceipts: {}, attemptSequence: 0 };
    tries.forEach((points, index) => {
      const now = (index + 1) * 6_000;
      const out = lineSession.recordLine(lineSession.settle(session, now), { nowMs: now, elapsedMs: now, attemptId: `a${index}`, points });
      const applied = lineAttempts.applyLineGraphAttempts({ player, roundIndex: 0, roundVersion: 1, attempts: [out.attempt], questionFor: () => question, config, arrivedAtMs: now, arrivalElapsedMs: now, roundDurationMs: 60_000, strategy: scoring.getScoringStrategy('grandPrix'), poolSize: 48 });
      player = { ...player, submissionReceipts: applied.receipts, attemptSequence: applied.attemptSequence };
      session = out.session;
    });
    return { player, session };
  };
  const right = question.reveal.points;
  assert.equal(workOf('lineGraphRush', play([right]).player, 'grandPrix'), 2);
  const second = play([wrong(3), right]).player;
  assert.equal(workOf('lineGraphRush', second, 'grandPrix'), 1);
  assert.deepEqual(Object.values(second.submissionReceipts).map((receipt) => receipt.pointsAwarded), [0, 1], 'and Correct Count adds up the records');
  const ended = play([wrong(3), wrong(-3)]);
  assert.equal(ended.session.transition.kind, lineSession.LINE_FEEDBACK.REVEALED);
  assert.equal(workOf('lineGraphRush', ended.player, 'grandPrix'), 0);
});

/* ------------------------- old rooms, and the switch off --------------------- */

const firstPreset = (modeId) => { const { settings } = setups().find((setup) => setup.modeId === modeId); return settings; };
const withSwitch = async (value, run) => {
  const before = globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__;
  if (value === undefined) delete globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__; else globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ = value;
  try { return await run(); } finally { globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ = before; }
};

test('a room made before the switch keeps its old rules while the switch is on: eight taps, full points after a miss, the same 1/20', () => {
  const mode = modes.getChallengeMode('systemsRush');
  const config = modes.normalizeModeConfig(mode, { systemsRush: { presetId: 'custom', questions: ['solution'], kinds: ['slanted'], difficulty: 'standard' } }).systemsRush;
  assert.equal(config.guessRule, undefined);
  const game = at({ modeId: 'systemsRush', config, wanted: (question) => question.targets.length === 1 });
  const question = game.issue(0);
  assert.equal(question.weight, 1);
  game.act(wrongTap(question), 3_000, 60_000);
  game.act(wrongTap(question), 9_000, 60_000);
  assert.equal(game.session.transition, null, 'a third try is there');
  game.act(targetTap(question), 15_000, 60_000);
  assert.deepEqual(receiptsOf(game).map((receipt) => receipt.pointsAwarded), [0, 0, 1]);
  assert.ok(Math.abs(workOf('systemsRush', game.player, 'grandPrix') - 0.9) < 1e-9);
});

test('off, as shipped: no room is stamped, whatever a request claims, and a room stamped while it was on is still marked by its rule', async () => {
  assert.equal(switches.LIVE_CHALLENGE_FAIR_GUESSING, false);
  await withSwitch(undefined, () => {
    assert.equal(switches.fairGuessingOn(), false);
    Object.keys(GAMES).forEach((modeId) => {
      const normalized = modes.normalizeModeConfig(modes.getChallengeMode(modeId), { [modeId]: { ...firstPreset(modeId), guessRule: 'twoTries' } });
      assert.equal(fair.withGuessRule(normalized), normalized, 'the same object');
      assert.equal(normalized[modeId].guessRule, undefined, 'a request cannot ask for it');
      const input = { seed: 'off', studentKey: 's', roundIndex: 0, questionIndex: 0, config: normalized[modeId] };
      const made = GAMES[modeId].generate(input);
      assert.deepEqual(sourceOf(modeId).generate(input), made);
      assert.deepEqual(sourceOf(modeId).publicQuestion(made), GAMES[modeId].publicQuestion(made));
    });
  });
  // Made while on, then the switch goes off in the middle of the game.
  const config = systemsConfig({ kinds: ['slanted'] });
  const game = at({ modeId: 'systemsRush', config, wanted: (question) => question.targets.length === 1 });
  const question = game.issue(0);
  await withSwitch(undefined, () => {
    const applied = [1, 2].reduce((player, count) => {
      const reply = rush.applyRushAttempts({
        player, roundIndex: 0, roundVersion: 1, questionFor: () => question, arrivedAtMs: count * 6_000, arrivalElapsedMs: count * 6_000, roundDurationMs: 60_000,
        strategy: scoring.getScoringStrategy('grandPrix'), poolSize: 150,
        attempts: [{ attemptId: `a${count}`, questionIndex: 0, clientElapsedMs: count * 6_000, pointer: 'mouse', ...(count === 1 ? wrongTap(question) : targetTap(question)) }],
      });
      return { ...player, submissionReceipts: reply.receipts, attemptSequence: reply.attemptSequence };
    }, { ...game.player });
    assert.equal(workOf('systemsRush', applied, 'grandPrix'), 1);
  });
});

test('the build takes its answer from the constant, so the page and the server cannot disagree', async () => {
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../../vite.config.js', import.meta.url), 'utf8'), /'globalThis\.__LIVE_CHALLENGE_FAIR_GUESSING__': JSON\.stringify\(LIVE_CHALLENGE_FAIR_GUESSING\)/);
});
