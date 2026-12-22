# Lane: demo-sample-work (status)

Branch `claude/lane-demo-sample-work`, from `main` `3c11bfcef`. Newest first. Documents and pictures only so far.

## 22 December 2026: the design page is ready; no seed data written

**Design:** `docs/plans/2026-12-22-demo-sample-work-design.md`, with 26 pictures beside it.

**Found**
- Grades, Class grid, the Mastery matrix and Item Analysis hold real graded work. About half the other teacher screens are empty.
- Untrue, or showing our own machinery: Tests (prints the test harness's error), Failure notices (three names not in the school, and a TEAMS reading for a class that is not linked), Goals (the same invented class for every class), Attendance in the break, and "(synthetic)" on a support plan.
- Students, Readiness, Learning Profile and Demand & Complexity cannot be filled by any seed: decision 69 (B), a product fault still with the owner.
- `claude/lane-demo-district-sample-work` does not exist on the remote.

**Trial, in scratch only:** the server's own mastery, goal, goal report, practice test and Path session functions run unmodified over the made-up school. Not tried: submitting a Path answer, finishing a test, a Test Cycle, a goal over four weeks.

**What ran**

| Run | On | Result |
| --- | --- | --- |
| The three demo test files (`demoSchoolSeed`, `demoSchoolFixture`, `demoSchoolStates`) | preview `11e828a6e` | 20 of 20 |
| `npm run test:demo-district-seed:emulator` (holds the PIN, passcode and hash search) | integrator's branch `bed2fbb92`, with `main`'s functions packages | 7 of 7, 50 s |
| The walk: both teacher views, 1366 by 768, mouse and keyboard, a fresh school | preview `11e828a6e`, built | Done |

**Not run:** the full platform suite, lint and builds of this branch (it changes documents only), and `demoSchoolJourneys.mjs`.

**Waiting for**
1. The integrator's word, by file, on the list in the design's section 4. `scripts/demo-school.mjs` and `scripts/lib/demoSchoolPreviewPage.mjs` are the ones in his area.
2. The lanes lead's word on the base: the demo's files are not on `main`, so the patch would be cut on the preview branch.
3. The owner's answers.

## Verdicts and rulings received

None yet.

## Questions for the owner

In the design, section 6. In short, each with the recommendation:
1. Let graded lessons count on Students, Readiness, Learning Profile and Demand & Complexity (decision 69 (B))? Yes, behind a switch, on in the demo first.
2. Open the demo on an ordinary school day even in a break? Yes.
3. Show the demo's own students on the Goals page? Yes.
4. Keep one named student with a support plan? Yes, with no condition named.
5. Conduct: empty, or two tardies? Two tardies.
6. Remove the empty Algebra II Lab class from the preview? Yes.

## Polish notes (raised only, nothing fixed)

| Screen and how to reach it | What a person sees | Who |
| --- | --- | --- |
| Inspector, on a **correct** answer (a student's work → Inspect Response) | A heading that asks "Why was this marked wrong?" | Teachers |
| Inspector, the question's text | Raw math code: `$f(x) = 2x^4 - 5x^2 + 8x - 7$` | Teachers |
| Inspector, first line | The lesson's database id after its title | Teachers |
| A student's work, each question's title | "polynomialWorkshop · Grade ×2": a program name | Teachers |
| Today's view, Home → Algebra II | "class average 100%" while 9 students "need a look" | Teachers |
| Today's view, header | "eight class periods", for a teacher with four classes | Teachers |
| Weekly Path | "On Track" beside every student with 0 of 4 sessions and 0% | Teachers |
| Math Tools Lab, today's view | In one scripted run, an enlarged tool covered the menu and later clicks on it failed. Not confirmed by hand | Teachers |
| Demo Experience, today's view | A second, separate demo with a different teacher and nine other students | Visitors |
