/*
 * WHAT THE NEW STUDENT VIEW'S HOME SAYS (docs/plans/2026-12-14-student-view-design.md,
 * screens 01 and p01; the build's slice 4).
 *
 * IT DECIDES NOTHING OF ITS OWN. The next action is resolveNextAction's, the
 * rows are the Assignments list's To do rows (studentNextWork.js), the ways
 * are buildWaysToRaise's, the MathMaster number is the Grade Center's current
 * period and the projected one is the server's, shown only when the server
 * says so. This picks what fits on a glance and puts it in words.
 *
 * Pure: no React, no Firestore, no clock of its own.
 */
import { describeClosesAt } from '../../../studentDashboardModel.js';
import { EXTRA_TIME_WORDS, saysExtraTime } from '../../assessment/extraTimeWords.js';
import { missingGradeWarning } from '../studentGradeCenterModel.js';
import { STANDING } from '../assignmentStanding.js';
import { WAY_KIND } from '../waysToRaiseModel.js';
import { EXIT_TICKET } from '../studentWords.js';
import { formatWhenDateTime, toWhenDate } from '../studentWhen.js';
import { questionAddressLabel } from '../../../app/routes/questionAddress.js';
import { latePassLeftText } from './studentNextWork.js';

const list = (value) => (Array.isArray(value) ? value : []);
const DAY_MS = 86_400_000;
const LIVE_KINDS = Object.freeze(['dol', 'warmup']);
export const HOME_ROWS = Object.freeze({ wide: 7, phone: 4 });

/* ------------------------------------------------------------------ Do this next */

const liveOf = (dashboard, kind, assignmentId) => list(kind === 'dol' ? dashboard?.activeDols : dashboard?.activeWarmups)
  .find(({ assignment }) => assignment?.id === assignmentId) || null;

/**
 * The one next thing, or null. `live` is set for an open Warm-Up or exit
 * ticket: { label, title, endsAt, shortAction }, the phone's bar. A student
 * who sees no countdowns gets no `endsAt`.
 */
export const nextHomeAction = (action, { dashboard = null, hideCountdowns = false, reopenedLine = null } = {}) => {
  if (!action) return null;
  const window = LIVE_KINDS.includes(action.kind) ? liveOf(dashboard, action.kind, action.assignment?.id) : null;
  const facts = [];
  if (window) {
    const closes = describeClosesAt(action.closesAt);
    if (closes) facts.push(saysExtraTime(action.extraTimeFrom) ? `${closes} — ${EXTRA_TIME_WORDS}` : closes);
    const count = list(window.questionIndices || window.state?.questionIndices).length;
    if (count) facts.push(`${count} ${count === 1 ? 'question' : 'questions'}`);
  } else if (action.kind === 'resume') {
    const at = questionAddressLabel(dashboard?.resumeQuestionAddress);
    if (at) facts.push(`Continue at ${at}`);
  }
  if (!window && reopenedLine) facts.push(reopenedLine);
  else if (!window && action.lateLine) facts.push(action.lateLine);
  else if (!window && action.assignment && action.dueAt) {
    facts.push(`${action.individualizedDue ? 'Your due date' : 'Due'}: ${formatWhenDateTime(toWhenDate(action.dueAt), { now: toWhenDate(dashboard?.nowValue) || new Date() })}`);
  }
  return {
    kind: action.kind,
    headline: action.headline,
    detail: action.detail,
    actionLabel: action.actionLabel,
    facts,
    live: window ? {
      label: action.kind === 'dol' ? `${EXIT_TICKET} open` : 'Warm-Up open',
      title: action.assignment?.title || 'Your lesson',
      endsAt: hideCountdowns ? null : window.state?.endsAt ?? null,
    } : null,
  };
};

/** Every other Warm-Up or exit ticket open now: each action appears once. */
export const otherLiveWork = (dashboard, action) => [
  ...list(dashboard?.activeWarmups).map((live) => ({ ...live, kind: 'warmup', label: 'Warm-Up open', actionLabel: 'Start Warm-Up' })),
  ...list(dashboard?.activeDols).map((live) => ({ ...live, kind: 'dol', label: `${EXIT_TICKET} open`, actionLabel: 'Start the exit ticket' })),
].filter(({ assignment, kind }) => !(action?.kind === kind && action.assignment?.id === assignment?.id));

/* ------------------------------------------------------------------ To do */

/**
 * The To do rows Home shows: what is late, has a second chance or is due in
 * the next seven days. When there is none, the next work due, under a title
 * that does not say "this week".
 */
export const nextHomeRows = (toDo, { nowValue = Date.now(), most = HOME_ROWS.wide } = {}) => {
  const rows = list(toDo).filter((row) => !row.weeklyPath);
  const thisWeek = rows.filter((row) => {
    const due = toWhenDate(row.dueAt)?.getTime() ?? null;
    return due === null || due < nowValue + 7 * DAY_MS || Boolean(row.window) || row.standing?.standing === STANDING.LATE_OR_MISSING || list(row.recovery).length > 0 || list(row.reopened).length > 0;
  });
  const chosen = thisWeek.length ? thisWeek : rows;
  return { title: thisWeek.length || !rows.length ? 'To do this week' : 'Due later', rows: chosen.slice(0, most), count: chosen.length, all: rows.length };
};

/* ------------------------------------------------------------------ My grade */

/**
 * The two numbers, never mixed: MathMaster's, with today's caveat about
 * missing work, and TEAMS's projected one, which the server alone may show.
 */
export const nextHomeGrade = ({ gradeCenter = null, teams = null, classId = null } = {}) => {
  if (!gradeCenter) return null;
  const score = gradeCenter.currentSummary?.score ?? null;
  const own = list(teams?.classes).find((entry) => entry.classId === classId) || null;
  return {
    about: [gradeCenter.courseLabel, gradeCenter.currentPeriod?.label].filter(Boolean).join(' · '),
    score: score === null ? null : `${score}%`,
    missing: missingGradeWarning(gradeCenter.currentSummary)?.text || null,
    projected: own?.projected?.shown === true ? { text: String(own.projected.value), disclaimer: own.projected.disclaimer } : null,
  };
};

/* ------------------------------------------------------------------ Ways to raise my grade */

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
export const HOME_WAY = Object.freeze({ LATE_PASS: 'latePass', RECOVERY: 'recovery', TEST: 'test', MISSING: 'missing', LATE: 'late', PRACTICE_PASS: 'practicePass' });

/**
 * One line for each kind of way. `count` is how many ways there are, by the
 * rule Grades lists them with, so Home and Grades say the same number.
 */
export const nextHomeWays = ({ ways = [], windows = [], hideCountdowns = false, nowValue = Date.now() } = {}) => {
  const of = (kind) => list(ways).filter((way) => way.kind === kind);
  const rows = [];
  list(windows).forEach((window) => rows.push({
    id: `pass:${window.assignmentId}`, kind: HOME_WAY.LATE_PASS, assignmentId: window.assignmentId,
    chip: { kind: 'pass', icon: '⏰', text: 'Late Pass' }, title: `${window.title} is open`,
    detail: hideCountdowns ? `Finish by ${window.endsWords}` : `${latePassLeftText(window, { nowValue })} · finish by ${window.endsWords}`,
  }));
  const recoveries = of(WAY_KIND.RECOVERY);
  const ready = recoveries.filter((way) => way.recoveryState !== 'locked');
  if (recoveries.length) rows.push({
    id: 'recovery', kind: HOME_WAY.RECOVERY, assignmentId: recoveries.length === 1 ? recoveries[0].assignmentId : null,
    chip: { kind: 'recovery', icon: '↻', text: 'Recovery' },
    title: ready.length ? `${plural(ready.length, 'Recovery', 'Recoveries')} open` : `Practice to unlock ${plural(recoveries.length, 'Recovery', 'Recoveries')}`,
    detail: ready.length && ready.length < recoveries.length ? `Practice to unlock ${recoveries.length - ready.length} more` : 'A second try at closed work',
  });
  of(WAY_KIND.TEST_CYCLE).forEach((way) => rows.push({
    id: way.id, kind: HOME_WAY.TEST, assignmentId: way.assignmentId, chip: { kind: 'progress', icon: '◆', text: 'Test' }, title: way.text, detail: null,
  }));
  const missing = of(WAY_KIND.MISSING).length;
  if (missing) rows.push({ id: 'missing', kind: HOME_WAY.MISSING, assignmentId: null, chip: { kind: 'late', icon: '✕', text: 'Missing' }, title: plural(missing, 'missing assignment', 'missing assignments'), detail: 'Late work is still open' });
  const late = of(WAY_KIND.LATE_WINDOW).length;
  if (late) rows.push({ id: 'late', kind: HOME_WAY.LATE, assignmentId: null, chip: { kind: 'late', icon: '!', text: 'Late' }, title: `${plural(late, 'late assignment', 'late assignments')} to finish`, detail: 'You can still earn credit' });
  const passes = of(WAY_KIND.PRACTICE_PASS).length;
  if (passes) rows.push({ id: 'practicePass', kind: HOME_WAY.PRACTICE_PASS, assignmentId: null, chip: { kind: 'done', icon: '★', text: 'Practice Pass' }, title: 'You can use a Practice Pass', detail: null });
  return { count: list(ways).length, rows };
};

/* ------------------------------------------------------------------ My Math Path this week */

/** { words, detail, done, of } or null: the week is not known, or asks nothing. */
export const nextHomePath = (progress, { hideCountdowns = false } = {}) => {
  const required = Number(progress?.required) || 0;
  if (!required) return null;
  const done = Math.min(required, Number(progress.completed) || 0);
  const days = Number(progress.daysLeft);
  const detail = progress.complete === true ? 'Done for this week'
    : progress.overdue === true ? 'Past due'
      : !hideCountdowns && progress.daysLeft != null && days > 0 ? `${plural(days, 'day', 'days')} left` : null;
  return { words: `${done} of ${required} sessions`, detail, done, of: required };
};
