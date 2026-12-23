// Is CI stuck, or only full? (scripts/ci-queue-health.mjs, docs/ci.md.)
//
// Read by JOB, never by run. On 2026-12-22 a count of runs "in progress" said
// nothing had started for 45 minutes while jobs were starting five a minute:
// a run whose jobs wait in a lane is "pending" or "queued" as a whole even
// while its other jobs run. What tells the cases apart is in the jobs:
//
//   queued       the job wants a runner and has none        (GitHub's pool)
//   pending      the job is held: a lane (concurrency), or  (our lanes)
//   / waiting    the jobs it needs have not finished
//   in_progress  a runner has it
//
// - moving:   a job started within `stallMinutes`. Full is not stuck.
// - stalled, no runner: nothing started, nothing runs, and jobs are queued.
//   GitHub is not handing out runners (an outage, or the account's limit held
//   by another repository). Nothing in this repository can fix it.
// - stalled, lanes: nothing started, nothing runs, nothing is queued, and jobs
//   are held. Every lane is held by a run that is itself waiting: ours.
// - stalled, long jobs: nothing started, but jobs still run. The pool is held
//   by jobs older than `stallMinutes` (or the plan's limit is lower than
//   thought); it clears when they end or time out.
// - idle: nothing unfinished.

const time = (text) => { const at = Date.parse(text || ''); return Number.isFinite(at) ? at : null; };

/**
 * @param {object[]} jobs  the jobs of every UNFINISHED run of ci.yml (GitHub's
 *                         job objects: status, started_at, runner_name, run_id)
 * @param {object} options { now (ms), stallMinutes = 20 }
 */
export const queueHealth = (jobs, { now, stallMinutes = 20 } = {}) => {
  const list = (Array.isArray(jobs) ? jobs : []).filter(Boolean);
  // A job has started only once a runner has it: a queued job's `started_at`
  // is when it was queued.
  const startedAt = list.filter((job) => job.runner_name && job.status !== 'queued').map((job) => time(job.started_at)).filter((at) => at !== null);
  const lastStart = startedAt.length ? Math.max(...startedAt) : null;
  const count = (...statuses) => list.filter((job) => statuses.includes(job.status)).length;
  const running = count('in_progress');
  const noRunner = count('queued');
  const held = count('pending', 'waiting', 'requested');
  const unfinished = running + noRunner + held;
  const quietMinutes = lastStart === null || !Number.isFinite(now) ? null : Math.max(0, Math.round((now - lastStart) / 60_000));
  const runsWaiting = new Set(list.filter((job) => job.status !== 'completed').map((job) => job.run_id)).size;
  const oldestQueued = list.filter((job) => job.status === 'queued').map((job) => time(job.created_at) ?? time(job.started_at)).filter((at) => at !== null).sort((a, b) => a - b)[0] ?? null;

  let verdict = 'moving';
  let cause = null;
  if (unfinished === 0) verdict = 'idle';
  else if (!Number.isFinite(now) || !(stallMinutes > 0)) { verdict = 'unknown'; cause = 'no time to compare with'; }
  else if (quietMinutes === null || quietMinutes >= stallMinutes) {
    // No job has ever started (quietMinutes null) counts only once something has waited that long.
    const waitedLongEnough = quietMinutes !== null || (oldestQueued !== null && now - oldestQueued >= stallMinutes * 60_000) || (oldestQueued === null && noRunner === 0);
    if (waitedLongEnough) {
      verdict = 'stalled';
      cause = running > 0 ? 'long jobs' : noRunner > 0 ? 'no runner' : 'lanes';
    }
  }
  return { verdict, cause, running, noRunner, held, runsWaiting, quietMinutes, lastStart: lastStart === null ? null : new Date(lastStart).toISOString() };
};

const EXPLAIN = {
  'no runner': 'Jobs are queued for a runner and none has been given one. This is GitHub\'s runner pool, not this repository\'s lanes: check githubstatus.com and the account\'s other repositories.',
  lanes: 'No job wants a runner, none runs, and jobs are held: every lane is held by a run that is itself waiting. This is our own lanes (ci.yml): cancel the holder with CI queue, and report it.',
  'long jobs': 'Jobs are running but none has started for this long: the pool is held by long jobs. It clears when they end or time out.',
};

/** One paragraph a person can act on. */
export const describeQueueHealth = (health, { stallMinutes = 20 } = {}) => {
  const counts = `${health.running} job(s) running, ${health.noRunner} queued for a runner, ${health.held} held in a lane or behind other jobs, in ${health.runsWaiting} unfinished run(s)`;
  const last = health.lastStart ? `the last job started ${health.quietMinutes} minute(s) ago (${health.lastStart})` : 'no job of these runs has started';
  if (health.verdict === 'idle') return 'CI is idle: no unfinished run.';
  if (health.verdict === 'stalled') return `CI IS STALLED (${health.cause}): ${last}, limit ${stallMinutes}. ${counts}. ${EXPLAIN[health.cause]}`;
  if (health.verdict === 'unknown') return `CI: ${counts}; ${last}.`;
  return `CI is moving: ${last}. ${counts}. Full is not stuck: runs wait their turn.`;
};
