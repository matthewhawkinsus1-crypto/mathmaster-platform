/**
 * CLOSING A LAUNCH SCENARIO: the host console, every device's listeners (and
 * proof they all closed), then the worker farm, WHATEVER failed before it.
 *
 * The farm is closed in every case. Its workers are threads, and a thread left
 * running keeps the process alive, so a failing assertion ahead of it used to
 * leave the whole certification hanging instead of reporting (CI08, A2-138).
 *
 * Which failure is reported. A scenario that already failed (`failure`, for
 * example the named transport fault from whileTransportHolds) keeps its own
 * failure. A close that then also fails, such as listeners still open, is
 * attached to it, not put in its place. In the Graph the Line launch
 * certification on 22 Dec 2026 (00:10:53 UTC), a Listen stream died 3.2 s
 * into Sprint. The named fault was raised, then the close's "4 !== 0"
 * replaced it, so the run read as a listener leak. A scenario that passed and
 * then leaves a listener open still fails, on the listener check, as before.
 *
 * The listener check names what is still open: each listener's kind, device,
 * path, when it was opened, and whether its device had already been shut down
 * by then (liveChallengeSimStudent.mjs, openListenerList).
 */
import assert from 'node:assert/strict';

const SHOWN = 20;

/** The open listeners, one line each, for a failure message. */
export const describeOpenListeners = (list) => {
  if (!Array.isArray(list) || !list.length) return 'none named';
  const lines = list.slice(0, SHOWN).map((entry) => {
    const opened = Number.isFinite(entry?.openedAtMs) ? new Date(entry.openedAtMs).toISOString() : 'at an unknown time';
    return `${entry?.kind} ${entry?.path} (device ${entry?.studentId}, opened ${opened}${entry?.openedAfterShutdown ? ', AFTER its device was shut down' : ''})`;
  });
  if (list.length > SHOWN) lines.push(`and ${list.length - SHOWN} more`);
  return lines.join('; ');
};

/** The listener check: throws, naming what is open, unless every listener a device opened was closed. */
export const assertListenersClosed = async (farm, label) => {
  const census = await farm.listeners();
  if (census.total === 0) return;
  let named;
  try {
    named = describeOpenListeners(await farm.openListenerList());
  } catch (error) {
    named = `(could not list them: ${error?.message || error})`;
  }
  assert.equal(census.total, 0, `${label}: every listener a device opened was closed. Still open: ${named}`);
};

/**
 * Close a scenario. `failure` is the scenario's own error, if it failed. The
 * close's failure is then attached to it (as `failure.closeFailure`, and in its
 * message), and the scenario's own error is the one the test reports.
 */
export const closeScenario = async ({ host = null, farm, label, failure = null }) => {
  try {
    await host?.close();
    await farm.shutdown();
    await assertListenersClosed(farm, label);
  } catch (closeFailure) {
    if (!failure) throw closeFailure;
    failure.closeFailure = closeFailure;
    if (failure instanceof Error) {
      failure.message = `${failure.message}\n  (and while closing the scenario: ${closeFailure?.message || closeFailure})`;
    }
  } finally {
    await farm.close();
  }
};
