"use strict";

/**
 * ONE SMALL RECORD PER SCHEDULED JOB RUN
 * (docs/plans/2026-12-22-scheduled-run-record-design.md). Behind
 * recordScheduledRuns, shipped OFF: off, a job's handler is called as before,
 * nothing is read or written, and countRun() does not even work its numbers
 * out.
 *
 * On, withEachDistrict (lib/districtRequest.js) writes `scheduledJobRuns/{id}`
 * for each district's pass: a "started" record as the pass begins (not waited
 * for), set over with the whole record when it ends, so a run killed part-way
 * leaves "started". The record is the job, the district, when it started and
 * ended, how it ended, and the numbers the job handed to countRun(). Never a
 * name, an id of a person or a record, an answer or an error's message: a
 * count is a finite number under a plain word, and an error is its code.
 *
 * A job never fails for its record, and waits for it at most
 * WRITE_WAIT_MS: a write that fails or is slow is logged and left.
 *
 * Kept KEEP_DAYS (`expireAt`, a time-to-live policy in
 * firestore.indexes.json). Read by the server and by
 * scripts/scheduled-runs-report.mjs only; the rules give a browser nothing.
 */

const { AsyncLocalStorage } = require("node:async_hooks");
const logger = require("firebase-functions/logger");

const SCHEDULED_RUN_SWITCHES = Object.freeze({ recordScheduledRuns: false });
const SCHEDULED_RUNS_COLLECTION = "scheduledJobRuns";
const KEEP_DAYS = 14;
const WRITE_WAIT_MS = 2000;

// A job's own words (no digits, so no record id can pass as one).
const COUNT_NAME = /^[a-z][A-Za-z_-]{0,40}$/;
const ERROR_CODE = /^[A-Za-z0-9_./-]{1,60}$/;

let switchesForTest = null;
const recording = () => (switchesForTest ?? SCHEDULED_RUN_SWITCHES).recordScheduledRuns === true;

/** TESTS ONLY: run as if these switches were set, until the returned function is called. */
function standInScheduledRunSwitchesForTest(switches) {
  switchesForTest = switches ? { ...SCHEDULED_RUN_SWITCHES, ...switches } : null;
  return () => { switchesForTest = null; };
}

const runs = new AsyncLocalStorage();

/**
 * Add to the running pass's counts. `numbers` is a function returning
 * { word: number }, so nothing is worked out when no run is being recorded;
 * one that throws is ignored (a count never changes what a job does).
 * `failed` or `refused` above zero makes the run "partial".
 */
function countRun(numbers) {
  const run = runs.getStore();
  if (!run) return;
  try {
    for (const [name, value] of Object.entries(numbers() ?? {})) {
      if (COUNT_NAME.test(name) && Number.isFinite(value)) run.counts[name] = (run.counts[name] ?? 0) + value;
    }
  } catch (error) {
    logger.warn("A scheduled run's counts could not be read.", { errorCode: errorCodeOf(error) });
  }
}

/** The job's feature is off for this district: the run says so. Returns nothing, so a job can `return` it. */
function runIsOff() {
  const run = runs.getStore();
  if (run) run.off = true;
}

const errorCodeOf = (error) => {
  const found = [error?.code, error?.name].map((value) => String(value ?? "")).find((value) => ERROR_CODE.test(value));
  return found ?? "unknown";
};

/** The record of one run, to be written when and as the caller says. */
async function runRecord({ job, district, startedAtMs, endedAtMs = null, outcome, counts = {}, errorCode = null }) {
  const { getFirestore, Timestamp } = require("firebase-admin/firestore");
  const { stampDistrict } = await import("../shared/districtTenancy.mjs");
  return (ref = getFirestore().collection(SCHEDULED_RUNS_COLLECTION).doc()) => ({
    ref,
    record: stampDistrict(ref, {
      job,
      district,
      startedAt: Timestamp.fromMillis(startedAtMs),
      endedAt: endedAtMs === null ? null : Timestamp.fromMillis(endedAtMs),
      durationMs: endedAtMs === null ? null : endedAtMs - startedAtMs,
      outcome,
      counts,
      errorCode,
      expireAt: Timestamp.fromMillis((endedAtMs ?? startedAtMs) + KEEP_DAYS * 24 * 60 * 60 * 1000),
    }, district),
  });
}

const notWritten = ({ job, district }, error) => logger.warn("A scheduled run's record was not written.", { job, district, errorCode: errorCodeOf(error) });

/**
 * The "started" record, sent and not waited for. A create, so one that lands
 * after the run's end has been set is refused and never covers it. Gives the
 * place the run's end is to be written, or null when there is none.
 */
async function writeStarted({ job, district, startedAtMs }) {
  try {
    const { ref, record } = (await runRecord({ job, district, startedAtMs, outcome: "started" }))();
    ref.create(record).catch((error) => {
      // ALREADY_EXISTS: the end got there first, which is as it should be.
      if (error?.code !== 6) notWritten({ job, district }, error);
    });
    return ref;
  } catch (error) {
    notWritten({ job, district }, error);
    return null;
  }
}

/** The run's whole record, over its "started" one when there is one. Waited for at most WRITE_WAIT_MS. */
async function writeRun({ ref: place = null, ...run }) {
  const { job, district } = run;
  let timer = null;
  try {
    const { ref, record } = (await runRecord({ ...run, endedAtMs: Date.now() }))(place ?? undefined);
    const written = ref.set(record);
    // Left to fail on its own if the wait ends first.
    written.catch(() => {});
    await Promise.race([
      written,
      new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(Object.assign(new Error("slow"), { code: "write-wait-ended" })), WRITE_WAIT_MS);
      }),
    ]);
  } catch (error) {
    notWritten({ job, district }, error);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Run one district's pass of `job` and record it. Settles exactly as `pass` does. */
function recordedPass({ job, district }, pass) {
  if (!recording()) return pass();
  return recordPass({ job, district }, pass);
}

async function recordPass({ job, district }, pass) {
  const run = { counts: {}, off: false };
  const startedAtMs = Date.now();
  const ref = await writeStarted({ job, district, startedAtMs });
  let result;
  try {
    result = await runs.run(run, pass);
  } catch (error) {
    await writeRun({ ref, job, district, startedAtMs, outcome: "failed", counts: run.counts, errorCode: errorCodeOf(error) });
    throw error;
  }
  const short = (run.counts.failed ?? 0) > 0 || (run.counts.refused ?? 0) > 0;
  await writeRun({ ref, job, district, startedAtMs, outcome: short ? "partial" : run.off ? "off" : "ok", counts: run.counts });
  return result;
}

/** A district the server does not know gets no pass: that is recorded too. */
async function recordRefusedPass({ job, district }) {
  if (recording()) await writeRun({ job, district, startedAtMs: Date.now(), outcome: "refused" });
}

module.exports = {
  KEEP_DAYS,
  SCHEDULED_RUNS_COLLECTION,
  SCHEDULED_RUN_SWITCHES,
  WRITE_WAIT_MS,
  countRun,
  recordRefusedPass,
  recordedPass,
  runIsOff,
  standInScheduledRunSwitchesForTest,
};
