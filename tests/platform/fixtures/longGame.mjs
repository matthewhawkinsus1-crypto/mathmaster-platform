/*
 * The long game's synthetic report-card rows (plan 2026-12-05), for the
 * browser harnesses: the student's Grades (fakeMyTeamsGradesService.js,
 * `&longGame=<mood>`) and the teacher's Outlook (fakeFunctions.js,
 * `&longGame=1`). Every `longGame` is the server's own buildLongGame, fed the
 * answer's own open marking period and projected average, exactly as
 * functions/lib/myTeamsGrades.js feeds it. Synthetic numbers only.
 */
import { buildLongGame, longGameColumns } from '../../../functions/shared/teamsLongGame.mjs';

/** MP1 and MP2 for each situation a student can be in today (MP3 open). */
export const LONG_GAME_ROWS = Object.freeze({
  winnable: Object.freeze({ MP1: 58, MP2: 61 }),
  close: Object.freeze({ MP1: 68, MP2: 70 }),
  passing: Object.freeze({ MP1: 85, MP2: 88 }),
  unread: null,
});

const gameFor = (answerClass, row, { noticesOn = true } = {}) => buildLongGame({
  row,
  currentMp: answerClass?.markingPeriod || '3',
  current: { projected: answerClass?.projected?.shown === true ? answerClass.projected.value : null, average: typeof answerClass?.average === 'number' ? answerClass.average : null },
  asOf: row ? new Date(Date.now() - 2 * 3600_000).toISOString() : '',
  noticesOn,
});

/** A student's answer with `longGame` on its class, for one situation. */
export const withLongGame = (payload, mood = 'winnable') => {
  if (!payload?.classes?.length || !(mood in LONG_GAME_ROWS)) return payload;
  const [first, ...rest] = payload.classes;
  return { ...payload, classes: [{ ...first, longGame: gameFor(first, LONG_GAME_ROWS[mood]) }, ...rest] };
};

// The Outlook's students, by name order, each in a situation.
const OUTLOOK_MOODS = ['winnable', 'close', 'passing'];

/** The teacher's outlook with the long game's columns, as the callable adds them. */
export const withLongGameOutlook = (outlook, { noticesOn = true } = {}) => {
  if (!outlook?.rows) return outlook;
  return {
    ...outlook,
    reportCardRead: true,
    longGameNotices: noticesOn,
    rows: outlook.rows.map((row, index) => ({
      ...row,
      longGame: longGameColumns(gameFor({ markingPeriod: '3', projected: { shown: row.projected !== null, value: row.projected }, average: row.average }, LONG_GAME_ROWS[OUTLOOK_MOODS[index % 3]], { noticesOn })),
    })),
  };
};

/** "View as student": the student's own answer, with the situation the Outlook row has. */
export const withLongGameForStudent = (payload, rowIndex = 0) => withLongGame(payload, OUTLOOK_MOODS[Math.max(0, rowIndex) % 3]);
