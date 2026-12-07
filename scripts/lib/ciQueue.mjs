// Which runs of .github/workflows/ci.yml may be cancelled to clear the queue
// (.github/workflows/ci-queue.yml, scripts/ci-cancel-pr-runs.mjs, docs/ci.md).
//
// Only a pull request's run, and only one that has not finished. A run for a
// push to main is what every deploy waits for
// (scripts/check-deploy-provenance.mjs): nothing here can select one, whatever
// it is asked. Nightly and on-demand runs are other events and other
// workflows, and are never selected either.

import { CI_WORKFLOW } from './ciGateStatus.mjs';

/** The statuses GitHub gives a run that has not finished. */
export const UNFINISHED = ['queued', 'in_progress', 'waiting', 'pending', 'requested'];

/** A pull request's unfinished run of ci.yml: the only kind that may be cancelled. */
export const cancellable = (run) => Boolean(run)
  && run.path === CI_WORKFLOW
  && run.event === 'pull_request'
  && UNFINISHED.includes(run.status);

const ofPullRequest = (run, { number, headSha }) => (Array.isArray(run.pull_requests) && run.pull_requests.some((entry) => entry?.number === number))
  // A pull request from a fork is not listed on its runs: its head commit is.
  || (Boolean(headSha) && run.head_sha === headSha);

/**
 * The runs to cancel, oldest first.
 *
 * @param {object[]} runs  GitHub's workflow runs
 * @param {object} ask     one of:
 *   { pullRequest: { number, headSha } }   every unfinished run of that pull request
 *   { olderThanMinutes, now }              every unfinished pull-request run created at least that long ago
 */
export const runsToCancel = (runs, ask = {}) => {
  const candidates = (Array.isArray(runs) ? runs : []).filter(cancellable);
  let chosen = [];
  if (ask.pullRequest && Number.isInteger(ask.pullRequest.number)) {
    chosen = candidates.filter((run) => ofPullRequest(run, ask.pullRequest));
  } else if (Number.isFinite(ask.olderThanMinutes) && ask.olderThanMinutes >= 0 && Number.isFinite(ask.now)) {
    const before = ask.now - ask.olderThanMinutes * 60_000;
    chosen = candidates.filter((run) => Date.parse(run.created_at) <= before);
  }
  return chosen.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
};
