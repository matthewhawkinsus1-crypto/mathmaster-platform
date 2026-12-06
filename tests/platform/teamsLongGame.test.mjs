// The long game (functions/shared/teamsLongGame.mjs, owner 2026-12-05):
// semester grades from marking periods and the exam, what the exam must be,
// and the year rule (S1 + SM2) / 2 >= 70 that earns credit for both
// semesters. Synthetic numbers only.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  GRADE_ROUNDING,
  LONG_GAME_MOOD,
  NEED_STATE,
  PERIOD_KIND,
  SEMESTER_EXAM_WEIGHT,
  SEMESTER_MP_WEIGHT,
  YEAR_AVERAGE_ROUNDED,
  YEAR_CREDIT_AVERAGE,
  buildLongGame,
  longGameColumns,
  neededOnRest,
  roundGrade,
  semesterGrade,
  sm2NeededForYear,
  yearEarnsCredit,
} from '../../functions/shared/teamsLongGame.mjs';

test('the owner\'s weights and pass line, and the rounding assumption, are named constants', () => {
  assert.equal(SEMESTER_MP_WEIGHT, 0.8);
  assert.equal(SEMESTER_EXAM_WEIGHT, 0.2);
  assert.equal(YEAR_CREDIT_AVERAGE, 70);
  assert.deepEqual({ ...GRADE_ROUNDING }, { wholeNumbers: true, halfUp: true });
  assert.equal(YEAR_AVERAGE_ROUNDED, false);
});

test('rounding: whole numbers, half up, robust to binary fractions', () => {
  assert.equal(roundGrade(69.5), 70);
  assert.equal(roundGrade(69.49), 69);
  assert.equal(roundGrade(69.49999999999), 70, 'a 69.5 computed as 69.4999… still rounds up');
  assert.equal(roundGrade(84.5), 85, 'half up, not banker\'s');
  assert.equal(roundGrade(null), null);
});

test('S1 = average(MP1, MP2, MP3) x 0.80 + EX1 x 0.20, rounded', () => {
  assert.equal(semesterGrade([90, 80, 70], 60), 76); // 80*0.8 + 12 = 76
  assert.equal(semesterGrade([70, 70, 70], 70), 70);
  assert.equal(semesterGrade([71, 70, 70], 60), 68); // 70.333*0.8 = 56.27 + 12 = 68.27
  assert.equal(semesterGrade([65, 66, 67], 79), 69); // 52.8 + 15.8 = 68.6 → 69
  assert.equal(semesterGrade([65, 66, 67], 84), 70); // 52.8 + 16.8 = 69.6 → 70
  // The exam is worth a fifth, not a quarter or a half.
  assert.equal(semesterGrade([100, 100, 100], 0), 80);
  assert.equal(semesterGrade([0, 0, 0], 100), 20);
  // A blank MP or exam: no grade.
  assert.equal(semesterGrade([90, null, 70], 60), null);
  assert.equal(semesterGrade([90, 80, 70], null), null);
});

test('year credit for both semesters: (S1 + SM2) / 2 >= 70, even with one semester below 70', () => {
  assert.equal(yearEarnsCredit(60, 80), true);
  assert.equal(yearEarnsCredit(80, 60), true);
  assert.equal(yearEarnsCredit(69, 71), true);
  assert.equal(yearEarnsCredit(69, 70), false, '69.5 is not 70 under the unrounded (stricter) reading');
  assert.equal(yearEarnsCredit(50, 89), false);
  assert.equal(yearEarnsCredit(50, 90), true);
  assert.equal(yearEarnsCredit(70, 70), true);
});

test('what the exam must be: lowest whole score, safe, or out of reach', () => {
  // MPs 65, 66, 67 (average 66): 52.8 + 0.2E >= 69.5 → E >= 83.5 → 84.
  assert.deepEqual(neededOnRest({ known: [65, 66, 67], target: 70 }), { state: NEED_STATE.NEED, score: 84, best: 73 });
  // Already safe: 0 on the exam still passes.
  assert.equal(neededOnRest({ known: [95, 90, 92], target: 70 }).state, NEED_STATE.SAFE);
  assert.equal(neededOnRest({ known: [95, 90, 92], target: 70 }).score, 0);
  // Out of reach: 100 is not enough. best says how high it can go.
  const out = neededOnRest({ known: [40, 50, 55], target: 70 });
  assert.equal(out.state, NEED_STATE.OUT);
  assert.equal(out.score, null);
  assert.equal(out.best, 59);
  // Never over 100, never under 0.
  for (const known of [[0, 0, 0], [100, 100, 100], [69, 70, 71], [10, 90, 50]]) {
    for (const target of [70, 80, 90]) {
      const need = neededOnRest({ known, target });
      if (need.score !== null) assert.ok(need.score >= 0 && need.score <= 100, `${known} → ${target}: ${need.score}`);
    }
  }
  // The score found is the lowest that works: one less does not.
  const need = neededOnRest({ known: [72, 61, 68], target: 70 });
  assert.equal(semesterGrade([72, 61, 68], need.score) >= 70, true);
  assert.equal(semesterGrade([72, 61, 68], need.score - 1) < 70, true);
});

test('with open marking periods, the same score on each of them and the exam', () => {
  const need = neededOnRest({ known: [60], target: 70 });
  assert.equal(need.state, NEED_STATE.NEED);
  assert.ok(semesterGrade([60, need.score, need.score], need.score) >= 70);
  assert.ok(semesterGrade([60, need.score - 1, need.score - 1], need.score - 1) < 70);
  // Exam already given: only the marking periods are open.
  const after = neededOnRest({ known: [60, 60], exam: 95, target: 70 });
  assert.ok(semesterGrade([60, 60, after.score], 95) >= 70);
  // Everything given: safe or out, nothing to need.
  assert.deepEqual(neededOnRest({ known: [70, 70, 70], exam: 70, target: 70 }), { state: NEED_STATE.SAFE, score: null, best: 70 });
});

test('Semester 2 needed for credit for both: 140 − S1, clamped', () => {
  assert.deepEqual(sm2NeededForYear(60), { state: NEED_STATE.NEED, score: 80 });
  assert.deepEqual(sm2NeededForYear(85), { state: NEED_STATE.NEED, score: 55 });
  assert.deepEqual(sm2NeededForYear(40), { state: NEED_STATE.NEED, score: 100 });
  assert.deepEqual(sm2NeededForYear(39), { state: NEED_STATE.OUT, score: null });
  assert.deepEqual(sm2NeededForYear(140), { state: NEED_STATE.SAFE, score: 0 });
  assert.equal(sm2NeededForYear(null), null);
});

const today = (row, projected, average = projected) => buildLongGame({ row, currentMp: '3', current: { projected, average }, asOf: '2026-12-05T15:00:00Z' });

test('today (MP3 open, MP1 and MP2 posted): MP3 is projected and labelled so; S1 and EX1 are not posted', () => {
  const game = today({ MP1: 82, MP2: '78', MP3: '', EX1: '', S1: '' }, 75.4);
  assert.deepEqual(game.periods.map((p) => [p.id, p.value, p.kind]), [
    ['MP1', 82, PERIOD_KIND.POSTED], ['MP2', 78, PERIOD_KIND.POSTED], ['MP3', 75, PERIOD_KIND.PROJECTED],
    ['MP4', null, PERIOD_KIND.FUTURE], ['MP5', null, PERIOD_KIND.FUTURE], ['MP6', null, PERIOD_KIND.FUTURE],
  ]);
  const [s1] = game.semesters;
  assert.equal(s1.kind, 'open');
  // MP3 is projected, not posted: it is still being earned, so it is part
  // of what is left (review of #733, round 2).
  assert.deepEqual(s1.rest, ['MP3', 'EX1']);
  assert.equal(s1.examMatches, 78);
  // The exam, if MP3 stays near 75: 78.33 x 0.8 = 62.67; 62.67 + 0.2E >= 69.5
  // → E >= 34.2 → 35. For a B: 85. An A is out even with 100 on MP3 and EX1.
  assert.deepEqual(s1.needs.map((n) => [n.target, n.exam.state, n.exam.score, n.exam.ifHolds.map((h) => h.id)]), [[70, NEED_STATE.NEED, 35, ['MP3']], [80, NEED_STATE.NEED, 85, ['MP3']], [90, NEED_STATE.OUT, null, []]]);
  assert.match(game.lines.join(' '), /If MP3 stays near 75, you need about 35 on the semester exam to pass Semester 1\./);
  assert.equal(game.year.s1, 78);
  assert.equal(game.year.s1Basis, 'examMatches');
  assert.deepEqual(game.year.sm2Needed, { state: NEED_STATE.NEED, score: 62 });
  assert.equal(game.mood, LONG_GAME_MOOD.PASSING);
  assert.equal(game.notice.show, false, 'no notice above 70');
});

test('a student below 70 this semester: the year is still winnable, and the notice says so', () => {
  const game = today({ MP1: 58, MP2: 61 }, 55);
  assert.equal(game.periods[2].value, 55);
  // MP3 is still open: 81 on each of MP3 and EX1 would pass Semester 1, so it
  // is never called out of reach; with MP3 held at 55 the exam alone cannot.
  const pass = game.semesters[0].needs.find((n) => n.target === 70);
  assert.deepEqual([pass.state, pass.score, pass.on], [NEED_STATE.NEED, 81, ['MP3', 'EX1']]);
  assert.equal(pass.exam.state, NEED_STATE.RAISE_MP);
  assert.equal(game.year.s1, 58);
  assert.deepEqual(game.year.sm2Needed, { state: NEED_STATE.NEED, score: 82 });
  assert.equal(game.mood, LONG_GAME_MOOD.WINNABLE);
  assert.match(game.lines.join(' '), /credit for both semesters/);
  assert.match(game.lines.join(' '), /To pass Semester 1, MP3 needs to come up: about 81 on each of MP3 and EX1 would do it\./);
  assert.doesNotMatch(game.lines.join(' '), /can't reach 70 now/);
  assert.equal(game.notice.show, true);
  assert.match(game.notice.text, /MP3 is below 70 right now, but the year is still winnable/);
  // Every point counts: 10 more MP3 points lower what Semester 2 needs.
  assert.equal(game.everyPoint.mp, 'MP3');
  assert.equal(game.everyPoint.from, 55);
  assert.equal(game.everyPoint.to, 65);
  assert.ok(game.everyPoint.needAfter < game.everyPoint.needBefore);
  assert.match(game.lines.join(' '), /Each point you add to MP3 now lowers what you need next semester/);
  // Never shaming words.
  assert.doesNotMatch(JSON.stringify(game), /fail(ed|ing)?\b|hopeless|too late/i);
});

test('below 70 now while the semester can still pass: the notice says every point still counts, not "winnable"', () => {
  const game = today({ MP1: 85, MP2: 88 }, 61);
  assert.equal(game.mood, LONG_GAME_MOOD.PASSING);
  assert.equal(game.notice.show, true);
  assert.match(game.notice.text, /^MP3 is below 70 right now\. Every point you earn this marking period still counts/);
  assert.doesNotMatch(game.notice.text, /winnable/);
});

test('"below 70" is the TEAMS average, not the projection (owner, 2026-12-05)', () => {
  // Projected 55 (missing work counts as 0) but TEAMS says 74: no notice.
  assert.equal(today({ MP1: 58, MP2: 61 }, 55, 74).notice.show, false);
  // Projected 72 but TEAMS says 66: the notice, with the same words.
  const game = today({ MP1: 58, MP2: 61 }, 72, 66);
  assert.equal(game.notice.show, true);
  assert.match(game.notice.text, /^MP3 is below 70 right now/);
  // 69.6 on TEAMS is below 70; exactly 70 is not.
  assert.equal(today({ MP1: 58, MP2: 61 }, 55, 69.6).notice.show, true);
  assert.equal(today({ MP1: 58, MP2: 61 }, 55, 70).notice.show, false);
  // No TEAMS average on the card yet: no notice.
  assert.equal(buildLongGame({ row: { MP1: 58, MP2: 61 }, currentMp: '3', current: { projected: 55 } }).notice.show, false);
});

test('the teacher can turn the notice off', () => {
  const game = buildLongGame({ row: { MP1: 58, MP2: 61 }, currentMp: '3', current: { projected: 55, average: 55 }, noticesOn: false });
  assert.equal(game.notice.show, false);
});

test('close: the semester exam can still pass Semester 1', () => {
  const game = today({ MP1: 66, MP2: 65 }, 67);
  const pass = game.semesters[0].needs.find((n) => n.target === 70);
  assert.equal(pass.state, NEED_STATE.NEED);
  assert.equal(pass.score, 75, '75 on each of MP3 and EX1');
  assert.deepEqual([pass.exam.state, pass.exam.score], [NEED_STATE.NEED, 84], '84 on the exam if MP3 stays near 67');
  assert.equal(game.mood, LONG_GAME_MOOD.CLOSE);
  assert.equal(game.headline, 'You\'re close. The semester exam can carry you.');
  assert.match(game.line, /about 84 on the semester exam passes Semester 1, if MP3 stays near 67/);
});

test('S1 so low that the year cannot reach 70: Semester 2 is a fresh start, said honestly', () => {
  const game = today({ MP1: 30, MP2: 35 }, 28);
  assert.equal(game.year.sm2Needed.state, NEED_STATE.OUT);
  assert.equal(game.mood, LONG_GAME_MOOD.FRESH_START);
  assert.match(game.lines.join(' '), /can't reach 70 from here/);
  assert.equal(game.notice.show, false, 'no "still winnable" promise when it is not');
});

test('no projection on the card: TEAMS\'s average so far stands in, labelled so', () => {
  const game = buildLongGame({ row: { MP1: 80, MP2: 80 }, currentMp: '3', current: { projected: null, average: 72 } });
  assert.equal(game.periods[2].kind, PERIOD_KIND.SO_FAR);
  assert.equal(game.periods[2].value, 72);
});

test('a past marking period not posted, or a code: no semester estimate, and it says what it waits for', () => {
  const blank = today({ MP1: 80 }, 70);
  assert.equal(blank.semesters[0].kind, 'unknown');
  assert.deepEqual(blank.semesters[0].waitingFor, ['MP2']);
  assert.equal(blank.year.s1, null);
  const code = today({ MP1: 'I', MP2: 80 }, 70);
  assert.equal(code.periods[0].kind, PERIOD_KIND.CODE);
  assert.equal(code.semesters[0].kind, 'unknown');
});

test('S1 already final: the year uses the posted S1, not a recompute', () => {
  const game = buildLongGame({ row: { MP1: 60, MP2: 60, MP3: 60, EX1: 100, S1: 66 }, currentMp: '4', current: { projected: 74 } });
  assert.equal(game.semesters[0].kind, 'final');
  assert.equal(game.semesters[0].value, 66);
  assert.equal(game.year.s1, 66);
  assert.equal(game.year.s1Basis, 'final');
  assert.deepEqual(game.year.sm2Needed, { state: NEED_STATE.NEED, score: 74 });
  // Semester 2 underway: MP4 projected 74; what MP5, MP6 and EX2 need for the year.
  assert.equal(game.year.sm2Rest.state, NEED_STATE.NEED);
  assert.equal(game.everyPoint, null, 'S1 is final: no "raise MP3" line');
});

test('nothing read yet: the long game still draws, and asks for nothing it does not know', () => {
  const game = buildLongGame({ row: null, currentMp: '3', current: { projected: 75 } });
  assert.equal(game.read, false);
  assert.equal(game.periods[0].kind, PERIOD_KIND.WAITING);
  assert.equal(game.mood, LONG_GAME_MOOD.UNKNOWN);
});

// ROUND 2 OF REVIEW (#733): exam week, Semester 2 words, and "every point".

const sentences = (game) => [game.headline, game.line, ...game.lines, game.notice.text].filter(Boolean);
const columns = (game) => longGameColumns(game);

test('exam week: EX1 posted, MP3 projected low: never "can\'t reach 70" while MP3 at 100 still passes', () => {
  // MP1 60, MP2 62, EX1 70, MP3 projected 63: 100 on MP3 gives S1 = 73.
  const game = today({ MP1: 60, MP2: 62, EX1: 70 }, 63);
  const s1 = game.semesters[0];
  assert.deepEqual(s1.rest, ['MP3']);
  const pass = s1.needs.find((n) => n.target === 70);
  assert.deepEqual([pass.state, pass.score, pass.best, pass.exam], [NEED_STATE.NEED, 87, 73, null]);
  assert.equal(semesterGrade([60, 62, 87], 70), 70);
  assert.equal(semesterGrade([60, 62, 86], 70), 69);
  const words = sentences(game).join(' ');
  assert.doesNotMatch(words, /can't reach 70/);
  assert.doesNotMatch(words, /semester exam can carry you|on the semester exam passes/, 'the exam is already taken');
  assert.match(words, /To pass Semester 1 you need an MP3 average of about 87\./);
  // The teacher's column: the exam is taken, not "not reachable".
  assert.equal(columns(game).examNeeded, null);
  assert.equal(columns(game).examTaken, true);
});

test('exam week: EX1 posted, MP3 projected above 70: never "safe whatever happens" while MP3 can still drop it', () => {
  // MP1 70, MP2 72, EX1 75, MP3 projected 71: MP3 at 55 gives S1 = 68.
  const game = today({ MP1: 70, MP2: 72, EX1: 75 }, 71);
  assert.equal(semesterGrade([70, 72, 55], 75), 68);
  const pass = game.semesters[0].needs.find((n) => n.target === 70);
  assert.deepEqual([pass.state, pass.score, pass.on], [NEED_STATE.NEED, 63, ['MP3']]);
  const words = sentences(game).join(' ');
  assert.doesNotMatch(words, /already earned enough|whatever happens/);
  assert.match(words, /To pass Semester 1 you need an MP3 average of about 63\./);
  assert.equal(game.mood, LONG_GAME_MOOD.PASSING, 'on track while MP3 holds');
});

test('exam week: EX1 posted and MP3 blank: what MP3 needs, not "waiting"', () => {
  const game = buildLongGame({ row: { MP1: 70, MP2: 72, EX1: 75 }, currentMp: '3', current: {} });
  const s1 = game.semesters[0];
  assert.equal(s1.kind, 'open');
  assert.deepEqual(s1.rest, ['MP3']);
  assert.match(sentences(game).join(' '), /an MP3 average of about 63/);
  assert.doesNotMatch(sentences(game).join(' '), /whatever happens|can't reach/);
});

test('"safe" and "can\'t reach" are said only when true over everything still open', () => {
  // Truly safe: even 0 on MP3 and EX1 passes.
  const safe = today({ MP1: 100, MP2: 100, EX1: 100 }, 100);
  assert.equal(semesterGrade([100, 100, 0], 100), 73);
  assert.match(sentences(safe).join(' '), /already earned enough to pass Semester 1, whatever happens on MP3\./);
  // Truly out: even 100 on MP3 and EX1 does not.
  const out = today({ MP1: 30, MP2: 35 }, 28);
  assert.equal(semesterGrade([30, 35, 100], 100), 64);
  assert.match(sentences(out).join(' '), /can't reach 70 now, even with 100 on MP3 and EX1\./);
  // A sweep: whenever the words say safe, 0 on what is left passes; whenever
  // they say can't reach, 100 does not.
  for (const mp1 of [40, 60, 70, 90]) for (const mp3 of [30, 63, 71, 95]) for (const ex1 of [null, 40, 75, 100]) {
    const row = { MP1: mp1, MP2: mp1 + 2, ...(ex1 === null ? {} : { EX1: ex1 }) };
    const words = sentences(today(row, mp3)).join(' ');
    const examOr = (x) => (ex1 === null ? x : ex1);
    if (/already earned enough to pass Semester 1/.test(words)) assert.ok(semesterGrade([mp1, mp1 + 2, 0], examOr(0)) >= 70, JSON.stringify(row));
    if (/Semester 1 can't reach 70/.test(words)) assert.ok(semesterGrade([mp1, mp1 + 2, 100], examOr(100)) < 70, JSON.stringify(row));
  }
});

test('Semester 2 (S1 posted 69, MP4 projected 65): every sentence is about Semester 2 and the year', () => {
  const game = buildLongGame({ row: { MP1: 70, MP2: 66, MP3: 68, EX1: 72, S1: 69 }, currentMp: '4', current: { projected: 65, average: 65 } });
  assert.deepEqual(game.year.sm2Needed, { state: NEED_STATE.NEED, score: 71 });
  assert.deepEqual([game.year.sm2Rest.state, game.year.sm2Rest.score, game.year.sm2Rest.on], [NEED_STATE.NEED, 71, ['MP4', 'MP5', 'MP6', 'EX2']]);
  const words = sentences(game);
  for (const sentence of words) assert.doesNotMatch(sentence, /Semester 1|next semester|semester exam can carry/, sentence);
  assert.match(game.line, /about 71 on each of MP4, MP5, MP6 and EX2 earns credit for both semesters/);
  assert.match(game.notice.text, /on the rest of Semester 2\.$/);
});

test('words for every marking period, MP1 through MP6: Semester 1 words only in Semester 1', () => {
  const states = [
    { currentMp: '1', row: {}, projected: 64 },
    { currentMp: '2', row: { MP1: 64 }, projected: 66 },
    { currentMp: '3', row: { MP1: 64, MP2: 66 }, projected: 62 },
    { currentMp: '3', row: { MP1: 64, MP2: 66, EX1: 70 }, projected: 62 },
    { currentMp: '4', row: { MP1: 64, MP2: 66, MP3: 62, EX1: 70, S1: 65 }, projected: 60 },
    { currentMp: '5', row: { MP1: 64, MP2: 66, MP3: 62, EX1: 70, S1: 65, MP4: 72 }, projected: 68 },
    { currentMp: '6', row: { MP1: 64, MP2: 66, MP3: 62, EX1: 70, S1: 65, MP4: 72, MP5: 74 }, projected: 61 },
    { currentMp: '6', row: { MP1: 30, MP2: 30, MP3: 30, EX1: 30, S1: 30, MP4: 72, MP5: 74 }, projected: 66 },
  ];
  for (const state of states) {
    const game = buildLongGame({ row: state.row, currentMp: state.currentMp, current: { projected: state.projected } });
    const words = sentences(game);
    const where = `MP${state.currentMp} ${JSON.stringify(state.row)}`;
    assert.ok(game.headline && game.line, where);
    for (const sentence of words) {
      assert.doesNotMatch(sentence, /\bfail(ed|ing|ure)?\b|hopeless|too late|lazy/i, `${where}: ${sentence}`);
      assert.doesNotMatch(sentence, /\ba MP/, `${where}: ${sentence}`);
      if (Number(state.currentMp) >= 4) assert.doesNotMatch(sentence, /Semester 1|next semester|semester exam can carry/, `${where}: ${sentence}`);
      else assert.doesNotMatch(sentence, /rest of Semester 2|Semester 2 can earn/, `${where}: ${sentence}`);
    }
  }
});

test('every point: the assumed exam is held fixed while MP3 rises (60/60/61 to 71: 80 to 77)', () => {
  const game = today({ MP1: 60, MP2: 60 }, 61);
  assert.deepEqual([game.everyPoint.from, game.everyPoint.to, game.everyPoint.needBefore, game.everyPoint.needAfter], [61, 71, 80, 77]);
  // The exam held at 60 (today's MP average): S1 63, not 64 with the exam moved to 64.
  assert.equal(semesterGrade([60, 60, 71], 60), 63);
  assert.match(game.lines.join(' '), /drops it from 80 to 77/);
});

test('"close" only when the exam can carry it: when MP3 has to come up first, the year is the hope', () => {
  // MP1 58, MP2 61, MP3 projected 61: S1 about 60, but even 100 on EX1 with
  // MP3 at 61 stays below 70. Not "the semester exam can carry you".
  const game = today({ MP1: 58, MP2: 61 }, 61);
  assert.equal(game.semesters[0].needs.find((n) => n.target === 70).exam.state, NEED_STATE.RAISE_MP);
  assert.equal(game.mood, LONG_GAME_MOOD.WINNABLE);
  assert.doesNotMatch(sentences(game).join(' '), /can carry you/);
  // MP1 68, MP2 70, MP3 61: the exam can (83 if MP3 holds): close.
  const close = today({ MP1: 68, MP2: 70 }, 61);
  assert.equal(close.mood, LONG_GAME_MOOD.CLOSE);
  assert.equal(close.headline, 'You\'re close. The semester exam can carry you.');
});
