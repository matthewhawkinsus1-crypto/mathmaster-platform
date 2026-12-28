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

/**
 * A run is that pull request's when its head branch is in this repository AND
 * one of:
 *
 * - GitHub lists the pull request's number on it. GitHub lists a number only
 *   while that pull request is OPEN.
 * - The pull request is CLOSED (`closed: true`, read from GitHub by the
 *   caller) and the run lists no pull request at all, and is on the closed
 *   pull request's own branch and head commit. Once a pull request closes,
 *   GitHub empties the list on every one of its runs (2026-12-22: all 27 runs
 *   of merged pull requests listed none, all 51 of open ones listed theirs),
 *   so the number alone can never select the runs this exists to cancel.
 *
 * A head commit alone still selects nothing: another open pull request can
 * have the same one (#740's review), and its runs list ITS number, on its own
 * branch. A fork's run is never matched; the "older than" sweep or its own
 * push clears those.
 */
const ofPullRequest = (run, { number, repo, closed, headRef, headSha }) => {
  const home = repo || run.repository?.full_name;
  const head = run.head_repository?.full_name;
  if (!home || head !== home || !Array.isArray(run.pull_requests)) return false;
  if (run.pull_requests.some((entry) => entry?.number === number)) return true;
  return closed === true
    && run.pull_requests.length === 0
    && typeof headRef === 'string' && headRef !== '' && run.head_branch === headRef
    && /^[0-9a-f]{40}$/.test(String(headSha || '')) && run.head_sha === headSha;
};

/**
 * The runs to cancel, oldest first.
 *
 * @param {object[]} runs  GitHub's workflow runs
 * @param {object} ask     one of:
 *   { pullRequest: { number, repo } }      every unfinished run of that pull request whose
 *                                          head is in `repo` (owner/name; default the run's own)
 *   { pullRequest: { ..., closed: true, headRef, headSha } }
 *                                          the same for a pull request GitHub says is closed:
 *                                          also its runs that no longer list any pull request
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

/**
 * The branches, in this repository, of unfinished pull-request runs that list
 * no pull request: the only runs a CLOSED pull request can have left behind
 * (an open pull request's runs list it). Each is then asked about, below.
 */
export const unlistedBranches = (runs, { repo } = {}) => [...new Set((Array.isArray(runs) ? runs : [])
  .filter(cancellable)
  .filter((run) => Array.isArray(run.pull_requests) && run.pull_requests.length === 0
    && Boolean(repo || run.repository?.full_name) && run.head_repository?.full_name === (repo || run.repository?.full_name)
    && typeof run.head_branch === 'string' && run.head_branch !== '')
  .map((run) => run.head_branch))].sort();

/**
 * From GitHub's list of one branch's pull requests (open and closed): the
 * closed ones into `base` from this repository, each as an `ask.pullRequest`
 * for runsToCancel. NONE if any pull request from that branch into `base` is
 * open: its runs are wanted, and a run of the branch could be its.
 */
export const closedPullRequests = (pulls, { repo, headRef, base = 'main' } = {}) => {
  if (!repo || typeof headRef !== 'string' || headRef === '') return [];
  const ofBranch = (Array.isArray(pulls) ? pulls : []).filter((pull) => pull && Number.isInteger(pull.number)
    && pull.base?.ref === base && pull.head?.ref === headRef && pull.head?.repo?.full_name === repo);
  if (ofBranch.some((pull) => pull.state !== 'closed')) return [];
  return ofBranch.map((pull) => ({ number: pull.number, repo, closed: true, headRef, headSha: pull.head.sha }));
};
