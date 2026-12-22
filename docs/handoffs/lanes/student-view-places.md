# Lane: the places without a lane of their own, in the new student view (slices 6 and 7)

Branch `claude/lane-student-view-places`. My Path and its sessions, Recovery, the Test Cycle with its Corrections and reviews,
Tests, and My Rewards. The patches are the delivery. The rest of this branch is the
**combined copy** below.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing reads or writes production data.

## State, 22 December

**Slice 6 is WORKING, NOT GATED, and was cut again today** to take its box out of the first load. Passed on the new cut: lint, the
switch ledger (exit 0), two exact builds with the switch off identical by `diff -r`, this slice's 9 node tests with 20 planted
faults all red, and its browser driver at 1366 x 768 and 390 wide, light and dark, by keyboard. Six faults planted in the browser
were red on the cut before this one. A seventh, `main`'s open rail during a Test, is red on this one. The full platform suite is running. **Slice 7 is not built:** it waits for question 2 below.

**One test fails on this stack before this slice, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard. It passes
in the combined copy, with their `SV-2b-join-hide`.

## The patches

Under `slice-patches/`, on the frame lane's stack: `main` `53cb8403c`, then SV-3, SV-4, 05-A, 05-C, 1c, 2a, 2b, 2c, 2d as its page
lists them at 776ada462 (tree `9435612b1`). Slice 6 needs 2d. Checked in a clean worktree with `git apply --index`.

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 6 | `SV-6-1-places.patch` | `f1c7b144471f495303181ef4a0c8d60e767466d7ebfa40f24efc3670923a144e` | `b0f1ce68d0513f0a6dde82586402aacf078a558b` |
| 6 | `SV-6-2-mount.patch` | `2f4232bb88fc16047619a31aec033ab49d3777c6b80ac2669534a30ad86d0b11` | `59974cefa37937182037d52ee89cb890c9d8ca07` |

`SV-6-1-places.patch` is new files only, with the two lists that run its browser check. `SV-6-2-mount.patch` is every line changed
in a file that already exists, with its ledger records. Pictures: `slice-patches/pictures/SV-6/`.

## The combined copy

This branch's files, apart from `slice-patches/` and this page, are `main` `53cb8403c` with every student-view lane's current patch
on it, in the integrator's landing order. Not gated, not to be merged: it is for the preview and for finding clashes early. Made
again whenever a lane pushes. Tree without `slice-patches/` and this page: `5792ca7e7c342fb8402390996a6288fd94cf9b6e`.

| # | Patch | From | sha256 | Goes on | Conflicts |
| --- | --- | --- | --- | --- | --- |
| 1 | `SV-3-1-screens.patch` | screens `655069d95` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | `main` | none |
| 2 | `SV-3-2-mount.patch` | screens `655069d95` | `196ebec0a67415ecfc9cd574f08278d71ce93b7942ca01652b4ab0972d118ccb` | the row above | none |
| 3 | `SV-3-3-hide-guard.patch` | screens `655069d95` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | the row above | none |
| 4 | `SV-4-1-screen.patch` | screens `655069d95` | `615ba8089487d1904e868878ed51106fb58e3ee5299eeed71a0ba127a76ef1ed` | SV-3 | none |
| 5 | `SV-4-2-mount.patch` | screens `655069d95` | `d0ad905ecb474f10c79c2678110bb24ece909231b7d346adeff3471047db16ad` | SV-3 | none |
| 6 | `base-05-A-on-SV-4.patch` | frame `776ada462` | `311404978d0cfac0c17fe3f4fe73bd5de5d7c53dd5c5d44b3adfe81d5aebe7a7` | SV-4 | none. The question lane's own `05-A` (`c9d6fd21`) clashes with SV-3 and SV-4 on neighbouring rows; this is it with both sides kept |
| 7 | `base-05-C-on-SV-4.patch` | frame `776ada462` | `6db9311b079d93befb12f2ad329be24dad0cae8e9b268b3a31f1660c05d4d53d` | 05-A | none. The same, for `05-C` (`45c92eba`) |
| 8 | `SV-1c-frame-top-bar-more-full-screen.patch` | frame `776ada462` | `e5616351c6e3f54dc19a0f85f4c12ddad57139bc4d178ff298995cb205cf16ab` | 05-C | none |
| 9 | `SV-2a-late-pass-move.patch` | frame `776ada462` | `10fc7e224b0092b406b58a59775f0b711dc82f3d15c30cd4151137a4cb817732` | 1c | none |
| 10 | `SV-2b-grades.patch` | frame `776ada462` | `6b6a68deb7bdd42b67650f011c9cd2e0397610004ff8fbf51d6c458558fb562e` | 2a | none |
| 11 | `SV-2c-late-passes.patch` | frame `776ada462` | `874df9658d3c7ae69f7f5753a8d6a91bcbf357f97d5d2039f767d8dffcda8268` | 2b | none |
| 12 | `SV-2d-hand-over-the-way-out.patch` | frame `776ada462` | `c794b803616be2ed078f2c41de49297335fdb0319801a033c1319c5e23e5acc2` | 2c | none |
| 13 | `SV-2b-join-hide.patch` | screens `655069d95` | `20f3a7acab87270962b2c58009e14e46a2118145a4cc3969b50a0122699df6b8` | 2b (also applies after 2d) | none |
| 14 | `05-D-one-full-screen.patch` | question frame `46cb0643a` | `f81613a6466f1b89b9f3563fb501a7e5634b51317396a505f0625caf3d6c3a7c` | 1c (also applies after 2d) | none |
| 15 | `SV-6-1-places.patch` | this lane | `f1c7b144471f495303181ef4a0c8d60e767466d7ebfa40f24efc3670923a144e` | 2d | none |
| 16 | `SV-6-2-mount.patch` | this lane | `2f4232bb88fc16047619a31aec033ab49d3777c6b80ac2669534a30ad86d0b11` | the row above | none |

**Checked on 22 December, on the whole copy:** the student-view tests with `appShellSplit`, `sectionRecovery`,
`firstLoadStudentScreens` and `latePassFinish`: 253 pass, 0 fail. The switch ledger exits 0. With the switch off, `diff -r` finds
no difference from the stack without these last four patches.

The clashes found on the first combined copy are settled by the frame lane's re-cut: `src/app/lazyScreens.js` (one folded block,
`withNextScreen` for every new screen), the fold tests, `scripts/lib/ciAreas.mjs`, the browser-gates workflow and the every-switch-off
page. Two failures seen then:

- `appShellSplit.test.mjs`: the screens and frame lanes each declared their screens in a shape the other's test refused. Gone.
- `latePassFinish.test.mjs`: nobody's. It needs `functions/node_modules`, which a fresh container does not have. It passes with it.

**Not in yet:** the question frame lane's new `05-A` (`325a985b`, at 5faed9fdf). It and their `05-D` change the same lines of
`assignmentWorkspaceView.jsx` (about 814 to 834), so `05-D` has to be cut again on it. Slice 6 applies on the new `05-A` unchanged.

**The goal panel, tried on top.** The goal lane's five student patches (63e0ee940) apply cleanly on the combined copy, and their
`studentGoalNewView.mjs` passes, 76 of 76. The panel is in My Progress: slice 6 puts a box round `MyMathPathApp` and hands it App's
props as they are (a test holds that), so `myGoal` is not lost. They are not in the copy: goals are off for every district.

## How it works

**These screens stay today's screens.** The same component is drawn with the same props, so what it reads, saves and grades is
today's. Around it goes one element, which has a box and the new look only while the frame is on the page. Beside it a small part
tells the frame two things that today's screen marks:

- its own Back button. The top bar's Up names where that button goes, and presses it;
- the box round an open question. The question lane's frame lays it out: task, work and tools side by side on a laptop, the dock on
  a phone. Previous and Next are today's.

The box is a later file, fetched with the place. If it cannot load, the place opens as today's.

If the frame is absent (a secure Test in progress, a failed download, a teacher's preview), there is no box, no style and nothing
beside the screen, and today's Back button is in view. The screen is never mounted again when the frame comes or goes.

## What a student sees with the switch on

- **My Path:** its five tabs in one line under the top bar; the week's sessions two across on a laptop.
- **A Path session, a Recovery, Recovery practice:** the question frame, and one way out in the top bar.
- **Test Cycle:** Up goes from an answer review to Corrections or the Test's page, and from there to the list.
- **Tests, My Rewards:** the name is in the top bar once, and the cards use the page's width.

## Nothing else differs from today

| Rule | How it holds |
| --- | --- |
| Reads, listeners, server calls, writes | Counted for all eight places that open in the test school, against today's view: equal. One read fewer is not this slice's: today's Home reads Path coverage, and slice 4's Home does not |
| What an answer sends | A Path answer's whole message is compared with today's: equal, laptop and phone |
| Saved work | A Recovery answer is saved, and is there after leaving by Up and coming back |
| Grades 6 and 7 have no calculator | Driven in a Path session for both, on both kinds of question; Algebra I still has one |
| Held results | No number is added or moved: each result is drawn by today's code |

**A secure Test.** The screens it is taken on have no line changed (`SecureExamContainer`, `SecureExamQuestionPlayer`,
`SecureExamNavigator`, `SecureExamSubmitReview`, `StudentSecureExamDashboard`; a test holds it).

| Rule | How it holds |
| --- | --- |
| No way out that today does not have | Driven, both views side by side, 1366 and 390: see below |
| No new look reaches it | A test: every rule of the stylesheet needs the frame. Driven: every control and heading has today's place, size, colour and words at 1366 and 390 |
| Never mounted again, so its timer and answers stay | A test: one mount while the frame goes and comes back |
| Tab-leaving, copy and paste, pausing, the timer, autosave, submitting, releasing answers | Untouched files, and no call added. **Not driven again here** |

### Finding 24: the rail open during a Test

**On `main` with the switch on, a student can leave a running Test by the rail.** `StudentFrameChrome.js` compares the Test's id with
`true`, so the frame never stands down. The frame lane's 1c fixes it, and the fix, its test and its faults are theirs. This slice
needs 2d, which has 1c in it, so its driver never met the fault.

**What this page claimed, and what it had checked.** "A secure Test is as today" rested on a *practice* Test, on the 2d stack: the
same controls in the same places once started. It had not tried to leave, and had not started a class Test. Both are now driven
(`--part=leave`), from Home by the page's own buttons, in both views:

| Tried | Class Test | Practice Test |
| --- | --- | --- |
| Rail, bottom bar, More, any control named after a place | None on the page | None added; **today's own row of buttons is there, see below** |
| Tab and Shift+Tab, 45 presses | Reaches what it reaches today, and no place | The same |
| The browser's Back, twice | Stays, "Your test is still open" | The same |
| A typed address | The browser asks first, as today. A student who says yes has left, as today | The same |

With `main`'s comparison put back, the first row goes red for both kinds at both sizes. **Not driven:** the integrity events the
server records. The harness plays the Test in memory.

**Found in today's view, on `main` now, for every student.** A *practice* Test (ACT, SAT and the like, from Tests) runs under today's row of
coloured buttons (`App.jsx`, the `secureExams` screen). Pressing Grades leaves the running Test with nothing asked. Class Tests have no such
row. The new view keeps this as it is, because nothing may differ from today. Raised for the integrator and the owner.

One thing differs during a secure Test and is the frame's, not this slice's: the app uses the whole window (`#root`, slice 1b).

## First load, in bytes (as written / gzip)

Slice 6 on 2d. Off, `diff -r` of two exact builds finds no difference in any file.

| | signIn | studentHome | teacherHome |
| --- | --- | --- | --- |
| Off, 2d and 6 | 431,517 / 136,885 | 2,173,760 / 707,529 | 2,520,352 / 821,216 |
| On, 2d | 432,231 / 137,184 | 2,183,051 / 712,350 | 2,529,643 / 826,042 |
| On, 6 | 432,231 / 137,182 | 2,183,652 / 712,425 | 2,530,244 / 826,121 |

## The first load with the switch on: over, and how to get under

Measured on 22 December on the combined copy, the same way as `scripts/check-first-load-budget.mjs`: student Home, bytes as
downloaded. Baseline 701,435, allowance 8,192, so the limit is 709,627. **The combined copy is 712,476: 2,849 over the limit.**

| Step | Adds | What it is |
| --- | --- | --- |
| `main`, switch off | 6,094 | Not the new view. `main` has already used three quarters of the allowance |
| `main`, switch on | 1,215 | Frame lane: the frame's slot, its error boundary, the opt-in |
| SV-3 | 1,216 | Screens lane: the screen swap; and five shared files split out of `RecoveryOpportunities` and `App` |
| SV-4 | 1,133 | Screens lane: Home's props; and `whatChangedModel` and `waysToRaiseModel` split out of `StudentDashboardView` |
| 05-A, 05-C | 947 | Question frame lane: its slot, `questionFrameStore` and `questionCalculatorPlace` |
| 1c to 2d, and the Hide join | 282 | Frame and screens lanes |
| 05-D | 87 | Question frame lane |
| SV-6 | 67 | This lane. It was 742: the box is now fetched with its place |

Most of SV-3 and SV-4 is little new code: a later file shares a model with a first-load file, so the build splits it into a file of
its own, which compresses worse.

**What could load later.** The rail, More, full screen, Late Pass, Hide and the places' box already do. What is left in the first
load is the switch-over code, needed before Home draws, and the question frame's slot, which Home does not need. The large part is
not new: **today's Home** is in the first load, and a student in the new view never sees it.

**Proposal, one change: with the switch on, load today's Home on demand (screens lane).** Tried here as a build only: 712,476 becomes
**697,566**. That is 3,869 under the baseline and 12,061 under the limit, with room for the slices to come. To settle when it is built:

- With the switch on, a device that has not opted in still gets today's Home, now as a second download. Start it as soon as the
  student is known, so nobody waits longer than now. Not measured.
- `StudentDashboardView.jsx` itself hands over to the new Home, so that choice has to move out of it.
- It must be a fold: the switch-off build stays identical.

If more is wanted later: the question frame's slot could go with the workspace (question frame lane, at most 947).

**What the check does not see.** It counts only what is always loaded. After it, the new view fetches the frame (11,350) and the
new Home (26,673), 38,023 in all, before Home is drawn. So a student in the new view downloads about 750,499 before Home today, and about 736,500 with the proposal, against
707,529 now. Raised for the integrator: the check could count those files too, once the switch is on.

## Departures from the approved design

- **My Path, Tests, My Rewards and the Test Cycle page keep today's cards.** They are placed, sized and aligned for the frame, not
  redrawn. There is no mock-up of them.
- **A Path question the session draws itself, and a Corrections question,** keep their own card in place of the three columns. They
  have no task strip or tool column to lay out.
- **"Hide grade" does not cover** "Grade so far" on My Path or the scores on a Test Cycle page. Today's does not either.
- **Live Challenge** is unchanged inside the frame, as the design check says.

## Questions for the owner

1. **Should "Hide grade" also cover My Path's "Grade so far" and the Test Cycle's scores?** Recommended: yes. A student who hides a
   grade expects it hidden everywhere.
2. **Slice 7, the web manifest** (an icon on an iPhone's Home Screen opens MathMaster without Safari's bars). It cannot follow the
   switch: every student would get it. Recommended, as in the plan: when the new view goes on for the district, and after the
   platform's address (decision 66) is on `main`. The iPhone tip is true only with the manifest, so it waits with it.

## Raised for other lanes

- **Frame:** Live Challenge can hand its way out to Up through 2d too. Not built here.
- **Question frame:** drawn work as an answer is nobody's. Their page says it is a new way to answer, with its own storage and
  marking, so it is not built.
- **First-load budget (screens lane):** today's Home on demand while the switch is on. See the section above.

## Polish notes

Raised only, not fixed.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| My Path, a skill whose question bank is short, Start session | Start is offered, then refused: "does not have enough published course practice" | A button that cannot work | Students, both views |
| My Rewards with fewer than 100 points | "Trade 100 points for a pass" looks pressable and is not | Disabled does not look disabled | Students, both views |
| A Path question | "TEKS A.5A" and "CCMR connection · 4 assessments" beside the title | A teacher's words on a student's page | Students, both views |
| A Recovery, with notices waiting | "2 Recovery opportunities" covers the tools or the Submit button | It hides the thing being used, to announce what is open | Students, both views |
| My Path on a phone | The five tabs take two rows | Looks wrapped by accident | Students, both views |
| A Path question before an answer is typed | "Check my answer" is white on pale grey | Hard to read | Students, both views |
| My Rewards, the Practice Pass card | Five sentences in one card | Reads as terms and conditions | Students, both views |
| My Path beside Recovery | Two different blues for the main button | Two products' buttons | Students, both views |
| Recovery on a phone | "Submit" and "Submit Exit ticket Recovery" one above the other | Two submits; the difference is not said | Students, new view |
| My Path, My Rewards, Tests & Exams | The bar says "My Path", "Rewards", "Tests"; the heading under it says "My Math Path", "My Rewards", "Tests & Exams" | Two names for one place, and the page named twice | Students, new view |
| Rewards | A white card holding only "My Rewards" and the student's name, before the first useful line | Empty header; the bar has said it | Students, new view |
| Rewards, and Grades' "Report card (TEAMS)" | "TEAMS" | The district's software, not a student's word | Students, both views |

**The lead's six points, on the combined copy.** Gone: the second row of coloured buttons, on Home and every other place; "All work saved" twice (the
bar says it once on a laptop; More says it on a phone); the tall headers on Home, where the first useful line is now about 106
pixels down. Still there, and this lane's: the two names and the doubled heading above. Not this lane's: "TEAMS" on Grades.
