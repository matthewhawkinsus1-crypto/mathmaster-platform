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
});

/**
 * The lowest whole score X (0 to 100) that, earned on EVERY marking period
 * still open and on the exam, makes the semester reach `target`.
 * `known`: the marking periods that have a number (posted or projected).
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

  const semesters = SEMESTERS.map((semester) => {
    const posted = cells[semester.id];
    const exam = cells[semester.exam];
    const mps = semester.mps.map(periodOf);
    const known = mps.filter((entry) => isNumber(entry.value)).map((entry) => entry.value);
    const unknownPast = mps.filter((entry) => entry.value === null && entry.kind !== PERIOD_KIND.FUTURE).map((entry) => entry.id);
    const examValue = exam.value !== null ? roundGrade(exam.value) : null;
    const base = { id: semester.id, label: semester.label, examId: semester.exam, exam: examValue, examCode: exam.code };
    if (posted.value !== null) return { ...base, value: roundGrade(posted.value), kind: 'final', needs: [], waitingFor: [] };
    if (posted.code) return { ...base, value: null, kind: 'code', code: posted.code, needs: [], waitingFor: [] };
    // A marking period that is over but not posted (or a code): no estimate.
    if (unknownPast.length) return { ...base, value: null, kind: 'unknown', needs: [], waitingFor: unknownPast };
    const projectedMp = mps.some((entry) => entry.kind === PERIOD_KIND.PROJECTED || entry.kind === PERIOD_KIND.SO_FAR);
    const complete = known.length === 3 && examValue !== null;
    const value = complete ? semesterGrade(known, examValue) : null;
    // Before the exam: the semester if the exam matches the marking periods'
    // own average. Used only for the year view, and labelled so.
    const examMatches = known.length === 3 && examValue === null
      ? semesterGrade(known, roundGrade(known.reduce((sum, v) => sum + v, 0) / 3))
      : null;
    const needs = known.length || examValue !== null
      ? SEMESTER_GOALS.map((goal) => ({ ...goal, ...neededOnRest({ known, exam: examValue, target: goal.target }) }))
      : [];
    // What is left to earn: the open marking periods and the exam.
    const rest = [...mps.filter((entry) => entry.value === null).map((entry) => entry.id), ...(examValue === null ? [semester.exam] : [])];
    return {
      ...base,
      value,
      kind: complete ? (projectedMp ? 'projected' : 'estimated') : (known.length ? 'open' : 'notStarted'),
      examMatches,
      needs,
      rest,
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
  const yearFinal = cells.F.value !== null ? roundGrade(cells.F.value) : null;
  const year = {
    s1: s1ForYear,
    s1Basis,
    sm2Needed: sm2Need,
    // Semester 2 underway: what its open work needs for the year's credit.
    sm2Rest: sm2Need && sm2Need.state === NEED_STATE.NEED && (sm2.kind === 'open' || sm2.kind === 'projected' || sm2.kind === 'estimated')
      ? neededOnRest({ known: SEMESTERS[1].mps.map(periodOf).filter((p) => isNumber(p.value)).map((p) => p.value), exam: sm2.exam, target: sm2Need.score })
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
      const s1With = (mp) => {
        const mps = [...others, mp];
        const exam = s1.exam !== null ? s1.exam : roundGrade(mps.reduce((sum, v) => sum + v, 0) / 3);
        return semesterGrade(mps, exam);
      };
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

  const inSemester1 = open === null || open <= 3;
  const thisSemester = inSemester1 ? s1 : sm2;
  const currentValue = openPeriod && isNumber(openPeriod.value) ? openPeriod.value : null;
  const passNeed = thisSemester.needs.find((need) => need.target === LONG_GAME_PASSING) || null;
  const semesterValue = isNumber(thisSemester.value) ? thisSemester.value : (inSemester1 ? s1.examMatches : null);

  // WHERE THE STUDENT STANDS, for the words.
  let mood = LONG_GAME_MOOD.UNKNOWN;
  if (inSemester1) {
    if (!s1Basis && !passNeed) mood = LONG_GAME_MOOD.UNKNOWN;
    else if (s1.kind === 'final' ? s1.value >= LONG_GAME_PASSING : passNeed?.state === NEED_STATE.SAFE || (isNumber(semesterValue) && semesterValue >= LONG_GAME_PASSING)) mood = LONG_GAME_MOOD.PASSING;
    else if (passNeed?.state === NEED_STATE.NEED && passNeed.score <= 100 && isNumber(semesterValue) && semesterValue >= LONG_GAME_PASSING - 10) mood = LONG_GAME_MOOD.CLOSE;
    else if (sm2Need && sm2Need.state !== NEED_STATE.OUT) mood = LONG_GAME_MOOD.WINNABLE;
    else if (sm2Need) mood = LONG_GAME_MOOD.FRESH_START;
  } else if (sm2Need) {
    if (sm2Need.state === NEED_STATE.OUT) mood = LONG_GAME_MOOD.FRESH_START;
    else if (year.sm2Rest?.state === NEED_STATE.SAFE || (isNumber(semesterValue) && semesterValue >= sm2Need.score)) mood = LONG_GAME_MOOD.PASSING;
    else if (year.sm2Rest?.state === NEED_STATE.NEED) mood = (year.sm2Rest.score <= 85 ? LONG_GAME_MOOD.CLOSE : LONG_GAME_MOOD.WINNABLE);
    else mood = LONG_GAME_MOOD.WINNABLE;
  }

  const words = longGameWords({ mood, s1, sm2, year, passNeed, everyPoint, openPeriod, inSemester1 });
  // THE NOTICE (owner: "notice encouragement"): below 70 in the open marking
  // period, and the year can still earn credit for both semesters.
  const belowNow = isNumber(currentValue) && currentValue < LONG_GAME_PASSING;
  const yearOpen = sm2Need && sm2Need.state !== NEED_STATE.OUT && sm2.kind !== 'final';
  const notice = noticesOn !== false && belowNow && yearOpen && openPeriod
    ? {
      show: true,
      key: `${openPeriod.id}|${sm2Need.score}`,
      // Below 70 now, with the semester out of reach: the year is the hope.
      // Below 70 now, with the semester still passable: every point counts there first.
      text: mood === LONG_GAME_MOOD.WINNABLE
        ? `${openPeriod.id} is below 70 right now, but the year is still winnable. Every point you earn this marking period lowers what you need next semester.`
        : `${openPeriod.id} is below 70 right now. Every point you earn this marking period still counts: it raises your semester grade and lowers what you need next semester.`,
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
    examNeeded: s1.kind === 'final' || !pass ? null : { state: pass.state, score: pass.score },
    sm2Needed: game.year.sm2Needed,
    mood: game.mood,
    notice: game.notice.show,
  };
};

/*
 * THE WORDS. A 9th grader, short, encouraging, honest, never shaming: say what
 * is true, say what to do, and never promise what the rules do not give.
 */
function longGameWords({ mood, s1, sm2, year, passNeed, everyPoint, openPeriod, inSemester1 }) {
  const lines = [];
  const need = year.sm2Needed;
  const s1Word = year.s1Basis === 'final' ? 'Your Semester 1 grade is' : 'Semester 1 is heading for about';
  if (inSemester1 && isNumber(year.s1)) lines.push(`${s1Word} ${year.s1}.`);
  if (inSemester1 && passNeed && s1.kind !== 'final') {
    if (passNeed.state === NEED_STATE.SAFE) lines.push(`You have already earned enough to pass Semester 1, whatever happens on ${s1.examId}.`);
    else if (passNeed.state === NEED_STATE.NEED) {
      lines.push(s1.rest.length === 1
        ? `To pass Semester 1 you need about ${passNeed.score} on the semester exam.`
        : `To pass Semester 1 you need about ${passNeed.score} on each of: ${s1.rest.join(', ')}.`);
    } else lines.push(`Semester 1 can't reach 70 now, even with 100 on the exam. That's OK: the year can still earn credit for both semesters.`);
  }
  if (need) {
    if (need.state === NEED_STATE.SAFE) lines.push('Your year is already safe for credit, if this holds.');
    else if (need.state === NEED_STATE.NEED) {
      lines.push(need.score <= LONG_GAME_PASSING
        ? `For credit for both semesters, Semester 2 needs ${need.score} or higher.`
        : `For credit for both semesters, Semester 2 needs about ${need.score}. Your two semesters average 70 or more = credit for both.`);
    } else lines.push('The year average can\'t reach 70 from here. Semester 2 is still worth its own credit: pass it and you earn it.');
  }
  if (everyPoint && everyPoint.needBefore !== null && everyPoint.needAfter !== null && everyPoint.needAfter < everyPoint.needBefore) {
    lines.push(`Each point you add to ${everyPoint.mp} now lowers what you need next semester: raising ${everyPoint.mp} from ${everyPoint.from} to ${everyPoint.to} drops it from ${everyPoint.needBefore} to ${everyPoint.needAfter}.`);
  } else if (everyPoint && everyPoint.stateBefore === NEED_STATE.OUT && everyPoint.stateAfter === NEED_STATE.NEED) {
    lines.push(`Raising ${everyPoint.mp} from ${everyPoint.from} to ${everyPoint.to} would put credit for both semesters back in reach.`);
  }
  if (inSemester1 && s1.kind !== 'final') lines.push(`Every 5 points on the semester exam adds 1 point to your semester grade.`);

  const mp = openPeriod ? openPeriod.id : 'this marking period';
  const headline = {
    [LONG_GAME_MOOD.PASSING]: 'You\'re on track. Keep stacking points.',
    [LONG_GAME_MOOD.CLOSE]: 'You\'re close. The semester exam can carry you.',
    [LONG_GAME_MOOD.WINNABLE]: 'The year is still winnable.',
    [LONG_GAME_MOOD.FRESH_START]: 'Semester 2 is a fresh start.',
    [LONG_GAME_MOOD.UNKNOWN]: 'Your year at a glance.',
  }[mood];
  const line = {
    [LONG_GAME_MOOD.PASSING]: need && need.state === NEED_STATE.NEED && need.score < LONG_GAME_PASSING
      ? `Long game: on track. A strong ${mp} means you'd need only ${need.score} next semester.`
      : 'Long game: on track. Every point now builds your cushion for next semester.',
    [LONG_GAME_MOOD.CLOSE]: passNeed?.state === NEED_STATE.NEED
      ? `Long game: about ${passNeed.score} on the semester exam passes Semester 1.`
      : 'Long game: you\'re close to passing the semester.',
    [LONG_GAME_MOOD.WINNABLE]: need?.state === NEED_STATE.NEED
      ? `Long game: the year is still winnable. Every point in ${mp} lowers the ${need.score} you'd need next semester.`
      : 'Long game: the year is still winnable. Every point counts.',
    [LONG_GAME_MOOD.FRESH_START]: 'Long game: Semester 2 is a fresh start, and it earns its own credit.',
    [LONG_GAME_MOOD.UNKNOWN]: 'Long game: see your whole year on Grades.',
  }[mood];
  return { headline, lines: lines.slice(0, 5), line };
}
