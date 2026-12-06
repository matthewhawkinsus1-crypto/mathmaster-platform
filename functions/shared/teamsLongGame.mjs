// THE LONG GAME: SEMESTER AND YEAR GRADES (owner 2026-12-05).
//
// "I want students to begin thinking about the long game": every marking
// period, the semester grade, the semester exam, and the year. Students who
// are not passing this semester should know the year can still earn credit
// for BOTH semesters, and that every point they earn now lowers what they need
// next semester.
//
// THE RULES (decided by the owner; do not change them here without the owner):
//   Semester 1 (S1)  = average(MP1, MP2, MP3) x 0.80 + EX1 x 0.20
//   Semester 2 (SM2) = average(MP4, MP5, MP6) x 0.80 + EX2 x 0.20
//   Each semester is 0.5 credit. If (S1 + SM2) / 2 >= 70 the student earns
//   credit for both semesters, even when one of them is below 70.
//   Passing is 70.
//
// ROUNDING IS NOT CONFIRMED. TEAMS shows whole numbers. ASSUMED until the owner
// checks a real S1 in TEAMS after MP3 closes: each marking period and each
// semester grade is a whole number, rounded half up (GRADE_ROUNDING), and the
// year test (S1 + SM2) / 2 >= 70 is NOT rounded (YEAR_AVERAGE_ROUNDED), which
// is the stricter reading, so a student is never told the year is safe when
// it is not.
//
// Pure: no Firestore, no clock. The caller hands in one student's own
// report-card row and their own current marking period from their own card.

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const LONG_GAME_PASSING = 70;
export const SEMESTER_MP_WEIGHT = 0.8;
export const SEMESTER_EXAM_WEIGHT = 0.2;
/** Year credit for both semesters when (S1 + SM2) / 2 reaches this. */
export const YEAR_CREDIT_AVERAGE = 70;

/** ASSUMED (owner to confirm against TEAMS): whole numbers, half up. */
export const GRADE_ROUNDING = Object.freeze({ wholeNumbers: true, halfUp: true });
/** ASSUMED: the year average is compared unrounded (the stricter reading). */
export const YEAR_AVERAGE_ROUNDED = false;

/** The goals a student sees for a semester: pass, a B, an A. ASSUMED cutoffs. */
export const SEMESTER_GOALS = Object.freeze([
  Object.freeze({ target: 70, label: 'pass' }),
  Object.freeze({ target: 80, label: 'a B' }),
  Object.freeze({ target: 90, label: 'an A' }),
]);

/** The report card's columns, in TEAMS's order. */
export const REPORT_CARD_COLUMNS = Object.freeze(['MP1', 'MP2', 'MP3', 'EX1', 'S1', 'MP4', 'MP5', 'MP6', 'EX2', 'SM2', 'F']);

export const SEMESTERS = Object.freeze([
  Object.freeze({ id: 'S1', number: 1, label: 'Semester 1', mps: Object.freeze(['MP1', 'MP2', 'MP3']), exam: 'EX1' }),
  Object.freeze({ id: 'SM2', number: 2, label: 'Semester 2', mps: Object.freeze(['MP4', 'MP5', 'MP6']), exam: 'EX2' }),
]);

/** A grade as the report card counts it (GRADE_ROUNDING). */
export const roundGrade = (value) => {
  if (!isNumber(value)) return null;
  if (!GRADE_ROUNDING.wholeNumbers) return value;
  // (1e-9: 69.5 stored as 69.49999999 still rounds to 70.)
  return GRADE_ROUNDING.halfUp ? Math.floor(value + 0.5 + 1e-9) : Math.round(value);
};

/** A semester grade from its three marking periods and its exam, or null. */
export const semesterGrade = (mps, exam) => {
  if (!Array.isArray(mps) || mps.length !== 3 || !mps.every(isNumber) || !isNumber(exam)) return null;
  const mpAverage = mps.map(roundGrade).reduce((sum, value) => sum + value, 0) / 3;
  return roundGrade(mpAverage * SEMESTER_MP_WEIGHT + roundGrade(exam) * SEMESTER_EXAM_WEIGHT);
};

/** Credit for both semesters: (S1 + SM2) / 2 >= 70. */
export const yearEarnsCredit = (s1, sm2) => {
  if (!isNumber(s1) || !isNumber(sm2)) return false;
  const average = (s1 + sm2) / 2;
  return (YEAR_AVERAGE_ROUNDED ? roundGrade(average) : average) >= YEAR_CREDIT_AVERAGE;
};

export const NEED_STATE = Object.freeze({
  // Even a 0 on what is left reaches the goal.
  SAFE: 'safe',
  // A score from 1 to 100 on what is left reaches it.
  NEED: 'need',
  // Even 100 on everything left does not.
  OUT: 'out',
  // The semester exam only (need.exam): with the open marking period held
  // where it is, even 100 on the exam does not reach the goal, but raising
  // that marking period still can. Never said as "not reachable".
  RAISE_MP: 'raiseMp',
});

/**
 * The lowest whole score X (0 to 100) that, earned on EVERY marking period
 * still open and on the exam, makes the semester reach `target`.
 * `known`: the marking periods that are settled. A projected or so-far
 *   marking period is NOT settled: it is still being earned, so it belongs
 *   to what is left (review of #733, round 2). Pass it in `known` only to ask
 *   "what if it stays where it is".
 * `exam`: the exam's score when it is known, else null (then it is X too).
 * Answers { state, score, best }: `best` is the semester with 100 on what is left.
 */
export const neededOnRest = ({ known = [], exam = null, target }) => {
  const open = 3 - known.length;
  if (open < 0 || !known.every(isNumber)) return null;
  const withScore = (x) => semesterGrade([...known, ...Array(open).fill(x)], isNumber(exam) ? exam : x);
  const best = withScore(100);
  if (open === 0 && isNumber(exam)) {
    const final = withScore(0);
    return { state: final >= target ? NEED_STATE.SAFE : NEED_STATE.OUT, score: null, best: final };
  }
  if (withScore(0) >= target) return { state: NEED_STATE.SAFE, score: 0, best };
  if (best < target) return { state: NEED_STATE.OUT, score: null, best };
  for (let x = 1; x <= 100; x += 1) if (withScore(x) >= target) return { state: NEED_STATE.NEED, score: x, best };
  return { state: NEED_STATE.OUT, score: null, best };
};

/** The lowest whole Semester 2 grade that earns credit for both semesters with this S1. */
export const sm2NeededForYear = (s1) => {
  if (!isNumber(s1)) return null;
  if (yearEarnsCredit(s1, 0)) return { state: NEED_STATE.SAFE, score: 0 };
  for (let x = 1; x <= 100; x += 1) if (yearEarnsCredit(s1, x)) return { state: NEED_STATE.NEED, score: x };
  return { state: NEED_STATE.OUT, score: null };
};

/** A report-card cell: a number, a code TEAMS shows (I, NG…), or blank. */
const cellOf = (value) => {
  if (isNumber(value)) return { value, code: null };
  const raw = text(value);
  if (!raw) return { value: null, code: null };
  if (/^\d+(?:\.\d+)?$/.test(raw)) return { value: Number(raw), code: null };
  return { value: null, code: raw.slice(0, 8) };
};

export const PERIOD_KIND = Object.freeze({
  POSTED: 'posted', // on the report card
  PROJECTED: 'projected', // the open marking period: the card's projected average
  SO_FAR: 'soFar', // the open marking period: TEAMS's average so far (no projection)
  CODE: 'code', // TEAMS shows a code, not a number
  WAITING: 'waiting', // over, but not on the report card yet
  FUTURE: 'future', // not started
});

/** "3" or "MP3" → 3; anything else → null. */
const mpNumber = (value) => {
  const match = /(\d+)\s*$/.exec(text(value));
  const n = match ? Number(match[1]) : NaN;
  return n >= 1 && n <= 6 ? n : null;
};

export const LONG_GAME_MOOD = Object.freeze({
  PASSING: 'passing',
  CLOSE: 'close',
  WINNABLE: 'winnable',
  FRESH_START: 'freshStart',
  UNKNOWN: 'unknown',
});

/**
 * One student's long game.
 *
 * `row`: their report-card row, { MP1: 90, MP2: '85', MP3: '', ... } (blank
 *   or missing is not posted). Null when the report card was not read.
 * `currentMp`: the open marking period on their TEAMS card ("3").
 * `current`: { projected, average } from their own card: the projected
 *   average when the card shows one, and TEAMS's average so far.
 * `asOf`: when the report card was read.
 * `noticesOn`: the teacher's switch for the "still winnable" notice.
 */
export const buildLongGame = ({ row = null, currentMp = '', current = {}, asOf = '', noticesOn = true } = {}) => {
  const open = mpNumber(currentMp);
  const cells = Object.fromEntries(REPORT_CARD_COLUMNS.map((id) => [id, cellOf(row?.[id])]));
  const periods = REPORT_CARD_COLUMNS.filter((id) => id.startsWith('MP')).map((id) => {
    const n = mpNumber(id);
    const cell = cells[id];
    if (cell.value !== null) return { id, value: roundGrade(cell.value), kind: PERIOD_KIND.POSTED };
    if (cell.code) return { id, value: null, kind: PERIOD_KIND.CODE, code: cell.code };
    if (open !== null && n === open) {
      if (isNumber(current?.projected)) return { id, value: roundGrade(current.projected), kind: PERIOD_KIND.PROJECTED };
      if (isNumber(current?.average)) return { id, value: roundGrade(current.average), kind: PERIOD_KIND.SO_FAR };
      return { id, value: null, kind: PERIOD_KIND.WAITING };
    }
    if (open !== null && n > open) return { id, value: null, kind: PERIOD_KIND.FUTURE };
    return { id, value: null, kind: PERIOD_KIND.WAITING };
  });
  const periodOf = (id) => periods.find((entry) => entry.id === id);

  const isProvisional = (entry) => entry.kind === PERIOD_KIND.PROJECTED || entry.kind === PERIOD_KIND.SO_FAR;
  const semesters = SEMESTERS.map((semester) => {
    const posted = cells[semester.id];
    const exam = cells[semester.exam];
    const mps = semester.mps.map(periodOf);
    // Every marking period with a number: posted, or the open one's projection.
    const known = mps.filter((entry) => isNumber(entry.value)).map((entry) => entry.value);
    // Settled: posted on the report card. The open marking period is not.
    const settled = mps.filter((entry) => entry.kind === PERIOD_KIND.POSTED).map((entry) => entry.value);
    const held = mps.filter(isProvisional).map((entry) => ({ id: entry.id, value: entry.value }));
    // Over but not posted (or a code): no estimate. The open marking period
    // with no number yet is still being earned, so it does not stop one.
    const unknownPast = mps
      .filter((entry) => entry.value === null && entry.kind !== PERIOD_KIND.FUTURE && !(open !== null && mpNumber(entry.id) === open && entry.kind === PERIOD_KIND.WAITING))
      .map((entry) => entry.id);
    const examValue = exam.value !== null ? roundGrade(exam.value) : null;
    const base = { id: semester.id, label: semester.label, examId: semester.exam, exam: examValue, examCode: exam.code };
    if (posted.value !== null) return { ...base, value: roundGrade(posted.value), kind: 'final', needs: [], waitingFor: [] };
    if (posted.code) return { ...base, value: null, kind: 'code', code: posted.code, needs: [], waitingFor: [] };
    if (unknownPast.length) return { ...base, value: null, kind: 'unknown', needs: [], waitingFor: unknownPast };
    const projectedMp = held.length > 0;
    const complete = known.length === 3 && examValue !== null;
    const value = complete ? semesterGrade(known, examValue) : null;
    // Before the exam: the semester if the exam matches the marking periods'
    // own average (ASSUMED). Used only for the year view, and labelled so.
    const examMatches = known.length === 3 && examValue === null
      ? semesterGrade(known, roundGrade(known.reduce((sum, v) => sum + v, 0) / 3))
      : null;
    // What is left to earn: every marking period not posted (the open one
    // too, projected or not) and the exam when it is not posted.
    const rest = [...mps.filter((entry) => entry.kind !== PERIOD_KIND.POSTED).map((entry) => entry.id), ...(examValue === null ? [semester.exam] : [])];
    const examNeedOf = (target, honest) => {
      if (examValue !== null) return null;
      if (!held.length || honest.state !== NEED_STATE.NEED) {
        return { state: honest.state, score: honest.score, ifHolds: [], each: honest.state === NEED_STATE.NEED && rest.length > 1 };
      }
      // "If MP3 stays where it is": what the exam alone (with any later
      // marking period) then needs.
      const ifHeld = neededOnRest({ known, exam: null, target });
      if (ifHeld.state === NEED_STATE.OUT) return { state: NEED_STATE.RAISE_MP, score: null, ifHolds: held, each: false };
      return { state: ifHeld.state, score: ifHeld.score, ifHolds: held, each: ifHeld.state === NEED_STATE.NEED && rest.length - held.length > 1 };
    };
    // `state`/`score`: the honest need on everything left (`on`). `exam`:
    // what the semester exam needs, when it is not posted yet.
    const needs = known.length || examValue !== null
      ? SEMESTER_GOALS.map((goal) => {
        const honest = neededOnRest({ known: settled, exam: examValue, target: goal.target });
        return { ...goal, ...honest, on: rest, exam: examNeedOf(goal.target, honest) };
      })
      : [];
    return {
      ...base,
      value,
      kind: complete ? (projectedMp ? 'projected' : 'estimated') : (known.length ? 'open' : 'notStarted'),
      examMatches,
      needs,
      rest,
      held,
      waitingFor: [],
      projectedMp,
    };
  });
  const [s1, sm2] = semesters;

  // THE YEAR: credit for both semesters when (S1 + SM2) / 2 >= 70.
  let s1ForYear = null;
  let s1Basis = null;
  if (s1.kind === 'final') { s1ForYear = s1.value; s1Basis = 'final'; } else if (isNumber(s1.value)) { s1ForYear = s1.value; s1Basis = s1.projectedMp ? 'projected' : 'estimated'; } else if (isNumber(s1.examMatches)) { s1ForYear = s1.examMatches; s1Basis = 'examMatches'; }
  const sm2Need = sm2NeededForYear(s1ForYear);
  const inSemester1 = open === null || open <= 3;
  const sm2Settled = SEMESTERS[1].mps.map(periodOf).filter((p) => p.kind === PERIOD_KIND.POSTED).map((p) => p.value);
  const yearFinal = cells.F.value !== null ? roundGrade(cells.F.value) : null;
  const year = {
    s1: s1ForYear,
    s1Basis,
    sm2Needed: sm2Need,
    // Semester 2 underway: what everything still to earn in it (the open
    // marking period too) needs, on each, for the year's credit.
    sm2Rest: sm2Need && sm2Need.state === NEED_STATE.NEED && !inSemester1 && ['open', 'projected', 'estimated', 'notStarted'].includes(sm2.kind)
      ? { ...neededOnRest({ known: sm2Settled, exam: sm2.exam, target: sm2Need.score }), on: sm2.rest }
      : null,
    final: yearFinal,
    creditBoth: isNumber(s1ForYear) && isNumber(sm2.value) && sm2.kind === 'final' ? yearEarnsCredit(s1ForYear, sm2.value) : null,
  };

  // EVERY POINT COUNTS: what 10 more points on the open marking period would
  // do to what Semester 2 needs. Only while Semester 1 is still open.
  let everyPoint = null;
  const openPeriod = open !== null ? periodOf(`MP${open}`) : null;
  if (open !== null && open <= 3 && openPeriod && isNumber(openPeriod.value) && s1.kind !== 'final' && s1Basis) {
    const others = SEMESTERS[0].mps.filter((id) => id !== openPeriod.id).map((id) => periodOf(id).value);
    if (others.every(isNumber)) {
      // The exam is held where it is (posted, or ASSUMED to match today's
      // marking-period average): moving it with the marking period would
      // count the same points twice (review of #733, round 2).
      const exam = s1.exam !== null ? s1.exam : roundGrade([...others, openPeriod.value].reduce((sum, v) => sum + v, 0) / 3);
      const s1With = (mp) => semesterGrade([...others, mp], exam);
      const raised = Math.min(100, openPeriod.value + 10);
      if (raised > openPeriod.value) {
        const before = sm2NeededForYear(s1With(openPeriod.value));
        const after = sm2NeededForYear(s1With(raised));
        everyPoint = {
          mp: openPeriod.id, from: openPeriod.value, to: raised,
          needBefore: before.state === NEED_STATE.NEED ? before.score : null,
          needAfter: after.state === NEED_STATE.NEED ? after.score : null,
          stateBefore: before.state,
          stateAfter: after.state,
        };
      }
    }
  }

  const thisSemester = inSemester1 ? s1 : sm2;
  const currentValue = openPeriod && isNumber(openPeriod.value) ? openPeriod.value : null;
  const passNeed = thisSemester.needs.find((need) => need.target === LONG_GAME_PASSING) || null;
  const semesterValue = isNumber(thisSemester.value) ? thisSemester.value : (isNumber(thisSemester.examMatches) ? thisSemester.examMatches : null);

  // WHERE THE STUDENT STANDS, for the words.
  let mood = LONG_GAME_MOOD.UNKNOWN;
  if (inSemester1) {
    if (!s1Basis && !passNeed) mood = LONG_GAME_MOOD.UNKNOWN;
    else if (s1.kind === 'final' ? s1.value >= LONG_GAME_PASSING : passNeed?.state === NEED_STATE.SAFE || (isNumber(semesterValue) && semesterValue >= LONG_GAME_PASSING)) mood = LONG_GAME_MOOD.PASSING;
    // Close: 60-69 and the exam can carry it (with the open marking period
    // held where it is), or, once the exam is taken, the open marking period.
    else if (passNeed?.state === NEED_STATE.NEED && (!passNeed.exam || passNeed.exam.state === NEED_STATE.NEED) && isNumber(semesterValue) && semesterValue >= LONG_GAME_PASSING - 10) mood = LONG_GAME_MOOD.CLOSE;
    else if (sm2Need && sm2Need.state !== NEED_STATE.OUT) mood = LONG_GAME_MOOD.WINNABLE;
    else if (sm2Need) mood = LONG_GAME_MOOD.FRESH_START;
  } else if (sm2Need) {
    // Semester 2: every mood is about Semester 2 and the year.
    if (sm2Need.state === NEED_STATE.OUT || year.sm2Rest?.state === NEED_STATE.OUT) mood = LONG_GAME_MOOD.FRESH_START;
    else if (year.sm2Rest?.state === NEED_STATE.SAFE || (isNumber(semesterValue) && semesterValue >= sm2Need.score)) mood = LONG_GAME_MOOD.PASSING;
    else if (year.sm2Rest?.state === NEED_STATE.NEED) mood = (year.sm2Rest.score <= 85 ? LONG_GAME_MOOD.CLOSE : LONG_GAME_MOOD.WINNABLE);
    else mood = LONG_GAME_MOOD.WINNABLE;
  }

  const words = longGameWords({ mood, s1, sm2, year, passNeed, everyPoint, openPeriod, inSemester1, sm2Pass: sm2.needs.find((need) => need.target === LONG_GAME_PASSING) || null });
  // THE NOTICE (owner: "notice encouragement"): below 70 in the open marking
  // period, and the year can still earn credit for both semesters.
  // "Below 70" is the student's TEAMS average (owner, 2026-12-05): the number
  // on their card and their report card, not the projection, which counts
  // missing work as 0. No TEAMS average yet: no notice.
  const teamsNow = isNumber(current?.average) ? current.average : null;
  const belowNow = isNumber(teamsNow) && teamsNow < LONG_GAME_PASSING;
  const yearOpen = sm2Need && sm2Need.state !== NEED_STATE.OUT && sm2.kind !== 'final' && year.sm2Rest?.state !== NEED_STATE.OUT;
  const later = inSemester1 ? 'next semester' : 'on the rest of Semester 2';
  const notice = noticesOn !== false && belowNow && yearOpen && openPeriod
    ? {
      show: true,
      key: `${openPeriod.id}|${sm2Need.score}`,
      // Below 70 now, with the semester out of reach: the year is the hope.
      // Below 70 now, with the semester still passable: every point counts there first.
      text: mood === LONG_GAME_MOOD.WINNABLE
        ? `${openPeriod.id} is below 70 right now, but the year is still winnable. Every point you earn this marking period lowers what you need ${later}.`
        : `${openPeriod.id} is below 70 right now. Every point you earn this marking period still counts: it raises your semester grade and lowers what you need ${later}.`,
    }
    : { show: false, key: '', text: '' };

  return {
    asOf: text(asOf) || null,
    read: Boolean(row),
    currentMp: openPeriod ? openPeriod.id : null,
    periods,
    exams: { EX1: s1.exam, EX2: sm2.exam },
    semesters,
    year,
    everyPoint,
    mood,
    headline: words.headline,
    lines: words.lines,
    line: words.line,
    notice,
    rounding: 'Grades are rounded to whole numbers the way we think TEAMS does it. Your teacher is checking this.',
  };
};

/**
 * The teacher's class Outlook columns, from one student's long game: S1 (and
 * whether it is posted or projected), what the semester exam needs for 70,
 * and what Semester 2 needs for credit for both semesters.
 */
export const longGameColumns = (game) => {
  if (!game) return null;
  const s1 = game.semesters[0];
  const pass = s1.needs.find((need) => need.target === LONG_GAME_PASSING) || null;
  const s1Value = isNumber(s1.value) ? s1.value : (isNumber(s1.examMatches) ? s1.examMatches : null);
  return {
    read: game.read,
    s1: s1Value,
    s1Kind: s1.kind === 'final' ? 'final' : (isNumber(s1Value) ? (s1.projectedMp ? 'projected' : 'estimated') : 'unknown'),
    // The exam column says nothing once the exam is taken: what is left
    // then is a marking period, not the exam (review of #733, round 2).
    examTaken: s1.kind === 'final' || isNumber(s1.exam),
    examNeeded: s1.kind === 'final' || isNumber(s1.exam) || !pass?.exam
      ? null
      : { state: pass.exam.state, score: pass.exam.score, ifHolds: pass.exam.ifHolds.map((entry) => entry.id), each: pass.exam.each },
    sm2Needed: game.year.sm2Needed,
    mood: game.mood,
    notice: game.notice.show,
  };
};

/*
 * THE WORDS. A 9th grader, short, encouraging, honest, never shaming: say what
 * is true, say what to do, and never promise what the rules do not give.
 * "Safe" and "can't reach" are said only when they are true whatever happens
 * on everything still being earned (an open marking period included). In
 * Semester 2 every sentence is about Semester 2 and the year.
 */
const listOf = (ids) => (ids.length <= 1 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);
const heldText = (held) => held.map((entry) => `${entry.id} stays near ${entry.value}`).join(' and ');
const onRest = (score, rest, examId) => {
  if (rest.length === 1 && rest[0] === examId) return `about ${score} on the semester exam`;
  if (rest.length === 1) return `an ${rest[0]} average of about ${score}`;
  return `about ${score} on each of ${listOf(rest)}`;
};

function semester1Lines({ s1, passNeed }) {
  const lines = [];
  if (!passNeed || s1.kind === 'final') return lines;
  const rest = passNeed.on || s1.rest;
  const exam = passNeed.exam;
  if (passNeed.state === NEED_STATE.SAFE) {
    lines.push(`You have already earned enough to pass Semester 1, whatever happens on ${listOf(rest)}.`);
  } else if (passNeed.state === NEED_STATE.OUT) {
    lines.push(`Semester 1 can't reach 70 now, even with 100 on ${listOf(rest)}. That's OK: the year can still earn credit for both semesters.`);
  } else if (exam && exam.ifHolds.length && exam.state === NEED_STATE.NEED && !exam.each) {
    lines.push(`If ${heldText(exam.ifHolds)}, you need about ${exam.score} on the semester exam to pass Semester 1.`);
  } else if (exam && exam.ifHolds.length && exam.state === NEED_STATE.SAFE) {
    lines.push(`If ${heldText(exam.ifHolds)}, you pass Semester 1 whatever happens on ${s1.examId}.`);
  } else if (exam && exam.state === NEED_STATE.RAISE_MP) {
    lines.push(`To pass Semester 1, ${listOf(exam.ifHolds.map((entry) => entry.id))} needs to come up: ${onRest(passNeed.score, rest, s1.examId)} would do it.`);
  } else {
    lines.push(`To pass Semester 1 you need ${onRest(passNeed.score, rest, s1.examId)}.`);
  }
  return lines;
}

function longGameWords({ mood, s1, sm2, year, passNeed, everyPoint, openPeriod, inSemester1, sm2Pass }) {
  const lines = [];
  const need = year.sm2Needed;
  const rest2 = year.sm2Rest;
  const mp = openPeriod ? openPeriod.id : 'this marking period';
  if (inSemester1) {
    const s1Word = year.s1Basis === 'final' ? 'Your Semester 1 grade is' : 'Semester 1 is heading for about';
    if (isNumber(year.s1)) lines.push(`${s1Word} ${year.s1}.`);
    lines.push(...semester1Lines({ s1, passNeed }));
  }
  if (need) {
    if (need.state === NEED_STATE.SAFE) lines.push('Your year is already safe for credit, if this holds.');
    else if (need.state === NEED_STATE.NEED) {
      lines.push(need.score <= LONG_GAME_PASSING
        ? `For credit for both semesters, Semester 2 needs ${need.score} or higher.`
        : `For credit for both semesters, Semester 2 needs about ${need.score}. Your two semesters average 70 or more = credit for both.`);
    } else lines.push('The year average can\'t reach 70 from here. Semester 2 is still worth its own credit: pass it and you earn it.');
  }
  if (!inSemester1 && rest2) {
    if (rest2.state === NEED_STATE.SAFE) lines.push(`You have already earned enough for credit for both semesters, whatever happens on ${listOf(rest2.on)}.`);
    else if (rest2.state === NEED_STATE.NEED) lines.push(`That means ${onRest(rest2.score, rest2.on, sm2.examId)}.`);
    else lines.push(`Credit for both semesters can't be reached now, even with 100 on ${listOf(rest2.on)}. Semester 2 is still worth its own credit: pass it and you earn it.`);
  }
  if (!inSemester1 && sm2Pass && sm2.kind !== 'final' && (need?.state === NEED_STATE.OUT || rest2?.state === NEED_STATE.OUT)) {
    if (sm2Pass.state === NEED_STATE.NEED) lines.push(`To pass Semester 2 you need ${onRest(sm2Pass.score, sm2Pass.on, sm2.examId)}.`);
  }
  if (inSemester1 && everyPoint && everyPoint.needBefore !== null && everyPoint.needAfter !== null && everyPoint.needAfter < everyPoint.needBefore) {
    lines.push(`Each point you add to ${everyPoint.mp} now lowers what you need next semester: raising ${everyPoint.mp} from ${everyPoint.from} to ${everyPoint.to} drops it from ${everyPoint.needBefore} to ${everyPoint.needAfter}.`);
  } else if (inSemester1 && everyPoint && everyPoint.stateBefore === NEED_STATE.OUT && everyPoint.stateAfter === NEED_STATE.NEED) {
    lines.push(`Raising ${everyPoint.mp} from ${everyPoint.from} to ${everyPoint.to} would put credit for both semesters back in reach.`);
  }
  const thisSemester = inSemester1 ? s1 : sm2;
  if (thisSemester.kind !== 'final' && !isNumber(thisSemester.exam)) lines.push(`Every 5 points on the semester exam adds 1 point to your semester grade.`);

  let headline;
  let line;
  if (inSemester1) {
    const exam = passNeed?.exam;
    const examCarries = exam && exam.state === NEED_STATE.NEED && !exam.each;
    headline = {
      [LONG_GAME_MOOD.PASSING]: 'You\'re on track. Keep stacking points.',
      [LONG_GAME_MOOD.CLOSE]: examCarries ? 'You\'re close. The semester exam can carry you.' : `You're close. A strong ${mp} can carry you.`,
      [LONG_GAME_MOOD.WINNABLE]: 'The year is still winnable.',
      [LONG_GAME_MOOD.FRESH_START]: 'Semester 2 is a fresh start.',
      [LONG_GAME_MOOD.UNKNOWN]: 'Your year at a glance.',
    }[mood];
    let closeLine = 'Long game: you\'re close to passing the semester.';
    if (passNeed?.state === NEED_STATE.NEED) {
      closeLine = examCarries
        ? `Long game: about ${exam.score} on the semester exam passes Semester 1${exam.ifHolds.length ? `, if ${heldText(exam.ifHolds)}` : ''}.`
        : `Long game: ${onRest(passNeed.score, passNeed.on, s1.examId)} passes Semester 1.`;
    }
    line = {
      [LONG_GAME_MOOD.PASSING]: need && need.state === NEED_STATE.NEED && need.score < LONG_GAME_PASSING
        ? `Long game: on track. A strong ${mp} means you'd need only ${need.score} next semester.`
        : 'Long game: on track. Every point now builds your cushion for next semester.',
      [LONG_GAME_MOOD.CLOSE]: closeLine,
      [LONG_GAME_MOOD.WINNABLE]: need?.state === NEED_STATE.NEED
        ? `Long game: the year is still winnable. Every point in ${mp} lowers the ${need.score} you'd need next semester.`
        : 'Long game: the year is still winnable. Every point counts.',
      [LONG_GAME_MOOD.FRESH_START]: 'Long game: Semester 2 is a fresh start, and it earns its own credit.',
      [LONG_GAME_MOOD.UNKNOWN]: 'Long game: see your whole year on Grades.',
    }[mood];
  } else {
    headline = {
      [LONG_GAME_MOOD.PASSING]: 'You\'re on track for credit for both semesters. Keep stacking points.',
      [LONG_GAME_MOOD.CLOSE]: 'You\'re close. Semester 2 can earn credit for both semesters.',
      [LONG_GAME_MOOD.WINNABLE]: 'The year is still winnable.',
      [LONG_GAME_MOOD.FRESH_START]: 'Semester 2 still earns its own credit.',
      [LONG_GAME_MOOD.UNKNOWN]: 'Your year at a glance.',
    }[mood];
    line = {
      [LONG_GAME_MOOD.PASSING]: 'Long game: on track for credit for both semesters. Every point builds your cushion.',
      [LONG_GAME_MOOD.CLOSE]: rest2?.state === NEED_STATE.NEED
        ? `Long game: ${onRest(rest2.score, rest2.on, sm2.examId)} earns credit for both semesters.`
        : 'Long game: you\'re close to credit for both semesters.',
      [LONG_GAME_MOOD.WINNABLE]: `Long game: the year is still winnable. Every point in ${mp} lowers what you need on the rest of Semester 2.`,
      [LONG_GAME_MOOD.FRESH_START]: 'Long game: Semester 2 earns its own credit. Pass it and you earn it.',
      [LONG_GAME_MOOD.UNKNOWN]: 'Long game: see your whole year on Grades.',
    }[mood];
  }
  return { headline, lines: lines.slice(0, 5), line };
}
