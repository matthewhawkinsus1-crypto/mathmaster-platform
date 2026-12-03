import { useCallback, useEffect, useRef, useState } from 'react';
import { createGradeTransferUnitsJob } from '../../platform/gradeTransfer/gradeTransferUnitsJob.js';

/*
 * Grade Export's list of units, kept current without stopping the screen.
 *
 * `options` is projectGradeTransferUnits's own argument, the SAME object until
 * one of its records changes (the caller memoizes it); null means "not yet"
 * (the export history has not loaded). Each change starts a pass
 * (gradeTransferUnitsJob.js) that runs a few lessons at a time while the
 * browser is idle. A pass that has started is finished and shown before the
 * next begins, so a class at work, whose grades change every few seconds,
 * cannot hold the list back for ever. While the screen is showing, a new pass
 * is also made once a minute: a lesson's deadline passes without any record
 * changing.
 *
 * Returns { units, projectedAt, built, firstClasses, pending, ensureCurrent }:
 *
 *   units, projectedAt  the last finished list and the moment it was judged at
 *   built               a list has been finished at least once
 *   firstClasses        until then: the units of the classes finished so far,
 *                       so the screen lists each class as soon as it is ready
 *                       instead of nothing until the last one is. Only for
 *                       showing: nothing is exported or sent from it.
 *   pending             a newer list is being built
 *   ensureCurrent()     finishes the list for the records as they are NOW, in
 *                       one piece, and returns it. Everything that makes a
 *                       file calls it first, so a file is never made from a
 *                       list a moment old.
 */
const SLICE_MS = 10;
const LONG_SLICE_MS = 40;
const REFRESH_MS = 60 * 1000;
const EMPTY = Object.freeze({ units: [], projectedAt: 0 });

const whenIdle = (run) => {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, { timeout: 200 });
    return () => window.cancelIdleCallback(handle);
  }
  const handle = setTimeout(() => run(null), 0);
  return () => clearTimeout(handle);
};

export default function useGradeTransferUnits(options) {
  const [list, setList] = useState(EMPTY);
  // The records `list` was built from, and the pass under way (if any).
  const shown = useRef({ options: null, list: EMPTY });
  const running = useRef(null);
  const wanted = useRef(options);
  wanted.current = options;
  const [pending, setPending] = useState(false);
  const [firstClasses, setFirstClasses] = useState(EMPTY.units);
  const [minute, setMinute] = useState(0);
  const cancelIdle = useRef(() => {});

  const publish = useCallback((job, from) => {
    const result = job.result();
    const next = { units: result.units, projectedAt: result.projectedAt };
    shown.current = { options: from, list: next };
    running.current = null;
    setList(next);
    return next;
  }, []);

  const pump = useCallback(() => {
    cancelIdle.current();
    const work = (deadline) => {
      const current = running.current;
      if (!current) return;
      const started = performance.now();
      // A few lessons, then the browser gets its turn: as long as the browser
      // says it has nothing else to do (never over LONG_SLICE_MS, so a click
      // waits less than a blink), and one short slice when it gave no such word.
      const idle = deadline && typeof deadline.timeRemaining === 'function' && !deadline.didTimeout ? deadline.timeRemaining() - 2 : 0;
      const budget = Math.max(SLICE_MS, Math.min(LONG_SLICE_MS, idle));
      while (!current.job.done()) {
        current.job.step();
        if (performance.now() - started >= budget) break;
      }
      if (!current.job.done()) {
        // The first list: each class is shown as soon as it is whole.
        if (shown.current.options === null) {
          const ready = current.job.wholeClasses();
          setFirstClasses((before) => (before.length === ready.length ? before : ready));
        }
        cancelIdle.current = whenIdle(work);
        return;
      }
      publish(current.job, current.options);
      // The records changed while this pass ran: the next one starts now.
      if (wanted.current && wanted.current !== current.options) {
        running.current = { options: wanted.current, job: createGradeTransferUnitsJob({ options: wanted.current, previousUnits: shown.current.list.units }) };
        cancelIdle.current = whenIdle(work);
      } else {
        setPending(false);
      }
    };
    cancelIdle.current = whenIdle(work);
  }, [publish]);

  useEffect(() => {
    if (!options) return;
    // A pass under way is finished first (see above); it starts the next itself.
    if (running.current) { setPending(true); return; }
    running.current = { options, job: createGradeTransferUnitsJob({ options, previousUnits: shown.current.list.units }) };
    setPending(true);
    pump();
  }, [options, minute, pump]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') setMinute((value) => value + 1);
    }, REFRESH_MS);
    return () => { clearInterval(timer); cancelIdle.current(); running.current = null; };
  }, []);

  const ensureCurrent = useCallback(() => {
    const now = wanted.current;
    if (!now) return shown.current.list;
    if (running.current && running.current.options === now) {
      cancelIdle.current();
      running.current.job.finish();
      const next = publish(running.current.job, now);
      setPending(false);
      return next;
    }
    if (!running.current && shown.current.options === now) return shown.current.list;
    // The list on screen (or the pass under way) is of older records.
    cancelIdle.current();
    const job = createGradeTransferUnitsJob({ options: now, previousUnits: shown.current.list.units });
    job.finish();
    const next = publish(job, now);
    setPending(false);
    return next;
  }, [publish]);

  const built = shown.current.options !== null;
  return { units: list.units, projectedAt: list.projectedAt, built, firstClasses: built ? EMPTY.units : firstClasses, pending, ensureCurrent };
}
