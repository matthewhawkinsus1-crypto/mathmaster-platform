# The goal evidence slices

On S1c of `after-serverkey-signin-d9b7ad8/`: `../S1-GOAL-NEEDS-EVIDENCE.patch`, `E1.patch`, `E2.patch`, `E3.patch`, in that order.

**E2 in the new student view:** `E2-NEW-VIEW-CHECK.patch`, tests only, on top of E2 (sha256 cededca52e119462ca00c76a7eadd9629b374173fabdae63e91c32abdf096faa).
`PREVIEW-ONLY-GOALS-HOOK.patch` is for the preview branch only, never for main. Pictures: `E2-new-view-pictures/`.

**E3 re-cut on 22 December** with the audit's one change: sha256 26e404fc23b7f2317ef1964a9f691f04f99cb8c2adc0484dc89de28c8ffedc0f, tree `4b040760129ec63b22455d2fef790183e4b53bee` on E2.
What moved: `E3-old-to-new.diff`. Figures lower down for the earlier E3 (`673eca63…`) are the earlier cut's.

**`E3-HARNESS-FAKE.patch`,** tests only, after E3 and E2-NEW-VIEW-CHECK (sha256 161172293d790d48cbba41e40271054decf8dad0aa010bb45b50b60fefb66958): a made-up class for the teacher's page in a demo, and a check through the new teacher view.

**`E3-SMALL-NUMBERS.patch`** (Q186), on E3: sha256 291ee72946ba43f5bf3469d53be10bd337cdb15ba7c77119c722951a18a7006b, tree `5cff323a945b38d0fe4467948487213545506fee`.

**`E3-SMALL-NUMBERS-WORDS.patch`** (Q206), on E3-SMALL-NUMBERS: sha256 511a2aefaf5fdf52d479f74966ca4eea2e22ae44b9c7d6300658ad2fb234ca57, tree `c4db6cd56ba988454f0a8218ed9e527c4cad0c5a`. On main `32a5b9bb41f4` or later, one documentation row in E2 and E3 must be settled by hand (lane notes).

## E1 and E2, re-stacked (current)

**Order:** S1c, then S1-GOAL-NEEDS-EVIDENCE (`e50fcb67…`, tree `e78c529ecc00…`), then E1, then E2. These replace the earlier cuts.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| E1 | `e50fcb67db2389700dd125dde396625c068425ed` | `2a7f2bf0dfb5153220c66ed36d8f155804ada455` | `a9ec144552d076c4c8027a953d74116193e71b89` | `da745444f5660515ae22b4268e5b8427d3e863713b4f7a822f2c3992716670cc` |
| E2 | `2a7f2bf0dfb5153220c66ed36d8f155804ada455` | `d537e84296290e5b14c8cfa5731a648a404a8284` | `a3814ff31d93536fa256daaf6259e51b1a57f221` | `c5c827cf46a64e6afd15bcb3c5c87e9e61985c1f79195fb01a10ac94d71e2cba` |

**E1: only its base moved.** Its product code and its own tests are byte for byte the audited ones; the patch differs in context and in where its notes sit.
It judges a goal with S1's verdict, so the fix reaches it with no change of its own.

**E1, to do when it is restacked:** solver support's slice 0 and E1 conflict; whichever merges second is re-cut in three places. (This replaces an earlier note that named only the test.)

1. **Code:** `functions/shared/districtFeatureGate.mjs`, the `studentGoals` and `solverSupport` lines. Keep E1's four-name `studentGoals` list (`suggestMyGoals`, `setMyGoal`, `getMyGoal`, `getGoalEvidenceReport`), then the empty `solverSupport` list.
2. **Its ledger record,** `districtFeatureGate.mjs.json`: both rows.
3. **The pin** in `tests/platform/districtLaterScreens.test.mjs`: four goal callables, not three.

The lanes lead's tester lane applied every audited cut together on main `4d3a1e29f206` and used this resolution. Nothing is cut now: E1 waits for 8 January, the solver chain for the owner. The E1 file here is unchanged.

**E2: the audit's changes, all made:**
- **A, first load at zero, on and off.** The panel has its own copy of three small things, each with a test that fails if the original changes and the
  copy does not (named in the lane notes), and a test keeps the three originals out.

  | Goals on, against goals off | Sign-in | Student's Home | Teacher's Home |
  | --- | --- | --- | --- |
  | By content, hash names set aside: files that differ | 0 of 19 | 0 of 193 | 0 of 232 |
  | Raw gzip bytes | 0 | +6 | -5 |

  Off, all 783 files are identical to the base's. On, no new file (742 assets both ways), and `check-first-load-budget.mjs` says within baseline; the baseline is
  not touched. The raw figures come only from file names: rewording one sentence of My Progress with goals off moved them by +3 to +7, +8 to +39 and
  +5 to +40 in three tries. `studentGoalPanelFirstLoad.test.mjs` builds the app both ways and compares every first-load file.
- **B, the border fault,** fixed in both places. The browser check now fails on any console error or warning it does not cause itself; each half of the
  fault put back makes it fail.
- **C, the two pins:** changing the skill clears how far; the panel is keyed by student. The comment in `vite.config.js` is put right.
- **From the goal rule's fix:** the card words the aim by the same rule. Past goals now show the year.
- **Not changed:** the last step's day still comes from the device's clock (the card shows the server's once the goal is set).

**Ledger,** each against its parent, from its own checkout: **EXIT 0, EXIT 0**. E1: 5 hunks (4 b, 1 c). E2: 8 hunks, all (b).
**Gates on E2's tree** (E1 and the fix are in it): lint 0; platform 22,131 tests, 22,128 passed, 0 failed, 3 skipped (existing); both builds 0. 51 mutants of
E2's red. Browser check 72 of 72, by hand. **The emulator suites are running on the tree above, E3's,** which holds all of this; they are reported with E3.

## E3

**For the owner, the rule about students on a printed copy:** a copy without students never names a skill that fewer than 3 students chose; a copy with
initials or names, which the teacher picks each time, shows every student's goals and every skill. (Accepted provisionally by the lanes lead; the audit is asked
whether a small group on a copy without names can point to a student.)

The teacher's goal evidence page, from the Standards dashboard. **No server function is new or changed;** it asks E1's `getGoalEvidenceReport` and
nothing else, and stores nothing. Off. No rules, no index. The class lists of other screens are not touched: it takes the classes that
screen already has.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| E3 | E2 `d537e84296290e5b14c8cfa5731a648a404a8284` (tree `a3814ff31d93`) | `cf30836d88aa6ad3dc76da15d4afe55896c91e71` | `25bbf7d81959785fcfee386f6ba64d67446a8af4` | `673eca632d2151f1d556b9247c70d04e4ee6a3afe90fd985663a19f21bedb733` |

It also applies as it is with S1-GOAL-NOTE-CORRECTION underneath (tree then `62d27163b572`, one notes file apart).
**Pictures and two printed copies,** made-up students: `slice-patches/evidence/E3-pictures/`.

**Exit codes on the delivered tree,** which holds the goal rule's fix, E1, E2 and E3:

| Suite | Exit | Result |
| --- | --- | --- |
| lint | 0 | |
| platform, whole | 0 | 22,146 tests: 22,143 passed, 0 failed, 3 skipped (existing) |
| build; build:firebase; first-load budget | 0; 0; 0 | within baseline, baseline not touched |
| callable boundaries | 0 | 101 of 101 |
| callable isolation | 0 | 5 of 5 |
| challenge-finish (E1's and the fix's emulator tests are in it) | 0 | 677 of 677 |
| rules | 0 | 420 of 420 in its second part |
| ledger, `--base` E2 | 0 | 6 hunks, all (b), none unexplained |
| browser check, by hand | 0 | 28 of 28 |
| journey on the Firestore emulator, by hand | 0 | 12 of 12 |

**First load.** Off: all 783 files identical to the base's. On, by content: 0 of 19, 0 of 193 and 0 of 232 files differ; raw gzip +4, +33 and +18, from file
names only; 742 assets both ways.

**The audit's notes for E3, and where each is held** (`goalEvidencePage.test.mjs` and `tests/browser/goalEvidencePage.mjs`, which prints real PDFs and reads them back):
- **`studentId` never on the printed copy:** the rows do not carry it at all, on the screen either.
- **"Assignments you have unpublished are not listed."** is on the screen. The copy says "Unpublished assignments are not listed.", as its reader may be someone else.
- **No name in the printed title or file name:** it is "Goals: Period 3, Grade 8 Math", the class only.
- **Switching class while a report loads** never shows the first class's students, whichever answer comes first; the same for changing dates.
- **The button is never shown to root for another's class;** root sees it for a class root teaches.
- **One small skill, several, or only small ones** on a copy without students: the same line, with no count, code or level.

**The copy is built, not hidden.** It is an element of its own holding only what the teacher chose, so the browser's own Print cannot show more. The
students choice starts at No and goes back to No after each print.

**The journey:** a student sets a goal (Set pressed twice, one goal), answers eight questions scored by the real trigger, and their teacher sees the same goal and
levels and prints it, through the real functions. Another teacher and a student are refused.

**Choices the plan left open, for the audit:** the page takes the dashboard's place while open, so the dashboard's percentages are not beside it; with initials or
names on a copy every skill has its entry (the floor of 3 is for copies without students); dates on a copy carry the year.

**Mutants:** 41, all red; the table is in the lane notes, section E3. **Not run:** the CI browser journeys, and the emulator suites not listed.
**Not for `main` before Friday 8 January 2027.** Turning goals on is not part of any slice. S2 does not start.

# Earlier cuts, replaced: the hashes and counts below are their own

## E1, re-cut with the audit's change (current)

The audit took E1 with one change (lanes lead, 10:09 UTC). This replaces the first cut (`d76e8b37…`). Still server only, off, and
one new server function: **`getGoalEvidenceReport`**. The integrator's go-ahead for the three files of its own that E1 edits
(`districtFeatureGate.mjs`, `districtRequestCoverage.test.mjs`, `tenancyInventory.mjs`) came through the lanes lead at 10:57 UTC.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| E1 re-cut | S1c `a41cd9e3b0a669a2143a5ae4798d89fbdb8a64a0` | `4f33624b40430af9d5208339c210a249b108b688` | `53c4b3d272e0116ae65521e0b90e46c04a13515b` | `69e0fe65c2e069cda5a219ed9cec331b7b45c222c4bb99372aa5031735d8db59` |

**What changed, and nothing else:**
1. **A question the teacher has excluded is in neither number** of an assignment's class work (`goalEvidence.mjs`). Of three
   questions with one of the two on the skill excluded, it says 1 of 2; with the only one on the skill excluded, the
   assignment is not listed. Both pinned in one new test; three mutants (no fix; one number only; `false` taken as excluded) red.
2. **`gradesIndexExemptions.test.mjs`: its two self-tests now prove every entry of the list, by name.** Stricter. The mutant
   that passes over the second entry turns both red.
3. **The refusal past 100 accounts** says "turned-off ones included".
4. **Written down for E3:** `studentId` can be a district number and must never reach the printed copy; "Assignments you have
   unpublished are not listed."

**Ledger,** `--base a41cd9e3…`: **EXIT 0**. 5 hunks, 4 (b), 1 (c), none unexplained; 58 ON THE BASE notes.

**Gates, all on this tree:** lint 0; platform 22,092 tests, 22,089 passed, 0 failed, 3 skipped (existing); rules 420 of 420 (the second of
its two parts; exit 0 for both); callable isolation 5 of 5; boundaries 101 of 101; challenge-finish 676 of 676; both builds and the
first-load budget 0. All 48 earlier platform mutants run again, red. No browser file changes. The functions manifest names this
function and S1's three, as before.

## E1, the first cut (replaced: the hashes and counts below are its own)

**Server only, off.** One new server function: **`getGoalEvidenceReport`** (`functions/mathPathFunctions.js`). No screen calls
it; no rules, no index, no browser file. Code allowed by Q142 (recorded in `docs/commercial/owner-decisions.md` as the lanes
lead reported it); nothing to `main` before Friday 8 January 2027.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| E1 | S1c `a41cd9e3b0a669a2143a5ae4798d89fbdb8a64a0` (tree `2a5ea3bacca08bbdf1c3ecb98fad45da97955727`) | `7f29c393d849431d816542a865c2867d311ad191` | `7fe5c1f8cb37dcf81617d077d325b703a47c1143` | `d76e8b3709f798c57756fead2d2282ef10d6d38e436bbfb552c7015bef721709` |

**Ledger,** `node scripts/switch-ledger.mjs --base a41cd9e3b0a669a2143a5ae4798d89fbdb8a64a0`: **EXIT 0**. 5 hunks: 4 (b),
1 (c), none unexplained. 58 ON THE BASE notes: S1c's 57 and S1c's own one.

**For the audit to look at first: one line added to an existing test.** `tests/platform/gradesIndexExemptions.test.mjs` keeps
an exact list of the places that may use `studentsOfClassFilter`, and says a new one is "a reviewed edit to this list".
`singleClassGuard.test.mjs` requires new code to use that filter, so E1's one roster query is added as a second entry. No
check is changed. Four mutants around the entry were each red.

**Choices the plan left open, for the audit to rule on:**
- An assignment the teacher has unpublished is left out; an archived one is kept.
- An assignment on a chosen skill with no date is not listed, and the answer says so (`undatedClassWork`).
- A clear takes back the student's latest My Path recommendation, whoever cleared it.
- With no first date asked for, class work starts on the day of the first goal shown.
- Past 500 goals the student list is left out too, not only the totals and the skills.
- An ended goal older than the sixty weeks of history shows its saved result and no level.
- Past 100 student accounts in the class (turned-off ones included) it refuses before the goals are read.
- The sign-in must say the email is verified; one that says nothing is refused.

**Tests.** 26 new (24 platform, 2 emulator). 48 mutants on the platform tests, 8 on the emulator tests and the 4 above: all
red. Every new test is turned red by at least one. The mutant to test table is in
`docs/plans/switch-ledger/notes/goal-setting-build.md` (in the patch), section E1.

**Gates:**

| Gate | Result | Run on |
| --- | --- | --- |
| lint | exit 0 | the delivered tree |
| platform, whole | 22,091 tests: 22,088 passed, 0 failed, 3 skipped (existing) | the delivered tree |
| rules | 420 of 420 (the second of its two parts; exit 0 for both) | tree `5837ff2b1c3c` |
| callable isolation | 5 of 5 | tree `5837ff2b1c3c` |
| callable boundaries | 101 of 101 | tree `5837ff2b1c3c` |
| challenge-finish (holds E1's emulator tests) | 676 of 676 | tree `5837ff2b1c3c` |
| build, build:firebase, first-load budget | exit 0, within baseline | tree `5837ff2b1c3c` |
| first load, exact bytes | identical: 136,885 / 707,522 / 821,217; every file of the browser build is identical to S1c's | tree `5837ff2b1c3c` |

The delivered tree is `5837ff2b1c3c` plus that one test line and six lines of notes, so the other gates were not run again.
The functions manifest against `main` 277 to 281: this function and S1's three. It exits 1 on any difference; that is expected.
Two earlier whole runs were red and are fixed: the roster query first named `classId` itself (`singleClassGuard`), then was
not on the list above; and the emulator test compared the whole database while other suites were writing to it. It now
records every request the report sends, allows only reads, and compares this suite's own documents.

**Time and memory:** 200 lessons of 87 KB read in 0.9 to 1.3 seconds in a process of its own, 110 MB to 134 MB at the most
(the function has 512 MiB). Emulator figures, not production's.

**Not run:** the browser journeys (no browser file changes) and the other emulator suites.
**Next:** E2 and E3 wait until the audit has taken E1. S2 does not start.

## E2

The student's "My goal" panel, on My Math Path's My Progress. **No server function is new or changed**; it calls S1's `getMyGoal`,
`suggestMyGoals` and `setMyGoal`. Off. No rules, no index, nothing stored that is new, except "Not now" on the device.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| E2 | E1 re-cut `4f33624b40430af9d5208339c210a249b108b688` | `a329f9f16810e6917d8fdd8a0d958f42444cbe20` | `4127b1c877e315e720c37eaf23cff0fc2aafc5fc` | `e4399d85b94037842e544a852ddd8d2a6b99fa0f55dfaf9872ef49177e6fba33` |

**Pictures,** from the real screen with goals on and a made-up student: `slice-patches/evidence/E2-pictures/`.

**First load, exact gzip bytes, against S1c** (E1 changes no browser file):

| | Sign-in | Student's Home | Teacher's Home |
| --- | --- | --- | --- |
| Goals off | 136,885 (0) | 707,522 (0) | 821,217 (0) |
| Goals on | 136,892 (+7) | 707,580 (+58) | 821,296 (+79) |

- **Off: all 783 files of the browser build are identical,** names included.
- **On: within the budget, which is not raised.** None of the panel is in a first load. The bytes are file names in lists and a
  small shared helper's own file, and move by tens with any edit. The panel is in My Math Path's own file (240 to 255 KB before
  compression), fetched when a student opens it.

**What the audit asked of E2, and where it is held:** the build constant, `LATER_DISTRICT_SWITCHES.studentGoals` and the profile
equal; the lock on the first step and the last; the day in Central time, checked with the device in four time zones; the teacher sentence
before a goal; Set pressed twice makes one goal; a refused or failed call says so and asks nothing again by itself; "Not now" by
student. All in `studentGoalPanel.test.mjs` (15) and `studentGoalPanelFold.test.mjs` (5).

**For the audit to look at first:**
1. **`vite.config.js` has one line beyond the agreed constant:** it tells the build that four goals modules run nothing when
   imported. Without it 1.5 KB of their constants stay in the Path screen's file with goals off. A test builds the screen both ways.
2. **The plan said a file of its own, fetched when opened.** Measured, that cost each Home about 1.1 KB with goals on, as the
   bundler split what it shares. The panel is in My Math Path's own file instead.
3. **`arguments[0].myGoal`** in `MyMathPathProgress.jsx`: a named prop would stay in the off build.
4. **From Secure, one level up is Mastered,** which also needs a harder question the student may not have met. S1's server accepts
   that goal, so it is offered, once, with a note saying what Mastered needs.

**Choices the plan left open:** "do my Corrections" is not offered (this screen is not told whether there are any); "Not now" lasts
the rest of the school week and leaves a "Set a goal" button; suggestions are asked for on pressing "Set a goal", not on opening; after a
failed set, one read asks whether a goal was set after all; a class whose district is not known sees the server's sentence.

**A comment that is now out of date, not changed because the file is the integrator's:** `districtLaterScreens.js` says the device asks
there before the goal card. It asks the build constant, held equal by a test.

**Ledger,** `--base` E1's head: **EXIT 0**. 8 hunks, all (b), none unexplained; 63 ON THE BASE notes (E1's 58 and its own 5).

**Mutants:** 42 on the platform tests, all red; the table is in the lane notes, section E2.

**Gates:** lint 0; platform 22,112 tests, 22,109 passed, 0 failed, 3 skipped (existing); both builds and the budget 0: on tree
`2bd8b72f81fb`, which differs from the delivered one only in the lane notes' first-load numbers. The browser check, 72 of 72 at 375
and 1366 pixels, light and dark: goal set by keyboard alone; a teacher's read-only view and the Path Simulator draw no panel and
make no call. It is run by hand, not in CI.
**Not run:** the emulator suites and the rules (no file under `functions/` changes), and the CI browser journeys.

**Next:** E3 waits until the audit has taken E1's re-cut. S2 does not start.
