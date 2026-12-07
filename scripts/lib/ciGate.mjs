// The verdict of .github/workflows/ci.yml's "CI gate", the one check branch
// protection requires.
//
// It reads `needs` (every job the gate waited on, with its result) and the
// plan the changed-areas job made (scripts/lib/ciAreas.mjs: which of those
// jobs this run had to call). A job the plan called must have SUCCEEDED: if
// it was skipped, cancelled or failed, the gate fails. A job the plan did not
// call must have been skipped. So "skipped" passes only where the plan says
// the change cannot reach the workflow, or (on a draft pull request) that it
// waits for "ready for review"; it never stands in for a check that should
// have run.
//
// On anything but a pull request the plan is not trusted at all: every job
// must have succeeded. A push to main passes only when every workflow ran and
// passed, whatever the plan said.
//
// If the changed-areas job did not succeed, or its plan cannot be read, no
// workflow can be shown to have run where it should, so that fails the gate.
// The gate runs even when the run is cancelled (`if: always()`), and then fails.

/**
 * @param {object} needs  ci.yml's `toJSON(needs)`, parsed
 * @param {object} run
 * @param {string} run.event  github.event_name, from the workflow itself
 * @param {object|null} run.plan  { tier, required: string[] } from the changed-areas job
 */
export const gateVerdict = (needs = {}, { event = '', plan = null } = {}) => {
  const rows = Object.entries(needs).map(([job, value]) => ({ job, result: value?.result ?? 'unknown' }));
  const called = rows.filter(({ job }) => job !== 'changes');
  const problems = [];
  if (needs.changes?.result !== 'success') {
    problems.push(`changes: ${needs.changes?.result ?? 'missing'} — which workflows had to run is unknown`);
  }

  if (event !== 'pull_request') {
    // Main, and a run by hand: everything, with nothing skipped.
    called.filter(({ result }) => result !== 'success')
      .forEach(({ job, result }) => problems.push(`${job}: ${result} — every workflow must pass on ${event || 'a run that is not a pull request'}`));
  } else {
    const required = Array.isArray(plan?.required) ? plan.required : null;
    if (!required) {
      problems.push('the plan of which workflows had to run is missing or unreadable');
    } else {
      required.filter((job) => !(job in needs)).forEach((job) => problems.push(`${job}: had to run, and the gate does not wait on it`));
      called.forEach(({ job, result }) => {
        const mustRun = required.includes(job);
        if (mustRun && result !== 'success') problems.push(`${job}: ${result}${result === 'skipped' ? ' — it had to run for this change' : ''}`);
        if (!mustRun && result !== 'skipped') problems.push(`${job}: ${result} — the plan did not call it`);
      });
    }
  }
  if (!called.some(({ result }) => result === 'success')) problems.push('no workflow ran at all');
  return { ok: problems.length === 0, rows, problems };
};
