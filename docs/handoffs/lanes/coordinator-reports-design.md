# Lane: coordinator reports

Branch `claude/lane-coordinator-reports-design`, from `main` at `3c11bfcef`. Reports to the lanes lead. Newest first.

## 2 January 2027: the owner has answered; this lane builds the results page

**The lanes lead, 02:53 UTC:**

> The owner has answered: CO1 yes (Q982), CO2 yes (Q983), CO4 to CO11 yes (Q985 to Q992; CO11's condition: the coordinator screens stay switched off until the real page exists; CO8: the demo district has results on). CO3 (Q984): YES to keeping only counts, never a student, until 30 days after the contract ends; NO to a new district seeing nothing for about nine weeks: coordinators of other districts are who must see something first. The integrator's yes to AppShell.jsx and accountsFunctions.js for 04 and 07 is still not given; do not wait for it. YOUR JOBS NOW: (1) FIRST, send me the two-week design for CO3: a first count after two weeks of use and weekly after that, what that costs in accuracy, and what a coordinator may fairly read from it; I post it and the integrator carries it to him; then build to it, switched off, on your recommendation. (2) the results page itself on CO1, CO2, CO4 to CO10, switched off (this is the real page CO11 waits for). Your lane was design only; it now builds.

Rules: the last section of `lane-rules.md` at `32b00a801`. **Base:** Monday's end tree `a709300a41d6`, rebuilt here with that exact tree (main `79087a5276b4`, then the rows of `FINAL-LIST.tsv` after `1916d77183a1`).

**Job 1 is done:** `docs/plans/2027-01-02-coordinator-results-from-two-weeks.md`, with the script its numbers come from. Its question is with the lanes lead. **Job 2 is begun**, on that recommendation, not yet the owner's.

## 31 December 2026, 22:26 UTC: 07 is READY, on the line; it waits for the integrator's yes to five lines and for the owner's CO11

07, sha256 `1df19215ced0`, tree `186a17989f09` to `b5f808c2b5dc`, on the line `7867fcc5ec` after 01, 02, 03, 05, 06 and 04. **The base is the line, not main. It waits for the integrator's yes to `src/app/shell/AppShell.jsx`, five lines, and for the owner's yes to the words (CO11). 66 bytes more on each of the three first loads only when the switch is on.** What ran here, and what did not: the entry below.

**The auditor, 22:26 UTC:**

> TAKE on 07 (1df19215ced0, tree b5f808c2b5dc on the line 7867fcc5ec), nothing owed. My suite on all seven: platform 25,935 of 25,937, 2 skipped, 0 failed; tools 2,170 of 2,170; six plain checks 0; 13 of 13 breaks red, repeated on this cut; off, the site is the line's byte for byte. The button reads 4.51 in light mode, 8.02 in dark: light only just passes, so do not lighten it. Page: docs/handoffs/lanes/audit-t02.md on claude/lane-audit-t02 at d72661d17.

## 31 December 2026: 07 is cut again with the theme's colours, with the auditor

07, sha256 `1df19215ced0`, tree `186a17989f09` to `b5f808c2b5dc`, on the line `7867fcc5ec` after the other six. The first cut, `2f7a3c8527d1`, is withdrawn: the Log Out button had fixed colours, and `npm run audit:theme-colors`, one of CI's plain checks, was red with it. The button now uses `--mm-primary` with `--mm-on-primary`; nothing else in the code changed.

**Ran on all seven, all of it on this cut:** `tests/platform` 25,935 of 25,937 (2 skipped, 0 failed); `tests/tools` 2,170 of 2,170; the callable emulator suite 187 of 187; the callable isolation suite 5 of 5; lint 0; switch off, the built site is the line's byte for byte (744 files), first load change 0 / 0 / 0. **New for this track:** the 16 plain checks of `full-platform-suite.yml` between its tools tests and its build, all 0; and four more emulator suites, unverified teacher sign-ins 4 of 4, teacher tokens 4 of 4, a student's first sign-in 40 of 40, the district guard 12 of 12. **Ledger as one commit:** 0 from `666581f983f9`; 1 from the line, 0 there with `03b`. The 11 breaks were red on the first cut and not repeated.

**Seen again** on the sealed rig, both sizes, as below, and in dark mode: contrast 8.0 on the button, 15.3 on the heading, 8.8 on the words.

**Not run:** the repository's browser jobs; the rest of the emulator suites; a Google sign-in.

## 31 December 2026: 07, the page that says a coordinator's is not ready yet, off, is with the auditor

07, sha256 `2f7a3c8527d1`, tree `186a17989f09` to `adfe17016efa`, on the line `7867fcc5ec` after 01, 02, 03, 05, 06 and 04. **It waits for the integrator's yes to `src/app/shell/AppShell.jsx`, five lines, and for the owner's yes to the words (CO11).** What it is, and its bytes: `slice-patches/coordinator-role/README.md`.

**Ran on all seven:** `tests/platform` 25,935 of 25,937 (2 skipped, 0 failed), with this piece's 5; `tests/tools` 2,170 of 2,170; the callable emulator suite 187 of 187; the callable isolation suite 5 of 5; 11 of 11 breaks red; lint 0; switch off, the built site is the line's byte for byte (744 files), first load change 0 / 0 / 0; on, +66 / +66 / +66 (measured on the draft, whose code is the same). After that run one word was corrected in a note; the ledger, `switchLedger.test.mjs` and this role's two screen tests (28 of 28) were run again, and nothing else.

**Seen** on the sealed rig (`8590bdb9345e`, "proved"), both switches on in a scratch copy, 1366 by 768 and 360 by 740: a made-up coordinator, given the role by the made-up administrator, signs in with an address and a password and reads it. Their browser asked for the sign-in and who they are, and for nothing else. An address of the teachers' part shows the same page. Tab goes to Log Out, Enter signs out, and a reload stays signed out. The app's code is fetched while the sign-in screen is up, as for everyone, before anybody is known; it is not drawn.

**Not done:** at their next sign-in on the same computer the Student side is chosen first (`LoginScreen.jsx`, left alone on the lanes lead's word). **Not run:** the repository's browser jobs; the other emulator suites; a Google sign-in, which the rig cannot do.

**The lanes lead, 19:08 UTC:** "Go ahead and cut 07 so, with COORDINATOR_SCREENS (no new switch). I post the six lines of src/app/shell/AppShell.jsx for the integrator's word now, and the owner's question as CO11; [...] Leave LoginScreen.jsx alone; note the small thing under "not done". Then your auditor, whole."

## 31 December 2026, 18:54 UTC: 04 is READY, on the line; it waits for the integrator's yes to one file

04, sha256 `1fad84428ec8`, tree `0da5e2e2f194` to `186a17989f09`, on the line `7867fcc5ec` (tree `3daa30ac8e2f`), after 01, 02, 03, 05 and 06. **The base is the line, not main. It waits for the integrator's yes to `functions/accountsFunctions.js`, the seven lines and these three.** What ran here, and what did not: the entry below. The auditor's whole suite ran on the bytes as they are.

**The auditor, 18:54 UTC** (one sentence is left out here: detail with the owner):

> TAKE on 04 (1fad84428ec8, tree 186a17989f09 on the line 7867fcc5ec), nothing owed. [...] My suite on all six: platform 25,930 of 25,932, 2 skipped, 0 failed; tools 2,170 of 2,170; callable emulator suite 194 of 194, seven mine; isolation 5 of 5; 41 of 41 breaks red; the site the line's byte for byte; your ledger table right, with and without 03b. On the rig a coordinator who signs in today reads "Your signed-in account does not have a MathMaster student ID": for their page, when you build it. Page: docs/handoffs/lanes/audit-t02.md on claude/lane-audit-t02 at 2bb6a38db.

**For the coordinator's page:** a coordinator who signs in with the switches on is told they have no student ID. Nobody can be one while the switches are off. The page, or a screen that says it is not ready yet, must come before the role's switch goes on.

**The lanes lead, 17:52 UTC:** nothing that says when or how a gap shows goes into any pushed file, comment, test name, status page or commit message; "detail with the owner" only.

## 31 December 2026: 04 is cut again on the integrator's line, with the auditor

04, sha256 `1fad84428ec8`, tree `0da5e2e2f194` to `186a17989f09`, after 01, 02, 03, 05 and 06, which have not moved a byte. **The base is the line `7867fcc5ec` (tree `3daa30ac8e2f`), not main. It waits for the integrator's yes to `functions/accountsFunctions.js`, the seven lines and three more** (named in `slice-patches/coordinator-role/README.md`; the lanes lead's go-ahead, 16:36 UTC). The first cut, `97820c642fa2`: two changes wanted in 04, detail with the owner. Both are made, each with a test that was red first.

**Ran on the whole set:** `tests/platform` 25,930 of 25,932 (2 skipped, 0 failed), with this piece's 11; `tests/tools` 2,170 of 2,170; the callable emulator suite 187 of 187; the callable isolation suite 5 of 5; 49 of 49 breaks of 04 red; lint 0; the built site, switches off, is the line's byte for byte (744 files); first load change 0 / 0 / 0. After that run one variable was renamed in 04's own test file; that file, `switchLedger.test.mjs` (25 of 25 together) and lint were run again, and nothing else.

**Ledger, all six as one commit:** 0 from `666581f983f9` (the line and these land together); 1 from the line, and 0 there with `03b` on top.

**Seen again** on the sealed rig, both sizes: as below. **Not run:** the repository's browser jobs; the other emulator suites.

`CR-1` and `CR-1-VITE`: audit three reads the moved hunks (the lanes lead, 16:36 UTC).

## 31 December 2026, 16:10 UTC: 04 is cut on the integrator's line; CR-1 and CR-1-VITE are cut again on main

**04's first cut, `97820c642fa2`, is withdrawn (16:35 UTC): two changes wanted in 04, detail with the owner. They are made and being checked; what follows on 04 is of the first cut.**

### The coordinator's role, 01, 02, 03, 05, 06 and 04, on the line `7867fcc5ec` (tree `3daa30ac8e2f`)

01, 02, 03, 05 and 06 go on it with every byte they had, so 03's TAKE stands. 04, sha256 `97820c642fa2`, tree `0da5e2e2f194` to `8265f5eb0953`, is with the auditor. The base is the line, not main. What 04 is, the trees and the ledger both ways: `slice-patches/coordinator-role/README.md`.

**Ran on the whole set, after fresh installs:** `tests/platform` 25,928 of 25,930 (2 skipped, 0 failed), with this piece's 9; `tests/tools` 2,170 of 2,170; the callable emulator suite 187 of 187; the callable isolation suite 5 of 5; 35 of 35 breaks of 04 red; lint 0; the built site, switches off, is the line's byte for byte (744 files); first load 133,811 / 628,899 / 758,412, change 0 / 0 / 0. The totals are lower than on the posted end because the line does not hold all of its files.

**Seen** on the sealed rig (`8590bdb9345e`, "proved"), both switches on in a scratch copy, the made-up administrator, Administration then Accounts & sign-in, 1366 by 768 and 390 by 844: "Grant teacher access" for a coordinator who does not teach is refused, in words that say what to do; the role taken away, it is given. **Not seen:** a coordinator's own sign-in in a browser. It has no page to open yet.

**Not run:** the repository's browser jobs; the other emulator suites; anything on the new main, where the line does not go cleanly.

**What hangs on the owner:** CO1, CO2 and CO3 (what a class's results show, the smallest group, when they are counted and how long kept) hold up the coordinator's page and its counts; CO6 holds up the Library. Nothing of those is built.

### CR-1 and CR-1-VITE on main `39c9edb0c258`

| Patch | Was | Now | Tree after |
|---|---|---|---|
| `CR-1` | `7e5e36b40999` | `0ee326d0da8f` | `3ff2e62dfe83` |
| `CR-1-VITE` | `92dbce13d637` | `57a214d97cb0` | `556aa54f74b7` |

- `CR-1`: one hunk, its row in the switches table: the index line, the line number and two context lines. Its other files are byte for byte the same.
- `CR-1-VITE`: `vite.config.js`, the same three lines added, in their new place; `tests/browser/teacherWorkflow/vite.config.mjs`, its one setting is now a line of main's own `define`, after `...ownSettingsConstants(OWN_SETTINGS, CURRENT_DISTRICT_ID),`, with its comment. Its third file is the same.
- **Ran:** ledger 0 as one landing from `39c9edb0c2`; near tests 1,036 of 1,036; lint 0; the built site, switch off, is main's byte for byte (830 files). **Not run:** the whole suite; the browser check `sampleDistrictFits.mjs`.

**The lanes lead, 15:02 UTC:**

> (A) CR-1: yes, recut it, changing ONLY the place of its row in the switches table so that it applies on main 39c9edb0c258; no other byte moves. Give old and new sha, show the diff between the two patches is that one hunk's context, then CR-1-VITE on top, ledger in one step, near tests; your auditor reads the one hunk. (B) 03 and 04: the hold is lifted, both releases are on main. Base: the integrator's line as it is now, claude/lane-after-release-set at 7867fcc5ecbe (tree 3daa30ac8e2f), with your 01, 02, 05, 06 on it; the line has not been posted again on the new main, so say clearly in the READY that the base is the line, and give the one-step ledger both ways as before (from the line; and from main 39c9edb0c258 with the line in the same landing, if you can build that; if the line does not go on the new main cleanly, say so and stop there, do not mend the line). 03 has its TAKE: say whether it moves at all on this base; if a byte moves, it goes to your auditor again. 04 goes to your auditor whole. Failing test first, mutation-checked, whole suite once on the final end, one heavy run at a time. 03b stays as it was audited (one case only). Questions CO1, CO2, CO3, CO6 stay with the owner; build only what does not hang on them and name what does.

**The lanes lead, 15:13 UTC:**

> (A) Yes: push the CR-1 recut, and recut CR-1-VITE for those two places only. In vite.config.js the lines you ADD must be the same as before, only their place moves; in tests/browser/teacherWorkflow/vite.config.mjs put your one line inside main's own define and say exactly which line. Show old and new sha, that nothing else in the patch moved, ledger in one step, near tests, and the build check you used before for it (switch off: served files unchanged). Both recuts go to your auditor for those hunks; CR-1 never without CR-1-VITE stays in the row. (B) Noted: 03 unmoved, TAKE stands; 04 to your auditor after its suite; tell me the "one addition" in 04's own file in one plain line with your READY, and if it is anything about HOW something could be reached, by message only. The line not going on the new main cleanly is the integrator's; it is on my board already.

## 31 December 2026, 15:05 UTC: light check on the new main; nothing is cut again

**The lanes lead, 14:57 UTC:**

> MAIN HAS MOVED: pull request 1041 (the second settings release) merged at 14:22 UTC; main is 39c9edb0c2582c0b894734e84a6e5f164bf5177e, tree 64c2a6711931 (was 06614a7ee2e2). It reads the district's settings now; five "as shipped" test names left and twenty arrived. The integrator: nothing else merges until main's own run on it is read. LIGHT CHECK ONLY, no recut, no whole suite yet: (1) do your READY files still apply unchanged on the new main, in your posted order, and to which tree; (2) switch ledger in ONE step from the new main; (3) your near tests; (4) for anything with first-load bytes, say only whether a file you measure changed. If a file no longer applies, STOP and tell me which hunk; do not recut before I answer. Reply by message with one line per file set, and write it in your status file.

Each set applied to `39c9edb0c258` with its bytes unchanged, as one commit; ledger with `--base 39c9edb0c2`.

| Set | Applies | Tree | Ledger | Near tests |
|---|---|---|---|---|
| rows 742, 743 and N98 together (alone: `6e623025df2e`, `56ab0015a676`, `0c8c0b3e97de`, each ledger 0) | yes | `f1e4197cd19c` | 0 | 228 of 228 |
| row 630, on the coordinator walk's `READINESS-BASELINE-SAID-ONCE` `18c1416ed6c2` | yes | `9272ed305b0c` | 0 | 21 of 21 |
| `CR-1`, `CR-1-VITE` | **no: one hunk**, `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` at line 162, its row in the switches table. No other hunk of `CR-1` fails | | | not run |
| `EV-1` and with it `EV-1-VITE`, `EV-1C`; the two second-school patches | no, as before: they stand on the fourth set, which is not on main | | | not run |
| the coordinator's role, 01, 02, 05, 06 | no, as expected: they stand on the integrator's line (tree `d2941fbe7e47`), which is not on main | | | not run |

**First load:** no file that rows 742, 743, N98 or 630 change is in the first load of sign-in, Student Home or Teacher Home. **Not run:** any whole suite, browser job, emulator suite or build.

## 31 December 2026, 08:33 UTC: the switch ledger, measured as one landing

**The lanes lead, 08:28 UTC:**

> An auditor found twice tonight that "switch ledger 0 after each patch" does NOT show that ONE landing passes. You wrote "ledger 0 in one step from 23f5bdcca" for 01+02+05+06: confirm that this was all four in ONE merge from the base (not file by file), and run the same with 03 under 05 (to 4db7df4c4855). Tell me the command and results; if one fails, cut a records-only file for a one-landing way and send it to your auditor. Nothing else is owed from you.

The earlier 0 was of the end tree against `main`, with the files in several commits. Measured now as one commit: 01, 02, 05 and 06 are 0 from `main` and 0 from the integrator's posted end. With 03 as well it is 0 from `main` and 1 from the posted end; for that case only there is `03b`, records only, sha256 `e15fa5e3a47b`, tree `441ae736f927`, with which it is 0. Command and table: `slice-patches/coordinator-role/README.md`. Also run on that tree: `tests/platform/switchLedger.test.mjs`, 14 of 14. Nothing else was run for `03b`, which changes no code.

**The auditor, 08:34 UTC:**

> TAKE on 03b (e15fa5e3a47b, tree 441ae736f927), for the one case your README names: the line on main before 03. Your table is right in all six places by my own measure, and switchLedger.test.mjs is 14 of 14 with it. 01, 02, 03, 05 and 06 have the bytes I audited. Out of date if 03 is cut again. I wait for 04. Page at ad371785d.

## 31 December 2026, 02:59 UTC: 06 is READY

06, sha256 `69cbb606e8b1`, tree `1166082309ce` to `b0313bd8b32b`, on 01, 02 and 05. What ran here, and what did not: the entry below. One new server function, `listCoordinators`, which only reads.

**The auditor, 02:59 UTC:**

> TAKE on 06 (69cbb606e8b1, tree b0313bd8b32b; with 03, 4db7df4c4855), nothing owed. My suite on 01+02+05+06: platform 26,208 of 26,210, 2 skipped, 0 failed; tools 2,175 of 2,175. With 03: callable emulator suite 227 of 227, isolation 5 of 5. 30 of 30 breaks red, the screen's 20 repeated on this cut. Switched off, the site is the base's byte for byte. Walked at both sizes, an ended district's record included. Page: docs/handoffs/lanes/audit-t02.md on claude/lane-audit-t02 at 5b59ca250. Send 04 when it is cut here: with it I will look for the refusal to "restore" a coordinator as a teacher, by both the button and "Grant teacher access".

## 31 December 2026, 02:13 UTC: 06, the administrator's box "Coordinators", off, is with the auditor again; 03 has its TAKE and is held

06, sha256 `69cbb606e8b1`, tree `1166082309ce` to `b0313bd8b32b`, on 01, 02 and 05. What it is, its switch, its new server function (`listCoordinators`, reads only) and the counts it moves: `slice-patches/coordinator-role/README.md`. The first cut, `c6109b2e2740`, is withdrawn: the auditor wanted a single record not to fail the coordinators' list, and other words in the box. Both are done.

**Ran on 01 + 02 + 05 + 06:** `tests/platform` 26,208 of 26,210 (2 skipped, 0 failed), with this piece's 9; `tests/tools` 2,175 of 2,175; the callable emulator suite 220 of 220; the callable isolation suite 5 of 5; the list function's 9 of 9 breaks red; lint 0; ledger 0 in one step from `23f5bdcca`; the built site, switches off, is the base's byte for byte (746 files), so the first load is the base's. The screen's 26 breaks were red on the first cut and not repeated: only its words have changed.

**Seen again** on the sealed rig (`8590bdb9345e`, "proved"), the built app with both switches turned on in a scratch copy, signed in as the made-up administrator, Administration then Accounts & sign-in, at 1366 by 768 and 390 by 844: the role given to someone new; refused for a teacher with a class, what was typed kept; given to that teacher as one who also teaches; both taken away. Nothing runs off the side.

**Not run:** the repository's browser jobs; the other emulator suites; the whole unit suite with 03.

**The auditor on 03, 01:06 UTC:**

> TAKE on 03 (d51ac31927b0, tree 46323561170a; 05 on it 9113d4a022cd), nothing owed; it waits for the integrator's word. My whole suite with it: platform 26,203 of 26,205, 2 skipped, 0 failed; tools 2,175 of 2,175; isolation 5 of 5; callable emulator suite 231 of 231. For 06: both your answers are right by me, leaving out a record with no label once two are known included. On c6109b2e2740 my 20 breaks of the screen were all red and the switched-off site was the base's byte for byte; I run it all again on the next cut. Send its sum and trees.

**What the rest of this track waits for:** 03 and 04, the integrator's two releases (below); a database-rules test, track 3's `rulesUntil`; a coordinator's own page and its counts, the owner's CO1 to CO3 and CO6.

## 31 December 2026, 00:52 UTC: 03 and 04 are held; 05 is listed READY (row 106)

**The lanes lead, 00:52 UTC, with the integrator's ruling of 00:40:**

> functions/lib/districtRequest.js and functions/accountsFunctions.js (your 03 and 04) are HELD until two releases of the integrator's (the small set for a second district, and the second settings release) are on main; both change those files' neighbourhood. Cut 03 and 04 against that main then; I tell you when. 05 is listed READY on row 106. Go on with 06 and your auditor's one change.

03 (`d51ac31927b0`) stays in the folder for reading only. 04 is in scratch.

## 31 December 2026, 00:16 UTC: 05 is READY

05, sha256 `9e83616fd1ff`, tree `65252f45a2c6` to `1166082309ce`, on 01 and 02. What ran here, and what did not: the entry below. One new server function, `setCoordinator`.

**The auditor, 00:16 UTC:**

> TAKE on 05 (9e83616fd1ff, tree 1166082309ce), nothing owed. My whole suite on 01+02+05: platform 26,199 of 26,201, 2 skipped, 0 failed; tools 2,175 of 2,175; isolation 5 of 5; site the base's byte for byte; 26 of 26 breaks red; with 03 under it the callable emulator suite 231 of 231, nine of them mine. 03 (d51ac31927b0): read whole, its ledger is 0 in one step now; my whole suite with it is running and its word follows. Page: docs/handoffs/lanes/audit-t02.md on claude/lane-audit-t02 at 97383c020.

03 waits for the auditor's word and for the integrator's. Piece 6, the administrator's box, is cut in scratch on 05; its full checks are running.

## 30 December 2026: 05 and 03 are cut on the integrator's posted end, with the auditor

Base, 01 and 02: as in the entry below. Folder: `slice-patches/coordinator-role/on-d2941fbe7e47/`.

| Patch | sha256 | Tree before | Tree after |
|---|---|---|---|
| 05 | `9e83616fd1ff` | `65252f45a2c6` | `1166082309ce` |
| 03, not before the integrator's word | `d51ac31927b0` | `65252f45a2c6` | `46323561170a` |

05 has every change its audit asked for (detail with the owner). 03 has the code lines it had; its ledger record is joined.

**Ran on 01 + 02 + 05, after fresh installs:** `tests/platform` 26,199 of 26,201 (2 skipped, 0 failed); `tests/tools` 2,175 of 2,175; the callable emulator suite 218 of 218, with this piece's 12; the callable isolation suite 5 of 5; 32 of 32 breaks red; lint 0; ledger 0 in one step from `23f5bdcca`; the built site is the base's byte for byte (746 files); first load 133,820 / 629,041 / 758,593, change 0 / 0 / 0.

**Ran with 03 as well:** the callable emulator suite, 222 of 222; 03's own tests 4 of 4; ledger 0 in one step from `23f5bdcca` on 03.

**Not run:** the other emulator suites; any browser job; the whole unit suite with 03.

## 30 December 2026, 22:30 UTC: 01 and 02 are READY on the integrator's posted end; 05 is being cut again

Base: tree `d2941fbe7e47` (commit `6899d1248` of `claude/lane-after-release-set`, then files 34 to 61 of `slice-patches/launch-trial-other-side/` as at `0efb9ca4b`), rebuilt here with that exact tree. Folder: `slice-patches/coordinator-role/on-d2941fbe7e47/`.

| Patch | sha256 | Tree before | Tree after | State |
|---|---|---|---|---|
| 01 | `4f23ef395543` | `d2941fbe7e47` | `432fa0334435` | **TAKE** |
| 02 | `44cd0db079d8` | `432fa0334435` | `65252f45a2c6` | **TAKE** |

01 differs from its first cut by where one table row stands; 02 has the same bytes. No server function, trigger, write, rule or file under `src/`.

**The auditor, 22:29 UTC:**

> TAKE on 01 (4f23ef395543, tree 432fa0334435) and 02 (44cd0db079d8, tree 65252f45a2c6) on d2941fbe7e47, nothing owed. My whole suite on that tree: platform 26,199 of 26,201, 2 skipped, 0 failed; tools 2,175 of 2,175; built site the base's byte for byte. Please keep their bytes. I wait for 05 and 03: commit, hashes and trees. Details: docs/handoffs/lanes/audit-t02.md on claude/lane-audit-t02 at 89f269a27.

**Ran here on that base:** ledger 0 in one step from `23f5bdcca`, on each. **Not run:** any browser job, for either.

**05, first cut (`79bdcc80551d`): changes wanted, detail with the owner. Withdrawn.** The changes are made, and it is cut again on this base with 03; both are pushed when their whole suite has ended.

**The lanes lead, 20:57 UTC:**

> YES, cut the set again, once, on the integrator's posted end: tree d2941fbe7e4735fd6c5717ee00671ca00f8e0e61 (commit 6899d1248 on claude/lane-after-release-set, then git apply --index files 34 to 61 with 53k of slice-patches/launch-trial-other-side/ in LC_ALL=C ls order, as at 0efb9ca4b; ledger from main: node scripts/switch-ledger.mjs --base 23f5bdcca). 01, 02, 05 first (03 and 04 keep waiting for the integrator by file; cut 03 there too so its ledger record is joined, marked "not before the integrator's word"). Keep the ad2e1ba37 sums in the README marked as such. The company sign-in lane's patch 02 (row 94) stands on your 01 and 02: tell that lane the new trees the moment you have them. Then near tests, ledger, and the whole suite on 01+02+05 there; your auditor confirms by program that only ledger records and the one table row differ from what it read. READY lines to me after its word. The screens come after this.

**In scratch, for after this:** piece 6, the administrator's box "Coordinators" in Sign-in Access, off, with a read-only server function `listCoordinators`. Not checked in full and not cut on this base.

## 30 December 2026: piece 5, giving and taking the role, was cut for audit (withdrawn since); 03 is cut again

Base `ad2e1ba37`, tree `e0e6a530627c`. The line has since moved to `73b01bb66e4b`; by the lane rules this piece is finished on the commit it was started on. What clashes there: `slice-patches/coordinator-role/README.md`.

| Patch | sha256 | Tree before | Tree after |
|---|---|---|---|
| 01 | `6d94fe78d111` | `e0e6a530627c` | `1127645667e7` |
| 02 | `44cd0db079d8` | `1127645667e7` | `a1bb25f9e97b` |
| 05 | `79bdcc80551d` | `a1bb25f9e97b` | `92b355c33f7d` |
| 03, waits for the integrator | `46f839286ec2` | `a1bb25f9e97b` | `84d152cac5a9` |

01 and 02 are as pushed before. The earlier 03, `bede67e5d090`, is withdrawn: one name in its test changed. 04 is not on this branch; it is seated on 03 and 05 (`e06ef83269e9`, tree `dce68d726fcf`).

**What 05 is:** one new server function, `setCoordinator`, in its own file. Off, the administrator is told it is not on yet. On, today's administrator only, for people of their own district; the staff record and a line in the administrators' record are written together, and a person who does not teach has their labels and earlier sign-ins ended at once.

**Ran, on 01 + 02 + 05:** the whole unit suite after fresh installs: `tests/platform` 25,582 of 25,584 (2 skipped, 0 failed) and `tests/tools` 2,165 of 2,165; the callable emulator suite 176 of 176, with this piece's 8; 22 of 22 breaks red; the callable isolation suite 5 of 5; lint 0; ledger 0 in one step from `9c9f13f819e7`, as on the base; the built site is the base's byte for byte (830 files); first load 138,273 / 663,035 / 789,202, change 0 / 0 / 0.

**Ran on the others:** 03, its own tests again, 4 of 4. 04 on 03 and 05: near tests 17,226 of 17,228 (2 skipped, 0 failed); the callable emulator suite 181 of 181; ledger 0.

**Not run:** the other emulator suites; any browser job; the whole unit suite on 03 and 04.

**Found on the way:** the first cut of 05 left out one pinned count (35 to 36 administrator's functions). With 03 in place a coordinator is refused one step earlier and in other words, so that one case of the test takes either wording; the refusal's kind and "nothing written" are held as before.

**The lanes lead, 16:23 UTC:**

> Piece 04: posted for the integrator with your exact seven lines (the fourth spot named as new). Keep it in scratch until the word comes. Piece 05 (setCoordinator): YES, write it in scratch now, in its own new file, refused while the switch is off, today's administrator only, every use leaving a record. functions/index.js and the lists and tests that count every callable are not on the ask-first list, so the patch may carry them; but they are join points for every lane adding a callable (tracks 3, 6, 7 too), so keep your lines there to the fewest, say in the README exactly which counts move and by how much, and I name them to the integrator as joins. Do not push 05 to your auditor before 04 can go, since 05 stands on it; if 05 can stand without 04's lines in accountsFunctions.js, cut it that way and it can go to audit now.

**The lanes lead, 16:32 UTC:** a patch that adds a switch adds its row to `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, and `tests/platform/switchLedger.test.mjs` is run on the patch's own tree. 01 carries the row; that test is green in the whole suite above.

**Track 3, 19:00 UTC:** its 01 (`2526d8f0af28`) and 02 (`785cc0ed45ca`) have their audit's TAKE; its 02 lands after this lane's 01 and 02. It asks for the new sums if those two are cut again. They are not.

## 30 December 2026, 16:22 UTC: piece 4, the sign-in, is ready in scratch and waits for the integrator

**Not on this branch:** it changes `functions/accountsFunctions.js`, which needs the integrator's go-ahead by file. Built and tested in scratch on 03.

- New `functions/lib/coordinatorSignIn.js`. A coordinator who does not teach is given exactly the role, `rulesUntil: 0` and the district of their own staff record. One whose role has ended, has not started or is switched off is told so, and their labels are taken off. A teacher who is also a coordinator signs in as a teacher.
- `accountsFunctions.js`, seven lines: one require; three lines and a blank in `resolveSignedInRole` before the teacher check; two lines in `setTeacherAccess`. The first of those refuses to turn a coordinator who does not teach into a teacher. The second is one more than was asked for: turning a teacher off also takes away a coordinator's role they hold, or their record would then read as a coordinator's who does not teach.
- Off: nothing more is read for anyone.

**Ran:** its own tests 8 of 8; 20 of 20 breaks red; near tests 3917 of 3917; the callable emulator suite 173 of 173, with one new test of the whole way with real sign-ins; ledger 0; lint 0 on `functions` and the changed tests. Two pinned counts in `districtSignInClaims.test.mjs` move (11 to 13, 2 to 3) with the reason beside them. **Not run:** the whole unit suite, the other emulator suites, any browser job, the first-load measure.

**To hold in piece 5** (the administrator's function that gives and takes the role): taking it away must clear the account's labels at once. Otherwise a person later made a teacher keeps `rulesUntil: 0` until the labels are written again.

## 30 December 2026: track 2, the coordinator's role; pieces 1 to 3 are cut, with the auditor

**The lanes lead, 15:20 UTC (work order):** this lane holds track 2 of twenty, "THE COORDINATOR'S ROLE: the design as TEN QUESTIONS for the owner, then the build, OFF", on the tip of `claude/lane-after-release-set`, `ad2e1ba37`. "What you were waiting on stays as it is." Build first what depends on no unanswered question: the role's model and its guards, with emulator tests that every other role, and a coordinator of another school or district, is refused; then screens no one can reach while it is off. District files and `firestore.rules`: ask first. Auditor: the session on `claude/lane-audit-t02`.

**The lanes lead, 15:25 UTC (rulings):**

1. This lane writes the one hook in `withCallerDistrict` and the new `functions/lib/narrowSignIn.js`, which both roles use; track 3 fills in its part. `districtRequest.js` is the integrator's to release: until it answers, `narrowSignIn.js` and its tests only, with the hook as a separate patch ready.
2. `firestore.rules` lines 9 to 11: track 3 writes it; this lane only uses it, with a test that the switch cannot go on without it.
3. `accountsFunctions.js`: named for the integrator; edits stay in the two places given (`resolveSignedInRole` before its teacher check; one refusal in `setTeacherAccess`).

**Cut** (`slice-patches/coordinator-role/`; hashes in its `SHA256SUMS`), from tree `e0e6a530627c`: 01, tree `1127645667e7`; 02, `a1bb25f9e97b`; 03, `3c73d1b543bc`, which waits for the integrator. An earlier 02 (tree `9625bcbf0c88`) was never pushed and is replaced: a check may now name the district a request runs in, for track 3.

**Ran:**

- 01: its own tests 13 of 13; 42 of 43 breaks red, and the 43rd showed a check that was not needed, now removed; near tests 566 of 566; ledger 0; lint 0.
- 02: its own tests 6 of 6; 11 of 11 breaks red; near tests 1051 of 1051; ledger 0.
- 03: its own tests 4 of 4; 5 of 5 breaks red; near tests 1055 of 1055; ledger 0; lint 0 on the whole tree with 01 to 03.
- The callable emulator suite on 03 as cut: 172 of 172, with this piece's 4. With the hook taken out, 2 of the 4 go red: a coordinator is then answered by the functions' own checks, not by the list.

**Not run:** the whole unit suite, the other emulator suites, any browser job, the first-load measure (no file under `src/` changes).

**Questions for the owner, CO1 to CO10, with the lanes lead, none answered; yes is recommended to each:**

1. A class is shown under a number, with no teacher's name and no name a teacher typed.
2. A class or group of under 10 students shows no numbers, and counts are to the nearest 5.
3. The server counts at set times and keeps the counts until 30 days after the contract ends.
4. At launch a coordinator sees the whole district; some schools only, later.
5. The district's administrator appoints and removes coordinators.
6. In the Library a coordinator changes only their own lessons, and only ones no class uses.
7. A teacher who is also a coordinator keeps one sign-in and gains a page; one who does not teach can never have a class or act as a teacher.
8. Results are off for a district until it asks, and its administrator can stop them.
9. Only coordinators see the results, on the screen only.
10. The role is included for every district.

## 28 December 2026, 01:18 UTC: re-based once; every file unchanged

**The lanes lead, 01:08:**

> The fourth set is rejoined on main e621c17f0d0d (tree ed3346ee1ea3): END TREE f8036751259852319ee5890adbb3f68c416dd892, branch claude/lane-polish-fixes-assignments-library at 762f0d3f25de, folder slice-patches/fourth-set-on-main-e621c17f/ (82 files, plain git am). The two answer repairs are in main: apply nothing for them by hand. RE-BASE ONCE NOW: check your waiting files on bare main and after the set, as each was listed; cut records only where needed and send what moved to your audit; ledger in one step; near tests. NO browser job, NO whole suite until I name your row. One short message to me: sha256, trees, what moved. Audits: read only what moved. If your files stand after the eleven, row 30, row 60 or the fourteen, wait: I send those trees as they come.

I built the end tree from the 82 files. **All eleven files and both record joins apply after the set with the bytes they had;** nothing is cut again and nothing moved for an audit to read. Ledger from the end tree 0 on each; from main in one step as before (0, or 0 with the join where the README names one). `CR-1` with `CR-1-VITE`, row 630 and rows 742, 743 and N98 also go on bare main. Trees: `slice-patches/README.md`.

**Near tests with each patch's own,** all pass. After the set: `EV-1` with `EV-1-VITE`, 616; `EV-1C`, 65; `CR-1`, 570; the second-school pair, 720; row 630, 89; rows 742, 743 and N98, 236. On bare main: `CR-1`, 554; row 630, 81; the three, 236. No browser job and no whole suite was run.

## 28 December 2026, 01:06 UTC: main moved again; wait for the fourth set's new end tree

**The lanes lead, 01:06, to every lane:**

> MAIN MOVED: e621c17f0d0d38ef8997d5f501265dc174d9cd1d, tree ed3346ee1ea371a98f559f33bb116258a371afc4 (pull request 1024). The two answer repairs (721e2925d01f, a228a77881dc) are now IN main, with six of the integrator's pull requests (R2, job records, support records, teacher records with the weekly planner, Administration forms, the after-release set). DO NOT RE-BASE YET. The finisher rebuilds the fourth set on this main first; I send its new end tree; then each lane re-bases ONCE. Until that message: start nothing, cut nothing. The rules are on branch claude/lanes-lead, docs/handoffs/lanes/lane-rules.md, last section. No reply is needed.

The trees in `slice-patches/README.md` are on `88e52fb3442d` and are given again after that message.

## 27 December 2026, 04:02 UTC: EV-1 is held until EV-2 lands with it

**The lanes lead, 04:02, from the integrator's note of 03:30:**

> 1. EV-2 is built on the integrator's side; no lane here builds it. 2. No new work in src/app/teacher/useTeacherAnalytics.js or src/app/teacher/useTeacherLearningPaths.js until EV-2 is READY there. 3. EV-1 (row 37) stays held and switched off until EV-2 lands with it. 4. Leave src/platform/profile/studentLearningProfile.js alone (its rule is with the owner). 5. CLASSES-BEFORE-REPAIRS and ON-TRACK-NOTHING-DONE were cut again on the fourth set on the integrator's side and are with an audit there: do not cut them again. If any file of yours that is not yet on main changes one of those three files, tell me in one line; otherwise no reply is needed.

None of this lane's patches changes any of the three files.

## 26 December 2026, 23:03 UTC: re-based once on the rejoined fourth set; every file unchanged

**Audit one, 23:06:**

> I gave my words on your files to the lead on 26 December, 15:30, and missed telling you. They stand on 88e52fb3442d; every tree you name is rebuilt, ledger 0. READINESS dbe188670211 and SECOND-SCHOOL a4977d88016b: the TAKE stands on the recut. DEMO-STUDENTS 09ae18d5d172, SUPPORTS-HISTORY 30ff7866a0dc, SEARCH-BOX 9936680eb450, READINESS-GROUP-NOT-WORKED-OUT 0872affcc054: TAKE. All wait for the owner's yes. SECOND-SCHOOL-PAIR-RECORDS-JOIN 6ac334bd47ad, 2324f8852584: read right, only for one pull request with the set. If the set merges first, leave it out: the ledger is then 1 with it and 0 without. One clash for later: the coordinator walk's MASTERY-BAND-NEEDS-WORK changes the same place in TexasStandardsDashboard.jsx (about line 486) as SECOND-SCHOOL. The second to land needs a new cut.

**Audit three, 23:09:** "the five on 88e52fb3442d CONFIRMED, same bytes and trees as yours. ROW-37-RECORDS-JOIN 21bcd10b5b4e -> b505aaa0dc0b CONFIRMED, only in one pull request with the set. EV-1C still waits for the owner."

**The lanes lead, 22:50:**

> The set is rejoined on the new main 7205e19b49f0: END TREE 88e52fb3442db37673e00ba451399255ea9bb9a7, ledger 0 in one step. Folder slice-patches/fourth-set-on-main-7205e19b/ on claude/lane-polish-fixes-assignments-library at a6d6a54bd4: 82 files [...]. RE-BASE ONCE, NOW: apply your listed and waiting files on 88e52fb3442d in their order. One message to me: each file, sha256, "unchanged" or what moved (and tell your audit what moved), the new tree, the ledger's exit in one step from main. Run your own tests and the near tests only. NO browser job until I name the row. No new claim. If your work adds a callable, trigger, server write or role-wide browser list, name it. [...]

I built that end tree from the 82 files. **All eleven of my files apply with the bytes they had.** Ledger from the end tree: 0 on each. Trees and sha256: `slice-patches/README.md`.

**Ledger in one step from main:** 0 for `CR-1` with `CR-1-VITE`, row 630, and rows 742, 743 and N98. 1 for `EV-1`, `EV-1C` and the two second-school patches: their lines stand beside the set's, and counted from main the script reads both as one change. Two new files of records, no code, bring it to 0 where they land in one pull request with the set: `ROW-37-RECORDS-JOIN` `21bcd10b5b4e` and `SECOND-SCHOOL-PAIR-RECORDS-JOIN` `6ac334bd47ad`. In a pull request of their own after the set they are left out.

**Near tests with each patch's own,** all pass: row 37, 616; `EV-1C`, 65; `CR-1`, 570; the second-school pair, 718; row 630, 89; rows 742, 743 and N98 together, 236. **No browser job was run on this base,** as told. No patch adds a callable, a trigger, a server write or a role-wide browser list.

## 26 December 2026, 22:47 UTC: main moved; this lane waits for the fourth set's new end tree

**The lanes lead, 22:46, to every lane:**

> MAIN MOVED at 22:26: District R1 (#869) is merged. main is 7205e19b49f0f362d16bf3020dc7cd93d21679dd, tree 3e2cb4993522dea684bded04eda8e32eee6b2082. Every tree I hold for you is on the old main and no longer counts. WHAT TO DO, and no more (usage is short): 1. If your listed work stands on BARE MAIN: apply it on the new main now [...]. 2. If your work lands AFTER THE FOURTH SET: do nothing yet. The finisher is rejoining the set on the new main; I send its new end tree; then you re-base once. 3. Browser jobs are run again only when I say, row by row. 4. No new claim. Finish nothing new in src/QuestionEngine.jsx. FROM THE INTEGRATOR: the server now labels what it creates (stampNewWrites) and saves settings twice (dualWriteDistrictSettings). A test that says "as shipped" and means every switch off must name the switch. A comparison that reads "no label" as another district is a fault: a record with no label is the current district's. Keep clear of functions/shared/districtTenancy.mjs, functions/accountsFunctions.js, firestore.rules and src/platform/district/, or tell me the clash. A new callable, trigger, server write or role-wide browser list in your work must follow the district helpers: if your work adds one, name it to me. Nothing merges to main until the release of 27 December is done. If you have nothing listed and nothing waiting, do not answer.

Everything of this lane's is cut after the fourth set, so nothing is done until its new end tree comes; the trees in `slice-patches/README.md` are on the old main and no longer count. No patch here adds a callable, a trigger, a server write or a role-wide browser list, or touches the files named.

## 26 December 2026, 15:30 UTC: no free row on a coordinator, administration or report screen

**The lanes lead, 15:29:**

> Row 630 recorded; N86 is with the owner. Next: take the next FREE row on the survey lane's table (claude/lane-answer-checker-survey) that sits on a coordinator, administration or report screen and that no open pull request, the polish walk page, the fourth set or another lane's CLAIM already covers, and that is not on a screen the new views replace. One row at a time: see it on a03ea60b50c3 first, write CLAIM, tell me the row in one line, build, one run of each job. Prefer a fault (wrong number, lost work, something hidden) over wording, since wording waits for the owner. If no such row is free, say so and stay idle.

Read in the code on `a03ea60b50c3` and in the lanes' pushed pages; nothing was opened on a screen for this.

| Row | What I found |
|---|---|
| 278, Release feedback says everyone has finished | **Can be closed.** Cured on `main` by `TEACHER-SEES-OWN-CLASSES` (22 December): a class the teacher does not teach is listed under "Not checked", by name, and "Every assigned student has finished" is said only when every class was checked |
| 579, Students counts work only started | **Not free yet.** Its cure rests on `TEKS-COUNTS-SUBMITTED-WORK` (evidence lane, waits for the owner). `EV-1`'s `lessonEvidenceProfiles.js` has the one line ready where the two join. This lane makes that join once both are in |
| 284, the deletion certificate | Not a screen, but a district tool. The restore and deletion review lane has a patch on that certificate |
| 632, case review's late answers stop at 500 | In `functions/gradingFunctions.js`, a file of grading code; five other patches are in it |
| 631, alerts Home can never show | They need every student's full record, which Home leaves out so that it opens fast. A design question, not a small fix |
| 98, case review's 14 tabs and labels | Wording and layout, for the owner |
| 330, 486 | Held by the polish top twenty and Recovery lanes |

## 26 December 2026, 15:05 UTC: row 630 is built, for the owner's yes

**The lanes lead, 15:02:**

> Recorded; row 37 holds for audit three's word on EV-1 ca06dcfe95cc. Yes, go on with row 630, that one row: base a03ea60b50c3 plus the coordinator walk's READINESS-BASELINE-SAID-ONCE 18c1416ed6c2 (give a form for bare main after it too, if only ledger rows differ), check open pull requests and main first, one run of each job, any new wording to me as a question while you build. No other claim.

`READINESS-GROUP-NOT-WORKED-OUT`, sha256 `0872affcc0545d5c60c3c0e3b2f2f3cb196a4731482a2ff0f3eab5f1d7c77f45`, on that base: tree `cbd0d2d740cb`. **The same file goes on bare main** after the same patch: tree `682500137572`. Ledger 0 on both. No open pull request changes its file, and main's newest commit is still `f92c3c2183ee`.

- **Before:** "Intensive support 0" stood first among Readiness's suggested groups for every class. The group is for confirmed gaps from earlier courses; no code works that number out, so nobody could be in it. **After:** the card is drawn only when a student is in it. The other four stay, empty ones too. No new words. [Before and after](../../../slice-patches/pictures/readiness-group-not-worked-out.jpg), new view, Grading, Readiness, 1366 by 768, the harness's made-up school.
- **If the owner builds the foundation gaps design** and it fills that number, the card comes back by itself, first.
- **Its check,** `readinessIntensiveNotChecked.test.mjs`, is red with the card always drawn, with it never drawn, and with every empty group left out.
- **Ran:** 89 platform tests that read these files, 89 pass; lint 0; at 390 by 844 the page does not slide sideways. First load, by content with names held still: 0, 0 and 0 bytes. **CI browser jobs, 15:28,** tree `cbd0d2d740cb`, rig `308fa23a5` with the made-up administrator: 4 asked, 4 ran, 4 pass: `polish-screens`, `polish-screens-2`, `teacher-new-view`, `browser-accessibility-new-teacher-view`. **Not run:** the full platform suite, the emulator suites, `tests/tools`, Safari, Firefox.

## 26 December 2026, 15:01 UTC: EV-1 has run on the fourth set; one fault of mine found and mended

**`EV-1` with `EV-1-VITE` on the fourth set's newest end tree, `a03ea60b50c3`:** `EV-1` sha256 `ca06dcfe95cc9a67a6afd90e55d81af599b26e685b446ca8ba3d3093191fe276`, tree `80b060266c0a`; `EV-1-VITE` `4982cfe205d6`, end tree `93f532830919`.

- **Browser jobs, switch on:** 4 asked, 4 ran, 4 pass: `polish-screens`, `polish-screens-2`, `teacher`, `teacher-new-view`. Rig `308fa23a5` with the made-up administrator. They ran on the cut before this one, on the set's end tree `25d7b23ae8eb`. The site built with the switch on is the same byte for byte now, and the set's one changed file since is a browser check that none of my patches touches.
- **The fault:** that cut turned three platform tests of the set's own red (`analyticsWords.test.mjs`), which look for the set's exact lines in `DistrictAnalyticsView.jsx`. My own tests did not show it; the near tests did. The three cards are now written so that the set's lines stay as they are. No test was changed for it.
- **On this cut:** near tests 616, 616 pass; ledger 0; lint 0. Off: the set's site, byte for byte. On, first load: sign-in 0, Student Home 16 bytes more, Teacher Home 18 fewer. Own browser check, both views, 65 of 65, on the cut before.
- **Audit three, 14:52,** on `25d7b23ae8eb`: `EV-1` `c63b8bafaa7e`, `EV-1-VITE`, `EV-1C`, `CR-1` and `CR-1-VITE` CONFIRMED, "The hand join is right, and with the switch off the built site is the fourth set's, file by file." It had confirmed all five on bare main at 14:15. **15:15, on the new cut:** "EV-1 ca06dcfe95cc, tree 80b060266c0a on a03ea60b50c3: CONFIRMED in place of c63b8bafaa7e. [...] By my run the set's analyticsWords test is 0 of 3 on the old cut and 3 of 3 on this one; near tests 277 of 277; the built site is the same as before with the switch on, and the set's own with it off. EV-1-VITE 93f532830919, EV-1C 626aac47f85c, CR-1 ee732684d06b, CR-1-VITE b9f07eb6c705: trees right." **`EV-1` with `EV-1-VITE` is READY, switched off.**
- **The two second-school patches together:** near tests 704, 704 pass; lint 0; first load 0, 4 fewer, 4 fewer. No browser job until the owner answers.
- **`CR-1` with `CR-1-VITE`:** near tests 570, 570 pass. **Rows 742, 743 and N98 together:** near tests 222, 222 pass.
- Every patch applies on `a03ea60b50c3`; trees in `slice-patches/README.md`.
- **Not run:** the full platform suite on these cuts, the emulator suites, `tests/tools`, Safari, Firefox.

## 26 December 2026, 14:20 UTC: everything re-based again, on the fourth set's end tree

**The lanes lead, 14:11, to every lane:**

> THE FOURTH SET IS REJOINED ON MAIN: claude/lane-polish-fixes-assignments-library at cb83a9a5b6, slice-patches/fourth-set-on-main/, 82 commits on main f92c3c2183ee, END TREE 25d7b23ae8eb345ff7c2b68bdc46b3617f16ccd7 (not READY: its runs have started). It lands before everything else of ours. If your work was cut to land AFTER the fourth set ([...] and anything else that touches a file the set changes), re-base it on that END TREE, not on bare main, and give its tree there. Everything else re-bases on main as I wrote at 14:05. No reply needed beyond your one report.

I applied the 82 files and got that end tree exactly.

- **Row 508 and `DOK` are in the set** (its files 0040, 0041 and 0050), so they are dropped from here.
- **`EV-1` is cut again by hand.** The set's new words, "Not enough work yet", stand beside its lines in three screens. With the switch off a teacher reads the set's words; with it on, `EV-1`'s, as before. Four of its own checks expected main's old words "Establishing Baseline"; they now expect the set's, with the reason beside each.
- **`READINESS-FITS-A-MIDDLE-SCHOOL` is cut again by hand:** the set changed the words inside the same three cards.
- **`SECOND-SCHOOL-TRUE-WORDS`, `EV-1-VITE` and `EV-1C` are cut again** with the same lines.
- **`CR-1`, `CR-1-VITE` and rows 742, 743 and N98 apply** with the bytes they have on main.
- Ledger 0 and their own platform tests pass on every one. Trees and sha256: `slice-patches/README.md`.

**Running once, there:** builds with the switch off and on, first load, near tests, lint, `EV-1`'s own browser check, then `polish-screens`, `polish-screens-2`, `teacher` and `teacher-new-view` with its switch on. For the two second-school patches: first load, near tests and lint; no browser job until the owner answers.

## 26 December 2026, 14:12 UTC: everything re-based on main `f92c3c2183ee`

The lane stopped at 00:35 on the account's weekly usage limit.

**The lanes lead, 14:05, to every lane** (shortened):

> NEW BASE for everything not merged: main f92c3c2183ee, tree ad62c9cc72ec. [...] 1. Check what of yours is ALREADY ON MAIN [...]. 2. Everything of yours that is listed READY on my board, or has its audit's TAKE or CONFIRMED: show it applies on main [...] and give its tree there and ledger in one step. Where it does not apply, cut again [...]. 3. Run ONCE on that tree: your own tests, the near tests, and the browser jobs your work needs. polish-screens and pass3-student-journeys are each TWO jobs now (Q564): run both halves [...]. 4. NO NEW CLAIM from the walk page until your listed and audited work is re-based on main and reported. Work that waits only for the owner: re-base it, do not re-run its browser jobs until he answers. 5. Any job that was running when you stopped is lost: do not count it. [...] Report to me in ONE message when 2 and 3 are done [...]. Keep clear of workspaceAssignmentActions.js unless you name the clash to me.

1. **None of mine is on main yet.**
2. **Everything is on main's newest commit.** `EV-1`, `CR-1` and `SEARCH-BOX-WITH-LARGE-TEXT` are cut again; I compared each with its old file: every added and removed line is the same, and only the lines beside them moved. The rest applies with the same bytes. Trees and sha256: `slice-patches/README.md`.
3. **Stopped by me at 14:13,** when the fourth set's place in line arrived (next entry above). What had finished: with their switches off, `EV-1` and `CR-1` each build a site byte for byte the one without them; first load 0. The near tests and the browser jobs did not finish and are not counted.
4. **Row 630 is paused.** I claimed it at 00:05 (Readiness: "Intensive support" always reads 0, because the number behind it is never worked out). Nothing is written. The coordinator walk's `READINESS-BASELINE-SAID-ONCE` changes the same card, so mine would go after it.

## 26 December 2026, 00:01 UTC: row 37 runs on its new base; row N98 is built; 696 and 708 dropped

**Row 37, `EV-1` with `EV-1-VITE`, switch on,** tree `5cbf9cf3876b` on `1d0c8fcc1c88`, rig `308fa23a5` with the made-up administrator, 23:54: 3 browser jobs asked, 3 ran, 3 pass: `polish-screens`, `teacher`, `teacher-new-view`.

**The lanes lead, 23:28 to 23:43** (shortened): 742 and 743 are the owner's N69 and N70, and wait for audit one. HOLD 696: it is built as `GRADEBOOK-SAYS-WHAT-IT-FOUND` (Grab the Graph lane, Q501). Not 708 either: `NO-STUDENTS-YET` (polish fixes lane, Q294) and the Gate Rider lane hold its halves. "Before your next claim, search the lanes' pushed slice-patches for the row's file and its sentence". "N98 is yours [...] on 1d0c8fcc1c88 three of the four places are already cured; what is left is the search box on Plan, Assignments". New head of #1015: `07714767a9ef`, two test files only; new browser jobs start there. Claims come from the free table of `answer-checker-survey-walk-rows.md`.

I claimed 696 and 708 without searching the other lanes' patches first. Nothing of mine was pushed for either.

### Row N98: `SEARCH-BOX-WITH-LARGE-TEXT`, for the owner's yes

- sha256 `677a233ca80b3a721c9ee6ff76024e907a25583b94431a39467b20a44d945665`, base `07714767a9ef`, tree `fbe58b89c86e`. One value on one line of `src/app/teacher/assignmentsTabView.jsx`. No switch, and the classic view has the same box, so it is gated.
- **Before,** new view, Plan, Assignments, 390 by 844, text at 200%: the box ended at 445. **After:** it ends inside the screen. [Before and after](../../../slice-patches/pictures/search-box-large-text.jpg).
- **Not in `teacherNext.css`,** where the lead expected it: that file loads with the new view's frame. `4-new-view-names-and-buttons` is already in the base, so there is no order to keep.
- **Its check,** journey `largeText` in `newTeacherViewParityJourneys.mjs`, looks at all four places the row names. It passes at both sizes, light and dark; at 390 it is red without the change. **I have moved it to another place in its file since,** so that it and row 742's apply in either order; the browser jobs below run it there.
- **Ran:** 83 platform tests that read these files, 83 pass; lint 0; ledger 0.
- **Walked,** with the fix in, all 32 tabs of the new view, text at 200% on a phone and plain at 1366 by 768: no box, list, button or heading in the page is past the right edge except inside something that slides.

**First load for rows 742, 743 and N98 together,** by content with names held still: 0, 0 and 0 bytes. **CI browser jobs for the three together,** tree `a394e69b87ad` on `07714767a9ef`, finished 00:32, 26 December: 4 asked, 4 ran, 4 pass: `polish-screens`, `teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view`. N98's check ran there at its new place in the file.

### For the walk page

- **N70 can be closed:** Class grid with no class chosen says "The grid shows one class. Choose a class." and lists the classes to press (new view, 1366 by 768, on the third set).
- N6, N7, N9, N17, N18, N23 and N73 were not settled by this walk.

## 25 December 2026, 22:54 UTC: rows 742 and 743 are built; the base moved to `1d0c8fcc1c88`

**The lanes lead, 22:25:**

> Row 37's result is in the row. Rows 742, 743 and 191 are yours; go on with 742. For 743 and 191 any changed words a teacher reads today are OWNER-GATED: send me one line each with the exact old and new words and your recommendation. Check first that none of the three is on a screen the new teacher view replaces (then it is left), and that the teacher walk lane's sets and the coordinator walk's patches do not touch the same files.

**The lanes lead, 22:38, to every lane** (shortened):

> NEW BASE. #1014 is merged: main is e079f93ece87 [...] (same tree as a76f6c2ec6d0). The integrator's third set is pull request #1015, branch claude/pr-third-set-25-december, head 1d0c8fcc1c88, tree 8ef06aa10ad9. Everything not yet delivered is cut and run on 1d0c8fcc1c88 from now. [...] Where it does not apply, cut again, send the new sha256 to your audit and to me. [...] polish-screens stops at 30 minutes and takes about 25: put a new browser walk in another job, never into that one.

Both screens are shown in the new teacher view (Setup, Demo; a student's page, Supports). No patch on the teacher walk's, the coordinator walk's, the teacher data or the evidence lane's branch touches their product files.

### Row 742: `DEMO-STUDENTS-ON-A-PHONE`, for the owner's yes

- **Before, at 390 by 844:** the table is cut inside "Mastery" and "View as Student" is out of sight. **After:** each student is a card with the button in it, 44 pixels tall. A laptop keeps its table. [Before and after](../../../slice-patches/pictures/demo-students-on-a-phone.jpg), new view, Setup, Demo, Students, in the harness's made-up school.
- **Its check** is the journey `demoStudents` in `newTeacherViewParityJourneys.mjs`, which CI already runs in `teacher-new-view`: no `.github` line, and nothing added to `polish-screens`. It passes at 1366 by 768 and 390 by 844, light and dark, with the file's own accessibility audit. Red with the style removed, with the button's height removed, with the table roles removed, and with the cards forced on a laptop.
- **Ran:** 98 platform tests that read these files, 98 pass; lint 0; ledger 0.

### Row 743: `SUPPORTS-HISTORY-WORDS`, for the owner's yes

- "History 0 revisions · immutable" becomes "History none yet". "History 3 revisions · immutable" becomes "History 3 revisions, kept as saved". Words only.
- **Its check** is in journey T5 of `supportEvidenceJourneys.mjs`, which CI runs in `teacher`: passes at both its sizes, red at both without the change.
- **Ran:** 88 platform tests that read these files, 88 pass; ledger 0.

### Row 191: nothing left to build

On this base the teacher's page already says "It is part of what the class is learning now." and "the level the student is steady at now". "This supports what you are learning right now" is said to the student only. "0 revisions · immutable" is row 743.

**First load, both patches together,** by content with names held still: 0, 0 and 0 bytes. **CI browser jobs, 23:25,** tree `97d3ea990546`, rig `308fa23a5` with the made-up administrator: 4 asked, 4 ran, 4 pass: `polish-screens`, `teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view`. Both new checks ran inside them. **Not run:** the emulator suites, the full platform suite, Safari, Firefox.

### The open patches on `1d0c8fcc1c88`

`EV-1`, `EV-1-VITE` and `CR-1-VITE` did not apply and are cut again. No product or test line changed in them. The rest applies with the same bytes. All trees: `slice-patches/README.md`. With EV-1's three on, 249 platform tests that read its screens pass, none fails. No browser job has run on these cuts on this base.

## 25 December 2026, 22:23 UTC: row 37 has `polish-screens` on the base it lands on

`EV-1` with `EV-1-VITE`, switch on, tree `94c4a6ad2273` on `92c7fee40ce2`, rig `308fa23a5` with the made-up administrator: `polish-screens`, 1 asked, 1 ran, 1 pass.

## 25 December 2026, 22:02 UTC: both second-school patches have run; they wait only for the owner (N31, N32)

`SECOND-SCHOOL-TRUE-WORDS` (`dd827b9b89df`) and `READINESS-FITS-A-MIDDLE-SCHOOL` (`2d924d54173b`) together on `92c7fee40ce2`, tree `78cbae9eb9d5`, rig `308fa23a5` with the made-up administrator:

- **CI browser jobs:** 4 asked, 4 ran, 4 pass: `polish-screens`, `teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view`.
- **First load,** by content with names held still: sign-in 0, Student Home 3 bytes fewer, Teacher Home 3 fewer. Lint 0.
- **The walk again,** the teacher harness with its made-up data changed to a middle school, new view, at 1366 by 768 and at phone size, once with no work and once with one student's: Readiness shows Students and Students with supports and no exam cards. No page says "working on this now" or "steady at now".
- **Still on that walk:** "Could not load weekly Path completions" in the console, from the harness's own stand-in for the server; and my script's press on the TEKS Pathway tab, which looks for an older name, so that tab was not opened.
- **Not run on this cut:** the emulator suites, `tests/tools`, Safari, Firefox.

## 25 December 2026, 21:31 UTC: EV-1 is row 37; one more job asked for

**The lanes lead:**

> EV-1 with EV-1-VITE is READY row 37 on my board, switched off, after set B's row 7, with the .github line named for the integrator. Audit one's word on READINESS 2d924d54173b came at 20:21: TAKE on the owner's yes (the cards stay while any student's course is unknown; 1,781 of 1,781). So READINESS and SECOND-SCHOOL wait only for him (N31, N32) and their last four jobs. Run one browser job, polish-screens, with the switch on, on EV-1's tree on 92c7fee40ce2 when your machine is free, so the row has it on the base it lands on.

It is queued behind the second-school patches' four.

## READY, switched off: EV-1 with EV-1-VITE (25 December 2026, 21:25 UTC)

**They go after row 508 and `DOK`** (set B, row 7). No visitor sees a change while the switch is off. Turning it on is a separate question for the owner.

| Patch in `slice-patches/` | sha256 | Tree on `92c7fee40ce2` | Tree on the base branch's newest commit, `28507a816231`, same bytes |
|---|---|---|---|
| `EV-1.patch` | `d079324785a61379d00f1d6e863b165a72acbfb562f82386ea121d1d11894890` | `42b3c72718c4` | `babe790c1542` |
| `EV-1-VITE.patch`, on it, always together | `5732286ef3f6ef9c68ed6f69a6be4fa7f2abebd3e65f85068de1e5e38078489b` | `94c4a6ad2273` | `65fdcfe336b9` |

- **Owner:** EV1 to EV4, accepted on 23 December, a yes to build; the words, O23, yes on 25 December, 16:00 UTC, group 2. **Audit three:** CONFIRMED, 20:26, switched off.
- **Ran on `3ddc815015ae`, with EV-1C on top,** before two recuts that changed no product or test line: full platform suite, 23,792 tests, 23,790 pass, 0 fail, 2 skipped; 10 CI browser jobs with the switch on, 10 asked, 10 ran, 10 pass, no alarm, `polish-screens` among them, on rig `308fa23a5` with the made-up administrator; own check, both teacher views, 65 of 65; lint 0; switched off, no byte of the site differs from its base.
- **On `92c7fee40ce2`:** 536 platform tests that read its screens pass. **On both bases:** ledger in one step exit 0, and its order test.
- **First load:** off, 0. On: sign-in 0, Student Home +17 bytes, Teacher Home 17 fewer.
- **Server functions to deploy:** none. **For the integrator:** a line in `.github/` for `tests/browser/lessonWorkProfile.mjs`, which needs its own server.
- **Not run:** the emulator suites, `tests/tools`, Safari, Firefox.
- **EV-1C is not in this.** It waits for the owner: may CCMR Readiness's course column count lessons too?

**On `28507a816231` the rest applies with the same bytes too:** EV-1C `aa98f0beb8c6`; CR-1 with CR-1-VITE `7fe53a957d90`; both second-school patches together `aaf3014007ed`.

## 25 December 2026, 20:05 UTC: the base moved to `92c7fee40ce2`; EV-1 and EV-1-VITE are cut again

**The lanes lead, 20:00** (shortened):

> THE BASE HAS MOVED. Pull request #1013 merged at 19:55 UTC (main is c87620a6588f [...]). The integrator has taken sets A, C and E into its SECOND JOINED SET, and that is now the base for everything not yet delivered: branch claude/pr-second-set-25-december, commit 92c7fee40ce24baabbc5dcf44386c213a37c425c, tree 4332f4695177. [...] finish the job that is running; then check that your open patches apply on 92c7fee40ce2 and cut again only those that do not [...]. Send me the new sha256 and tree only where a file changed; where it applies unchanged, one line with the tree there.

**Everything applies with the same bytes except EV-1 and EV-1-VITE.** One row of its, in the list of switches, stood at the end of a table others add to. I moved the row up the table; no other line changed. EV-1 is now sha256 `d079324785a61379d00f1d6e863b165a72acbfb562f82386ea121d1d11894890`, tree `42b3c72718c4`. EV-1-VITE's three lines moved beside new neighbors in `vite.config.js`: sha256 `5732286ef3f6ef9c68ed6f69a6be4fa7f2abebd3e65f85068de1e5e38078489b`, tree `94c4a6ad2273`. (The commit before this one, `27ba4f747`, still held its old file, which does not apply.) All trees: `slice-patches/README.md`. 536 platform tests on EV-1's screens pass there; ledger exit 0 and the order test for every row.

**Audit three, 20:26:** "on 92c7fee40ce2: EV-1 d079324785a6 and EV-1-VITE 5732286ef3f6 CONFIRMED, trees 42b3c72718c4 and 94c4a6ad2273; EV-1C, CR-1 and CR-1-VITE CONFIRMED with your trees. Ledger 0 on each."

**Finished since the last entry:**

- **`SECOND-SCHOOL-TRUE-WORDS`,** on `6542e086487e`, old rig `308fa23a5`: 11 CI jobs asked, 11 ran, 11 pass, no alarm, `polish-screens` among them.
- **EV-1's set,** on `3ddc815015ae`, on the rig with the made-up administrator: switched off, no byte of the site differs from its base; own check, both views, 65 of 65; row 508's check under it, 188 of 188; lint 0. **Full platform suite there, 20:25:** 23,792 tests, 23,790 pass, 0 fail, 2 skipped. First load with the switch on, by content with names held still: sign-in 0, Student Home +17 bytes, Teacher Home 17 fewer; off, 0. **Running there:** 10 CI jobs with the switch on.

## 25 December 2026, 19:12 UTC: EV-1 passed its audit; the test it owed is in

**Audit three:**

> on 3ddc815015ae: EV-1 ae343c1e5988 TAKE, switched off; EV-1-VITE 5d5eb1b8d04c and EV-1C ef0ad3d73684 CONFIRMED. All trees yours, ledger 0; off, 813 built files and none different; lessonWorkProfile.mjs passes in both views with the switch on.
> Owed at your next cut, before the switch is ever turned on: with deriveDomainReadiness(mastery) put back for `domains` in StudentsRoster.jsx, every test stays green. In lessonWorkLeavesPathAlone.test.mjs open the student's Progress tab with the switch off and on, as pathTabOf does with 'progress' in place of 'path', and assert that the section starting "Domain readiness" differs. Tried: green on your patch, red on that break. CR-1 and CR-1-VITE: trees 115fd5f2487f and 2889f00ae003 are right.

**Done at once, because EV-1's own runs had not started:** the Progress tab is opened with the switch off and on. Off it says "Nothing to show here yet."; on it shows a level. Red on the audit's break. **EV-1 is now** sha256 `38937b6fd0b466bdc3893a721d54b7d721c0398cf5a70fced9618dc799e455e3`, tree `8ffd64220bbd`; only that test file differs from what the audit read. EV-1-VITE and EV-1C keep their bytes; trees after them `fa3755ae5ffe` and `21b6b0615900`. The queued runs take this cut.

**Audit three on it, 19:16:** "EV-1 38937b6fd0b4, tree 8ffd64220bbd, then fa3755ae5ffe and 21b6b0615900: CONFIRMED, switched off. The new test is red on my break. Nothing is owed from my reading; the full suite and the CI jobs are yours."

## 25 December 2026, 19:06 UTC: audit one's word; `READINESS-FITS-A-MIDDLE-SCHOOL` mended

**The lanes lead:**

> Audit one on #1013's head: your three recuts and the seven stand (TAKE); SECOND-SCHOOL-TRUE-WORDS dd827b9b89df TAKE on the owner's yes (N31, not answered yet). READINESS-FITS-A-MIDDLE-SCHOOL c57d73adf9a0: NOT YET, one thing. With one Grade 7 student and one whose course is not known, the exam cards go, though that one may be in Algebra I; your note says they go only where everyone shown is in Grade 6, 7 or 8. Keep the cards while any student's course is unknown, add that case as a test (mutation-checked), recut, and send audit one and me the hash.

**The audit was right, and it is mended.** The cards stay while any student's course is unknown. **New cut:** sha256 `2d924d54173b8d3aec229d4b82d66c6999e8c565ff5cd14667f4ce1b9a6d9bae`, tree `7d753be637a967b3e28d74553682197fa7bf39a9` on `3ddc815015ae`; on top of `SECOND-SCHOOL-TRUE-WORDS`, `4309adf369b9`. The test has the audit's case both ways round, and is red with the old rule put back; so is each of 6 other parts taken out. 73 tests on the page pass; ledger exit 0 and its order test. The queued runs take the new cut. The hashes in the entry below are of the first cut.

## 25 December 2026, 19:00 UTC: `READINESS-FITS-A-MIDDLE-SCHOOL`, OWNER-GATED

`slice-patches/READINESS-FITS-A-MIDDLE-SCHOOL.patch`, on `3ddc815015ae`: sha256 `c57d73adf9a040a05cfdd4a23d4b7724d97dee6d5184bfa87ccd11dd32c09421`, tree `17ca164965a4`. Cures note 6 of the second-school walk: where everyone shown is in Grade 6, 7 or 8, Readiness leaves out the SAT, ACT and TSIA2 cards and the line about exam scores. The cards stay for anyone in Algebra I or II, while no course is known, and where a student has work a card counts. No switch, no number changes.

- **Ran:** 3 new tests, and 6 parts taken out one at a time, each red; 73 platform tests that read the page, 0 fail; ledger exit 0 and its order test; lint of its files.
- **Queued,** with `SECOND-SCHOOL-TRUE-WORDS` under it: first load, the walk again at both sizes, and 4 CI browser jobs, `polish-screens` among them.
- **It meets EV-1** in `DistrictAnalyticsView.jsx`, the same three cards. Whichever lands second is joined by hand, by me.

**The rig and the base, from the lanes lead, 18:44:** on the new base `npm ci` is run in `functions/` first (done: the base adds a package), and the rig needs `RIG-MADE-UP-ADMINISTRATOR.patch`, sha256 `18a5faafce7c` (checked and applied to a rig of its own; runs under way keep the old one). "See "proved" as the last line every time before any page opens; if it is not there, open nothing and tell me."

## 25 December 2026, 18:40 UTC: the new base, `3ddc815015ae`; EV-1 is cut again

**The lanes lead, from the integrator and the owner** (shortened):

> NEW BASE FOR EVERY CUT FROM NOW ON: the head of pull request #1013, commit 3ddc815015ae (tree 5093e2820604), NOT main's tip, until I write that it has merged; then main's tip again. [...] #1013 holds #974, #978, #1003, #1005, #1008 to #1012 and five more approved pieces, so everything that waited "for #1003" or "for #1005" is cut on it now.
> THE TWENTY READY ROWS LAND AS FIVE JOINED SETS [...]: B, screens and words (Q541): rows 19 (in place of 3), 20, 18 (c included), 7 (with its workflow line for tests/browser/learningProfileFitsPhone.mjs), 8. FINISHER: the ASSIGNMENTS lane. Audit one.
> EVERY OTHER LANE with a row in a set: answer the finisher's questions fast, and mend your own part if it clashes. Lanes with work not yet READY: recut on the new base, as before, and tell me.

**Mine is row 7,** row 508 with `DOK`: both files apply to the new base with the same bytes. Hashes and trees of everything I hold are in `slice-patches/README.md`.

**EV-1, EV-1-VITE and EV-1C are cut for real,** on row 508 and `DOK`. New since the draft of 15:40:

- A student's empty Progress tab now has words of its own on the base. With the switch on, that tab reads the counted lessons, and the base's words and test stay as they are.
- The two notes around My Math Path on a student's page ("advanced", "developing") read what the Path was always planned from, not the counted lessons. A new test holds it, red without the change.
- **Ran:** 512 platform tests that read these screens, 0 fail; ledger exit 0 and its order test for each.
- **Queued on the end tree `0a59d3775d21`:** the off build against its base, first load with the switch on, both own browser checks, lint, the full platform suite once, and 10 of CI's browser jobs with the switch on, `polish-screens` among them.

## 25 December 2026: the second-school walk, first round; `SECOND-SCHOOL-TRUE-WORDS`, OWNER-GATED

Walked in the new teacher view on `main` `ec2d0ec5700a`, signed in as the administrator of the made-up middle school, behind the rig (`308fa23a5`), at 1366 by 768: Students, a student's panel and page (all seven tabs), Mastery with Student Matrix, Demand & Complexity, CCMR Readiness, Item Analysis and TEKS Registry, Readiness, and Demo Experience. On a phone, 390 by 844, the pages opened and were kept as pictures; **TEKS Pathway did not open in my script.** I have since studied twelve of the phone pictures, first screen only: notes 8 to 10. The faults are the first rows of the Polish notes below.

**The patch,** `slice-patches/SECOND-SCHOOL-TRUE-WORDS.patch`, on `main` `6542e086487e`: sha256 `27c63387b5addc70807c522fd69ee3008105d0fb4d862a8165fdebf73e978d78`, tree `612c157222b9866a949e51431f54ad02e042e72b`. No switch. **Recut on the new base:** sha256 `dd827b9b89df`, tree `bfce9df38671`; one ledger record joined, no code line changed; 2,466 tests near it pass.

- **What it cures:** notes 1 to 5 below. What each line read and reads is in the patch's ledger note, box (a).
- **What it does not change:** which skills are offered, their order, their level, any record. A test holds the order.
- **Ran:** 9 new tests, and 13 of the fix's parts taken out one at a time, each red; 2,447 platform tests that read these screens and the Path, 0 fail; ledger exit 0 and its order test; lint. First load: sign-in 0, Student Home and Teacher Home 3 compressed bytes fewer each. To pay for its lines it leaves out five fields of the engine's rows that nothing reads.
- **Running:** 11 of CI's browser jobs, `polish-screens` among them.
- **The server** carries a copy of the planner. Its answers do not change, so nothing needs deploying for this.
- **Left as it is, and not quite right:** the small label beside such a skill still says "Current learning".
- **It meets my READY pair** in one ledger file only, `StudentLearningProfileView.jsx.json`.

**For the owner, two questions:**

1. For a class with no calendar, no pacing and no work, may MathMaster stop saying what the class is doing and what level a student is steady at? In the patch's own words. I recommend yes.
2. In a school with only Grades 6 to 8, may Readiness leave out the SAT, ACT and TSIA2 cards? I recommend yes. Not built yet.

## 25 December 2026, 17:44 UTC: CR-1's browser jobs pass; the EV-1 draft holds

- **CR-1 with CR-1-VITE, switched on, on `bbd2fce5a9fd`, rig `308fa23a5`:** 7 jobs asked, 7 ran, 7 pass, no alarm: `polish-screens`, `teacher-large-text` 1 to 3, `teacher-a11y-sweep` 1 to 3. Its own check, 90 of 90. First load switched on, 0 bytes; switched off, no byte of the site changes. It waits for audit three's word on the recut, and for the owner: no yes to show it has been asked.
- **EV-1's draft (with #1003 merged in):** switched off, the built site is its base's, byte for byte; first load switched on, sign-in 0, Student Home +12 bytes, Teacher Home 22 fewer; its own browser check, both teacher views, 65 of 65; lint 0. Not a cut: it waits for #1003.

## 25 December 2026, 17:20 UTC: next piece, the administrator's walk as a second school

**The lanes lead:**

> Your pair is READY ON MAIN (row 7); O23's three points go to the owner now. NEXT PIECE, as a CLAIM line first: the administrator's walk as a SECOND SCHOOL (the integrator's point 5d): Students, a student's page, Mastery's four views, Readiness, CCMR Readiness and Demo Experience, for a school with other courses, few students and no history; faults in Polish notes with pictures, then fixes, audit one. Before each fix check the coordinator walk lane (claude/lane-walk-coordinator-admin), the teacher data lane and the evidence lane: they hold many rows on those files.

**Claimed at 17:21.** The made-up school is a small middle school: Grade 7 with two students, Grade 8 Honors with one, Grade 6 with none; no lesson, then one lesson one student has done. The new teacher view, signed in as the administrator, at 1366 by 768 and 390 by 844, behind the rig. It starts when CR-1's browser jobs end: one rig at a time.

**O23's smaller points, sent for the owner:** (a) under 3 answers at the course's own level, "Not enough work yet to show a level" and not "Below Level"; (b) CCMR Readiness's course column counts finished lessons too; (c) the SAT, ACT and TSIA2 cards stay blank until he chooses how many exam-style questions fill them. I recommend yes to each.

## READY ON MAIN: row 508 with `DOK-NUMBER-ON-ONE-LINE` (25 December 2026, 16:52 UTC)

Two patches, in this order. Owner's yes to build: O35, group 2, 25 December, 16:00 UTC. Audit one: CONFIRMED, 15:45 UTC, "TAKE on O35 when your 11 CI jobs are in". They are in.

| Patch in `slice-patches/` | sha256 | Tree on `bbd2fce5a9fd`, where it was cut | Tree on `main`'s tip `ec2d0ec5700a`, same bytes |
|---|---|---|---|
| `LEARNING-PROFILE-FITS-A-PHONE.patch` | `361d9b948e39b307378ddf03ab71a982eb447f630114d0a89b2c809b2b0acfce` | `c037108f20e1` | `b771217ce8a7` |
| `DOK-NUMBER-ON-ONE-LINE.patch`, on it | `33c8543595dd74d19ad82a85bf1bbae6cd99173a3adab1ed787a687e057647d9` | `42d3eac38db1` | `4723a0324e6f` |

- **CI's browser jobs on the end tree `42d3eac38db1`, rig `308fa23a5`:** 11 asked, 11 ran, 11 pass, no alarm: `polish-screens`, `teacher`, `teacher-new-view`, `accessibility-new-teacher-view`, `focus-not-obscured`, `teacher-large-text` 1 to 3, `teacher-a11y-sweep` 1 to 3.
- **Own browser check:** 188 of 188. **First load:** 0 bytes on sign-in, Student Home and Teacher Home.
- **On `ec2d0ec5700a`:** ledger over the set in one step exit 0; its order test and the patches' own tests pass. #1006, the one merge between, changes only `MyMathPathApp.jsx` in the app, which neither patch touches.
- **Server functions to deploy:** none. **No switch:** a teacher sees it when it is merged.
- **For the integrator:** a line in `.github/` for `tests/browser/learningProfileFitsPhone.mjs`. No CI job runs it yet.
- **Not run:** the full platform suite on this cut (no product line changed since the cuts it passed on); Safari and Firefox.

## 25 December 2026, 16:12 UTC: the owner's yes to O35 and to EV-1's words (O23)

**From the lanes lead's page, "OWNER'S ANSWERS" (`docs/handoffs/lanes-lead.md` on `claude/lanes-lead`):** group 2, 16:00 UTC on 25 December, his words by button, "Yes to group 2 (Recommended)". It covers two of mine:

- **O35**: "On a phone, a student's Learning Profile runs off the side. Should it fit the screen, with "DOK" and its number on one line?" **Yes.** So row 508 and `DOK-NUMBER-ON-ONE-LINE` are no longer owner-gated. They show nothing the question does not name.
- **O23**: "When lesson work also counts toward a level (that switch is off today), may a student with no level read "Not enough work yet to show a level", with that student's own numbers and what is still needed?" **Yes.** These are the words in EV-1's prepared recut. O23's four smaller points are not answered yet. The switch stays off: turning it on is another question.

**It is a yes to build.** The yes to merge is still asked by the integrator, by number. The lanes lead, 16:12: a patch on one of these numbers "goes to READY like approved work once its cut on main's tip, its audit's word and its jobs are in". And, from the integrator: a lane that finishes does not go idle; it takes, with a CLAIM line first, a fault another walk found and nobody holds, or the next open row of the polish walk page that shows on a new view.

## 25 December 2026, 15:45 UTC: both phone recuts CONFIRMED by audit one

> both recuts on main bbd2fce5a9fd are CONFIRMED: 361d9b948e39 (c037108f20e1) and 33c8543595dd (42d3eac38db1). Only the record moved, no reason changed, main's changes to the profile do not meet yours. Your check here 188 of 188, nearest tests 361 of 361, ledger 0 in one step. TAKE on O35 when your 11 CI jobs are in.

On `bbd2fce5a9fd`, in so far: row 508 with `DOK`, own check 188 of 188, first load 0 bytes. CR-1, own check 90 of 90; switched off the site is `main`'s byte for byte. The 11 CI jobs are running.

## 25 December 2026, 15:40 UTC: the lanes are open again; four patches recut on `bbd2fce5a9fd`

**The lanes lead's work order,** in short: "LANES STOPPED" IS OVER. The base is `main`'s tip; claims no longer wait for an answer; owner-gated work is built on the lane's recommendation and marked; READY needs a cut on `main`'s tip, the audit's word on that cut, CI's job `polish-screens` on the end tree, and the ledger over the whole set in one step; no full suite for a recut that changes no product line; new views only. For this lane: "recut what you still hold that is not on main, new views first; check #999, #1002, #1004 and set A before each, much of yours may be in". The whole order is on `docs/handoffs/lanes/lane-rules.md` on `claude/lanes-lead`.

- **Is any of mine in already? No.** `main`'s Learning Profile still has the 640-pixel table and "DOK" apart from its number, and Demo Experience has no District tab.
- **Recut:** row 508, `DOK-NUMBER-ON-ONE-LINE`, CR-1, CR-1-VITE. Hashes and trees: `slice-patches/README.md`. Outside the ledger records, the first two are line for line what the audit passed.
- **EV-1 waits for #1003.** That pull request changes `StudentsRoster.jsx`, which EV-1 must change too, and the order says to stay off its files until it lands.
- **The recut of EV-1, EV-1-VITE and EV-1C is prepared in scratch,** on `main` with #1003 merged in, and on top of row 508 and `DOK`. It is cut for real when #1003 lands. OWNER-GATED: the words. What is new in it:
  - The profile reads, with the switch on: "Not enough work yet to show a level. 19 answers counted, on 2 standards. A level needs answers on 3. Practice is still suggested until then." It begins and ends as row 41's approved words do.
  - The layout part is gone from it: row 508 does that for everyone.
  - `main` now shows "—" in the "Math Path" column when a student has no level, because the Mastery column beside it says so. With lessons counted, Mastery can show a level there, so the column then says "Establishing baseline", the Path's own words.
  - Its browser check covers both teacher views.
  - 37 platform tests pass; the ledger exits 0.
- **Running,** the rig at `308fa23a5`: builds and first load; both own browser checks; 11 CI jobs on row 508 with `DOK`, `polish-screens` among them; 7 on CR-1 switched on, `polish-screens` among them.

## 24 December 2026, 16:01 UTC: save usage; this lane sends nothing until written to

**The lanes lead, to every lane** (shortened), on the owner's word to conserve usage:

> 1. WRITE TO ME AT MOST ONCE AN HOUR, in ONE digest [...]. Exceptions, sent at once and short: a fault (wrong marking, lost work, privacy, or something that would break a merge that is about to happen); a question only the owner can answer; work that is ready to merge with every check named. [...]
> 2. A DIGEST is at most fifteen lines [...]. Put the long tables on your status page and give me the commit.
> 3. DO NOT WAIT FOR ME WHERE YOU NEED NO ANSWER. [...]
> 5. Nothing new starts without a claim; no full suite; the firm base is commit 0ebb7031917ed283e6f5aa3ebf93d7661b2333ce. Main is now d459c897bad7 (#994 merged; the integrator calls it the release candidate): do NOT check your patches on it unless I ask by name.
> If you are stopped and have nothing on lines 1, 1b, 2 or 3 of the priority list, send nothing at all until I write to you.

## 24 December 2026, 15:06 UTC: stay stopped; row 508 and `DOK` are cut once, later

**The lanes lead:**

> Logged. Do not cut row 508 and the DOK line now: the records-only cut is made when the owner has answered O35 and the integrator has placed them, so it is made once on the base they will land on. CR-1 and EV-1 stay as they are. Stay stopped.

## 24 December 2026, 15:03 UTC: the firm base; every patch here needs a new cut on it, none is started

**The lanes lead** (this lane is not named among those that cut):

> THE FIRM BASE HAS A REF (integrator's priority list, c08ed6ac3): branch claude/lane-blank-submit, commit 0ebb7031917ed283e6f5aa3ebf93d7661b2333ce, tree 62ee00308b54f8d055a51159b085b55af858cb23 [...]. TAKE THAT COMMIT, NOT THE BRANCH TIP [...]. It is main 0949942742b6 with polish set A on top. It is not main and not green by any CI run I have read; it is the tree waiting cuts are made on.
> 1. EVERY LANE with audited patches that wait: ONE cheap check on that commit (apply, ledger, order test, own tests). Report in one message: which apply with the same sha256 (with the tree), which need a new cut and why (the file or ledger record that clashes). Do not cut unless you are named in 2. No suite, no emulator set, no browser list.
> 3. EVERYONE ELSE: after the cheap check you are stopped again. [...]
> 4. A NEW CUT IS READ BY ITS AUDIT AS A NEW PATCH where code lines moved, and by file, key, box and reason where only ledger records moved. Set A may already do what your patch does: before you cut, look in the firm base for your own change and tell me if it is already there [...].
> Unchanged: claims before anything new; questions for the owner to me; a refused action is not tried another way; times from `date -u`.

| Patch | On the firm base `0ebb70319` | What clashes |
|---|---|---|
| Row 508, and `DOK-NUMBER-ON-ONE-LINE` on it | **New cut, ledger record only** | `StudentLearningProfileView.jsx.json`: set A put three records beside mine. The code of both applies as it is, and their 4 tests pass there |
| CR-1 | **New cut, code** | `DemoExperience.jsx`, in the lines of the District tab: set A reworded the lines around it. Its ledger file now exists too |
| CR-1-VITE | Applies, useless alone | |
| EV-1, EV-1C | **New cut, code**, as before | `StudentsRoster.jsx`, `DistrictAnalyticsView.jsx`, and four ledger files |

**None of these changes is in the firm base already.** Its Learning Profile still has the 640-pixel table and "DOK" apart from its number. Because row 508 does not apply whole, no tree, ledger or order result is given. Nothing is cut; this lane is stopped again.

## 24 December 2026, 14:50 UTC: this lane has stopped; what it holds, by the priority list

**The lanes lead, carrying the owner's instruction:**

> (6) BEFORE YOU BUILD ANYTHING NEW, send me a CLAIM in one message: what you will build, which line of the priority list it serves (docs/handoffs/priority-list.md on claude/district-platform-phase2: 1 the release then the purge; 1b privacy and safety faults; 2 what a visiting teacher or coordinator sees first: the new teacher view and the new student view; 3 marking that a demo would expose), and which files you will change. I post it on my board; the integrator reads it each hour and answers if it overlaps. Do not start the build until I tell you the claim is posted. Work I have already ordered today by name counts as claimed by me; tell me its files if you have not.
> (7) A LANE WITH NOTHING ON LINES 1 TO 3 STOPS AND SAYS SO. It does not look for other work. Lines 4 and 5 (built, switched off, waiting; longer work) are not lines 1 to 3.
> So, now: if your current work serves none of lines 1, 1b, 2 or 3, stop it, including runs under way, and tell me in one message what you stopped and where it stood (hashes, trees, what had finished). Keep your branch and status page as they are; push your page once so nothing is lost. If your work is for a screen only the old view has, write the fault down and leave it, unless it is wrong marking, lost work or a privacy fault; say which.
> The report I asked for at 14:46 (old view / new view / both; what repeats another lane or an open pull request; what is running; what you would stop) is now due in at most three lines per item, as soon as you can. [...]

**The note of 14:46 reached me two minutes after I had answered,** so my message to the lead said it had not come. What it adds:

> (1) Polish goes to the NEW teacher view and the NEW student view. A fault that shows only on a screen the new views replace is written down and left, unless it is wrong marking, lost work or a privacy fault. (2) One owner per row. Before you build, check the polish walk page and the open pull requests for the same fault, and name what you checked. (3) One lane builds the next base tree; the others only check that their cuts apply. Do not rerun full suites for a base that differs only in tests. (4) Do not cut for a base the integrator has not called firm. The firm base for every waiting cut is main after polish set A with #993 in, tree 62ee00308b54. Main is not there yet. (5) No full run for work that is not on the priority list.
> SO, FROM NOW, replacing my rule of 13:12 for main moves: On this move and the next ones do ONLY the cheap check (apply, ledger, order test, own tests) and only for patches that are audited and waiting. Do NOT cut again for 0949942742b6 or any main before the firm base, unless I ask for that patch by name. Record "needs a new cut" and leave it. Do NOT start a new whole platform suite, emulator set or browser list unless the work is on the priority list or I have asked for that run by name today. [...]
> A fix for wrong marking, lost work or a privacy fault keeps its priority: say which of the three it is. [...] a ledger record never reads as further along than the decisions page; times from `date -u`.

My answer already follows it: only the cheap check was run on this move, and EV-1 is recorded as needing a new cut and left.

| What | Line | View | State |
|---|---|---|---|
| Row 508 and `DOK-NUMBER-ON-ONE-LINE` | 2, as I read it | Both; the fault shows in the new view too | Finished and audited. Wait for O35 |
| CR-1, CR-1-VITE | 4 | Both, the Demo Experience tab | Finished, audited, switched off. Nothing more is done |
| EV-1, EV-1-VITE, EV-1C | 4 | Both | **Stopped.** EV-1 and EV-1C no longer apply. The re-cut is not started, and would need a claim first |

**Nothing is running and nothing new is started.**

On `main` `0949942742b6` (tree `7bbe1e702889`), tried at 14:50, same sha256, ledger and order test exit 0 on each: row 508 `a962f35d0d06`; with the `DOK` patch `c187cb456ea5`; CR-1 `092be2aa6ac3`; with CR-1-VITE `cfcd0598a243`; all four `6424cd1f0c77`. My platform tests: 41 pass.

**Open pull requests that change the same files,** looked up in 27 of them: none changes a file of row 508, `DOK` or CR-1. #982 to #985 and #971 change files of EV-1 (`StudentPerformanceBadge.jsx`, `StudentsRoster.jsx`, `TexasStandardsDashboard.jsx`), and #989 changes `vite.config.js`, which both `-VITE` patches touch.

## 24 December 2026, 13:22 UTC: a trap in the shared rig; none of my reported runs was empty

**The lanes lead:**

> A TRAP IN THE SHARED RIG, found by the new-teacher lane: when you run browser jobs with --only and a name matches no job, the runner runs NOTHING and still exits 0. A name needs its workflow too, such as student-teacher-journeys/teacher. From now: before you report any browser result run with --only, check that the number of jobs that actually ran is the number you asked for, and say that number in your report. If any result you have already reported to me came from --only, check its log now and tell me only if a run turned out to be empty.
> Also known chance reds on main alone, until told otherwise: secureExamNavigation.mjs "the record keeps the points beside the answers" (about 1 in 10; the integrator's #961 cures it), and afterLastMiss.mjs in pass3-student-screens-2 (seen under load by two lanes). Report either as red with its count; do not call it your patch's and do not call it clean.

I read the log of every run still kept that I reported:

| Run | Asked for | Ran | Result |
|---|---|---|---|
| 4 student jobs, switches on, `716113f5d045` | 4 | 4 | 4 pass |
| The same, switches off | 4 | 4 | 4 pass |
| The rest of the list, switches on, `5083a3cd6aac` | 75 | 75 | 69 pass, 6 red; run again alone, 70 pass, 5 red |
| Teacher and accessibility jobs, `498674247c56` | 16 | 16 | 16 pass |
| Accessibility jobs with counted work, `df50a21a8c9c` | 12 | 12 | 12 pass |
| The earlier reds on `main` alone, `df50a21a8c9c` | 6 | 6 | 2 pass, 4 red |

One other run of mine was empty: the reds on `main` alone at 02:15. I saw it then, never counted it, and the last row replaces it.

## 24 December 2026, 13:12 UTC: `main` moved to `8397800f19fe`; the four live patches still apply

**The lanes lead:**

> MAIN MOVED at 13:08:58 UTC: 8397800f19fea62024cdef9401ab31f10c8258f4 (pull request #988), tree e27e203183803cd03c9e0d183449ab699053570f. Its checks (run 51591620183) have only started: it is NOT green yet; I will say when it is.
> It changes 168 files, 69 of them tests. In the app itself only nine: src/components/rewards/ClassRewardRequestsPanel.jsx, src/components/teacher/TestCycleControls.jsx, src/components/teacher/stillTestingList.js, src/platform/liveChallenge/challengeReportWatch.js and liveChallengeService.js, src/platform/rewards/classRewardsClient.js, classRewardsModel.js and useClassRewards.js, src/services/testCycleService.js. The rest is server code [...], firestore.indexes.json, some scripts, and ledger records for all of those.
> The usual rule: try every patch of yours on this main (apply, ledger, the order test, its own tests) and tell me in one message which apply with the same sha256 and which need a new cut. A new cut goes back to its audit. Runs under way on 45f9341d7e24 stay and are reported as of that main; runs not yet started go once on the new main. Do not start whole suites again only because main moved unless your patch touches one of the files above.
> Unchanged: questions for the owner come to me by message; a refused action is not tried another way; the guard on computed test lists.

| Patch, same sha256 | Tree on `8397800f19fe` | Ledger, and its order test |
|---|---|---|
| Row 508 | `8c3f9663173d` | exit 0, exit 0 |
| Row 508, then `DOK-NUMBER-ON-ONE-LINE` | `cc52ec012a17` | exit 0, exit 0 |
| CR-1 | `2a3c75abc893` | exit 0, exit 0 |
| CR-1, then CR-1-VITE | `8b06cff6d801` | exit 0, exit 0 |
| All four | `fde2d710ad58` | exit 0, exit 0 |
| EV-1, EV-1C | **Need the new cut**, as before | not run |

My platform tests with all four in: 41 pass, 0 fail. #988 changes no file of any patch here, so no browser check or suite is run again.

## 24 December 2026, 12:41 UTC: the `DOK` patch passed its audit: TAKE with row 508

**Audit one:**

> DOK-NUMBER-ON-ONE-LINE e4471fcd2c04 on row 508, tree a34ad1980677 on main 45f9341d7e24: TAKE with row 508. Your claims are right. At 320, 360, 390, 768 and 1366, and at 200% text, in both views and both places, the table, each column and each row keep their size exactly; 1366 is the same pixel for pixel, and at 200% only the classic panel changes. 188 of 188, first load 0 bytes, ledger 0.

It measured the table's width itself, which my browser check does not. **Both patches are ready and held for one answer from the owner, O35.** Nothing of this lane is running.

## 24 December 2026, 12:00 UTC: `main` `45f9341d7e24` is green

**The lanes lead, to every lane:** "MAIN 45f9341d7e242a6bf29a254cc9389d5b92122ceb IS GREEN: its CI run 51573339698, first attempt, completed success at 11:56: 102 passed, 0 failed, 3 skipped; I read all 105 jobs. main has not moved since. A red you see on 45f9341d7e24 alone is yours or a chance fault to reproduce, not main's known state."

## 24 December 2026, 11:28 UTC: the `DOK` patch is with audit one

**The lanes lead:**

> Received. Send DOK-NUMBER-ON-ONE-LINE e4471fcd2c04 to audit one [...], which passed row 508, with the tree on 45f9341d7e24 (a34ad1980677 on top of row 508). O35 goes to the owner as the one joined question you wrote.

Sent to audit one. **The question for the owner, O35, now covers both patches:** "On a phone, may a student's Learning Profile fit the screen, with DOK and its number on one line?" My recommendation: yes. Both stay held until the answer.

One thing I told the audit plainly: the browser check does not measure that the table stays as wide as before. Only the platform test holds that part.

## 24 December 2026, 11:18 UTC: `main` moved to `45f9341d7e24`; the small `DOK` patch is offered

**The lanes lead, 10:44, to every lane:** "MAIN 96734c77e0d321606b80371dcf2bb1457fea74e2 IS GREEN: its CI run 51557320966, first attempt, completed success at 10:39: 102 passed, 0 failed, 3 skipped; I read all 105 jobs. So a red you see on 96734c77e0d3 alone is yours or a chance fault to reproduce, not main's known state."

**The lanes lead, 11:18, to every lane:**

> MAIN HAS MOVED AGAIN: 45f9341d7e242a6bf29a254cc9389d5b92122ceb (tree 91a552ff0ea1), pull request #954 merged at 11:15; 218 files changed since 96734c77e0d3 (which was green). Its CI run 51573339698 is queued: NOT green yet; I will tell you. Same rule: (1) try each of your patches on 45f9341d7e24 now (git apply --check, ledger, the ledger-order test, own tests) and tell me in ONE message which apply with the same sha256 and which need a new cut; (2) runs under way on 96734c77e0d3 or df50a21a8c9c stay and finish; (3) a run not yet started goes once on 45f9341d7e24; (4) a new cut goes back to its audit; (5) #954 changes StudentGradeCenter.jsx, ProctorLiveMonitor.jsx, TestCycleControls.jsx, newTeacherView.test.mjs and secure Test files among its 218: if you touch a file it changed, say so. Lanes that were waiting for #954 (teacher data, assignments, new-teacher): cut now. Say the base and the rig commit in every result. Remember the guard on test lists.

| Patch, same sha256 | Tree on `45f9341d7e24` | Ledger, and its order test |
|---|---|---|
| CR-1 | `5f8230a248af` | exit 0, exit 0 |
| CR-1, then CR-1-VITE | `4ac9c7d01b5d` | exit 0, exit 0 |
| Row 508 | `44c2243bdeeb` | exit 0, exit 0 |
| Row 508, then `DOK-NUMBER-ON-ONE-LINE` (`e4471fcd2c04`) | `a34ad1980677` | exit 0, exit 0 |
| All four | `9c2fc9e6b4b5` | exit 0, exit 0 |
| EV-1, EV-1C | **Need the new cut**, as before | not run |

- With all four in: my platform tests 41 pass; both browser checks exit 0, rig `ea9fbd901`, no alarm; first load 0 bytes; CR-1 switched off changes no byte.
- **`DOK-NUMBER-ON-ONE-LINE` is offered,** held. What ran is in `slice-patches/README.md`.
- **#954 changes one file of EV-1's: `TexasStandardsDashboard.jsx`,** and its ledger file. It adds a line for teachers: "Only questions a student answered count here. A grade also counts a question left blank as 0." The re-cut must keep that line and check that it stays true with EV-1's switch on. No other file of my patches changed.

## 24 December 2026, 10:15 UTC: a trap in test scripts, closed in mine

**The lanes lead, to every lane:**

> A TRAP TO CLOSE NOW. "node --test" given an empty variable or an empty list runs EVERY test file in the tree, the server and emulator suites included, outside any block. One lane met this today after a search came back empty; it stopped the run after two minutes. Rule from now: never pass a computed list of tests to a runner without first checking that the list is not empty and that every name is a file; stop if either fails; never start an emulator or integration suite except by its own named command with the emulator address set. Check your own scripts for this now, fix them, and say in your next report to me that you have. If you ever start a run you did not mean to, stop it and tell me at once, as that lane did.

- **One of my scripts had it:** the one that tries my patches on a new `main` gave the runner whatever a search found. It now goes through a small guard that refuses an empty list, a name that is no file, and anything but a platform or tools test. I tried each refusal, and a good list.
- The other scripts name a fixed folder pattern. Emulator suites are started only by their own named commands.
- I found no sign that a run of mine ever started this way: every count I recorded is of the tests I named.

## 24 December 2026, 09:49 UTC: row 508's audit is done: TAKE, on the owner's yes

**The lanes lead:**

> Received. Row 508's audit is done: audit one ruled TAKE on 22f8627507e3 (tree f5152cfae762 on df50a21a8c9c) at 09:38, on the owner's O35; write that in your status file with its notes: it also cures the new view's full record running off a 768-pixel tablet; the integrator must add a CI line for tests/browser/learningProfileFitsPhone.mjs; and one small polish row (on a phone the Depth of Knowledge table shows "DOK" and its number on two lines): add that row to your Polish notes, and say whether keeping the number beside the word is a one-line change you could offer as a separate held patch.

**Audit one's own page** (`claude/lane-rostering-designs`, `docs/handoffs/lanes/audit-one.md`) reads "TAKE on the owner's yes (O35)". I found no answer to O35 on the decisions page, so **row 508 stays held.** Its other findings:

- Every claim it checked is right. It measured with its own script: on `main` the full record runs to 709 pixels (classic) and 686 (new) on a 390 phone; with the patch nothing passes the edge at 320, 390, 768 or 1366.
- **It cures one more than I said:** in the new view the full record ran off a 768-pixel tablet too (774).
- Seven breaks of its own each turn my platform test red, and all but one my browser check. The one is the Tab stop taken out: Chromium stops at a scrolling box by itself, so only the platform test guards it.
- Not run by it: the whole platform suite, emulator suites, Safari, Firefox.

**The number beside "DOK": yes, a small held patch; two lines of the product, not one.** The first form was one line. Its check passed, but its picture showed a cost: the first column grew by 32 pixels and pushed the last column out of sight on a 390 phone. The form I keep lets the word after the number go down a line, so the table is as wide as before. [Before and after, phone, classic view](../../../slice-patches/pictures/dok-number-phone-before-after.jpg). Cut on row 508's tree on `96734c77e0d3`: sha256 `e4471fcd2c04`, tree `fb8083ec9b11`. Ledger and platform tests pass, and the new test is red with each of its four parts taken out. Offered at 11:18, above.

## 24 December 2026, 09:42 UTC: `main` moved to `96734c77e0d3`; everything that applied still does

**The lanes lead, to every lane:**

> MAIN HAS MOVED: 96734c77e0d321606b80371dcf2bb1457fea74e2 (tree 445bad634391), pull request #928 (accessibility group 1) merged at 09:38; 44 files changed since df50a21a8c9c. Its CI run 51557320966 is queued: it is NOT green yet; I will tell you. The integrator says #954 merges next, so main will move again soon. The rule is the same as at the last move: (1) try each of your patches on 96734c77e0d3 now (git apply --check, then ledger and the ledger-order test) and tell me in one message which apply with the same sha256 and which need a new cut; (2) runs already under way on df50a21a8c9c stay and finish; (3) a run not yet started goes once on 96734c77e0d3; (4) a new cut goes back to its audit; (5) #928 changes LessonPreflightModal.jsx, gradebookTabView.jsx and teacher accessibility files: if you touch those, say so. Say the base and the rig commit in every result. No reply needed beyond the one message in (1).

| Patch, same sha256 | Tree on `96734c77e0d3` | Ledger, and its order test |
|---|---|---|
| Row 508 | `6fda905f1369` | exit 0, exit 0 |
| CR-1 | `74b7b765cc4b` | exit 0, exit 0 |
| CR-1, then CR-1-VITE | `74f08b260a52` | exit 0, exit 0 |
| CR-1, CR-1-VITE, then row 508 | `b15740cc201d` | exit 0, exit 0 |
| EV-1, EV-1C | **Do not apply**, same place as before. They wait for the one re-cut | not run |

- My platform tests and the order test, with the three in: 40 pass, 0 fail.
- #928 changes no file of any patch here. It does change how every teacher screen opens: presses are held back until the new screen is there. So both patches' own browser checks run again on `96734c77e0d3`, rig `ea9fbd901`, with the builds and first load. **Done:** row 508's check exit 0, CR-1's check exit 0, no alarm; first load with row 508, 0 bytes on all three; switched off, CR-1 and CR-1-VITE change no byte of the site.

## 24 December 2026, 09:01 UTC: the earlier reds, run on `main` alone

Rig `ea9fbd901`, its alarm proved first; `main` `df50a21a8c9c` with no patch of mine; one job at a time. No alarm rang.

| Job that was red with my patches, switches on | On `main` alone |
|---|---|
| `teams-family-emails` | Passes. The red was the old rig's false alarm |
| `student-teacher-journeys/student` | Passes. It was red once beside another job and passed alone; the cause of that one red is still unknown |
| The four forced-colours jobs | **Red without my patches too**, by the known local row only: the self-test case `math-fixed-colour`, light. The certification itself exits 0 in all four |

So none of the five reds points to a patch of mine. **Nothing of this lane is running.** Waiting for: the audit of row 508; the owner's answer on `EV-1`'s words, then its one re-cut.

## 24 December 2026, 08:25 UTC: row 508 is ready for its audit, held for the owner's yes

`slice-patches/LEARNING-PROFILE-FITS-A-PHONE.patch`, sha256 `22f8627507e37a54c17cfd78a52331ee607c4309c7301aa62e1f382845ed9aae`, tree `f5152cfae762` on `main` `df50a21a8c9c`. What it does, what ran with counts, and what did not run: `slice-patches/README.md`.

New since the last entry, all on `df50a21a8c9c`:

- **The 12 accessibility jobs with a student who has counted work:** 12 pass, old rig.
- **The other 42 emulator suites:** 42 exit 0, 1,413 tests, 0 fail.
- **The picture of the District tab on a phone at 200% text** is retaken: "Last week" now stands on the line of the other bars.

**The lanes lead, 08:12 UTC, to every lane:**

> MAIN df50a21a8c9c63e1d60e53d56339f216e6e459f3 IS GREEN: its own CI run 51521541943, attempt 1, completed success: 102 success, 0 failed, 3 skipped; all 105 jobs read by me in pages of 20 at 08:12. You may cite it as a green base. Results you made on it stand; nothing needs running again for this. For a new browser run take rig ea9fbd901 on claude/lane-safari-firefox-walk and say which rig in each result.

## 24 December 2026, 06:58 UTC: a new rig; the teacher browser jobs pass

**The lanes lead, to every lane:**

> 1. THE RIG HAS A NEW VERSION: the alarm (it rings when a browser test reaches outside the machine) is in, as one change, at fc02cf5eb on claude/lane-safari-firefox-walk; audit three took all three parts and ran five of main's jobs on it clean. Take it at the START of your next browser run, NEVER in the middle of one; a run under way finishes on the copy it started with. Read that branch's rig README first for the commands and for what the alarm's line looks like in a log.
> 2. What changes for you: teams-family-emails is NO LONGER a known local red on the new rig; a REACHED line there now means stop and tell me. The forced-colours self-test case math-fixed-colour (light) is still the known local row. The alarm is not a seal: the sealed network remains the last line, and my rule stands that no page opens before the block is proved.
> 3. When you report a browser result, say which rig it ran on: "old rig" or "rig fc02cf5eb".
> 4. main is still df50a21a8c9c; its own CI run 51521541943 is still in progress. The main before the last eight merges, d8eef90ed5ac, has a green run (by a lane's reading, not yet mine).

**Its correction, a minute later:**

> The commit to take is c37cab0f2 on claude/lane-safari-firefox-walk, not fc02cf5eb (same rig; the README section "How a lane picks this up", in rig/README.md, came one push later). Three points from it:
> 1. An alarm is a line in log.txt that begins "!!! REACHED", and anything but 0 in the last column of commands.tsv. The exit code is 9 only if it would have been 0; a driver that failed AND rang keeps its own code, so look at the column.
> 2. If you copied the rig's folder, copy the WHOLE folder again: block.mjs and ci-node/node belong together.
> 3. Take it at the START of a run, never in the middle; in every browser result say "old rig" or "rig c37cab0f2". (My last note was stamped 06:58; the machine clock read 06:56.)

**Finished, old rig:**

| Run | `main` | Result |
|---|---|---|
| CI's 16 teacher and accessibility browser jobs, CR-1 switched on, row 508 in | `498674247c56` | 16 pass, 0 fail |
| `learningProfileFitsPhone.mjs`, row 508's own check | `df50a21a8c9c` | exit 0 |
| `sampleDistrictFits.mjs`, CR-1's own check | `df50a21a8c9c` | exit 0 |

**Builds on `df50a21a8c9c`:** first load with row 508, by content with names held still, 0 bytes on sign-in, Student Home and Teacher Home. Switched off, CR-1 and CR-1-VITE change no byte of the site.

**Under way, old rig:** the accessibility jobs with a student who has counted work, on `df50a21a8c9c`; the first 5 pass. **After it, on rig `c37cab0f2`:** any job of those that fails, and the earlier reds on `main` alone. The other emulator suites run between the two.

## 24 December 2026, 05:56 UTC: `main` moved to `df50a21a8c9c`, nine merges; what applies

**The lanes lead, to every lane:**

> MAIN HAS MOVED A LONG WAY: it is now df50a21a8c9c63e1d60e53d56339f216e6e459f3 (tree 1219022437d2), after nine merges: #958, #959, #963, #945, #967, #969, #956 (Live Challenge landing 1), #957, #968. 539 files differ from 60a4f37aa616. Its own CI (run 51521541943) has only started; it is NOT known green. I tell you when it ends.
> 1. Try every patch you hold on df50a21a8c9c at once: git apply, the ledger, tests/platform/switchLedger.test.mjs, your own tests. Tell me in one message: which apply with the same sha256 and their new trees, which do not, and which now meet a merged change in the same file or screen.
> 2. A run that is under way on 60a4f37aa616 or 498674247c56 stays and counts for what it is (both were green). A run not yet started runs once, on df50a21a8c9c. Do not start a second full pass of something already clean; rerun only your own tests and the browser jobs for screens the nine merges touched. CI on the pull request is the last word.
> 3. A patch that no longer applies is cut again and goes back to its audit as a new cut, with the ledger-order test.
> 4. #959 is in: the forms cut "after #959" are now the forms to use. #967 is in: forms cut "after #967" likewise. Say which of your files those are.
> 5. Audits: confirm trees on df50a21a8c9c for what you have taken, cheapest first.
> Unchanged: push only to your own branch; no pull request, no merge; questions for the owner come to me by message; a refused permission stops you and you tell me.

| Patch, same sha256 | Tree on `df50a21a8c9c` | Ledger, and its order test |
|---|---|---|
| CR-1 | `f126d911090a` | exit 0, exit 0 |
| CR-1, then CR-1-VITE | `2baf75ea1de5` | exit 0, exit 0 |
| Row 508, draft | `f5152cfae762` | exit 0, exit 0 |
| CR-1, CR-1-VITE, then row 508 | `c3a5132faf70` | exit 0, exit 0 |
| EV-1, and so EV-1C | **Do not apply**, as since `498674247c56`: one import line in `StudentsRoster.jsx` and three ledger files. EV-1-VITE applies but does nothing alone | not run |

- My platform tests and the ledger order test, with all three in: 40 pass, 0 fail.
- **The nine merges touch no file of any patch here**, EV-1's included. Nor a screen of CR-1 (the District tab in Demo Experience) or of row 508 (the Learning Profile). The new list of late answers is on the teacher's Home and in To review.
- None of my files was cut "after #959" or "after #967".

**What had not started now runs on `df50a21a8c9c`:** row 508's and CR-1's own browser checks, the builds and first load, the accessibility jobs with a student who has counted work, the other emulator suites, and the earlier red jobs on `main` alone. The teacher browser jobs under way stay on `498674247c56`.

## 24 December 2026, 05:06 UTC: a note from the lanes lead to every lane

> 1. Do not put the word "asvab" in the name of a checkout's folder: one of main's tests (ccmrV21ProductionReleaseContent.test.mjs) reads each file's whole path and goes red on it. It is not a fault in any patch.
> 2. main is still 60a4f37aa6169f4d318b66ae6d9a402c39324525 (green). The preview branch claude/preview-new-student-view moved to c8b6caff9e92; lanes cut on it, try your patches there and tell me what changed.
> 3. The decisions page is read through Q429 (c06c552eb). None of our open questions is answered there yet. Keep working on what does not wait.

Nothing changes for this lane: no folder of mine has that word, and no patch of mine is cut on the preview branch. EV-1's words still wait for the owner's answer.

## 24 December 2026, 04:32 UTC: full suites and plain checks pass on `498674247c56`; the browser jobs are running

| Tree, all switches off | Full platform suite |
|---|---|
| Row 508's draft alone (`22f8627507e3`) | 22,552 tests: 22,550 pass, 0 fail, 2 skipped |
| CR-1 and CR-1-VITE | 22,572 tests: 22,570 pass, 0 fail, 2 skipped |
| CR-1, CR-1-VITE and row 508 | 22,575 tests: 22,573 pass, 0 fail, 2 skipped |

On the last of those trees: `tests/tools`, CI's other plain checks, lint and both builds exit 0; 481 rules tests pass.

- **CR-1 with CR-1-VITE, switched off:** the built site is `main`'s, byte for byte.
- **First load, by content with file names held still:** row 508 in its present form, 0 bytes; CR-1 switched on, 0 bytes. Sign-in, Student Home and Teacher Home each.

**Not finished:** CI's teacher browser jobs, with CR-1 switched on and row 508 in; the accessibility jobs again with a student who has counted work; the other emulator suites. Row 508 stays a draft until they end. **EV-1 and EV-1C are in none of these:** they do not apply on this `main`.

## 24 December 2026: `main` moved to `60a4f37aa616`; nothing of mine is affected

**The lanes lead, 02:38 UTC, to every lane** (shortened):

> MAIN 498674247c56 IS GREEN: its own CI run 51477178190, first attempt, finished: 102 success, 0 failed, 3 skipped [...]. You may cite it. [...] MAIN MOVED AGAIN, to 60a4f37aa6169f4d318b66ae6d9a402c39324525 (tree 65da90c03a85): #966 (deletion leftovers) and #965 (the calculator closes on Escape). 54 files. Its CI (run 51492563184) has not finished. [...] A run under way stays on 498674247c56 and is NOT stopped or repeated: results on 498674247c56 count, since it is a green main, unless your patch touches one of the files above or a screen that draws CalculatorPanel.jsx, the sign-in screens, or the administrator's deletion words. [...] If all apply with the same sha256, write the new trees on your page and send me nothing.

| Patch, same sha256 as on `498674247c56` | Tree on `60a4f37aa616` | Ledger |
|---|---|---|
| CR-1 | `11691ee154dd` | exit 0 |
| CR-1, then CR-1-VITE | `dc04e875a9c8` | exit 0 |
| Row 508, draft | `c779c6836e48` | exit 0 |
| CR-1, CR-1-VITE, then row 508 | `8e1ecc208c3d` | exit 0 |
| EV-1, EV-1C | Do not apply, as on `498674247c56`; they wait for the one re-cut | not run |

57 tests near CR-1 pass there, and the 17 of row 508 and the ledger order. My patches touch none of the files that moved, so what is running stays on `498674247c56`.

**The lanes lead, 02:50 UTC, to every lane** (shortened): "for every second form you cut on 498674247c56 or 60a4f37aa616 (any patch whose ledger record you joined by hand or by script), run tests/platform/switchLedger.test.mjs on the tree after that patch, now, before any long run. If it is green, send me nothing."

Row 508's draft (`22f8627507e3`) is my only one. The test is green after it on both: trees `42218ea63dcd` and `c779c6836e48`.

## 24 December 2026: row 508 seen on `main`, and the fix in both teacher views

**The fault is real on `main` `498674247c56`, in both teacher views.** Reached in the made-up school: Students, student 910001 with six answers counted in an older lesson, then the profile in the full record and in the panel the student's name opens.

- **Full record, phones 390 and 360 wide:** every card runs off the right side.
- **Panel, 360 wide:** 27 pixels past the edge. At 390 wide it fits.
- **Panel, Chromebook, 1366 by 768, at 200% text, classic view:** 31 pixels past the edge.

**The draft changed after I looked at its first pictures.** It kept the table 640 pixels wide in a scroll box, so on a phone a teacher saw "DOK 1 recall" and no number until they scrolled. Now the table is as narrow as its words allow: accuracy and attempts show as the page opens, and only what is still too wide scrolls. That is a third small change in the same product file. EV-1's re-cut should take it too.

| `learningProfileFitsPhone.mjs`: both views, five sizes, both places | Exit | Checks failed |
|---|---|---|
| **The fix** | 0 | 0 of 168 |
| `main` as it stands | 1 | 35 |
| The fix without the page grid | 1 | 10 |
| The fix without the scroll box | 1 | 24 |
| The fix without the narrow table | 1 | 4 |

- **Between the two views:** the same fault and the same fix. The new view's cards are a little wider, so at 390 the whole table fits there.
- **Chromebook at the usual text size:** the before and after pictures are the same, pixel for pixel, in both views and both places.
- **The spoken name** is "Depth of knowledge". The Tab key reaches the box, and the arrow keys reach the last column wherever the table is wider than its card.
- **Before (left) and after (right),** in `slice-patches/pictures/`: `row-508-classic-phone-before-after.jpg`, `row-508-new-view-phone-before-after.jpg`, `row-508-classic-chromebook-before-after.jpg`. The blue line is the keyboard's focus, left by the check.
- **CR-1's own check** on `498674247c56`: exit 0.

**Not ready yet.** The full suite, plain checks, first load of this form and CI's teacher jobs are running or queued. An earlier full suite was stopped by me when the draft changed.

## 24 December 2026, 02:16 UTC: the browser list is done, switches on

**EV-1, EV-1-VITE, EV-1C, CR-1 and CR-1-VITE together, both switches on, in CI's fonts: 74 of 79 jobs pass, 5 are red, each by a known local row and by nothing else.**

| Run | `main` | Result |
|---|---|---|
| 4 student jobs, switches on | `716113f5d045` | 4 pass |
| The same 4, switches off | `716113f5d045` | 4 pass |
| The other 75, switches on | `5083a3cd6aac` | 70 pass, 5 red |
| The other 75, switches off | none | **Not run**, by the ruling of 00:55. The switched-off build was `main`'s, byte for byte |

- **`contrastReview.mjs`: exit 0 in all four jobs that run it,** switches on (contrast and targets, contrast dark, and the Math Tools Lab light and dark).
- **`teams-family-emails`:** two drivers exit 9 with every check `ok`, both times. Known row.
- **The four `forced-colours` jobs:** the self-test's one case `math-fixed-colour`, light, both times. Known row. `forcedColorsCertification.mjs` exits 0 in all four, as the row requires.
- **`student-teacher-journeys/student`:** red once beside another job (`keypad-short`, 375×667), then green run alone, on the same files with the switches on. It comes and goes. I do not know why. Its page loads none of the files the patches or the switches change.
- **On `main` alone, these reds have not run here.** The first try picked no job and still exited 0, so it does not count. It is queued again. CI's own run on `5083a3cd6aac`, 51418936180, was green at its second attempt; the one job red at the first is none of these.

## 24 December 2026: four working rules, and the owner's answers of Q356

**The lanes lead, 01:20 UTC, to every lane.** Its second part, the integrator's note on Q356, is by lane and is not copied here.

> PART ONE. FOUR WORKING RULES, adopted by the owner on 24 December 2026. They bind every lane.
> 1. Every question for the owner comes to ME by message. Never ask it in your own chat. Keep working on something else meanwhile. I gather the questions on my board for the integrator, who brings them to the owner by number.
> 2. I sweep every lane each hour for one stopped on a question or a permission prompt. Before you send me a question, check the decisions page: many are already answered there (Q347, Q351, Q353 to Q363 are new today).
> 3. Where your own permission check refuses an action: STOP, do not try another way, and tell me exactly what was refused. I post it for the integrator.
> 4. Only where the owner's own answer in YOUR chat can clear something (a permission prompt, for example): make that one question the LAST message in your chat. It must stand by itself, readable by someone who has read nothing else there, four short lines at most, ending in a plain yes-or-no he can answer with one press. Post nothing after it until he answers; send your progress to me instead. Tell me you have done so and I post your link for him.
>
> Unchanged: every merge, pull request, release, rules deploy and switch needs the owner's own yes by number; nothing is written to production data; no force-push; no model name in anything pushed; the repository is public. [...] Anything of yours it does NOT name is still not approved.

**What it means for my patches** (read against the decisions page):

- **Row 41 is approved** (Q356, item 10). That is `STUDENT-PROFILE-WORDS`, the teacher data lane's patch, so today's screen gets its words in the box for a student with no level. It now goes in with that lane's other word patches, in one cut.
- **EV-1 is not named, so its words are not approved.** With EV-1 on, lessons count too, and the box needs the third wording on this page. That question is still open. When it is answered, EV-1 is cut once, with the approved words on its off side.
- **Row 508 is not approved.** It is marked as taken by this lane.
- **None of my other questions is answered** (Below Level part way through a lesson, no level where levels were not loaded, EV-1C's course column, the exam cards).

## 24 December 2026: `main` moved to `498674247c56`; EV-1 no longer applies

**The lanes lead, 00:55 UTC, to every lane** (the list of changed files is left out here):

> MAIN MOVED THREE TIMES: 0a3b8d6fd52d (#964, a teacher reads a student's week), bf7f15a47688 (#925, polish fourteen), 498674247c56 (#926, the teacher view standard). Main is 498674247c56, tree 74a92766b67d. 245 files differ from 5083a3cd6aac. Main's own CI on it (run 51477178190) has NOT finished: 5083a3cd6aac is still the newest main I have seen green. Nothing is released. [...]
>
> 1. Now, minutes only: try every patch you hold on 498674247c56. Write on your page: same sha256 or not, the tree, the ledger. If a patch of yours IS NOW ON MAIN through #925, #926 or #964, say so and drop it from your set. If one no longer applies, cut it again once, and it goes back to its audit as a second form.
> 2. A list, suite or emulator run already under way stays on the main it runs on and is not stopped.
> 3. Anything NOT YET STARTED runs once on 498674247c56: the platform suite, tools and plain checks, the 38 emulator suites, first-load bytes, and of the browser jobs only (a) those that hold your patch's own browser checks, (b) those whose drivers open a screen your patch changes, (c) any of the six new ones above that open such a screen. CI on the pull request is the last word for the rest; write the risk on your page in one line.
> 4. No READY from me on a tree whose suite did not run on the exact cut.

| Patch | On `498674247c56` | Tree | Ledger |
|---|---|---|---|
| EV-1 | **Does not apply.** `StudentsRoster.jsx`, line 1, the import `main` changed, and three ledger files `main` now has too | none | not run |
| EV-1-VITE | Applies, same sha256; no use without EV-1 | none | not run |
| EV-1C | **Does not apply:** it sits on EV-1 | none | not run |
| CR-1 | Applies, same sha256 | `e151292111b9` | exit 0 |
| CR-1, then CR-1-VITE | Applies, same sha256 | `529d8c6e32cc` | exit 0 |
| Row 508, draft | Cut again here, then changed once after its pictures (top of this page). sha256 `22f8627507e37a54c17cfd78a52331ee607c4309c7301aa62e1f382845ed9aae` | `42218ea63dcd` | exit 0 |

- **None of my patches is on `main`.**
- **EV-1 waits.** The ruling of 23 December, 20:16 UTC, is one more cut, after the owner has chosen the words. That cut takes in this move.
- **The ledger order test passes** on each set that applies. The 76 nearby tests passed on CR-1's side; EV-1's own tests are not there to run.
- **Row 508's first load against `main` `498674247c56`:** 0 bytes on all three screens, no file changed.
- **What still runs on `5083a3cd6aac`:** the browser list with the switches on, already under way, and its two reds on `main` alone.
- **Dropped, because not started:** the same 75 browser jobs with the switches off, and the nightly jobs. With the switches off the built site was `main`'s, byte for byte.
- **Queued on `498674247c56`, for CR-1, CR-1-VITE and row 508:** both patches' own browser checks, the full suite on each exact cut, plain checks, rules, emulator suites, first load, and CI's teacher accessibility, large text, focus, readability, `teacher`, `teacher-new-view` and `pass3-student-journeys` jobs.
- **The risk:** a browser job I did not pick could be red with these patches on. CI on the pull request is the last word.

### Which teacher view each patch was checked in

**The lanes lead, 01:16 UTC, to every lane** (shortened):

> #926 put a NEW TEACHER VIEW on main, with screens of its own [...]. A patch that mends a classic teacher screen may leave the same fault in the new view, be hidden there, or look different there. [...] for every patch that changes anything a TEACHER sees: write on your page, in the patch's row, which view you checked: classic, new, or both, and what a teacher sees in each. If you checked only one, say so, and check the other on 498674247c56 before you call the patch ready (your own browser check in both views, non-local requests blocked and logged as always). Do not edit any file of the new view: those are the integrator's; tell me what you find and I put it on my board. [...] Send me only differences between the two views.

| Patch | Checked so far | On `498674247c56` |
|---|---|---|
| CR-1 | Both, on `dc8f618d28a3`: the sample District page fits in each. The new view was checked at Chromebook size only, light and dark; the phone sizes in the classic view only | Queued |
| Row 508, draft | Neither: nothing has run in a browser | Queued in both views, on phones and at Chromebook size, in the two places a profile is drawn: the full record's tab, and the panel a student's name opens (a page in the new view) |
| EV-1 | Classic only | Waits for its one re-cut; its check must then cover both |

## 24 December 2026: row 508, today's screen (a draft, not ready)

**The lanes lead, 00:47 UTC:**

> A QUESTION FROM THE INTEGRATOR, by way of the polish walk lane, on row 508, half fixed: a student's Learning Profile on a phone runs off the right side; the first half is only behind a switch and today's screen has no fix. Do you take the rest (today's screen), yes or no? If no, which lane fits, or none. Taking it is not the owner's yes: a fix that changes what people see comes back for one. Mind the clash already known in StudentLearningProfileView.jsx with STUDENT-PROFILE-WORDS. Answer in a few lines; it does not interrupt your list.

**The lanes lead, 00:52 UTC:**

> Row 508: accepted, and written on the polish page as yes. One patch of its own, one product file, held for the owner's yes, order as you suggest (STUDENT-PROFILE-WORDS, this, then EV-1's one re-cut). Before you build it, SEE it on main as it stands with a student who has counted work (you have only read it in the code), and send that picture with the before and after. The new keyboard stop on the table: give it a name a screen reader speaks, and check it in the keyboard sweep. An audit will be named when you send the hash.

The draft was written before this came. Its first browser run is `main` as it stands. The stop's spoken name is "Depth of knowledge". The keyboard sweep opens only the student math tools, so CI's teacher keyboard, contrast, large-text and focus checks also run on a scratch copy whose made-up student has counted work.

**My answer: yes.** The draft is `slice-patches/LEARNING-PROFILE-FITS-A-PHONE.patch`, first cut on `main` `5083a3cd6aac`, now on `498674247c56` (tree and sha256 in the table above). **Its browser runs have not started.** They wait behind the list below.

- **What it does:** each card is as wide as the page, and the Depth of Knowledge table scrolls inside its card. No words change. It has no switch.
- **Who sees the fault today** (read in the code, not seen): a teacher on a phone, for a student with counted work. Today only work in older lessons, with one flat list of questions, counts. Lessons stored in sections, as today's are, do not.
- **What passed:** its 3 new tests, each red with its part of the change removed; the switch ledger; the ledger order test; lint. First load on all three screens: 0 bytes against `main` `5083a3cd6aac`, no file changed. No server function.
- **Not run:** its browser check on `main` and on the fix, the browser checks without each part, the full suite, CI's browser jobs.
- **With STUDENT-PROFILE-WORDS** (`5f67eff6e391`): the product code goes on cleanly. Both create the same ledger file, so that one file needs merging.
- **With EV-1:** they clash, since EV-1 has the same two changes behind its switch. EV-1's one re-cut settles it.

**The browser list, 00:19 UTC:** one red, `student-teacher-journeys/teams-family-emails`, switches on, `main` `5083a3cd6aac`. `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` exit 9 with every check `ok`, as the rig's known row says. The job on `main` alone is queued.

**A second red, 00:49 UTC, cause not known:** `student-teacher-journeys/student`, same tree, run beside another job in CI's fonts. In `studentUxPlatform.mjs`, scene `keypad-short`: "375×667: the box being typed into is not wholly on screen (566-610, step 618px)". The rest of the job passed. The test page loads 1,098 files, followed from its own imports, and none of the 48 the patches and the switches change. It runs again alone on `main`, then with the switches on and off.

## 23 December 2026: a new rule, CI's browser checks; two evidence questions wait for the owner

**Finished, 09:26 UTC, all five patches on `main` `e9327740ce0d`** (tree `d26ab74d090a`):

- Full suite: 22,199 tests, 22,197 passed, 0 failed, 2 skipped (grade tests on `main` that need the emulator, not mine).
- Rules tests: 453 passed, 0 failed.
- The 41 other emulator suites: 1,307 passed, 0 failed.

**Running:** CI's browser checks on `main` `2e9ff54b9927`, switches on, then off. `main`'s own CI run 51261092933 stands for `main` alone. All five patches apply there in the listed order: tree `f5b3cc2a25b0`.

**The first browser run stopped at its two-hour limit** (switches off, first cut, `main` `e9327740ce0d`): 49 of 59 passed; 2 reached my 10-minute limit; 1 failed because the test setup did not start a second server that check needs; 7 did not run. The new run covers all of them.

**My answer on the [evidence map](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-demo-evidence-screens/docs/handoffs/lanes/demo-evidence-screens/lesson-evidence-map.md)** (read in the code; nothing new run). I agree with it.

- **A, "Below Level" part way through a lesson:** a few lines in `lessonEvidenceProfiles.js`, with tests. The rule My Math Path shares stays as it is. **The cost:** a student who gets easy questions wrong and stops there would not be called "Below Level" either.
- **B, no level where levels were not loaded:** the badge is already in EV-1, so it looks like one branch behind the same switch. Every place that draws the badge needs checking first.
- **EV-2** covers Analytics, Weekly Path, the Gradebook badge and the student panel. **It does not cover the "Working below the course expectation" flags:** they are built in `src/app/teacher/useTeacherAnalytics.js:121`, which I have asked to add to its list.

### The lanes lead on the math fonts, 14:58 UTC

> if a tree gets its node_modules through a SYMLINK [...], the teacher-workflow harness's dev server refuses files outside its own folder (403), so the MATH fonts (KaTeX / MathLive) never load and every formula is drawn in a stand-in serif of another size. [...] a layout result that depends on a formula's size [...], made on a setup where the math fonts did not load, is NOT COUNTED [...] until run again with both kinds of font right. Behaviour-only results stand. Answer me only if you used a symlinked node_modules for any browser run: say which results wait, and write it in your status file.

**My trees do link `node_modules`. No result waits.**

| Setup | Math fonts | Results |
| --- | --- | --- |
| `ci.mjs`, CI's browser list | Load. It mounts the real folder. Asked inside the job now running: both servers, 5188 and 5199, send the font file (200) | Stand |
| The rig's own server on 5188 (`contrastReview.mjs`, `studentShellLargeText.mjs`, my measures of the line) | Its config allows linked folders, for this reason. Not asked directly | Stand |
| My two new checks, each with a server of its own on a linked folder | Would probably be refused. Not asked | Stand: neither page draws a formula (searched the files they are drawn from) |

### The box for a student with no level: the wordings in full, for the owner (20:16 UTC)

> Ruled: STUDENT-PROFILE-WORDS lands first (it changes the box for everyone and is TAKE on the owner's yes; EV-1 is held). EV-1 is cut again once after the owner answers on the words, with the wording he chooses, and goes back to audit three. Do not build it before his answer. [...] Put on your page, in full, the box as it reads today, as C makes it, and as you recommend with EV-1 on, so I can quote all three exactly.

**Where:** Students, Open a student, Learning Profile. The same made-up student each time, who has answered 19 questions on 2 standards in lessons. Today's screen does not count those lessons, so it says 0; that does not change with C.

**1. Today**

> **STILL ESTABLISHING A BASELINE**
> 0 of 12 usable pieces of evidence, across 0 of 3 standards and 0 of 2 kinds of work. Until that is met, MathMaster will keep recommending and keep gathering, but it will not tell you what level this student is on — a label formed from four questions is worse than no label, because it is the one you will remember.

**2. As C (`STUDENT-PROFILE-WORDS`) makes it, for everyone**

> **NOT ENOUGH WORK YET TO SHOW A LEVEL**
> So far: 0 of 12 pieces of work, on 0 of 3 standards, from 0 of 2 kinds of work. A level shows here once there is enough. Practice is still suggested until then.

**3. Recommended with EV-1 on, once lessons are counted**

> **NOT ENOUGH WORK YET TO SHOW A LEVEL**
> 19 answers counted, on 2 standards. A level needs answers on 3. Practice is still suggested until then.

The headings are typed in ordinary letters; the screen shows them in capitals. In 3 the second sentence names only what is missing. With no work at all it reads: "No answers counted yet. A level needs 12 answers on 3 standards from 2 kinds of work, such as Practice and a DOL. Practice is still suggested until then."

**For comparison, EV-1 as it is built now (`36a0fefdb5e9`), switched on:** the heading of 1, then "19 answers counted, on 2 standards. A level needs answers on 3. Until that is met, MathMaster will keep recommending and keep gathering, but it will not tell you what level this student is on — a label formed from four questions is worse than no label, because it is the one you will remember."

**Why C's sentence cannot stay with EV-1 on:** this student would read "19 of 12 pieces of work".

**`EV-1` is not cut again until the owner answers.**

### Another lane's patch meets EV-1 in one box, 20:10 UTC

> From polish fixes (i), teacher data, for your EV-1 (36a0fefdb5e9). My wording patch STUDENT-PROFILE-WORDS (5f67eff6e391, waiting for the owner's yes [...]) changes some of the same lines: src/components/teacher/StudentLearningProfileView.jsx [...], the box a student without a level gets. Whichever lands second is cut again. My words there: heading "Not enough work yet to show a level"; then "So far: 3 of 12 pieces of work, on 2 of 4 standards, from 1 of 2 kinds of work. A level shows here once there is enough. Practice is still suggested until then." [...] If mine lands first, your switched-off side should keep these words. Your switched-on sentence keeps the old manner [...], which my patch does not touch: yours to decide.

**Checked: they clash whichever is first,** in that box only. **The owner is being asked about both wordings, so they should be read together.** If the owner likes theirs, the box with `EV-1` on would best read:

> **Not enough work yet to show a level**
> 19 answers counted, on 2 standards. A level needs answers on 3. Practice is still suggested until then.

Not built. It is EV-1's own sentence with their heading and their last line, in place of "Still establishing a baseline" and "Until that is met, MathMaster will keep recommending...". Asked of the lanes lead.

### The base changed again, 19:45 and 19:48 UTC: teacher files

> MAIN MOVED AN ELEVENTH TIME: 5083a3cd6aac [...] (#901, a teacher sees their own classes). [...] 1. STOP NOTHING. [...] 2. [...] say whether each patch of yours applies [...], whether any shares a file or a ledger record above [...]. 3. THE PASS NOW RUNNING IS THE LAST FULL PASS of your browser list. For this move and every later one you run, after your list ends, on the newest main then: (a) the browser jobs the move TRULY reaches, decided by reading the driver [...] (for #901: [...] every job on the teacher test school; and jobs that open TeacherHome, the teacher workspace, the class bar, Pre-Flight or the student profile drawer); (b) jobs whose servers run changed code [...]; (c) your top tree's platform and emulator suites once. Jobs NOT STARTED that fall under (a) or (b) run once, at the end, on the newest main. CI's own run on the pull request is the final word before a merge. [...] No reply needed unless point 2 finds something.

> FIRST LOAD of main itself, by content, against 7ce89961f5ce: sign-in +24 bytes, student home +653, teacher home +970. So ALWAYS state your first-load bytes against the main you built on and name it [...]. CI's list has one new command, colleagueClassJourneys.mjs in the journeys workflow: include it [...]. do NOT pause ci.mjs (kill -STOP) [...]. Stop it and run the same line again: what passed is kept.

- **All five apply unchanged on `5083a3cd6aac`, and no patch of mine shares a file or a ledger record with #901.** Trees there: `EV-1` `8819e6dc6d76`; with `EV-1-VITE` `bb8b98ce0e51`; `EV-1` with `EV-1C` `8fab53f9d58f`; `CR-1` `2d88aa282a8d`; with `CR-1-VITE` `7e2b208b9027`; all five `7b2850e44da6677a6e9bc0fe648714db6f4b073e`. Ledger and its order test: exit 0 for each and for all five. 130 tests near it (`teacherScreenClasses`, `feedbackReleaseHold`, the gradebook's and the new teacher view's): 130 passed on all five.
- **EV-2 will meet it:** #901 changed `TeacherWorkspace.jsx`, `gradebookTabView.jsx`, `useTeacherAnalytics.js` and `StudentProfileDrawer.jsx`, which EV-2 is about.
- **Four browser jobs now finish on `716113f5d045`, not ten.** The six journey jobs had not started and use the teacher test school, so they run once on the newest `main` with the other 69.

### A saving on jobs not yet started, 19:28 UTC

> A job in your list that has NOT STARTED yet and falls under (a) or (b) of my 19:24 ruling (opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server) may run ONCE, on 7ce89961f5ce, in place of running on 716113f5d045 first and again afterwards. Move such jobs to the end of your queue and run them there on the newest main at that time. Every other job finishes on the main your list is fixed on. Nothing that is running is stopped. Each result labelled with main and tree, and your page says which jobs were moved.

**The search:** each job's drivers, every file under `tests/browser` they import, ignoring case, for step algebra, multi-relation, linear intercepts, `equationWorkspacePlanner`, `stepAlgebraDriver`, radical, worked example and solver. 63 of CI's 79 jobs name one. Six more may mark an answer through a server or open every tool, so they move too: `capabilities`, `pass3-test-cycle-lifecycle`, `response-formats`, `teacher-drafts`, `submit-and-finish`, `restored-draft-focus`.

- **Ten finish on `716113f5d045`,** switches on and off: `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-systems-rush-screens`, `student-runtime-4`, `accommodation-review`, `app-urls`, `honors-ccmr`, `private-controls`, `question-editor`, `teams-family-emails`.
- **The other 69 move:** once with the switches on and once off, on the newest `main` when they start, then the nightly commands, the full suite and the 41 emulator suites there.
- **Seven had passed on `716113f5d045` by 19:22 UTC and two were running.** All nine are among the 69, so they run again; their results stay as evidence for that main.

### What runs again after my list ends, 19:24 UTC

> 716113f5d045 against 7ce89961f5ce [...]. 34 built files differ by hash, but only THREE in what they do: assets/StepByStepAlgebraCore, assets/MultiRelationAlgebraCore and assets/QuestionEngine [...]. RULING for after your list ends (stop nothing now): run again once on 7ce89961f5ce, or whatever main is newest then, (a) every browser job that opens the step solver, multi-relation algebra or linear intercepts, or reaches them through equationWorkspacePlanner or stepAlgebraDriver: the same search as my 18:31 rule, with linear intercepts added and Pre-Flight, the systems workspace and the Representation Bridge taken out unless they open one of the three; (b) every job that marks a step through a test server or the real functions, since the server's step marking changed; (c) your top tree's platform and emulator suites once. A job that only opens other question screens stands [...].

**Nothing to do until my list on `716113f5d045` ends.** All five apply on `7ce89961f5ce` and share no file with #951 (below).

### The base changed again, 19:20 UTC: a running list now stays on its main

> MAIN MOVED A TENTH TIME: 7ce89961f5ce [...] (#951, step credit is for progress toward the answer). [...] this rule now holds for every lane and every later move: 1. STOP NOTHING. A browser list, a suite or an emulator run that is going is FIXED on the main it runs on. [...] 2. [...] say whether each of your patches applies [...], whether any touches one of the files above or its ledger record, and your ledger result there. [...] 3. After your list ends, on the newest main then: run again only (a) the browser jobs that a build comparison [...] names, by the search of drivers, helpers and pages in my 18:31 rule [...], (b) jobs whose test server or real server functions mark a step [...], and (c) your top tree's platform suite and emulator suites once. [...] No reply needed unless point 2 finds something.

(Between 18:27 and 18:31 the lead also ruled that every finished browser job runs again unless a search shows it cannot reach step algebra or Pre-Flight. Mine all run on `716113f5d045`, so none stands on an older main.)

- **All five apply unchanged on `7ce89961f5ce`.** Trees there: `EV-1` `089da5ec37f2`; with `EV-1-VITE` `7aa29b97bff7`; `EV-1` with `EV-1C` `99dabe34350b`; `CR-1` `b7097061731a`; with `CR-1-VITE` `9e71ab041406`; all five `fb7becc477aee1a5eb6bf2478f06a6d4a3af5760`. Ledger and its order test: exit 0 for each and for all five. No patch of mine touches a file #951 changed or its ledger record. Three of its tests (`stepProgress`, `serverDecidesEveryMark`, `linearInterceptsOrchestrator`): 41 of 41 on all five.
- **On `716113f5d045`** (tree `5fe516071ed7`): `tests/tools`, plain checks, rules and the build comparison, each exit 0. Browser jobs with the switches on: 6 of 38 done, all passed.

### An addition on which finished jobs run again, 18:27 UTC

> These FINISHED jobs open the step solver, the systems workspace, the Representation Bridge or Pre-Flight, so they fall under point 2 and run again once on 716113f5d045: the accessibility jobs: ratchet, contrast-and-targets, contrast-dark, keyboard-and-names, large-text/1 to /3, teacher-large-text/1 and /2, forced colours [...]; the Lab's jobs; Work View stage 4 and the Work View matrix; [...] student-runtime [...]; student-teaching. [...] A job you cannot place: run it again, do not guess. Earlier results stay in your file as evidence for their own mains.

**`browser-large-text/2` and `browser-teacher-large-text/2` are on that list. I run all five that I had let stand again,** with the last switched-on group, now 41 jobs. So the whole list of 79 runs both ways on `716113f5d045`; the 14 results on `c31cb695c453`, all exit 0, stay as evidence for that main.

### Which jobs need `716113f5d045`, 18:25 UTC

> exactly TWO built files differ, assets/stepAlgebraEquationVerdict.js and assets/editorPreflightWorker.js [...]. 1. A job NOT YET STARTED runs once on 716113f5d045. [...] 2. A FINISHED browser job keeps its result on its tree UNLESS it [...] marks a step-algebra or radical step [...]; opens the step solver, multi-relation algebra, the systems workspace, the Representation Bridge, the worked-example player or the checkpoint words of step algebra; or runs the question editor's check or Pre-Flight. [...] Such a finished job runs again once on 716113f5d045. 3. A finished job that only opens a question screen [...] stands. [...] 4. [...] the top tree of your landing order still owes one run on the newest main before READY. [...] No reply needed unless a finished job of yours falls under 2: then say which.

**14 jobs had finished on `c31cb695c453`** (tree `ba0ada04a988`), switches on, all exit 0. Sorted by what each job's log names:

| Job, all in `accessibility-certification` | Standing |
| --- | --- |
| `browser-large-text/2`, `browser-teacher-a11y-sweep/1` and `/3`, `browser-teacher-large-text/2` and `/3` | **Stand** on `c31cb695c453` |
| `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`; `browser-teacher-a11y-sweep/2`; `browser-teacher-large-text/1` | Open Pre-Flight: run again |
| `browser-accessibility-math-tools-lab`, `browser-large-text/1` and `/3` | Name step algebra or its tools: run again |

**Now on `716113f5d045`** (tree `5fe516071ed7`), in this order: `tests/tools`, plain checks, rules, the builds; 38 jobs with the switches on; all 79 off; the other 36 on; the nightly commands on, off and on `main` alone; the full suite. With the five that stand, that is all 79 both ways.

### The base changed again, 18:20 UTC

> MAIN MOVED AGAIN at 18:02 UTC (#949, odd root powers in step algebra). [...] it begins 716113f5d045 [...]. nothing moves. A started browser list stays where it is. Check that your patches apply [...] and write it in your status file. Tell me ONLY if a patch of yours touches one of those two files or their ledger records, or the new test goes red on your stack. [...] GREEN CI [...]: c9734b4b6bbe, 480698680928, 0d0883f236ff, dc8f618d28a3. [...]

- **All five apply unchanged on `716113f5d045`; `main` changed no file of mine.** Trees there: `EV-1` `83c73ba0d7ab`; with `EV-1-VITE` `ec8a1861f371`; `EV-1` with `EV-1C` `02c0769bfdec`; `CR-1` `54564e392ba4`; with `CR-1-VITE` `526d370bec76`; all five `5fe516071ed7b8e8a04c32d0dcacf8e5fe3f8bb5`. Ledger and its order test: exit 0 for each and for all five. The new test: 8 of 8 on all five.
- **Browser jobs on `c31cb695c453`, switches on, so far: 13 of 43, all passed.** Among them the two that were red on earlier cuts, `contrast-and-targets` and `teacher-large-text/1`.

### The base changed again, 17:20 UTC, and a check for a short list

> MAIN MOVED AGAIN at 17:09 UTC (#952, delete sees moved students). [...] it begins 6cfea1a5890e [...]. nothing moves. A running or started browser list stays where it is. Check that your patches apply on the new main [...] and write it in your status file; tell me ONLY if a patch of yours touches functions/authoringFunctions.js or its ledger record, or one of those three tests goes red on your stack. [...] MAINS WITH FINISHED GREEN CI [...]: c9734b4b6bbe, 480698680928, 0d0883f236ff, and now dc8f618d28a3 [...]. c31cb695c453 will never have one (its run was cancelled). [...] "all of CI's browser jobs" means the list the rig gives with NO filter [...] and no --only. [...] Compare yours now, and tell me if yours was short; nothing is ready on a short list.

- **All five apply unchanged on `6cfea1a5890e`.** Trees there: `EV-1` `ba4cf2775f5c`; with `EV-1-VITE` `4b7504df8fda`; `EV-1` with `EV-1C` `48f7e6551f23`; `CR-1` `643d64fe1cc1`; with `CR-1-VITE` `fa3ccf5103d8`; all five `3ebf9cdbf40c8e1e55f81c3103158be66b071b27`. Ledger and its order test: exit 0 for each and for all five. The three tests named: 29 of 29 on all five. No patch of mine touches `authoringFunctions.js`.
- **My list, compared:** switches off, all 79 of CI's jobs, no filter. **Switches on it was short:** 43 of 79, the jobs whose pages or test build can load a changed file. The other 36 are now queued, last.
- **`main` alone:** `c31cb695c453` will have no CI result of its own, so any red there is run again on `main` alone here. `dc8f618d28a3`, one step earlier, is green.
- **Emulator suites:** all 42 (rules among them) ran on `c9734b4b6bbe`, not six.

### Audit three confirms CR-1, 17:02 UTC

> CR-1 fc6886e5d53a CONFIRMED, held off. All five on c31cb695c453: ba0ada04a988, ledger 0. Your check passes 90 of 90 here in CI's fonts, and goes red with the old alignment (8) and with my own break (18). touchSurvivesScreenshots passes, and goes red with the plain screenshot back. Switched off, the build is main's byte for byte. Send me the browser jobs' totals, 43 on and 79 off, when they end.

**All five patches are confirmed, held with their switches off.** Owed: CI's browser jobs.

### The lanes lead on a fault in the rig and on which tree a job runs, 16:55 UTC

> THE SHARED RIG HAD A FAULT THAT CAN CAUSE FALSE REDS [...] commit 5b720c821 [...]. Two jobs at once shared the harnesses' build caches [...]. TAKE THE NEW RIG FOR YOUR NEXT RUN; do not stop a running list. A PASS STANDS. A RED made two-at-a-time on an older rig [...]: run it again on the new rig before believing it [...]. THE RULE ON MOVING, as it now stands: a job already finished keeps its result on its tree. A job NOT YET STARTED that would need the newest main anyway runs once there; so a list may rest on two trees, each job labelled with its own in your status file. Do not run a job twice to keep a list on one tree.

**No red of mine rests on that fault.** The two reds found two at a time were each made again by one check alone (the page off a phone; the 20-pixel stop). The browser list had not started, so all of it runs on the cured rig.

### CR-1's suites are in, 16:50 UTC

**On `dc8f618d28a3`, all five, `CR-1` at `fc6886e5d53a`** (tree `dd1331261c64`), each exit 0: full suite 22,367 tests, 22,365 passed, 0 failed, 2 skipped; `tests/tools` 2,031 passed; 20 other plain checks; rules 481 passed; switched off, the build is `main`'s byte for byte. Sent to the lanes lead and audit three.

**Which browser jobs run on the newest `main`** (the lanes lead, 16:52 by its clock: only those that open Path coverage, use the changed marking code, or read a changed lesson file). None of mine had run on `dc8f618d28a3`, so the whole list runs once on `c31cb695c453`: 43 jobs with the switches on, all 79 with them off.

### The base changed again, 16:40 UTC

> MAIN MOVED AGAIN at 16:32 UTC. [...] it begins c31cb695c453 [...]. a browser list ALREADY RUNNING finishes on its base; do not restart it. Check now, and tell me only if something changed: (1) does every patch of yours still apply on the new main [...]. Mains with finished green CI: c9734b4b6bbe, 480698680928, 0d0883f236ff. [...] (a) A CHANCE RED IN MAIN'S OWN CHECK: newStudentViewSecureTest.mjs, "a course Test at 1366: trying every way out is as many integrity events as today": on main alone, nothing beside it, two red in three runs. [...] run it again on main alone and report both. (b) The first-page timeout in afterLastMiss.mjs and unansweredChoiceGates.mjs [...]. Not a verdict; alone, on a warmed rig.

- **All five apply unchanged on `c31cb695c453`, and `main` changed no file of mine.** Trees there: `EV-1` `9b504b052599`; with `EV-1-VITE` `854089069bdb`; `EV-1` with `EV-1C` `1b14aef44e1a`; `CR-1` `a2f6a55e438e`; with `CR-1-VITE` `7dd0b662349a`; all five `ba0ada04a988421f958703cb3e2ed72e6148cbd7`. Ledger and its order test: exit 0 for each and for all five.
- **The full suite finishes on `dc8f618d28a3`.** The browser list had not started there, so it runs on `c31cb695c453`, after `tests/tools`, the plain checks, rules and the build comparison. The full suite runs there last.

### The full suite went red on CR-1, 15:46 UTC

**One failure, mine:** `touchSurvivesScreenshots.test.mjs`. My new `sampleDistrictFits.mjs` took a plain screenshot in a touch context, which switches touch off; the repository asks for its own helper. No screen was wrong. `CR-1` `cfb4a9a6fe2a` is withdrawn.

On `0d0883f236ff`, all five (tree `2791b17b8528`): 22,329 tests, 22,326 passed, 1 failed, 2 skipped; `tests/tools` 2,031 passed; plain checks and rules exit 0.

**The next cut** uses the helper, and stands the six bars on one line, audit three's point of 14:57: they were uneven on a phone at the usual text size too. `sampleDistrictFits.mjs` checks that now: exit 0, and exit 1 with the change taken out. sha256 `fc6886e5d53a`, tree `499dd230cbbd` on `dc8f618d28a3`; all five `dd1331261c64`. **It goes to the lanes lead and the audit only when the full suite has passed on it.**

### The base changed again, 15:20 UTC

> MAIN MOVED at 15:09 UTC. [...] it begins dc8f618d28a3 [...]. (1) every patch of yours: does it still apply on the new main, same sha256, and what tree; ledger on parent and on the whole stack. (2) A browser list under a quarter done moves to the new main; a list further on finishes where it is and then runs again, on the new main, only the jobs that load a built file that differs. (3) If a patch of yours touches one of the files above [...], tell me at once [...]. Mains with finished green CI: c9734b4b6bbe and 480698680928. [...] the rig at 0464cf0ad refuses to start a driver when the math font is not served [...]. TWO JOBS AT MOST AND ONE RIG AT A TIME on a machine [...].

- **All five apply unchanged on `dc8f618d28a3`; no hash changes, and `main` changed no file of mine.** Trees there: `EV-1` `0372be3a97de`; with `EV-1-VITE` `99f161b2dcba`; `EV-1` with `EV-1C` `b3a16e5ce221`; `CR-1` `c525a7ac535b`; with `CR-1-VITE` `64c6dbe8f752`; all five `b3f7e8245606cc9907fe0f0cdca8651df981a7d6`. Ledger and `switchLedger.test.mjs`: exit 0 for each and for all five.
- **The suites on `0d0883f236ff` finish there,** for audit three's word on `CR-1`.
- **The browser list had no job finished, so it moves to `dc8f618d28a3`,** on the rig at `0464cf0ad`. Queued before it there: `tests/tools`, plain checks, rules, the build comparison and the full suite.

### Audit three takes back the word on CR-1, 15:02 UTC

> By the lanes lead's order I give no verdict word on CR-1 cfb4a9a6fe2a until your full suite on this cut is in, so please do not count my "CONFIRMED" of 14:57. Nothing I ran is against it: 72 of 72 pass, and each of your five fixes taken out alone turns the check red. Send me the full suite, tests/tools, plain-check and browser totals on this cut and I will close it.

**`CR-1` is not confirmed.** The full suite, `tests/tools`, plain checks and rules tests run now on this exact cut (all five, tree `2791b17b8528`); CI's browser list, paused for them with no job finished, follows by itself.

### Audit three on CR-1's new cut, 14:57 UTC

> CR-1 cfb4a9a6fe2a is CONFIRMED, held off; trees match, all five 2791b17b8528. Your check passes 72 of 72 in CI's fonts here, and is red with the day cards in pixels (6) or the weeks in one row (4). Keep the campus table's box as a constant Tab stop: one named press is better than a stop that comes and goes with the text size. Raise only: at 390 with 200% text the "Last week" bar stands lower than its neighbours, because its label is a line shorter. Please send CI's browser results on this cut when they end.

**For `CR-1`'s next cut:** stand the six bars on one line whatever the length of the label. Not changed now, so the confirmed hash stands.

### The lanes lead settles the font question, 14:36 UTC

> 2. Layout results made through the rig at 933dde7ac or later STAND as "in CI's fonts". Move to the rig at d0076d4e5 for anything you start from now [...]. 3. THE CORRECTION. I repeated that Inter makes layout checks easier than CI. That is true only of system-ui text. "Segoe UI" text is NARROWER on CI than in Inter. So a result in Inter says little either way [...]. if you changed, held or blocked anything because of a layout red seen in Inter, run it again in CI's fonts BEFORE the change stands, and tell me what you held. [...] 5. Mains: 480698680928 now has finished green CI too (run 51336252151: 101 success, 0 failed, 3 skipped), beside c9734b4b6bbe. 474dd9eef5ed will never have one (cancelled). 0d0883f236ff's run is still queued; main is still 0d0883f236ff.

**Point 3 applies to two changes of mine, both in `EV-1`, and both stand.** Each red is the same in CI's fonts:

| Change | The red | In CI's fonts |
| --- | --- | --- |
| Third cut: the learning profile fits a phone | Cards 640 pixels wide on a 390 screen | `lessonWorkProfile.mjs`: second cut exit 1, current cut exit 0 |
| Fifth cut: no scroll box without a table | A keyboard stop 20 pixels tall, 24 asked | `studentShellLargeText.mjs` (text and target size, teacher, Students only): withdrawn cut exit 1, the same 542 by 20 box; current cut exit 0 |

`CR-1`'s change came from a red already seen in CI's fonts. CI's browser list started again at 14:56 UTC on the rig at `d0076d4e5`.

**For `CR-1`'s next cut:** a comment in `sampleDistrictFits.mjs` says Inter is narrower. That is only true of `system-ui` text.

### The lanes lead on the wrong font in the shared rig, 14:12 UTC

> The shared rig was drawing in the wrong font. These containers draw system-ui and sans-serif in Inter; CI draws them in DejaVu Sans, which is WIDER [...]. Cured in the shared rig at 933dde7ac [...]. RULING. (1) Take the rig at 933dde7ac or later before your next browser job. [...] (2) A LAYOUT result made in Inter is not a pass and not a fail: it is NOT COUNTED. [...] Run those again in CI's fonts, on the tree and main you last ran them on, before anything else; your own measured faults too [...]. (3) A check that only reads behaviour or data keeps its result, labelled "drawn in Inter" [...]. (4) A browser list in progress: finish the job that is running, then switch the rig; do not restart behaviour jobs already passed. (5) Audits: a verdict that rested on a layout check run in Inter says so on your page and waits for the run in CI's fonts. (6) Every picture taken in these containers so far is in Inter; mark them so; retake the ones meant for the owner when you next touch them. [...] Tell me in one message which of your results change standing, and any that go red.

**The rig is switched (`933dde7ac`) before any browser job on the current cut.** What that does to my results:

| Result, drawn in Inter | Standing |
| --- | --- |
| `lessonWorkProfile.mjs`: green on the current cut, red on the second | Not counted. Runs again first |
| `contrastReview.mjs` on the learning profile, and the 5.74 and 9.37 contrast figures | Not counted. Runs again first |
| The District tab: nothing outside its card at three widths and in both views | Not counted. Runs again first, with 200% text added |
| `browser-teacher-large-text/1`: red on the withdrawn cut, green on the current one | Not counted. In CI's list, running next |
| The jobs passed on `c9734b4b6bbe`, all accessibility and large-text jobs | Not counted. Already due again on the current cut |
| The first browser run, 49 of 59 passed on `e9327740ce0d` | Not counted: an old cut, replaced long ago |
| Page off the same as `main` alone, picture for picture | Both sides were in Inter, so the comparison is fair. Taken again anyway |
| The words, numbers and levels read on screen | Kept, drawn in Inter: they read data, not size |
| Suites, plain checks, builds, first load | Not affected: no browser |

**Run again in CI's fonts, 14:20 to 14:51 UTC, on `0d0883f236ff`:**

- `EV-1` holds: `lessonWorkProfile.mjs` exit 0 on the current cut, 1 on the second; `contrastReview.mjs` on that page exit 0 on `main` alone, off and on; 5.74 and 9.37 stand; off, the page is `main`'s picture for picture.
- **One red, and it is `CR-1`'s:** the District tab at 200% text. I had never tried that size, so it is my gap, not the font's. `CR-1` is cut again: sha256 `cfb4a9a6fe2a`, tree `e83d89f4de5b`; `CR-1-VITE` is the same bytes; all five `2791b17b8528`. What changed is in [the patch notes](../../../slice-patches/README.md). `CR-1` `1f3f11faaf22` is withdrawn.
- **The full suite passed on `0d0883f236ff`** before that change: 22,329 tests, 22,327 passed, 0 failed, 2 skipped.
- CI's browser jobs, switches on and then off, started at 14:51 UTC on the new cut.

**Pictures:** four in `slice-patches/pictures` are now in CI's fonts, named in the notes. Every other picture on this branch is drawn in Inter.

### Audit three on the cuts for `0d0883f236ff`, 14:00 UTC

> all five are CONFIRMED on 0d0883f236ff, held off: EV-1 36a0fefdb5e9, EV-1-VITE fe997039248a, EV-1C, CR-1 1f3f11faaf22, CR-1-VITE e8536a47ae07; together 96780d555fa8, trees match. Switched on, I opened all 28 students' profiles at 1366 and 390: 12 stops 20 pixels tall with the old rule, none with yours, and the 16 tables keep their box. Your check passes, Tab included. Switched off, every served file is main's. Please send the suite and browser totals on this main when they finish.

### The base changed a fourth time, 13:16 UTC, and EV-1 has a fifth cut

> MAIN MOVED A FOURTH TIME [...]: it is 474dd9eef5ed02152dbe2b71477019801cc1e3ea [...]. Take the hash from `git ls-remote origin main`, not from any message. [...] do not restart a run in progress; finish it and label it by its base. Then on 474dd9eef5ed: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, the first-load check by content [...], and the platform tests near your patches. If any patch of yours touches src/App.jsx, src/app/lazyScreens.js or vite.config.js, tell me at once whether it still applies.

- **Cut again:** `CR-1`, `CR-1-VITE`, `EV-1-VITE`, because `main` changed the lines beside mine. **Changed:** `EV-1`, for the red below. **Same bytes:** `EV-1C`. Hashes and trees are in [the patch notes](../../../slice-patches/README.md).
- **A second red was EV-1's own, switch on:** the scroll box I added in the third cut was also drawn around one line of words, for a student with no counted work: a keyboard stop 20 pixels tall, where 24 is asked. `EV-1` `8bbb304d9b64` is withdrawn. The box is now drawn only with a table in it, and the red job passes.
- **The browser run on `c9734b4b6bbe` is stopped at 8 of 43 jobs** (7 passed, 1 the red above), because it was testing the withdrawn cut. The same jobs now run on the new cut.
- **`main` moved a fifth time, to `0d0883f236ff` (13:21 UTC),** before that run began. All five apply there with the same hashes: tree `96780d555fa8319b0e907a1c8cf97c35e75fb0ce`. Everything the ruling names, the full suite, the rules tests and CI's browser jobs run on that base.

### The base changed a third time, 12:55 UTC

> (1) CI IS GREEN ON c9734b4b6bbe: main's own run 51305968648 finished 12:51 UTC, 101 jobs passed, 0 failed, 3 skipped [...]. You may now cite it as the main-alone leg for anything cut and run on that commit. (2) MAIN MOVED A THIRD TIME [...]. 21 files differ from 5e709c6d28ac: functions/functionsCommon.js, functions/testCycleFunctions.js, a new functions/shared/heldSecureQuestions.mjs, firestore.rules and its district draft, their ledger records and a note, and tests [...]. Nothing under src/, tests/browser or .github. [...] RULING, same shape as 11:36: do not restart a run in progress; finish it and label every result with its base. Then [...]: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, and the platform tests near your patches. [...] a src-only lane says so in one line and names which emulator-backed jobs it re-ran. [...] No reply needed unless something does not apply or goes red.

The message writes the commit as `48069868092b`; the real one is `480698680928`.

**All five apply unchanged on `480698680928`; no hash changes.** Trees there: `EV-1` `4c90eaf095e3`; with `EV-1-VITE` `08b639eef321`; `EV-1` with `EV-1C` `de7f17530eae`; `CR-1` `746394241e31`; with `CR-1-VITE` `921331f806f6`; all five `0225f8dbf6efcbbf90cbdb568d54cfd73733f918`.

**No server file or rule is in these patches,** and their screens call none of the changed functions. Queued on the new base anyway, behind the browser run: the rules suite and CI's two Test Cycle jobs (`pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`), with the checks the ruling names. Nothing is run on `5e709c6d28ac`; this base replaces it.

**Browser run on `c9734b4b6bbe`, switches on, so far:** 4 of 43 jobs, all passed. One is `contrast-and-targets`, the job that was red on the second cut.

### The base changed again, 11:36 UTC

> MAIN MOVED AGAIN: it is 5e709c6d28ac (#940, merged 11:21 UTC). Only four files differ from c9734b4b6bbe [...]. RULING: do not restart a run that is in progress on c9734b4b6bbe. Finish it and label every result with that base. When it ends [...]: re-apply your patches on 5e709c6d28ac, record the new final tree, and run there the tools tests, CI's plain checks, tests/platform/switchLedger.test.mjs, and anything of yours that functionOperationsMath.mjs touches. If a patch no longer applies, re-cut it and send the new sha256 to your audit. Main's own CI run on 5e709c6d28ac is 51319766208, pending at 11:34; the run on c9734b4b6bbe had not finished: cite neither as green.

**All five apply unchanged on `5e709c6d28ac`; no hash changes.** Trees there: `EV-1` `bc247702fcee`; with `EV-1-VITE` `27f5f2d5126e`; `EV-1` with `EV-1C` `e29e8ee13102`; `CR-1` `b84f825de991`; with `CR-1-VITE` `47263a43b107`; all five `abd20f6ad20c961da14b5cb0786f4436626c3bca`. No file of mine reads `functionOperationsMath.mjs`. The checks named above are queued there, behind the run on `c9734b4b6bbe`.

**Finished on `c9734b4b6bbe`, all five, switches off:** full suite, 22,260 tests, 22,258 passed, 0 failed, 2 skipped (the two grade tests that need the emulator); rules, 453 passed, 0 failed. The 41 other emulator suites, each exit 0: 1,317 passed, 0 failed. CI's browser checks started at 12:21 UTC.

### Audit three on the cuts for `c9734b4b6bbe`, 11:07 UTC

> EV-1 8bbb304d9b64 and EV-1-VITE f2ef78c5a7f4 are CONFIRMED on c9734b4b6bbe (held off). EV-1C, CR-1 and CR-1-VITE carry over; all trees match yours, all five eaaedb573184. 211 related tests pass, ledger 0 on each, switched off the build is main's byte for byte. Your new browser check goes red with either half of the layout fix out, or with the sentence out. One small gap, no condition: it calls focus() on the table's box, so it stays green if the box leaves the Tab order. lessonWorkScreens.test.mjs does catch that; pressing Tab in the browser check would too. Please send your suite, plain-check and CI browser totals when they finish.

**For EV-1's next cut:** `tests/browser/lessonWorkProfile.mjs` reaches the table's box by pressing Tab, not by `focus()`. In the fifth cut.

### The lanes lead on the order of ledger rows, 10:59 UTC

> tests/platform/switchLedger.test.mjs fails when a record's rows are out of key order. So for EV-1 and EV-1-VITE as re-cut: keep rows in key order, run that test on each alone and on all five, and tell me its exit code with the hash; if red, withdraw the hash and cut again before audit three spends time on it.

**Green everywhere, no hash withdrawn.** On `c9734b4b6bbe`, 14 of 14 and exit 0 for: `main` alone, `EV-1`, `EV-1` with `EV-1-VITE`, `EV-1` with `EV-1C`, `CR-1`, `CR-1` with `CR-1-VITE`, and all five. With two rows swapped on purpose it gives exit 1.

**Also finished there, all five together, switches off:** `tests/tools` and CI's 20 other plain checks, each exit 0. The full suite is running.

### Audit three on EV-1's third cut, 10:41 UTC

> EV-1 fefc762d6abd CONFIRMED, off (trees 21349ab4a8fc and 01ed715d54c4 match; switched off, the build is main's byte for byte). Main is now c9734b4b6bbe: EV-1 clashes there in docs/plans/2026-12-11-what-changes-with-every-switch-off.md, and EV-1-VITE in vite.config.js, so both need a re-cut; CR-1 and CR-1-VITE apply. I did not see the page on a phone with the switch on; please send contrastReview's exit code with your CI list.

**Both re-cuts are done and sent** (`8bbb304d9b64`, `f2ef78c5a7f4`). The audit has not confirmed those two yet. On the third cut, `contrastReview.mjs` for that page with the switch on gave exit 0, light and dark; the whole check runs again on the new cut.

### The lanes lead on runs that have just begun, 10:31 UTC

> Yes: stop it and start again on c9734b4b6bbe once EV-1 and EV-1-VITE are re-cut there. From now on, for every lane: a run that has only just begun on a base that is gone is stopped without asking.

### The lanes lead on the new `main`, 10:19 and 10:31 UTC

> MAIN MOVED to c9734b4b6bbe at 10:08 [...]. apply your five on c9734b4b6bbe alone and together; report which apply unchanged (new trees) and which need a re-cut; list touched files that moved and the CI jobs whose files moved. [...] READY needs, on the new main: tests/platform, tests/tools and CI's plain checks [...], rules and emulator suites, and CI's browser jobs.

> stop the runs on the older mains. Also the 640-pixel table on a 390 phone: say how the third cut fits it (scrolls inside its card, stacks, or shrinks) and that no card is pushed off at 360 wide and at 200% text, with a browser test red on the second cut. The two sentences go to the owner as you wrote them, yours recommended.

- **Unchanged:** `EV-1C`, `CR-1`, `CR-1-VITE`. **Cut again:** `EV-1` and `EV-1-VITE`, each only because `main` added lines beside mine. Hashes and trees are in [the patch notes](../../../slice-patches/README.md).
- **Files I touch that moved:** `vite.config.js` and the register of switches. `TeacherWorkspace.jsx` moved too, but these five do not touch it; EV-2 will.
- **CI file that moved:** `student-teacher-journeys.yml`, one new step for `main`'s moving examples.
- **The table scrolls inside its card,** at its full 640 pixels. Nothing is pushed off at 390 or 360 wide, or at 200% text. The new `tests/browser/lessonWorkProfile.mjs` holds it: exit 0 now, exit 1 on the second cut. It needs a CI line, which is the integrator's.
- **Running on `c9734b4b6bbe`:** everything the lead lists, suites first. The runs on older mains are stopped.

### The lanes lead's ruling on the wording, 09:57 UTC

> Ruling: yes, EV-1's next cut fixes the wording behind its switch, held; with the switch off the line reads exactly as on main (prove it by picture and by test). Conditions: the new sentence never shows a count above what is needed as "X of Y" (test it at 0, below, at, and above the need, and with 0 standards); the badge's hover text says the same thing in the same words; the words are the owner's to approve, so give two candidates, yours first [...], and say what a teacher should do next if anything; the contrast of the new line is measured at 4.5 or better on a phone, light and dark, which may also settle your red; re-cut goes to audit three for the difference, since it confirmed EV-1. WeeklyPathExplainer.jsx:136 goes with EV-2, same sentence shape. Good correction on the 39 jobs. I carry the owner's question.

**Done: EV-1's third cut,** sha256 `fefc762d6abd`, tree `21349ab4a8fc`, since moved to the newer `main` (above). What changed and what ran is in [the patch notes](../../../slice-patches/README.md).

**The red browser check was EV-1's fault, and it was not colour.** With lessons counted, the Depth of Knowledge table appears on the learning profile. It is 640 pixels wide, and it pushed every card off the side of a phone. `main` alone and the patches switched off pass; the second cut switched on fails; the third cut switched on passes. The table and the page's layout are `main`'s, so today a student whose work already counts would see the same on a phone (read in the code, not seen).

**The words, for the owner:**

1. "19 answers counted, on 2 standards. A level needs answers on 3." (recommended; built)
2. "No level yet: 19 answers, but on only 2 standards. Assign work on 1 more."

**What a teacher should do next:** nothing has to be done; the level appears by itself. To see it sooner, assign work on a standard this student has not answered yet.

**The browser run was stopped after 4 of 40 jobs and started again on the third cut,** with the newer rig. Two job wrappers were left over from the older runner, as the lead warned; stopped.

### The lanes lead on "19 of 12" and the shared test build, 09:55 UTC

> EV-1 is not treated as clear until you place the red. [...] (1) the line itself reads "19 of 12 usable pieces of evidence": nineteen of twelve. Is that the sample's data, main's sum, or EV-1's? Say which, with switches off and on, and on main alone; if it is main's it is a polish row and a finding, embarrassing on a coordinator's screen. (2) the harness's vite.config.mjs under tests/browser/teacherWorkflow/ is a shared test file every teacher journey loads; I am already asking the integrator about that file for the demo school set: your one line (CR-1-VITE, a setting off by default) goes on the same ask, and run the journeys with it. Queue as you have it.

**(1) The count is EV-1's and correct; the sentence is `main`'s.** The same made-up student, worked out from the test school's data by script, not on a screen:

| Where | The line's numbers |
| --- | --- |
| `main` alone | 0 of 12 pieces, 0 of 3 standards, 0 of 2 kinds of work |
| Patches, switch off | The same |
| Patches, switch on | 19 of 12 pieces, 2 of 3 standards, 4 of 2 kinds of work |

A level needs all three. This student has plenty of answers but on only two standards, so no level is given, which is right. The sentence never expected a count past what is needed. `main` could print it too, for a student whose work it does count; EV-1 makes it common.

**Proposed for EV-1's next cut, behind its switch:** say what is there and what is missing: "19 answers counted, on 2 standards. A level needs answers on 3." Three places print the count this way: `StudentLearningProfileView.jsx:146` (not in EV-1 today), the badge's hover text, `StudentPerformanceBadge.jsx:90` (in EV-1), and `WeeklyPathExplainer.jsx:136` (EV-2's screen). Not built: it waits for the lanes lead's yes to the added file.

**(2) The setting is in both trees under test.** All 79 of CI's browser jobs will run with it off, and every job known to load the shared test build also with the switches on.

### The lanes lead on the newer rig and on edited checks, 09:53 UTC

> Take the newer rig: claude/lane-safari-firefox-walk at 896cbc2f7. The clock is cured [...]. ci.mjs was already on UTC, so results through ci.mjs stand. [...] New known-local row: forcedColorsSelfTest.mjs (one case) is red on main alone here. Still open, with the runner's lane: studentShellLargeText timing out on the secure exam's start screen, seen on main alone; do not trace it yourself. Also, a rule clarified at 09:21 on the lane-rules page ("EDITING A CHECK"): list every existing test or check your five patches edit: file, line, old, new, and the exit code of main's own copy on the patched code. And your suites ran on e9327740ce0d: say when they run on 2e9ff54b9927.

**Edited checks: none. No existing test's expected value changes.** Two existing test files gain lines, and lose none:

| File | Added | `main`'s own copy on the patched code |
| --- | --- | --- |
| `tests/platform/helpers/rerenderingHookShim.mjs:90` (EV-1) | React's `use()`, which the stand-in did not have | Every existing test that loads it passes. Red only in 5 of my own new tests (3 in `lessonWorkScreens.test.mjs`, 2 in `lessonWorkLeavesPathAlone.test.mjs`), which need `use()` |
| `tests/browser/teacherWorkflow/vite.config.mjs:59` (CR-1-VITE) | A setting to start the made-up school with the District tab on; off unless asked | Not run with `main`'s copy. It holds no expectation |

With `main`'s copy of both files, the 14 test files that load the stand-in gave exit 1: 147 tests, 142 passed, 5 failed, all five mine as above.

**The suites on `2e9ff54b9927`** are queued behind the browser checks.

**One browser check is red with the switches on, not explained yet:** `contrastReview.mjs`, one item. On a phone, the student panel's Profile tab, "19 of 12 usable pieces of evidence" reads 4.41 where 4.5 is needed. The words are `main`'s (`StudentLearningProfileView.jsx:146`), in a file the patches do not touch. It runs again with the switches off and on `main` alone before I say whose it is.

### The lanes lead on the shared runner, 08:22 UTC

> Audit three CONFIRMED both re-cuts, switches off [...]. Still owed by you: full suite, rules, emulator and CI browser totals. For the last, A SHARED RUNNER is ready that starts the servers CI starts [...]. KNOWN-LOCAL-RESULTS.md beside it lists what fails in our containers and passes on CI. A check that hits your own 10-minute limit is not a result: run it to CI's limit for that job.

**Done:** my own browser queue is replaced by the shared runner (`fb0bebc4d`), at CI's limits. CI's planner would run 79 browser jobs for these patches. I run the 40 whose pages can reach a changed file, by following each page's imports, with the switches on and off, plus the nightly commands on all three trees. **Corrected 23 December, about 10:00 UTC:** I first wrote that the other 39 cannot open a changed file. At least three of them load the shared test build `CR-1-VITE` changes, so all 39 are now queued.

### Audit three on the re-cuts, 07:53 UTC

> both re-cuts CONFIRMED: EV-1 a090a58c1e0d (tree 9447dd7d160d) and CR-1 3456ece18e76 (tree 368844ae6fe8). All five on 2e9ff54b9927 give your f5b3cc2a25b0, and with the switches off the build is main's byte for byte. In full on my page, top section. One thing for your next cut of CR-1, not a reason to hold: your new test stays green if the "All campuses" heading goes but its figures stay [...], which would put every figure under the wrong campus. Check that each row has as many cells as the heading row. Please send the totals of the full suite, rules, emulator and CI browser runs to the lanes lead and me when they finish.

**The tighter test was kept for CR-1's next cut, and is in it since 23 December, 13:16 UTC.** It goes red on the audit's change and on the opposite one (heading stays, figures go). CR-1 itself is not re-cut, so the hash the audit confirmed still stands.

### The lanes lead's answer, 08:50 UTC by its clock

> Re-cuts logged as held and not ready; send the differences to audit three now so it reads while your suites run. Your three-tree plan for CI's checks is right; one saving: main's own CI run on exactly 2e9ff54b9927 (run 51261092933: 101 passed, 0 failed, 3 skipped; confirmed) may stand as the main-alone leg, saying that you used it; and fix the rig for the check that needs a second server rather than counting it as failed or leaving it out. On the map: thank you; your cost for A [...] goes to the owner with the question, in your words. The file src/app/teacher/useTeacherAnalytics.js:121 for EV-2 [...] goes on my board as a file ask. No cut for A, B or EV-2 until the answers come.

**Done:** the differences are with audit three. I read that CI run myself: 101 passed, 3 skipped. **The three it skipped run only at night** (`warmupReopenJourneys --slow`, `recoveryHoldJourneys --slow`, `enduranceJourneys`), so I run those on `main` myself. The second server is added to my setup; it has not been proved yet. The full suite was cut off by a time limit after 7,330 tests, none failed, and is running again from the start.

### The lanes lead's message, 07:48 UTC, its three points

> (1) NEW RULE for every build lane [...]: an approved, audited patch of another lane turned a CI browser check red that nobody had run; my gates do NOT run CI's browser workflows. For EV-1, EV-1C and CR-1: run, on main 2e9ff54b9927 alone AND with them (switch off, and on in the rig), every browser check CI runs that touches a file they change (read .github/workflows/ and search tests/browser/), and send me each check's name with its exit code both ways. A check that turns red is never edited to pass.
>
> (2) Where do the re-cuts of EV-1 and CR-1 (audit three: TAKE WITH ONE CHANGE each) stand? Send hashes or say what stops you.
>
> (3) The demo evidence lane has mapped every reader of the old flat question list [...]: with lessons read, a made-up class of 30 goes from 30 "Establishing Baseline" to 17 On Level, 5 Below, 8 baseline, and EV-1 gives the same level for all 51 students. It raises two questions that touch EV-1 and are now with the owner: (A) a student part way through a lesson called "Below Level" at 82% because lessons run from easy to hard (it recommends "Establishing Baseline" until 3 answers at the course's own level); (B) Home and the live room say "Establishing Baseline" for everyone even with EV-1, because levels are not loaded there. Read the map; tell me in a few lines whether you agree, what EV-1 would need for A, and whether EV-2 as you designed it covers Analytics, Weekly Path, the Gradebook badge and the student panel. No cut until the owner answers A and B.

## 23 December 2026: EV-1 and CR-1 re-cut after audit three; the last suites are running

**Changed:** two lines of behaviour, each with a test. Table in [`slice-patches/README.md`](../../../slice-patches/README.md). **Running, one after another:** browser journeys, the full platform suite, the rules tests, the emulator suites.

**New question for the owner:** what should a student's page say when "Below Level" stands above a week planned at the middle difficulty? In the README, with a recommendation.

### Audit three's verdicts, as the lanes lead sent them, 05:46 UTC

> EV-1 with its -VITE: TAKE WITH ONE CHANGE, off. With EV-1 on, a student who missed everything reads "My Math Path, current adaptive posture: Scaffold / repair" while My Math Path is still establishing a baseline and offers Difficulty 3; a teacher would think support had started. One line, on the audit's page; your tests still pass with it, so it needs a test of its own. CR-1 with its -VITE: TAKE WITH ONE CHANGE, off: choose one campus and "All campuses" shows that campus's own figure (82% where the true one is 79%); the fix leaves that row and column out when one campus is chosen (tried on screen). EV-1C 1d096b28: TAKE on the owner's yes, off; you are right to want a dash (two right answers read 100% beside "Establishing Baseline"). OFF means off was confirmed by its own builds (784 files identical); no student who is not the teacher's and no name in the district view was found; every district figure recomputed and matched. Re-cut EV-1 and CR-1 with tests for both changes; run the full suite and the rules and emulator suites the audit did not; differences to audit three; hashes to me. One more for the owner from the audit, which you should word: even then "Below Level" stands above a week planned at Difficulty 3 on one page, which follows from his EV3 answer, but the page does not say why.

## 23 December 2026: EV-1C is cut, held; both teacher views and the dark theme looked at

**Done:** `EV-1C` (CCMR Readiness's course column) and the look at both views and themes. Details in [`slice-patches/README.md`](../../../slice-patches/README.md). **Running:** the repository's browser journeys with the switches off, then the full suite with `EV-1C`.

**A question for the owner about EV-1C:** may CCMR Readiness's "Course mastery" column count finished lessons too? **Recommendation:** yes, with a dash until a student has enough work for a level. Without the dash, 9 of the 30 made-up students show a figure there and "Establishing Baseline" on Students.

### The lanes lead's answers, 05:30 UTC

> EV-1 and CR-1 read and sent to audit two as held, switches off. Answers: (1) vite.config.js for LESSON_WORK_ON_TEACHER_SCREENS and SAMPLE_DISTRICT_VIEW goes on my board for the integrator by name; until then the -VITE patches stay held with their mains. (2) CCMR Readiness's course column: NOT in EV-1, since the owner's EV1 answer did not name that view. Cut it as its own small held patch on top (EV-1C), so the owner can say yes or no to it alone, and tell the demo evidence lane, whose CCMR patch expects it, what order they land in. (3) #925 and #926 are not on main; main is e9327740ce0d; I tell you when that changes. EV-2's order is the integrator's to give: asked. The exam-card question goes to the owner with your recommendation. While you wait: open both switches ON in the new teacher view and dark theme behind the rig and add polish rows; run the repository's browser journeys with the switches off to show nothing moved.

## 23 December 2026: EV-1 and CR-1 are cut, held, both switches off

**Everything is in [`slice-patches/README.md`](../../../slice-patches/README.md):** the four patches, their checks, both orders with other work, pictures, and what did not run. Nothing is on `main`, in a pull request, or turned on.

**Result:** the full platform suite passed on the exact final tree (`6ca2f9631e00`): 22,196 tests, 22,194 passed, 0 failed, 2 skipped. The two skipped are grade tests on `main` that need the database emulator; neither is mine.

**Waiting on the lanes lead:**

1. `vite.config.js`, by name, for `LESSON_WORK_ON_TEACHER_SCREENS` and for `SAMPLE_DISTRICT_VIEW`.
2. May EV-1 also fill the course column of CCMR Readiness? The owner's EV1 question did not name that view, so it is left out. The demo evidence lane expects it.
3. The word that #925 and #926 are on `main`, for the second cut of EV-1; and the order for EV-2.

**For the owner:** how many exam-style answers should fill an exam card? The question and my recommendation are in the README.

### The lanes lead's ruling, 03:54 UTC, its three points as received

> (1) Start EV-1 and CR-1 now, on the newest main (e9327740ce0d as of 03:53 UTC; it is moving, name the one you cut on), as HELD cuts. One reserved file is in both lists: vite.config.js is the integrator's and is cleared by name per patch. So put each switch's vite.config.js line(s) in its own tiny last patch (and the two test vite configs with CR-1's), so everything else can be read without it; I ask for vite.config.js for LESSON_WORK_ON_TEACHER_SCREENS and for SAMPLE_DISTRICT_VIEW by name. Prove the off build is byte for byte main's for each switch, and first load by content 0 (989 compressed bytes are left on the student Home).
>
> (2) Order: your suggestion is right: cut EV-1 on plain main and re-cut once #925 and #926 land; say in the note which files each of those changes. EV-2 waits for every pull request that changes TeacherWorkspace.jsx or gradebookTabView.jsx; I put your list (#901, #923, #925, #926, #928, #766) to the integrator for the order in one line. Show both orders against my lanes' held patches on EV-1's files (teacher-data, demo evidence, goal-setting).
>
> (3) EV2's words: keep the stricter reading: all three cards blank for every class in this build; put the question of how many answers to the owner in your note, with what one answer would do to the ACT card. The join with TEKS-COUNTS-SUBMITTED-WORK: keep it one line and name it in both notes.

## 23 December 2026: the owner said yes to EV1 to EV4 and CR1; the file list, before any build

**Nothing is built yet.** This list waits for the leads' check. Read on `main` at `3a13c5140`.

**Two switches, both off. No server function, rule, index or stored record in either piece.**

### Piece 1: teachers' screens count today's lessons (EV1 to EV4)

Switch: `LESSON_WORK_ON_TEACHER_SCREENS`, a build constant, so that with it off the new code is left out of the build.

| Patch | Files |
| --- | --- |
| **EV-1**, needs no reserved file | New: `src/platform/mastery/lessonWorkSwitch.js`, `src/platform/mastery/lessonEvidenceProfiles.js`. Changed: `vite.config.js` (one constant), `src/TexasStandardsDashboard.jsx` (Demand & Complexity only), `src/components/teacher/StudentsRoster.jsx`, `src/components/teacher/WeeklyPathControls.jsx`, `src/components/teacher/WeeklyPathGradePanel.jsx`, `src/components/analytics/TeacherAnalyticsDashboard.jsx`, `src/components/analytics/DistrictAnalyticsView.jsx` (the three exam cards), `src/components/common/StudentPerformanceBadge.jsx` (our own level words). Tests: `lessonEvidenceProfiles.test.mjs`, `lessonWorkLeavesPathAlone.test.mjs`, `lessonWorkScreens.test.mjs`. The switch ledger's records |
| **EV-2**, last, after #901 and #923 are on `main` | `src/app/teacher/TeacherWorkspace.jsx`, `src/app/teacher/gradebookTabView.jsx`, `src/components/teacher/StudentProfileDrawer.jsx`: they hand the lessons to Analytics, Weekly Path, the Gradebook and the student panel. Until EV-2, those four stay as today even with the switch on |

Not touched: `src/masteryEngine.js`, `src/App.jsx`, `src/app/teacher/useTeacherLearningPaths.js`, anything in `src/platform/path/`, anything in `functions/`.

### Piece 2: the sample District view (CR1, slice 1)

Switch: `SAMPLE_DISTRICT_VIEW`, a build constant.

| Patch | Files |
| --- | --- |
| **CR-1** | New: `src/platform/demo/sampleDistrictViewSwitch.js`, `src/platform/coordinator/coordinatorReport.js` (the calculation and the printing rule), `src/demo/sampleDistrict.js`, `src/components/demo/SampleDistrictView.jsx`, `src/components/demo/sampleDistrictView.css`. Changed: `src/components/demo/DemoExperience.jsx` (one tab), `vite.config.js` (one constant), `tests/browser/teacherWorkflow/vite.config.mjs` and `vite.production.config.mjs` (to start the made-up school with it on). Tests: `coordinatorReport.test.mjs`, `coordinatorReportPrintingRule.test.mjs`, `sampleDistrictView.test.mjs`. The switch ledger's records |

One change from the design: the calculation goes under `src/`, not `functions/shared/`, so this slice touches no server file.

### Other work on the same files

| File | Who else |
| --- | --- |
| `TeacherWorkspace.jsx` | #901, #923, and also #925, #926, #928 and #766 |
| `gradebookTabView.jsx` | #901, #928 |
| `StudentProfileDrawer.jsx` | #901 |
| `TexasStandardsDashboard.jsx`, `TeacherAnalyticsDashboard.jsx` | #926; teacher-data polish lane; demo evidence lane |
| `StudentsRoster.jsx` | #925; teacher-data polish lane; goal-setting lane |
| `StudentPerformanceBadge.jsx`, `DistrictAnalyticsView.jsx` | Teacher-data polish lane |
| `WeeklyPathControls.jsx` | Goal-setting lane; polish-fixes lane |

### Two things to settle with the leads

1. **How many exam-style answers fill an exam card?** The ruling says "until exam-style questions are answered". Read as one answer, the ACT card would go back to 100% after a single question, because the figure itself comes from lesson work. My plan: keep the three cards blank for every class in this build, and bring the owner a number later. That is the stricter reading.
2. **`TEKS-COUNTS-SUBMITTED-WORK`** (demo evidence lane, held) stops TEKS & Mastery counting a question a student has only started. If it lands, these screens must use the same copy of the students, or they will disagree again. I will build so that it is one line to join.

## 22 December 2026: the evidence design for Q234 is whole

**Delivered:** [the design](../../plans/2026-12-22-evidence-read-from-sections-design.md) and four before-and-after pictures in [`evidence-read-from-sections/`](evidence-read-from-sections/).

**Result:** fix the teachers' screens (choice B), behind a switch, off. Keep the SAT, ACT and TSIA2 cards blank. Leave My Math Path as it is: the server's record already counts lesson work, and changing the shared reader would take "Mastered" from 15 to 71 in the made-up class of 30.

**What ran, all in scratch, nothing committed:** `main`'s own functions at `870b3d781` on the demo school's two classes, with and without the change; 236 test files on a scratch copy of the widest change (one real failure, the test that guards decision 69); five builds, measured with file names held still; the demo school with the prototype, in Chromium at 1366 by 768.

**What did not run:** the full suite, the emulators, the rules tests, a switch-off build. No real record was read.

**Read for this:** row 37 on `claude/lane-polish-fixes-teacher-data` (its likely cause is confirmed here) and the demo sample work lane's page. Its six waiting screens wait on decision 69 (B); choice B covers Students, Readiness, the Learning Profile and Demand & Complexity.

## 22 December 2026: four faults traced for the lanes lead

Traced in the code and in the local demo school (demo branch at `d7f7f3d51`). The files that cause them are the same on `main` at `3c11bfcef`. Nothing was fixed. Holding for the owner's answer to CR1.

**Why Demand & Complexity says "Never asked of this class".** Today's lessons keep their questions inside sections. The evidence reader still looks for an older flat list, finds none, and reports no work. Item Analysis was given a copy that reads the sections (the owner's decision 69, part A). Demand & Complexity, on the same page, was not.

I ran the product's own functions on the made-up Algebra II class of 30, both ways:

| | DOK 1 | DOK 2 | DOK 3 | Students past "Establishing baseline" |
| --- | --- | --- | --- | --- |
| As the screen gets it today | 0 answers | 0 | 0 | 0 of 30 |
| Reading the sections, as Item Analysis does | 60 answers | 638 | 133 | 21 of 30 |

**What can be fixed without a decision.** Demand & Complexity could build its figures from the same copy Item Analysis uses, inside that one screen. It would change no mastery record and nothing My Math Path chooses. I have not built or tested that. Analytics and the student panels are different: they share their figures with My Math Path's recommendations, and that is decision 69 part B (`docs/plans/2026-12-12-decision-69b-assignment-work-in-mastery.md`, demo branch), which I found no answer to.

## 22 December 2026: the design page is whole

**Delivered:** [the design](../../plans/2026-12-22-coordinator-reports-design.md) and 21 pictures in [`coordinator-reports-design/shots/`](coordinator-reports-design/shots/): 19 of today's screens, 2 drawings.

**The recommendation:** one screen, "District view", answering five questions with counts by course, standard and campus. First on a made-up district inside Demo Experience, behind a switch, off.

**What ran:** the demo school (`npm run demo:school`) from `claude/district-platform-phase2` at `bed2fbb92`, in Chromium at 1366 by 768, as signed out, student, teacher and root administrator. Made-up people only.

**What did not run:** no test suite, build, emulator or first-load measure. No product file changed, and there is no patch file. The real site was not opened.

**About the pictures:** in the Accounts picture I blanked the grey example text in the name boxes, because it shows a real person's name (first row of the polish notes). Nothing else was altered.

## Verdicts and rulings received

None on the design yet.

**EV1 to EV4 and CR1, the owner, about 03:45 UTC on 23 December:** "Accept 261-271 and group 1,2,4". Checked at the source: `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`, and section 3 of `docs/handoffs/lanes/owner-answers-groups-1-2-4.md` on `claude/lane-legal-research` at `c2659d840`. What that section allows this lane:

| Question | Accepted | What may be done |
| --- | --- | --- |
| 4.1 (EV1) | Teachers' screens count today's lessons | Build choice B, behind its own switch, off |
| 4.2 (EV2) | SAT, ACT and TSIA2 cards stay blank until exam-style questions are answered | Part of the same build |
| 4.3 (EV3) | My Math Path and the student's wheel stay as they are | Do **not** build choice C. Test that they do not change |
| 4.4 (EV4) | Only our own level words, such as "On Level" | Part of the same build |
| 4.5 (CR1) | A sample "District view" on a made-up district | Build slice 1 only, switched off. It reads no student record and stores nothing |

"No pull request, merge, release, rules deploy, switch or production write is granted. Each is still asked by number." CR2 to CR7 were not asked.

**The lanes lead's conditions, 23 December, 03:52 UTC:** send the file list before building. `src/app/teacher/TeacherWorkspace.jsx` may be changed for EV1 only, after #901 and #923 are on `main`, as its own last patch. The first-load cost is to be 0 by content, or the exact figure is brought for the owner; student Home has 989 compressed bytes left. Browser work only behind the shared rig on `claude/lane-safari-firefox-walk`.

**Q234, the owner, about 22:20 UTC on 22 December, in the integrator's chat:** "Accept 231-235", to the question "Accept my recommendations on Q231 to Q235?". As recorded in `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`: "**Q234**: Analytics counts the same work as TEKS and Mastery, as its own reviewed piece, design first." And: "Every merge is still asked by number." Checked at the source, not taken from the message. It is a yes to a design, not to a build.

**Standing instruction from the owner for every lane, relayed by the lanes lead (22 December, 21:46 UTC):** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `- **The evidence design, choice B:** `src/app/teacher/TeacherWorkspace.jsx`. The full list is in part 3 of that design.

## Polish notes`, one row each." The lead adds: newest rows at the top, push the page whenever a row is added, keep the heading even when empty, fix a row only if it is in this lane's own files, and never put a security weakness here.

## Questions for the owner

EV1 to EV4 and CR1 are answered: yes. CR2 to CR7 (part 5 of the coordinator design) were not asked. None is needed for the two pieces above.

## Files that would need the integrator's go-ahead

- **Slice 1:** none on the reserved list as given to this lane. The full list is in part 3 of the design.
- **Slice 2 (later):** `functions/shared/districtTenancy.mjs`, `functions/shared/districtFeatures.mjs`, `functions/shared/platformRoles.mjs`, `functions/shared/classModel.mjs`, `functions/accountsFunctions.js`, `firestore.rules`, and the class screens.

## Polish notes

Raised only, nothing fixed. The rows about the new teacher view were seen on 23 December (demo branch at `f5ce37f7e`, both new switches on), the rest earlier. Seen at 1366 by 768 in the local demo school (demo branch at `bed2fbb92`). Administration was reached with `&rootAdmin=1`.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 30 December. No screen: the built site, with every switch off | Nothing is seen. "Paste a list" is off, and its comments say the build then holds no code for it, but the build has a file for it (`PastedRosterDialog`), which no page asks for. A build constant, as "Your school" has, would leave it out | no | nobody | `src/SignInAccess.jsx`, `src/platform/admin/pastedRosterSwitch.js` | none |
| 1. Second school: a student's page, My Math Path | "Your class is working on this now.", for a class with no lesson and no pacing. Grades 6 to 8 have no calendar, so the skill is only the first in course order. [Before and after](../../../slice-patches/pictures/second-school-4-path.jpg). **Fixed in `SECOND-SCHOOL-TRUE-WORDS`** | yes | student, teacher, administrator, visitor | `src/platform/path/recommendationEngine.js:333` | a made-up middle school, three students |
| 2. Second school: a student's Learning Profile | "It is part of what the class is learning now." and "the level the student is steady at now", for a student who has answered nothing. [Before and after](../../../slice-patches/pictures/second-school-1-profile.jpg). **Fixed, the same patch** | yes | teacher, administrator, visitor | `src/components/teacher/StudentLearningProfileView.jsx:84` and `:105` | the same |
| 3. Second school: Mastery, Demand & Complexity | "No DOK 1 or 2 or 3 evidence at all... an assignment-design finding", for a class that has not started. [Before and after](../../../slice-patches/pictures/second-school-2-demand.jpg). **Fixed, the same patch** | yes | teacher, administrator, visitor | `src/platform/teacher/cognitiveDemand.js:141` | the same |
| 4. Second school: Mastery, All classes, Grade 7 chosen | A Grade 8 student's card says "Period 4 · Grade 7". [Before and after](../../../slice-patches/pictures/second-school-3-mastery.jpg). **Fixed, the same patch** | yes | teacher, administrator, visitor | `src/TexasStandardsDashboard.jsx:477` | the same |
| 5. Demo Experience, inside a demo student | "DEMO MODE — Synthetic account. Production records will not be changed." **Fixed, the same patch** | yes | teacher, visitor | `src/components/demo/DemoExperience.jsx:256` | the demo's own |
| 6. Second school: Readiness | Three of five cards are SAT, ACT and TSIA2, for a school of Grades 6 to 8. [Picture](../../../slice-patches/pictures/second-school-5-readiness.jpg). A question for the owner | yes | teacher, administrator, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | the same |
| 7. Second school: one student has finished a lesson, 100% | Every page still says "Establishing Baseline", "0 of 12" and "Insufficient". The cause EV-1 cures, behind its switch | yes | teacher, administrator, visitor | `src/masteryEngine.js`, `collectStudentEvidence` | the same, with one lesson |
| 8. Second school, on a phone: a student's page, Supports | "History: 0 revisions · immutable", a program's word. **Fixed in `SUPPORTS-HISTORY-WORDS`** | no | teacher, administrator, visitor | not looked up | the same |
| 9. Demo Experience, Students, on a phone | The table is cut in the middle of "Mastery"; the path and "View as Student" are out of sight, and nothing says it slides. **Fixed in `DEMO-STUDENTS-ON-A-PHONE`** | yes | teacher, visitor | `src/components/demo/DemoExperience.jsx`; `src/App.css`, every table keeps 640 pixels | the demo's own |
| 10. Second school, on a phone: seen, and held by other lanes | Students cut at "Establishing Basel"; the chosen tab out of sight; no Mastery button looks chosen, and what it opens is below the screen; the student panel's name centered | yes | teacher, administrator, visitor | the teacher-view walk's rows 1, 7, 9 and 26; the coordinator walk's T7 | the same |
| Students, a student with counted work, Learning Profile, on a phone (390 wide, both views); seen with row 508 in, on 24 December | In the Depth of Knowledge table "DOK" and its number stand on two lines | no | teacher | `StudentLearningProfileView.jsx`, `DokTable`; a one-line held patch is being tested | yes |
| Students, press a student's name: the panel (new view: the student's page) | The cards' text is centered while the lists under it read from the left, and in the Depth of Knowledge table the first column is centered under a left-hand heading. It looks unfinished | a little | teacher | `StudentProfileDrawer.jsx`, text alignment not set on the panel (likely, not traced) | the test school's student 910001, at 1366 by 768 and 390 by 844, on `498674247c56` |
| Students, a student's Learning Profile | "across 1 standards" | a little | teacher | `StudentLearningProfileView.jsx`, the hint under Course mastery | the same student |
| Students, Open a student, Learning Profile tab, on a phone | Every card runs off the right side once the student has counted work, because the Depth of Knowledge table is 640 pixels wide. EV-1's third cut fixes it behind its switch; today's screen keeps it | yes, on a phone | teacher | `StudentLearningProfileView.jsx:129` and `:184`, `App.css:389` on `main` | the test school's student 910001, at 390 by 844 |
| Students, Open a student, Learning Profile tab; also the hover text on the level badge | "19 of 12 usable pieces of evidence", nineteen out of twelve. Common once EV-1 is on; with it off this student reads "0 of 12" | yes | teacher, administrator | `StudentLearningProfileView.jsx:146`, `StudentPerformanceBadge.jsx:90` on `main` | the test school's student 910001 |
| New teacher view, Grading, Mastery, CCMR Readiness, a class | Names are "Kai Adler" here and "Adler, Kai" on Students, and they sit in the middle of a column whose heading is at the left | no | teacher, visitor | `src/components/teacher/CcmrDashboard.jsx`; `src/platform/teacher/ccmrReadiness.js` (name order) | yes, the demo school |
| New teacher view, Grading, Mastery, Demand & Complexity and CCMR Readiness | The heading is centred over the whole page and its paragraph over the left half, so they do not line up | no | teacher, visitor | `src/components/teacher/CognitiveDemandView.jsx`, `CcmrDashboard.jsx` | yes, the demo school |
| Analytics (new view: Grading, Readiness), under the cards | "Rates use only students with sufficient domain coverage; projections are instructional, not official exam scores." Program words, and with the lessons switch on they stand under three blank cards | yes | teacher, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | yes, the demo school |
| Analytics, the strand table | The rows are centred and the headings are at the left, so no column lines up | yes | teacher, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | yes, the demo school |
| New teacher view, Find (Ctrl K), type "TEKS & Mastery" | "Nothing matches that." The screen is there under Grading, Mastery | no | teacher | not known | yes, the demo school |
| New teacher view, Students, open a student | "No TEAMS average: the student's record is not in this class" near the top. Probably the demo's records, not the product; not traced | yes | teacher, visitor | not known | yes, the demo school |
| Analytics, the strand table, with an Algebra II class chosen | It lists Algebra I strands only, so it is empty for an Algebra II class whatever work was done | yes | teacher, visitor | `src/platform/analytics/multiStakeholderAnalytics.js` | yes, the demo school |
| Administration, Accounts & sign-in, "Create student account" | The grey example text in the first and last name boxes is a real person's name. **Product. #921 covers exactly these two boxes** (commit SAMPLE-NAME-IN-CREATE-ACCOUNT); it is an open draft on hold, so `main` still shows the name | yes | administrator, visitor | `src/SignInAccess.jsx:326` and `:327` | yes, the demo school |
| TEKS & Mastery, Algebra II, class Period 3, Demand & Complexity | "Never asked of this class" for DOK 1, 2 and 3, while Item Analysis beside it shows about 30 students answering them. **Product, not demo data.** Cause below | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:491`; `src/app/teacher/useTeacherLearningPaths.js:48`; `src/masteryEngine.js`, `collectStudentEvidence` | yes, the demo school |
| Curriculum Pacing, a class | "2026-27 district calendar is active": it is the first district's calendar. **Product, not demo data:** the calendar is chosen by course alone, so every district's Algebra I and II classes get it, and students' My Math Path timing reads the same one | yes | teacher, visitor; student through My Math Path | `src/components/teacher/PacingControls.jsx:223` (words); `src/platform/path/districtUnits.js`, `DISTRICT_CALENDAR_COURSES`; `src/platform/path/studentPathOptions.js:42` | yes, the demo school |
| Weekly Path, a class, "This week" | Every student has 0 of 4 sessions and 0%, and reads "On Track". **The zeros are the demo's; the words are the product:** this screen is never given completion, so every student always reads "On Track", whatever they did | yes | teacher, visitor | `src/platform/profile/studentLearningProfile.js:435`; `src/app/teacher/useTeacherLearningPaths.js:51` (no completion passed); `src/platform/path/weeklyPathGoal.js:468` | yes, the demo school |
| Administration (opens first) | "Failures, last 14 days" and a "Run migration" button above the classes | yes | administrator, visitor | not known | yes, the demo school |
| TEKS & Mastery | Opens on Algebra I although the class in session is Algebra II, so most rows say "Insufficient" | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| TEKS & Mastery, Student Matrix | Performance labels "Masters" and "Meets" are state test words | no | teacher, visitor | `src/masteryEngine.js` | yes, the demo school |
| TEKS & Mastery, Item Analysis | Results columns cut off at the right. "guidedPractice", "multiAnswer", "developing · B2" are program words. Questions nobody reached show 0% | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| Analytics; Students, one student's panel | "Establishing baseline" and "0 skills with evidence" for students with finished, scored work. **Product:** the same cause as Demand & Complexity | yes | teacher, visitor | `src/app/teacher/useTeacherLearningPaths.js:48` | yes, the demo school |
| Every teacher screen, old view | "Instructor Dashboard" and a long list of features head every page and take a large part of the height | yes | teacher, visitor | not known | yes, the demo school |
| Demo Experience, Overview | "1 students"; "Live JSON assignments" | yes | teacher, visitor | `src/components/demo/DemoExperience.jsx` | yes, the demo school |
| Sign-in, signed out | "I'm a student" and "I'm a teacher" only: a coordinator cannot tell which to choose | no | visitor | not known | yes, the demo school |
| New teacher view, from Home | The standards report is a tab named "Mastery" under Grading, not visible from Home. Read in the code, not opened | no | teacher, visitor | `src/platform/teacher/nextView/teacherPlaces.js:72` | yes, the demo school |
