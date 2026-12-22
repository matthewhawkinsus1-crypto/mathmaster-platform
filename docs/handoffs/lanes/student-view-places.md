# Lane: the places without a lane of their own, in the new student view (slices 6 and 7)

Branch `claude/lane-student-view-places`. My Path and its sessions, Recovery, the Test Cycle with its Corrections and reviews,
Tests, and My Rewards. The patches are the delivery. The rest of this branch is the
**combined copy** below.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing reads or writes production data.

## State, 22 December

**Slice 6 is WORKING, NOT GATED.** Passed: lint, the switch ledger (exit 0), two exact builds with the switch off identical by
`diff -r`, this slice's node tests with 16 planted faults all red, and its browser driver at 1366 x 768 and 390 wide, light and
dark, by keyboard, with six more planted faults red. The full platform suite is running. **Slice 7 is not built:** it waits for question 2 below.

**One test fails on this stack before this slice, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard. It passes
in the combined copy, with their `SV-2b-join-hide`.

## The patches

Under `slice-patches/`, on the frame lane's stack: `main` `53cb8403c`, then SV-3, SV-4, 05-A, 05-C, 1c, 2a, 2b, 2c, 2d as its page
lists them at 776ada462 (tree `9435612b1`). Slice 6 needs 2d. Checked in a clean worktree with `git apply --index`.

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 6 | `SV-6-1-places.patch` | `2a21c96a96df7467fbf3ba8f0fe1a1c1296704fd8bd363beae7bb9e6c2f18876` | `4d5ab3fc4fb5352717efcd745c7fb7bb32063e66` |
| 6 | `SV-6-2-mount.patch` | `a2c9fcab8f5d99804694847d474113a08d8e50257bce24a95305f29a82018679` | `c0ba81489ee44d8c68361baea10d2b45c61c21b6` |

`SV-6-1-places.patch` is new files only, with the two lists that run its browser check. `SV-6-2-mount.patch` is every line changed
in a file that already exists, with its ledger records. Pictures: `slice-patches/pictures/SV-6/`.

## The combined copy

This branch's files, apart from `slice-patches/` and this page, are `main` `53cb8403c` with every student-view lane's current patch
on it, in the integrator's landing order. Not gated, not to be merged: it is for the preview and for finding clashes early. Made
again whenever a lane pushes. Tree without `slice-patches/` and this page: `db8a579515d733542dce5b97a7e72b2e9eb28411`.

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
| 15 | `SV-6-1-places.patch` | this lane | `2a21c96a96df7467fbf3ba8f0fe1a1c1296704fd8bd363beae7bb9e6c2f18876` | 2d | none |
| 16 | `SV-6-2-mount.patch` | this lane | `a2c9fcab8f5d99804694847d474113a08d8e50257bce24a95305f29a82018679` | the row above | none |

**Checked on 22 December, on the whole copy:** the student-view tests with `appShellSplit`, `sectionRecovery`,
`firstLoadStudentScreens` and `latePassFinish`: 252 pass, 0 fail. The switch ledger exits 0. With the switch off, `diff -r` finds
no difference from the stack without these last four patches.

The clashes found on the first combined copy are settled by the frame lane's re-cut: `src/app/lazyScreens.js` (one folded block,
`withNextScreen` for every new screen), the fold tests, `scripts/lib/ciAreas.mjs`, the browser-gates workflow and the every-switch-off
page. Two failures seen then:

- `appShellSplit.test.mjs`: the screens and frame lanes each declared their screens in a shape the other's test refused. Gone.
- `latePassFinish.test.mjs`: nobody's. It needs `functions/node_modules`, which a fresh container does not have. It passes with it.

## How it works

**These screens stay today's screens.** The same component is drawn with the same props, so what it reads, saves and grades is
today's. Around it goes one element, which has a box and the new look only while the frame is on the page. Beside it a small part
tells the frame two things that today's screen marks:

- its own Back button. The top bar's Up names where that button goes, and presses it;
- the box round an open question. The question lane's frame lays it out: task, work and tools side by side on a laptop, the dock on
  a phone. Previous and Next are today's.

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
| No way out but its own | Driven: no top bar, rail or phone bar once it starts |
| No new look reaches it | A test: every rule of the stylesheet needs the frame. Driven: every control and heading has today's place, size, colour and words at 1366 and 390 |
| Never mounted again, so its timer and answers stay | A test: one mount while the frame goes and comes back |
| Tab-leaving, copy and paste, pausing, the timer, autosave, submitting, releasing answers | Untouched files, and no call added. **Not driven again here** |

One thing differs during a secure Test and is the frame's, not this slice's: the app uses the whole window (`#root`, slice 1b).

## First load, in bytes (as written / gzip)

| | signIn | studentHome | teacherHome |
| --- | --- | --- | --- |
| Off, 2d and 6 | 431,517 / 136,885 | 2,173,760 / 707,529 | 2,520,352 / 821,216 |
| On, 2d | 432,231 / 137,184 | 2,183,051 / 712,350 | 2,529,643 / 826,042 |
| On, 6 | 432,231 / 137,189 | 2,185,463 / 713,133 | 2,532,055 / 826,853 |

Files on each path: 19, 193 and 232 off; 19, 200 and 239 on, before and after. Off, `diff -r` of two exact builds finds no
difference in any file.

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
- **First-load budget:** with the switch on, student Home is over its allowance before this slice (see the table). The day the
  switch goes on, that check fails.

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
