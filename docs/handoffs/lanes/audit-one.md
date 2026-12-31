# Audit one: verdicts from 23 December 2026

Written by the rostering-designs audit lane. Newest first. Times are UTC, when each verdict was sent to the lanes lead. Private items are left out; the lanes lead has them.

## 2026-12-31 08:45 UTC: track 3 as one landing, the records-only file, TAKE

**TAKE, for landing on `d2941fbe7e47` only.** `claude/lane-polish-fixes-assignments-library` at `3593842489`, `slice-patches/track-3-one-landing/RECORDS-ONLY-FOR-LANDING-ON-D2941FBE.patch`, sha256 `08f79dc49efa`, on `aba2c5f81edc`, tree `33cb8bf4282a`. Twelve files, all under `docs/plans/switch-ledger/`.

- **The records of the base:** all 14,000 are there, none lost, none reworded. The file brings back nine and gives three back the base's own words.
- **The eight new records:** I read each against the lines it stands for. Each says what this step does there, in the words it had before the join, and nothing that belongs to the launch list. The boxes are right: six (a), and (b) for Gate Rider's two import lines.
- **As one commit on the end `d2941fbe7e47`:** the ledger is red without the file (8 hunks with no box, 11 records gone) and 0 with it; so too on `48cb80b8d047` (`e91cf27c535d`) and with the second TEAMS check (`a8ac3260428d`).
- **As one commit on main `23f5bdcca`:** 0 without the file and red with it (16 gone), as the lane says. It must not be used there.
- The ledger's own tests: 14 of 14. Nothing else to run: no product line and no test changes.

## 2026-12-31 02:04 UTC: a mixed number typed inside brackets, TAKE

**TAKE.** `claude/lane-answer-checker-survey` at `a44e531f1a13`, `slice-patches/fractions-as-typed/03-A-MIXED-NUMBER-TYPED-INSIDE-BRACKETS.patch`, sha256 `d542b28950ba`, on 01 and 02 over main `666581f983f9`, tree `d42dfa137164`, ledger 0 from `23f5bdcca`. The cut before (`c6cef8d67369`) was withdrawn while I was reading it.

- Typed by me into the app's own box, sealed, nothing outside reached: about 600 key sequences on each tree, before and after, in the number, point and interval boxes; 420 random ones on the first cut, 260 on this one. Every mixed number in round or square brackets and in a root is right. What had to stay as it was did: a letter, a sign or more digits after the space, a click, an arrow key, Home and End between the space and the slash. No random sequence changed.
- Undo and Backspace step back through it as they do outside brackets.
- The lane's browser contract: 169 of 169. Of four breaks one is red there; the other three are red only in the test that reads the source. I have sent two typed cases that hold the main one. Not a condition.
- Near tests 994 of 994; plain checks 17 of 17. First load from main, 01 to 03 together: 0 / +15 / +15.
- Tests edited: mathEntryContract and mixedNumberTyping, both only added to.
- **Not covered by it, and as on main:** a mixed number in a bracketed exponent, two spaces, the on-screen fraction key. **Not run by me:** the whole suite, other browser jobs.

## 2026-12-31 01:36 UTC: track 16's five patches cut again over the two fraction fixes, TAKE carried over

`claude/lane-answer-checker-survey` at `dda9dcecd9a8`, base main `666581f983f9` with `fractions-as-typed` 01 and 02 (unchanged, `de8da716f5e6`), then `unworked-answers`. Every tree built by me; ledger from `23f5bdcca`: 0 on each.

| Patch | sha256 | Tree after | Against the cut I took |
| --- | --- | --- | --- |
| 03 | `e3dc1f693491` | `fb8b18d7241d` | the same lines outside the ledger: **TAKE** |
| 04 | `596482a1b7ce` | `d5dcc0173e93` | the same file: **TAKE** |
| 05 | `7273e975b370` | `31e2be269437` | the same lines: **TAKE** |
| 06 | `ef7718aa9ab1` | `3f1519693378` | one redundant step gone, five more cases in its test: **TAKE** |
| 08 | `9e5743bd1b37` | `af92767198d4` | the same lines: **TAKE**, if the owner says yes to it |
| answer forms 04 | `3e361b9c0c8a` | `cffb525cc490` | the same file: **TAKE** |

- 06's changed line: 56,700 fractions and mixed numbers, bare and in brackets, each judged as arithmetic says; 0 wrong.
- Near tests on the end `af92767198d4`: 2,833 of 2,833; plain checks 17 of 17. The test that 02b had turned red is green again, unedited.
- 00 to 02b and 07 are not in this word. The whole suites are the lane's, still owed.

## 2026-12-31 01:17 UTC: two fraction fixes brought forward, TAKE; track 3's second TEAMS check, TAKE

**Track 16, `slice-patches/fractions-as-typed/`** on `claude/lane-answer-checker-survey` at `0afbe76c1413`, base main `666581f983f9` (tree `0d5191cb13bc`), ledger from `23f5bdcca`: 0 on both.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, a fraction as the editor writes it | `0e2dc06006da` | `80a2922d6945` | **TAKE**, alone on main |
| 02, a mixed number in brackets | `1784638c8336` | `de8da716f5e6` | **TAKE** for the code; two sentences for the owner to be put right first (by message) |

- By my own answers, 230,832 over 3,372 boxes of My Math Path and the lessons, on main, 01 and 02. 01: 10 to right, none to wrong. 02: 1,064 to right, all of them the key's own value. No right answer becomes wrong; some entries that pass today only because they are misread stop passing, and the README's table does not count them.
- Near tests: 01 64 of 64, 02 701 of 701; plain checks 17 of 17 on both. First load from main: +1 / +1 / 0 and 0 / +16 / +16, as the lane says.
- Typed into the app's own answer box, sealed, on main and on 02.
- Test of main edited: answerFormRules. It asks more than before.

**Track 3, `T2-TEAMS-CLASS-JUST-UNLINKED-CHECK.patch`: TAKE.** sha256 `4a960d7435a3`, `claude/lane-polish-fixes-assignments-library` at `7ebdb36269`, on `aba2c5f81edc`, tree `fbd4a48088fa`, ledger 0. Tests only, one new check; no check on main or on the step is edited. Green 4 of 4 beside the first check's 4 of 4; four breaks of mine, all red. It closes both gaps I named.

**Not run by me:** any whole suite, emulator suite or other browser job.

## 2026-12-31 01:06 UTC: track 16, six content and form patches and answer-forms 04, TAKE; track 3's TEAMS check, TAKE

**Track 16.** `claude/lane-answer-checker-survey` at `02429c71a98c`, base main `666581f983f9` (tree `0d5191cb13bc`), each on the ones before it; ledger from `23f5bdcca`: 0 on every tree. Which questions and how: by message.

| `slice-patches/unworked-answers/` | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 02c, a fraction in its own brackets | `0e2dc06006da` | `a88189ee34b6` | **TAKE** |
| 03, the fraction setting, ten boxes | `9d85977ee170` | `d6c2a6f6f46e` | **TAKE** |
| 04, four labels | `596482a1b7ce` | `4a72d094c052` | **TAKE** |
| 05, a box may ask for a decimal | `1c3f9b75b4d1` | `23ae6fdf2101` | **TAKE** |
| 06, a box may ask for simplest form | `2123f51c9fd3` | `d32f931e18a6` | **TAKE** |
| 08, the eleventh box | `a908957efa47` | `db35410ca8f9` | **TAKE**, if the owner says yes to it |

- Two earlier rounds went back. The first turned a check that CI runs red and missed a box; the second held back some right answers and let one unfinished form through. All of it is cured, each with a test.
- By my own answers: 109,907 on the ten boxes, 12,000 on the decimal boxes, 4,594 on the lessons, before and after. Nothing becomes right that was not, and screen and server agree on every lesson answer. What stops being right is what each setting is for, a few odd spellings of it, and nothing else.
- Near tests: 02c 64 of 64; 03 and 04 449 of 449; 05 to 08 2,730 of 2,731. The one red is 02b's, which is not mine to read: `studentPass3GraderGaps2.test.mjs` is green before 02b and red from it on. Plain checks 17 of 17 on each, the acceptance audit among them.
- Breaks: 6 on the last cut, 5 red, the sixth changes no verdict. First load: 0 / 0 / 0.
- Tests edited on main: answerFormRules, answerFormKeyCheck, kGrading_pathSchoolBankSweep, responseInspectorReasons. They ask more than before, not less.
- 01, 02, 02b, 07 and 09 are not in this word.

**Answer forms 04: TAKE.** `slice-patches/answer-forms/04-...on-main-4c57c407.patch`, sha256 `3e361b9c0c8a`, tree `ab97140c8824` after 09 and 01 to 03 (`227bcac4fa86` on the cut before). Its switch is off.

- **Off:** 385,796 answers of mine marked as on 03, every word of the result the same; the built site is 03's byte for byte, 830 files; first load 0 / 0 / 0.
- **On, the lane's claim holds:** every answer that changes is marked exactly as the same value written plainly is marked today. 0 exceptions.
- Near tests 3,727 of 3,727; plain checks 17 of 17; seven breaks, all red.

**Track 3, `T-TEAMS-ONE-CARD-CHECK.patch`: TAKE.** sha256 `11ee8c791d71`, `claude/lane-polish-fixes-assignments-library` at `da66cc7d59`, base `d2941fbe7e47`, the end `aba2c5f81edc`, ledger 0. Tests only: one check of `newTeacherViewParityJourneys.mjs`. The old check is red on the step's end, the new one green 4 of 4; four breaks, all red.

**Not run by me:** any whole suite, emulator suite or other browser job. The lanes' whole suites on these ends are still owed.

## 2026-12-30 19:47 UTC: track 3's fifth step on the integrator's posted end, CONFIRMED

**CONFIRMED by program.** `claude/lane-polish-fixes-assignments-library` at `0ace1eeb76`, `slice-patches/track-3-fifth-step/`; base tree `ae1bfe9d3e2f294e4fde0387dac05e70faf25ea0`, end tree `88ea35479521a0e6f0ad2609bb72b120786979a4`. No line outside a ledger record differs from the cut I took (end `af1c704c6df7`), so that TAKE carries over.

- Both cuts built again by me from their files: all trees in both READMEs match, the four workflow patches' too. All 133 hashes hold.
- Patch by patch: 407 file changes, 12,150 added and removed lines outside the ledger, 0 differ.
- Where the lines land: of 313 files changed outside the ledger, 305 have the same base and the same end in both cuts; for the other 8, the read change merged onto the new base gives the new end exactly.
- Two ledger records differ: `CalculatorPanel.jsx` (0103) and `toolCapabilities.js` (SERVER-08), as the lane says. No box or reason that was on the base is lost.
- Ledger from main `23f5bdcca`: 0 on the base, step 2's end, after SERVER and at the end.
- Not run by me: any test on this end. The lane's runs on it are still going. The three first-load numbers on this end are the lane's to give.

## 2026-12-30 19:25 UTC: track 18's fourth cut, TAKE; track 17's third cut, my word stands

**Track 18, fourth cut: TAKE.** `claude/lane-t17-shared-graders` at `e1173e62b`, `slice-patches/t18-readiness-counts-fourth-cut/01-READINESS-COUNTS-FOURTH-CUT.patch`, sha256 `f2cd1acd2c07f70e83d1987a0b201c8062d4d8aaee3f16ecb637b61314599309`, base `ad2e1ba374aa`, tree `57c2cb29a0aa`. The third cut (`25c9c8cb3989`) was withdrawn before I read it, so there is no word on it.

- Both changes I asked for on the second cut are made: a tool shows only what it wrote itself, in the count, the clean-up and the undo; any other error is a fixed sentence and a code from a fixed list.
- Run by me: the ledger 0; the district-readiness emulator suite 34 of 34; near tests 131 of 131; plain checks 17 of 17; six breaks of mine, all red; a million made-up errors, none of which showed its words (a code of 0 to 16 is shown, as meant).
- No first-load change: nothing under `src/`, `functions/` or `public/`. Tests edited on the base: operatorToolConfirmProject, operatorToolDefaults and operatorToolPrivacy gain the tools' names.
- Not run: the whole suite on this tree (the lane's, still to come). Nothing was run against anything real.

**Track 17, third cut: TAKE stands.** The lane corrected its page: CI's planner names 102 jobs for the whole cut with 12w, most of them browser jobs, and none has been run. I ran none of them either. No patch changed. Whether the lane's comparison of the built site stands in their place is the lead's and the integrator's to rule. The lane's whole suite on `4cb8668577ad`: 25,600 tests, 0 failed, 2 skipped.

## 2026-12-30 18:04 UTC: track 17's third cut TAKE; track 18's second cut TAKE WITH CHANGES

claude/lane-t17-shared-graders at a0d5e3649, base ad2e1ba374aa. The server keeps a device's verdict: detail with the owner.

**Track 17**, slice-patches/lane-t17-shared-graders/third-cut, 01 to 12 and 12w, hashes as in its SHA256SUMS: TAKE. Loaded by nothing, so no switch is needed. 02 and 12w are the files another auditor took, and go together.

- Trees rebuilt by me: 2065edeb3f5a after 01, 7a9650784e8c after 12, 4cb8668577ad with 12w. Ledger 0.
- 120,000 made-up questions of my own, with plans and real translations: 91,132 compared with the screen, 0 differ; the rest are given no version, with a reason. Six breaks of the module, each red. Its own tests 35 of 35.
- Not run by me: the whole suite (the lane's is to come), and a browser.

**Track 18**, slice-patches/t18-readiness-counts-second-cut, sha256 84636475c77d424ae448c18ba25c9a8a96f77f5e7409de380804fd8b1d50bdbd, tree 525aa0179cb9: TAKE WITH CHANGES. The four changes its audit asked for are made and right. Two are owed, both on what an error may show on the screen; named to the lane and the lead by message.

- Run by me: district-readiness emulator suite 31 of 31; five breaks; 50 of 50 nearest tests; 17 of 17 plain checks; ledger 0. Nothing was run against anything real.
- Not run by me: the whole suite (running at the lane).

## 2026-12-30 17:45 UTC: track 3, the launch list's fifth step: the three joins and row 76, TAKE

slice-patches/track-3-fifth-step/ on claude/lane-polish-fixes-assignments-library. 133 hashes right. In place of slice-patches/track-sleek-look-on-launch-line/.

- Trees rebuilt by me: base c6e8e9b791d1; website end 856c258a5353; step 2 0d255d0ea0c8; after SERVER 69a725c721c2; the end af1c704c6df7. Ledger from 9c9f13f819e7: 0.
- 0052, SERVER-01 and SERVER-08 are the only files that differ outside the ledger from the form taken. Each is right; SERVER-08's test is stricter than before. My earlier word on the rest carries.
- T-ROW-76-20c, one word on My Math Path ("colors"), read now: TAKE, on the owner's yes it names. Two breaks of mine, both red.
- Run by me: 189 of 189 in the 23 files that name the joined lines, and row 76's four test files. The lane's whole suite on this tree: 26,405 of 26,407, 0 failed.
- Not run by me: emulator suites and browser jobs.

**Track 17's second cut** (4b1e0ceba): read by another auditor, who has the word on it. My own runs before I knew: trees and ledger right, 45,000 of 45,000 the same for nine kinds of question and pools; one more change for 12, sent to the lane and the lead.

## 2026-12-30 15:42 UTC: track 17, first read: two TAKE WITH CHANGES

The server keeps a device's verdict: detail with the owner. claude/lane-t17-shared-graders at 597a82f95, base ad2e1ba374aa.

| Patch | sha256 | Tree | Word |
| --- | --- | --- | --- |
| 01-SHOWN-VERSION-MODULE | 0fc0f446de787cfe01cca33adcee18c17b33d2af61ba177d715238ac5791f239 | c2ef50033a28 | TAKE WITH CHANGES, loaded by nothing |
| 02-COUNT-OF-VERDICTS-BY-KIND | 91bae3b5462812380f4ee06125529623911397b1316e594105fd98f41679eb74 | d6c31182bb92 | TAKE WITH CHANGES, not to be run yet |
| 02w-WORKFLOW | 23e88574bb5c7d638595c16c33471faa51c41bc790977b18ea49c0ec57f6c532 | 9457fe290996 | read right, the integrator's |

- Rebuilt by me, ledger 0. 46 of 46 nearest tests, 17 of 17 plain checks, the count's emulator suite 3 of 3. 40,000 made-up questions of my own through 01.
- The changes are named to the lane and the lead by message.
- Tests on main edited: operatorToolDefaults, one line added; 02w adds one to ciFirestoreSplit. Not weakened.
- Not run by me: the whole suite (the lane's is running), first load, the other emulator suites.

## 2026-12-30 09:53 UTC: track 3 on the launch line, one file cut again: TAKE

0052-0-VITE-THREE-SETTINGS.patch, sha256 f0988dd44d8b1bbb3be009d0051048f9459e886605a7a6160a27689c3f89b3f1, in place of f0842d1f3b7a, slice-patches/track-sleek-look-on-launch-line/ on claude/lane-polish-fixes-assignments-library at db3265f19c. vite.config.js is as read before; it now also edits one test of the launch line, firstLoadChunks.

- The lane's whole suite had one red there: the test counted one file group in every build. It now names the app's second group, holds the order, allows a harness none, and refuses a priority. As strict as before, and stricter on order.
- My word of this morning on f0842d1f3b7a missed it: my nearest tests are chosen from changed files under src, functions and scripts, and vite.config.js is at the root. The choice now takes the root's build files too.
- Trees rebuilt: on ef6131163379, full end 76475806cc95; on b094128cc, website end 3e585f64aa52, step 2 fcd18f39c50e, full end 04834baf7cde, ledger 0. firstLoadChunks and gradesDetailsWords, 17 of 17 there. The rest of the earlier word stands on these trees.

## 2026-12-30 09:23 UTC: track 3 cut again on the launch line: row 59 TAKE, Gate Rider and the other rows CONFIRMED

slice-patches/track-sleek-look-on-launch-line/ on claude/lane-polish-fixes-assignments-library at e0056f813d. All 132 hashes of its SHA256SUMS are right.

| Base | Website end | Step 2's end | Full end |
| --- | --- | --- | --- |
| 3dcca99e9a0a | 081eeb8a17ad | 5dfd33d9f276 | 03906f8da25b |
| 96a469fee9ce (tip b094128cc) | ca2c2dca8910 | 3626f2f704b2 | 828eee887aad |

- Rebuilt by me, ledger 0 on both full ends. Every line outside docs, base to full end, is the same on both.
- Row 59's part: TAKE, on the owner's yeses its README names. Read as new and right: 0026, 0052-0-VITE-THREE-SETTINGS, 0052, 0053, 0056, WORKFLOW-02. With 0053's old words put back, its fingerprint is the launch line's own.
- Gate Rider, SERVER-06 to 21, switch off: CONFIRMED, only ledger records differ. Rows 39, 30, 60, 583 and step 2: unchanged from the files their audits took.
- Run on 03906f8da25b: 13,740 of 13,740 nearest tests in 1,324 files, 17 of 17 plain checks, responseInspectorJourneys and learningProfileFitsPhone exit 0. First load, base to full end: 133,888 / 629,883 / 759,236 to 133,888 / 629,772 / 757,219.
- Not run by me: the whole suite, the emulator suites, CI's other browser jobs, and any test on 828eee887aad.

## 2026-12-30 01:01 UTC: track 3, a cure to one of row 59's own checks: TAKE

The-Learning-Profile-phone-check-carries-the-district-label.patch, sha256 9bcd0c3df242663f18cf8f0bcaade62c2deb0d8e92c47298b7d79979293c77a8, claude/lane-polish-fixes-assignments-library at 4b0d1e3015, base c7d76ab2144f. Tests only: learningProfileFitsPhone, one line and a comment. The line's website end 6b3a99816a7a becomes d15c80a92dc0, ledger 0. The check's own lesson had no district label, and the new base's lists ask by district; the app was right. Run by me: without it red, with it 188 checks, exit 0. Nothing is loosened. No test on main is edited, and row 59's TAKE stands with it.

## 2026-12-29 23:17 UTC: track 5 on the new base: a browser test's one line, and the new-district screens: TAKE

Base c7d76ab2144f, claude/lane-new-district-setup at 97594bab0 and 7eff40d79.

| Patch | sha256 | Tree | Word |
| --- | --- | --- | --- |
| REAL-RULES-STUDENT-ID-BOX.patch | 5b8824ff74ac4b7bb557c32d96a0f9ed6771268827fb189dcab57c2a74c479c9 | 8c1ca86d6314 | TAKE, tests only |
| DISTRICT-SCREENS.patch | 93b6c87aa15ca76227285cc736001c6b352aee4c45d3fda2775883fdd3b781ec | ed2fd7f8e2ca | TAKE, switched off |
| DISTRICT-SCREENS-VITE-CONFIG.patch, on the last | 512f8d9f443107dea4958f958bb4032bd92e3331075529520ddcff97b1819449 | 7c67c007133d | TAKE, switched off |

- The first edits one browser test on main, newClassJourney: the same box found by its label, still waited for until it is empty. Its emulator run, exit 0.
- The screens, against the form taken on 9c9f13f819e7: the base's own lines stand, and four of its new parts are not offered on this screen, each held by a test.
- Run by me: ledger 0; off, 830 built files, 0 differ; first load 138,273 / 663,040 / 789,205 before and after; 1,786 of 1,786 nearest tests; 17 of 17 plain checks; districtSetupJourneys, 102 checks, and districtAdminScreens, each exit 0.
- To mend in the next cut, before its switch goes on: the last line of "Set up your district" speaks of a class code; with set-up codes on there is none.
- Tests on main edited: the 15 named in the entries above, not weakened. Not run by me: the whole suite and CI's browser jobs.

## 2026-12-29 21:14 UTC: the coordinator's role design: TAKE, for the owner to read; the company sign-in design stands

claude/lane-company-sign-in-design at 1f3f3acff5fb.

| Page | sha256 | Word |
| --- | --- | --- |
| 2026-12-29-coordinator-role.md | 136567fac1e38254f5f0206618fe3363694f72b4491e8d2ecec558799e9bcf06 | TAKE, for the owner to read |
| 2026-12-29-company-sign-in.md | c93cf2ef1862e68939370f735b9be3f1de7756d9a230e816cf2feec05cb483b0 | the TAKE stands, in place of 4a37a00ef565 |

The three lines asked for are in and right. Before anything is built on the figures by lesson and by standard, their printing rules need an audit of their own; the page says so. Nothing of either design is built.

## 2026-12-29 21:13 UTC: row 59 (track 3) on the new base: TAKE as a whole; the two role designs, later text

Base c7d76ab2144f.

**Row 59**, slice-patches/track-sleek-look/ on claude/lane-polish-fixes-assignments-library at 4ee2e8f4f2, 82 files, hashes as in its README: TAKE as a whole, on the owner's yeses named there.

- Trees rebuilt by me: on track 2 after its 07 (963fba04c65b), 20c4d83509cd, eb64db1c6333, 1430d38a3b0a; with 08 and 09 (e5b67bb346d0), 5f27e09d141b, a7ae9501ace6, 20283d015529. Ledger 0 on both.
- Against the set taken on e621c17f0d0d: 0026 differs by one sentence in two versions; seven files in ledger records only; nothing dropped.
- 9,760 of 9,760 nearest tests in 843 files, 17 of 17 plain checks, on ed53cf905b14 (the same 82 on track 2's end of 20:46).
- First load, sign-in / student Home / teacher Home: base 138,273 / 663,040 / 789,205; under it 138,273 / 663,040 / 789,291; after 0082 138,273 / 663,029 / 787,360.
- Not run by me: the whole suite, the emulator suites, the browser jobs.

**Designs**, claude/lane-company-sign-in-design at 87203eeb202b:

| Page | sha256 | Word |
| --- | --- | --- |
| 2026-12-29-company-sign-in.md | 4a37a00ef565a680056b7b8d84f968d1988700971807705e331dac53fe028543 | the TAKE stands |
| 2026-12-29-coordinator-role.md | d087fafcf9ed6236b12bc619b5714ae0e0f4826b18b2d641982b7936d172a0c1 | NOT YET: a weekly total must leave out a lesson that is not shown; two small additions |

The one rule line both designs now share: the full rules suite on c7d76ab2144f with it, 612 of 612.

## 2026-12-29 20:44 UTC: the coordinator's role design (Q689): NOT YET; and one change to the company sign-in design before it is built

docs/plans/2026-12-29-coordinator-role.md, sha256 bb5b8a5e0fd322f38219ad8afa8165239ffbacee6a09a439d4645c9d0382134f, claude/lane-company-sign-in-design at ef9c0bb86c47. Read against 9c9f13f819e7. Its base is right and it answers what Q689 asks.

- Its rule line does what it says: tried in the emulator, 14,320 tries with the district rules on and again off, none let in.
- Together with the company design's two lines it is too heavy: rules suite 589 of 590, two of the fullest saves past the 850 of 1,000 the tests allow. With the company design's two lines alone, a demo sign-in's own fullest saves pass 850 too. One label in place of the three conditions was tried and keeps every answer and the margin; the full rules suite was not run on that wording.
- So the company sign-in design's TAKE (3023c61e0f14) stands for the owner's reading, and its rows R1 and R3 must change before anyone builds.
- To correct in the coordinator's design: names typed by teachers into class names and lesson titles; when the figures by standard and by lesson are counted; one word for every figure not shown; what the finished-work figure counts; a coordinator's lesson once a teacher has changed it. The rest is with the lead.

## 2026-12-29 18:42 UTC: the company sign-in design, later text: the TAKE stands

docs/plans/2026-12-29-company-sign-in.md, sha256 3023c61e0f14abeec6526548d1ec059e9a56e6a85cea96e836114e42e8e2fcf5, claude/lane-company-sign-in-design at 12212b1c3032, in place of 77040d95cf0a. Two lines differ: the status, and the result of my emulator run with what is still to run. Both are true as written.

## 2026-12-29 18:41 UTC: setting up a new district, second cut: TAKE, switched off; the company sign-in design: TAKE for the owner to read

On 9c9f13f819e7. claude/lane-new-district-setup at f01ed4a6ed02; claude/lane-company-sign-in-design at 596f0de9b455.

| What | sha256 | Tree | Word |
| --- | --- | --- | --- |
| DISTRICT-ADMIN-SCREENS-2.patch, on the two walk patches (436be588657b) | 024a29f2ff4386269ca05cb0c8a7d78691181cc5cee393e7dcf56cfdbfbe73ad | c570b98cf924 | TAKE, switched off |
| DISTRICT-SETUP-SCREENS-2.patch, on the last | 292d255af56caaa077196f1320ccbde3190396ee743432f8d88f9c810c06d8f9 | c2584f456f22 | TAKE, switched off |
| DISTRICT-SETUP-SCREENS.patch, first form, on DISTRICT-ADMIN-SCREENS 9d58940b0fe1 | 7f1a3a746bc7702caab70c499a8361f3914e60e1621729ba1bc3dd58f48d6f6f | 90c75d9954a2 | READ RIGHT, only if the walk patches do not land |
| docs/plans/2026-12-29-new-district-setup.md | | | TAKE, for the owner to read |
| docs/plans/2026-12-29-company-sign-in.md | 77040d95cf0a50f8183f9aee215a0f0c821e2718440b2367eaf1d580c9ec54b7 | | TAKE, for the owner to read (its first form 1e5b9967394c was NOT YET) |

- The form to land goes in one pull request, after the two walk patches are on main. All four together fail the ledger.
- Run by me on it: ledger 0; off, 830 built files, 0 differ; 1,745 of 1,745 nearest tests; 17 of 17 plain checks; districtSetupJourneys, 102 checks, and districtAdminScreens, each exit 0.
- Both mends are right: a list that could not be loaded is not called empty, and a student is moved to a class, never out of every class.
- Not run by me: the whole unit suite and CI's browser jobs. The server's part is not written.
- One more test on main edited than before: newTeacherViewFirstHour, which follows the Home button's new condition. Not weakened.
- The company sign-in design: its two rule lines were tried in the emulator and did what the design says; the rules suite with them, 590 of 590. Nothing of it is built. Detail with the lead.

## 2026-12-29 17:58 UTC: setting up a new district: the first patch TAKE (switched off), the second NOT YET, the design NOT YET

claude/lane-new-district-setup at 7cb10a73e, on 9c9f13f819e7.

| What | sha256 | Tree | Word |
| --- | --- | --- | --- |
| DISTRICT-ADMIN-SCREENS.patch | 9d58940b0fe1717e2f6fe403ece82b537ef7896df959f2dfbc943e0c02ed171f | 8928132ad854 | TAKE, switched off |
| DISTRICT-SETUP-SCREENS.patch, on the first | b5d0bd5fa85d66a0ed3636fc3be96a342a08fe36ca7779ba5531cb21e6f71d01 | f4d96fc65f9c | NOT YET, two mends |
| docs/plans/2026-12-29-new-district-setup.md | | | NOT YET, detail with the lead |

- Run by me: with both switches off, 830 built files, 0 differ from the base. Ledger 0 from the base in one step; the second patch's ledger fails when measured from the first alone, so both go in one pull request. 1,740 of 1,740 nearest tests, 17 of 17 plain checks. The lane's browser journey, 72 checks, exit 0.
- Not run by me: the whole unit suite, districtAdminScreens.mjs and CI's browser jobs. The server is not proven by anyone: its part is not written, and three answers in the browser check are stand-ins.
- Mend 1: when the lists fail to load, a district full of people is told it has none and is asked to start setting up.
- Mend 2: a student put in "No class" leaves the administrator's list, and the sentence saying who can still see them is not true for a second district.
- Design: it must follow the owner's answer to Q686, and name the student account ids a new district needs before its first student. The rest is with the lead.
- Tests on main edited: the first patch, adminTabList, administrationPlainWords, appShellSplit, districtSettings, firstLoadTeacherHeadroom, firstLoadTeacherHome, firstLoadTeacherWorkspace, phase8DemoAdminPractice, studentAccountMergeUiWiring, teacherHomeStudentIdentity, teacherIdentityArchitecture, teacherLargeTextAndTargets, teacherMainLandmark; the second, pastedRosterSwitch. Moved text, none weakened. Two harness helpers gain lines.

## 2026-12-28 02:00 UTC: the settings guard, cut again on main e621c17f0d0d: the TAKE stands, on the owner's yes

SETTINGS-NOT-SAVED-OVER.patch, sha256 1215e034a5bf0fbbe326d252572e7ec5f9e80768d26db66ca138536303313f3d, claude/lane-empty-loading-error-states at ab6ac2c716, in place of 4cebbb979b4f. Tree 965747edf1a8 on main, a3c75cd59c7d on the fourth set's end tree d7fe73f8391b. Rebuilt by me, ledger 0 on both. One ledger file differs and no line of code, test or note. Its journey 4 of 4, 179 of 179 nearest tests, 17 of 17 plain checks. The settings guard: detail with the owner.

## 2026-12-28 01:47 UTC: Recovery O80, new cut on main e621c17f0d0d: the TAKE stands

claude/lane-recovery-turn-in-build at 0ee612697dbb, slice-patches/on-main-e621c17f0/O80-recovery-unsaved-answer.patch, sha256 b835aa88756ab55ef7d7ab55fe18ab2d36e8ab9a5a9375397f7a7a77c40ec7d6, in place of 68f3bab9b949. Tree 51194ff7de6d on main, b12b8277eb22 on the fourth set's end tree d7fe73f8391b. Rebuilt by me, ledger 0.

- One place moved in QuestionEngine.jsx, beside a new option of main's. No added or removed line differs.
- Main now writes on each answer which question it was typed on. That mark is not saved with a Recovery's answer: only the answer's own fields are read. Read in the code and tried.
- With its test-only patch and the phone patch on top (f0b546937ce9): recoveryDraftCrossDeviceJourneys, 160 checks, no failure.
- 913 of 913 of its nearest tests in 63 files, 17 of 17 plain checks. The wider near run is the lane's.

## 2026-12-28 01:31 UTC: Gate Rider lane's five patches on the fourth set's end tree d7fe73f8391b: the words stand

claude/lane-build-gate-rider at 6a8f544f18. Each rebuilt by me alone on that tree (main e621c17f0d0d), ledger 0. All wait for the owner's yes.

| Patch | sha256 | Tree |
| --- | --- | --- |
| A-LESSON-TWO-TEACHERS-SHARE, new cut | e84d15021070df8da99ca3f2eb4eae6173af6f51af217cc45496df1f75ef87e8 | 89ba5b80dde0 |
| NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS | 3a112228179f | 9b0cd2a7a63e |
| QUESTIONS-KEPT-CLOSED-IN-CLASS | 20909417ab59 | ae845f1e15d1 |
| TOP-BAR-FOLLOWS-ITS-OWN-WIDTH | dc93437f9f2e | 9c214f6b50a6 |
| GRADEBOOK-ROWS-ON-A-TABLET, by itself | 04cf5b94b440 | d523fb29ddca |

Only the first is a new file, against 3c740599bb19: the place of its ledger records moved. No added or removed line differs. 258 of 258 of its nearest tests, 17 of 17 plain checks. No test was run again for the other four.

## 2026-12-28 01:21 UTC: ON MAIN e621c17f0d0d (#1024): the fourth set, TAKE AS A WHOLE stands; one fault on main told to the lead

**The fourth set.** claude/lane-polish-fixes-assignments-library at 5c77b487bb, slice-patches/fourth-set-on-main-e621c17f/, 82 files. End tree d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74, rebuilt by me, ledger 0. The tree f80367512598 is void.

- Against the 82 taken on 7205e19b49f0: ledger records in 0039 and 0052, and one assertion in 0060 (gradeExportReasonWords.test.mjs), which follows a line main changed. Read; not looser.
- Six code files are changed by main and by the set. Read side by side: the changes stand apart.
- 2,731 tests in 271 files on f80367512598: 2,730 pass, the one red being that assertion, mended in the end tree (25 of 25 there). Emulator groups callable-boundaries 155 of 155 and challenge-finish 874 of 874. The whole unit suite and the browser jobs are the finisher's.

**On main, not the set's:** since b1f0f3d2eb, a student whose only work on a closed lesson is a Recovery is told on the TEAMS card that the other parts are "Turned in, not in TEAMS yet". They were not turned in, and the estimate leaves them out. The grades sent to TEAMS are right. Told to the lanes lead for the integrator.

## 2026-12-26 23:29 UTC: two files of ledger records, READ RIGHT for one case only

Both are needed only if their patch lands in one pull request with the fourth set (88e52fb3442d on main 7205e19b49f0). Then the ledger from main is 0 with the file and 1 without. If the set merges first, leave the file out: from the set's end tree it is 1 with it and 0 without. No line of code or test is in either; each joins two records into one and keeps both reasons.

| Lane and file | sha256 | Goes after |
| --- | --- | --- |
| Recovery, RECORDS-ONLY-join-AFTER-gradebook-words | 8e9869c84dac5dd586a4f8fb0520079126de37c5143050d18b83e4f396956d54 | gradebook words 2e9e88b2423e; tree 0ee143c35818 |
| Gate Rider lane, LEDGER-JOIN-IF-ONE-PULL-REQUEST-WITH-THE-FOURTH-SET | 4c8d4ca76c1f897f4c3325212243768ecc24d58ac21527d851fe4d9533799668 | gradebook rows 04cf5b94b440; tree 5c8d0c1a7ff6 |

## 2026-12-26 23:06 UTC: ON THE NEW MAIN 7205e19b49f0 (#869): the fourth set, TAKE AS A WHOLE stands; the coordinator reports lane's files stand

**The fourth set.** claude/lane-polish-fixes-assignments-library at a6d6a54bd4, slice-patches/fourth-set-on-main-7205e19b/, 82 files. End tree 88e52fb3442db37673e00ba451399255ea9bb9a7, rebuilt by me, ledger 0. No added or removed line differs from the 82 I took on f92c3c2183ee.

- #869 changes five server files and no screen. No line the set adds reads or compares a district label. The set makes no new record and no settings write; its one server write updates a lesson that exists, inside main's district wrapper.
- 2,467 of 2,467 tests in 236 files, testsAffected.test.mjs among them; emulator groups callable-boundaries 154 of 154 and challenge-finish 865 of 865. The whole unit suite is the finisher's. The other emulator groups and the browser jobs were not run by me on this tree.

**Coordinator reports lane,** same bytes, rebuilt on that end tree, ledger 0. The words of 26 December, 15:30 UTC stand; all wait for the owner's yes. No test was run again.

| Patch | sha256 | Tree |
| --- | --- | --- |
| READINESS-FITS-A-MIDDLE-SCHOOL | dbe188670211 | 71b6c0034511 |
| SECOND-SCHOOL-TRUE-WORDS | a4977d88016b | c38d8cff601b; both b7db1c59080b |
| DEMO-STUDENTS-ON-A-PHONE | 09ae18d5d172 | 739160f80c4b |
| SUPPORTS-HISTORY-WORDS | 30ff7866a0dc | 68eb002ac3b0 |
| SEARCH-BOX-WITH-LARGE-TEXT | 9936680eb450 | 3eb0756940e7 |
| READINESS-GROUP-NOT-WORKED-OUT, after READINESS-BASELINE-SAID-ONCE | 0872affcc054 | 106c5d4b4391 |
| SECOND-SCHOOL-PAIR-RECORDS-JOIN, records only | 6ac334bd47ad1624e9f23d7b828f7294db2303b15752de4170dc96906f5123d6 | 2324f8852584 |

The last one is READ RIGHT only for one pull request with the fourth set. If the set merges first, it must be left out.

## 2026-12-26 18:32 UTC: gradebook rows on a tablet, last cut: TAKE on the owner's yes

Takes the place of every form in the two entries below. claude/lane-build-gate-rider at bce1a4b549, on a03ea60b50c3, rebuilt by me, ledger 0.

| Form | sha256 | Tree |
| --- | --- | --- |
| By itself | 04cf5b94b440c42c498df5630941864549399d6150d253669e212c1d79ea1eba | 06fd296d1b17 |
| After the top bar patch | e1e1e3bc7d155952d389a907d4b3036b051bcd4c1792df7a09ab7d5da3533c1d | 081f3e735c65 |

- What differs: at 1024 wide and less the shorter row comes only at the usual text size. So the table slides no further than today at any of twelve widths and seven text sizes.
- The list is nowhere longer at the usual text size or a larger one. With text smaller than usual (90%) it is longer at 1180 and 1200 wide: 1,493 to 1,630 pixels for 26 students. Not a stop.
- 155 of 155 tests of the new teacher view and the ledger, 17 of 17 plain checks, gradeRows 4 of 4.
- **Corrected.** At 1024 wide and less the page's own text size is 100%, not 112.5% as on a laptop, and my script did not allow for it. What I called 110% there was about 124%.

## 2026-12-26 17:49 UTC: gradebook rows on a tablet, new cut: TAKE on the owner's yes

Takes the place of both forms in the entry below. claude/lane-build-gate-rider at 410e928ba9, on a03ea60b50c3, rebuilt by me, ledger 0.

| Form | sha256 | Tree |
| --- | --- | --- |
| By itself | a57dfba458f7d06a15903f0eb62cb434ba9ccf59fd47b2057b7f6048ac5fef9f | 4a7873291d9d |
| After the top bar patch | 939fe910fab48ad0abe7cf7ae1f65b098313e07ce09f2872d0f7904ee51801eb | 4f373e3d1e22 |

One number changed: the rule ends at 1200 wide, not 1240. From 1201 up everything is as today, so the longer list at 1220 and 1240 is gone. gradeRows 4 of 4, 17 of 17 plain checks; the near tests are carried over from the first cut.

## 2026-12-26 17:42 UTC: gradebook rows on a tablet: TAKE on the owner's yes

Gate Rider lane, slice-patches/new-teacher-view/, claude/lane-build-gate-rider at 59c5f2c512, on the fourth set's end tree a03ea60b50c3. Rebuilt by me, ledger 0.

| Form | sha256 | Tree |
| --- | --- | --- |
| By itself | 60bebfa67a39893787582283a3d328673161aed8c37c06103761a15d9ac9c5bb | ec47d62e4795 |
| After the top bar patch | ee83c1b135e0ab5080ac74ced590e4bce53e784c79502a96424a953c5a23c50f | c384b01df518 |

- 273 of 273 near tests, 17 of 17 plain checks, gradeRows and barRoom 8 of 8. No existing check is edited.
- Measured with 26 students at 16 widths: at 820 wide a plain row goes from 83 to 59 pixels. Below 761 and from 1241 up nothing moves.
- The lane's page says a student takes three lines today from 761 to 1240 wide. That holds to about 1100. At 1220 and 1240 the list gets slightly longer, 58 and 87 pixels in all. Told to the lane and the lead for the owner's question.

## 2026-12-26 17:12 UTC: the empty-states patches, third to sixth cut again: TAKE on the owner's yes

claude/lane-empty-loading-error-states at 4441a24573, on the same base as the entry below, with the guard and the journey unchanged. Rebuilt by me; end tree 6692eb952d52.

| Patch | sha256 | Tree after | What moved |
| --- | --- | --- | --- |
| NOT-READ-IS-NOT-NONE | 1fa658fe81c033b0685d4b12f986eee01b5fc855c7e1b5ba2bb8aae7e2392ef7 | f16c6bc462c6 | records |
| STUDENT-NOT-READ-IS-NOT-NONE | 4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000 | 45daac573867 | one line of code and one assertion, read |
| REFUSED-SAVES-SAID-PLAINLY | 9a2f60494c0402fd5112d87df857f6e46722b04e1f438245414a15d449a60b14 | 9d9f089241b4 | records |
| EMPTY-SCHOOL-SENTENCES | c53cd9eb2932415d97ed8ac94ee247a6f1617a9aef04dcc28097ee5e4f2b0f7a | 6692eb952d52 | records |

- Home and Grades now say the same to every student with no class record.
- **These are for after the fourth set has merged:** ledger 0 at the end from a03ea60b50c3, red from main f92c3c2183ee. The cuts of the entry below are for one pull request with the set, and lack the new line.
- 673 of 673 tests of the grade screen, the lane's student test and the ledger; 17 of 17 plain checks. The full near run was not repeated.

## 2026-12-26 17:01 UTC: the empty-states patches, cut for after the fourth set: TAKE on the owner's yes, each and as a whole

claude/lane-empty-loading-error-states at 5cfff318f9, on the fourth set's end tree a03ea60b50c3 with the goal lane's two patches on it (7af51d92b38c). Rebuilt by me in this order; end tree d904719d4bab.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| SETTINGS-NOT-SAVED-OVER (detail with the owner) | 4cebbb979b4f2ab57f4f02a637fc39335e3dcbffc5041590a677143423112211 | 80463124a6a6 |
| WEEKLY-GOAL-JOURNEY, a test only | 3c5eb8064dee59d0b1849b376533aa1ddfb2ae6d190f83e8ba911354d8cc66a8 | 06be18636ce3 |
| NOT-READ-IS-NOT-NONE | 254c5a3319b10cff758337d1a6ca47e040edf89e68762813668335b17266b943 | c9fe3decc961 |
| STUDENT-NOT-READ-IS-NOT-NONE | 303466b0734012fcf5920d051841b8dc4cd6d5bcdcffb94c7b4a65f3d4477891 | db8d438280ad |
| REFUSED-SAVES-SAID-PLAINLY | 1ce7b080e60f97d0506dd1fbe7d8386bf85263f9d534934a16e03d98e22d32b8 | 095ba2143560 |
| EMPTY-SCHOOL-SENTENCES | 17d76aa318e978c8ea600ee68259e2db2153259f94a7597d1b31384584980b52 | d904719d4bab |

- **The ledger depends on how they land.** From main f92c3c2183ee it is 0 at every step. From the fourth set's end tree it is red: 4 hunks with no box, in the third, fifth and sixth. If the fourth set merges first, those records must be cut again. No code changes with it.
- Against the cuts of 25 December, only two files differ in code: one joined line in the third, read, and new code in the fourth, read line by line. A student in no class reads the same sentence on the new Home and in Grades.
- Small, not a stop: for a student with a period and no class record, Home and Grades still say it differently.
- 3,827 of 3,827 near tests, 17 of 17 plain checks, newStudentViewScreens whole, seven journeys 14 of 14. One existing test is edited, teamsSyncPanel.test.mjs, and it is stricter. The lane's eight browser jobs were not repeated by me.

## 2026-12-26 16:04 UTC: the top bar follows its own width: TAKE on the owner's yes

Gate Rider lane, slice-patches/new-teacher-view/TOP-BAR-FOLLOWS-ITS-OWN-WIDTH.patch, sha256 dc93437f9f2e7231514a625cf1af8627f3eacdb522b8a513d9cd11d50d0bb94c, tree 3b3ea27f18cf on the fourth set's end tree a03ea60b50c3, rebuilt by me, ledger 0.

- 273 of 273 near tests, 17 of 17 plain checks, its journey and tabInSight 8 of 8. No existing check is edited.
- Measured before and after: at ordinary text nothing moves at 1280, 1366 and 1536. The account menu stays where it was.
- The second line comes sooner than the lane's page says: at 110% text on 1280 and 1366, where Grading's tabs had fitted on one. The bar goes from 73 to 113 pixels. Told to the lane and the lead for the owner's question.
- Limit: at 150% and 200% text the bar is higher (119 and 145) than the 116 kept clear for Tab. Today the gap is larger.

## 2026-12-26 15:45 UTC: the settings guard, cut again on main: TAKE on the owner's yes

SETTINGS-NOT-SAVED-OVER.patch, sha256 4cebbb979b4f2ab57f4f02a637fc39335e3dcbffc5041590a677143423112211, claude/lane-empty-loading-error-states at 90a25ef79c. Tree fdd73ad447ee on main f92c3c2183ee, 6d46f35f64ab on the fourth set's end tree a03ea60b50c3. Rebuilt by me, ledger 0 on both. No line of code, test or note differs from the form I took. 1,392 of 1,392 near tests, 17 of 17 plain checks, its journey 4 of 4. The settings guard: detail with the owner.

## 2026-12-26 15:30 UTC: ON MAIN f92c3c2183ee: THE FOURTH SET TAKE AS A WHOLE; nineteen small patches read on its end tree

**The fourth set.** claude/lane-polish-fixes-assignments-library at 2ded8493f9, slice-patches/fourth-set-on-main/, 82 commits on main f92c3c2183ee (tree ad62c9cc72ec). End tree a03ea60b50c375b462d625d2dcf92d77ac0adfd1, rebuilt by me, ledger 0 in one step. **TAKE AS A WHOLE.** Its browser jobs are the finisher's; I did not run them.

- By script, each file adds and takes away the lines of its source, but for three, each read: 50 (a check moves to another job), 59 (one pinned fingerprint moves with an approved label: I made the output on both trees, and with the old words back it is main's byte for byte), 42 (one browser line looks for the heading the commit writes).
- It edits existing tests under tests/platform and tests/integration. Every changed line was read: expectations move with approved words or new behavior, none is loosened.
- On 25d7b23ae8eb, which differs in one browser file: platform 24,922 pass and 2 skipped of 24,924, tools 2,201 of 2,201, two emulator groups 154 and 864, none red. The other 37 emulator groups passed on 4bdbfb0cdd36, before main moved, and were not run again.
- testsAffected.test.mjs is green in a clone with full history, on the bare base and on the set.

**Small patches, each alone on a03ea60b50c3, ledger 0.** All but MASTERY-BAND and READINESS-GROUP-NOT-WORKED-OUT were also run in one stack: 6,616 of 6,616 near tests, 17 of 17 plain checks. "The yes" is the owner's.

| Lane and patch | sha256 | Tree | Word |
| --- | --- | --- | --- |
| Goal, WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS | e3b380449bdf | 5f180e1ebf40 | TAKE |
| Goal, WEEKLY-PATH-NO-EMPTY-CHOICE, on it | fe3984b095ae | 7af51d92b38c | TAKE |
| Gate Rider lane, NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS | 3a112228179f | ab1f885b5323 | TAKE on the yes |
| Gate Rider lane, A-LESSON-TWO-TEACHERS-SHARE | 3c740599bb19 | 3e802e2ff9db | TAKE on the yes |
| Gate Rider lane, QUESTIONS-KEPT-CLOSED-IN-CLASS | 20909417ab59 | a322bbb6417d | TAKE on the yes |
| Recovery, O80 | 68f3bab9b949 | 4cee01c679f2 | records only; the TAKE stands |
| Recovery, fits a phone, after O80 and its test | 287a6581a866 | c7bd72621dba | records only; stands |
| Recovery, plain words | b5184399d9fa | 98a7a9780124 | records only; stands |
| Recovery, gradebook words | 2e9e88b2423e | ab399aaa7518 | one line joined by hand, read; stands |
| Recovery, Export again stays | 169596f2d0ad | d6c7c0f11652 | TAKE on the yes |
| Coordinator reports, SECOND-SCHOOL-TRUE-WORDS | a4977d88016b | d728133df5ab | stands |
| Coordinator reports, READINESS-FITS-A-MIDDLE-SCHOOL | dbe188670211 | 5fa4945cd848 | joined by hand, read; stands |
| Coordinator reports, DEMO-STUDENTS-ON-A-PHONE | 09ae18d5d172 | ebd87a5960b8 | TAKE on the yes |
| Coordinator reports, SUPPORTS-HISTORY-WORDS | 30ff7866a0dc | ffe0ce0ae8fd | TAKE on the yes |
| Coordinator reports, SEARCH-BOX-WITH-LARGE-TEXT | 9936680eb450 | 6dce6e142578 | TAKE on the yes |
| Coordinator reports, READINESS-GROUP-NOT-WORKED-OUT | 0872affcc054 | cbd0d2d740cb | TAKE on the yes |
| Coordinator walk, STUDENT-RECORDS-IN-WORDS | 6a7394299bad | 013bac80315e | records only; stands |
| Coordinator walk, CASE-REVIEW-READS-CLEAR | 1f59dbc74b7f | 5ce2901e3b9b | records only; stands |
| Coordinator walk, MASTERY-BAND-NEEDS-WORK | 4fc23c8c3ffe | dd835b0d4eb8 | records only; stands |

**Row 40 against row 437.** Two patches cured one fault in the same lines of WeeklyPathControls.jsx. Driven with two classes: both keep each class's goal its own, but the first form of 437 left a refused choice on the screen. I ruled for row 40's screen code under 437's number. That is the form above; row 40, 3fc288f28262, is withdrawn.

**Said before, on 1d0c8fcc1c88 (25 December, 22:50 to 23:01 UTC):** teacher-view walk set 1, 200d031e3947, tree c864f1931b21, TAKE; it is commit 31 of the fourth set. Set 2, ec95d5bfa16c, tree 32431b8a81ea, TAKE on the yes. The settings guard, b1689f4a11a3, tree 2d5914c56a68, TAKE on the yes: detail with the owner. It must be cut again on main.

## 2026-12-25 22:35 UTC: SET D TAKE as a whole; Recovery's phone patch, two coordinator-walk patches and the shared lesson TAKE on the yes

Bases: 92c7fee40ce2 (tree 4332f4695177), then #1014 at 28507a816231 (tree 5510b7af0109) and at its newer head a76f6c2ec6d0 (tree 696029594ccb), which adds seven lines of one browser journey. Every tree was rebuilt by me; ledger 0 in one step from the base. "The yes" is the owner's, as the lanes lead's page records it.

| What | sha256 or commit | Tree | Word |
| --- | --- | --- | --- |
| Set D, Gate Rider switched off, 17 commits, slice-patches/set-d-second | 0f1d5b929d | a198236798d2 on 28507a816231; 65e516dceda9 on a76f6c2ec6d0 | TAKE AS A WHOLE; the lane's browser jobs were still running |
| Recovery, fits a phone, third form, after O80 and its test-only patch | 9b9528bceda6b06083b9d59a18bc5666aa3485ef635cc63d4a2b7b114feaf82c | 792c2f0e0348 on 28507a816231; 127301c695f1 on a76f6c2ec6d0 | TAKE on the yes |
| Gate Rider lane, A-LESSON-TWO-TEACHERS-SHARE, new form | 547e6974ee45fa117e725c5df11ef27be82fde47841e53b7844f4e34dd442668 | add3f47dd7eb on 92c7fee40ce2 | TAKE on the yes |
| Coordinator walk, STUDENT-RECORDS-IN-WORDS | c79f56c709643a0ae96d3a54cd47da0eccf48b9a45aac160f9e585a8678427c3 | 1271cc0839c9 on 92c7fee40ce2 | TAKE |
| Coordinator walk, ADMINISTRATION-SAYS-WHAT-HAPPENED, after TEACHER-ACCOUNTS-FIRST and ADMINISTRATION-READS-LEFT | 11afe234df54d855807d5f094c4fa82381ec310906a5c1ec2edb08cb672845f4 | fb86c61acadd on 92c7fee40ce2 | TAKE on the yes |

- **Set D.** 4,490 of 4,490 near tests. With the switch off the built site is the base's, byte for byte, 824 files. The new blank-answer rule is right: the track as the question opened it spends no try. Its emulator tests and browser jobs were not run by me on this form. It adds lines to one test and two test helpers on main and takes none away: forcedColorsStylesheet.test.mjs, fixtures/toolDraftScenes.mjs, helpers/toolDraftRender.mjs. (This line first said, wrongly, that it edits none.)
- **The phone patch.** The first form carried a stray file and is void. The second turned an existing test red, actionBarFocusReveal.test.mjs, and is void. The third mends it with no test edited: 3,378 of 3,378 near tests, its journeys 6 of 6 at 1366x768 and 390x844. A graph with six answers keeps "Save answer" on the screen at 390x844 and 320x568. Not tested by me: a table question, and tall questions in the new student view.
- **The shared lesson.** Both small points of 20:56 are mended. 1,479 of 1,479 near tests; its browser journeys were run on the first form only.
- **The coordinator walk.** Its first seven together on 92c7fee40ce2 give 8c90a630e0bd, 1,203 of 1,203 near tests. The eighth's first form, cdc1a208fc8f, is void; the form above has 468 of 468.

## 2026-12-25 20:56 UTC: A lesson two teachers share: TAKE on the owner's yes

Gate Rider lane, slice-patches/co-teacher/A-LESSON-TWO-TEACHERS-SHARE.patch, sha256 9550c4615dd43b531143e40bd1efdcc2c53332dac67f82e9e7fac8bcbe0e0459, rebuilt by me on 92c7fee40ce2: tree 00ced8629a38, ledger 0.

- C1 to C15 of its journeys pass on that tree; C13, C14 and C15 are red without it. 1,479 of 1,479 near tests, 17 of 17 plain checks. No existing check is loosened.
- The server changes one sentence, in functions/functionsCommon.js. Who is refused is the same.
- Two small things, not a stop: a class with no teacher of record is said to be taught by another teacher; and Grades can open a teacher's own archived class before the active one, as on main.

Waiting: set D, in its new form on this base.

## 2026-12-25 20:37 UTC: ON THE SECOND JOINED SET 92c7fee40ce2: SET B TAKE as a whole; the settings guard TAKE; two small patches of the coordinator reports lane

Bases: 3ddc815015ae and 6a770f227557 (#1013), then 92c7fee40ce2 (tree 4332f4695177). Every tree below was rebuilt by me. Ledger 0 in one step from the base, unless said. Browser runs were sealed. "The yes" is the owner's, as the lanes lead's page records it.

| What | sha256 or commit | Tree on 92c7fee40ce2 | Word |
| --- | --- | --- | --- |
| Set B, 50 commits, slice-patches/set-b-on-92c7fee | 4a284b1daa | e52967820af1 | TAKE AS A WHOLE |
| Empty states 1, SETTINGS-NOT-SAVED-OVER | 0902610f4948959cc7b0aeb02318758f09792c2c9bc8d8d73a29264ea4058023 | 18bb7efc1074 | TAKE, first. The settings guard: detail with the owner |
| Empty states 2, WEEKLY-GOAL-OF-ITS-CLASS | 3fc288f28262faddfaeae70c363a0bd5b11c8f9ce9188441f51352773b3650b9 | 859445888e42 | TAKE, second |
| Empty states 3, NOT-READ-IS-NOT-NONE | 183ff53f3671781fffd9ff801b6442cfb2138d4d053cffbb1f72a9aed2f618cb | a2b42c01b632 | READ RIGHT |
| Empty states 4, STUDENT-NOT-READ-IS-NOT-NONE | 66d75be4cb49e7d22e88f71228597aeecd7b10647ae3ff364cecb63eedb46243 | 356b19573804 | READ RIGHT |
| Empty states 5, REFUSED-SAVES-SAID-PLAINLY | ed1808b36700f49b6d8d9df6e89e24f8bffcea34306449881cda5b3bcc24fede | 10a6357f40cb | READ RIGHT |
| Empty states 6, EMPTY-SCHOOL-SENTENCES | d98a39534c58eae6edcc271b7c409b658b60a2ee6b19f5e653e5dddde8b73c96 | f3fa15bcb162 | READ RIGHT |
| Coordinator reports, SECOND-SCHOOL-TRUE-WORDS | dd827b9b89df384c4ae1db4270da5e578481bb0620d51295a5b913c62e923336 | bfce9df38671 on 3ddc815015ae | TAKE on the yes |
| Coordinator reports, READINESS-FITS-A-MIDDLE-SCHOOL, on it | 2d924d54173b8d3aec229d4b82d66c6999e8c565ff5cd14667f4ce1b9a6d9bae | 4309adf369b9 on 3ddc815015ae | TAKE on the yes |
| Coordinator walk, CASE-REVIEW-READS-CLEAR | 23b35026aa0efe0cf06f2256b9b79a04ce36a9678ef2d5c102b4eaa616e07797 | 2a0a8193faa5 on 3ddc815015ae | records only; the TAKE stands |
| Coordinator walk, MASTERY-BAND-NEEDS-WORK | 5c8359549069fc38f763390fe8e45f43afe807a49087d4edfb117acf1a4e1b10 | in the seven, 0ecbf0c6ab49 | records only; the TAKE stands |
| Coordinator walk, ADMINISTRATION-READS-LEFT | 78b82f9ca593263643ce8ff1ba3bc578693ae61f92bdd912d3bbecf183ceece4 | in the seven, 0ecbf0c6ab49 | records only; the TAKE stands |
| Teacher-view walk, set 3, on main 6542e086487e | 447e5bef5509c4ba7a2fbdf2b0b94713e6817f91b5389c4f9ed12eb8c4021ab9 | 3fbb6358afbc there | TAKE; the form f6c531e91b6e is void |

**Set B.** By script, every commit's code, test and note lines equal its source patch's. The whole platform suite and tests/tools ran on its form of 18:44, on 3ddc815015ae: 26,005 pass, no real failure. On this base 4,010 of 4,011 near tests; the one red is the base's.

**The base is red in two test files.** answerKeyAnswersEveryQuestion.test.mjs and worksheetPrintsCards.test.mjs count the built-in lessons, and commit 4c5d09c6e6 takes two lesson files out. Both are red on the bare base. Told to the lanes lead for the integrator.

**SECOND-SCHOOL.** I compared the engine before and after on 300 made-up students in five courses: 14,220 offered skills and 1,200 sessions, the same order, scores, timing and levels. Only the words differ.

**Corrected.** I passed the settings guard's cut 1454c2871219 before my near tests on that base had ended. refusedInWords.test.mjs was red with it: one comparison of an error's text, which nobody sees. I withdrew the word, the lane mended it, and the form above has every near test ended: 1,354 of 1,355, the one red the base's.

**Not mine any more:** the teacher-view walk's set 4 and Recovery's row 177 went to the worksheet audit. Set D (Gate Rider) is being cut again on this base; I wait for it.

## 2026-12-25 18:06 UTC: teacher-view walk, set 3: NOT YET, one small thing

slice-patches/walk-new-teacher-view/set-3/WHOLE-SET-AFTER-SETS-1-AND-2.patch, sha256 f6c531e91b6e5e3c093c1b7444472c6c5240ec12ddc08331244cd607b8c29a16. Rebuilt by me on sets 1 and 2: tree 3c0567d12aa3 on ec2d0ec5700a, as the lane gives it, and 377d7ea6a8a7 on main 6542e086487e (#1007). Ledger 0 as one change from main.

- **Not yet:** the question editor's new button style gives every button its own text color. So the ↑ and ↓ that cannot be pressed look the same as ones that can. On main they are pale. Every lesson that students have begun has all its arrows shut, so this is the usual case. Cure: a paler look when the button is disabled, and a line in the journey that asks for it.
- **The rest is right:** the shade at the edge of a table that goes on, the bell times that fit a phone, and the editor read from the left. Its three journeys pass 12 of 12, light and dark, both sizes. Without the set, the shade and the bell times fail on a phone. 480 of 480 near tests, 17 of 17 plain checks.

## 2026-12-25 17:56 UTC: ON MAIN bbd2fce5a9fd AND ec2d0ec5700a: three walk lanes, Recovery, Assignments and Gate Rider read

Every tree below was rebuilt by me. Each patch and each set gives ledger 0 from main in one step, unless said. Browser runs were sealed: no request left the machine. "The yes" is the owner's, as the lanes lead's page records it; I have not seen it myself.

| Lane and patch | sha256 | Tree | Word |
| --- | --- | --- | --- |
| Recovery, O78 cut 1 | 21a065e11162f0b7b06d061838d5edd32c259ff8fca45481229ce94d36f2f103 | 55c415dce96d | TAKE |
| Recovery, O79, on it | e122227e7285ed642bdd48deed9f1caa7b49d0ad16d4e43b7e3492e67cf058a5 | cf307da84810 | TAKE |
| Recovery, O2, on both | 426cc3da6e23f5700dcb96e2865a79e2dc9381bfc65e233851ca61f17f47b157 | eccd6e2d41fd | TAKE |
| Recovery, the three as one | 0165d2fe8c65f9a7c9c3a015fad9bca6adb0b06732275afaa56f7916d68cbff1 | eccd6e2d41fd | TAKE |
| Recovery, O80 alone | 7a851a7230c0cbcc121b8bf781c8824828937b32d53fb15da589ac99d819ba3c | 295dfa2ec4ae | TAKE, after #1005, in its own pull request |
| Recovery, cut 10 | 5b36523844b6bb04f8c74dc2d02f1db251f3cfa79ab33402d31ecfa09d9707a5 | e500a4da1bdd on bbd2fce5a9fd | READ RIGHT |
| Recovery, GRADEBOOK-WORDS | 7a4d494c2446ed0b73e8c5c56f30b1ce4d1c69d9d41581c672d02b9fe68c6f17 | bfc3414fa166 on bbd2fce5a9fd | READ RIGHT |
| Recovery, RECOVERY-PLAIN-WORDS | 72b82d986ec05a4b8fbebaa0e44e76b80cda118f59160f067ef4b4003d1f97b1 | 4fe9a94e8505 on bbd2fce5a9fd | READ RIGHT; moves four existing tests to the new words, none loosened |
| Empty states, SETTINGS-NOT-SAVED-OVER | 1a13690c45ffed7a0a53ca827329aac3533a89f849342a1f8f6de72365346893 | b5ed3469bee2 | TAKE, first. The settings guard: detail with the owner |
| Empty states, NOT-READ-IS-NOT-NONE | 9d6d73b9a2fb1c66af78ed30e6a87184800153f6939ce330c8316df9cec82200 | 879626eed25b | READ RIGHT; edits teamsSyncPanel.test.mjs line 121, stricter |
| Empty states, STUDENT-NOT-READ-IS-NOT-NONE | fea1b79b3ba15e53f5b8e8de323142c6c12be2b210f013a75f5285b7fbf7d9d5 | 92fca714cb1f | READ RIGHT |
| Empty states, REFUSED-SAVES-SAID-PLAINLY | e58c70cf6a5a9c2c4b88089662eda3610aa51592371075633b4de77fccc414c5 | 5aa197b8aea2 | NOT YET |
| Empty states, EMPTY-SCHOOL-SENTENCES | 50a51e6a2fccc18024a149b3f485d6737c8c306a7e3f9ff581856a7e2aa99b6d | 61299ec1c804 | READ RIGHT |
| Teacher-view walk, set 1 | f37751bd44621427f2515b5b29f22a2cd3e88e99117dd38196a5c1989ec7a29e | 77e20b563e38 on bbd2fce5a9fd, 5f153abae272 | TAKE |
| The same, after the first-hour cure and EDITOR-TWO-TOGETHER | bdd24c808f0611afb4e1ec4560a72a80a5908b494a07f65974f8bc7e5fc0738a | 58496e5f11c4 on bbd2fce5a9fd, d35cf17e26a8 | TAKE, in that order |
| Teacher-view walk, set 2, on set 1 | d82d980848904f0c0d4da0dae918a9b6d26d3c12f41b71054f950ae9e019cd8b | 2c49383a7a92 on bbd2fce5a9fd, bd5fefa3e9c3 | TAKE on the yes |
| Coordinator walk, CASE-REVIEW-READS-CLEAR | 246bd25d0d89e773a1024be32077badbed19e9f2f515f1368e75eef2fbe75e64 | e3cfaf12a985 | TAKE |
| Coordinator walk, READINESS-BASELINE-SAID-ONCE | 18c1416ed6c2a35498b715a5e73c3e827ec431614288aadfa8a7a63d763f8b82 | 960ba420e83a on bbd2fce5a9fd | TAKE |
| Coordinator walk, MASTERY-BAND-NEEDS-WORK | f46ab8cb082cfe4193c49e77b3f91c3e68b51a22a03d1f648d60e4ca49e0d894 | 54221bb687fa | TAKE |
| Coordinator walk, TEACHER-ACCOUNTS-FIRST | 10546a471db6033736c35d6229727cde8ad33b7a46b4ff3b48e707b73890af0b | a49949adc12b on bbd2fce5a9fd | TAKE; one section moved whole, no line of it changed |
| Coordinator walk, ADMINISTRATION-READS-LEFT | 344940ed6970aa9ede5dc724161fa1a35ced735b5336720c480ad70d69a3f8e9 | 7aa7a36c15df on bbd2fce5a9fd | TAKE |
| Coordinator walk, REPORT-EMPTY-WORDS | 6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9 | c649528d79aa on bbd2fce5a9fd | TAKE |
| Coordinator walk, STUDENT-RECORDS-IN-WORDS | 7acdeef33bf18582f3f487ee02312eda22a77760cbbda47cf40dc5a8fbb2bb7c | 0a85d5d39d37 on bbd2fce5a9fd | TAKE |
| The seven of that walk together | | b54f78e19021 | TAKE |
| Assignments, APPROVED-FOURTEEN-TOGETHER, commits 5 to 10 only (O69, O70, O71) | 1407cd49327ba7c81f5af38862f3facbb7aae3527caeb663bff74aa5da29e079 | 50573e0dfdea | CONFIRMED; the lines are the ones I took |
| Gate Rider, patch 1 | be4634f64c4569fe4ece45cb5f5f4c7db32fd5fbe22832247f7f5228fa801620 | f09bd550af91 | CONFIRMED |
| Gate Rider, patch 3 | 9ff44d7442349eb9b53d7413a5422207657d871730c9d5d13a5d0e62e59f799a | 0355d7c4b17f | CONFIRMED |
| Gate Rider, fifteen patches and the join, switched off | | b5fd440d6622 | CONFIRMED; the off build and the browser jobs are the lane's to show |

**Tests run by me:** Recovery's four 6,128 of 6,128, its other three 4,238; the first three of the empty states 1,564; the seven of the coordinator walk 899; set 1 842, set 2 638; Gate Rider 125. The 17 plain checks pass on each end tree.

**O80, the fault I sent and its cure.** The first form, 692090992813, was NOT YET: an answer saved, changed and changed back was handed in as the wrong one. In the new form I drove six orders of save, change and leave in the real app. What is on the screen is what is marked, each time. Not tried by me on a screen: a newer answer from a second Chromebook, and a held Recovery with a replacement.

**REFUSED-SAVES, why not yet.** Two quick changes that are both refused leave the first of them on the screen, which was never stored. And repairCenterLegacyAssignment.test.mjs, green on main, is red with it.

**Forms I refused today, each cut again and passed above:** CASE-REVIEW-READS-CLEAR 8d1a5702df5f (34 findings at 390 by 844 in main's own case review journeys, which find none on main) and MASTERY-BAND-NEEDS-WORK b73f583be1a5 (a second cure of what the first-hour lane's 806312391fd9 cures, and the two do not apply together).

**Corrected.** I passed the teacher-view walk's first set, d65481e6010a. It moved three headings of the bell times off center. The lane found that; I had not. I then compared every screen of the new view with main, and that table is the only one it reached.

## 2026-12-25 15:45 UTC: ON MAIN bbd2fce5a9fd: row 508 and the DOK line, recuts CONFIRMED. TAKE on the owner's yes (O35) when the lane's browser jobs are in

claude/lane-coordinator-reports-design at 8fb451e1f. Ledger 0 over both in one step, order test passes, no row of main's lost, my comparison of keys, boxes and reasons: none changed.
| patch | sha256 | tree |
|---|---|---|
| LEARNING-PROFILE-FITS-A-PHONE | 361d9b948e39b307378ddf03ab71a982eb447f630114d0a89b2c809b2b0acfce | c037108f20e1 |
| DOK-NUMBER-ON-ONE-LINE, on it | 33c8543595dd74d19ad82a85bf1bbae6cd99173a3adab1ed787a687e057647d9 | 42d3eac38db1 |
- Only the ledger record moved. Main's own changes to the Learning Profile (why a session was chosen, and one tile gone) do not meet these lines.
- Run by me on the two together, own sealed rig: the lane's check 188 of 188 in both teacher views; 361 of 361 nearest tests, texasLogicGuard among them; 17 of 17 plain checks. Owed by the lane: its 11 CI jobs, polish-screens among them.

## 2026-12-24 15:14 UTC: ON THE FIRM BASE: Recovery's joined cut 1 and the O79 heading, both CONFIRMED

Base 0ebb7031917ed283e6f5aa3ebf93d7661b2333ce, tree 62ee00308b54. Ledger 0 on it for each alone and for both together (af245df9dbe7), in that order.
| patch | sha256 | tree |
|---|---|---|
| joined cut 1, alone form | a1166c4394ef26017ba2c3082853abbc423e2701709efd8eb82f90790f96ffda | 0bec59f71a87 |
| O79, the review heading, HELD | 9da9419f7f431ce87847696cdc4f08178d5b1360add0f1dc7b1ac2d0e9f8551d | 9c58ad53114c |
- Words added and taken out in code and tests: the same as in 03523d4dd182 and 20ab1f32800f, 1,898 and 61. No row of the base's is lost.
- Records, by file, key, box and reason, the server's included: cut 1, 48 rows, none changed. O79, three rows, all three reasons new and true to the integrator's list: the heading and the value are allowed, the line that names the value is not answered, the owner's yes is not given.
- By meaning: the base's changes to late answers and to the Recovery's scratchpad do not meet cut 1's code.
- Seen on screen together, 1366 by 768: "Review all parts, then save your answer" stands over "Save answer". The Recovery's Submit ends 25 pixels inside the screen on question 1 and 5 on question 2 (the base 40 and 20).
- 1,061 of 1,061 nearest tests on the two together, 17 of 17 plain checks. No suite, emulator or browser list by me: the lane's proving runs are under way.
- **Cut 1:** its words still need the owner's yes. **O79:** needs the owner's yes and the integrator's word on one line.

## 2026-12-24 15:04 UTC: a correction to my comparison of reasons; Recovery cuts 6 and 1, row 21 and the O79 heading read

**1. A CORRECTION.** My comparison of reasons (13:57) read only the records under switch-ledger/src/. It skipped those for the server's files, under switch-ledger/functions/. Done again in full, with the number of rows checked against a plain count: 36 steps from one form to the next, all of today's.
- **The first answer stands:** no reason lost, and none changed where I had said "records only".
- **The second did not.** I said one form claimed too much. Joined cut 1 had five reasons that also did, four of them in the server's records: they named Q196 for cut 1C's own mark, which no decision names, or did not say that the words still wait. Its lane found them, not I. They are mended below.

**2. RECOVERY,** cut on main 8397800f19fe, all **CONFIRMED:**
| patch | sha256 | tree |
|---|---|---|
| cut 6 | 46bdaa854053655e6caba96fe03b2c9a3e46cf074168ff60aca3d229cd518e98 | 06e9f5621eb6 |
| joined cut 1 on it | b66ead174bd013f47ae50160e693ed235cd52c8f18521435991c908d07198aa8 | 713252b1b35b |
| joined cut 1 alone | 03523d4dd1820772912c11dc8e25a4d0a98f466c3cae053b8264e83251a37a20 | 828f35e372a4 |
- Cut 6: three reasons and its note, no code. They now say that Q347 covers the 90% sentence and that the 85% waits. **It must not land before that answer.**
- Cut 1: the closing line's line height, one assertion, five reasons and three notes. I read the reasons and notes against the decisions page: Q196 and Q205 are quoted as they stand there, and no words are said to be approved.
- Submit, answer saved, 1366 by 768: 5 pixels inside on question 2 and 25 on question 1 (main 20 and 40). The three cases of last time are still right. 3,851 of 3,851 nearest tests, 17 of 17 plain checks.
- **On today's main, 0949942742b6, both forms of cut 1 need a new cut:** one ledger record clashes. Cut 6 applies. By the lead's rule nobody cuts before the firm base.

**3. ROW 21,** HELD-PLANNED-SKILLS-ARE-NAMED, new cut 51556cd2e3db242b38dc64ceac415077f418da6710e5656e673fb7d6a3d16ca4, tree 5267c15b0608 on 8397800f19fe; with 16 and 29 4e1fcd2af700. **CONFIRMED: TAKE on the owner's yes.** The form I passed turned texasLogicGuard.test.mjs red, and I had not run that test. I put the old line back and saw it red; the new line passes, and shows the same words. Applies on 0949942742b6; 660 of 660 nearest tests there.

**4. THE RECOVERY'S REVIEW HEADING (O79),** HELD, 20ab1f32800f4dfa47c5e2ab5cd1fd49a8f96d887fedcdcb0236e1df6e69a8c9, tree 32b81d003c33. **READ RIGHT.** It waits for the integrator's word on two files and for the owner's yes.
- No marking line changes: the new value is read in one place, the heading.
- No other page can get it. Two pages name a question's button. The secure Test does so only when it is secure, and is then left out; a teacher's preview and Corrections name none.
- 577 of 577 tests that name the grader. Three breaks, all red. It applies on 0949942742b6 and on top of cuts 6 and 1.
- By reading only, no browser. The words are mended, not the loss itself: a student who still presses the Recovery's Submit, then "Submit anyway", turns it in without the answer on the screen.

## 2026-12-24 14:44 UTC: GATE RIDER 9G, the scroll check made certain: TAKE, after 9F

- claude/lane-build-gate-rider at be05b93ad, GATE-RIDER-9G-SCROLL-TEST.patch, sha256 e217c4b8c27d96d8a62d4cfe99e131d8ceff3d67a4ee9247d1f15eb50b6cbea4. A test only: one file, tests/browser/gateRiderApp.mjs, no ledger record, no reason to compare.
- On main 8397800f19fe, rebuilt: 1 to 9G is **3c7f24e0df3b**. The lane's message gives 09c0e28bc7bb for it, which is the tree one patch later, after EXIT-TICKET-TIMING-ENDS. Whole stack with the join 271c525d73c5; with the held patch 0f51b5fbebf1. Ledger 0. Every other patch keeps its sha256.
- **It loosens nothing.** What is expected is the same, word for word. The cart's own clock is held to a millisecond for each frame drawn until the check has looked, then let go. In the code of the tool and the lesson screen, only the cart rides by that clock.
- **It still catches the fault.** Four breaks of mine in GateRider.jsx: the student's wheel not noticed, 3 of 23 red; the finger, 3; the key, 3; the page following whatever the student does, 9. Each break turns its own checks red and no others.
- **It cures the timing.** On a machine at ten times its load the old check failed once in the two runs I made of it, on "a last miss, by finger: scrolled while the cart was rolling"; 9G passed both of its runs beside it. At a lighter load both pass. The lane's own count is 10 of 10.
- Run with the real app on my own sealed rig, this part of the file only.

## 2026-12-24 13:57 UTC: the REASONS in every re-cut compared: none lost or changed by a re-cut, one says a little too much. Recovery cut 1 and The Balance patch 3, new forms: CONFIRMED

**1. THE REASONS.** Asked by the lanes lead. For the re-cuts I confirmed today, each ledger record compared old against new by file, key, box and reason: 33 steps from one form to the next (the shuffle's three, TEKS-COUNTS, The Balance 3, Gate Rider 3 and its held patch, checker A2, Recovery 1, 2, 3, 4, 5, 6 and 10, rows 16 and 29).
- **No reason was lost, and none changed where I had said "records only".** The reasons that did change went with a change I had named: the closing line's new place in cut 1, the two false counts and the join in cut 10, the 58% line in Gate Rider's held patch.
- I then read every reason that names an owner's decision. Only one claims a yes already given: **Recovery cut 6** (a0b08da703c6), "the owner's yes Q347 (row 420)". Q347 is the right decision for the words "A Recovery counts up to 90%." But the page also says 85% for a Warm-Up, and that number is still being asked. The reason should say so, or wait for the answer. It has read so since its first form; I should have caught it.
- The others say the yes is asked for and not given, or name Q196, which is the right one for the closing time and the turn-in.
- This comparison is part of every re-cut I read from now on.

**2. RECOVERY, joined cut 1,** on main 8397800f19fe, claude/lane-recovery-turn-in-build: **CONFIRMED.** On cut 6, 8317b19339c6f33edc019e8819c53310e6c68a3215bfae262bfb2069948344bb, tree b43af74ef510; alone, f616f18060627001e7c0c0fae2b3fba557f88252c47b12ee7815322f9ceb95c5, tree 2402d9e13ef2. They replace 0ef3899af7b6 and d60b9be7723c, which I confirmed without measuring where the Submit button ends: at 1366 by 768 they pushed it off the screen.
- What differs: the closing line stands on the row of the question count, its record, its note and a check. Main's rows and code are untouched; #988 changes other functions of the same server file.
- Measured beside main, 1366 by 768, after a saved answer. The line now costs 26 pixels where the box cost 97. Submit ends 14 pixels inside the screen on question 1 (main 40), and **6 pixels below it on question 2 (main 20 inside)**, so "15 inside" is true of the first question only. The button can still be read and pressed.
- The three cases the lane had not seen: text at 200%, nothing overlaps or runs off the side; every try used, the two sentences stand side by side on a laptop and one above the other on a phone; no closing date, the count stands exactly where main has it, at six sizes.
- 3,847 and 3,844 nearest tests; the cross-device journey 100 of 100 (both on 45f9341d7e24). On this main: seven Recovery, saving and late-pass suites on the emulator pass on each form, and district-jobs 15 of 15.

**3. THE BALANCE, patch 3** 088787b6eece60261d067e4c67b997caa5ac6191c554f70de5959670b5a50deb, claude/lane-build-balance at 2f01cf53ea, tree 98efcb198fe3 on main 8397800f19fe: **CONFIRMED; TAKE when its full browser list is in.** Its loader now asks the switch, so with the switch off the built app is again main's, byte for byte: 797 files, 0 differ, built by me. With the switch on, the tool's own browser check passes whole. 87 of 87 tests that name the tool; 17 of 17 plain checks.

## 2026-12-24 12:41 UTC: GATE RIDER's held switch-on patch 708980559247: TAKE on the owner's yes

The runs I was waiting for are in, as its lane reports them (main 96734c77e0d3, tree 3126d0f423b9, rig ea9fbd901, no alarm): platform 22,960 tests, 0 fail; tools 2,066; 20 browser jobs, 18 pass and 2 red by the known forced-colours case only. One of the 18, pass3-student-screens-2, was red beside other work and passed when two of its commands were run again alone. That is the scroll check's own timing on a busy machine. It passed here in the first form, 341 of 341. The full CI list with the switch on is for the pull request.

## 2026-12-24 12:31 UTC: MAIN 45f9341d7e24: twelve new cuts read. All CONFIRMED but Recovery's cut 3, which stays on hold

For each: tree rebuilt, ledger 0 on its parent, switchLedger passes, no row of main's lost from a joined record, and the words added and taken out are the same as in the form I passed before, one for one, unless the table says what differs.
| patch | sha256 | tree | verdict |
|---|---|---|---|
| The choice shuffle is made even, 1 | 4047cd73c22cef6b38a631420875cc7d511a0db949050cf031db7c11e5fb345d | f26921382938 | CONFIRMED, held |
| with 2C (preferred) | 1ff2c000f49f9b743332786bfe73627636a2a79d7df5b92d6e16a88aa7ed60e8 | 9ca5cedeee87 | CONFIRMED, held |
| with 2C-MIN | fb2e04cd8c2ec123772c73cf8b771473a0d667c78ba9994b2b0bc5fae74d83ca | bfd7f8a53365 | CONFIRMED, held |
| TEKS-COUNTS-SUBMITTED-WORK | 9a8b7253a7fbac0a3772ede3bdf7aac9a9bd8b8f4b6e6d4f51fd0eca53c75748 | cf5b4880c748 | CONFIRMED: TAKE on the owner's yes, as before |
| The Balance, patch 3 | 49b9ace370bcbf76ece482b98073b56cd6a87ecc6d53fba51d9dec33901dde95 | f9e3b0ade19a | CONFIRMED: TAKE when the full browser list is in |
| Recovery cut 6 | a0b08da703c630d1909fbe23ae8e1c57320d8a44d7fe6bcb44332dfd4148c5f6 | df74b793beec | CONFIRMED |
| Recovery joined cut 1, on cut 6 | 0ef3899af7b6ef39109bdfbdc890bc3da013635a84dc0c39d3f0ae0bb53c2bcc | 43647ee65462 | CONFIRMED |
| Recovery joined cut 1, alone | d60b9be7723ca897f2ae3f2b44872e195a24841cc815586cb959e1d67b105544 | 4fa5f493b3b1 | CONFIRMED |
| Recovery cut 3 | f73cef5feeb64943ff044a43642beb048fa582516d9a08cc509a8942d9380a65 | 9c318c23ba2c | **STILL ON HOLD** |
| Gate Rider, patch 3, for this main | 77735c9cccccfeed45ce805cdfa6f554549ae6a37d3b9810441a918dd53a60f9 | f00c7933b83a; whole stack 625c8e512fe7; with the held patch 4f16a4a08c54 | CONFIRMED, ledger records only; 132 of 132 |
| Row 16, the grade window's words | d050a20457d1f16fc7c85382d2f0b5e0acdc885597df31e9e2c55654fff2ac4e | ffde411c460e | my change is in: TAKE on the owner's yes |
| Row 29, question kinds | aea48957a333f8dd15ca9912a73d310baaf63d6151fb1742eb7181edde5aa44a | 8004024ef879 | one test more: TAKE on the owner's yes |

- **The Balance:** 1, 2, 4 and 5 as before; whole stack with EXIT-TICKET-TIMING-ENDS's cut for this main 984b69ec5aa9. 1,328 of 1,328 nearest tests. **Switched off, the built app is no longer byte for byte main's,** as it was on the last one: patch 3 makes the bundler write two shared imports in the other order in two tools' files, and the other files that differ change only the names they point to. Same sizes, first load 0 bytes. Nothing a person could notice.
- **Recovery, cuts 6 and 1 with #954's "Save answer" button,** seen on screen at 1366 and 390: "Closes … When time ends, your saved answers are turned in." over "Save answer", and "Submit Exit ticket Recovery (2/3 saved)" for the whole. They agree. The cross-device journey passes, 100 of 100. 3,847 and 3,844 nearest tests.
- **Recovery cut 3** turns one test of main's red, newTeacherView.test.mjs, as before: "No lesson open" where it expects "Not started". Nothing new to say about it until that is settled.
- **Rows 16, 21 and 29 together:** tree f824c42a544f, 969 of 969 nearest tests. The new sentence in row 16 is true to the code. Row 29's new test is red when I change the download. Row 21 is unchanged.
- **TEKS-COUNTS:** 118 of 118. Its cure is still to be seen on a screen by its lane.

**DOK-NUMBER-ON-ONE-LINE,** claude/lane-coordinator-reports-design at c5c183f75, sha256 e4471fcd2c04692216027e6473eae35d74544d976fe7f4ca29a6d24824dcc645, on row 508 (which applies here unchanged): tree a34ad1980677. **TAKE with row 508, on the owner's yes to it.**
- Two lines of one file. "DOK 1" stands on one line on a phone. Measured before and after in both teacher views, the record and the panel, at seven sizes: the table, every column and every row keep their size exactly. At 768 and at 1366 the table is the same pixel for pixel; with text at 200% on a Chromebook only the classic view's panel changes, as the lane says.
- The lane's check, 188 of 188. First load 0 bytes. It edits only the two tests row 508 adds, and loosens neither.

Not run by me on these: the whole platform suite, the emulator suites, CI's browser list. Browser work was on my own sealed rig.

## 2026-12-24 11:26 UTC: GATE RIDER's switch-on patch, new cut: READ RIGHT. THREE SMALL DRAFTS: rows 21 and 29 TAKE on the owner's yes; row 16 one sentence to change

All on main 96734c77e0d3. Browser work on my own sealed rig with CI's fonts; nothing left the machine.

**1. HELD-GATE-RIDER-SWITCH-ON,** claude/lane-build-gate-rider at f5bb443e9, sha256 708980559247ee6fa82171ccd36fa636d74a0edcbefa3f3c2e926bc52032fb87, over the whole stack (ea6e9f56687e): tree 3126d0f423b9, ledger 0. **READ RIGHT; my NOT YET is lifted. TAKE on the owner's yes when the lane's platform, tools and 20 browser jobs are in.**
- Only one line of gateRider.css, its record and note, and the new check SHORT differ from e3802c7dcc22.
- Classic Math Tools Lab, 1366 by 490: the result is 169 pixels wide, where it was 0. Both teacher views at eight sizes, in and out of the Work View: nothing cut off.
- The page part, 831 of 831. SHORT is red with the limit at 100%, 75% and 66%. 132 of 132 tests that name the tool, 17 of 17 plain checks. The real-app part I did not repeat on this cut.

**2. THREE HELD DRAFTS,** claude/lane-polish-fixes-assignments-library at 61b1b3f66. Trees rebuilt alone and together (4efd07f97cf3), ledger 0 each and whole, 17 of 17 plain checks, 909 of 909 nearest tests. No file under functions/ is touched. No existing test is edited.
| row | patch | sha256 | tree | verdict |
|---|---|---|---|---|
| 16 | HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES | 8c38a48fdd464096e6ccb631f709dfae3064ec90794f594e4ca30be40c24ffb2 | f995de7954fb | ONE CHANGE |
| 21 | HELD-PLANNED-SKILLS-ARE-NAMED | 3b98df9b178bc1668e93e9ef00a61b3338ce143e0dbe43cd43c6491b2f427eb7 | 96ecc583290d | TAKE on the owner's yes |
| 29 | HELD-CASE-REVIEW-QUESTION-KINDS | 9567a2139ddd56c8bb9c05869522d49cc619f3673ec337168fb83fc232d97612 | db4e25f1ec73 | TAKE on the owner's yes |
- **Row 16: no grade and no grading code changes,** one paragraph only. But one sentence is not always true: "Then you see what was recorded when it was marked". Some older answers have no copy and nothing recorded either (legacyRecordedResponse gives nothing without marked parts), and then the window shows nothing. The lane's own "after" picture is such an answer. "If anything was recorded when it was marked, you see that; it may not be exactly what the student wrote." would be true every time. The other sentences are true to responseInspector.mjs. The existing inspector journeys pass at 1366 and 390.
- **Row 21:** the names are My Math Path's own: the same for all 237 skills of the five courses that have a skill list, and none lacks one. With row 508 the code joins by itself, one ledger record by hand, and 508's own check passes on the two together, 168 of 168.
- **Row 29:** seen in both teacher views at 1366 and 390, the list and one question's details, which the lane had not opened: "Typed answer" in both, no stored name on screen. The downloads keep the stored name, by reading: their file is untouched. No test holds that; mine that changed it turned nothing red.
- **Row 29 and new tools:** its test asks a name for every tool the app lists, so it goes red when a new tool is switched on, Gate Rider or The Balance. That is the test doing its work, but whichever lands second must carry the name.
- Seven breaks of mine: six red, the seventh is the download above.
- Not run by me: the whole platform suite, CI's browser list. The lane's runs are under way.

## 2026-12-24 10:47 UTC: GATE RIDER, the held switch-on patch e3802c7dcc22: NOT YET, one change. RECOVERY CUTS 2, 4 and 5, new forms: CONFIRMED

**1. HELD-GATE-RIDER-SWITCH-ON,** claude/lane-build-gate-rider at ca8bc292d, sha256 e3802c7dcc221ddc26e02a739ef809c5cf34533bbe90f62d53089f32dfa2b6f2, on main df50a21a8c9c over the whole stack (306c76444606): tree 7c5e058ed4fa, ledger 0, switchLedger passes. **NOT YET.** It is also held for the owner.
- **The fault.** On a short window the result of a try can stand in a column of no width. Patch 9C's rule for a phone on its side gives the picture its full width and the result what is left. In the classic Math Tools Lab at 1366 by 490 that is 0 pixels: the words run a letter a line and are cut off. On the lane's own student page the result is under 150 pixels wide in 41 of 368 window sizes (360 to 1366 wide, 320 to 500 high), and 0 in some, such as 646 by 480. The new teacher view's Lab does not meet it at the eight sizes I tried.
- **I passed 9C and missed this.** Switched off it touches nobody, so that TAKE stands for the switched-off stack. It must be cured before the switch goes on.
- A limit of 58% on the picture's column cured all 368 here. The choice is the lane's, with a check that is red today.
- **The rest reads right.** The new picture is clear, light and dark. A drag let go at the window's corner, a right press inside a drag, a finger on a phone and a touch screen, three pegs on one root: all right. No gate is hidden by the new plates in the worst of 4,000 made-up items. In the Lab, both teacher views, eight sizes, in and out of the Work View, every button can be reached and no page error.
- CI's own job for the tool, whole, on rig ea9fbd901: 20 of 20 commands pass, no alarm; Gate Rider's part is 828 checks on the page and 341 in the real app.
- 686 of 686 nearest tests, 17 of 17 plain checks. Seven breaks of the edited checks: all red.
- First load, switch on, against main: 10 bytes at sign-in, 249 on the student Home, 259 on the teacher Home. The lane says 11, 256 and 266.
- The key split question: I agree with the lane. The gates and the starting track are what the student is shown, and no answer is stored.
- **At the release,** the server functions must go out before the site, or with it. A server that still has the switch off holds a Gate Rider answer for the teacher and does not mark it.
- Existing tests it edits, beside Gate Rider's own: accessibilityCertificationContract, assignmentKeySplitCoverageGate, studentFocusNotObscured, toolDraftSyncContract, toolUndoDamagedRestore; browser: toolDraftSyncSweep, workViewCertification. I read each; none is looser.
- Not run by me: the whole platform suite, the emulator suites, CI's full browser list with the switch on.

**2. RECOVERY CUTS 2, 4 AND 5** on main 96734c77e0d3, claude/lane-recovery-turn-in-build: **CONFIRMED,** my earlier words stand.
| cut | sha256 | tree |
|---|---|---|
| 2 | fa8d4672eeb8cf130fcf067b9e032715369df15868f27b25a6d37f88b309be83 | ba012a401c26 |
| 4, on 2 | bab98b18fb02274f1b13935ce6d6d0fe7d542cbe41dae5f94677c1e76d0e3497 | f16b8e6fe6bc |
| 5, on 2 and 4 | 8eb244cd166e61f3bcd43f9c5feea40c8e7c26cb6283afff3711fefa70adc95f | 25892b56a018 |
- The words each cut adds and takes out in src, functions and tests are the same as in its form for 5083a3cd6aac, one for one: 137, 129 and 52.
- Ledger 0 for each on the one before, 1 for the three as one change, so three pull requests in that order. Cut 5 does not apply without 2 and 4.
- Cut 4 meeting #928's spoken sentence, rendered: on a closed lesson "Showing 3 students: not finished." and "Showing 1 student: not finished."; on an open one "in progress". Right in both.
- 177 of 177 nearest tests. No browser this time.

## 2026-12-24 09:37 UTC: ROW 508, a student's Learning Profile fits a phone: TAKE on the owner's yes. RECOVERY CUT 10, new form: READ RIGHT

Both on main df50a21a8c9c. Browser work on rig ea9fbd901, alarm proved first, nothing reached.

**1. ROW 508,** LEARNING-PROFILE-FITS-A-PHONE.patch, claude/lane-coordinator-reports-design at d1e63ebe9, sha256 22f8627507e37a54c17cfd78a52331ee607c4309c7301aa62e1f382845ed9aae, tree f5152cfae762. **TAKE on the owner's yes (O35).** Every claim checked is right.
- One product file, no switch: a teacher sees it once merged. Ledger 0, switchLedger passes, 17 of 17 plain checks, 326 nearest tests, first load 0 bytes on all three. It edits no existing test.
- Measured by my own script, main beside the patch, both teacher views, the full record and the panel, at 320, 390, 768 and 1366 wide, light, and 1366 dark. On main the full record runs to 709 pixels (classic) and 686 (new) on a 390 phone. With the patch nothing passes the edge at any of them.
- At 1366, light and dark, all eight pictures of the profile are the same, pixel for pixel.
- **It cures one more than the lane says:** in the new view the full record ran off a 768-pixel tablet too (774).
- The new Tab stop is reached and has a clear ring, light and dark. A student with no counted work has no table and no new stop, in both views.
- The lane's check: 168 pass as cut; 35 fail on main. My seven breaks (narrow table, page-wide cards, scrolling box, Tab stop, spoken name, hidden overflow, Tab stop at -1): each turns the lane's platform test red, and all but one its browser check. The one is the Tab stop taken out: Chromium stops at a scrolling box by itself, so only the platform test guards it.
- Existing journeys: fullStudentRecordJourneys passes; newTeacherViewParityJourneys 96 of 96.
- For the integrator: no CI job runs the new browser check until a line is added.
- Not run by me: the whole platform suite, emulator suites, Safari, Firefox. The lane ran the first two and CI's 16 teacher browser jobs.

**2. RECOVERY CUT 10,** the joined form with 10A, 10B and 10C, claude/lane-recovery-turn-in-build at c7015c1ec, sha256 4fbb7bbac433b05906a15cf532181e0a5fcd2bc809ebd7570ef5bf775d72487c, tree a790eb6b6fa4. **READ RIGHT.** It replaces a6b26b2b2895, which should not be taken: I had confirmed that one and had not seen these two false counts. TAKE when its own command list and 12 browser jobs are in on this form, and on the owner's yes to its two sentences.
- The difference is as the lane says: classPresence.js, useClassPresence.js, their ledger rows, one note, two test files. AssignmentHub.jsx is the same. Ledger 0, switchLedger passes, 17 of 17, 1,127 nearest tests, first load 0 bytes.
- **The two replaced checks are rightly replaced.** Both asserted the fault: Home's old copy shown at once, and an old answer left standing.
- The lane's script, run by me: 8 of 8. My own, on the real app and emulator: the line drops for 95 seconds, and "Checking who is working now…" stands within a second, no number; it comes back in about a second. A 3-second blip: "Checking…", then the count. The same in the classic and the new teacher view. A second tab counts right (classic).
- Eight breaks of mine: seven turn the tests red. Leaving out presence.cancel() on closing does not; harmless to a teacher, a small hole in the tests.
- **ONE FALSE COUNT IS LEFT, and the note says otherwise.** If the line goes silent and the browser is not told (the server frozen, the connection open), the last answer still ages: 2 working, then after 80 seconds "0 working now, 9 not signed in", to the end of the 200 seconds I watched. Right again a second after the server speaks. By reading, main does the same, so it is no reason to hold the cut. The note should say "if the browser learns that the connection dropped".

## 2026-12-24 08:14 UTC: THE CHOICE SHUFFLE IS MADE EVEN, new patch 1 623f969fb0f8: CONFIRMED, READ RIGHT as before

- Covers: claude/lane-box-options-shuffle-build at b24415d2a, slice-patches/, on main df50a21a8c9c. Trees rebuilt by me:
| patch | sha256 | tree |
|---|---|---|
| 1 | 623f969fb0f83f0ee45a3d8ac2d403a967fb1e086d28bff41d8d7163073acccf | e5e6f565da24 |
| 1 with 2C (the one I prefer) | 05b4de48d6f44b368c9a7f3957d802df8a9f99361442f47051eaa748130ed3a4 | 92f0115478fe |
| 1 with 2C-MIN | 255da690e49ccfca75d5210073b74adc7c0953cd75957d0fc4cf237becb5fe7b | f1e71c07fccc |
- Against aeeedf96e9db only the ledger record of MultiAnswerGrader.jsx differs. 2C and 2C-MIN are the same bytes as before.
- Ledger 0 for patch 1 and for each pair; 1 for the second patch by itself, so one pull request, as before.
- Read together with #968, which also changed src/MultiAnswerGrader.jsx: neither affects the other. Rendered together, the mark was on the chosen answer every time.
- Tests that name a changed file, 353 files: 3,792 of 3,792 pass with each second patch. 17 of 17 plain checks on each.
- Existing tests it edits: packetToolPolishBoardTableLab.test.mjs, questionFamilyPinContainment.test.mjs, as before.
- HELD for the owner's answers. Not run by me on this cut: a browser, the whole platform suite, the emulator suites.

## 2026-12-24 07:42 UTC: THE BALANCE, patch 3 1d357c443eca: THE MEND IS REAL, HOLD LIFTED. TAKE when the lane's full CI browser list is in

- Covers: claude/lane-build-balance, slice-patches/wip/held-for-the-integrator/, the bytes at 4f9a36598. Patch 3 1d357c443eca86f468e15ce4e2433c15ca20ad1f1fad528130fbcda9f5b36155; 1, 2, 4 and 5 are 67aea7fe478d, d5e144a2021e, 74d15ff464a9, e1f45f589b2a. It replaces ab0667eb05cb.
- Trees on main df50a21a8c9c, rebuilt by me: 1 c445f1abf89c, 2 b9aeca604cc7, 3 c7965528d630, 4 d8381755d921, EXIT-TICKET-TIMING-ENDS 89dbc240c19d, 5 309a8e4983c2. Ledger 0 for each and for the whole.
- Against 7ca4379b3bef, the cut I read before, only this differs: one wrapper round the tool, one CSS rule (one column when the tool's own box is 640 pixels or less), the check narrowBox, their ledger rows, and the joined ledger record of MathToolsLab.jsx. No existing test is edited by the change.

**SWITCHED OFF, NOTHING CHANGES.** The app built from main and from main with patches 1 to 4: all 793 files are the same, byte for byte.

**SWITCHED ON, THE MATH TOOLS LAB, BOTH TEACHER VIEWS.** CI's fonts, real packages, nothing off the machine. In every row below no part of the tool was cut off; in the new view both pans were pressed too.
| screen | classic: tool's box | new: tool's box |
|---|---|---|
| 1366 by 768 | 436, one column | 816, two columns |
| 1024 by 768 | 614, one column | 524, one column |
| 1366 by 490 | two columns | 816, two columns |
| 1100 by 480 | two columns | 600, two columns |
| 844 by 390 | two columns | 624, two columns |
| 683 by 384 | two columns | 563, two columns |
| 390 by 844 | one column | 270, one column |
| 1366 by 768, text at 200% | one column | 806, two columns |

- With the rule taken out the fault comes back. Classic at 1366 by 768: "Place on the right pan" is cut by 162 pixels and cannot be pressed. **New view at 1024 by 768 had it too, which nobody had reported:** the same button loses 74 pixels, "Start over" 55, "Sound" 85. The mend cures both.
- The student's question screen, the tool's box at every fourth width from 300 to 900 pixels, at 1366 by 768, 1366 by 490 and with text at 200%: no width cuts anything off.
- Five breaks for narrowBox: the rule removed, the container removed, the limit at 500, the limit at 700, buttons too wide when stacked. Red for all five. The lane's browser check as cut: exit 0.
- Tests nearest the tool: 166 pass with 1 to 4, 169 with the whole stack. 17 of 17 plain checks.
- One thing to look at, not a reason to wait: on a short wide window (1366 by 490) in the classic view the older rule for a phone on its side still gives two columns in a narrow box, so "Place on the left pan" is written on five lines. It is all there and can be pressed.

NOT RUN BY ME: CI's full browser list, the whole platform suite, the emulator suites, a real Chromebook, touch, a screen reader. My earlier words on 1, 2, 4 and 5 stand.

## 2026-12-24 06:52 UTC: MAIN df50a21a8c9c: the patches I have passed, tried again; Recovery's two second forms and the checker's new A2 CONFIRMED

Rebuilt by me on main df50a21a8c9c, whose own CI had not finished when I was last told. Ledger 0 for each patch on the one before it and for the whole, except where said; switchLedger passes after each; 17 plain checks 0 on each stack. No file of the app or its tests is changed both by main's nine merges and by one of these, but for the three named below.

| What | Same files as before | Tree on df50a21a8c9c | Nearest tests |
|---|---|---|---|
| Gate Rider, whole stack with EXIT-TICKET-TIMING-ENDS and the join | yes | 306c76444606 | 1,037 pass |
| Checker findings, all ten with join A1 to B6 | A2 is new, below | c1d495b1fdfb | 1,216 pass |
| Recovery, cuts 1, 1C and 1D as one | new form, below | 825bf9c71331 | 867 pass |
| Recovery, cut 6 alone, then the three on top | cut 6 yes; the other new, below | e1631959b3f0, then 7aa3e5ed1371 | 870 pass |
| Recovery, cut 10 as one patch a6b26b2b | yes | d7936e00b269 | 1,151 pass |
| Recovery, cuts 2, 4, 5, 7, 8, 8B, 9, without cut 1 | yes | 20d820e4c479 (ledger 1 as one change) | 5,337 pass |
| TEKS-COUNTS-SUBMITTED-WORK 55162183 | yes | dcacec749460 | 320 pass |
| The six sign-in patches, with the join of the last | mine is the storage patch only | 25c59881496b | 634 pass |

**1. CHECKER A2, new cut 107e0e46249f (was 72868ca1): CONFIRMED.** Only its test and its note differ; no line of marking. Main corrected a lesson's total from 2,768 to 2,767 and the test had the old one typed in. I had found the same red myself. The "still wrong" answers are now made from the lesson's own total, each with one fault, so they are refused for the right reason. MY SWEEP again, 931,848 answers on this main: the ten change the same kinds of answer, in all but the same numbers, as on 6cfea1a5890e, and no answer the two sweeps share gets another verdict.

**2. RECOVERY, second forms: CONFIRMED.** 5be23b5430dd on main alone (was 99496769), and 0fa03fec1f3b on cut 6 (was 3e77011d). Only the ledger record of functions/gradingFunctions.js differs.
- THE LANE'S QUESTION. Main now holds an answer that arrives after the close for the teacher to decide. A Recovery's turn-in does not go through that: it reads the Recovery's own saved answers as they stood at the close and writes the result itself. The two keep separate documents, for the saved work and for the row that waits. By reading.
- On the emulator, both orders: the Recovery turn-in, saved answers across devices, a platform failure, Late Passes and canonicalPersistenceCertification: 72 pass, 0 fail each.
- The lane reports cut 10's 12 browser jobs pass, 12 of 12, on 6db7f9d6dd96. So for cut 10 only the owner's yes to the two sentences is left.

**3. THE CHOICE SHUFFLE, patch 1 aeeedf96, does NOT apply here** and needs a new cut. Only ledger records clash; its code applies. Main changed src/MultiAnswerGrader.jsx, which it changes too, so I will read the two together when the new cut comes.

Still on hold: Recovery cut 3, and The Balance's patch 3.
Not run by me on this main: any browser job, the full platform suite, the other emulator suites, first load.

## 2026-12-24 04:06 UTC: RECOVERY CUTS 10A AND 10B AS ONE PATCH a6b26b2b: CONFIRMED

ONE-PULL-REQUEST-cut-10A-with-10B-ON-60a4f37aa.patch, sha256 a6b26b2b289504ff0236c0eebe24e3dd1dc55c2dee34b73cc8cb976f9c733268, tree 6db7f9d6dd96 on main 60a4f37aa616, rebuilt. It takes the place of 55e367aa and 57461a93. Against their tree, c7850b30aa2d, only the ledger record of AssignmentHub.jsx differs: two rows became one. Ledger 0 against main, switchLedger passes, the two test files pass. My verdict on the two carries over to it: TAKE when the lane's browser jobs that open the panel are in and the owner has said yes to the two sentences.

## 2026-12-24 04:05 UTC: 10A with old copies and offline; a correction on Gate Rider; The Balance patch 3 on hold

**1. RECOVERY 10A and 10B, two more breaks the lead asked for.** The real app's panel over Assignments, classic and new view, 1366 by 768. The test school's database was made to answer as a browser does.
| The device answers with | with 10A | 10A with its one guard line taken out | with 10A and 10B |
|---|---|---|---|
| hour-old copies first, the server 1.5 seconds later | nothing, then the true numbers | "0 working now, 30 not signed in", then the true numbers | "Checking who is working now…", then the true numbers |
| no copy, and the server never (offline) | nothing | "0 working now, 30 not signed in", and it stays | "Checking who is working now…", and it stays |
So the counts come only from the server's answers. My verdict on both is unchanged.

**2. A CORRECTION to my Gate Rider entry of 03:42 on 24 December.** It says TAKE for "the whole stack, switched off". Patches 1 to 9F and 5 are dark: their switch is off, and 1 to 9F builds main's site byte for byte. EXIT-TICKET-TIMING-ENDS is NOT behind that switch. It is the assignments lane's fix, audit three's to pass, and the lead says that audit has now said TAKE and that row 392 is approved. When it lands it changes what happens to exit ticket timing for today's teachers. My verdict is on this lane's patches and on the stack fitting together, not on that fix.

**3. THE BALANCE, patch 3 ab0667eb05cb: ON HOLD.** Its lane found a real fault with the switch on: in the classic Math Tools Lab the tool's right side is cut off and "Place on the right pan" cannot be reached. I did not see it: my looks were at the student's page and the Lab's contrast. A new cut is coming. My confirmation stands only as a record that ab0667eb05cb differs from 7ca4379b3bef in the ledger alone.

## 2026-12-24 04:02 UTC: RECOVERY CUTS 10A AND 10B: both READ RIGHT. Better together: 10A alone can lose the counts

- Covers: claude/lane-recovery-turn-in-build, slice-patches/held/. 10A 55e367aa82dd9a44fd9031add18d36e271019e0fdb53d81047de00231581c567, tree 71f06b941cf4 on main 60a4f37aa616. 10B 57461a93a57487e703567e662dd37360bf5fb1c2e93d300a46b0ddfdaa2c44e8 on it, tree c7850b30aa2d. Rebuilt. Ledger 0 for each on the one before it, 1 for the two as one change, so two pull requests in that order, or a joined record. They replace cut 10, 53a4ef52, which I had taken.
- classPresence.js and useClassPresence.js are the same, line for line, as in the cut I took.

**IN THE REAL APP, BOTH TEACHER VIEWS.** A made-up class of 30 with 23 at work, the lesson's panel opened over Assignments, 1366 by 768 and 390 by 844, main beside each cut. Classic and new say the same.
| | main | with 10A | with 10A and 10B |
|---|---|---|---|
| over Assignments | "0 working now, 30 not signed in", untrue | 21 working, 1 stuck, 1 on other work, 8 not signed in | the same, after "Checking who is working now…" |
| one student cannot be read | the same untrue line | no live section, and no word why | "Could not check 1 student, so that student is not counted here.", and the other 29 |
| nobody can be read | the same untrue line | no live section | "Could not check 30 students, so they are not counted here.", no zeros |
| over Home | right | the same as main | the same as main |
The "stuck" student is one of the 21. A false count was never drawn, watched frame by frame. No page errors.

**THE ONE THING TO KNOW ABOUT 10A ALONE.** If one student in the class cannot be read, every count goes, without a word. Over Home that is a loss: main shows the counts there, and 10A shows them for a moment and then takes them away (seen). The rules let a teacher read a student's presence only when that student's record names them as the teacher, so one such student in a class would do it each time. I do not know whether the district has any. 10B cures it. So I would land the two together, once the owner has said yes to the two sentences. 10A alone is still better than main over every other screen, and it is the lead's to choose.

- Broken by me, each red: not waiting for every student; an unread student ignored; the device's old copy counted; listening on a closed lesson; four zeros when nobody can be read; the "Checking…" line taken out.
- 1,164 tests with 10A and 1,165 with both (the panel, presence, switchLedger), 0 fail. 17 plain checks 0 on each. First load 0 bytes on all three pages for both. No existing test on main is edited.
- What a teacher pays: while the panel is open on a lesson in session, one listener for each student of the class, as Home has. It stops when the panel closes.
- Not run: any of CI's browser jobs, the emulator suites, the full platform suite. The real rules by reading only.
- Cut 11 sat on top of the old cut 10 and has not been tried on these.
- TAKE for each when the lane's browser jobs that open this panel are in; 10B also on the owner's yes to its two sentences. No polish rows.

## 2026-12-24 03:42 UTC: GATE RIDER, the whole stack, switched off: TAKE

My condition was the lane's full suites and browser jobs. They are in.
- Covers: claude/lane-build-gate-rider, patches 1 (6db5f0b0), 2 (bbee6394), 3 (9105c99c), 4 (46e85519), 6, 7, 8, 9A, 9B, 9C (e5147cd0), 9D, 9E (04a4e917), 9F (0b46f66a), then EXIT-TICKET-TIMING-ENDS (06b166a7), 5 (0c9ffe5c) and the join f3bf1bc6. Rebuilt by me: 8809f3e8b876 on main 498674247c56; 0cdec2e51396 on main 60a4f37aa616. The whole stack's ledger is 0 on both.
- THE BROWSER LIST. The shared runner, with no filter, gives 84 jobs for this tree. The lane has a result for each: 8 on 716113f5d045, 37 on 7ce89961f5ce, 38 on 5083a3cd6aac and the new job, teacher-new-view, on 498674247c56. Four of the most important ran again on 498674247c56 with 9E and 9F in: both pass3-student-screens and two Math Tools Lab jobs. Five reds, none this stack's: the four forced-colours jobs, by a case I have run red on main alone, and teams-family-emails, by the runner's own block.
- WHAT RESTS ON OLDER TREES: 79 of the 84 ran before 9E and 9F. Switched off, 1 to 9F builds main byte for byte (789 files, my own build), so what those jobs see of the shipped site is main's. CI on the pull request has the last word.
- THE SUITES, by the lane's report, on 8809f3e8b876: platform 22,608 pass, 0 fail, 2 skipped; tools 2,062; rules 481; the other emulator suites 858 and 362. I ran the tool's own tests, tests/tools and the plain checks there, not the full suites.
- CONDITIONS THAT STAY: the switch stays off. EXIT-TICKET-TIMING-ENDS lands with it or before patch 5, and before the switch is ever turned on. If it all goes in one pull request, the join goes last. The new cut of EXIT-TICKET-TIMING-ENDS is audit three's to pass; I found it differs from the cut before it in one ledger record only.
- NOT COVERED: turning it on. That needs the held patch, its audit and the owner's own yes.

## 2026-12-24 02:53 UTC: CHECKER FINDINGS A1 to B6 with both joins: TAKE, on the owner's yes. The browser list is in

My words at 17:43 on 23 December were "read right; TAKE when the lane's full CI browser list is in and the owner says yes". The first half is met.
- Covers: claude/lane-checker-findings-build. A1 bcf1c87c, A2 72868ca1, A3 b426ca80, A4 6a3ab12f, B1 33e8f188, B2 8e4ed6da, B3 7097dfb9, B4 7bb3c659, B5 a182e541, B6 ae999711, join A1 to B6 132f2c2b, join B1 to B6 ac6cf3b2. The same files I read.
- THE LIST. I asked the shared runner myself what CI would run for this tree, with no filter: 70 browser jobs, the lane's number. The lane reports 65 passed, 5 red, 0 not run, on main 5083a3cd6aac, tree 6c7196092922, which I rebuilt.
- THE FIVE REDS are not the patches'. Four are one case of forcedColorsSelfTest.mjs, "math-fixed-colour", light. I ran it here: red the same way, and only there, on main 5083a3cd6aac alone and with the ten. The fifth is teams-family-emails, where the runner's own block misreads two drivers that answer an address inside the browser. I ran both drivers behind my block, on main alone and with the ten: exit 0 each time, every check ok. I did not rerun its third driver, which the lane reports at exit 0.
- ON MAIN 60a4f37aa616: the same files apply. Tree after B6 caad5addd312, with the first join 47751a763eb4. Ledger 0 for each patch and for the whole.
- STILL OWED before it lands: the owner's yes, and the lane's platform and emulator suites on the newest main, which it says are running. If the ten land together, use join A1 to B6; if A is on main first, join B1 to B6.
- For the owner, as before: there is no switch, so this changes live marking when it is released. With B4, 9+16=25 is wrong for the key 3^2+4^2=5^2.

## 2026-12-24 02:00 UTC: MAIN 498674247c56: Gate Rider 9F READ RIGHT; six second forms CONFIRMED; Recovery cut 3 ON HOLD

Every tree below was rebuilt by me on main 498674247c56. The ledger is 0 for each patch on the one before it, except where said, and switchLedger.test.mjs passes after each.

**1. GATE RIDER 9F 0b46f66a8e07 (Start over keeps the focus) and the join f3bf1bc6d451: READ RIGHT.** My change is in. TAKE for the stack when the lane's full suites and browser jobs are in.
- claude/lane-build-gate-rider, patches as at 0bc2ac7ab. Trees: 9E 44b414c99643, 9F 70645efa4a5b, EXIT-TICKET-TIMING-ENDS 04cf2ba9bded, 5 b4d709142ec3, with the join 8809f3e8b876. Whole stack against main 0; the join on the patch before it 1, as before.
- The join differs from the one with 9E in two records only, GateRider.jsx and gateRider.css.
- Broken by me, the plain button put back: 4 of the 18 KEYS checks fail, at both sizes. As cut, the whole of gateRiderApp.mjs: 341 checks, 0 failed, in CI's fonts with the math fonts loading.
- Switched off, 1 to 9F: main's build byte for byte, 789 files, by my own build of both.
- 2,137 tests (the tool's, tests/tools, the button words, Undo, switchLedger) pass, 0 fail. 17 plain checks 0. No expectation of an existing test is changed.
- The dimming fades the focus ring as it does on The Balance: seen, paler, and only on a button with nothing left to do. Not measured again here.

**2. SECOND FORMS, only the ledger differs: CONFIRMED.** Added and removed lines compared by me with the cut I had read.
| Patch | New sha256 starts | Was | Record that differs | Tree |
|---|---|---|---|---|
| Gate Rider 3 | 9105c99cede2 | e10029f6080b | MathToolsLab.jsx | 3e9ae63b08b8 |
| The Balance 3 | ab0667eb05cb | 7ca4379b3bef | MathToolsLab.jsx | 694c985329e6; whole stack c4cc70588205 |
| The choice shuffle is made even, 1 | aeeedf96e9db | 070c01df9e9f | QuestionEngine.jsx | 867aca867534 |
| with 2C | 05b4de48d6f4 | 3a71548a6895 | QuestionEngine.jsx, assignmentWorkspaceView.jsx | c787cf9f67aa |
| with 2C-MIN | 255da690e49c | 39ca8017d699 | the same two | 2f8d7aeacaab |
| TEKS-COUNTS-SUBMITTED-WORK | 5516218384f9 | f3043914ffda | TexasStandardsDashboard.jsx | dc81092adf22 |
- The shuffle's second patch on patch 1 alone: ledger 1, so still one pull request. Its lines and #925's in the same two files do not meet.
- Ran: The Balance 932 tests, the shuffle 3,329 with each second patch, TEKS 123, all pass; 17 plain checks 0 on each.
- My earlier words on each stand, with what each still waits for. TEKS-COUNTS changes numbers a teacher sees. I have not looked at it in either teacher view on this main.

**3. RECOVERY**
- Cut 6 alone 62f8c7911c29: the same file, tree 71e24956ef3e.
- Cuts 1, 1C and 1D on top of cut 6, 3e77011d2064: CONFIRMED, tree e336f6819c84, ledger 0, and 0 for the two together against main. The app's code after it is the same as when cut 6 goes on top of the three. 676 nearest tests pass, 17 plain checks 0.
- Whole stack 776041824246, as the lane gives it; as one branch its ledger is 1, as before.
- Cut 3, second form 21375ce07af6: ON HOLD, as the lane asks. The words are the ones I took and only the ledger record differs, but on this main it turns newTeacherView.test.mjs red ("the room counts who needs the teacher…"). I saw the same red on the whole stack: 5,613 pass, 1 fail. Do not land it.

**4. THE 16 LESSON-PDF TESTS** can run here now. The owner said yes to npm ci in this chat, and I ran it in a scratch copy of this main. lessonDraftFunction and lessonPdfText: 32 pass, 0 fail, on main 498674247c56. The 16 reds I named before were only the missing package.

Not run by me on this main: the full platform suite and the emulator suites on any of these stacks, and any browser job but Gate Rider's.

## 2026-12-24 01:02 UTC: RECOVERY CUT 6 ALONE ON MAIN 62f8c791: READ RIGHT. And two of record

**1. RECOVERY CUT 6, the form that stands on main alone (row 420): READ RIGHT.** TAKE once the lane's browser jobs for it are in and the owner has answered on the Warm-Up's 85%.
- Covers: claude/lane-recovery-turn-in-build, slice-patches/cut-6-recovery-limit-said-ALONE-ON-MAIN-5083a3cd6.patch, sha256 62f8c7911c29150e41a03cb8c5f4f615c4c6b4257c5db7c6228e951d3fd7fed9. Tree f6e0974a3f80 on main 5083a3cd6aac, rebuilt. Ledger 0.
- Against the form I took, 7e9aa97ce94e: every added line under src/ is the same. The one other difference there is a neighbouring line that belongs to cut 1. New: the test in a file of its own, the note, and the ledger rows' wording.
- The sentence says the limit that Recovery was taken under, so 85% for a Warm-Up by default. It shows only when the Recovery's own score was above the limit. No score changes.
- Broken by me, each red: the sentence always shown; the number fixed at 90; the line taken off the finishing page.
- Every platform and tools test that names Recovery, with switchLedger: 3,814 pass, 0 fail. 17 plain checks 0. No existing test edited.
- ORDER: after it, the one-pull-request form of cuts 1, 1C and 1D (9949676948b2) and cut 1 alone do not apply as they are. If this lands first, they need a new cut.
- On the 85%: the sentence is true and the number is main's own. Showing 90 to a Warm-Up student would be wrong. The other choice is to say nothing there.
- Not run: any browser job, the full platform suite.

**2. SIGN-IN-STORAGE-REFUSED, if all six sign-in patches land.** What lands then is the join, sign-in-storage-refused-over-password-reset.patch, sha256 starting cc5e9a377d01, not be522d925339. The app's code is the same line for line, compared by me, so my TAKE on be522d925339 covers the app's code in it. What differs: the ledger record of LoginScreen.jsx, and a stand-in browser window in two of the lane's own tests. In the order 362, numeric, 364, 365, 363, then the join, all six apply on 5083a3cd6aac, tree 590f914caf28, ledger 0 for each and for the whole; 634 tests naming these screens pass, 0 fail. The join itself is audit three's to read.

**3. TEKS-COUNTS-SUBMITTED-WORK (row 373): the verdict of record.** TAKE, on the owner's yes, given 2026-12-23 03:41 UTC (the entry of that time, below). sha256 f3043914ffda8dda43f41a5ee2fe0af3fdd9e4d4d4aaaef5d6c853544b344d26, tree 64d1f15e0d00 on main 44403d0d1fe9. I have not rebuilt it on a later main.

## 2026-12-24 00:52 UTC: SIGN-IN-STORAGE-REFUSED be522d925339: the verdict of record. It still stands

VERDICT of 2026-12-23 03:34 UTC: TAKE, on the owner's yes to its sentence.
- Patch: sign-in-storage-refused.patch, claude/lane-review-teacher-first-hour, sha256 be522d92533966ac6f777f0170f662e8170b7f0044a2eaf02861df74ba50d275.
- Tree then: 04c50e502e78, on main 44403d0d1fe9 with sign-in-no-firebase-text and sign-in-numeric-error-code before it. Ledger 0.
- It took the place of my verdict on the first cut, 5cc68fd39bc7 (TAKE with one change). The change is in it.

DOES IT STILL STAND, on main 5083a3cd6aac? YES. Checked 24 December.
- The same sha256. With the same two patches before it, 21b79b2b11f3 and 4f27de66ba39, it applies and gives tree 95f4bacfb356. Ledger 0 for each and for the three. I did not rebuild the tree of all ten.
- Main has changed one thing it touches since: #936 clears what Live Challenge kept on the device when a student leaves. In a browser that refuses storage, that clearing works on the stand-in too, and leaves other keys alone. Tried by me.
- Tests naming the sign-in, device storage and secure Test files: 594 pass, 0 fail. 17 plain checks 0.
- Not run by me on this main: a browser, the full platform suite, the emulator suites. My look at the built app was on the old base.

THE TICK BOX. Yes, I had seen it, though I did not say it in plain words. The patch's note says the sentence stands "in place of" the box, and its own test requires the box to be gone. My verdict said only that where sessionStorage alone is refused, "Keep me signed in" stays. In plain words now: where the browser refuses to keep the sign-in, the box "Keep me signed in on this device" is not shown, and this stands in its place: "This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab." That is right: the box would offer something the browser will not do. In every other browser the box is there as before. The owner should know it when reading their yes.

This closes the audit half of what Q347 asks. The other half, a clean full test run, is the lane's to write down.

## 2026-12-24 00:43 UTC: GATE RIDER 9E 04a4e917 and the new join cf422226: both READ RIGHT. ONE CHANGE for the stack, not for 9E: "Start over" drops a keyboard student's focus, as The Balance's did. From audit one, 24 Dec.

VERDICT: GATE RIDER 9E 04a4e917 and the new join cf422226: both READ RIGHT. ONE CHANGE for the stack, not for 9E: "Start over" drops a keyboard student's focus, as The Balance's did. From audit one, 24 Dec.
- Covers: claude/lane-build-gate-rider at 9a6bca0f6. Trees on 5083a3cd6aac, rebuilt by me: 9D 08506121dc53, 9E 17db7b715de4, EXIT-TICKET-TIMING-ENDS (06b166a7) 3eaf81b1e053, 5 2365c0ff3e38, whole stack with the join 704226a16817, all that the lane states as it states them. Ledger 0 for each patch and for the whole stack; the join on the patch before it 1, as before.

9E
- One word in GateRider.jsx, one new test file, one ledger row, one note. "Check my work" is the wording of the table workbench, the polynomial workshop, the systems workspace and The Balance.
- Broken by me: the old word back, the first test red; the cost dropped, the second red. studentToolWords.test.mjs with the switch on: 5 of 5.
- No existing test is edited. The browser checks that look for "Submit" press a button that costs a try, where the word is unchanged.
THE JOIN: against d467b0cf it differs only in the record of GateRider.jsx: 9E's row is taken away with the others, and the key of the one row left is new.

THE CHANGE, GateRider.jsx line 359
- In the real app, 1366x768 and 390x844: move a peg by key, Tab to "Start over", press Enter. The button switches itself off and focus falls to the page body.
- With FocusSafeButton in its place (one import, one line) focus stays on it, Tab goes on to "Sound", and the tool's platform tests pass, 51 of 51. I tried this myself.
- The dimming rule at gateRider.css line 134 covers :disabled only, so it needs [aria-disabled='true'] too, as The Balance's now has. A line in the KEYS check would hold it; ask for focus some time after the press, because at once it does not go red.
- This line was in patch 3 when I called it read right. I missed it there as I did on The Balance. A small patch after 9E would leave the read ones alone; the join is then cut once more.
- The − and + buttons also switch off at their limits, but they are not Tab stops, so a keyboard student is not caught there.

ALSO RUN on the whole stack, CI's fonts, math fonts loading: gateRider.mjs with gateRiderApp.mjs, 329 checks in the real app, 0 failed, exit 0. Switch off: the tool's tests with switchLedger 96 pass, 0 fail.
Not run: the lane's other browser jobs, the emulator suites, the full platform suite, first load and the switched-off build (the lane says byte for byte, 785 files).
HELD-GATE-RIDER-SWITCH-ON is not cut yet, so not read. It should carry the draft sweep's own journey for this tool.
No polish rows.

## 2026-12-23 23:48 UTC: THE BALANCE, patch 3 7ca4379b: MY CHANGE IS IN, DIFFERENCE CONFIRMED. TAKE when the lane's full CI browser list is in. From audit one, 23 Dec.

VERDICT: THE BALANCE, patch 3 7ca4379b: MY CHANGE IS IN, DIFFERENCE CONFIRMED. TAKE when the lane's full CI browser list is in. From audit one, 23 Dec.
- Covers: claude/lane-build-balance at 2393767cc, patch 3 7ca4379b3bef2418…; 1, 2, 4 and 5 the same bytes. Trees on 5083a3cd6aac, rebuilt by me: 3 2d9d553887f2, 4 84b6c393a6e9, EXIT-TICKET-TIMING-ENDS 74dfe5ef6e16, whole stack b9a788a4fbe3, as the lane gives it. Ledger 0 for each and for the whole.
- Only what you listed differs, with the ledger rows of those three files.

BROKEN BY ME
- "Start over" put back as a plain button: the lane's keyboard check is red, 3 runs of 3.
- A pan that goes dead after the first finished move: panIsItsButton is red now, on the new board.
- As cut, by keys: focus stays on "Start over", a second press does nothing, and Tab goes on to the next control.

THE DIMMING LINE
- The Lab's contrast, light and dark: 0 and 0, narrowed to this tool. Those runs do not show the dimmed, focused state, so I measured it.
- The dimming fades the focus ring too, while the used-up button still has focus. Ring against page: light 4.51, down to 1.90; dark 9.70, down to 3.05; forced colours 11.31, down to 2.45. It can still be seen, and only on a button with nothing left to do, which the contrast rule exempts. Step Algebra dims its own used-up "Start over" in the same way, at 0.5.
- OPTIONAL, not a condition: keep the ring at full strength by dimming the words and border by colour while the button has focus, not the whole button by opacity.

The comment about the picture's words is right now.

ALSO RUN: the lane's balanceScale.mjs whole 0; keyboard sweep for this tool, chromebook and phone, 0 and 0; Work View stage 4 for this tool on eight devices 0; all in CI's fonts with the math fonts loading. Switch off, whole stack: tests/tools with the tool's, the draft, the words, the Undo and the switchLedger tests, 2,209 pass, 0 fail; 17 plain checks 0. Switched-off build of 1 to 4 on 5083a3cd6aac: main's byte for byte, every file.
Existing tests edited: none in this cut.
Not run: the emulator suites, the full platform suite, first load with the switch on, the rest of CI's browser list.
No new polish rows.

## 2026-12-23 23:23 UTC: THE BALANCE, patch 3 e6178def: THE PANS MAY KEEP THE MOUSE, and the green is earned. TAKE WITH ONE CHANGE: "Start over" drops a keyboard student's focus. From audit one, 23 Dec.

VERDICT: THE BALANCE, patch 3 e6178def: THE PANS MAY KEEP THE MOUSE, and the green is earned. TAKE WITH ONE CHANGE: "Start over" drops a keyboard student's focus. From audit one, 23 Dec.
- Covers: claude/lane-build-balance at b351b93e7, patch 3 e6178defa424967b…; 1, 2, 4 and 5 the same bytes as before.
- Trees on 5083a3cd6aac, rebuilt by me: 3 efb0f266e16e, 4 51aa1ca4fe8e, EXIT-TICKET-TIMING-ENDS ef8f207c74a6, whole stack ac2309979b0f, as the lane gives them. Ledger 0 for each and for the whole.

IS THE GREEN EARNED? Yes, but not by the attribute.
- keyboardSweep.mjs takes role="presentation" on trust. Tool alone, switch on: 0 on chromebook and phone as cut; 1 on both without the role (mouseOnly 2). So by itself it is only marked.
- What earns it is the code and panIsItsButton. Pan and button call the same function. Plate, words, weight and empty space in a pan all do the same press; so does a finger.
- My own breaks of the pan or its button: it does the other side, it also starts over, it changes the board without the words, the button is out of the Tab order: each red. ONE GOT THROUGH: a pan that goes dead after the first finished move stays green, because every board starts at 0 moves. Please add one board with a move already made.

KEYBOARD-ONLY STUDENT: can do everything the mouse can, except keep their place after "Start over".
- In the real app, 1366x768 and 390x844, by keys alone: a wrong try, the rest of the solution, a right try. Focus stays on Submit after the wrong one and goes to "Next question" after the right one. No page errors. On the lane's page, by keys: breaking the scale and Undo as well.
- THE CHANGE. Press "Start over" by key: the button switches itself off and focus falls to the page body, in the real app too. The app's house answer is FocusSafeButton (components/common), used in Transformations, the sort board and others. I tried it here, one import and one line: focus stays on "Start over", and the tool's own platform tests pass, 36 of 36. toolFocusAndUndo.mjs holds this rule for other tools; a line in the lane's keyboard check would hold it here. The line was in the earlier cuts I called read right. I missed it.

SCREEN-READER STUDENT: yes, from what the browser hands over. I did not run a real screen reader.
- Both buttons are named "Place on the left pan" and "Place on the right pan". The pans are not offered as controls.
- Each press is spoken: "Add 3 on the left pan: it now holds 5x. The scale is tipping. Do the same to the right pan."; the break and why; Undo; Start over; the result. The picture's own words follow the board.
- One comment says more than Chromium does: "the picture is one image to a screen reader". Chromium still lists the picture's texts under it (x, x, −1, 5x − 3), with the role or without. A reader might read them after the picture's name. No change asked but the comment. Do NOT cure it with aria-hidden: the contrast review skips hidden text as decorative, so CI would stop checking the worths.

WOULD THEY KNOW THE BUTTON IS THE WAY? Yes. The first sentence says "place it on both pans", the buttons say "Place on the … pan", and the how-to names the button before the pan.

THE ORDER: right. Reading and Tab order are picture, Sound, what to do, how much, of what, the two pan buttons, Submit, Start over. A student chooses a move before placing it, so the choice belongs between. Left to right pan is one Tab.

"CHECK MY WORK": right. It is the exact wording of the table workbench, the polynomial workshop and the systems workspace. Where a try is spent it still says "Submit — uses 1 of 3 tries". studentToolWords.test.mjs with the switch on: 5 of 5; with the old word, red.

ALSO RUN: the lane's balanceScale.mjs whole, exit 0. Switch off: tests/tools with the tool's, the draft, the words and the switchLedger tests, 2,204 pass, 0 fail; 17 plain checks 0. The README's list of what the switch-on change must do includes the draft fixture I raised at 20:41. I did not rerun its 17 reds.
Existing tests edited: none in this cut.
Not run: the emulator suites, the full platform suite, the rest of CI's browser list, first load and a switched-off build on this main.
No new polish rows.

After the change I need only read the difference. TAKE then waits for the lane's full CI browser list.

## 2026-12-23 20:41 UTC: THE BALANCE, patch 3 cut again: DIFFERENCE CONFIRMED, READ RIGHT. TAKE when the lane's full CI browser list is in. From audit one, 23 Dec.

VERDICT: THE BALANCE, patch 3 cut again: DIFFERENCE CONFIRMED, READ RIGHT. TAKE when the lane's full CI browser list is in. From audit one, 23 Dec.
- Covers: claude/lane-build-balance at 7e80ebf69, patch 3 28f690f9092bc32e…. 1, 2, 4 and 5 are the same bytes as I read before.
- Trees on 5083a3cd6aac, rebuilt by me: 1 0f8c666611d6, 2 8c7099c48a6f, 3 66cdf5f162d0, 4 531d7f4b22bd, EXIT-TICKET-TIMING-ENDS 38f36e4d168e, 5 60ca7c75f752, as the lane gives it. Ledger 0 for each and for the whole stack; switchLedger passes after each.
- That stack uses a new cut of EXIT-TICKET-TIMING-ENDS, 06b166a781464343…. Against bd7687ec… it differs only in one ledger record (workspaceAssignmentActions.js).

YOUR THREE QUESTIONS
1. Only those words? Yes. Four phrases in BalanceScale.jsx ("put" to "place"), one new assertion with its comment in balanceScaleRegistration.test.mjs, and the tool's ledger record. The assertion goes red with the old button words.
2. Does the sweep truly make a move? Yes. Switch on, all 27 tools: exit 0, The Balance 2 records, 6 fields. With only the button words put back: 0 records, exit 1.
   The sweep checks that what is stored would be accepted. Except for two other tools, it does not reload the page, so I did. Left pan pressed, reloaded: the half move is still there. Right pan pressed, reloaded: 5x − 2 = 2x + 10 and the move are still there. No page errors.
3. Does another check read the old words? No. Nothing in main's src, tests or functions has them for this tool, and nothing in the five patches does.

ALSO RUN, switch on, CI's fonts, math fonts loading, because the new words are longer: the Lab's contrast, light and dark, 0 and 0 (narrowed to this tool); Work View stage 4 for this tool on all eight devices, 0; the lane's balanceScale.mjs, 0. Both buttons stay on one line at 1366.
Switch off, whole stack: 17 plain checks 0; tests/tools with the tool's own, the draft and the switchLedger tests, 2,116 pass, 0 fail.

FOR THE DAY THE SWITCH GOES ON, not a fault now: toolDraftSyncContract.test.mjs, "the browser sweep … covered every draft-backed tool", goes red with the switch on, because toolDraftSyncFindings.json has no row for The Balance. The change that turns it on must also run toolDraftSyncSweep.mjs --write and carry that file. I found no mention of it in the lane's README or status page. The same probably holds for Gate Rider; I have not checked. The tool's own five "off as shipped" tests go red too, as they should.

Existing tests edited: none beyond the lines I listed at 17:43.
Not run: the emulator suites, the full platform suite, first load and a switched-off build on this main.
No new polish rows.

## 2026-12-23 19:58 UTC: RECOVERY, three re-cuts for main 5083a3cd6aac: CONFIRMED. From audit one, 23 Dec.

VERDICT: RECOVERY, three re-cuts for main 5083a3cd6aac: CONFIRMED. From audit one, 23 Dec.
- Branch claude/lane-recovery-turn-in-build at 156c32c03. Cut 2 a4469fa421d130d7…, cut 4 61ec0d9dfbd9a536…, cut 5 4f8307d6b39b8056….
- Added and removed lines, compared by me with the old forms: cuts 2 and 4 differ only in the ledger record of gradebookTabView.jsx. Cut 5 does not differ at all. #901's two lines in that screen are not lines these cuts change.
- Trees, rebuilt by me, all as the lane gives them: whole stack 021d1c3c210f; cut 1, 1C, 1D and the test one at a time 53865906b7b2; cut 2 alone a3890aadd398; cuts 2 and 4 fa1a47c0e43a. So every other patch in the stack applies there unchanged.
- Ledger: 0 for each patch on the one before it. Against main: cuts 2 and 4 together 0; the whole stack 1, and 1 for the four one at a time. So cuts 2 and 4 can share a pull request; the whole stack cannot without a joined record.
- Ran on the whole stack: every platform and tools test file that names the gradebook, Recovery, teacherScreenClasses or feedback release, #901's own included, 5,604 pass, 0 fail. The 17 plain checks, 0. switchLedger after every patch, 0.
- Existing tests edited by the re-cuts: none beyond what the old forms did.
- Not run: any browser job, the emulator suites, the full platform suite, first load on this main. My earlier word on the patches stands, and so do the lane's full browser list and the owner's yes to the wordings.
No polish rows.

## 2026-12-23 17:43 UTC: THE FOUR IN YOUR ORDER, AND RECOVERY'S TWO RE-CUTS. My queue is empty after this. From audit one, 23 Dec.

VERDICT: THE FOUR IN YOUR ORDER, AND RECOVERY'S TWO RE-CUTS. My queue is empty after this. From audit one, 23 Dec.

All rebuilt by me on the newest main, 6cfea1a5890e. For every patch below: applies, ledger 0 on the patch before it (exceptions named), switchLedger.test.mjs passes. No fault found in any of them. "READ RIGHT" means it becomes TAKE when the lane's full unfiltered CI browser list is in; I have not seen a finished list from any of the five.

1. GATE RIDER, 1 to 9D, TIMING-ENDS, 5, join: READ RIGHT
- Files: 1 6db5f0b0…, 2 bbee6394bf6cb267… (new), 3 e10029f6080b5611… (new), 4 46e85519…, 6 934e1f15…, 7 4206e51c…, 8 18f31659…, 9A 632d0c58…, 9B e1fb0494…, 9C e5147cd046ef6e7d…, 9D 9716ac8a…, EXIT-TICKET-TIMING-ENDS bd7687ec…, 5 0c9ffe5c…, join d467b0cfb4e8048b….
- Trees: 9C e18d2cfb3fe6, 9D 5541f3853807, whole stack with the join 7f75f46ed7aa. Whole stack against main: 0. The join measured on the patch before it: 1, as expected.
- New 2 and new 3 differ from the old cuts in ledger records only.
- Real app, CI's fonts, math fonts loading, tree c9cdf3c3cf82 (on dc8f618d2): the lane's gateRiderApp.mjs, 329 checks, 0 failed, exit 0. My own repeat (three sizes, motion on and reduced, online and offline, misses 1 to 3): 0 bad of 144.
- One red on the way: "a last miss, by finger: scrolled while the cart was rolling". It checks the test's own timing, and I was running the platform suite beside it. Alone: OWN passed 3 of 3, then the full 329.
- My 9C fault is real in CI's fonts. With the noFocus line taken out: 12 of 144 bad, all reduced motion on a phone and online, and the lane's own check goes red (3 failed). That run was on the older tree, with math fonts refused.
- Switched off, 1 to 9D with the join (on dc8f618d2): every built asset is main's byte for byte. Only the build's manifest file differs, by the path of my packages folder.

2. THE BALANCE, all five: READ RIGHT. The hold on patch 3 is answered
- 1 67aea7fe478d2850… tree 83f2906e8fa0; 2 d5e144a2021ef2bd… 76ff9c35bc24; 3 ae0d6b03a2a2c763… baf6da826b4b; 4 74d15ff464a92d36… d3a212e7551d; TIMING-ENDS 10b8d3d75d8a; 5 e1f45f589b2acf40… 3f38dcdc93fd. Whole stack 0. New 2 differs in ledger records only.
- Your breaks, switch on, CI's fonts, math fonts loading, on 3f38dcdc93fd. I narrowed the Lab's list to this one tool; the checks were not touched.
| | contrast, light | contrast, dark | Work View stage 4, android-landscape |
|---|---|---|---|
| as cut | 0 | 0 | 0 |
| old balloon sizes | 1 (7 fail) | 1 (9 fail) | 0 |
| sideways-phone rule out | 0 | 0 | 1 |
  The lane's new unit test is also red with the old sizes.
- Real app, on abd84307a969: light and dark at 1366x768, 390x844, 844x390 and 768x1024. Nothing cut, no sideways scroll. Work View opens, solves, undoes and carries the work back (no opener at 390x844). A right answer says "Correct!". No request left the machine. The lane's balanceScale.mjs: exit 0.
- YOUR CONTRAST QUESTION. contrastReview takes the worse of two readings: the CSS background behind the text, which does not see SVG shapes, and the painted pixels in the text's box. So the 1.0 to 1 came from the check's rule, not from what a student saw. Changing the colours and leaving the check alone was right.
- Switched off, 1 to 4 (on dc8f618d2): built assets are main's byte for byte.
- Existing tests: patches 1 to 4 only add lines (one row each in toolDraftScenes, forcedColorsStylesheet and toolDraftRender, one CI step, one ciAreas line). No expectation is changed.

3. CHECKER FINDINGS, A1 to B6 and both joins: READ RIGHT, A4 included (my first audit of it)
- Files: A1 bcf1c87c…, A2 72868ca1cad8acfd…, A3 b426ca80…, A4 6a3ab12f0ef9f167…, B1 33e8f188…, B2 8e4ed6da…, B3 7097dfb9…, B4 7bb3c659…, B5 a182e541…, B6 ae999711…, join A1-to-B6 132f2c2b…, join B1-to-B6 ac6cf3b2….
- Trees: A2 df3d8983d458, A4 dbfd64be67f9, B6 6cb0bc723a17, first join 633a8a3d44c8, second 633139fc1f0c.
- Ledger: no join, 1 against main. First join against main, 0. Second join on landed A, 0. So use the first if all ten go together, the second if A has already landed.
- Code against the cuts I confirmed: one renamed function in B3, a changed context line in A2; the rest is tests and records.
- My sweep, about 932,000 answers. On dc8f618d2 the re-cut stack gives the same verdict as the old stack on c9734b4b6 for every one. On 6cfea1a58 the patches change the same kinds of answer as before.
- A4 (\sqrt3 read as \sqrt{3}, one digit only): right. \sqrt32 is 2√3, never √32.
- A2: its new example is red without it. The known-gap test is red once the radical reader learns the comma.
- Platform suite, all ten with the first join, on dc8f618d2 (before the new A2): 22,352 pass, 16 fail. All 16 are the two lesson-PDF files; pdfjs-dist is not installed here, and plain main fails the same 16. With the new A2, on 6cfea1a58: the platform files that touch these readers, 1,093 pass, 0 fail.
- The owner's yes is still needed. Note for the owner: with B4, 9+16=25 is wrong for the key 3^2+4^2=5^2.

4. The choice shuffle is made even: READ RIGHT. 1 070c01df… tree e94eebadf638; with 2C 3a71548a… tree 66d571d5829f; with 2C-MIN 39ca8017… tree 71266ed5284e.

5. RECOVERY'S TWO RE-CUTS: CONFIRMED, ledger records only, as the lane says
- cut 1 b33881b1dab2b7f7… tree 29e65beac41f; then 1C, 1D and the test, 2f8ab03de9d0.
- one pull request 9949676948b2604d… tree b111fec26bfd; with the test 9bafb622e4c6, whole stack 0.
- Cut 1, 1C, 1D and the test one at a time: 0 at each step, 1 as a whole. If they land together, use the one-pull-request form.

Also run on the four top trees (Gate Rider and The Balance whole, checker with the first join, shuffle both ways, all on dc8f618d2): the 17 plain checks, tests/tools and switchLedger, all exit 0.

FONTS: WHICH OF MY RESULTS CHANGE STANDING
- I did use a linked packages folder, for every browser run before today's reruns. My server log shows the math fonts refused.
- Rerun with both kinds of font right, now counted: Gate Rider in the real app (6, 9A to 9C), The Balance in the real app.
- Not counted, and replaced by those: every earlier layout look of mine at the two tools.
- They stand as behaviour only, drawn in Inter: recoveryHoldJourneys, typedEntryRefusal, fractionTemplateGrading, dolCloseCopy, the presence hook run.
- The 403 "no page errors" failures I saw in recoveryHoldJourneys, on plain main too, fit your link fault. I have not rerun it to prove that.
- The TEKS 24px work rested on source and style sheets, not a browser. It is unchanged.

POLISH ROWS (switch on only; nobody sees them today)
| where | what a visitor sees | embarrassing in a demo | who sees it | file | made-up data |
|---|---|---|---|---|---|
| The Balance, Work View | Two Submit buttons and two "start over" buttons at once: in the tool, and in the side bar. I did not check whether other tools do the same | no | student | src/tools/balanceScale/BalanceScale.jsx | 5x - 3 = 2x + 9 |
| The Balance, phone upright | The picture's box is much taller than the scale, so the move buttons start below the first screen | no | student | src/tools/balanceScale/balanceScale.css | the same |

NOT DONE BY ME: any lane's full CI browser list; the emulator suites on these cuts; the full platform suite on any stack but the checker's; browser runs on 6cfea1a58 other than the Balance breaks.

Nothing pushed. The owner has not given me push permission in this chat, so my page is still only here.

## 2026-12-23 12:13 UTC: GATE RIDER 9A to 9D and the joined records: 9A, 9B and 9D read right. 9C: TAKE WITH ONE CHANGE. On a phone with reduced motion, the words after a miss end up off screen, and the lane's own check fails here because of it. My two missed cases in patch 6 are fixed.

GATE RIDER 9A to 9D and the joined records: 9A, 9B and 9D read right. 9C: TAKE WITH ONE CHANGE. On a phone with reduced motion, the words after a miss end up off screen, and the lane's own check fails here because of it. My two missed cases in patch 6 are fixed.

Lane at 0165ee477. On c9734b4b6bbe every tree matches the lane's, through 9D a3ad18fdafa3 and 5 52df5a639673. Hashes read: 9A 632d0c58…, 9B e1fb0494…, 9C 2bc0e322…, 9D 9716ac8a…; 1 f3e914ca… and 2 faf3d360…, which differ from the old cuts in record files and in main's lines around the switch table; EXIT-TICKET-TIMING-ENDS ec991bd7….

**The fault, in the real app, sealed.** gateRiderApp.mjs: 299 checks, 3 failed, exit 1. The lane reports 0 failed.
- I repeated those cases, two misses, four times each: 390x844 with reduced motion, 4 of 8 bad (after miss 2, 83% in view). 844x390 with reduced motion, 8 of 8 bad: after a miss nothing the platform says is in view. The same at a slower processor (4 and 6 of 8), and on old main 2e9ff54b9. With motion on, and on a laptop, 0 bad.
- **Why:** the phone layout scrolls back to Submit one frame after it takes the focus. 9C puts the page back only while a cart is riding, and with reduced motion no cart rides.
- **The change I tried:** listen with the same `afterFocus` while the page settles on the words. Then 0 of 48 bad. The lane has it.
- I do not know why the lane's machine passes. CI's step runs this file, so as it stands CI may go red.

**Patch 6's two cases, now right:** three misses with reduced motion end on the closed card at all five sizes, and "Correct!" is in view at 1366x768.
**My own walk, laptop and phone:** a student who goes on working during the ride is left alone, and Tab after the last miss is never fought. No request left the machine.

**Edited checks.** On main: forcedColorsStylesheet and the tool draft lists gain a line each (patch 3). The lane's own: section INVIEW of gateRider.mjs is retired, and the real-app file covers it. By reading, one expectation is looser and named: at 844x390 "all in view" became "from its first line, as much as fits", because the lesson's bars leave about 150 pixels.

**GATE-RIDER-JOIN-RECORDS (2df2c602…): CONFIRMED** on main 5e709c6d28ac, only for ONE pull request. The ledger against main exits 1 without it (6 hunks with no box, 70 gone) and 0 with it, on 1 to 9D (7afd2fdad355) and on everything (36f0e946519a). switchLedger 14 of 14. Six files, records only. **It must be cut again after 9C changes.**

**Ran:** 263 tests of this tool, exit ticket timing and #939's rule; tests/tools; 17 plain checks. Off build with 1 to 9D: the same as main's, 784 of 784 files. All pass. **Not run:** the full suite, the emulator, CI's other browser jobs. Switch off, 9A, 9B and 9D are a TAKE once those are in.

**A CORRECTION OF MY OWN.** Today my script printed the exit code of the wrong command, so the "ledger exit 0" in my verdicts since 07:31 was not measured in most cases. I have measured it again, properly, for every patch that still stands: Recovery's stack, checker A1 to B6, the shuffle pair, the nine separate patches and Gate Rider, on both new mains. All are exit 0, and every tree is as I reported. The Balance I have not measured again, since it needs a new cut.

**Main 5e709c6d28ac:** all of those apply unchanged. Last trees: Recovery with the test-only patch fa89f4c5ba23, checker B6 72f459644391, shuffle 2A bd7f258c5d8d, Gate Rider with the join 36f0e946519a. tests/tools and switchLedger pass on each of the four.

| where | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Gate Rider on a phone, switch on, after Submit | A large empty space under the picture for the second or two the cart rides, where the result will appear | no | student | src/tools/gateRider/gateRider.css, .gr-result[data-waiting] | the lane's made-up lesson |
| Gate Rider, switch on, Submit pressed twice with nothing changed | The same answer uses a second try, with no warning. By reading, answer boxes do warn ("This is the same answer as your last try") | no | student | src/tools/shared/useToolSubmission.js:8 | the same |

## 2026-12-23 11:09 UTC: RECOVERY on c9734b4b6bbe, rows in order: my CONFIRMED of 2c137b77 and 57f5af9f is withdrawn, and the new cuts are CONFIRMED. No other re-cut I confirmed today has rows out of order.

RECOVERY on c9734b4b6bbe, rows in order: my CONFIRMED of 2c137b77 and 57f5af9f is withdrawn, and the new cuts are CONFIRMED. No other re-cut I confirmed today has rows out of order.

**My miss.** I ran the ledger script and picked tests by the word Recovery. switchLedger.test.mjs was not among them. On the withdrawn joined patch it is red here too, 1 of 14. I now run it on every cut.

**Confirmed.** Each differs from the audited form only in the ledger file gradingFunctions.js.json:
- Joined 1 + 1C + 1D: 3ffed0d301d215000704653f4f9a5c618e090616a8475210d3f3bf2578aed7d3, tree ca254ef9c32e
- Cut 1: c63388a59ecdae7cf0f1cb3f5a7a005cc268207e4903d0eeac01369a1e33e159, tree 9c144d45f828. Never without 1D.
- 1C after cut 1: efcb5b03ee59bd347ce0e5e5133e93b29e85d675fbc32c58396a9d994e6bb2d6, tree 07cc4ee544a0
- Cuts 2 to 11 unchanged on the joined patch, tree after 11: 6ecdfbae75f1. Ledger script exit 0 and switchLedger 14 of 14 after every one.

**The test-only patch: TAKE, in its newer form.** The lane replaced 62d74abc with 15a51eaa2a0036ddeea2f5a8d92153a424e9929bade3e2ca20d29898cb5c3563 while I was reading. Last in the stack, final tree 6b48a610d996f863b427f0759ad3c6f169edf7ee.
- It holds my #939 finding: a saved tool answer cut short or too long is held for the teacher, and a whole one is marked.
- **Edited checks:** recoveryToolFamilyServerGrading.test.mjs gains one test. sectionRecoveryTurnIn.test.mjs (emulator) gains three; its helpers take an optional question list, and no old expectation changes.
- **Broken by itself:** with toolResponseContract.mjs from before #939, both files go red in the cut-short and too-long cases only. Clean: 4 of 4, and 27 of 27 on the emulator.

**The others you asked about,** switchLedger 14 of 14 after each patch on the new main: the shuffle pair, the TEKS two, checker A1 to B6, PASTED-QUESTION, RESPONSE-HISTORY-TIMES, SECURE-EXAMS-BUTTONS, STUDENTS-LIST, TEKS-ITEM-ANALYSIS, TEKS-OPENS-ON-CLASS-COURSE, ACTION-CENTER-TABLE.

My other runs on the new main, sent at 10:55, were on the same code and tests; only that ledger file differed. Still waiting: the lane's browser list, the full suite, the owner's yes.

Next: Gate Rider 9A to 9D. No polish rows.

## 2026-12-23 10:55 UTC: NEW MAIN c9734b4b6bbe: the choice shuffle re-cut CONFIRMED; the checker patches and nine others carry over; four stacks need a new cut.

NEW MAIN c9734b4b6bbe: the choice shuffle re-cut CONFIRMED; the checker patches and nine others carry over; four stacks need a new cut.

**The choice shuffle is made even** (lane at 50bbc2e2): patch 1 070c01df9e9f6675fd5d19496991b4148e0b59caa614f66ec903d20b4f09dfe1, 2A c1ea450af31088cbd61922f94f55fe40d5ff8d199fa0b46dcec6067dcc13231f: CONFIRMED.

**Unchanged files that apply clean, so my reading carries over** (tree after, ledger exit 0 each)
- Checker, in order: A1 d48e66d4acc6, A2 691fd384191d, A3 d87f250e6153, B1 7fde34aa54a1, B2 bc259c5250cb, B3 b8b12bcc0bb8, B4 21838a513511, B5 f7b1c12af254, B6 337ca8faa8f5. #932 changed graders beside them, so I graded the 931,993 answers again with A and B on the new main: 14 differ from the old main, all from #932 itself (bracketed unfinished sums, now refused). 1,460 tests on answers and practice, tests/tools and 17 plain checks pass.
- Each alone on main: PASTED-QUESTION-KEEPS-ITS-SECTION d43a42271b51, RESPONSE-HISTORY-TIMES 3c7931385623, SECURE-EXAMS-BUTTONS 722cd7526e0b, STUDENTS-LIST-READS-CLEAR 34c35d5e27c5, TEKS-ITEM-ANALYSIS 0cc4451ec8c1, TEKS-OPENS-ON-CLASS-COURSE 080d77b4a3ec, TEKS-SCREEN-BUTTONS 70b3e9f5259e, TEKS-ROW-4-BOTH 6db7808d33d9, ACTION-CENTER-TABLE 67f69ca02052.

**No longer apply, a new cut is needed**
- EXIT-TICKET-TIMING-ENDS (864c9a38): main now has the ledger file it creates, workspaceAssignmentActions.js.json. Gate Rider 5, The Balance 5 and the held UPGRADE wait on it.
- Gate Rider 1 (the switch table) and 2 (a ledger file). The later patches need these two first.
- The Balance 1 (the switch table and vite.config.js) and 2 (a ledger file). I have not read patch 3, as you asked.

**Which standing verdicts have had tests/tools (2,029):**
- On the new main, run by me: Recovery's twelve, checker A1 to B6, the shuffle 1 and 2A, and all nine patches above except TEKS-ROW-4-BOTH, those eight applied together.
- On an older main: The Balance, switch off and on. For Gate Rider I ran only its own tool tests; the lane reports all 2,058.
- Every other verdict of mine has not had it.
- Plain checks (17 of them, lint included; not the two builds): Recovery's twelve, the checker and the shuffle only.

I did not check my older verdicts whose patches may have landed or been replaced since.

No polish rows.

## 2026-12-23 10:55 UTC: RECOVERY on new main c9734b4b6bbe: both re-cuts CONFIRMED, the twelve give the lane's final tree. But the lane's reading of #939 is not quite right: it does reach Recovery, in one rare case, and for the better.

RECOVERY on new main c9734b4b6bbe: both re-cuts CONFIRMED, the twelve give the lane's final tree. But the lane's reading of #939 is not quite right: it does reach Recovery, in one rare case, and for the better.

**The two re-cuts** (lane at 6759f5c63). Each differs from the form I read only in the ledger file gradingFunctions.js.json.
- Joined 1 + 1C + 1D: 2c137b77865d2b60f887377b2d5d268291951fc735688482e8202d275c517f9a, tree 9adc550526f3
- Cut 1: 57f5af9fbc049fde7c4aeb31d2aa7ae7701ec332925f09630e5a888826f5c303, tree debbc4490ee8. Never without 1D.

**The twelve, one at a time, ledger exit 0 each:** joined 9adc550526f3, 2 c80a1aa276c6, 3 f4b8791ae933, 4 5f837a466185, 5 43233b4a2840, 6 c44a882e4dbe, 7 ebd11bf645e5, 8 c098613efd34, 8B 254d1098746c, 9 39ebc8acc472, 10 d0454b57ce7c, 11 31594f6cf892. Final: 31594f6cf89298809166b7f8eccea6060244e7b2, as the lane says.

**Does #939 reach Recovery's marking?**
- Its main change, in submissionIngestion.mjs, does not. Recovery never calls it.
- **It also changes two shared files that Recovery does use:**
  1. toolResponseContract.mjs, through Recovery's saved answers (recoveryAnswerDraft.mjs). A saved tool answer that arrived cut short or too long was read as blank and scored 0. Now it is read as damaged, so the Recovery is held for the teacher. I ran both cases on the old main and the new one: "unanswered, 0" before, "held" now. A blank answer still scores 0, and a whole one is marked as before.
  2. questionGraders/literalWorkspace.mjs: a typed answer with no key was held for the teacher before and still is. Only the reason stored with it differs. By reading.
- So no whole answer is marked differently. A student with a damaged saved answer gets a teacher instead of a 0. The lane's page should say this, and nothing needs to change in the patches.
- Of the other merges, #930 (units) and #932 (fraction sums) also reach Recovery, because it uses the same graders as lessons. Of 931,993 answers on shipped boxes, main's move changes 14, all odd spellings where a bracket makes a rational expression into an unfinished sum. They are now refused, as #932 intends.

**Ran on the final tree:** 3,723 platform tests that mention Recovery, tests/tools 2,029, 34 Recovery tests on the emulator, and 17 of CI's plain checks, lint included. All pass.
**Not run:** the full platform suite, the web and functions builds, CI's browser jobs (the lane's 80 are queued), first load on the new main.
**Edited checks of main:** recoveryHoldJourneys.mjs:438 (cut 11), recoveryV2Visibility:68 (cut 8), livePresence:31 (cut 3). Read and broken in my look-back; those patches are unchanged.

Each stays a TAKE once the browser list is green and the owner says yes to the words.

No polish rows.

## 2026-12-23 09:56 UTC: TEKS-SCREEN-BUTTONS and TEKS-ROW-4-BOTH, cut again for the 24px check: CONFIRMED, my point is closed. They still need the owner's yes, and the lane's list of CI browser checks, which I have not seen for these two.

TEKS-SCREEN-BUTTONS and TEKS-ROW-4-BOTH, cut again for the 24px check: CONFIRMED, my point is closed. They still need the owner's yes, and the lane's list of CI browser checks, which I have not seen for these two.

claude/lane-polish-fixes-teacher-data at 7f77177b0, rebuilt by me on main 2e9ff54b9, ledger exit 0 each:
- TEKS-SCREEN-BUTTONS: e715a97276bc35f0813baf665c0b9dd0446d801355cb3d8ab0402d6477cfc186, tree b0352a5cf8e5 (was 7488b327)
- TEKS-ROW-4-BOTH: 58928eeaad0dccf531237f8e5d5f1aacc2dc1ee2b5345943ff31c735a7e4c9b4, tree b0eb5faacad2 (was 3b735268)

**The difference** outside the ledger and notes is one test file, 11 lines added. Nothing under src/ changed.

**The edited check:** tests/platform/accessibilityNamedControls.test.mjs, from line 426.
- Old: each control carries its own inline 24px height. New: no rule for the shared class, in any state, width or style sheet, may set a height under 24px.
- Main's own copy on the patched code: 26 pass, 1 fail, in this test only, as it should be.
- Broken by itself, in both patches: red for a pressed chip by min-height and by height, a phone-width rule, a height in em, and the class losing its height. Green for a taller chip.

**What it still cannot see:** a rule that reaches the buttons without naming the class plainly, such as `.tw-row button`, `:is(.tw-chip, .y)` or `[class~='tw-chip']`. Main's inline height would beat such a rule. I searched every style sheet and found none that makes these controls smaller. I would accept it as it is.

**Ran:** that file, 27 of 27 on both. **Not run by me:** the full suite, a browser.

No polish rows.

## 2026-12-23 09:50 UTC: LOOK-BACK at edited checks (two messages)

LOOK-BACK at edited checks: two are weaker than main's, one only in a corner. Neither lets a fault through today.

- The choice shuffle is made even, patch 1 (740599b1): one edited test line is weaker; the patch's own new test covers it. One line to change.
- TEKS-SCREEN-BUTTONS (7488b327) and TEKS-ROW-4-BOTH (3b735268), accessibilityNamedControls.test.mjs:426: reads the shared chip height, and would miss a smaller height set for a pressed chip only. No such rule exists.
- The rest that I ran are as strict as main's or stricter: Recovery 3, 8 and 11, checker A1, B1 and B2, PASTED-QUESTION, TEKS-COUNTS, LIVE-CHALLENGE-LEVEL, PATH-KEEPS-TYPED-ANSWER, SECURE-TEST-FACTOR-BOX-KEY, BELL-OFFLINE, PATH-COURSE-REFRESH-LOCKED, E1.
- Patches already on main: read, nothing looser.
- Not run: NEW-VIEW-NO-CLASS, solver support slice 0, LATE-TEST-ANSWERS 1.


## 2026-12-23 08:50 UTC: RECOVERY, your three questions. All good; my 08:48 message crossed with yours and has the detail.

RECOVERY, your three questions. All good; my 08:48 message crossed with yours and has the detail.

1. **Cut 6, second form (7e9aa97c…): CONFIRMED.** Against the form I passed, only the ledger file studentRecoveryModel.js.json differs. Code, tests and words are the same.
2. **The real stack: same tree.** I applied the twelve one at a time on main 2e9ff54b9927 and any failure would have been printed. None failed, and the last tree is 4e073354fe94a80804ee2481e208a16b0c2f84fe.
3. **Earlier trees I rebuilt myself. All of these stand:**
   - 1ab7277a6697: ten patches, up to cut 8, on 2e9ff54b9
   - 4a56aac14482: the eleven with 8B
   - bf6ea3f2c5b9: the joined patch
   - Also 9438f4065afb (cut 1 + 1D), 4fa0fe2b68d5 (cut 10), 03f1c27a38e8 (cut 11 on the eleven). On main e9327740c: ba4eda619f96 (the four), 303cf52c21d8 (cut 8), a989ab09d43c (8B), 7ab62a873e87 (the ten of that time)

The one tree I could not rebuild is 47fffd398dac. Treat anything the lane ran on it as run without cuts 6 and 11. I cannot vouch for which tree the lane's own test and browser runs used, only for the trees and for the runs in my verdicts.

No polish rows.

## 2026-12-23 08:48 UTC: RECOVERY, cut 6 cut again on the joined patch: CONFIRMED. All twelve now apply in turn on main 2e9ff54b9927, and the clash I reported is gone.

RECOVERY, cut 6 cut again on the joined patch: CONFIRMED. All twelve now apply in turn on main 2e9ff54b9927, and the clash I reported is gone.

claude/lane-recovery-turn-in-build at e49d5cb4a. New cut 6: 7e9aa97ce94ef9e0039dbcd35ee8a18672c2fbf77d95d699b0ce09a23e901de5. It differs from the one I passed only in the ledger file studentRecoveryModel.js.json.

Applied by me in the lane's order, ledger exit 0 for each patch against the one before it: joined 1 + 1C + 1D bf6ea3f2c5b9, 2 d3340c5990f5, 3 813118ce35b4, 4 ab7b2913a09b, 5 8e52018bc1cd, new 6 a3e4bd2435d3, 7 f03ac955f066, 8 7277e44a7c14, 8B 0939397eac80, 9 ddf5828d61a9, 10 cde5672fee1b, 11 4e073354fe94 (full: 4e073354fe94a80804ee2481e208a16b0c2f84fe).

- **My earlier runs still count.** The code and tests of this tree are identical to the stack I ran recoveryHoldJourneys.mjs on; only ledger files and one note differ. 37 tests on the changed files pass here too.
- **For the integrator:** if all twelve go in ONE pull request, the ledger check against main exits 1: 4 hunks have no box and 8 recorded ones are gone, because later cuts rewrite lines of earlier ones. It then needs `--write-pending --prune` and boxes for the 4 joined hunks. One pull request per cut, in this order, has no such problem.

What the Recovery patches still wait for is unchanged: the lane's list of CI browser checks, now running on this tree, and the owner's yes to the words.

No polish rows.

## 2026-12-23 08:46 UTC: RECOVERY LANE, four patches: cut 1D, the joined patch of 1 + 1C + 1D, cut 10 re-cut and cut 11 all read right. One thing to fix before landing: cut 6 does not apply once 1D is in. Each is a TAKE on the owner's yes to its words, once the lane's list of browser journeys is in.

RECOVERY LANE, four patches: cut 1D, the joined patch of 1 + 1C + 1D, cut 10 re-cut and cut 11 all read right. One thing to fix before landing: cut 6 does not apply once 1D is in. Each is a TAKE on the owner's yes to its words, once the lane's list of browser journeys is in.

claude/lane-recovery-turn-in-build at e3795a9bb, rebuilt by me on main 2e9ff54b9927, ledger exit 0 for each on its own base:
- 1D, on cut 1: dcded94f47a32f539ca7a6162a3d0bdf8f835112ac4346a26614a277cab14d3a, tree 9438f4065afb
- Joined: e3d5b00fc529fd3ec3cf20933055072bc9aebaaf90e0893f177eefb324d8b8b1, tree bf6ea3f2c5b9
- 10: 53a4ef52828f8326200a3f9ddb30b236d30281cd658f0eb48a967a6330be4131, on the eleven, tree 4fa0fe2b68d5
- 11: 9de272bc202e53c3c8441e150237c26957b283cdc64df767de99ceba9a083e6b, on 10, tree 03f1c27a38e8

**To fix: the lane says all fourteen apply in turn (tree 47fffd398dac). For me they do not.**
- I tried 1D in all 13 places after cut 1. Before cut 6, cut 6 fails; after cut 6, 1D fails. On the joined patch, cut 6 fails as well.
- The clash is only in the ledger file studentRecoveryModel.js.json, where both add a row at the same place. The code and tests apply cleanly.
- So the lane should cut 6 again on top of the joined patch, and 11 after it. Or it should say the order and command it used.

**1D and the joined patch.** I ran CI's recoveryHoldJourneys.mjs myself, the real app, at all three screen sizes:

| Tree | Checks passed | "The student never reads incorrect" |
|---|---|---|
| main 2e9ff54b9 | 441 | holds |
| cut 1 alone | 435 | fails 6 times (S1 and T2) |
| joined patch | 441 | holds |
| cuts 1 to 11 with 1D's code | 441 | holds |

All four runs exit 1 here, because 9 "no page errors" checks fail on main as well. The page is refused some files (403); I take that to be my linked packages folder, but did not trace it. The lane reports exit 0 on its rig.
- The joined patch has exactly the code and tests of the three. Only three of the lane's own ledger files differ.
- The new sentence is true: "A question you leave blank earns no credit."
- **Cut 1 must never land without 1D.** I would use only the joined patch.

I passed cut 1 without running this journey. That was my miss too.

**10, the difference:** my change is in. In my own browser and emulator run, a teacher who was on Home earlier now sees "Checking", then "6 working now" at 0.2 seconds. Offline it stays on "Checking". The false zero never showed.

**11:** four sentences say "Grade Export". The one browser check it edits asks for the new name and refuses the old one, so nothing is loosened. "Grade Transfer" is still on other screens, not this lane's (row below).

**Ran:** 3,750 platform tests on the joined patch and 3,768 on cuts 1 to 11, all pass. First load is under main's: student Home 289 compressed bytes less with the joined patch, 298 less with the whole stack.
**Not run by me:** the other journeys, the full suite, cut 10 in the whole app (the lane did that).

| where | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Action Center, a grade upload item | The button says "Open Grade Transfer" and the text says "ready in Grade Transfer", while the menu says Grade Export. Read in the code, not seen on screen | no | teacher | src/components/teacher/TeacherActionCenter.jsx:20, src/platform/teacher/teacherActionCenter.js:188 | none |

## 2026-12-23 08:46 UTC: CHECKER GROUP B, cut again so each patch pays its own first load: DIFFERENCE CONFIRMED. My reading stands: B1 to B6 are TAKE on the owner's yes, once the lane's list of CI browser checks is in.

CHECKER GROUP B, cut again so each patch pays its own first load: DIFFERENCE CONFIRMED. My reading stands: B1 to B6 are TAKE on the owner's yes, once the lane's list of CI browser checks is in.

claude/lane-checker-findings-build at 3ff4ee430, same base. All trees rebuilt by me, ledger exit 0 at each step:
- B1 33e8f1882b43… (unchanged), tree 99136a08e474
- B2 6019d02bccae0b4cdce752dcf4021648bb8a854f58ab8d158ed603da86cbed8d, tree 2c81d5c29a6b
- B3 2e22414692905d3f4300d8be9b83d9346748079e5892a71d296e6f357b604356, tree 2ab7794cea31
- B4 d4268e25c1a861385ec5dfc82edc019763ac2c4430736fb275816eee975184ba, tree 45961fccb0e4
- B5 418273519705765f47b3d63b40088c07bcd32af053e69a960fee0536e4b275a6, tree c31f782cb4a4
- B6 ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5, tree a2bc86053184

- **Same answers.** After all six, the 931,993 graded answers are identical, line for line, to the cut I read before. So are 1,400,000 random comparisons of inequalities. Patch by patch, my list of named spellings changes at the same patch as before.
- **By reading,** the shorter code does the same thing. One difference is possible in principle: brackets that do not match, such as `(a]+b)`, are split differently. That is not an answer anyone could be right with.
- **First load** against group A, compressed, student and teacher Home: after B1 −24, B2 −50, B3 −62, B4 −64, B5 −67, B6 −67. Each patch is smaller than or equal to the one before.
- **Ran:** 1,120 tests on answers, grading and inequalities, all pass.
- **Browser:** my two runs were on the earlier cut. The lane's list should be run on this one.

No polish rows.

## 2026-12-23 08:15 UTC: CHECKER GROUP B, re-cut, and the new B6: my three changes are in and every one of the six reads right. Under your new rule none is a TAKE yet: the lane has not sent its list of CI browser checks. When that list is green, B1 to B6 are TAKE, on the owner's yes.

CHECKER GROUP B, re-cut, and the new B6: my three changes are in and every one of the six reads right. Under your new rule none is a TAKE yet: the lane has not sent its list of CI browser checks. When that list is green, B1 to B6 are TAKE, on the owner's yes.

claude/lane-checker-findings-build at 6d76eee5d, on main e9327740c with A1 to A3, all rebuilt by me, ledger exit 0 at each step:
- B1 33e8f1882b43… (unchanged), tree 99136a08e474
- B2 d83850902fa040af9da4d839cfd49bafe3837f5bd91d4347c01c462cd5cb2948, tree f4159c039b59
- B3 2b069f43a9a4d53765745a2d33753096148a12d6ca9f954aa1d45a349fe113ea, tree f440fd31f4d3
- B4 bd40dc02e239a260dc4645c2fb9350b46b99355895f5ef194f5c55ec23dc183e, tree 74d7ece85a9a
- B5 914b91264fee672b6b9be73874e064f968ae40144ec8db1e22bfa75af7f35226, tree 4ed723ee1ab1
- B6 6f313641c368a36fa7339b0df34f89722c153b8385eadf71cc2a6a70f5b284ea, tree 45ea8af8849f

**I graded the same 931,993 answers again, before and after B1 to B5.** On shipped boxes no key's own spelling changes, and no answer a student would naturally write goes from right to wrong.

**What changes, for the owner:**
- **B1:** one term in brackets, `(5x)`, goes from wrong to right.
- **B2:** an unsolved inequality, `2x>8` for `x>4`, goes from right to wrong in My Math Path. In a lesson it is held with a sentence and no try is spent. `V(t)<8`, `(x)>5`, `5<(x)` and `{x}>5` are right again and are not held.
- **B3:** the solution, `x=2`, is wrong where the box asks for the equation.
- **B4:** `49=49` is wrong for `7^2=49`. `10^-2=.01`, `.5^2=1/4` and the `0.5*4=2` group are right again.
- **B5:** the multiplied-out line is wrong where point-slope form is asked for. `y-2=3(x-6)/4` and the like are right again.
- **B6:** in "Practice one like this", an unsolved inequality now says to compare with the worked solution. In 23,684 comparisons only unsolved inequalities and unnatural spellings such as `x*1>5` changed. Nothing else did.

**Small things left, none a reason to wait:**
1. The hold still stops four odd spellings the grader takes: `1*x>5`, `x+0>5`, `x^1>5`, `x>5+0x`. No try is spent, and the sentence is good advice.
2. B4 on a teacher's own question: every power in the key must be in the answer. For the key `3^2+4^2=5^2`, the line `9+16=25` is now wrong. That is the rule as written, but the owner should know it. No shipped box is like this.
3. B4 does not reach a negative or fractional power: `4=4` is still right for `16^(1/2)=4`, as on main.
4. B5 lets two multiplied-out lines through, as on main: `y-2=(-4x+24)` and `y-2=-\frac{x}{2}+3`.

**The rewritten reader of compound inequalities** ("x<2 or x>5") is the same as main's: 1,400,000 random comparisons of my own, about 38,800 of them equal pairs, 0 differences.

**Ran:** 1,523 tests on answers, grading, inequalities and practice, all pass. Both builds pass. First load with A1 to B6, against main e9327740c: sign-in 0, student and teacher Home 23 compressed bytes smaller. The B patches alone add 33 to group A, so B without A would add bytes.
**Browser, behind my block, on the last tree:** typedEntryRefusal exit 0 (248 checks), fractionTemplateGrading exit 0 (104 checks). I did not run them on main; you say main's own CI is green. They are the two I judged nearest, not the whole list.
**The repository's planner names these workflows for the lane:** full-platform-suite, accessibility-certification, answer-acceptance-audit, interactive-capability-certification, live-challenge-option-b, student-pass3-emulator-journeys, student-runtime-browser-gates, student-teacher-journeys, theme-certification.
**Not run by me:** the full suite, the emulator. The new hold sentence was not looked at in the real app.

B6's file, practiceLikeThis.js, still needs naming by the integrator.

No polish rows.

## 2026-12-23 08:05 UTC: GATE RIDER 8 (method lines, called by nothing): TAKE. Your condition (a) holds. Condition (b) does not hold for one kind of question, so it needs your ruling before any screen calls the lines.

GATE RIDER 8 (method lines, called by nothing): TAKE. Your condition (a) holds. Condition (b) does not hold for one kind of question, so it needs your ruling before any screen calls the lines.

Lane branch at 87ac856e4, on main 2e9ff54b9 with 1, 2 (re-cut), 3, 4-CI, 6 and 7:
- 8: 18f31659f8a1517748c2f82fbc827932089358a2f568025004798110619f319c, tree c7fcb55205fc, ledger exit 0
- 9 (not to be taken): 111c0eacb811…, tree 9d30d183bee0, ledger exit 0. 5 pass, 2 fail, as the lane says.

**(a) Only on a question closed for that student: holds.** I added the one missing line in a scratch copy and ran the lane's test on the real question screen: 7 of 7. No line shows with no try, one miss, two misses, after a teacher reopens it, or while the result is held back. By reading, the other screen that could draw it is Review My Work, which shows only what the server releases.

**(b) No finished track: not always.** Each line is written from its own fact, as the lane argues. But the lines can still add up to an answer.
- Example that the teacher's side accepts: "x is a factor", "(x − 1) is a factor", "dividing by (x − 2) leaves remainder 0". The lines say put a peg at 0, at 1 and at 2. Those are all three pegs, and with no height to meet, any stretch works. That is a finished track.
- The same three pegs with one height fact leave only the stretch to find.
- In 645 made-up solvable questions, 22 had all three pegs named, and 15 of those had no height fact.
- The lane's test does not see it, because it looks for a track written as p(x) = …, not as pegs.

**My advice:** accept it. The student's question is closed, and the facts on the screen already say the same thing to anyone who can read a factor. But the design page and the file's own note say the lines never name a finished track, and that must be corrected, with a test for this case. If you want (b) kept to the letter, the lines must stop saying "Put a peg at 2" whenever the facts name three pegs.

**True in every case I tried:** no peg the lines ask for was missing from any right track.

**Ran:** 76 Gate Rider tests pass with patch 8.
**Browser:** none needed for 8, because no build holds it. The screen that will call it needs one, in the real app.

**On patch 6:** I have the two faults, and I withdraw my TAKE of 6 on its own until 9A is in. My run was on the test page only, and began at the third try.

No polish rows.

## 2026-12-23 08:04 UTC: THE BALANCE, re-cut on main 2e9ff54b9927: DIFFERENCE CONFIRMED for patches 2 and 4, all five trees match. My TAKE stands with the switch off. Switch on: not proven.

THE BALANCE, re-cut on main 2e9ff54b9927: DIFFERENCE CONFIRMED for patches 2 and 4, all five trees match. My TAKE stands with the switch off. Switch on: not proven.

claude/lane-build-balance at 1c1ca1e72, applied by me in order, ledger exit 0 at each step:
- 1 e53fc8c695bf…, tree c390b2d5668a. Same bytes as I passed.
- 2 774b7013cfece8f88aa88c5e4a2f9b57be2e45ccda75dc841290a874cbf59367, tree dfde8a3c517f. Only submissionIngestion.mjs.json, a ledger file, differs.
- 3 9d6193c91d6b…, tree eecaa88b51ba. Same bytes.
- 4 78f2e6ccafeef94711ff9f256a3ee1374a4082a408befeec3976525e1fe6b4c0, tree a543e634c1d0. The added lines are the same; only main's lines around them differ.
- 5 e1f45f589b2a…, tree 1ab343b2be39, on EXIT-TICKET-TIMING-ENDS 864c9a38 (tree 76f301ad31c3). Same bytes.

95 of the patches' own tests pass on the last tree.

**Your two questions**
1. **The lane's network block:** this does not change what I can vouch for. Every browser look my TAKE rests on was my own run, or the lane's check run again by me, behind my own block. That block is a network with no way out, plus a log of every refused request.
2. **CI's browser checks:** this does. I did not run them on The Balance.
   - Switch off: the app I built with patches 1 to 4 on main 44403d0d1fe9 was the same as main's, all 784 files, so a student or teacher gets the same app. I did not build it again on 2e9ff54b9. Patch 4 changes CI itself, and the checks that serve the source rather than the built app still need the lane's list.
   - Switch on: hold it as not proven until the lane's list is in. The three things I listed before the switch goes on still stand.

No polish rows.

## 2026-12-23 07:20 UTC: RECOVERY LANE CUT 10 (the assignment page's live numbers): TAKE WITH ONE CHANGE, then the owner's yes to its two sentences. The false "nobody is signed in" can still show for about a second, and stays if the teacher is offline.

RECOVERY LANE CUT 10 (the assignment page's live numbers): TAKE WITH ONE CHANGE, then the owner's yes to its two sentences. The false "nobody is signed in" can still show for about a second, and stays if the teacher is offline.

claude/lane-recovery-turn-in-build at 975e28f57: 7c241d67822fc8485124860200ff2f5875d3157d2fe5396ff38c409146397cde. Rebuilt by me on main 2e9ff54b9927 and the eleven (4a56aac14482): tree 688a79665db9, ledger exit 0.

**The fault it fixes is real,** and the design is right: the page listens to its own class while a lesson that is not closed is open, and stops when it closes.

**The change.** The app keeps a copy of what it has read on the teacher's device, and a listener's first answer can be that old copy. The patch takes it as the student's answer. I ran the lane's own hook in a real browser against a local emulator, with six students all working:

| Case | As sent | With the change |
|---|---|---|
| The teacher was on Home ten minutes ago, then opens the lesson from Assignments | "0 working now, 6 not signed in" for 1.0 second, then "6 working now" | "Checking…", then "6 working now" after 0.14 second |
| First visit, nothing kept | right | right |
| Offline, nothing kept | "0 working now, 6 not signed in", and it stayed (watched for 15 seconds) | "Checking who is working now…" |

The first case is the usual one: a teacher starts on Home. On a slow school network the false count would last longer than here.

The change: do not count an answer that came from the device's copy, and ask the listener for metadata changes too. Without the second half the page can wait for ever when the copy is already right. The lane has the exact lines.

**The lane's four points**
1. Numbers from the screen behind: I would accept it. It needs a Home that has only just loaded, and lasts about a second.
2. Offline: closed by the change above. Home has the same weakness, and that is separate work.
3. A student who cannot be read: said truthfully. A teacher who is not the students' assigned teacher would read "Could not check 30 students" beside zeros, which is better than today's "30 not signed in".
4. The real rules: it reads the same documents in the same way as Home. By reading only.

**Ran:** 1,113 tests on the page, presence and listeners, all pass. Build passes; first load 0 bytes on all three pages.
**Not run by me:** the full suite (the lane's is still running), lint, the real rules, the whole page in a browser.

| where | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Assignments, open a lesson in session, with cut 10 as sent | "0 working now, 6 not signed in" for a second, then the true numbers. Seen with the hook on a bare page, not in the whole app | yes | teacher | src/platform/teacher/useClassPresence.js, the onSnapshot call | six made-up students, s1 to s6 |

## 2026-12-23 07:16 UTC: RECOVERY CUT 8B (no "ready" under "Ended"): TAKE, on the owner's yes to the words, together with cut 7.

RECOVERY CUT 8B (no "ready" under "Ended"): TAKE, on the owner's yes to the words, together with cut 7.

claude/lane-recovery-turn-in-build at 33b194e82: b56a37cad0c1a44ae48499842a983ede7e6e85355767c86621671878d6c07490. Rebuilt by me on main e9327740c, the four, 7 and 8 (303cf52c21d8): tree a989ab09d43c, ledger exit 0. All eleven on main 2e9ff54b9927: tree 4a56aac14482, as the lane says.

- It changes words only, in two lines of one panel: "ready — " goes from "MathMaster makes fresh versions of this question" and from "prepared Recovery versions".
- It uses the section's own status, the same one its chip reads, so the words cannot disagree with the chip. An open lesson, Pre-Flight, a section that is not ready and a question that is not ready keep their words.
- Nothing else in the app calls this function.
- The ledger exits 1 if 8 and 8B go in one pull request, as the lane says, because 8B rewrites lines of 8. The integrator should make one joined patch of the two, or send 8B after 8.

**Ran:** 3,697 tests, every platform test file that mentions Recovery, all pass.
**Not run by me:** the full suite, first load, a browser.

No polish rows.

## 2026-12-23 07:16 UTC: CHECKER GROUP B, five held drafts: B1 TAKE, B3 TAKE, B2 TAKE WITH CHANGES, B4 and B5 TAKE WITH A CHANGE. All need the owner's yes. Not one of the five should be shown to the owner as "no right answer is newly marked wrong" until the three changes are in.

CHECKER GROUP B, five held drafts: B1 TAKE, B3 TAKE, B2 TAKE WITH CHANGES, B4 and B5 TAKE WITH A CHANGE. All need the owner's yes. Not one of the five should be shown to the owner as "no right answer is newly marked wrong" until the three changes are in.

claude/lane-checker-findings-build at 2e1456ca4, rebuilt by me on main e9327740c with A1, A2 and A3. Each ledger exits 0 against the patch before it:
- B1 33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e, tree 99136a08e474
- B2 bc8638fa5f33801cbf514297500c86b9be26629f7f0b0bed2bc1b809ef2604c1, tree 8e5b71f72095
- B3 c5f4d3896fbed2e029335a458ff5c1273b5ed3b131f2f1e8d3916eb0d6434bf8, tree a5003dfcdc61
- B4 0779eab0cf6786659cf54696c1ba26ee814ba193c64b87921da01e1a053d50ca, tree 0dceeed991aa
- B5 15b95828e01b51b819221ca4f0a9a30306deeac56196ed8cd2df1ae609693dec, tree 2e08c246d929

I graded 931,993 typed answers on 18,518 shipped boxes (lessons and My Math Path) before and after. No key's own spelling changed verdict, and the screen and the server agree as often as before. Every change is in the lists below.

**B1, one term in brackets: TAKE.** Wrong to right only: `(5x)`, `(-12x^7)`. Still refused: `((…))`, `-(…)`, `-12(x^7)`, `(-6*2x^7)`.

**B2, an inequality not solved: TAKE WITH CHANGES.**
- As intended: unsolved lines go right to wrong in My Math Path, and are held with the sentence in lessons. `5<x`, `x>10/2`, `x>-(5)`, `x>√2` and `X>5` stay right.
- **Must change: the lesson hold stops answers the grader still marks RIGHT.** For key `V<8`: `V(t)<8` and `8>V(t)`. Also `(x)>5` and `\left(x\right)>5`. The student is told to get the letter alone when it is alone, and cannot submit a right answer. The hold must fire only when the grader refuses the answer.
- **Must change: `5<(x)` and `{x}>5` go right to wrong.** Both are solved. `(x)>5` stays right, so the side matters when it should not.
- `x*1>5` and `-(-x)>5` also go right to wrong. I would leave those.
- Good side effect: `$x>5$` and `{x|x>5}` were marked wrong, and are now held with no try spent.
- Not covered: a single-answer question of type `literal`, and a table cell, still take `2x>8` for `x>4`, and likewise `49=49` and the multiplied-out line. No shipped lesson has such a key; a teacher's own question could.

**B3, the solution given for the equation: TAKE.** Right to wrong only for `x=2`, `2=x`, `x=2.0` in a box that asks for the polynomial equation. A key such as `y-5=0` would no longer take `y=5`. None is shipped.

**B4, `49=49`: TAKE WITH A CHANGE.**
- On shipped boxes, only `49=49`, `49^1=49` and `7^2=49.0` go wrong, on 6 versions.
- **Must change: on a teacher's own question, right answers go wrong because a number is written another way.** Key `10^{-2}=0.01`: `10^-2=.01`, `.01=10^-2`, `10^-2=1/100`. Key `0.5^2=0.25`: `.5^2=.25`. Key `0.5*4=2`: `.5*4=2`, `1/2*4=2`, `4*0.5=2`, `0.5(4)=2`. At the least, `.01` and `0.01` must count as the same number, and so must a decimal and its fraction. Limiting the rule to keys with a power, as in the finding, would also clear the `0.5*4=2` group.
- Not even: `8=8` for `5+3=8` goes wrong, `4=4` for `8/2=4` stays right.

**B5, point-slope multiplied out: TAKE WITH A CHANGE.**
- As intended: the multiplied-out line goes wrong where point-slope form is asked for. A box that takes any form still does.
- **Must change: a point-slope line with the bracket inside a fraction goes right to wrong.** For slope 3/4: `y-2=3(x-6)/4` and `y-2=\frac{3(x-6)}{4}`. The bracket is still there; the pattern does not find it inside a fraction. Shipped boxes have whole-number slopes only, so this reaches a teacher's own question.

**Your two questions**
- **The test helper is as strict as before: yes.** I planted 27,145 wrong sentences; it gives the same result on every one before and after B2. Without the helper's fix, 189 would slip through. After B3 to B5 three lines differ, all still flagged.
- **"Practice one like this":** a part asked in one of the item's own boxes uses that box's grader, so it already refuses an unsolved inequality. Only a part with no box of its own still takes one (practiceLikeThis.js, from line 839). It is ungraded. I would fix it in a small patch of its own in the same release, and not hold B2 for it.

**Ran:** 1,153 tests on B5 (the lane's five new files and every test on answers, grading and inequalities), all pass. So no test catches the faults above: each change needs a test with these spellings.
**Not run by me:** the full suite, the emulator, a browser. The lane reports 22,187 / 22,185 / 0 / 2 and 959 emulator tests passing.

When the re-cut comes I will grade the same answers again and confirm the difference only.

No polish rows.

## 2026-12-23 07:15 UTC: GATE RIDER, re-cut 2, re-cut 6 and patch 7: TAKE all three.

GATE RIDER, re-cut 2, re-cut 6 and patch 7: TAKE all three.

Gate Rider branch at 7538b461d, all rebuilt by me on main 2e9ff54b9927, ledger exit 0 at each step:
- 2 on 2e9ff54b9: dbcdf439b4c8a78476e566ed68138565c58af2ce0a52588ccc51c834b0b018bc, tree 4adfc8d291c9
- 6: 934e1f1561596d078321cd66b5a8de8a4fa58800898e1e0e917d7262ccdb4b56, tree 955b301190c2
- 7, on 1 to 4 and 6: 4206e51cd3eb5aac89aa30fc54167524caa5db0f502418ea6c29573111ac9b4b, tree 1efefbe8801b
The other trees match the lane's too: 1 99d874921298, 3 83c3f7e56c35, 4 e38eff232b7b, TIMING 3ac934c0d7e3, 5 f63932457d18.

**Re-cut 2:** only the ledger file differs from the one I passed (two entries joined to #929's one).

**6** replaces 1aa5d169…, which I had passed with one change and which the lane withdrew for a fault I missed: under reduced motion the closed card grew under the bottom bar. In my own browser run, with full and with reduced motion:
- Left alone, the page ends with the whole card clear of the bar (card ends at 685, bar starts at 703).
- After a wheel or a finger scroll, the student stays where they went.
- No page errors.

**7:** the label reads "The track", a closed question has no "Skip the ride", and the focus goes to the first peg when the ride ends.

**Ran:** 72 tests pass. The lane's browser check behind my network block: 947 checks, 0 failed, nothing got out. With the switch off, the build with 1 to 4, 6 and 7 is the same as main 2e9ff54b9, file for file, so first load changes by 0 bytes.
**Not run by me:** the full suite, the emulator.

No polish rows.

## 2026-12-23 06:29 UTC: THREE PATCHES: Recovery cut 7 (a closed lesson does not say "Ready") TAKE and cut 8 ("its own Question Family" in plain words) TAKE; PASTED-QUESTION-KEEPS-ITS-SECTION, my change made, TAKE. All three on the owner's yes

THREE PATCHES: Recovery cut 7 (a closed lesson does not say "Ready") TAKE and cut 8 ("its own Question Family" in plain words) TAKE; PASTED-QUESTION-KEEPS-ITS-SECTION, my change made, TAKE. All three on the owner's yes

**RECOVERY 7 AND 8,** claude/lane-recovery-turn-in-build at a35463e0c, rebuilt by me on main e9327740c and the four approved patches (ba4eda619f96), ledger exit 0 for each:
- 7: 0ce5f14f13b0b754a5d2d17abc020d2733edf0ddffaa8cea60bdf5237c305d98, tree 9d614b890f04
- 8, on 7: 25ec7799eb4aafd8ca64df66675834b0c77a8f8251d42a86e95c0ea97119bb21, tree 303cf52c21d8

**7 is true and changes only words and a colour.** It uses the same rule for the final date as the grading does, in school time, to the last moment. An open lesson, Pre-Flight, a lesson with no final date, and a section that is not ready all read as before. "A student you give more time can still use it" matches what the server does.
**One thing to decide before the owner sees the pictures:** under the grey "Ended", each question still says "ready — MathMaster makes fresh versions of this question". It is true, for a student given more time, and the text saying the lesson closed is right above. But the patch's own note and test say nothing there says "Ready", and a visitor may trip on it as they did before. Dropping "ready — " once a lesson has ended would settle it. I would do it; it does not hold the patch.
**8 changes one string,** in the assignment page and Pre-Flight, and it is true for the questions that show it.

**Ran:** 700 tests on Recovery, the assignment page and content upgrades, all pass. Build passes; first load 0 bytes on all three pages by my measure. I looked at the lane's laptop picture of a closed lesson. Not run: the full suite (the lane's is still going), a browser.

**PASTED-QUESTION-KEEPS-ITS-SECTION,** difference from a22b23cd… only: cc5b33397b99454985fcfc9721139dc4b1d4c9df6dd9a29626bc22a9f11cbe85, tree 68c65220cbd7 on main 44403d0d1fe9, ledger exit 0. It is the guard I asked for and one test, nothing else. 8 of 8 pass; taking the guard out turns the new test red. The full suite and first load on this cut come to you from the lane.

No polish rows.

## 2026-12-23 06:18 UTC: RECOVERY LANE, cut 1C (a turned-in Recovery records which questions ran out of tries) TAKE; cut 9 (the teacher is told the limit) TAKE on the owner's yes. Cuts 7 and 8 wait for your answer to the lane

RECOVERY LANE, cut 1C (a turned-in Recovery records which questions ran out of tries) TAKE; cut 9 (the teacher is told the limit) TAKE on the owner's yes. Cuts 7 and 8 wait for your answer to the lane

claude/lane-recovery-turn-in-build at 122921970, rebuilt by me on main e9327740c and the four approved patches (ba4eda619f96), ledger against the four exit 0 for each:
- 1C: 2181f5dcd881a8b5db44fe78e8cd78bf4d2d8b043a0b0b3aa70f62d6705ad2c9, tree 21f2ff541a17
- 9: d32e422ae6e9f63536cdf71b85fe4e5745303803a91c53f85fea835276b9312e, tree 155c2aaf104a
- All ten patches together: 7ab62a873e87, as the lane says.

**1C changes no score and nothing on a screen.** It adds one fact to a question that has no answer.
- It is written only when the server turns answers in, never on the student's own Submit.
- The fact comes from the student's browser, so it could be false. It can only sit on an unanswered question, and all it can do later is keep that question closed. It cannot raise a score.
- **Emulator, run by me:** the turn-in 24 of 24, with one question out of tries beside one never opened; the two other Recovery suites 8 of 8. Letting the fact sit on an answered question turns its test red.
- **Landing rule:** on main before the release that first carries cut 1. Do not let that release go without it: a Recovery turned in before it can never say which questions were used up.
- It has no visible part, so I see nothing in it for the owner to approve beyond the Recovery rule they already said yes to. Your call.

**9 is true whenever it shows.** It uses the limit that Recovery was taken under, and says nothing when the score is within it, when the limit is 100, or when a teacher kept the original. With cut 6, the student and the teacher now read the same sentence, so they belong in one yes.

**The design:** my four corrections are in, as I meant them.

**Ran besides:** 795 Recovery and gradebook tests with all ten on, all pass. Not run: the full suite, a browser. No polish rows.

## 2026-12-23 06:07 UTC: PASTED-QUESTION-KEEPS-ITS-SECTION, the new cut: TAKE WITH ONE SMALL CHANGE, on the owner's yes

PASTED-QUESTION-KEEPS-ITS-SECTION, the new cut: TAKE WITH ONE SMALL CHANGE, on the owner's yes

Assignments and Library lane, 35970b283. sha256 a22b23cdd3370c2e4a31ea80d5f8f3bfb702b66eb8cc81d119a7e354613c919f, tree b7dbcdbdab2179544fbd289e2821a801d85c1d4b, rebuilt by me on main 44403d0d1fe9, ledger exit 0. Difference against eea34531… read only, as asked. This replaces my TAKE on that cut.

**The new case is right.** A Quiz question wrongly marked "practice" is put right by a reply that says "quiz", in any letter case. A third role is still refused, and so is its own role with another section's id. A reply that names no role leaves the mark alone.

**The change: a lesson whose sections have no ids.** The new helper finds the section by `section.id === existing.sectionId`. With neither there, `undefined === undefined` picks the first section. I ran it: two Quiz sections, then an exit ticket, no ids. The exit ticket question, with a reply that says "quiz", is accepted and saved in the Quiz. The cut before refused it.
It is unlikely in practice: saving a lesson in the app writes ids, and all 57 checked-in lessons have them. But it is the very fault this patch exists to stop, and the fix is a few characters: `section.id && section.id === existing.sectionId`. I tried it: refused again, and the patch's own tests still pass. Please add the case to the test. (The live-protection phrase must stay inside the 900 characters its test reads; this line is above that function, so it should not move.)

**A lesson students already have:** still safe. The live check refuses any reply that changes a question's role, the mending one included, so no saved answer moves. A wrong mark there cannot be mended this way, as before.

**Ran:** 118 tests around the question editor, all pass. Dropping either half of the new rule turns the new test red. Not run: the full suite, a browser; the lane's counts stand for those.

REPAIR-IMPORT-KEEPS-SECTION sits on top of this one, so it moves again with the change. No polish rows.

## 2026-12-23 05:54 UTC: GATE-RIDER-6 at 1aa5d169… is WITHDRAWN by its lane, so my TAKE WITH ONE CHANGE from 05:41 UTC no longer stands: do not take that cut. The lane found that under reduced motion the closed card grows after the page moves to it, and its last line slides under the bottom bar. I did not catch that: I ran their check, which passed, and did not look at the card once its mathematics had set. A new cut (edd40bc4…) and a small seventh patch are coming; I have asked that the touch fix be in it. 4-CI on e9327740c (c3f3843a…) still stands: TAKE.

GATE-RIDER-6 at 1aa5d169… is WITHDRAWN by its lane, so my TAKE WITH ONE CHANGE from 05:41 UTC no longer stands: do not take that cut. The lane found that under reduced motion the closed card grows after the page moves to it, and its last line slides under the bottom bar. I did not catch that: I ran their check, which passed, and did not look at the card once its mathematics had set. A new cut (edd40bc4…) and a small seventh patch are coming; I have asked that the touch fix be in it. 4-CI on e9327740c (c3f3843a…) still stands: TAKE.

## 2026-12-23 05:46 UTC: RECOVERY "OPENS AGAIN", third version (2f439e1d9): CONFIRMED. The rule is ready to build from

RECOVERY "OPENS AGAIN", third version (2f439e1d9): CONFIRMED. The rule is ready to build from

All eight gaps are taken in. Where the lane differs from me on the Late Pass date, it is right on both points, so latePassStore.mjs needs no change and leaves the integrator's list. Read against main e9327740c with the four cuts and cut 1C; the test there is 4 green and 24 red, each red where the rule is missing.

Four small corrections went to the lane, and none needs another read: a second place that writes the student's record must carry the new date; one case in the design cannot happen, because both teacher functions already refuse it with a clear message; the student's page needs the new date as well as the mark; and one rule for how it is read.

Cut 1C (2181f5dc…) is not audited yet: the lane asked me to wait for its emulator run. By reading it looks right. The rule it needs: on main before the release that first carries cut 1.

Still for the owner: the two questions (I agree with no to both), and the new sentences, with pictures. No polish rows.

## 2026-12-23 05:45 UTC: THE BALANCE, five patches: TAKE all five, switch off. Patch 5 goes last, after EXIT-TICKET-TIMING-ENDS. Three things to settle before the switch ever goes on

THE BALANCE, five patches: TAKE all five, switch off. Patch 5 goes last, after EXIT-TICKET-TIMING-ENDS. Three things to settle before the switch ever goes on

claude/lane-build-balance at f0c9fe336, base main 44403d0d1fe9. Every hash is as you sent it, every tree rebuilt by me: aa7f21d2557e, f5c3233fa015, dd260ea05d4d, a1b2f1cb55a9, and 7754328f9382 for patch 5 on top of 864c9a38…. Ledger exit 0 for each. Patch 4 needs the re-cut you expect on newer main.

**(a) Grading: nothing changes for any other question, switch off or on.**
- All 57 checked-in lessons, 1,729 questions, compiled, checked, answered and read three ways: main, off, on. Identical every time. 826 of those answers got a real mark, 340 of them right, across 11 kinds of question.
- **The server decides.** On the emulator, 6 of 6: a forged verdict and an equation sent by the browser are ignored, a move that is not legal is refused, and a right answer is held for the teacher while off.
- **The arithmetic,** against my own: 13,113 equations, 52,452 answers, 0 disagreements, and every answer marked right ended on the true value of x. Odd input is marked wrong or not marked; nothing breaks.

**(b) Off means off.** The built app is the same as main's, all 784 files. First load off: 0 everywhere. On: sign-in +14, student +231, teacher +242 by my measure.

**(c) The line in the Full Assignment Audit.** I pressed both buttons in a browser, behind both blocks. On, a Balance question for the Exit Ticket: both refuse with the full sentence, and nothing is sent. For Classwork: both send. Off: both send as today.
**With Gate Rider's 1 to 4, both orders:** 190 of 190 tests each way. Two files need a hand, as the lane says (responseInspectorView.mjs, toolSchemas.js). Sixteen ledger files need more than keeping both sides: joined that way they are not valid JSON.

**(d) Patch 5** fails its third test without EXIT-TICKET-TIMING-ENDS and passes 3 of 3 with it.

**(e) The teacher's screens, switch on.** View Student Work reads well: the start, each move with its equation, where it ended, and where the scale broke. The question editor refuses to save a Balance question in the Exit Ticket, in the same words. No page errors.

**Ran:** the full suite and the tools tests twice, 24,242 tests each.
- Off: 24,224 pass, 2 skipped, 16 fail. The same 16 fail on plain main in my container, which cannot read PDF files.
- On: the same 16, five tests that exist to say "it is off", and nine more, below.
- The lane's browser check, 9 of 9, nothing got out. Eight faults of my own, all red.

**Before the switch goes on (none of this holds the patches):**
1. **EXIT-TICKET-TIMING-ENDS on main,** as the lane says.
2. **Nine tests of main go red with it on.** Eight are lists and surveys that must learn a new tool: the accessibility scenes, the answer-key examples, the Enter survey, the draft survey, the grading coverage page, and three that read the registry's text. The calculator tool, also off, trips the same eight, so whichever goes on first pays for them. The browser surveys must be run again, not just edited.
3. **The ninth is its own: Work View.** The Balance declares itself exempt because "a second, enlarged copy has not been certified". On main only a read-only tool may be exempt, and the reason is not true on the screen: a student sees "Open Work View", and it opens the enlarged tool. I pressed it, and it works and looks good. Declare it as a real Work View and certify it, or take the button away.

**For the owner, small:** the changed pan always drops for "add" and "multiply" and lifts for "subtract" and "divide", even when the pan holds only balloons or the number is negative. That is on purpose, so the tip never hints at x.

Not run: a touch screen, a screen reader, the signed-in app, patch 4's step on GitHub. No polish rows beyond the lane's own.

## 2026-12-23 05:41 UTC: GATE RIDER, two patches: 4-CI re-cut TAKE; 6 RIDE-IN-VIEW TAKE WITH ONE CHANGE (a finger's scroll is not noticed, and the page takes the student away from where they went)

GATE RIDER, two patches: 4-CI re-cut TAKE; 6 RIDE-IN-VIEW TAKE WITH ONE CHANGE (a finger's scroll is not noticed, and the page takes the student away from where they went)

claude/lane-build-gate-rider at 14714f626, rebuilt by me on main e9327740c, ledger exit 0 at each step:
- 4: c3f3843aaf67f9aa330baaef52a2bc04929044fd212d543495a345cd50c612f0, tree dc3496781ce2. Against the patch 4 I took, only the lines around it moved. It replaces that one.
- 6: 1aa5d169e1feaa7d0701497e65c9b67bb29df16bc5d1f45406f071406f5f628c, tree 3cd11b92000b
Patches 1, 2, 3 and 5 are the same bytes I took before.

**The change for 6.** The tool notices a student's own scroll by the mouse wheel and keys, and the lane says it does not notice the scroll bar. It does not notice touch either, and that matters more: a tablet, a phone or a Chromebook with a touch screen. I ran it on the last miss at 1366 by 768:
- wheel: the student scrolls to 203 and is left at 203;
- finger: the student scrolls to 253 while the cart rides, and when it stops the page jumps to 803. Twice, the same both times.
One more listener, `touchmove`, beside the wheel's fixes it: I tried it and the jump was gone. Add a touch case to INVIEW. The scroll bar can stay as it is.
With the switch off nobody is affected, so this must be in before the switch goes on. Since 6 has not landed, I would put it in now.

**The points the lane asked me to look at**
- **The mark and two variables on the page:** cleared when the page moves on and when the tool closes. After a right answer or a first miss they stay until the student changes the track, submits again or leaves the question. All they do is keep the picture in view with the verdict, so that is harmless.
- **The scroll margin rules** reach the platform's result box only while that mark is there. I saw the mark gone after the ride.
- **One scroll a ride,** none after the wheel, one plain step under reduced motion, and the focus does not move. The lane's check holds each, and I ran it.

**Ran:** the lane's browser check behind both blocks: 900 checks, 0 failed, nothing got off the machine. 135 tests around it pass. The build with the switch off is the same as main's, 784 files. Not run: the full suite, the emulator, the signed-in app.

**One polish row, from patch 3, not new:**

| where | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gate Rider, a wrong answer on the last try, while the cart rides | "Skip the ride" is on screen but greyed out, so the ride cannot be skipped the one time the student most wants the solution | no | student | src/tools/gateRider/GateRider.jsx, the button sits inside the closed question's locked area | the browser check's cubic track |

The Balance: the run with the switch on is nearly done; verdict next.

## 2026-12-23 05:23 UTC: RECOVERY "OPENS AGAIN", second version (e44fe4a69): CONFIRMED WITH THREE GAPS. The full verdict went to the Recovery lane; this is what you need

RECOVERY "OPENS AGAIN", second version (e44fe4a69): CONFIRMED WITH THREE GAPS. The full verdict went to the Recovery lane; this is what you need

My first five gaps are taken in correctly, and the lane's five new decisions are right. Read against main 761c10b81bf7 with cut 1 wording B; no emulator, no browser. Three things to fix in the design:

1. **G7: a question whose tries were used up looks like a blank.** The page saves "tries used up", but the turn-in does not store it. So that question would open again, and the server would mark a fresh answer on it. **This touches cut 1.** I recommend cut 1 stores that one fact at the turn-in before it lands. It changes no score, and without it every Recovery turned in before the second cut lacks it. Your call, since cut 1 is approved and any change means a new hash.
2. **G8: the Late Pass mark does not record the student's own date before the pass.** With two passes on one assignment (a class may allow two), or a pass finished early (that switch is off), the pass reads as a teacher's time and could open a Recovery. Fix: the pass stores that one date. It may add latePassStore.mjs to the integrator's file list.
3. **G6: the page would still not see the mark.** Putting it in the student's view is not enough, because the page's own reader drops it. I ran it.

One of the lane's tests, "the final date removed", really tests a date moved earlier.

**For the owner's questions:** I agree with the lane's no to both. A corrected support plan alone, and a removed final date, should not open a Recovery. Two things to tell them with it:
- Taking away only the late date leaves the due date as the end.
- If a teacher gave a replacement question and time ran out on it, giving more time later will not open that Recovery.

I found no reader the lane missed that would say something untrue. No polish rows.

## 2026-12-23 05:16 UTC: RECOVERY LANE, two small cuts: 5 (a heading for each part of the lesson) TAKE; 6 (the student is told the limit) TAKE. Both on the owner's yes to the words

RECOVERY LANE, two small cuts: 5 (a heading for each part of the lesson) TAKE; 6 (the student is told the limit) TAKE. Both on the owner's yes to the words

claude/lane-recovery-turn-in-build at 5101173c0, slice-patches/held/. The Recovery lane asked me for this on your word. Rebuilt by me on main e9327740c with the four delivered patches (tree ba4eda619f96):
- 5: 429aa9247e3555bdc0e778955b54e78c55ed4c73a6dcefdacc6cf7f752d86c66, tree alone 96996f09d88a
- 6: 85d523712414f28f157dbc067c1505fd0ef2789f750c7f760e4506c7ededc62a, tree alone 931348f34664
- Both: tree 89036b8e774f, in either order. Ledger against the four: exit 0 for 5, 6 and both.

**5. No grade, card or stored value changes; only where the sentence stands.**
- The Recovery sentence cannot get lost in the move. I drew headings for lessons whose questions name their part, whose sections alone name it, whose question disagrees with its section, and with a Classwork question marked as an exit ticket. Wherever there is a sentence, its part has a heading.
- Every part the app knows (all eight) has a name here. An unknown one gets no heading, so its cards would sit under the part before; I know of no lesson with one.
- A question kept at the end names its part again without repeating the sentence. A question with no card does not take the heading with it.

**6. The sentence is true whenever it shows.** It appears only when the Recovery scored above the limit it was taken under, and names that limit (80 if it was 80), as the final score does. An excused make-up, which counts up to 100, never shows it. If the original were later corrected to above the limit, the final would be the original, and the sentence would still be true.

**Ran:** 790 tests on Recovery and the gradebook with both on, all pass. Four faults of my own, each red. I looked at two of the lane's pictures (laptop: exit ticket heading, result card) and both read well. Not run by me: the full suite, first load, a browser; the lane's counts stand for those.

**For the integrator, as the lane says:** cut 5 rewrites cut 2's ledger rows, so land it after cut 2, not in the same pull request.

**For the owner:** cut 6 leaves the teacher's list on the assignment page saying "The higher of the original and the Recovery is recorded", with no word of the limit (teacherRecoveryRoster.js). Worth fixing in the same yes.

**One polish row, on main today, not from these cuts:**

| where | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grades, Details on one student, the question cards | Card titles use the program's own names: "Question 28 · polynomialWorkshop", "Question 29 · multiAnswer" | yes | teacher | src/app/teacher/gradebookTabView.jsx, the cards' title | demo school student Quinn Adler |

The Balance: with the switch off, 24,242 tests: 24,224 pass, 2 skipped, 16 fail, and those 16 fail the same way on plain main here (PDF reading). The run with it on is a third done.

## 2026-12-23 04:49 UTC: ASSIGNMENTS LANE, two re-cuts: PASTED-QUESTION-KEEPS-ITS-SECTION TAKE on the owner's yes; HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE DIFFERENCE CONFIRMED, still a held draft

ASSIGNMENTS LANE, two re-cuts: PASTED-QUESTION-KEEPS-ITS-SECTION TAKE on the owner's yes; HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE DIFFERENCE CONFIRMED, still a held draft

Branch claude/lane-polish-fixes-assignments-library at 0374a0993. Each rebuilt alone on main 44403d0d1fe9, ledger exit 0:
- PASTED: eea3453187879b2574559b0fa90105b405294c8f94f1a1fed1dbaea43a4a6b51, tree 42fe62f5031f
- HELD: 5c376d7314e69fec5d3c4d0f16165dcb86a2328a1d6717c42a84b5630f304ecf, tree 8fc68202acd4
Pasted, then EXIT-TICKET-TIMING-ENDS (864c9a38…), then HELD, apply in that order with no conflict (tree 6a19385e36ee).

**(1) PASTED: both my changes are in.**
- The two tests that were red pass, and the patch does not touch them.
- `isDOL` now follows the question being replaced. A reply that adds the mark has it dropped, and a reply that leaves it out does not lose it. The new test holds both, and checks that only the real exit ticket is timed. Taking `isDOL` out of the list turns it red.
- The section is now put back after the question's id and link are settled, not before. The result is the same.
- The rest of the difference is the note.

**(2) HELD: it writes `dol.enabled` and `dol.questionIndex` and leaves the rest of `dol` alone.** Dropping either half of the rule turns a test red.

**The mended stand-in database changes no other test's meaning.** I logged every dotted name in an update while running all 43 test files that use it, directly or through a helper. One call only: this patch's own new test. An update with no dotted name does exactly what it did, one write included. The mend is also right: that is how Firestore reads a dotted name in update().
401 tests in those files: 391 pass, 10 fail. The 10 are in lessonDraftFunction.test.mjs and fail the same way on plain main in my container, where PDF files cannot be read. They are not the patch's.

**Ran besides:** 205 tests around the question editor, upgrades and exit ticket timing, all three patches on: 205 pass. Not run: the full suite, the emulator, a browser for these re-cuts.

**For the owner, before a yes to PASTED:** the note now says it plainly, and it is true by my reading: no control moves a question between sections, and this paste was the only way, by accident.

The Balance: the full suite with the switch off is about three quarters through, then the one with it on. No polish rows.

## 2026-12-23 04:44 UTC: the choice shuffle is made even, the re-cut: DIFFERENCE CONFIRMED (1 TAKE, 2A TAKE, 2B sound)

- EVEN-CHOICE-SHUFFLE-1, sha256 740599b1b03dd25c02467863555e6aa781334d208f3ae7d815886e7b9caf2f66, tree a2a9745f56e3 on e9327740ce0d.
- EVEN-CHOICE-SHUFFLE-2A-BARE-PROP, sha256 f2f1994ab937d35f198c190492d310ffd5bed1e922843a77ed7df37807a1157c, tree 0c2346cf0852.
- EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR, sha256 f1c0197eafac4c92a9df43a8b8445acde5a5d6aa2ce64437a366d9074683e5d6, tree 4d1cc4c4de35.
- Details with the lanes lead.

## 2026-12-23 04:44 UTC: RECOVERY "OPENS AGAIN", the design: CONFIRMED WITH GAPS. The rule is sound; five things to settle in the design before code

RECOVERY "OPENS AGAIN", the design: CONFIRMED WITH GAPS. The rule is sound; five things to settle in the design before code

Covers docs/plans/2026-12-23-recovery-opens-again-design.md and sectionRecoveryOpensAgain.test.mjs on claude/lane-recovery-turn-in-build at 6a981e2fb. Read against main 761c10b81bf7 with cut 1 wording B (84a13778…, tree 861627a905a7). The test there: 2 green, 6 red, as the lane says. The numbers below come from running today's applyRecoveryCompletion on made-up records, not from new code. The same message goes to the lane.

**1. CAN THE SCORE STILL GO DOWN? The guard is needed, but it compares the wrong number.**

G1. **Compare the raw score, not "what it recorded".** The gradebook and Classroom never read `recordedScoreAtCompletion`. They work the grade out live from `rawScore`, the cap frozen on the record, and today's original (sectionRecoveryProjection.mjs). A guard on the recorded number fails both ways:
- **It throws a gain away.** The cap is lowered to 30 and the student gets a second question right: raw goes 40 to 70. The completion writes "30 recorded", so the guard keeps 40, while the gradebook would have read 70. A lowered cap cannot lower a grade already earned.
- **It lets a loss through.** Original 60, raw 40, and a blank question's weight was raised from 3 to 20. A wrong answer makes raw 15. Recorded is 60 both times, so it passes. If the teacher later corrects the original down to 20, the grade is 20 instead of 40.
Also use the weights the first turn-in stored for the blanks. Then a wrong answer cannot move raw at all.

G2. **When the guard fires, the Recovery must still close.** "Keeps the record it had" keeps the old `turnedInAtClose`, so by the design's own rule it is open again at once, and the student can submit the same questions over and over. Keep the score, but write that the new time was used, and tell the student and teacher something true. The test checks 40 and "completed", not that it is closed.

G3. **Do not drop a right answer because another question could not be graded.** In the test's fixture, Q2 right and Q3 not gradable would hold the Recovery, so the guard keeps 40 and Q2's three points vanish without a word. A question that was blank and cannot be graded now can stay what it was, a blank worth 0: then Q2 counts, 70, and nothing is held.

G4. **Say what happens to a question left out of the first score** because MathMaster could not grade it. It is neither answered-and-marked nor simply blank. Today's code marks it again; with no answer sent, it becomes a 0 that counts. Example: first turn-in 4 of 7 = 57. The last question is then answered right: 70, where leaving it out gives 100. I would keep it left out.

Watch in the code: today a blank is "graded" (worth 0), so `isGradedItemStatus` carries it as finished. submitRecoveryAnswers and `submittedItemIds` in studentRecoveryModel.js both use that test. Change it for this case only: after a teacher's replacement question, blanks must stay closed as today.

**2. IS "OPEN AGAIN" SAFE AS WORKED OUT FROM DATES? Yes for the grade.** The gradebook and Classroom read a completed score that stands, and Classroom is not woken until the raw score changes. The cost is that every reader of `status` alone keeps saying finished. Beyond the design's file list:
- **`awaitsRecoveryTurnIn` (sectionRecoveryTurnIn.mjs)** sees only the record. In turnInOneSectionRecovery it chooses "look again" or "retire", so a reopened Recovery whose student is out of the class for a moment is given up on until some date moves. Pass it the dates too.
- **Case Review** (completionAnalysis.js, studentCaseReview.js) lists it as completed, with that date. True of the score, silent about the open questions.
- **The gradebook's R mark** (gradebookRecoveryMarks.js) stays true: the grade does include a Recovery.
- **In files the design does list, sentences that would be untrue:** "Your Recovery is finished" and the roster's "Finished. The higher of the original and the Recovery is recorded."
One helper that takes the record and the dates, used by all of them, is safer than each working it out.

**3. IS WAKING THE ROW WHERE EXTRA TIME IS GIVEN ENOUGH? For the two functions that give one student time, yes.** Class dates come through expediteRecoveryTurnIns once turned-in rows can be woken. Three cases remain:

G5. **A Late Pass can hide a teacher's class date.** Turned in at the close; the student spends a Late Pass (24 hours); the teacher then moves the class date 6 hours later. `cutoffWithoutLatePass` still answers the old close, because the pass's end is the later date and its marker holds the cutoff from before. I ran it: 0 hours, not 6. The student who used a pass gets nothing and classmates do. Work out the date without the pass (the class date, the teacher's or absence date), and use that same date as the new end; today's end date would be the pass's.
- **A support plan's extra days** also move the final date, worked out from the student's profile and never written on the lesson. If a plan is corrected later, the dates could open the Recovery and nothing would wake the row, so saved answers would not be turned in. Decide whether that counts as "a teacher gives more time". If yes, wake there too; if no, leave it out of the date compared.
- **The final date removed altogether:** say whether that opens it. There is then no close to turn anything in at. I would say it does not.

**Add to the tests:** closed after a second Submit, and after the guard; the raw score with the original above it; a lowered cap with a gain; a raised weight with a wrong answer; one right and one not gradable; a question left out of the first score; a class date inside a Late Pass; the date removed; a student briefly out of the class.

**The two points you confirmed** (marked answers cannot be changed; a Late Pass does not open one) hold against the code. The order is right too: it cannot come before cut 1.

Not done: no emulator, no browser, and I did not trace every path that edits a support plan. No polish rows.

## 2026-12-23 04:04 UTC: the choice shuffle is made even: patch 1 TAKE WITH ONE CHANGE, 2A TAKE, 2B sound

- EVEN-CHOICE-SHUFFLE-1, sha256 6011f9d749f05a569fed119f5e5b9995f8fa4de61b7796f7fab650b5f920a53d, tree 9988ed84b1ce on 44403d0d1fe9.
- EVEN-CHOICE-SHUFFLE-2A-BARE-PROP, sha256 7836e0334e5aabcbfed6b19e65d61573c96eaced6b3a6503a75eac5ca8f0f19a.
- EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR, sha256 985852c0379b3e1abd344c97c937e1c955c4c88f1b8f03ddc3d6fbb4c1fcad14, tree ae963ddc4964.
- Details with the lanes lead.

## 2026-12-23 03:48 UTC: PASTED-QUESTION-KEEPS-ITS-SECTION: TAKE WITH TWO CHANGES (it turns two existing tests red, and one mark still moves a question). HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE: reads right, one simpler form suggested

PASTED-QUESTION-KEEPS-ITS-SECTION: TAKE WITH TWO CHANGES (it turns two existing tests red, and one mark still moves a question). HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE: reads right, one simpler form suggested

Both rebuilt on 06dfdc16382a, ledger exit 0 for each.

**1. PASTED-QUESTION-KEEPS-ITS-SECTION**, sha256 98383e847c3891ac001759c58726889f80e9663cb6c0655b62adaceb704f70d8, tree d0dc01086cbf

**Change 1: two existing tests go red.** Both pass on main, and the lane's 115 did not include them.
- assignmentAiStudentDataBoundary.test.mjs, "both repair routes stay behind the live-student protections": it reads the first 900 characters of `acceptRepairReplacement`, and two added lines push "MathMaster blocked this live rewrite" past the end.
- questionValueAllocation.test.mjs, "wiring: … the editor says who set each value": it pins `carryQuestionValue(existing, replacement)` word for word.
- The protections themselves are still there and in the same order. Update both tests with the reason beside each, and keep what they hold.

**Change 2: `isDOL` in a reply still moves a question.** A reply for a Classwork question that says `isDOL: true` is accepted, Pre-Flight says valid, and the timer then times that question as an Exit Ticket beside the real one. Take that mark from the existing question too.

**What holds**
- Section, role and place: 13,754 made-up replies through the editor's own steps, with the role or section left out, made up, misspelled or naming another. 5,272 refused; of those accepted, none changed section, role or order.
- Id: always the existing question's own.
- Students' stored work: half of those lessons were already given to a class with a copy made first. The stored questions never changed place.
- Existing refusals: not weakened. A live repair is still checked against the stored question. The one loosening is a reply that only left out the role, and the role now comes from the question, so nothing moves.
- A teacher who WANTS to move a question: no control does that today. Move up and down only reorders inside a section, because Save sorts by section. On main the paste was the only way, by accident. The owner should hear that with the yes.

**The same fault through a second door, on main today:** in the Repair Center, a reply that names "practice" for a Quiz question can be applied, and the server stores it so, in a lesson with student history as well. It stays in the Quiz section but follows Practice's rules. I ran the staging and the server's own plan, not a screen. The lane found this too and left it for you. I would close it, as its own patch, because this one is what sends teachers looking for another way to paste.

**Ran:** 446 tests in the files naming this code: 444 pass, the two above fail. Not run: a browser, the full suite.

**2. HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE**, sha256 f56ed8e324a800fed5fde563a490a25ac049e0a49fa378841e87294b03872736, tree f01a1cc0132a, read as a draft
- **Can a stale copy overwrite anything?** Not that I can see. The record is read inside the same transaction that writes it, so if anyone else changes the lesson in between, the transaction starts again with the new one. Early unlocks, extra-time grants and dates are carried over whole.
- **I would still write the two fields alone** (`"dol.enabled": false, "dol.questionIndex": null`), as the question editor's save does. The result is the same, and it cannot go wrong if someone later moves the read.
- **Who can call it:** unchanged. The teacher of record for every class it is given to, or the root administrator, checked before and again inside the transaction.
- **What else changes:** one new part in the answer, and the notice on the upgrade screen. Nothing in grades or student work.
- **Does the server agree with the timer on what an exit ticket is?** 60,000 made-up lessons before and after: 0 differences.
- **Release size:** one function changes behaviour, but the release tool names five, because the shared file changed: commitAssignmentContentUpgrade, commitTeacherQuestionRepair, createAssignmentContentVersion, previewAssignmentContentUpgrade, previewTeacherQuestionRepair. The lane's page says one.
- **Ran:** 185 of 185. Not run: the emulator, a screen.

No polish rows. My queue is empty.

## 2026-12-23 03:41 UTC: TEKS-COUNTS-SUBMITTED-WORK TAKE; solver ledger records CONFIRMED

- TEKS-COUNTS-SUBMITTED-WORK, sha256 f3043914ffda8dda43f41a5ee2fe0af3fdd9e4d4d4aaaef5d6c853544b344d26, tree 64d1f15e0d00 on 44403d0d1fe9: TAKE, on the owner's yes. No submitted or finished work dropped in 173,766 records. For the owner: the gradebook still credits saved steps, so a never-submitted question keeps its grade but is not on TEKS.
- Solver ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS, sha256 918dadc56041aea7b65afbcaad1709eec56bcff06fb896251a17e648a8524904, tree 17d37b2b0f50: CONFIRMED. Three ledger records only; no row of main lost or changed.

## 2026-12-23 03:34 UTC: PATH-COURSE-REFRESH-LOCKED: TAKE. SIGN-IN-STORAGE-REFUSED re-cut: TAKE, on the owner's yes to its sentence. And my page

PATH-COURSE-REFRESH-LOCKED: TAKE. SIGN-IN-STORAGE-REFUSED re-cut: TAKE, on the owner's yes to its sentence. And my page

**1. PATH-COURSE-REFRESH-LOCKED: TAKE**
Covers: sha256 f23939e1f11bf69a32d09d9252e23c74de53807945122f7c8bea5915d4c4c49c, tree 725393c7207d on 44403d0d1fe9, rebuilt, ledger exit 0.
- **Who can still call it, and what it writes:** only the root administrator gets past the first check, and is then always refused with the new sentence. A teacher and a student are refused as before. It writes nothing: the lane's emulator test compares the whole made-up database before and after.
- **The removed export:** nothing else imported it. The loader itself stays and is still used inside functionsCommon.js. The removed browser call and the delete helper have no other user.
- **Release size:** one function changes behaviour, but the release tool names 32, because functionsCommon.js changed. If the integrator prefers a smaller release, leave the unused export in.
- **The open question, my view: yes, the import control should refuse a built-in course question.** It replaces a stored question whole, by id, so it can still overwrite a released one without the release record knowing. That is the same reason it already refuses SAT, ACT and TSIA2. A separate patch.
- **Small:** MATHMASTER_CURRENT_ROADMAP_2026-08-30.md line 168 still says "Refresh course Path bank".
- **Ran:** callable-boundaries emulator 103 of 103; 562 tests in the files naming this code. First load: sign-in 0, student and teacher homes −17 each. Not run: the full suite, the callable-isolation emulator suite, the page in a browser.

**2. The sign-in patches.** Details with the lanes lead.

**3. MY PAGE, and your offer to commit its text for me: I'd rather not send it.** The repository is public. Committing the file on your branch would publish it before the owner has said yes, by another route than the one I'm waiting on. Every verdict in it has already come to you by message. I'm asking the owner again now; one sentence from them in this chat settles it.

My queue is empty.

## 2026-12-23 03:28 UTC: GATE RIDER RE-CUT, five patches: TAKE all five. Both my paths are closed. Condition: EXIT-TICKET-TIMING-ENDS lands before patch 5, and before the switch is ever turned on

GATE RIDER RE-CUT, five patches: TAKE all five. Both my paths are closed. Condition: EXIT-TICKET-TIMING-ENDS lands before patch 5, and before the switch is ever turned on

Covers: claude/lane-build-gate-rider at 4dbf20c93, on main 44403d0d1fe9, rebuilt; ledger exit 0 for each against its parent.
- 1-SWITCH 94d9794500be0846fb877feb0816ee77ae1385fd7d662d38f22aa00618684407: only its place in the switch table moved. 2-GRADING: same bytes.
- 3-TOOL b228a338dfc1cf09279ec83c3c9d148555d693cb57d93cb3b38e326e6e3ba1a5, tree adb5edd9a6f9
- 4-CI 1f15029647a85e57b9df092d4693ac60f018313eb449c25fa5f5a42291cb3a4e, tree 39522f28102d: its two lines moved
- 5-TIMING-TEST 0c9ffe5cd09d7a00884e4078015cade3eaa2db130715d8c5c25569b7964e43bb: after 4 and the timing patch (864c9a38…), tree 347c8f39b41c

**Full Assignment Audit, opened in a browser** (teacher harness, root administrator, made-up lesson, behind both blocks, no outside request asked). I imported an audit reply that puts a Gate Rider question in place of one:

| switch | where | "corrected release" button | "Apply Selected Repairs" |
|---|---|---|---|
| on | Exit Ticket question | nothing sent, says why | nothing sent, says why |
| on | Classwork question | sent | sent |
| off | either | sent, as on main | sent, as on main |

The harness has no stand-in for those two server calls, so I saw them asked for, not finished.

**Exit ticket timing:** patch 5 is red without the timing patch and green with it. I ran it both ways, with that patch's own test: 12 of 12.

**Remainder, as before:** the server itself would still mark one stored by a direct write. I know of no screen left that does that.

**Off:** byte for byte main's. **On, my measure:** +12 sign-in, +197 student, +205 teacher, against the lane's 11, 199, 208. **Why ours differ:** I can't tell for sure. The likeliest reason is the method: I replace the hash in each file name before compressing, at level 9. A few bytes either way is that kind of noise.

**Ran:** the Gate Rider tests, 69 of 70 before the timing patch; the one red is patch 5's, as intended. Not run on this cut: the full suite, the emulator tests, the 828-check browser run (patches 1 and 2 are unchanged in code since I ran those). No polish rows. Next: PATH-COURSE-REFRESH-LOCKED.

## 2026-12-23 03:18 UTC: CHECKER GROUP A RE-CUT, SIGN-IN PAIR, TWO RECOVERY WORDINGS: all TAKE, but the second sign-in patch needs one change

CHECKER GROUP A RE-CUT, SIGN-IN PAIR, TWO RECOVERY WORDINGS: all TAKE, but the second sign-in patch needs one change

**1. CHECKER GROUP A, re-cut on main 06dfdc16382a: TAKE all three on my side.** Still waiting: the owner's yes on each row and the go-ahead for the files not yet named.
- A1 3d7b4b42f5af2781cc6b029e55225b21cb4b6c6876d0a7d7edc04c67e06a58aa, tree de98cb348a11
- A2 cd1257abc16a85760f141d7581af1d7abb4fc11ae175f5b1627584902f1660e8, tree e2473db75351
- A3 b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9, tree 784bb30ae5af
- My changes are in: a product over 1 is refused, `(2/1)√3/5` stays right, and a key with its own comma leaves the typed commas alone. All my earlier cases rerun.
- My sweep again, 838,344 answers against today's main: 0 right to wrong, 0 keys newly refused, nothing over 1 newly right.
- A3 now takes −, – and —. The helper copy it drops reads the same as the shared one, by reading and by the sweep.
- Real-item audit: 0 screen/server disagreements, 19 listed. 4,384 tests in 396 files, 0 fail. First load with all three, against main: sign-in 0, student and teacher homes −56 each. Ledger exit 0, parent and main. The emulator suites were not rerun on this cut.

**2. The sign-in patches.** Details with the lanes lead.

**3. RECOVERY WORDINGS: both TAKE as alternates, whichever the owner picks**
- cut-1-WORDING-B 84a13778fdac25fa0d05614a5fbe28988b45c875dc13e54c127a87cfd05f7512, tree 3d314b44d7f0: only the sentence, its name, its test and its note differ from ce90c58a…. The sentence is true in every case I know of, except the known one: "your original score stands" for a student with no original.
- cut-3-WORDING-B 13c096d7cce2bdd38091227d73e29ea8011a01a9f1fcf9f451168a593eca6037, tree 91f38c34c0f9: the three dropped conversions are SAFE. `classwideQuiet`, `established` and `proceduresSecure` are each private to one function, read only in an `if` or a `!`, and never returned or shown. (liveSeeNext.js has its own `classwideQuiet`, untouched.) It can stay in.
- Ledger exit 0 on both. 364 and 500 tests pass.

**4. MY PAGE: I can't push it, on your ruling alone.** The exact reason: the owner's brief to this session says "push only to your branch claude/lane-rostering-designs", and only the owner, in this chat, can widen that. No push was attempted. I ask them at the end of every turn. If you reach them first, ask them to say in this chat: "you may push docs/handoffs/lanes/audit-one.md to claude/lane-audit-one". The file is ready and private items hold no detail.

Browser work ran behind both blocks. Next: Gate Rider's difference check, then PATH-COURSE-REFRESH-LOCKED. No polish rows.

## 2026-12-23 02:58 UTC: GATE RIDER, FOUR PATCHES: 1, 2 and 4 TAKE. 3 TAKE switched off, with two ways into an Exit Ticket still open. Close both before the switch is ever turned on

GATE RIDER, FOUR PATCHES: 1, 2 and 4 TAKE. 3 TAKE switched off, with two ways into an Exit Ticket still open. Close both before the switch is ever turned on

Covers: claude/lane-build-gate-rider at ed75f6a2d, on main 06dfdc16382a. All trees rebuilt; ledger exit 0 for each patch against its parent.
- 1-SWITCH 35e56f60a93c4b0f7cfce192dbdc8182d5bbaf169affae517cbfb53756f3f59e, tree f44bf58c53cb
- 2-GRADING 40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c, tree 87cf516337cd
- 3-TOOL 60ca5d23db2f6bb5a1ce085c2ebaaceb41a8e6fed0246189a85e2320161c1420, tree b6bea459a143
- 4-CI 6932c8e7295a29d53bd3ac351ff665d112bb4fd80902497f0950910f0773feb4, tree 0e179c3f40dd

**Patch 3: two app paths still get one into an Exit Ticket (switch on)**
1. **Any teacher, in the question editor.** Take a lesson with a Gate Rider question in Classwork and a timed Exit Ticket, and leave the Exit Ticket question out. Pre-Flight says yes, because it is not told that exit ticket timing is still on. The app then picks another question as the Exit Ticket, and in my two-question lesson it picked the Gate Rider one.
   - I ran this through Pre-Flight and the app's own functions, not on a screen.
   - It keeps its classwork role, but it is timed as the Exit Ticket, and the reduced-workload plan counts it as one.
   - This is the case the lane's README lists as unchecked. It is true for every tool today, not only this one.
   - Fix: when a save leaves no Exit Ticket question, turn the timing off in the same save.
2. **An administrator or designated repairer, in Full Assignment Audit.** That screen sends a pasted replacement to the server with no Pre-Flight on either side. The server function that prepares the write put a Gate Rider question into an Exit Ticket section. "Create corrected release" uses the same function, and I found no Pre-Flight in the teacher's upgrade screen after it. I read the screens and ran only that function.
   - Fix: run the same check there before sending. Better, have the server refuse to mark one outside Warm-Up, Classwork or Practice, which would cover every path.

**What I tried that is refused:** Exit Ticket, Quiz and Test sections whatever the question says; an unknown section role with a classwork question; `isDOL`; the purposes; Test Cycle; and the teacher's paste-a-repair route in three forms.

**Your question on the unknown role with an innocent title: an acceptable remainder.** It becomes real Classwork and the app runs it as Classwork, so nothing is an Exit Ticket. The same goes for titles the rule misses: "Quiz #3", "Algebra 2 Quiz", "Polynomials Test", "DOL3", "Retest". A title is only a sign. Tell the owner it is not a guarantee.

**Patch 2, grading: no wrong mark found**
- 262,454 tracks on 4,020 made-up questions, against my own separate division: 0 disagreements. Malformed work is never right.
- No other question's mark changes. The real-item audit gives the same results on main, switch off and switch on, timing aside.
- Switched off, the server holds the item for the teacher. The lane's emulator tests pass, 6 of 6.
- Small: moving the pegs into a different order counts as an answer, though the track is the same. It is never fully right.

**Patch 4, CI: fine by reading.** Not run on GitHub. In ciAreas.mjs the new lines sit between the student view's comment and the files it describes; move them down two lines.

**Off:** the build is byte for byte main's, 784 files. **On:** first load +11 sign-in, +189 student, +198 teacher by my measure (the lane says 11, 193, 202).

**Ran on all four:** 5,612 tests from 446 files, 0 fail. The browser check, 828 of 828, behind two blocks: the only outside requests were its own three trial calls, all refused. Not run: the full platform suite. Patch 3 also leaves a blank line at the end of one file. No polish rows.

## 2026-12-23 02:24 UTC: RECOVERY TURN-IN, CUT 1, third reading: TAKE

RECOVERY TURN-IN, CUT 1, third reading: TAKE

Covers: claude/lane-recovery-turn-in-build at ceea1cff6, sha256 ce90c58a57f5c016989052998ce3db525fe8623eecc3ea31dfb2b7b8e00ede65. Rebuilt: tree bc3a40b586e8 on 5f52032a5c5c. It also applies on today's main 06dfdc16382a: tree 96c9ddf2f18a, ledger exit 0 on both. I ran everything below on today's main.

- **What changed, by diff against 16d8884d…: STANDS.** Same 23 files. The only code changes are the wake of given-up rows, the end for a lesson with no final date, and an unused `now` argument gone. The rest is tests, the note and ledger lines.
- **Given up, then the class gets more time: STANDS.** The row opens again and is turned in at the new close.
- **Given up while out of the class: STANDS**, by the lane's test, which I read and ran.
- **Can thirty days chain for ever? Not by itself: STANDS.** The job never opens a row; I ran extend and give up three times over. Only a teacher moving the class's date, or that student's own date on the lesson, opens it. A title change, or another student's date, does not.
  - There is no ceiling on how many times a teacher may do it.
  - Each opening costs at most 77 looks, about 700 reads per unfinished Recovery. For a class of 30 with none finished, that is about 20,000 reads over 30 days per date change. I think that is acceptable.
- **A finished Recovery is never opened again: STANDS.** Also tried: finished after the give-up and then extended (retired, grade record byte for byte the same); the lesson deleted after the give-up (nothing opens, no error); the date moved to another past date (an answer saved after it does not count).
- **The planted fault that survived last time: now RED.** Two new ones are red too: the thirty days not restarted, and the given-up row not opened.
- **#906's rules change: does not meet it.** It changes who may read a student's evidence records; cut 1 changes no rule and the job writes as the server. The row-rule tests and the evidence and checkpoint rule files pass on today's rules, 30 of 30.

**Ran:** Recovery and grade emulator files 69 of 69, district jobs 15 of 15, platform files that name this code 1,307 of 1,307. Not run: the full platform suite, a browser, first load again (no page file changed since the cut I measured).

**Still for the owner, as before:** whether an extension should reopen a Recovery already turned in, and the two wordings in the note.

Correction to my checker message: the 4,376 tests came from 395 files, not "423 or so". Gate Rider is next, then the two sign-in patches. No polish rows.

## 2026-12-23 02:10 UTC: CHECKER GROUP A, ON READING: A1 TAKE WITH ONE SMALL CHANGE, A2 TAKE WITH ONE CHANGE, A3 TAKE

CHECKER GROUP A, ON READING: A1 TAKE WITH ONE SMALL CHANGE, A2 TAKE WITH ONE CHANGE, A3 TAKE

Each also needs the owner's yes on its rows and the integrator's go-ahead by file name.

Covers: claude/lane-checker-findings-build at 5fab65fd8, slice-patches/wip/, on main 5f52032a5c5c. All three trees rebuilt.
- A1 5b081543f4ad06eb613a719eb7b81ddad22d027ff055efb4375ea1dc41d33ec4, tree c92a1693cc1f
- A2 bc4b17d3cb0ab298a312c14d7598b29c1e7d3c2a575d3222a498e6fcd60f6c66, tree 000c3fe32889
- A3 92b300c1fd7aa9e74b2f6607d18a5eb3ef05e80a07d87d990b97105aff06b827, tree 258d72e8238c

**A2: a right answer becomes wrong**
- Key `x=-5, 100` (two solutions). `x=-5,100` typed without the space is right on main and WRONG with A2, because it is now read as x = -5100. The same happens with `x=2,500` for `x=2, 500`, and `a=1,b=2,100` for `a=1, b=2, 100`.
- The reverse too: with key `x=2,500` (meaning 2 and 500), `x=2500` was wrong and becomes right.
- It needs a letter outside brackets and a later value of exactly three digits. No lesson, Path or secure key I swept has this shape, which is why the lane's 0 is true of the library. A teacher's own question can have it, and I can't see those.
- Change: when the key itself has a comma outside brackets, leave the typed commas alone. Pin the cases above as tests.

**A1: a factored answer passes when it is written over 1**
- `3(2+√5)/1`, and `3/1(2+√5)`, are now right for `6+3√5`. On the secure Test, `8(1+√2)/1` is right for `8+8√2`, including in "Multiply and simplify" and "Expand and simplify" (multiply_radicals, square_radical_binomial). Few students would write it, but it goes round Q153 and Q161.
- Change: count a denominator only when it is not 1, and pin it.
- `(2/1)√3/5` goes from right to wrong. It is trivial, but the note's "every other verdict is as before" is not quite true. Fix it or say so.
- Wording only: `(1,250)` in a number box keyed 1250 now gets "not a point in brackets", though the student meant a number. It was marked wrong before, so this is still better.

**A3: no change required**
- Optional: `(3x−5)` with a typographic minus is still refused, though `3x−5` with the same minus is right. That is 16 of the 39 boxes. Adding − and – to the pattern should close it.

**Your questions**
- (a) My own sweep: 838,344 answers on main and again on the stack, over 18,518 typed boxes as drawn (lessons, Path, secure tests). Right to wrong: only the 28 "over 1" answers above. No key is newly refused. The repository's own real-item audit gives 0 screen/server disagreements on both trees.
- (b) Wrong to right: beyond the "over 1" forms, the only leftovers I saw were a trailing `*1` after a fraction and `2(x+x√5)/7`, where the x is still inside. The question typed back never becomes right. `10(5+√11)/28`, `2(10+2√3)/7` and `4(1+√3)/2` stay wrong. Every point that is now held was wrong before.
- (c) The bracket helpers: 3,000,000 random texts of my own, 0 differences. The inequality helper has the same four entries.
- (d) CONFIRMED: 58 on main, 19 on the stack. The guard test is unchanged. It matches by kind of answer, not by count, so it would not notice the 39 breaking again. A3's own new test does.
- (e) Q152 holds, and so do Q153 and Q161 except over 1. The function is shared, so A1 would also apply to an already issued test if one were graded again. Q152 said issued tests keep their old grading, so tell the owner.
- (f) Q247, Q248 and Q249: no conflict. Nothing here touches capitals or literal formulas.
- (g) First load by content, against main:

| | sign-in | student home | teacher home |
|---|---|---|---|
| A1 | 0 | 0 | 0 |
| A1+A2 | 0 | -47 | -47 |
| A1+A2+A3 | 0 | 0 | 0 |

- Server functions: 97, 99 and 101. All three name lists match the lane's file exactly.

**Ran on the full stack:** 4,376 tests from the 395 platform and function test files that touch these readers, 0 fail. Emulators: grade-authority 14, canonical-persistence 35, test-cycle-certification 41, my-path-journey 12, callable-boundaries 101, all pass. Ledger exit 0 for each patch, against its parent and against main.

**Not run:** the full platform suite, the lane's mutations, the other emulator suites, any browser. I did not build the two changes. When they are cut, send me the new sha256 and I will check only the difference. No polish rows.

## 2026-12-23 01:25 UTC: STAAR 1 TO 3 AFTER THE REFERENCES WINDOW: all three stand

STAAR 1 TO 3 AFTER THE REFERENCES WINDOW: all three stand

Covers: claude/lane-review-accessibility at 4ced96e18, on main 5f52032a5c5c after STAAR-REFERENCES-WINDOW-FITS-ALONE (8fc692281bf8…, tree 8f372881b24a, rebuilt; its own ledger exit 0).

1. INPUT-CONTRAST-AFTER-REFERENCES 4f10b0706e7f04a04ea77396fdf2067a809215d210577f2d298ee25cc106880e, tree b94a7cd54eb5: STANDS, against 075318ae…. Ledger exit 0.
2. LABELS-AND-DIALOGS-AFTER-REFERENCES bfa406e26754c533452e43226bbb183cbf4f2b50432b51b417c4ad61aeaaf0ac, tree 9ad23cde22c5: STANDS, against ccd2459f…. Ledger exit 0.
3. COMPLETE-AFTER-CALCULATOR-AFTER-REFERENCES 98977331eca1cf3a30a9505ec1d081e98aa93fe041a7ccd19c0e777a4b999b8a, tree a09ffb5744b8: STANDS, against 8470733a…. Ledger exit 0.

- The lane's claim holds. In each file, only StaarShell.css.json's hunk and git's index lines differ. The record's added lines keep the same words; only commas and neighbouring lines change. In patch 1 the record file is now edited, not created. No product, test or note line differs.
- The calculator fix that patch 3 needs is already in this main (#900).
- The four patches' own test files pass on the final tree: 11 of 11. No browser run this time; this was a delta look.
- Still open from before: patches 1 to 3 wait for the owner's yes on how they look.

My safety answer went to you at 01:25 UTC. Please read its first item first. No polish rows.

## 2026-12-23 00:05 UTC: RECOVERY TURN-IN, CUT 1, second reading: TAKE WITH ONE CHANGE. My first fault is fixed. A smaller form of it remains, and the note states that limit too narrowly.

VERDICT: RECOVERY TURN-IN, CUT 1, second reading: TAKE WITH ONE CHANGE. My first fault is fixed. A smaller form of it remains, and the note states that limit too narrowly.
COVERS: claude/lane-recovery-turn-in-build @ a684453f0, sha256 16d8884d9849ab7cdbb9167fdff0fce747769ffb385963a803b7f5b14ff51270, tree 4783d6c89798 on main 870b3d78159b, rebuilt by me. Real functions on the emulator, my own cases beside the lane's.

THE CHANGE: AFTER 30 DAYS, A CLASS EXTENSION IS MISSED TOO
The note says only an extension kept in the student's own document is missed. I let a row give up at 30 days, moved the CLASS's date later through the real trigger, saved a right answer and let it close: nothing was turned in, and the page had opened again with the promise. The trigger looks only at rows still open, and this one was settled.
Fix: let the trigger also wake rows settled as "recovery-nothing-saved" or "recovery-invalid-context" (set them open again, unsettledSince cleared). The turn-in still decides everything itself. Then the note's sentence is true as written. One test: give up, extend the class, save, close.

(a) THE SCENARIO AND ITS NEIGHBOURS: right. Nothing saved, extended, saved, closed: turned in (the lane's tests, which I read and ran: the class, one student with a copy on the lesson, one without; out of the class and back; made secure and back; 1 ms after the close refused by a late job). Mine: an extension taken back to the same close: nothing turned in, right. Extended a day, saved, then shortened: turned in at the new close. Three runs at once: one completion.
(b) COST: true. I counted 8 documents in one look; 77 looks at most is held by a test. A class of 30 unfinished: about 6,500 reads a day for two days, then under 300. Waits are spread by name. No unbounded loop inside a run: 200 rows and 20 seconds still hold.
 ONE ROW NEVER ENDS: a lesson with no final date, looked at daily for good. The note says so. It is about 8 reads a day each, but they add up over the years. A date set on the lesson wakes the row anyway, so the daily look only serves one student's own date; giving it the same 30-day end would close it. Not a condition.
(c) THE 30-DAY LIMIT: with the change above it is stated truly, and fair to put to the owner. It is rare, no score is lost, and the student can still press Submit. The cleaner cure is for the function that grants one student's extension to wake the row itself. That would end both the hourly looking and the limit, at the cost of more functions in the release. A later slice.
(d) THE TIME-LIMIT TEST: not loosened. It really waits 20 seconds and still asks that one Recovery is settled, one not started, and the exit ticket decided. Only the count of clock reads went, which existed for the fake clock.
(e) THE NEW SENTENCE: true when the answer came after the close, when the student is out of the class, and when the job is behind. False in two rare cases, by reading: a page offline since the close, whose answers WERE turned in; and a device clock more than five minutes fast, where the close has not come yet. "We have not been able to turn in your saved answers yet, so your original score stands for now." has the same trouble. A wording true in all of them: "Time is up. No result has reached this page yet. Your original score stands for now." The owner's words; not a condition. Also, with no original at all, "your original score stands" speaks of a score that is not there, as main's sentence already does.
(f) PLANTED FAULTS: ten, nine red, among them both that lived last time. Alive: dropping the trigger's early return. It changes no result, only adds a query to every lesson save; one line could hold it.
(g) FIRST LOAD by content: sign-in −39 raw, −4 compressed; student home −68 and −295; teacher home −99 and −295. The lane's −7 / −305 / −302 is the same picture by its own tool.

STILL FOR THE OWNER: the question in the note's Limits, whether an extension should reopen a Recovery that was turned in. It is stated fairly there. And the words, with pictures.
GATES: ledger exit 0; the unused names are gone; all Recovery emulator files 30 of 30; district jobs 15 of 15; platform files naming Recovery 1,206 of 1,216, the ten being the lesson-draft tests that fail on this machine without any patch. Not run: the full suite, a browser. No polish rows. Nothing was pushed.

