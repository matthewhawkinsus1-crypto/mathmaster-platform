# CI runs the new student view's screens check (30 December 2026)

**A WORKFLOW CHANGE: the owner's yes by number (Q746, asked by the integrator).**

`tests/browser/newStudentViewScreens.mjs` (the new view's Home, Assignments
list and assignment page) was listed in `scripts/lib/ciAreas.mjs` among the
files that start the student browser gates, and no job ever ran it (audit
eleven). It passes by hand.

**Patch:** `CI-RUNS-THE-NEW-VIEWS-SCREENS.on-launch-line.patch`, sha256
`a6cb243e91f5975219903939302f7566da68dcaf6ec2b8fcc377ed4dfa7b51f0`.

This is the other side's READY row 45 re-cut (the worksheet lane's
`WORKFLOW-CI-RUNS-THE-NEW-VIEWS-SCREENS.patch`, `62ae933edd46…`): the same
step in the same job, the same lines of `ciAreas.mjs` and of the test. Two
things differ. The step sits after the frame check and before the
maintenance-notice check, not at the job's end, so that ONE cut applies both
on the launch line's tip and after its waiting patches (which add steps at
the job's end). And one test is added (below).

| base | tree after |
|---|---|
| launch line tip `af75ff2df5c7a46c3bf9a9b416c8037844d36873` (`claude/lane-after-release-set`) | `725164a94294632cdb2dc59c165453dfe999cb7f` |
| that tip + `slice-patches/launch-trial-other-side/` 02 to 45 (tree `6b749e4c8a91`) | `4050d2247a4b6d9ed66aa44f356d58b6012aec31` |

The waiting patches 02 to 45 also apply unchanged AFTER this patch, to the
same tree: the order does not matter.

**What changes.**
- `.github/workflows/student-runtime-browser-gates.yml`: one step added to the
  job `pass3-student-screens`, `node tests/browser/newStudentViewScreens.mjs`,
  with the same condition and browser setting as its neighbours. No run line
  gone or moved.
- `scripts/lib/ciAreas.mjs`: three files the check loads now start the gates
  too (as in row 45).
- `tests/platform/pass3BrowserDriversInCi.test.mjs`: the step is named among
  the drivers a job must run (row 45), and a new test: no step of the student
  gates may be let to fail, and the screens step is one plain driver step.
  Row 45's test alone stayed green when I planted `continue-on-error` on the
  step; the new one catches it.

**The minutes it adds.** The check took 49 s on the tip and 64 to 66 s after
45 here, starting its own page server. The job `pass3-student-screens` has
run 14.7 to 16.0 minutes of its 35 on GitHub (nine passing runs). GitHub's
runners have been about twice as slow as this machine, so reckon one to two
and a half minutes more, in the job with the most room; no new job, so no
second checkout and install.

**Run, in the browser kind CI uses (headless shell).**
- On the tip with the patch, switch off: green, 49 s.
- After 45 with the patch, switch off: green, 64 s.
- After 45 with the patch and the polish-fixes lane's
  `NOT-APPLIED-SWITCH-ON.patch` (`1c242f9be831…`) applied locally only:
  green, 66 s. (The switch-on patch goes on that lane's 1 to 11, which are 34
  to 44; it does not go on the bare tip. It is not in this patch and was
  never pushed applied.)
- The tests that read workflows: 187 of 187 on both trees. Lint 0 on both.
  Switch ledger against the tip: exit 0 (no `src/` or `functions/` line).
- Planted against the test, 6 of 6 red: the step dropped; let to fail; never
  runs; at night only; its failure swallowed (`|| true`); run twice.
- Not run: the workflow itself; the whole platform suite; main (this is cut
  for the launch line).

**Audit eleven: TAKE** (30 December, its round 133). On the tip it got the same tree; the step runs and can fail the job (a fault in the program made it red); 11 steps to 12, none gone or moved. It did not check the tree after 02 to 45.
