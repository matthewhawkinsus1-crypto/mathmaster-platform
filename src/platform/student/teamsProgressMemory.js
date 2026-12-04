/*
 * "UP 4 SINCE MONDAY": WHAT CHANGED SINCE THE STUDENT LAST LOOKED.
 *
 * "My TEAMS grade" says where a student stands and what to do next. It never
 * said that anything had got better. A student who did a step yesterday and
 * comes back today should be told so, in one short line.
 *
 * THE MEMORY IS ON THE DEVICE, AND NOWHERE ELSE (owner, plan question 19).
 * Nothing is sent to or stored on the server. One small record per student,
 * class and marking period, in the browser's own storage:
 *
 *   the TEAMS average and when TEAMS was read, for the read on screen; the
 *   average today's rise is measured from; the steps that were listed, each
 *   with the grades it could raise and their scores then; and the steps
 *   confirmed finished today.
 *
 * Numbers, dates, and the titles of the class's own work (so a finished step
 * can be named). No student name. The record's key holds the student's id,
 * so two students who share a Chromebook never read each other's.
 *
 * WHAT IT SAYS, AND WHEN IT SAYS NOTHING. Prefer no line to a wrong one.
 *
 *   up     The average TEAMS shows is higher than at the read the student saw
 *          before this one: "Up 4 since Monday. Nice work." Lower or the same:
 *          nothing. It is never about a fall.
 *   done   A step that was listed last time is gone, and the grades it could
 *          raise are higher now than they were then. A step also leaves the
 *          list when its work closes undone, so "gone" alone is never enough:
 *          at least one of its grades rose, none fell, and neither the
 *          average nor the projected average fell.
 *
 * A line is said on the day the change was first seen, however often the
 * screen is drawn or reloaded that day, and not after. What the day has to
 * celebrate is kept apart from what the next answer is compared with: the
 * average the day began from, and the steps confirmed finished that day. So
 * a second read of TEAMS that afternoon, or a change to some other step,
 * takes nothing back. A rise is always measured from where the day began,
 * and if the average falls back to it, or a finished step is listed again,
 * the line goes.
 *
 * Nothing is compared across marking periods (each has its own record), with
 * a class that has no marking period or no read time, or with a record that
 * does not read back whole. Storage that is missing, full or blocked changes
 * nothing but the lines: the page draws as it did.
 *
 * It computes no grade. Every number is one the server sent.
 *
 * Pure: no React, no storage or clock of its own. Both are handed in.
 */

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

export const TEAMS_PROGRESS_VERSION = 1;
/** How many finished steps are named before "+N more". */
export const TEAMS_DONE_SHOWN = 3;
// Enough for every step a class answers (12, and any more a goal names).
const STEPS_KEPT = 30;

const pad = (value) => String(value).padStart(2, '0');
/** The student's own calendar day, "2026-12-04". */
export const localDayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const dayOf = (key) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(key));
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12) : null;
};
const daysBetween = (earlier, later) => Math.round((later.getTime() - earlier.getTime()) / 86400000);

/**
 * "Closes today" or "Closes tomorrow" for a step's closing day, on the
 * student's own calendar; "Past due" for a day already gone (the server lists
 * no such step, review of #686, but a step is never shown as "Closes Nov 28"
 * after Nov 28); null for any other day, or none.
 */
export const closingSoonWords = (closes, { now = new Date() } = {}) => {
  const day = dayOf(closes);
  if (!day) return null;
  const ahead = daysBetween(dayOf(localDayKey(now)), day);
  if (ahead === 0) return 'Closes today';
  if (ahead === 1) return 'Closes tomorrow';
  if (ahead < 0) return 'Past due';
  return null;
};

/** Where one student's record for one class and marking period is kept, or null. */
export const teamsProgressKey = ({ studentId, classId, markingPeriod } = {}) => {
  const parts = [studentId, classId, markingPeriod].map(clean);
  // (The prefix is what ending a session clears: src/auth/deviceProgressStorage.js.)
  return parts.every(Boolean) ? `mm-teams-progress|${parts.map(encodeURIComponent).join('|')}` : null;
};

// The day the student last saw a number, said the way a student would.
const sinceWords = (on, now) => {
  const day = dayOf(on);
  const today = dayOf(localDayKey(now));
  if (!day) return 'you last looked';
  const ago = daysBetween(day, today);
  if (ago <= 0) return 'earlier today';
  if (ago === 1) return 'yesterday';
  if (ago < 7) return day.toLocaleDateString([], { weekday: 'long' });
  return day.toLocaleDateString([], { month: 'short', day: 'numeric', ...(day.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}) });
};

const number = (value) => String(Math.round(value * 10) / 10);

/**
 * What one class's answer holds that is worth remembering: the read, the two
 * averages, and each step with the grades it could raise and their scores
 * now. Null when there is nothing to hang a memory on.
 *
 * @param {object} classGrades  one entry of normalizeMyTeamsGrades(...).classes
 */
export const teamsProgressSnapshot = (classGrades) => {
  const asOf = clean(classGrades?.asOf);
  if (!isObject(classGrades) || !asOf || !Number.isFinite(Date.parse(asOf))) return null;
  const scoreOf = new Map(list(classGrades.items).map((item) => [item.key, finite(item.score)]));
  const steps = list(classGrades.next?.moves).slice(0, STEPS_KEPT).map((move) => {
    const key = clean(move?.key);
    const raises = list(move?.raises).map((raise) => {
      const raiseKey = clean(raise?.key);
      // What counts for it now: its score, or what the server says it is
      // worth if nothing more is done (0 for open work with nothing answered).
      const score = scoreOf.get(raiseKey) ?? finite(raise?.from);
      return raiseKey && score !== null ? { key: raiseKey, name: clean(raise.name), score } : null;
    });
    // A step is remembered whole or not at all: every grade it could raise.
    return key && raises.length && raises.every(Boolean) ? { key, label: clean(move.label) || 'Assignment', raises } : null;
  }).filter(Boolean);
  return {
    asOf,
    average: finite(classGrades.average),
    projected: classGrades.projected?.shown === true ? finite(classGrades.projected.value) : null,
    steps,
  };
};

// A stored record, read back whole or not at all.
const readOf = (value) => {
  const asOf = clean(value?.asOf);
  const average = finite(value?.average);
  return asOf && Number.isFinite(Date.parse(asOf)) && average !== null && dayOf(value.on) ? { asOf, average, on: value.on } : null;
};
const listedOf = (value) => {
  if (!isObject(value) || typeof value.mark !== 'string') return null;
  const steps = list(value.steps).map((step) => {
    const raises = list(step?.raises).map((raise) => (clean(raise?.key) && finite(raise?.score) !== null ? { key: clean(raise.key), name: clean(raise.name), score: raise.score } : null));
    return clean(step?.key) && raises.length && raises.every(Boolean) ? { key: clean(step.key), label: clean(step.label) || 'Assignment', raises } : null;
  });
  if (!steps.every(Boolean)) return null;
  return { mark: value.mark, average: finite(value.average), projected: finite(value.projected), steps };
};
// Where a day's rise is measured from: the average at the read seen before
// that day's first new read, and the day that average was last seen.
const baseOf = (value) => (dayOf(value?.day) && finite(value?.average) !== null && dayOf(value?.since)
  ? { day: value.day, average: value.average, since: value.since } : null);
// The steps confirmed finished on one day.
const finishedOf = (value) => {
  const steps = list(value?.steps).map((step) => (clean(step?.key) && clean(step?.label) ? { key: clean(step.key), label: clean(step.label) } : null));
  return dayOf(value?.day) && steps.every(Boolean) ? { day: value.day, steps } : null;
};
const memoryOf = (value) => {
  if (!isObject(value) || value.v !== TEAMS_PROGRESS_VERSION) return {};
  const read = readOf(value.read);
  const listed = listedOf(value.listed);
  return { read, base: read ? baseOf(value.base) : null, listed, finished: listed ? finishedOf(value.finished) : null };
};

// The grade a step could raise, as the answer on screen holds it. A lesson's
// grade changes its key when it reaches TEAMS, so its name is the second way
// to find it, and only when exactly one grade has that name.
const scoreNow = (raise, items) => {
  const byKey = items.find((item) => item.key === raise.key);
  if (byKey) return finite(byKey.score);
  const byName = raise.name ? items.filter((item) => item.name === raise.name) : [];
  return byName.length === 1 ? finite(byName[0].score) : null;
};

// Neither average fell, and neither went missing, between two answers.
const heldUp = (before, snapshot) => !(
  (before.average !== null && (snapshot.average === null || snapshot.average < before.average))
  || (before.projected !== null && (snapshot.projected === null || snapshot.projected < before.projected)));

// The steps that were listed before and are finished now, by the rule above.
const finishedSteps = (before, snapshot, classGrades) => {
  if (!heldUp(before, snapshot)) return [];
  const listedNow = new Set(snapshot.steps.map((step) => step.key));
  const items = list(classGrades.items);
  return before.steps.filter((step) => {
    if (listedNow.has(step.key)) return false;
    const changes = step.raises.map((raise) => {
      const score = scoreNow(raise, items);
      return score === null ? null : score - raise.score;
    });
    // Every grade found, none lower, at least one higher.
    return changes.every((change) => change !== null && change >= 0) && changes.some((change) => change > 0);
  }).map((step) => ({ key: step.key, label: step.label }));
};

const doneWords = (labels) => {
  if (!labels.length) return null;
  const shown = labels.slice(0, TEAMS_DONE_SHOWN);
  const more = labels.length - shown.length;
  return { labels: shown, more, line: `Done since last time: ${shown.join(', ')}${more ? `, +${more} more` : ''}` };
};

/**
 * What to say about one class's answer given what was remembered, and what to
 * remember next. Reads and writes nothing.
 *
 * @returns {{ up: { points, line } | null, done: { labels, more, line } | null, memory: object | null }}
 *   `memory` is the record to keep, or null when there is nothing to keep.
 */
export const describeTeamsProgress = (stored, classGrades, { now = new Date() } = {}) => {
  const snapshot = teamsProgressSnapshot(classGrades);
  if (!snapshot) return { up: null, done: null, memory: null };
  const today = localDayKey(now);
  const memory = memoryOf(stored);

  // THE AVERAGE, read by read. A read with no average is not remembered.
  let { read = null, base = null } = memory;
  let comparable = false;
  if (snapshot.average !== null) {
    const at = Date.parse(snapshot.asOf);
    if (!read) {
      read = { asOf: snapshot.asOf, average: snapshot.average, on: today };
      base = null;
    } else if (at === Date.parse(read.asOf)) {
      // The same read, seen again: only the day it was last seen moves.
      read = { ...read, average: snapshot.average, on: today };
      comparable = true;
    } else if (at > Date.parse(read.asOf)) {
      // The day's first new read fixes where the day began. A second new
      // read that day is measured from the same place, not from the first.
      if (!base || base.day !== today) base = { day: today, average: read.average, since: read.on };
      read = { asOf: snapshot.asOf, average: snapshot.average, on: today };
      comparable = true;
    }
    // (An answer older than the one remembered is left alone, and said nothing about.)
  }
  const rise = comparable && base && base.day === today ? Math.round((snapshot.average - base.average) * 10) / 10 : 0;
  const up = rise > 0 ? { points: rise, line: `Up ${number(rise)} since ${sinceWords(base.since, now)}. Nice work.` } : null;

  // THE STEPS, visit by visit: they can change between two reads of TEAMS.
  let { listed = null, finished = null } = memory;
  // Only today's finished steps are still news.
  let steps = finished && finished.day === today ? finished.steps : [];
  const mark = JSON.stringify([snapshot.asOf, snapshot.average, snapshot.projected, snapshot.steps]);
  if (listed && listed.mark !== mark) {
    // A fall since the last answer: nothing is celebrated, today's list included.
    if (!heldUp(listed, snapshot)) steps = [];
    const known = new Set(steps.map((step) => step.key));
    steps = [...steps, ...finishedSteps(listed, snapshot, classGrades).filter((step) => !known.has(step.key))];
  }
  if (!listed || listed.mark !== mark) listed = { mark, average: snapshot.average, projected: snapshot.projected, steps: snapshot.steps };
  // A step that is listed again was not finished after all.
  const listedNow = new Set(snapshot.steps.map((step) => step.key));
  steps = steps.filter((step) => !listedNow.has(step.key));
  finished = steps.length ? { day: today, steps } : null;
  const done = doneWords(steps.map((step) => step.label));

  return { up, done, memory: { v: TEAMS_PROGRESS_VERSION, read, base, listed, finished } };
};

/**
 * Read what was remembered for this student and class, say what changed, and
 * remember what is on screen now. `storage` is the browser's localStorage or
 * anything with getItem and setItem; one that is missing or throws is the
 * same as an empty one. Calling it again with the same answer says the same
 * and writes nothing.
 *
 * @returns {{ up: object | null, done: object | null }}
 */
export const rememberTeamsProgress = ({ studentId, classGrades, storage = null, now = new Date() } = {}) => {
  const nothing = { up: null, done: null };
  const key = teamsProgressKey({ studentId, classId: classGrades?.classId, markingPeriod: classGrades?.markingPeriod });
  if (!key) return nothing;
  let text = null;
  let stored = null;
  try {
    text = storage.getItem(key);
    stored = text ? JSON.parse(text) : null;
  } catch {
    // Unreadable is unknown: nothing is compared, and nothing is claimed.
    if (text === null) return nothing;
    stored = null;
  }
  const { up, done, memory } = describeTeamsProgress(stored, classGrades, { now });
  if (memory) {
    const next = JSON.stringify(memory);
    if (next !== text) {
      try { storage.setItem(key, next); } catch { /* a convenience only */ }
    }
  }
  return { up, done };
};

/** What the card draws: the average's line is a number, so "Hide grade" hides it. */
export const teamsProgressShown = (progress, { hidden = false } = {}) => ({
  up: hidden ? null : progress?.up || null,
  done: progress?.done || null,
});
