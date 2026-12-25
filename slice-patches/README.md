# Live Challenge lane: patches

## READY ON MAIN `ec2d0ec5700a`: files 1 to 10

Files 1 to 10 are audited on this main and ready. File 11 is a test only and waits for its audit's word. They are in `slice-patches/ready/`, in this order. Each goes on with `git am`. They take the place of every older file below. Files 7 and 8 must each land whole: a later commit rewrites lines of an earlier one.

| File | What | Owner's yes | sha256 | Tree after it | Audit |
| --- | --- | --- | --- | --- | --- |
| `1-DEMO-2-TO-9` | Eight Live Challenge fixes. Takes the place of #986, which no longer merges | Q386, Q420 | `b749ee942c9e38a05f43070bbcc6a6f91f520c1caf0f8b1530774582068461c3` | `990b3adf16733bbb297aaa55eba34b24efc4500d` | eleven: **TAKE** |
| `2-CLOCKS` | Fair clocks, fair guessing, game length: three switches, all off | Q318 | `dcaccf312ef4c3b551081da44c5da7177c1d69fcc3dc6665c6c4e1ddf37b6b3a` | `d0941243e12cd2c60f501c21a19cd78b044b9df1` | eleven: **TAKE** |
| `3-TABLE-UPKEEP` | A build step nobody using the app sees. Its own merge | Q452 | `1e69f9f0ecf75e65000a0d633cc995178b4ef9f662e580ddaee20a4322d5e145` | `ef85328da2fb3a45fa644ad7c3b1fc02c221d24d` | eleven: **TAKE** |
| `4-ROW-600-WINNERS-NAMES` | Every winner's name shows on a phone | Q466, Q480 | `45e257297a42251a4cb3c1fdfca3bdc5d3413d2057682a17ff8c6f9be1a8ca42` | `46860fe21264f0a796ade251db8ae8346461a1c3` | eleven: **TAKE** |
| `5-Q490-WHO-WROTE-IT` | No screen says who wrote a lesson | Q490 | `5108cb4612db08edc9e1a7a49cf832765282941a61f11ba8efb4f752835a1d42` | `5a1bf001d2624d87d42486718e1d1ccf7ff49f5f` | eleven: **TAKE** |
| `6-Q489-LEAVE-UNSAVED-LESSON` | Leaving a lesson that is not saved asks first | Q489; **question 1 below** | `740f555167d423e4f34a5ea7f54c917359db131dc4486c5be18825491765ca34` | `05267f3bd6d63d6e85fc3732485b10da904d22d0` | eleven: **TAKE** |
| `7-ROWS-638-639-ONE-ROOM-COUNT` | One count of the room, and "1 on another lesson". Two commits, one merge | Q507 for the words; **question 2 below** | `38b0264d02bd42fc9dcfbea8170b442abeff419b1f10bccf72af718ff0a2c5d5` | `18b751981060bd87d74c1651447200a7b9ef9f6d` | eleven: **TAKE** |
| `8-MASTERED` | What counts as a harder question for Mastered: two switches, off. Three commits, one merge | Q165, Q167, Q483 | `26f9d33ae07bb63cdd332a42a2485d7784cb430db671efe3854bd79ec5c8590f` | `7762095046af4d52b8e33d8c25b55c6ad31d1243` | nine: **TAKE**, nothing owed |
| `9-HELD-RESULTS-WAIT` | Held Quiz and Test results and the skill record: one switch, off | Q482 | `6369d0732f38616c76a0d278d8db3a0fac72ada2610a01788d7c9ab5532a19d6` | `de63a864a9e9200b38254c61a754de9f6de10452` | nine: **TAKE**; one test asked for before both switches are on together: file 11 |
| `10-STATUS-LINE-WORDS` | One status line in the Google Classroom manager | **question 3 below** | `b990179b6d0aa3e7753b02e634fc6dd6c8fbeb097ec74fdb18db01a47aa5579c` | `76f605ac17ce7010c0964cfa719866960b04949d` | eleven: **TAKE** once the owner says yes to question 3 |
| `11-BOTH-ON-TEST` | The test audit nine asked for: files 8 and 9 both switched on. A test only | none needed: a test (Q288) | `e9864b271cbb6ff95d89612827f38ec21693924ab765d1233b2295bdfb98ab66` | `0be1a52e6ba0bfe10f6ac464c1faca5dce65dc70` | nine: asked |

**What the recut changed.** Compared line by line with the audited files, no line of the product differs in files 1 to 8. What differs:

- Three browser checks (files 1 and 4) now run in the CI job `question-editor`. Their old place no longer fitted, and `polish-screens` takes 21 of its 30 minutes; they take about seven.
- File 7's note says that the owner said yes to its words (Q507).
- File 8: one test compares with a fingerprint of main. Main has changed since, so the fingerprint was made again on main's own code, without these files.
- File 9: one import line stands by itself, and one newer test's stand-in has the new name of the reader.

**Checks**

- On main `bbd2fce5a9fd` plus files 1 to 8: 7,043 related tests, one fail (the fingerprint above, since mended), 220 Live Challenge and Mastered emulator tests, 0 fail. One test title of main's is reworded (file 5); none is lost.
- File 9 on top: 6,357 related tests, two fail (the stand-in above, since mended), 26 emulator tests, 0 fail.
- The 57 browser walks of `polish-screens`, with my three then among them: all pass, nothing asked of any other machine.
- Switch ledger from main over the whole set in one step: 0. Lint: 0.
- First load: sign-in 0, student Home 0.
- On the end tree on `ec2d0ec5700a` (files 1 to 10; file 11 is a test only): the CI jobs `polish-screens` (54 checks) and `question-editor` (5), all 59 pass, 650,190 addresses asked, all on this machine.
- `teacher-new-view`, on the tree of files 1 to 9: 116 journeys, no findings, nothing asked of any other machine.

**Questions for the owner, each with my recommendation**

1. File 6: Escape asks the same question as "Back to Creator" and the X. It also adds 26 bytes to the teacher's workspace. Recommended: yes.
2. File 7: Live Class counts a stuck student under "need a look" and no longer also under "working", and for the first five minutes "not started" is not in "need a look". It adds 0.2 KB to the classic teacher Home. Recommended: yes.
3. File 10: when a lesson is chosen, the Google Classroom manager says "Ready: Notes (2 page target) and the Google Classroom post." in place of "AI prepared Notes (2 page target) and Classroom publishing information." Recommended: yes.

**Before a switch goes on, not before a merge**

- File 9's browser look at a student's own pages, on a laptop (1366) and a phone (390), with made-up work: done. A held Quiz: both pages read exactly as if there were no Quiz. After the release: they read exactly as with the switch off, and Mastery Overview shows the Quiz's skill as Secure. The marks stay stored throughout. Nothing was asked of any other machine.
- File 9 and the last three switches lane's question repair: whichever lands second joins four places, `data-map.md`, `studentAccountMerge.mjs.json`, `studentDeletionSeed.json` and `districtRequestCoverage.test.mjs`.

## Next: two more files, for after file 2 is on main

**CLAIM, row 348** of the polish walk page: two students with the same work and the same share right get different places. No open pull request, lane page or patch holds it (looked 25 December, 17:28 UTC). Files: `functions/shared/liveChallengeModes.mjs`, `functions/shared/lineGraphConfig.mjs`, the four set-up panels `GraphFeatureRushSetup`, `InequalityRushSetup`, `SystemsRushSetup` and `LineGraphSetup`, three pages in `docs/architecture/`, two tests.

| File | What | Owner's yes | sha256 | Tree after it, on top of file 11 | Audit |
| --- | --- | --- | --- | --- | --- |
| `ready/LATER-ROW-348-TIES` | In the Rush games and Graph the Line, time never breaks a tie | **question 4 below** | `e99e0bd707c93826ec1933eb8f81d0ff6ce86bbb12fe89608b8186e71e4ec64f` | `43f5653850949f5f1729f98121ed5b87621d6da6` | eleven: asked |

It rewrites sentences that file 2 also rewrites, so its switch record is right only once file 2 is on main. It is not one of the files above.

4. **Question for the owner.** You accepted "Time never breaks a tie" for the design (LC-6). In the Rush games and Graph the Line, the faster of two equal students still gets the better place. May they share the place and its points? A teacher setting up those games would read "then accuracy. Equal on both is a tie." in place of "then accuracy, then who finished first.", and the Sprint would read "Most right, then fewest misses." A round is ranked once, as it closes, so no finished game changes. Recommended: yes.

Checks: both tests fail on the old rule and pass on the new one; 3,088 related tests, 0 fail; 129 emulator tests of these games, 0 fail; lint 0; switch ledger from the file before, 0. Two test titles are reworded to say the new rule, none is lost.

Not in it: Standard Challenge and Solver Race with championship points, where time still decides between two equal scores (row 79). Without it everybody who is right in a round would share first place there, so it belongs with the one points model (LC-1).

**CLAIM, rows 76 and 381** of the polish walk page. No open pull request, lane page or patch holds them (looked 25 December, 18:00 UTC). Files: `src/platform/liveChallenge/liveChallengeProjectorModel.js`, `src/platform/liveChallenge/challengeStandingsModel.js`, `src/components/liveChallenge/LiveChallengeArenaProjector.jsx`, their two tests, and the browser check `liveChallengeProjectorEquation`.

| File | What | Owner's yes | sha256 | Tree after it, on top of `LATER-ROW-348-TIES` | Audit |
| --- | --- | --- | --- | --- | --- |
| `ready/LATER-ROWS-76-381` | The class screen's small tags have names; a place says of how many who answered | **question 5 below** | `03d67f9c8a0a6b0d4a73e50851277e369881c0327497ab3fae6aeff60385b6f9` | `9540a4f3fcfa1569e222e04ddf1060ee68079765` | eleven: asked |

5. **Question for the owner.** Over a question from the bank, the class screen shows two small tags, "6.2A" and "3". May they say the skill's name, such as "Solving linear equations", and "Level 3"? A standard with no short name would say "Standard 6.2A". And when six play and four answer, may a student read "You tied for 1st of the 4 who answered" in place of "You tied for 1st of 4"? Recommended: yes to both.

Checks: 3,855 related tests, 0 fail; lint 0; switch ledger from the file before, 0; sign-in and Home load nothing more. Looked at on a laptop and a phone. The browser check now also shows the longest skill name at five sizes, passes, and fails when its tag cannot wrap. Nothing was asked of any other machine.

Looked at and left: row 698 is the teacher walk's (its patch 6). Row 209 is in `LiveChallengeStudent.jsx`, which #1005 changes, so it waits for #1005.

## Older files

Patches 1 to 7 are one step each, behind a switch, off as shipped. The one marked alone and those marked after it are fixes with no switch. Nothing here is merged or deployed. Read the delivery note beside each patch.

| Order | Patch | Switch | Base | Head commit | Tree | sha256 | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `LC-19-STEP-1-CAREFUL-CLOCK.patch` | `LIVE_CHALLENGE_CAREFUL_CLOCK` | main `3c11bfcef` | `97cc47e79f3e` | `f1a40d190159` | `ac7c837594e6…` | audit eleven: TAKE |
| 2 | `LC-19-STEP-2-FAIR-GUESSING.patch` | `LIVE_CHALLENGE_FAIR_GUESSING` | step 1 | `494e30aeadad` | `7294df6ea23b` | `81bd858a15a2…` | audit eleven: TAKE WITH CHANGES; see 5 |
| 3 | `LC-19-STEP-3-PACE.patch` | `LIVE_CHALLENGE_PACE` (needs step 1's on) | step 2 | `9ecdd68e7cb9` | `23a385d473e9` | `e9d4e33dfaa4…` | audit eleven: TAKE WITH CHANGES; see 6 |
| 4 | `LC-23-GAME-LENGTH.patch` | `LIVE_CHALLENGE_PACE` | step 3 | `17a1359e4d60` | `0ce3159028a3` | `a1e514141891…` | audit eleven: TAKE; its full suite has ended |
| 5 | `LC-19-STEP-2-FOLLOW-UP.patch` | `LIVE_CHALLENGE_FAIR_GUESSING` | LC-23 | `898eda746da9` | `a2fb415cde72` | `b914c3bf6f3d…` | audit eleven: TAKE; its full suite has ended |
| 6 | `LC-19-STEP-3-FOLLOW-UP.patch` | `LIVE_CHALLENGE_PACE` | patch 5 | `c3058b23a820` | `21346b641f71` | `6b06592a1a4e…` | audit eleven's two changes and the No clock banner; full suite clean; audit eleven: TAKE, together with patch 7 |
| 7 | `LC-19-STEP-3-LINE-TEST.patch` | `LIVE_CHALLENGE_PACE` | patch 6 | `3453cc19db53` | `99990997e0bf` | `23d6c790a11e…` | the test audit eleven asked for; full suite clean; audit eleven: TAKE, together with patch 6 |
| alone | `LC-SHARED-DEVICE.patch` | none: a fix | main `06dfdc163` | `a158a9f81eb0` | `ac97d83bd372` | `139ed7d82d56…` | audit eleven: TAKE; #936 |
| on #936 | `LC-SHARED-DEVICE-CI-FIX.patch` | none: a test only | #936 head `a2a7c7f78` | `ed255d2a4996` | `4873b50e687f` | `a159f8733974…` | #936's red accessibility check; applied to #936 by the integrator |
| after #936 | `LC-PACE-RACE-BANNER.patch` | none: a fix students see | main `c9734b4b6` with #936 | `1d31f58841b9` | `2e55898a5472` | `41f5ae800a2d…` | recut for the integrator; audit eleven: TAKE; full suite clean |
| after the banner | `LC-PACE-RACE-CLOCK-NAME.patch` | none: a fix a screen reader hears | the banner patch | `9cfd51d0e1fb` | `f0426c2524c9` | `5423084d34e6…` | full suite clean; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-01-UNTOUCHED-PAYS-NOTHING.patch` | none: a fix | main `0d0883f23` | `a0797030601f` | `89fc1da8e8f5` | `b8d556ac158c…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE; **the owner said yes (Q347)**; **on main, #967** |
| in order | `LC-DEMO-02-QUESTION-MATERIAL.patch` | none: a fix | main `0d0883f23` | `2240bf849026` | `01118578784a` | `ff1a9e8970cf…` | `LC-DEMO.md`; third cut, after a font-size test failed; audit eleven: TAKE; land it by landing 4 |
| alone, or in order | `LC-DEMO-03-NEW-LEADER.patch` | none: a fix | main `0d0883f23` | `2018f6838fc8` | `9178aa6c63f0` | `5ae6a026be2a…` | `LC-DEMO.md`; full suite clean, one test added since; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-04-PROJECTOR-DIALOG.patch` | none: a fix | main `0d0883f23` | `657fb98b48be` | `8144904c554a` | `3e85090f5252…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-05-STUDENT-SCENE-TOP.patch` | none: a fix | main `0d0883f23` | `edb5d481e4c3` | `364b3f138566` | `4f570254b5ab…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-06-COUNTDOWN-CARD.patch` | none: a fix | main `0d0883f23` | `d9eb4154f039` | `f55fc671bdae` | `e9ed8dd079bb…` | `LC-DEMO.md`; recut with `COUNTDOWN-IN-ITS-BOX`'s browser check; audit eleven: TAKE once a full suite is clean |
| alone, or in order | `LC-DEMO-07-REPORT-STANDARD.patch` | none: a fix | main `0d0883f23` | `4b9b38990dd3` | `4cc2d55759ea` | `d1b0a058143a…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-08-SMALL-CLASS-WORDS.patch` | none: a fix | main `0d0883f23` | `d873c73d0164` | `5ddec905a8d9` | `33525fd3dcdd…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE |
| alone, or in order | `LC-DEMO-09-LINE-TASK-WORDS.patch` | none: a fix | main `0d0883f23` | `824496657da6` | `4573b565ee5e` | `35e71fd895ba…` | `LC-DEMO.md`; full suite clean; audit eleven: TAKE |
| **dropped** | `LC-DEMO-10-PROJECTOR-LETTERS.patch` | none: a fix | main `0d0883f23` | `392d0b324f47` | `8e13e1c8cdac` | `7f96c4778e2a…` | the top twenty lane's patch does the same; do not land |
| **dropped** | `LC-DEMO-11-TIED-MEDAL.patch` | none: a fix | main `0d0883f23` | `1bf8055183b0` | `4af3d58d4511` | `6698e113e9e6…` | the top twenty lane's patch does the same; do not land |
| any time | `LC-GAME-HARNESS.patch` | none: test scripts | main `6cfea1a5890e` | `fafec75f8ef5` | `b823c9b58b87` | `3958063a8c19…` | `LC-GAME-HARNESS.md`; audit eleven: TAKE |
| **landing 1** | `LC-LANDING-1-PACE-RACE.patch` | none: two fixes | main `c31cb695c453` | `e1221451f7fd` | `a482d4964fd6` | `ea3980440015…` | `LC-LANDING.md`; **on main, #956**; audit eleven: TAKE |
| **landing 2**, after landing 4 | `LC-LANDING-2-CLOCKS.patch` | as its parts, all off | landing 4 | `cd0c069f68bf` | `57bc91d9834a` | `8c87ef3b45cf…` | `LC-LANDING.md`; recut with the table refreshed after #959; full suite clean; audit eleven: TAKE; **ready** |
| **landing 2, join** | `LC-LANDING-2-CLOCKS-AFTER-FORMER-TEACHER.patch` | as landing 2 | landing 4, on main `1429c922c794` | | `7c5a80d62ff8` | `492162a692b5…` | `LC-LANDING.md`; in place of landing 2, only once the former-teacher files are on main; full suite clean; audit eleven: TAKE; **ready** for that main |
| **landing 3**, after landing 2 | `LC-LANDING-3-TABLE-UPKEEP.patch` | none: a build tool | landing 2 | `78c02cf9f468` | `632704307531` | `aeb9eb9de170…` | `LC-LANDING.md`; same change, recut; full suite clean; **ready**, after landing 2; audit eleven: TAKE once clean; the owner said yes (Q452) |
| after landing 3 | `LC-ROW-600-WINNERS-NAMES.patch` | none: a fix | landing 3 | `14f2c58e7ba4` | `346597f52cbb` | `d778ae8626f7…` | `LC-ROW-600-WINNERS-NAMES.md`; second cut; full suite clean; audit eleven: TAKE; the owner said yes to the change (Q466), not yet to the merge |
| **landing 4**, next | `LC-LANDING-4-DEMO-2-TO-9.patch` | none: eight fixes | main `df50a21a8` | `15f289647e08` | `4080f298f321` | `0dd66df3dbab…` | `LC-DEMO.md`; the owner said yes (Q386, Q420); recut after #956, only the ledger differs; full suite clean; audit eleven: TAKE; **ready** |
| replaced | `LC-LANDING-AFTER-936.patch` | | | | | | use the two above |
| MASTERED 1 to 3, in order | `MASTERED-1-…`, `MASTERED-2-…`, `MASTERED-3-….patch` | two, both off | the tree after #954, `91a552ff0ea1` | n/a | `976bec699f89`, `b5daef40e065`, `353aabc12674` | `b836d3bf1cfa…`, `0b23601ae45b…`, `952c53f0f496…` | what counts as a harder question for Mastered: a recut of the lane `mastered-needs-right`; `MASTERED.md`; full suite clean; audit nine: TAKE, switched off, 24 December |
| polish row 638, second cut | `LC-ROW-638-ONE-ROOM-COUNT.patch` | none: a fix; numbers in Live Class change and classic teacher Home loads 0.4 KB more, so it needs the owner's yes | the firm base `62ee00308b54`, then the screens lane's ten, then LIVE-TILE-MATH: `95e41eec9c42` | n/a | `7ce0d2a6cfe3` | `eaa70b016aa0…` | the note `live-challenge-one-room-count.md`, inside the patch; the first cut's full suite was clean, none run on this one; audit eleven: TAKE, with the owner's yes. The base's switch-ledger file is the rows of both sides, sorted by key. The teacher view lane's row 48 lands after 638 and 639 and uses this rule |
| polish rows 639 and 94, after row 638 | `LC-ROW-639-ANOTHER-LESSON.patch` | none: a fix; the new words "on another lesson" need the owner's yes | after row 638 | n/a | `2a5a9fee2179` | `433116dbe141…` | the same note; audit eleven: TAKE, with the owner's yes. "On another lesson" also counts a student whose record on the other lesson is hours old |
| Q490, polish row 612 | `LC-Q490-WHO-WROTE-IT.patch` | none: words the owner said yes to | the firm base `62ee00308b54` | n/a | `85a9e448e0ac` | `1061aa9af91b…` | the note `who-wrote-the-lesson.md`, inside the patch; audit eleven: TAKE; one status line in `ClassroomManagerV2.jsx` (about line 303) still says "AI prepared", outside the three places |
| Q489, polish row 623, after Q490 | `LC-Q489-LEAVE-UNSAVED-LESSON.patch` | none: words the owner said yes to; teacher Home loads 26 bytes more | after Q490 | n/a | `2d47dac0f2e4` | `9db2395e9a54…` | the note `leaving-an-unsaved-lesson.md`, inside the patch; Escape asks too, which the owner has not been asked; 3,542 related tests pass, no full suite; audit eleven: TAKE |
| held results, second cut | `HELD-RESULTS-WAIT.patch` | `HELD_RESULTS_WAIT`, off | the firm base `62ee00308b54` | n/a | `8c980bc739f7` | `68f87d925d68…` | held Quiz and Test results and the skill record (Q482); `HELD-RESULTS.md`; the first cut's full suite was clean, none run on this one; audit nine: TAKE, switched off; a browser look is owed before the switch goes on |

Full hashes are in the notes.

**Patches 6 and 7 go on together, in that order.** Patch 7 records two of patch 6's lines again, so the switch ledger is red when 7 is compared with 6 alone. It passes against patch 6's own base and against main (audit eleven).

## On a newer main

Patches 1 to 7 apply on `3c11bfcef`, the base they were tested on. On main `5f52032a5` (2026-12-23) steps 1, 2 and 3 each stop on one line of `vite.config.js`, where main added an import beside theirs. **Simplest: apply all seven on `3c11bfcef`, then merge main.** That gives one clash, in that file. Keep both lines. Tried here with the first five: the switch ledger passes and this lane's 55 tests pass. The full suite was not run on that merge.
