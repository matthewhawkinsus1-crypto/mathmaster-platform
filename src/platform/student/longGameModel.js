/*
 * THE LONG GAME, READY TO DRAW (plan docs/plans/2026-12-05-long-game-grades.md).
 *
 * The server works out every number and every sentence
 * (functions/shared/teamsLongGame.mjs) and sends them on the student's own
 * TEAMS answer as `longGame`. This reads that answer for the screens: it
 * computes no grade, and draws nothing the server did not send.
 *
 *   myYearView(raw)        the "My year" section and the line on the card
 *   outlookLongGame(raw)   the teacher's three Outlook cells
 *   noticeDue / noticeSeen the "year is still winnable" notice: at most once a
 *                          day per student per device, in the browser only
 *
 * Pure but for the browser storage the notice helpers are handed.
 */

const clean = (value) => String(value ?? '').trim();
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);

const PERIOD_WORDS = Object.freeze({
  posted: 'posted',
  projected: 'projected',
  soFar: 'so far',
  code: 'in TEAMS',
  waiting: 'not posted yet',
  future: 'later',
});

const MOOD_TONE = Object.freeze({ passing: 'success', close: 'info', winnable: 'info', freshStart: 'info', unknown: 'neutral' });

const needText = (need, { what = 'exam' } = {}) => {
  if (!isObject(need)) return null;
  if (need.state === 'safe') return 'Already safe';
  if (need.state === 'out') return what === 'exam' ? 'Not reachable, even with 100' : 'Not reachable';
  return finite(need.score) === null ? null : `About ${need.score}`;
};

const idsOf = (ifHolds) => list(ifHolds).map((entry) => clean(isObject(entry) ? entry.id : entry)).filter(Boolean).join(' and ');

/*
 * What the semester exam needs (the server's need.exam): said "if MP3 holds"
 * when it rests on an open marking period staying where it is, and never
 * "not reachable" while raising that marking period can still do it.
 */
const examNeedText = (exam) => {
  if (!isObject(exam)) return null;
  const holds = idsOf(exam.ifHolds);
  if (exam.state === 'raiseMp') return holds ? `Raise ${holds} first` : null;
  if (exam.state === 'safe') return holds ? `Safe if ${holds} holds` : 'Already safe';
  if (exam.state === 'out') return 'Not reachable, even with 100';
  if (finite(exam.score) === null) return null;
  return `About ${exam.score}${exam.each ? ' on each' : ''}${holds ? ` if ${holds} holds` : ''}`;
};

const semesterOf = (raw) => {
  if (!isObject(raw)) return null;
  const value = finite(raw.value);
  const examMatches = finite(raw.examMatches);
  const kind = clean(raw.kind);
  const examPosted = finite(raw.exam) !== null;
  let valueText = 'Not yet';
  let note = null;
  if (kind === 'final' && value !== null) { valueText = String(value); note = 'posted'; } else if (value !== null) { valueText = `About ${value}`; note = raw.projectedMp ? 'projected' : 'estimate'; } else if (examMatches !== null) { valueText = `About ${examMatches}`; note = 'if your exam matches your class average'; } else if (kind === 'code') { valueText = clean(raw.code) || '—'; note = 'in TEAMS'; } else if (list(raw.waitingFor).length) note = `waiting for ${list(raw.waitingFor).join(', ')}`;
  return {
    id: clean(raw.id),
    label: clean(raw.label),
    examId: clean(raw.examId),
    exam: finite(raw.exam),
    valueText,
    note,
    final: kind === 'final',
    // Once the exam is posted, what is left is a marking period, not the exam.
    needLabel: examPosted ? `${list(raw.rest).map(clean).join(', ') || 'The rest'} to pass` : `${clean(raw.examId)} (semester exam) to pass`,
    needs: list(raw.needs).filter(isObject).map((need) => ({
      target: finite(need.target),
      label: clean(need.label),
      text: examPosted || !isObject(need.exam) ? needText(need, { what: examPosted ? 'mp' : 'exam' }) : examNeedText(need.exam),
    })).filter((need) => need.target !== null && need.text),
  };
};

/**
 * The "My year" section's view, or null when there is nothing true to draw:
 * no long game, or the report card not read for this student yet (before
 * the teacher's first "Read report card" every past marking period would
 * look "not posted yet", which is untrue).
 * `hidden` (grades hidden on this screen): no headline and a neutral tone,
 * so neither the words nor the colour say how the student is doing.
 */
export const myYearView = (raw, { hidden = false } = {}) => {
  if (!isObject(raw) || !Array.isArray(raw.periods) || raw.read !== true) return null;
  const periods = list(raw.periods).filter(isObject).map((period) => ({
    id: clean(period.id),
    value: finite(period.value),
    kind: clean(period.kind),
    text: finite(period.value) !== null ? String(period.value) : (clean(period.code) || '—'),
    note: PERIOD_WORDS[clean(period.kind)] || '',
    current: clean(period.id) === clean(raw.currentMp),
  }));
  const semesters = list(raw.semesters).map(semesterOf).filter(Boolean);
  const year = isObject(raw.year) ? raw.year : {};
  const sm2 = isObject(year.sm2Needed) ? year.sm2Needed : null;
  let yearText = 'Not yet';
  if (sm2?.state === 'safe') yearText = 'Already safe';
  else if (sm2?.state === 'out') yearText = 'Not reachable this year';
  else if (sm2?.state === 'need' && finite(sm2.score) !== null) yearText = `Semester 2: about ${sm2.score}`;
  const mood = clean(raw.mood) || 'unknown';
  return {
    read: raw.read === true,
    asOf: clean(raw.asOf) || null,
    periods,
    semesters,
    year: { text: yearText, state: sm2?.state || null, rule: 'Average your two semesters. 70 or higher = credit for both.' },
    mood: hidden ? null : mood,
    tone: hidden ? 'neutral' : (MOOD_TONE[mood] || 'neutral'),
    headline: hidden ? null : (clean(raw.headline) || 'Your year at a glance.'),
    lines: list(raw.lines).map(clean).filter(Boolean).slice(0, 5),
    line: clean(raw.line) || null,
    notice: isObject(raw.notice) && raw.notice.show === true && clean(raw.notice.text) ? { key: clean(raw.notice.key), text: clean(raw.notice.text) } : null,
    rounding: clean(raw.rounding) || null,
  };
};

/** The teacher's Outlook cells for one row: S1, EX1 for 70, the year. */
export const outlookLongGame = (raw) => {
  if (!isObject(raw)) return { s1Text: '—', s1Note: null, examText: '—', yearText: '—', notice: false, read: false };
  const s1 = finite(raw.s1);
  const kind = clean(raw.s1Kind);
  const exam = isObject(raw.examNeeded) ? raw.examNeeded : null;
  const holds = idsOf(exam?.ifHolds);
  let examText = kind === 'final' || raw.examTaken === true ? 'Taken' : '—';
  if (raw.examTaken === true) examText = 'Taken';
  else if (exam?.state === 'safe') examText = holds ? `Safe if ${holds} holds` : 'Safe';
  else if (exam?.state === 'out') examText = 'Not reachable';
  else if (exam?.state === 'raiseMp' && holds) examText = `Raise ${holds} first`;
  else if (exam?.state === 'need' && finite(exam.score) !== null) examText = `${exam.score}${exam.each ? ' each' : ''}${holds ? ` if ${holds} holds` : ''}`;
  const sm2 = isObject(raw.sm2Needed) ? raw.sm2Needed : null;
  let yearText = '—';
  if (sm2?.state === 'safe') yearText = 'Safe';
  else if (sm2?.state === 'out') yearText = 'Out of reach';
  else if (sm2?.state === 'need' && finite(sm2.score) !== null) yearText = `SM2 ${sm2.score}`;
  return {
    read: raw.read === true,
    s1Text: s1 === null ? '—' : String(s1),
    s1Note: s1 === null ? null : (kind === 'final' ? 'posted' : 'projected'),
    examText,
    yearText,
    notice: raw.notice === true,
  };
};

/*
 * THE NOTICE: once a day per student per device. The record is the day it
 * was last seen or dismissed, under a key that holds the student's id, so two
 * students on one Chromebook never share it. Storage that throws (a private
 * window) shows the notice, and remembers nothing.
 */
const NOTICE_PREFIX = 'mathmaster.longGameNotice.';
const dayOf = (now) => {
  const date = now instanceof Date ? now : new Date(now);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const noticeDue = ({ studentId, notice, storage, now = new Date() }) => {
  if (!notice || !clean(studentId)) return false;
  try {
    return storage?.getItem(`${NOTICE_PREFIX}${clean(studentId)}`) !== dayOf(now);
  } catch {
    return true;
  }
};

export const noticeSeen = ({ studentId, storage, now = new Date() }) => {
  if (!clean(studentId)) return;
  try { storage?.setItem(`${NOTICE_PREFIX}${clean(studentId)}`, dayOf(now)); } catch { /* remembered nowhere */ }
};
