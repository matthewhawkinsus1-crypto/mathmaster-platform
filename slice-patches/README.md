# Two held cuts: EV-1 and CR-1 (lane: coordinator reports)

**HELD. Nothing here is on `main` or in a pull request.** The owner accepted EV1 to EV4 and CR1 on 23 December 2026. That is a yes to build, not to merge or to turn anything on.

Cut on `main` at `e9327740ce0d` (tree `d66b9a01062ed00867df051856a0d0fbb607e434`). Apply with `git apply --index`.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `EV-1` | `3871610f110acfabf7bc6afc271feedd0121fc41a17c48f86f1ca3d0a64ef224` | `fd472e2c290150be0a585fd241ca18ceaa51196a` |
| `EV-1-VITE`, on `EV-1` | `ee78871d5525c642c206fdb4b2b024ea580dea1942ef78f5c2ea7cc59bc0be8f` | `92f0b2b9bd7fc9998f0221c5bee9ae90dd335e50` |
| `CR-1` | `954cd9e9a1caba6538defb455c81b1ef8bc2e66ce241e1917ec360bfe7c99979` | `e0633ce97af371901368b778fe01b264e7d77b35` |
| `CR-1-VITE`, on `CR-1` | `b7112933531d0b91b7c63671dcfc19f20b234ce16ff936ad89d180e5b5b7b9a9` | `5d4a2879330ac88b7f3d2de9a9826b32cf5dd528` |

All four together give tree `f20f8ba4499e8c8e0966a4e23d170bd83467d9a1`, whichever pair goes first.

**Each `-VITE` patch must land with its main patch.** It is apart only so that the rest can be read without `vite.config.js`, which is the integrator's. Without it the switch is still off and the screens behave as today, but the build is not `main`'s byte for byte, because nothing folds the new code away.

**No server function, rule, index or stored record in any of them.** Server functions to deploy: none.

## EV-1: teachers' screens count today's lessons

Switch `LESSON_WORK_ON_TEACHER_SCREENS`, off. What a teacher sees with it on is in the [ledger note](../docs/plans/switch-ledger/notes/lesson-work-on-teacher-screens.md) the patch adds.

**It changes fewer files than my list of 23 December.** `WeeklyPathControls.jsx`, `WeeklyPathGradePanel.jsx` and `TeacherAnalyticsDashboard.jsx` need no change: EV-2 can hand them the counted levels from the teacher workspace and the gradebook. A new prop on them would also have changed the switched-off build.

**Until EV-2, four places stay as today even with the switch on:** the levels and groups on Analytics, Weekly Path, the Gradebook's badges and the student panel. The switch should not be turned on before EV-2. The three exam cards on Analytics do go blank with EV-1.

**CCMR Readiness is not in it.** The owner's EV1 question did not name that view, so its course column stays as it is. The demo evidence lane's `CCMR-COUNTS-LESSON-EXAM-QUESTIONS` expects EV1 to fill it. It is a small addition where the two meet, and it needs the lanes lead's word first.

**The join with `TEKS-COUNTS-SUBMITTED-WORK`:** one line, `studentAsTeksDashboardReads` in `src/platform/mastery/lessonEvidenceProfiles.js`. If both land, that line must hand the student through `teksDashboardStudents`. Until it does, Demand & Complexity and Students would count a question a student has only started, and Item Analysis would not.

**It changes one shared test helper I did not write**, `tests/platform/helpers/rerenderingHookShim.mjs`: it gains `use()`. Nothing in it is taken away.

### For the owner

**How many exam-style answers should fill an exam card (SAT, ACT, TSIA2)?** Your ruling was "until exam-style questions are answered". This build keeps the three cards blank for every class. If one answer were enough, the ACT card would go back to 100% on track after a single question, because its figure is worked out from lesson work, not from the exam-style answers. **Recommendation:** keep them blank until the figure itself is worked out from exam-style answers, then set the number.

## CR-1: a sample district report in the free demonstration

Switch `SAMPLE_DISTRICT_VIEW`, off. Slice 1 only. A fifth tab, District, in Demo Experience. It reads a made-up district written in the code, no student record, and stores nothing. CR2 to CR7 are not built.

**Where it differs from the drawing:** no Print button; no link to the questions students met; weeks are labelled by how long ago they were; each district total is the sum of the printed campus figures.

`CR-1-VITE` also changes the made-up school's test build (`tests/browser/teacherWorkflow/vite.config.mjs`), so that it can be started with the tab on: `SAMPLE_DISTRICT_VIEW=on`. The production test build takes the same setting from it.

## What ran

**Not finished: do not take these yet.** The full platform suite is still running on both cuts together, and neither has been opened in a browser. This section is filled in when they are done.

## First load, by content, with file names held still

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Both switches off (as shipped) | 0 | 0 | 0 |
| EV-1 on | 0 | +6 bytes | -8 bytes |
| CR-1 on | 0 | 0 | 0 |

Compressed bytes. Each switched-off build was compared with `main`'s: 784 files, **the same byte for byte, names and all**, for each switch. The first-load budget check exits 0.

## Order with the other work on these files

Each pair was applied both ways round on `e9327740ce0d`. Every held patch below also adds the same switch-ledger file for the screen it changes, so whichever lands second must join two lists; those are not counted as conflicts here.

| Other work | EV-1 beside it, either order |
| --- | --- |
| #926 | Code joins cleanly. It also changes `TexasStandardsDashboard.jsx`, `TeacherAnalyticsDashboard.jsx` and `TeacherWorkspace.jsx` |
| #925 | One line by hand in `StudentsRoster.jsx`: the React import; keep both names. It also changes `TeacherWorkspace.jsx` |
| Demo evidence: `TEKS-COUNTS-SUBMITTED-WORK` | Code joins cleanly, then change the one line above |
| Demo evidence: `CCMR-COUNTS-LESSON-EXAM-QUESTIONS` | Code joins cleanly |
| Teacher data: `NOT-ENOUGH-WORK-YET-WORDS` | Code joins cleanly, but it renames "Establishing Baseline", which `lessonWorkScreens.test.mjs` pins on three lines. Those move, with that reason written beside them |
| Teacher data: `STUDENTS-INTRO-WORDS`, `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`, `TEKS-OPENS-ON-CLASS-COURSE`, `TEKS-ROW-4-BOTH`, `TEKS-SCREEN-BUTTONS` | Code joins cleanly |
| Teacher data: `STUDENTS-LIST-READS-CLEAR` | By hand in `StudentsRoster.jsx`: the path label and the table line |
| Teacher data: `ANALYTICS-FITS-THE-CLASS`, `ANALYTICS-WORDS` | By hand in `DistrictAnalyticsView.jsx`: the line with the cards. With the switch on, the blank cards win |
| Teacher data: `TEKS-WORDS` | By hand in `TexasStandardsDashboard.jsx`: two additions in one place; keep both |
| Goal setting: `WEEKLY-PATH-PRACTICE-EXISTS` | Code joins cleanly |
| Goal setting: `E3` | Does not apply to this `main` alone, so not shown |

The two `-VITE` patches: #923 joins cleanly with both. #871 and #872 join cleanly in `vite.config.js`; in the made-up school's test build both they and `CR-1-VITE` add a `define`, so keep both lines. #766 does not apply to this `main` alone, so not shown.

**After #925 and #926 land I will cut EV-1 again.** EV-2 waits for every open pull request that changes `TeacherWorkspace.jsx` or `gradebookTabView.jsx`: #901, #923, #925, #926, #928 and #766.
