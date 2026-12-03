// GRADE EXPORT'S LIST, BUILT BETWEEN THE TEACHER'S CLICKS.
//
// Grade Export lists every lesson of every class, and each line needs every
// student's final grade. For a teacher with 7 classes of 36 lessons that is
// 250 lessons and about 6,000 section grades: 0.6 s of work on the teacher's
// Chromebook, done in one piece each time a grade, an assignment or the
// roster changed. Nothing on the screen answered until it finished (owner,
// 2026-12-02: "everything is sluggish and unresponsive").
//
// A job here makes the same pass (gradeTransferProjection.js
// createGradeTransferProjection: the same units, in the same order, judged at
// one moment) a lesson at a time, so the screen can run a few, let the browser
// answer a click, and run a few more. `finish()` runs whatever is left at
// once: an export is never made from a list that is still being built.
//
// Pure: no clock of its own, no timers. The screen decides when to run it
// (components/teacher/useGradeTransferUnits.js).

import { createGradeTransferProjection } from './gradeTransferProjection.js';

/** Exactly equal, all the way down: plain data, as a transfer unit is. */
export const sameTransferValue = (left, right) => {
  if (Object.is(left, right)) return true;
  if (typeof left !== 'object' || typeof right !== 'object' || left === null || right === null) return false;
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  if (Array.isArray(left)) {
    if (left.length !== right.length) return false;
    for (let index = 0; index < left.length; index += 1) if (!sameTransferValue(left[index], right[index])) return false;
    return true;
  }
  // Anything that is not plain data is the same only when it is the same object.
  if (Object.getPrototypeOf(left) !== Object.prototype || Object.getPrototypeOf(right) !== Object.prototype) return false;
  const keys = Object.keys(left);
  if (keys.length !== Object.keys(right).length) return false;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(right, key) || !sameTransferValue(left[key], right[key])) return false;
  }
  return true;
};

/**
 * One pass over `options` (projectGradeTransferUnits's own).
 *
 *   previousUnits  the list this one replaces. A unit that comes out exactly
 *                  equal keeps the object it had, so a line whose grades did
 *                  not change is not drawn again.
 *   firstClassIds  classes to build first (the ones the teacher is looking
 *                  at). Only the order of the work changes, never the list.
 *
 * `step()` builds one lesson and answers whether more is left; `finish()`
 * builds the rest; `wholeClasses()` is the units of the classes finished so
 * far; `result()` is the finished list, as
 * projectGradeTransferUnits would have returned it, with `projectedAt`, the
 * moment every unit was judged at.
 */
export const createGradeTransferUnitsJob = ({ options = {}, previousUnits = [], firstClassIds = [] } = {}) => {
  const projection = createGradeTransferProjection(options);
  const { pairs } = projection;
  const first = new Set(firstClassIds || []);
  const order = pairs.map((_, index) => index);
  if (first.size) {
    // Stable: within the classes asked for first, and within the rest, the pass's own order.
    order.sort((left, right) => Number(first.has(pairs[right].classRecord.classId)) - Number(first.has(pairs[left].classRecord.classId)) || left - right);
  }
  const before = new Map((previousUnits || []).map((unit) => [unit.key, unit]));
  const units = Array.from({ length: pairs.length });
  let cursor = 0;
  const step = () => {
    if (cursor >= order.length) return false;
    const index = order[cursor];
    cursor += 1;
    const unit = projection.projectPair(pairs[index]);
    const kept = before.get(unit.key);
    units[index] = kept && sameTransferValue(kept, unit) ? kept : unit;
    return cursor < order.length;
  };
  const done = () => cursor >= order.length;
  // The classes finished so far, as the head of the list: the screen shows
  // them while the rest are built (the first time only; after that it has the
  // last finished list to show). A class part-built is not in it, and nothing
  // is when the classes are built out of the list's order.
  const wholeClasses = () => {
    if (first.size) return done() ? units.slice() : [];
    let end = cursor;
    while (end > 0 && end < pairs.length && pairs[end].classRecord === pairs[end - 1].classRecord) end -= 1;
    return units.slice(0, end);
  };
  return {
    total: pairs.length,
    built: () => cursor,
    done,
    step,
    finish: () => { while (step()) { /* every lesson left */ } },
    wholeClasses,
    result: () => {
      if (!done()) throw new Error('The grade export list is still being built.');
      return {
        authorizedClasses: projection.authorizedClasses,
        authorizedClassIds: projection.authorizedClassIds,
        units,
        projectedAt: projection.now,
      };
    },
  };
};
