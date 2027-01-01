# Audit, track 6: closed days, bell times and the course list per district and school

Branch `claude/lane-audit-t06`. The lane: `claude/lane-t06-district-calendar`.

## Where it stands (30 December 2026)

- Read: the brief, the auditors' section and the lane rules.
- Launch line read at `ad2e1ba374aa` (tree `e0e6a530627c`). The trial folder is not on it.
- Audited: pieces A (second cut), B, D and the workflow file. Verdicts just below.
- `npm ci` at the root and in `functions/`: both clean.
- Shared sealed rig (`8590bdb9345e`) on that commit: started, last line "proved" (chromium), then stopped.

## Records only, for one landing of the line and these pieces, `7812508b9` (31 December 2026): TAKE on all three, one to be used

Needed only if the launch line and track 6's pieces reach main `666581f983f9` in ONE landing. They change `docs/plans/switch-ledger/` and nothing else. No code file moves.

| File | sha256 | Tree before | Tree after | Joined records | Verdict |
| --- | --- | --- | --- | --- | --- |
| A-TO-C1 | `8e9a9d8902f3` | `dbeb3b582257` | `b83288f59be7` | 4 | TAKE |
| A-TO-D2 | `a23793b02cda` | `12c8b464c7cc` | `f8df3b43c0a5` | 5 | TAKE |
| A-TO-C4 | `f51ca48c24ed` | `23109ac8c4d3` | `b0240d8e89d8` | 8 | TAKE |

- Rebuilt by me and equal. **Ledger from that main: fails without them, 0 with each.** From the line itself they fail, as the lane says they must: they are not for a landing in two steps.
- I read every joined record. No word of a replaced record is lost, and no other record in those files is changed. The three that hold a change that ACTS keep its box: "a" for `ClassesAdmin.jsx`, "d" for the
  two of `AppShell.jsx`. In the others every change is off as shipped, and the box is "b".
- They hold for this line and this main only. If either moves in one of the seven files, they must be made again.

## C4, `b715f081f9b2` (31 December 2026): TAKE. Nothing is owed by the lane any more

One file for all three bases, sha256 `7b5ede69a386`, on C3. Trees after it, rebuilt by me and equal: base `dc1d6f2517de`, trial `0919a5c973ce`, launch line `23109ac8c4d3`.

- **What I asked for is really made.** While a browser has not heard its district's closed days, a lesson stays open on the screen for a student with a date of their own, and is not called late; for nobody
  else, never before it opens, and at most 31 days past that date. When the days come the screen follows them. The server judges every answer as before: no server file is changed.
- **Accepted:** in that time a student may do work that the server then does not count. They read the app's own words for it. No new words in this file.
- **Moved, not changed:** two parts of C3 are fetched later than the first page. If one cannot come, nothing is changed and the teacher is told.
- **Switch off: the built site is the base's byte for byte on all three.** Ledger 0 on the line and on the base. Lint: no error.
- **My breaks: 19 of 19 red.** The walk on the sealed rig ("proved"): 88 of 88. I looked at the new picture.
- **Unit tests that touch the lesson rule, the calendar or the sign-in, on the line's end tree: 167 files, 1,978 tests, 1,976 passed, 0 failed, 2 skipped by a file that is the base's own.**
- **The whole suite on that tree is the lane's run, not mine:** 25,796 and 2,165, 0 failed, 2 skipped. Not run: the emulator suites again (no server file changed since C3, where I ran ten), CI's browser jobs,
  Firefox, WebKit.

**Before track 6's switch goes on, outside the lane:** the owner's yes to the new words, and the integrator's yes to `functions/accountsFunctions.js` for D2.

## C3, the last cut, `1f15d6ee9201` (31 December 2026): TAKE. One thing is owed before its switch goes on

| Where it goes | sha256 | Tree before | Tree after | Verdict |
| --- | --- | --- | --- | --- |
| C3-EACH-BROWSER-FROM-THE-SIGN-IN, on the base | `e183a7866439` | `0ab49328edc7` | `243fb25519ca` | TAKE |
| C3-OVER-THE-TRIAL | `efb81ed70371` | `a8bbb4160161` | `b0ca7cc93c6c` | TAKE |
| C3-ON-THE-LINE | `e11940983348` | `12c8b464c7cc` | `6cb62fc7263b` | TAKE |

All three rebuilt by me and equal; they make the same change. My changes 17 to 23 are all really made, and a student's time in a lesson is always written.

**Owed before the switch goes on, not before this file goes in: C4.** While a browser has not heard its district's closed days, a lesson must stay open on the screen for a student with extra time by
right; the server decides. **It has come and is a TAKE, above.** The new words need the owner's yes, as before.

- **Switch off: the built site is the base's byte for byte on all three** (0 files different). Ledger 0 on the line and on the base. Lint: no error.
- **My whole suite, on the line with C3 on it (the lane had not run this one): 25,793 tests, 25,791 passed, 0 failed, 2 skipped by a file that is the base's own; `tests/tools` 2,165 of 2,165.**
- **Emulators, same tree:** ten suites, 913 of 913, the rules' 616 and the callables' 168 among them. My own 13 cases beside the lane's 22: green. A student is told their own district's days and
  nothing else, and can neither open the administrator's page nor save; a person with no role is told nothing.
- **My breaks: 31 of 31 red.**
- **On the sealed rig** ("proved"): the page's walk 86 of 86, laptop and phone, light and dark, nothing outside reached. I looked at the pictures: a due date on an open page is put right when the days come.
- **Known and accepted:** with the switch on, the discipline screen reads 60 days of violations at once; every count still uses ten school days only. The server hands over 5,000 at most, so a teacher
  with more than that in 60 days would be short. To be put on the switch's list.
- **Not run:** the whole suite on the base and over the trial with this cut (the lane's run on the base: green), CI's browser jobs, Firefox, WebKit.

## THE JOINS ON THE LAUNCH LINE, `745b83aa9f33` (31 December 2026): TAKE on all seven, without C3

Read from `claude/lane-t06-district-calendar` at `20dcc0af39af`. The line's tree is `948363335eb8`. In this order, each rebuilt by me from its file and equal:

| Piece | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| A-ON-THE-LINE | `0337f91583ad` | `72b8120b8efd` | TAKE |
| B | `d18b4fbad0fa` | `50926ffbcb01` | TAKE, in one step with the workflow file |
| Workflow | `6f1a8a1fdb0d` | `2cbd7e4d51f7` | TAKE; the integrator places it |
| D1-ON-THE-LINE | `4839430afae4` | `717e0e157866` | TAKE |
| C1 | `906de80a4bd1` | `dbeb3b582257` | TAKE |
| C2-ON-THE-LINE | `4e9bc396e23a` | `c8b0b700908f` | TAKE; its words need the owner's yes |
| D2-AFTER-C | `e1e50f3d7fb9` | `12c8b464c7cc` | TAKE; NOT READY until the integrator says yes to `functions/accountsFunctions.js` |

- A, D1 and C2 change exactly the lines already passed in the sixth cut; the other four files are the same bytes. The same places read the shipped closed days.
- **Built site at the end: 0 of 744 files different** from the line's own. Ledger 0 at each step.
- **Emulators, on the end tree: nine suites, 743 tests, 743 passed**, the 616 of the rules among them.
- **Unit tests, on the end tree: the 203 files that touch what is changed, 2,339 tests, 2,339 passed.** None skipped.
- **The whole suite on this tree is the lane's run, not mine:** 25,757 and 2,165, 0 failed, 2 skipped (a file that is the base's own). Mine was on the tree with C3 on top; I stopped it when C3
  was withdrawn, with two of eight parts ended (6,242 passed) and nothing red.
- The line's newer tip `a3d74e2c1dcc` differs from `745b83aa9f33` in one README that no piece touches.

C3 was withdrawn at that time (`b6fae62d3717`, and `37156326faae` over the trial) for my changes 22 and 23. The new cut is above.

## Piece C3, `7ebcb2602f1c` (30 December 2026): TAKE WITH CHANGES, 17 to 20

`e0cf08e14cc2` on D2-AFTER-C, tree `5e37b169633c`; over the trial `945887513a24`, tree `8b3c3f62d213`; both rebuilt and equal. The seven files passed before are the same bytes, and
**their TAKEs stand.** Everything below acts only with the switch ON.

17. **The browser files the answer under the district its sign-in names; the server may answer for the district the person's own record names.** Where the two differ, one district's
    days are kept on the device as another's. Shown on the emulator and with the browser's own module. The answer must say whose it is. (How: with the lane.)
18. **"The server works out every date that counts" is not so for a teacher's attendance extension: the browser works that date out and it is STORED.** With no answer yet, and a
    break from 11 to 13 November, an absent student's new due date came out as 11 November, a closed day, where 16 November is right. So, to the lane's second question: do not stop the
    sign-in; stop that one action, in words, until the calendar is known. The same for the current district when it has a calendar of its own that has not come.
19. Asking again never ends: it goes on after sign-out, each new sign-in of the same district starts one more round (four sign-ins, four times the calls), and a refusal that will never
    change is asked for every 30 seconds in every browser of the district. End it at sign-out, keep one at a time, and wait longer each time.
20. If the small file cannot be fetched at sign-in, the person is signed OUT and shown the browser's own technical sentence. It should be the app's usual "MathMaster was just updated"
    way. A sign-in page left open over a release is the likely case (by reading; the words were run).

**WITHDRAWN by the lane at 21:07 UTC: it takes all four, and cuts C3 again (tree `09526a182737`, not yet sent).** I stopped my whole suite on `5e37b169633c` at its word, with no red
until then. For the new cut I ask one thing more, 21: "Shorten it" on an extension review must work its date out again as it is pressed.

**Looked at and right:** a student reads only their own district's calendar, whatever the request names; an account with no role is refused; one district's copy is not used for another's
on a shared device, but for 17; blocked storage, a full device, a bad copy and a clock set back are handled; the lane's mend of its own walk is right.

**To put on the list before the switch goes on:** a page left open keeps the calendar it opened with, for days if it is never opened again.

**Seen on it:** built site 0 files different, base and trial; lint 0; ledger 0 on both; this track's emulator suite 21 of 21. 
**Not run yet, left for the next cut:** my breaks, the walk on the sealed rig, a student's sign-in in a browser, the other emulator suites.

## Sixth cut, `66c10da5f863` (30 December 2026). THE CURRENT VERDICTS ON A, B, D1, C1, C2, D2

**TAKE, with nothing owed by the lane. My own whole unit suite on the end tree `0ab49328edc7` has ended green (20:05 UTC): 27,767 tests, `tests/tools` among them; 27,765 passed,
0 failed, 2 skipped by a file that is the base's own.** The lane's 25,602 are the same tests without `tests/tools`. Nine emulator suites on the same tree are green too (below).

| In this order | sha256: base / trial | Tree after: base / trial, rebuilt and equal | Verdict |
| --- | --- | --- | --- |
| A | `0951701423d2` / `3fa0bd0ce105` | `53fbe5db596a` / `d0c7a6f2edf7` | TAKE |
| B | `d18b4fbad0fa` | `503ff3d99afc` / `d72f227ef0fd` | TAKE, in one step with the workflow file |
| Workflow | `6f1a8a1fdb0d` | `ac21c722e6c6` / `b9062f6ea9f2` | TAKE; the integrator places it |
| D1 | `5afcb30aa35c` / `aad36acec0a4` | `c8bb7049c0c8` / `74c3f9406d84` | TAKE |
| C1 | `906de80a4bd1` / `417bef817624` | `45e5906b0520` / `6ddd95c94830` | TAKE |
| C2 | `4223f4e86e1f` / `c0246194ea7f` | `0f33d6431c4b` / `9fd742860c06` | TAKE; its words need the owner's yes |
| D2-AFTER-C | `e1e50f3d7fb9` | `0ab49328edc7` / `a8bbb4160161` | TAKE; NOT READY until the integrator says yes to `functions/accountsFunctions.js` |

- **Changes 12 to 16 are really made,** each with a test that goes red without it: my breaks 8 of 8. The planner's copy holds every file it needs on A's tree and at the trial's end.
- Every changed line read; only A and C2 differ from the cut before.
- Built site: 0 files different after A, after C2, at the end, and at the trial's end. First load change 0 / 0 / 0 on both. Lint 0 and ledger 0 on all seven steps and at the trial's end.
- **The current district:** 75,862 answers with the switch off and 61,238 with it on equal the base's.
- **Districts apart:** the lane's 20 emulator tests and my 11 cases green, 700 random saves among them.
- Sealed rig on the end tree: "proved". The page's walk on it: 60 of 60, laptop and phone, light and dark; nothing outside was reached.

**Before the switch may go on** (nothing here turns it on): the list in `docs/plans/switch-ledger/notes/own-closed-days.md`. No browser is told its calendar yet, and only `saveClass` loads one.

**Not run:** CI's browser jobs; Firefox and WebKit; the whole suite over the trial or on the trees in between; a district administrator's tab in a browser. The planner's emulator suites other than the nine below are the lane's to run.

**Emulator suites on `0ab49328edc7`, all green:** the whole rules suite 616; student-first-sign-in 39; district-jobs 29; record-district 16; secure-exam-auto-finalize 11;
district-settings-read 11; lesson-import 6; callable-isolation 5; warmup-reopen 1.
**Not built, so not audited:** anything per school, and the bell times.

## While the sixth cut was made (30 December 2026)

- **The workflow file `6f1a8a1fdb0d` must land in the same step as B, not after it.** Without it `integrationSuiteCoverage` is red from B onwards, and so CI is; with it, green.
  I checked both. It is under `.github/`, so the integrator places it. My "TAKE, with B" stands; I had not run that test on B alone.
- C2 as cut (`dd4fd00bc17b`) also turns `preproductionResetLiveSchool` red (change 16). The lane found both with its own whole suite, before mine had got there, and has cured them.
- I stopped my whole suite on `a1816326d971` unfinished: every piece in it is being cut again. It runs on the new end tree.

## Fifth cut, `3b5eb9e3115b` (30 December 2026)

All sums and trees rebuilt and equal, end trees `a1816326d971` (base) and `46174b20603e` (trial).

| Piece | sha256 | Verdict |
| --- | --- | --- |
| A | `3c295d7604f4` / trial `6a3a452ae957` | **NO, as it stands: change 12. It acts with the switch OFF.** My "nothing owed" on the third cut is withdrawn |
| B | `d18b4fbad0fa` | Changes 10 and 11 are made; nothing owed. Falls with A until A is cut again |
| D1 | `5afcb30aa35c` / trial `aad36acec0a4` | Nothing owed; falls with A |
| C1 | `906de80a4bd1` / trial `417bef817624` | Nothing owed; falls with A |
| C2 | `dd4fd00bc17b` / trial `6541b2c10f61` | TAKE WITH CHANGES: 13, 14, 15. Its words are the owner's to say yes to |
| D2-AFTER-C | `e1e50f3d7fb9` | Nothing owed; falls with A; NOT READY until the integrator says yes to `functions/accountsFunctions.js` |

**Changes**

12. A: **the server's copy of the weekly My Math Path planner would not load once deployed, so every student's short week would be refused.** The copy
    (`scripts/sync-functions-weekly-planner.mjs`) lacks `functions/shared/closedDays.mjs`. The script takes block comments out before line comments, and
    a line comment in `supportDeadline.mjs` with `/*` in it hides all of that file's imports. It cost the base nothing. Red on every tree with A, green on
    the base: `weeklyPathShortWeek.test.mjs`. One line in the script cures it (tried: 11 of 11, and the copy gains that one file). A test should hold that
    every file the copy imports is in the copy.
13. C2: when a save works and only the reading after it fails, the page says "Not saved." It must say that it was saved and could not be shown again.
14. C2: "Staff day, no students" is cut off in the Kind menu, on a laptop and on a phone.
15. C2: no test holds that the page opens on the school year today is in (break: always the first), nor, but for the browser walk, the tab's own address.

**What I ran**

- **The whole unit suite on A's tree `d7c637e68509`:** 24,637 tests, 24,634 passed, 1 failed (change 12), 2 skipped by the suite itself.
- Built site 0 differences after each of B, D1, C1, C2 and D2, and at the trial's end; lint 0 and ledger 0 on the same six trees.
- Emulator: the lane's 20 and my 11 cases, all green, the backup put back and the 700 random saves among them. Callable isolation: 5 of 5, so the
  line written by hand is right.
- Sealed rig on `a1816326d971`: "proved". C2's walk behind the same seal: 56 checks passed, laptop and phone, light and dark; nothing outside was reached.
- My breaks of B's last changes, C1 and C2: 17 of 19 red (the two are change 15).

**Not run:** the whole suite on the end tree (running); CI's browser jobs; Firefox and WebKit; the other emulator suites the planner names.

## Small re-cut, `babdf4f1d76a` (30 December 2026)

- B `eec435bd15ad` (tree `47bcdd4e1258`; over the trial `b7f1aed13380`), D1 `a28bc6ac5bef` (`68494cb1503a`), D1 over the trial `310aae63966e`
  (`a8bd87a4681f`), D2 `3920ba8cce09` (`2bdd4290c695`; over the trial `73f56223075e`). All rebuilt and equal. Only the store, its emulator test and
  its ledger record differ from the cut before: the calendar no longer says who saved it. Emulator suite 15 of 15, ledger 0.
- **The verdicts of the table below carry over to these sums: B TAKE WITH CHANGES 10 and 11 (it was made before they arrived), D1 and D2 owe nothing.**
- **The rules line, `9ed8b7987d81`** (tree `df1660c8d761`): **TAKE, as a patch.** An account with a district's label and no role is refused. The whole rules suite is not run by me. It does what it says and nothing more. I ran the same 4,353 tries against the base's
  rules and the patched ones: students, teachers, both kinds of administrator, a parent, no role, anonymous and signed-out sign-ins; their own district,
  another, none and malformed ones; the district switch absent, off and on; nine document names, lists, and saves. It opens 18: a
  person of a district reading that district's own calendar, and only its students, teachers and administrators (narrower than the bell schedule's rule). No save, no list, no other document, no
  other district. Its own 12 tests pass. Not applied; applying it is the integrator's and the owner's.

## Fourth cut, `1c3efcb3917f` (30 December 2026)

| Piece | sha256 | Tree after: base / trial, rebuilt and equal | Verdict |
| --- | --- | --- | --- |
| A | `3c295d7604f4` / `6a3a452ae957` | `d7c637e68509` / `9776220cf66d` | TAKE once my whole suite and the sealed rig have ended; nothing owed by the lane |
| B | `dda44f386490` | `44332dc45845` / `17bc6ce91472` | TAKE WITH CHANGES: 10, 11. Changes 3 to 8 are made |
| D1 | `2340a7bacf1d` / `cc845664fde2` | `3dac0170dea2` / `0eca5ace87f6` | TAKE after B, once the whole suite has run on it. Change 9 is made |
| D2 | `3920ba8cce09` | `284c9f0adfc0` / `01ec4c531f22` | the same, and NOT READY until the integrator says yes to `functions/accountsFunctions.js` |
| Workflow | `6f1a8a1fdb0d` | not rebuilt on this cut | TAKE, with B |

**Changes**

10. B: no test holds that the class-time fact asks for the school year of the day. My break (`classTimeFact.js`, `schoolYearFor()` with no date) stays
    green. Without that line, saving next year's calendar would make this year's answers read as outside the school year.
11. B: a running server that holds revision 2 ignores a stored revision 1 for as long as it runs, so a calendar put back from a backup is not used
    there. Only a load that began before a save should give way.

**What I ran on it**

- Sums and trees; every changed line read. Built site 0 differences after B, D1 and D2, and over the trial after all; lint 0; ledger 0.
- The 75,862 answers off and the 61,238 on equal the base's. 3,000 mixed look-ups: none crossed.
- Emulator: the lane's 15 pass, and all my earlier cases. **Can a save lose or move an old closed day?** 700 random saves over five school years for
  the first and a second district (482 taken, 218 refused): no closed day that was past or under 14 days off was lost, and no student's own due date that near moved earlier.
- My breaks: 23 of 24 red (change 10).
- `RULES-ONLY-NOT-APPLIED`, `7495942455bb`: read, and its tests pass (25 with its neighbour's). No verdict on applying it: that is the integrator's and
  the owner's. To know first: the record names who saved it by sign-in id, so with that line every student of the district could read that id.

## Third cut, `db84d1b5870d` (30 December 2026): made before the verdicts below reached the lane

- **A: `3c295d7604f4`, tree `d7c637e68509`; over the trial `6a3a452ae957`, tree `9776220cf66d`. Changes 1 and 2 are done; nothing else is owed. TAKE once my whole unit suite, running on `d7c637e68509`, has ended green.**
  Re-run on it: sums and trees; every changed line read; built site 0 differences on both bases; lint and ledger 0; the
  75,862 answers off and 61,238 on equal the base's; my breaks 20 of 20 red; 3,000 mixed look-ups, none crossed.
- **B `b272307df6de` (tree `8ef29b58cf17`) and D `790cec182f5d` (tree `4edb637849a0`; over the trial `2b7c090fc55b`, `a3867a04db19`):** trees
  equal. The store and D's own code are as in the cut before, so changes 3 to 9 still stand; my emulator cases fail as before.

- **D cannot be READY** until the integrator says yes to its change of `functions/accountsFunctions.js` (`saveClass`); the lanes lead has asked. The
  screens' menus do not need that change, so it can be a patch of its own.
- Owed by me before any READY: the whole unit suite to its end, and the changed site on the sealed rig. Both are queued for A.

## Verdicts on `080029f80f7e` (30 December 2026)

| Piece | sha256 | Tree after, rebuilt and equal | Verdict |
| --- | --- | --- | --- |
| A, on the base | `6bc222cfcd3f` | `f7cadcb27ff7` | TAKE WITH CHANGES: 1, 2 |
| A, over the trial | `5def0903ac3e` | `49d9691fa7e4` | the same |
| B | `1e47db7ecd6e` | `2a895fbb83f1`; over the trial `bb9ee30355d5` | TAKE WITH CHANGES: 3 to 8 |
| D, on the base | `d45f43ae9be4` | `2511452f00db` | TAKE WITH CHANGES: 9 |
| D, over the trial | `aff3b6bf2209` | `f6d7e60d75b7` | the same |
| Workflow | `6f1a8a1fdb0d` | `7d4239023529` | TAKE, with B |

None is READY: the changes are owed, and my whole unit suite on `2511452f00db` had not ended when this was written.

**Changes**

1. A: a test for the late points taken off when an answer is marked (`latePointsForAnswer`). The code is right; no test holds it.
2. A: the note says `maintenanceMode.mjs` stays on the shipped days. Its count of students' own deadlines does not: on, it is refused until the calendars are loaded.
3. B: **a second school year cannot be saved.** A past closed day may not be taken away, and may not lie outside the school year, so next year's calendar is always refused. The current district's first calendar is refused the same way once this year is over. The cure must keep the old closed days in the answers, or old work's dates move.
4. B: a stored record with no calendar in it (`calendar` missing or null, with a revision) is read as "has none". It should be refused like any other wrong record.
5. B: an administrator cannot save over a stored calendar that is wrong: the save ends in a program error, not words.
6. B: `loadOwnCalendar` refuses a record that names no district; the look-ups read such a record as the current district's. The two must agree.
7. B: a load already under way when a save is made can hold the older calendar for a minute, on the instance that saved.
8. B: no test holds that the 14 days are counted on the district's own clock.
9. D: in the class and period menus, once another course is picked, the course the class already has leaves the menu before anything is saved.

**What I ran**

- Sums, and all trees from the files, on both bases. Every changed line read.
- Built site: 0 differences after A, B and D on both bases. First load change 0 / 0 / 0 on both. Lint 0 and ledger 0 on six trees.
- Off: 75,862 answers over 15 months equal the base's. On: the current district's 61,238 equal the base's.
- 3,000 mixed look-ups for three districts in one process: none crossed.
- Emulator: the lane's 9 cases pass. My own 9: another district's calendar was not reached by any sign-in or request I made. Six failed: changes 3 (two cases), 4, 5, 6 and 7.
- The real rules: 216 tries by browsers at a calendar (read, save, change, delete, list), all refused, with the district switch absent, off and on.
- My breaks: A 19 of 20 red (change 1; made on its first cut, which differs only in where the current district's id is read); B and D 25 of 27 (change 8, and one that changes nothing). The workflow's step broken: its test goes red.

**Not run:** the whole unit suite to its end; the planner's other emulator suites; any browser job; the changed site on the sealed rig (off, it is the base's byte for byte, and the rig is proved on the base; on, no browser is told a calendar yet).

## What the code does today (read at `ad2e1ba374aa`)

| Part | Where it is kept | Per district today | Per school today |
| --- | --- | --- | --- |
| Closed days | one checked-in list, `functions/shared/schoolYearCalendar.mjs` | no | no |
| Bell times | the settings document `classSchedule`, with a district's own copy | yes | no |
| Teaching calendars | `functions/shared/pacingCalendars.mjs`, by district, switch off as shipped | written, off | no |
| Course list | checked-in lists: `COURSES` (`functions/shared/classModel.mjs`, five) and `COURSE_OPTIONS` (`src/platform/rigor/courseProfiles.js`, two) | no | no |

Three server modules work the closed days out once, when they load: `supportDeadline.mjs`, `latePoints.mjs`,
`disciplineTracker.mjs`. One running server answers many districts, so a district's list must be handed to each
call and never kept from the call before.

In the browser the list is read by `schoolCalendarKeys.js`, `LiveClassMonitor.jsx`, `askTeacher.js`,
`studentControlsMigration.js`, `classTimeFact.js` and the two course calendars. All of them, and the server, must
change together, or a due date on screen and the server's differ.

## What I will check on every piece, besides the common list

1. The current district: every closed day, due date, late-point count, bell window and course choice is the same on
   the base and on the patched tree, for every day of the school year and the days either side, not a sample.
2. A person with no district on their sign-in, and a record with no label, read what they read today.
3. A second district with nothing set gets its own empty answer, never the current district's days or times.
4. Two districts asked in turn, and at the same moment, on one running server: neither gets the other's.
5. The same for two schools of one district.
6. Reads and saves under the district rules on the emulator: another district's, another school's, a student's and a
   signed-out one are refused.
7. The screen and the server give the same due date for the same district and school.
8. A bad value (a wrong date, an end before its start, an unknown course) is refused, not read as "no closed days".

## For the polish lane, EX3: a worked example's long equation is not cut off on a phone (1 January 2027): TAKE

**Cut again the same day, and the TAKE stands:** `f4cdbb6f4472`, on main `39c9edb0c258`, tree after it `8d317838b262`; for the posted series `edab794bbae3`. Both rebuilt by me. The only difference from what is told of here is four lines in one test file, `reducedMotionSites.test.mjs`; no line of the app changed. That test was red in the whole suite on the first cut; it is green now, and red when I put a real animation in.

The first cut: `99845493ff55`, on main `39c9edb0c258`, tree after it `076ffaeb2df7` (rebuilt by me, equal). For the posted series: `64022882f4ec`. **It has no switch: it changes what students see today,** so it waits for the owner's yes (EX3) and the integrator's.

- **My own sweep, in the real question engine:** every sixth question, 141 with an example, each slide at 390 px, at 1366 px, and at 320 px with 200% text. On main 6, 0 and 172 of 964 slides are cut in the problem or the words; with it, none, in any part of the slide.
- **Where it fits, nothing moves:** the same places and sizes as on main on all the slides it does not draw anew.
- **It does not go back and forth:** four examples, 300 to 470 px in steps of 3, narrower and wider again, came to rest at every width. Changing the text size with a slide open tells a screen reader nothing.
- **The break:** in all 1,836 lesson texts with mathematics nothing is lost and no bracket is cut. Prices and cases blocks are left alone.
- **Checks:** its own 73 ok; seven older browser checks 2,467 ok, none failed; 199 of 199 tests near it. My breaks 5 of 5 red. Ledger 0. By content, only the player's own file differs in the build.
- **Together with track 13's 01 to 28 and the moving equation below:** 295 of 295 tests, and the four browser checks of these passed.
- **For the owner to see first:** at 320 px and 200% text, a side that is still too long fades where it is cut, and the fade can hide the equals sign. "1.4(9x − 5) − 1.4x = 0.25(x + 3) + 47" rests as "1.4(9x − 5)" over "0.25(x + 3)". The rest is there when the line is scrolled; on main it cannot be reached.
- **Not run by me:** the whole suite (the lane's, still to end), Safari, Firefox, a real phone, a real screen reader, the posted end itself.

## For the polish lane, cut again: a moving graph step's equation is never cut off on a small phone (1 January 2027): TAKE

`37f912f9e40f`, on main `39c9edb0c258`, tree after it `116c50c8b674` (rebuilt by me, equal). It replaces the cut below. It waits for the integrator's yes to `MovingBoard.jsx`.

- **Where the equation fits, nothing moves:** 232 steps of ten graph examples at four sizes, every place and size the same as on main, to a tenth of a pixel.
- **It breaks and goes back together** with the step open, for twelve changes of text size from 100% to 300%, and when the screen is made wider and narrower. Never cut at 200% or less.
- **A screen reader is given the equation once, whole** (read from the browser's own tree).
- **Touch:** at 300% text a line that is still too wide scrolls to its end with a finger, started on the fade too.
- **Switch off:** main's built site, byte for byte, 830 files. Ledger 0. 249 of 249 tests near it, none skipped. The new check 118 ok; CI's two older moving checks all passed.
- **My breaks:** 4 of 5 red, and main's own file red. The fifth, a break before the equals sign and not after it, is not held by the check.
- **Forced colours:** no fade shows there, as its README says may be. A line still too wide can rest cut with no sign of it; met only at 300% text.
- **Not run by me:** the whole suite, Safari, Firefox, a real phone, a real screen reader.

## For the polish lane: a moving graph step's sentence scrolls when it is too wide (1 January 2027): TAKE, then withdrawn by the lane

`37d4c865a46e`, on main `39c9edb0c258`, tree after it `b631f77f9a99` (rebuilt by me, equal). It waits for the integrator's yes to `MovingBoard.jsx`.

- **It does what it says and nothing else.** Switch off: main's built site, byte for byte, 830 files. Ledger 0. 249 of 249 tests near it, none skipped.
- **The new check tests it:** 68 ok with the patch; on main's file 8 fail; my 4 breaks red. One of them, the room above and below a fraction, is red only with CI's fonts. CI's two older moving checks: all passed.
- **On the sealed rig** ("proved"): a finger scrolls the line to its end, on the formula and on the words; the arrow key too, and the slide does not change. It becomes a Tab stop when the text is made bigger while the step is open, and stops being one when it is made small again.
- **To be added to its README:** at 320 px and 200% text the edge cuts the plus sign, so that before scrolling "(x + 2)" looks like "(x −". It is whole once scrolled.
- **Not run by me:** the whole suite, Safari, Firefox, a real phone, a screen reader.
