// The TEAMS sync on a timer (owner, 2026-11-28): every 30 minutes from 6 am
// to 10 pm Central, in the background, whenever Chrome is open with TEAMS
// signed in and MathMaster open. Pure: background.js gives it the clock, the
// MathMaster bridge and the TEAMS adapter.
//
// The server publishes every linked class's grades every 30 minutes over the
// same hours (functions/lib/teamsSyncScheduledTargets.js), so a timed run
// never publishes: it applies what MathMaster last published. It runs five
// minutes after each publish (:05 and :35).
//
// A run is skipped, and says why, when the timer is off, outside the hours,
// something else is using TEAMS (lib/lock.js), MathMaster or TEAMS is not
// open, the teacher is looking at the TEAMS tab (a run would navigate it under
// them), or what they left there must not be left: a class roster, unsaved
// changes, an open import. The last three are asked again before each class.
// The next run tries again.

import { runTeamsSync } from './runner.js';

export const TEAMS_TIMER = Object.freeze({
  timeZone: 'America/Chicago',
  startHour: 6,
  endHour: 22,
  periodMinutes: 30,
  offsetMinutes: 5,
});

const partsAt = (nowMs, timeZone) => Object.fromEntries(new Intl.DateTimeFormat('en-US', {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).formatToParts(new Date(nowMs)).filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));

/** Whether a timed run may start at `nowMs`: inside 6 am–10 pm in the school's zone. */
export const withinSyncHours = (nowMs, timer = TEAMS_TIMER) => {
  const { hour } = partsAt(nowMs, timer.timeZone);
  return hour >= timer.startHour && hour < timer.endHour;
};

/** The next :05 or :35 after `nowMs` (the alarm's first run; it then repeats every 30 minutes). */
export const nextSyncAt = (nowMs, timer = TEAMS_TIMER) => {
  const minute = 60 * 1000;
  const period = timer.periodMinutes * minute;
  const start = Math.floor(nowMs / period) * period + timer.offsetMinutes * minute;
  return start > nowMs ? start : start + period;
};

/** Why a timed run should not start now, or null. `busy`: something holds TEAMS (lib/lock.js). */
export const skipReason = ({ enabled, nowMs, busy = false, timer = TEAMS_TIMER }) => {
  if (!enabled) return 'Automatic sync is off.';
  if (!withinSyncHours(nowMs, timer)) return 'Outside 6 am–10 pm.';
  if (busy) return 'Another sync or attendance read is still running.';
  return null;
};

/**
 * Why a run nobody is watching must leave this TEAMS tab alone, or null.
 * `state` is what chromeTabs.js's teamsTabState read (null while it loads);
 * `inUse`: the teacher is looking at it. Anything not known to be safe to
 * leave is left alone.
 */
export const whyNotTeams = ({ state, inUse = false }) => {
  if (inUse) return 'You were using the TEAMS tab, so it was left alone.';
  const { grading, attendance } = state || {};
  if (!grading?.page || !attendance?.page) return 'TEAMS was still loading a page.';
  if (grading.page === 'signin' || attendance.page === 'signin') return 'TEAMS is signed out.';
  if (attendance.page === 'roster') return 'A class roster is open in TEAMS, so it was left alone.';
  if (attendance.unsaved !== false) return 'TEAMS has unsaved changes, so it was left alone.';
  if (grading.importOpen) return 'An import is open in TEAMS, so it was left alone.';
  if (!['sections', 'gradebook', 'assignments'].includes(grading.page)) return 'TEAMS is not on "Enter Classroom Grading".';
  return null;
};

// TEAMS cannot be used until the teacher acts: stop the whole run.
const TEAMS_UNUSABLE = /signed out|Open TEAMS on|did not finish loading/i;

/**
 * One timed run over every linked class. `bridge` is MathMaster's
 * window.mathmasterTeamsSync (listClasses, step); `teams` the TEAMS adapter.
 * `unattended`: the timer, with nobody watching. MathMaster then leaves a
 * Remove from TEAMS for a run the teacher starts (Run now), since the teacher
 * deletes the row with TEAMS's own Delete.
 * `mayContinue()` is asked before each class: why not, or null.
 * Returns { status: 'ran' | 'nothingLinked', results: [{ classId, label,
 * status, applied, failed, reason }], stopped? }.
 */
export const runTimedTeamsSync = async ({ bridge, teams, runnerId, log = () => {}, wait, unattended = false, mayContinue = async () => null }) => {
  const linked = (await bridge.listClasses()).filter((entry) => entry.sections?.length);
  if (!linked.length) {
    log('No class is linked to a TEAMS section yet.');
    return { status: 'nothingLinked', results: [] };
  }
  const results = [];
  for (const entry of linked) {
    // eslint-disable-next-line no-await-in-loop
    const stopped = await mayContinue();
    if (stopped) {
      log(`Stopped before ${entry.label}. ${stopped}`);
      return { status: 'ran', results, stopped };
    }
    const base = { classId: entry.classId, label: entry.label };
    if (!Number(entry.targetCount)) {
      results.push({ ...base, status: 'noGrades', applied: 0, failed: 0, reason: 'MathMaster has published no grades for this class yet.' });
      continue;
    }
    try {
      // eslint-disable-next-line no-await-in-loop
      const result = await runTeamsSync({
        mathmaster: { step: (payload) => bridge.step({ classId: entry.classId, runnerId, ...payload, ...(unattended ? { unattended: true } : {}) }) },
        teams,
        sections: entry.sections.map((section) => section.sectionRef),
        log: (line) => log(`${entry.label}: ${line}`),
        ...(wait ? { wait } : {}),
      });
      results.push({ ...base, status: result.status, applied: result.applied, failed: result.failed, reason: '' });
    } catch (error) {
      const reason = String(error?.message || error).slice(0, 240);
      results.push({ ...base, status: 'stopped', applied: 0, failed: 0, reason });
      log(`${entry.label}: stopped. ${reason}`);
      if (TEAMS_UNUSABLE.test(reason)) break;
    }
  }
  return { status: 'ran', results };
};

/** One line for the extension page: what the last run did. */
export const describeRun = (run) => {
  if (!run) return 'No automatic sync has run yet.';
  const at = new Date(run.at).toLocaleString();
  if (run.skipped) return `${at}: skipped. ${run.skipped}`;
  if (run.error) return `${at}: stopped. ${run.error}`;
  if (run.status === 'nothingLinked') return `${at}: no class is linked to TEAMS yet.`;
  const results = run.results || [];
  const done = results.filter((result) => result.status === 'done').length;
  const changes = results.reduce((sum, result) => sum + (Number(result.applied) || 0), 0);
  const trouble = results.filter((result) => !['done', 'noGrades', 'needsMatching'].includes(result.status));
  const matching = results.filter((result) => result.status === 'needsMatching').length;
  return [
    // Not "in step": a class whose teacher chose lessons is synced for those only.
    `${at}: ${done} of ${results.length} class${results.length === 1 ? '' : 'es'} synced, ${changes} change${changes === 1 ? '' : 's'} made`,
    trouble.length ? `; ${trouble.length} need${trouble.length === 1 ? 's' : ''} a look` : '',
    matching ? `; ${matching} need${matching === 1 ? 's' : ''} "Match lessons to assignments already in TEAMS" in Grade Export first` : '',
    run.stopped ? `; then stopped. ${run.stopped}` : '.',
  ].join('');
};
