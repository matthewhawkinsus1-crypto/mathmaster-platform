"use strict";

/*
 * SEVERAL AT ONCE, NEVER ALL AT ONCE.
 *
 * A student deletion reads and deletes thousands of documents, and a purge does it for a whole school. Each call
 * waits on the database, so one after another a purge of 200 students took most of a day (the scratch rehearsal of
 * 2026-12-23). Work whose order does not matter (documents of one kind, each on its own) runs through here.
 */

/** Runs `work` for every item, at most `limit` at a time. Waits for what has started even when one fails, then throws the first failure in the items' order. */
async function severalAtOnce(items, limit, work) {
  const list = [...items];
  const failures = [];
  let next = 0;
  const worker = async () => {
    while (next < list.length && !failures.length) {
      const index = next;
      next += 1;
      try {
        // eslint-disable-next-line no-await-in-loop
        await work(list[index], index);
      } catch (error) {
        failures.push({ index, error });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
  if (failures.length) throw failures.sort((left, right) => left.index - right.index)[0].error;
}

/** A gate: `gate(fn)` runs `fn` once fewer than `limit` others are running. For one call each, so work inside work never waits on itself. */
function newGate(limit) {
  let running = 0;
  const waiting = [];
  const release = () => {
    running -= 1;
    waiting.shift()?.();
  };
  return async (fn) => {
    while (running >= limit) await new Promise((resolve) => { waiting.push(resolve); }); // eslint-disable-line no-await-in-loop
    running += 1;
    try {
      return await fn();
    } finally {
      release();
    }
  };
}

module.exports = { severalAtOnce, newGate };
