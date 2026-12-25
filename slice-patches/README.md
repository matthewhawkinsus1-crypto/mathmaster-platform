# Live Challenge lane: patches

## READY ON THE JOINED SET, #1013 `6a770f227557`: files 1 to 11

On #1013's head `6a770f227557` (tree `cb866d289f51`, on main `6542e086487e`). They were cut on `3ddc815015ae`, one line of one of #1013's tests before it; the files are the same, and so is every other line. Files 1 to 11 in `slice-patches/ready/` go on in this order with `git am`; done again from the files, each gives the tree below. Files 7 and 8 must each land whole. File 1 takes the place of #986.

| File | What | Owner's yes | sha256 | Tree after it | Audit |
| --- | --- | --- | --- | --- | --- |
| `1-DEMO-2-TO-9` | Eight Live Challenge fixes | Q386, Q420 | `7dc263f78600171d964dcb8208bd5ea3627f49607f126584591f9ec151b3261b` | `5ea3ef9d9c85fb2fa330ccf1139e13e85a176fbf` | eleven: **TAKE** |
| `2-CLOCKS` | Fair clocks, fair guessing, game length: three switches, all off | Q318 | `ce8f91b4383491bce5787bc211579ca1564b2b9a2b9eb57b68ffd96d3ec4f17f` | `706bae285e07d625bdf014ab0881b5d3ad8a6dfa` | eleven: **TAKE**, the hand join read |
| `3-TABLE-UPKEEP` | A build step nobody using the app sees. Its own merge | Q452 | `e286f002d503ae942127d81a9fbf6366df58d887aa6bde9f69a715079e2eee1c` | `67e699f426892ce92994f8e8179671b085eaae3d` | eleven: **TAKE** |
| `4-ROW-600-WINNERS-NAMES` | Every winner's name shows on a phone | Q466, Q480 | `bd206db7a8acab7ce42841969317206470579e600d9fa98d9a430bc738254616` | `416bb920f89c0672110c034befd223dab5010b7d` | eleven: **TAKE** |
| `5-Q490-WHO-WROTE-IT` | No screen says who wrote a lesson | Q490 | `6d7ae94a9c501630463fd660c771de3c53c15b94d8534e76a7e0ee2492b00185` | `90292215f5d908773c14e03e062e37b1941389b4` | eleven: **TAKE** |
| `6-Q489-LEAVE-UNSAVED-LESSON` | Leaving a lesson that is not saved asks first | Q489, Q546 | `bed82470cf30715fd0a856edabe737cf600ce5cb12c39f1189bc78b37ef04cd0` | `cc9544f5a43919a0390163d0fa9ed971744bd546` | eleven: **TAKE** |
| `7-ROWS-638-639-ONE-ROOM-COUNT` | One count of the room, and "1 on another lesson". Two commits, one merge | Q507, Q546 | `2239ba5fce170d658807e8297c2b26b587dca50edba163912d10839cdf0dc86c` | `fa3e502f57541c863a9974d748deee4fe80e5ec0` | eleven: **TAKE** |
| `8-MASTERED` | What counts as a harder question for Mastered: two switches, off. Three commits, one merge | Q165, Q167, Q483 | `8592c907c3c4a38b7abb6e9c4f1a86430845c0aedd3c362ea686351303df1fab` | `8cbbcf9daff47477f4ed219f88ea00210940885a` | nine: **TAKE** |
| `9-HELD-RESULTS-WAIT` | Held Quiz and Test results and the skill record: one switch, off | Q482; **question 6 below** | `a009bd7576cc422d9007fae28ebfd8bbe9f04b07a2d075115c63109048cb7f8c` | `060b43236f7c18f4d049b025f783fc89b43016a1` | nine: **TAKE**, the hand join read |
| `10-STATUS-LINE-WORDS` | One status line in the Google Classroom manager | Q546 | `2dd4cf3eae5762f763cc0141faacfcb7fc6bf1deb5b04103e1b12a2a5d3a25e9` | `d1f0eeace51d84f5bc3399fdc4536bcc38c46899` | eleven: **TAKE** |
| `11-BOTH-ON-TEST` | Files 8 and 9 both switched on. A test only | none needed: a test (Q288) | `16772bc555aa1a87706b09b2e1eb68c8720aed25bb97dbf8a8fe822c6d4b0ef3` | `3db5d32d26ca2f26b6a8940003f8604e8dad7609` | nine: **TAKE** |

**The joins.** Compared line by line with the files the audits read, every added and taken line is the same but one:

- File 9, `MyMathPathApp.jsx`: Practice History gets both its list (`historyEvents`, mine) and `teacherView` (#1003).
- File 2, `LiveChallengeStudent.jsx`: #1005 moved the "Time is up" words into one line that a screen reader always finds. That line stands as #1005 has it; the two lines beside it are mine, with their No clock words. With no clock the round has no end time, so "10 seconds left" is never spoken.
- `vite.config.js`, the table of switches, and the list of browser checks: both sides kept.
- The data map and the sorted rules page: made again by their own scripts. 173 collections, one of them file 9's. The count of server functions: 254 that a page calls, 10 that a change starts.
- Looked for what git does not show: no line of mine uses a name that #1013 moved or changed; nothing new in #1013 reads or writes the skill record; the lists for deleting, joining and guarding a student's records all know file 9's new kind.

**First loads**, each file on top of the one before, measured with the build's stamp held still, bytes before compression (compressed in brackets). Sign-in: 0 for every file.

| File | Student Home | Teacher Home |
| --- | --- | --- |
| 1, 2, 3, 4, 5, 8, 10, 11 | 0 | 0 |
| 6 | 0 | +57 (about 6). The 26 in question 1 was the workspace alone; 31 more are in a shared file |
| 7 | 0 | +452 (about 220) |
| 9, switched off | +125 (about 100) | +209 (about 120) |

6. **Question for the owner.** File 9, with its switch off, adds 125 bytes to a student's Home and 209 to a teacher's: the places where the switch is asked. May it? Recommended: yes. To put it in proportion, a student's Home is 2.0 million bytes.

**Checks on the end tree**

- Every platform test file that #1013 or these files change (131), and the wider set around them: 9,869 tests, 0 fail. Lint: 0.
- Switch ledger from #1013's head: 0 after each file. From main it cannot be 0 until #1013 lands, because two screens have lines of both.
- In a browser: the CI jobs `polish-screens` (58) and `question-editor` (5), all pass; `teacher-new-view`: 120 journeys and 72 screens, no findings; #1005's 65 accessibility cases, all pass, the joined "Time is up" line among them. Nothing was asked of any other machine.
- With the Firestore emulator: 309 tests of Live Challenge, Mastered, held results and joining two accounts, 0 fail. The whole rules suite: 258 and 485, 0 fail.
- Not run: the full platform suite. The browser, emulator and rules runs were on `3ddc815015ae`, before #1013's one test line.

**Before a switch goes on, not before a merge**

- File 9's browser look at a student's own pages, on a laptop (1366) and a phone (390), with made-up work: done. A held Quiz: both pages read exactly as if there were no Quiz. After the release: they read exactly as with the switch off, and Mastery Overview shows the Quiz's skill as Secure. The marks stay stored throughout. Nothing was asked of any other machine.
- File 9: no test names `historyEvents`, the list Practice History shows a teacher. The check audit nine asks for before the switch goes on is cut: `ready/LATER-HISTORY-LIST-TEST` on file 11, a test only, sha256 `0c561e1223aa0f51a631a4e061e2db251a582f71c0c8cab46ea05ceb0a6e7b5d`, tree `6bb72f755afd80ecb2f75f914a3ec6108ee90a3d`; it fails when the page is given the old list.
- File 9 and the last three switches lane's question repair: whichever lands second joins four places, `data-map.md`, `studentAccountMerge.mjs.json`, `studentDeletionSeed.json` and `districtRequestCoverage.test.mjs`.

## Next: two more files, for after files 1 to 11 are on main

**CLAIM, row 348** of the polish walk page: two students with the same work and the same share right get different places. No open pull request, lane page or patch holds it (looked 25 December, 17:28 UTC). Files: `functions/shared/liveChallengeModes.mjs`, `functions/shared/lineGraphConfig.mjs`, the four set-up panels `GraphFeatureRushSetup`, `InequalityRushSetup`, `SystemsRushSetup` and `LineGraphSetup`, three pages in `docs/architecture/`, two tests.

| File | What | Owner's yes | sha256 | Tree after it, on top of file 11 | Audit |
| --- | --- | --- | --- | --- | --- |
| `ready/LATER-ROW-348-TIES` | In the Rush games and Graph the Line, time never breaks a tie | **question 4 below** | `41a38f4b4e1bd27fda83c1410b757e48ae99b6905eaa59e8ca89c1aaf88ed85c` | `071392d9b7aecb1e9a2f5f788bc634537f9ada20` | eleven: **TAKE** once the owner says yes; the same lines since |

It rewrites sentences that file 2 also rewrites, so its switch record is right only once file 2 is on main. It is not one of the files above.

4. **Question for the owner.** You accepted "Time never breaks a tie" for the design (LC-6). In the Rush games and Graph the Line, the faster of two equal students still gets the better place. May they share the place and its points? A teacher setting up those games would read "then accuracy. Equal on both is a tie." in place of "then accuracy, then who finished first.", and the Sprint would read "Most right, then fewest misses." A round is ranked once, as it closes, so no finished game changes. Recommended: yes.

Checks: both tests fail on the old rule and pass on the new one; 3,088 related tests, 0 fail; 129 emulator tests of these games, 0 fail; lint 0; switch ledger from the file before, 0. Two test titles are reworded to say the new rule, none is lost.

Not in it: Standard Challenge and Solver Race with championship points, where time still decides between two equal scores (row 79). Without it everybody who is right in a round would share first place there, so it belongs with the one points model (LC-1).

**CLAIM, rows 76 and 381** of the polish walk page. No open pull request, lane page or patch holds them (looked 25 December, 18:00 UTC). Files: `src/platform/liveChallenge/liveChallengeProjectorModel.js`, `src/platform/liveChallenge/challengeStandingsModel.js`, `src/components/liveChallenge/LiveChallengeArenaProjector.jsx`, their two tests, and the browser check `liveChallengeProjectorEquation`.

| File | What | Owner's yes | sha256 | Tree after it, on top of `LATER-ROW-348-TIES` | Audit |
| --- | --- | --- | --- | --- | --- |
| `ready/LATER-ROWS-76-381` | The class screen's small tags have names; a place says of how many who answered | **question 5 below** | `33828ebb7be4a6f84462e6552e0c53a593d5b145471f652ebcabbf1a166e4b08` | `ebe3735b883e3e251ad03349970c45f8c1c0555a` | eleven: asked |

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
