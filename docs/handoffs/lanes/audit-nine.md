# Audit nine: verdicts

Independent audit lane for the integrator. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue: the new teacher view (`claude/lane-teacher-view-standard`), taken over from audit seven, which keeps the new student view.

## Polish notes

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Class → Attendance, with the keyboard | After every Present, Late or Absent, the keyboard's place is lost and Tab starts from the top of the page. The classic screen does the same | Marking a class of 30 means starting over 30 times. The buttons are switched off while they save, which drops the focus | Any teacher who works by keyboard |
| Class → Attendance | One large message for each mark, three at a time, over the "Reason and earlier marks" of four students. A first mark is called "Attendance correction saved … any earned extension was reconciled" | Nothing was corrected, and the words are the system's own | Every teacher, every day |
| Grading → Gradebook on an upright iPad (after P10) | Rows 81 px high; at 1366 wide the usual row is under 60 | The tidying stops at laptop size | A teacher on an iPad |
| Grading → Gradebook at 1366 wide (after P10) | "Establishing Baseline" sits beside some names and under others | Rows of uneven height with no visible reason | Every teacher |
| Home, "Something to check" opened (P9) | "Home is showing live/system information from the lightweight roster. Full academic-history findings load only on detail screens." | It describes how the page is built, not what to do | Every teacher; first thing a visitor opens |
| Grading → Tests | "Controls require the signed-in teacher role; there is no browser-stored proctor PIN." | Internal | An instructional coordinator looking at testing |
| Grading → Mastery | "Active Texas Course Registry", "56 TEKS expectations loaded · current STAAR readiness/supporting metadata available", "Full JSON" | Internal | The same visitor |
| Plan → Assignments | "Content V1", "ONTIME" on each card | Internal labels. P4 turns them into words | Every teacher until P4 |
| Setup → Schedule, and the gradebook before a class is chosen | Headings and some text centred, the rest from the left | Two styles on one page | Every teacher |
| Top bar up to 1240 px wide (after T1), with the keyboard | From the class chooser, Tab goes down to the tabs, then back up to Find | Order on the page and order by key differ. The phone layout has done this all along | A teacher on an iPad with a keyboard |
| Phone (after P5) | Buttons at least 32 px high; an upright iPad gets no larger ones | 44 px is the usual size for a finger | A teacher on a phone or iPad |
| Any one-class or TEAMS screen, when the list of classes could not be read (after P17) | "No classes yet. Only an administrator can create one." Home adds "reload this page"; the other screens do not | A failed read is told as a fact, and sends the teacher to the wrong person | A teacher with classes on a bad connection |
| Setup → Math Tools (after P18) | Two titles, "Math Tools Lab" and "Math Tools Preview Bench", a tall blue banner, then the list | The tools start halfway down the page | A visitor who asks to see the tools |
| Browser extension (X1), once the new view is the default | "Grade Export (new view: TEAMS → Sync)" | The standard view will be the one in brackets | Every teacher who uses the sync |

## P12 to P20 and the new default flip (`ea1ee32a8`): interim, runs still going

**No verdicts yet.** The full platform suite on P20, the parity journeys at four sizes and the plain-district walk have not finished. This section says what is settled.

All 23 sha256 match the lane's list. P1 to P20 and the flip apply in order on main `4d3a1e29f206`; T1 and X1 each apply there alone.

| Patch | sha256 | Tree on main `4d3a1e29f` | Owed so far |
| --- | --- | --- | --- |
| P12 no TEAMS words | `e202a76b62a2` | `be59b3e6a046` | Nothing |
| P13 both sections | `d1827f060f8c` | `74a1ad71dd53` | Nothing. Settles P7's two-section fault: **P7 must not merge without it** |
| P14 Home fetch | `90d838730b34` | `c244441980a8` | Nothing |
| P15 CI journeys | `b192eaf693ee` | `d7dbb0002058` | Nothing found by reading; waits for the journey run |
| P16 first hour | `704bcdd94847` | `cb72f8b68531` | Nothing |
| P17 no classes | `65291dc2b851` | `2b9dd5e4778d` | Nothing |
| P18 Math Tools | `07973e339358` | `eb9dba0d8001` | **Classic keeps the new opening after a switch back** (below) |
| P19 owed items | `dd2da31ecff6` | `e755641aec5e` | One test still missing, from P7 (below) |
| P20 titles | `8ab53b9bc67a` | `0e8dae499f9a` | **Classic keeps the new titles after a switch back** (below) |
| Default flip | `1abf1ecd86b5` | `61a42e10f804` | **HELD** for the owner's yes |

- **Owed, P18 and P20.** An open screen does not notice when the teacher changes view. Going back to Classic with Conduct or Tests open leaves the new title on the classic page, and Math Tools shows "Choose a tool" with no tool, where Classic opens one. Going to the new view with Discipline Tracker or Secure Exams open keeps the old title. Seen in the browser. Accounts, Readiness and Mastery are written the same way; I did not try them.
- **Owed, P7: one test.** An already exported lesson being relabelled still passes the unit tests and the `files` journey.
- **Settled:** P13 and P19 hold the five attendance faults that passed before; all five are red now. P19 lists the four missing settings, and Home no longer says "Nothing waiting" when it cannot know.
- **A teacher who has not opted in.** Of 24 classic screens at 1366 light, 22 have the same pixels. Grade Export and Mastery differ by 111 and 11 faint pixels at the edge of letters; same words and layout. At 390 dark all 24 have the same pixels. In the page's code only the two invisible labels from P10 differ.
- **First load:** sign-in 133.7 KB and student home 691.0 KB unchanged; teacher home 802.1 to 801.9 KB.
- **Home after the flip**, from the production build, the teacher's own files as sent: Classic 113,580 bytes, new view 130,714, so **17,134 more**. The lane measured 17,468 more and says its target is not met. P14 took 27,440 off. Reads with 7 classes: 619 against 613, plus 7 TEAMS sync calls. The classic Home is no longer fetched.
- **Planted faults, unit tests:** 11 of 21 red. Of the ten green, seven were tried in the journeys: two red (P14's early fetch, P16's note), five green. Green and optional: the questions list staying shut when questions cannot be read (P14); the job cards shown to a teacher with no class (P17); every lesson called "not due yet" in the grid, and Home saying "Nothing waiting" (P19). The other three, Classic's titles and Math Tools, are being tried on the older tests.
- **Checks:** ledger, lint, build and first load exit 0 on each of the nine and the flip.

## The new teacher view (`claude/lane-teacher-view-standard` at `f0c07e00f`): T1 can go first; four patches owe something; the default flip stays held

**The full platform suite has not finished on any of these.** "TAKE" below means nothing is owed and nothing I ran failed; merge once a full suite passes.

| Patch | sha256 | Tree on main `53cb8403c` | Verdict | Owed |
| --- | --- | --- | --- | --- |
| T1 upright iPad | `a47601c9bcbe` | `34346d6059e0`, alone | **TAKE, first** | Nothing. P1's ledger file must be cut again after it |
| P1 parity | `2c9b3127d91c` | `3f636b9a35ee`, alone | **TAKE** | Nothing |
| P2 attendance | `985579f57ff2` | `d4c54330ab59` | **TAKE WITH CHANGES** | Tests for what it saves (below) |
| P3 class settings | `2a1d9598e716` | `edc068cff991` | **TAKE WITH CHANGES** | Four settings are missing from "every" setting |
| P4 plan | `13cd8edbd0d5` | `843601f6218c` | **TAKE** after P3 | Nothing |
| P5 phone | `67065f9c32b2` | `46c3ea4bdb58` | **TAKE** after P4 | Nothing |
| P6 routes | `720f5599dbef` | `e2c9e64a280c` | **TAKE** after P5 | Nothing |
| P7 files | `18b28be85371` | `94824114717d` | **TAKE WITH CHANGES** | Can say "In TEAMS" when some students' grades have no place there |
| P8 held Recoveries | `cf16d3cd6a75` | `fcdda0d71c4f` | **TAKE WITH CHANGES** | Home says "Nothing waiting" while one waits |
| P9 who and why | `9ebf810a838a` | `e20a8e56710b` | **TAKE** after P8 | Nothing |
| P10 tidy | `c2877c9b56d4` | `a62d6696ce8b` | **TAKE** after P9 | Nothing |
| P11 full load (test data) | `d486c94a7c27` | `d886ba271a76` | **TAKE** after P10 | Nothing |
| X1 extension words | `4cc822a9ca43` | `37dd81c44942`, alone | **TAKE** | Nothing |
| Default flip | `69f0786f8bd2` | `6374071ed88a`, after P11 | **HELD** | The owner's yes; not before T1 and the Home fetch patch are in |

Every sha256 matches the lane's list. On the lane's own base `c874fbe1d` every tree matches its README. P1 to P11 and the flip are one stack.

- **Owed, P2: tests.** I made each of these wrong on purpose, and both the unit tests and the attendance journey still passed: a mark for a past day saved under today; "Shorten it" keeping the extension; "Not excused" saved as excused; "Checked in" saved as dismissed; the typed reason thrown away.
  The code is right today. These decide who gets extra time, so they need holding. A silent failed save and a lost earlier mark did go red.
- **Suggested, P2:** a reason typed before pressing Absent and then Excused is saved with the Absent, and the Excused that counts has none.
- **Owed, P3:** the list says it is every per-class setting. Missing: what a used Practice Pass gives in TEAMS, automatic weekly publishing to Google Classroom, which lessons the sync sends, and the long-game notices switch. Add them or do not say "every".
- **Owed, P7:** a class can be linked to two TEAMS sections. If the lesson exists in only one, or in one since unlinked, the lesson leaves "To export" and says "In TEAMS", so the other section's students are missed. I ran the rule on that case and it answers yes. It must hold for every linked section with a grade, with a test.
  Also from the code: what it reads is written when the TEAMS assignment is made, which is before any grade is in it. "In TEAMS" can be early.
- **Owed, P7: two test gaps.** A lesson already exported being relabelled stays green everywhere. The `files` journey can read its first count before the list is ready: it failed twice that way ("25 of 0 to export") with the screen correct, and passed on repeats. Fix that before it is a CI job.
- **Owed, P8:** with one Recovery held, To review lists it and Home's Grading card says "Nothing waiting". Seen in the browser. The card is meant to count what that screen shows.
- **T1 does what it says.** On main, every screen from 761 to 860 px wide starts 558 px down, and up to 1180 px some tabs are out of sight: 95 findings at 13 widths. With T1: none. The jump to a heading clears the taller bar (93 px, 116 allowed).
- **A teacher who has not opted in sees no change.** All 24 classic screens, main against patch, same pixels: P7 at 1366 light and 390 dark, P11 at 1366 light, T1 at 834 light. The page's code also matches, except two invisible labels in P10. The few differences in read or call counts between runs were timing: they went away on repeats.
  One cost: from P6, a classic teacher who opens the TEAMS gradebook also downloads the new view's styles (28 KB written, 5.5 KB sent). Nothing looks different.
- **Added to the first load? Nothing:** sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB, before and after. Built files that differ: 24 from main to P7, and 12 from P7 to P11, all teacher screens or build stamps. T1 changes one, the new view's styles; X1 changes none of the site.
- **Same writes and calls, attendance.** Present, Late and a past-day Late are identical in both views. Excused on a student not yet absent writes an extra plain Absent first; it does not change a deadline or a grade.

### If the new view becomes the default

- **Who changes:** every teacher who never chose, on every device; anyone who once went back to Classic, one time, because that was never recorded; and anyone whose browser blocks storage. The choice is kept per device.
- **Ways back:** the account menu's Classic view (kept after a reload), `?classic=1` in the address (now kept too), and the button shown if the new view breaks. All four faults I planted in these went red.
- **What Home fetches, 7 classes and 165 students:** the same live lists, plus one TEAMS sync call for each class (7) that Classic does not make; 619 reads against 613. It still downloads the classic Home (27 KB sent) without drawing it, which the lane is removing.

### What ran

- Main `53cb8403c`, each patch in order: ledger, lint, build, first-load check. All exit 0, none unexplained. The ledger's own test: 14 of 14 on the flip, T1 and X1.
- The new view's unit tests: 118 of 118 at P7, 140 at P11 and 141 with the flip (with the attention-list tests). T1's related tests: 642 of 642.
- The parity journeys at P11: 1366x768, 834x1112, 768x1024 and 390x844, light and dark: 103 passed, 10 findings. Eight are the two upright sizes: Home over two screens tall, and P10's rows. With T1, Home is right at 834 and 2.08 screens at 768; the rows remain. The other two are timing: the `files` count above, and a message measured while fading in.
- Keyboard only at P11, 1366 light: 10 screens, every stop named, visible and marked, except that my check saw no mark on the attendance date the first time; on a second look it has one. No student in any address.
- Planted faults, unit tests: 26 of 41 red. The 15 green were tried again in the journeys where one covers them; red there: P5's small controls, P8's "Open work", P9's names shown unasked. Beyond what is owed, green and optional: P1 "no recent session" shown while still reading; P6's short list and P7's group shown in Classic too; P8's count shown while loading; P9's shorter classic list and its weekly path link.
- The flip's own journey at 1366, 834 and 390 light: passed at each.
- X1: 31 of 31; one of two faults red.
- **Full platform suite at P7: not completed.** It was stopped by a time limit on this machine after 21,907 passes and no failure. P11 is not run by itself; P20, which contains it, is running, then the flip and X1.
- The 29 existing teacher journey files at P11: 22 passed, none failed, the rest still running.
- Keyboard only with T1, 834 dark and 390 dark: 10 screens each, passed.
- **Not run:** P1 to P6 each with a full suite; a comparison of writes for the return check-in, Keep and Shorten (same functions as Classic, by reading), routes and Library.
