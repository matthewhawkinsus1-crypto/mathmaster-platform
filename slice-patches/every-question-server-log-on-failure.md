# every-question-server-log-on-failure.patch

From lane `claude/lane-ci-repair`, 23 December 2026, night job 3. **A workflow change:** it
reaches main only as a pull request the integrator opens on the owner's yes. Companion to
`every-question-holds-dev-server-socket.patch`; independent of it (different files).

| | |
| --- | --- |
| Base commit | `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`; also applies cleanly to main `c9734b4b6` |
| Tree after (on `e9327740c`) | `fe6c6762079b624fb4e03b13b93f928da24733b5` |
| sha256 of the patch | `5d58dcd9f309bc7aafcdacc0d9e0ac7cefe85c09a4dad3af608152ce0839f83d` |

**What it does.** The `every-question-renders` job writes its dev server's log to
`/tmp/student-harness.log` and shows it only if the server never starts. One new step, after
the driver, `if: failure()`: `tail -n 400` of that log. When I made the server reload the page
on purpose, the log said so in one line (`page reload tests/browser/everyQuestionRendersMain.jsx`);
CI's two failures left no such record.

**What it does not do.** It runs only when a step before it failed, cannot turn the job green,
and leaves the driver's step as it was. Nothing CI runs is shortened or skipped.

**Checks:** one new test in `tests/platform/pass3BrowserDriversInCi.test.mjs` (34 of 34 in
that file); 6 planted faults each red (`always()`, no condition, `continue-on-error` on either
step, the step removed, another file); 133 tests that read the workflows pass; the YAML
parses; lint passed. Not run on a runner.
