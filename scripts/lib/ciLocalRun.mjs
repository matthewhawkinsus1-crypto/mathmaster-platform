// Running a planned job list the way CI runs a job's steps (scripts/lib/ciLocalPlan.mjs
// makes the plan; scripts/run-ci-plan-locally.mjs is the command).
//
// CI's rules for the steps of one job, kept here: a step runs only while every step
// before it passed, except a step whose `if:` does not need that (`!cancelled()`,
// `always()`, `failure()`); a failed step does not stop the other jobs, and the run
// is red if any job is. Jobs run one after another here, where CI runs them side by
// side; nothing else about a job changes.
//
// `run` is given each step and answers { code, ms }; it is the only thing that touches
// the machine, so a test can stand in for it.

/**
 * Run `jobs` (planWorkflow's rows). `onStep(job, step, state)` is told what happens,
 * where state is 'run', 'passed', 'failed', 'not-run' (a step before it failed) or
 * the step's own kind ('setup', 'skip', 'ci-only', 'not-here': the guard would refuse it here, ciGuardedSteps.mjs).
 */
export const executeJobs = async (jobs, run, onStep = () => {}) => {
  const results = [];
  for (const job of jobs) {
    const outcome = { job, steps: [], result: 'passed' };
    if (job.ciOnly) {
      outcome.result = 'ci-only';
      results.push(outcome);
      continue;
    }
    let failed = false;
    for (const step of job.steps) {
      if (step.kind !== 'run') {
        outcome.steps.push({ step, state: step.kind });
        onStep(job, step, step.kind);
        continue;
      }
      if (failed ? !step.runsAfterFailure : !step.runs) {
        outcome.steps.push({ step, state: 'not-run' });
        onStep(job, step, 'not-run');
        continue;
      }
      onStep(job, step, 'run');
      const { code, ms } = await run(step, job);
      const state = code === 0 ? 'passed' : 'failed';
      outcome.steps.push({ step, state, code, ms });
      onStep(job, step, state);
      if (code !== 0) failed = true;
    }
    outcome.result = failed ? 'failed' : 'passed';
    results.push(outcome);
  }
  return results;
};

/** Everything a run would not or did not do, for the summary: the steps CI runs that this machine does not. */
export const summarize = (jobs, results) => {
  const steps = (kind) => jobs.flatMap((job) => job.steps.filter((step) => step.kind === kind).map((step) => ({ job, step })));
  const notRunHere = steps('not-here');
  const incomplete = (entry) => entry.steps.some((one) => one.state === 'not-here');
  return {
    // A job with a step not run here did not pass here, whatever its other steps did.
    passed: results.filter((entry) => entry.result === 'passed' && !incomplete(entry)).length,
    // Every job with a step not run here, failed or not: a failed job can hold one too, and is counted in both.
    incomplete: results.filter(incomplete).length,
    notRunHere,
    failed: results.filter((entry) => entry.result === 'failed'),
    ciOnly: [
      ...steps('ci-only'),
      ...jobs.filter((job) => job.ciOnly).map((job) => ({ job, step: { name: '(the whole job)', reason: job.ciOnly } })),
    ],
    skipped: steps('skip'),
  };
};
