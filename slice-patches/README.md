# Live Challenge lane: patches

## ON THE SECOND SET, `28507a816231`: files 1 to 13 for the third joined set

On `28507a816231` (tree `5510b7af0109`, `claude/pr-second-set-25-december`). They were cut on `92c7fee40ce2`, four commits before it, and go on there unchanged. `git am` in number order; done again from the files, each gives the tree below. Files 7 and 8 must each land whole. File 1 takes the place of #986. Every file has the owner's yes.

| File | What | Owner's yes | sha256 | Tree after it | Audit |
| --- | --- | --- | --- | --- | --- |
| `1-DEMO-2-TO-9` | Eight Live Challenge fixes | Q386, Q420 | `04e92e0d4125f08b8520522199b9f370dec2c0a38b3532c85a8383a79be9c666` | `1d25bfa85cf7c41961c28b0f8b5434c55bbd1997` | eleven: **TAKE** |
| `2-CLOCKS` | Fair clocks, fair guessing, game length: three switches, all off | Q318 | `6dbc4cbf8768a707c2f02a074d7d7d132e39814e3b9ad6e3e6ae2225b10bae7d` | `7f48604257b4a879543fcbd6ccc1d85a25718a7b` | eleven: **TAKE** |
| `3-TABLE-UPKEEP` | A build step nobody using the app sees. | Q452, Q552 (inside the joined set) | `1e7fa6c125c86c1369b3d03e6350617aaad9dfa72c317897fecf6f8e22f8a5d8` | `4060e31ac24567b5368182a31618d0dc0222465d` | eleven: **TAKE** |
| `4-ROW-600-WINNERS-NAMES` | Every winner's name shows on a phone | Q466, Q480 | `fe8f5cdccf44aee4f61e8c9d198f376a9aefd3e4a244caa582d05292b5bcef90` | `c67321de532db84b56818df19e02504b15f81b50` | eleven: **TAKE** |
| `5-Q490-WHO-WROTE-IT` | No screen says who wrote a lesson | Q490 | `6145a07fee24aae0749ec750f3929f2721c34ad5059f10b274d5dc7db9328972` | `28515ce5b94ecbfffaa3ece29fa3ad031aa7ace8` | eleven: **TAKE** |
| `6-Q489-LEAVE-UNSAVED-LESSON` | Leaving a lesson that is not saved asks first | Q489, Q546, Q552 | `2eff0590d1c3fd5fea36fee1afec229d84a5b5b089a875cc1311e350ae7bdc00` | `a8efe85c72bea8e4b4f9a7b158058b0ca7f3b5d6` | eleven: **TAKE** |
| `7-ROWS-638-639-ONE-ROOM-COUNT` | One count of the room, and "1 on another lesson". Two commits, one merge | Q507, Q546, Q552 | `9d1cf8e2594c051be4dc137fbfe940da48e240a0a64a39c348bf7047f23270ba` | `91bc4c67de029abd7ac1ba0086ff338115f13548` | eleven: **TAKE** |
| `8-MASTERED` | What counts as a harder question for Mastered: two switches, off. Three commits, one merge | Q165, Q167, Q483 | `2c4b86c450ad3140792e9d855f94fb24e7eae1a180987fb7479e19d7c8a7bf19` | `81a02c393d824fe88f4639cb9c141770eb8f027f` | nine: **TAKE** |
| `9-HELD-RESULTS-WAIT` | Held Quiz and Test results and the skill record: one switch, off | Q482, Q552 | `6c2008299c89fc18bb8dabcc43633a648e67169caac46329760c85848c1c9fa2` | `b69da981b07c3cf0e373612b16bc935a1d2f1f76` | nine: **TAKE** |
| `10-STATUS-LINE-WORDS` | One status line in the Google Classroom manager | Q546 | `cc5d75c5e81d8a40e4729e61cbdc6eb532fb99d4c3dbb30aac0adf0b46cfb996` | `e1c771ad56ae46c80dbf58030eaa2f0da8343a09` | eleven: **TAKE** |
| `11-BOTH-ON-TEST` | Files 8 and 9 both switched on. A test only | none needed: a test (Q288) | `d037c42e9d1cef8fc0f694250b52e222d78470d00672990e304612f53d8975e2` | `9658d70e15dc2d98613edf173a26ff6601645f52` | nine: **TAKE** |
| `12-ROW-348-TIES` | In the Rush games and Graph the Line, time never breaks a tie | Q553 | `4f9f747f56fc3887dadcd119356335ca1e947e326a270d26c7faebe4e531985e` | `1ff701770ca9bfbd83f05b4a3917c3b4656088d9` | eleven: **TAKE** |
| `13-ROWS-76-381` | The class screen's small tags have names; a place says of how many who answered | Q554 | `ff1332788772ab1490ab16f1e750f8e78391eaed65c4d3cf99cbf58e2447a109` | `0f468861d1902cd85839a6163ec22ac0e3be0636` | eleven: **TAKE** |

**The joins.** Every line that a file adds or takes is the same as in the files the audits took, but for one test and one browser check:

- File 2, `liveChallengeCarefulClock.test.mjs`: its helper asks the server's new single draw (`drawLiveChallengeQuestion`) which version of a question a round gets. Before, it asked in a way that function does not have.
- Files 1 and 13, the browser check `liveChallengeProjectorEquation`: it loaded the whole page anew for each of 299 equations and took six minutes. The CI job `polish-screens` has 30 minutes and takes 19.5 on main, so it was close to being stopped. The check now mounts the projector anew on one page for each size: the same equations, the same demands, under a minute. It fails with the equation left out, with a long equation not fitted, and with a long skill name let out of its panel.
- Kept both sides in `vite.config.js` and the table of switches (file 2). Git joined the rest by itself.
- Rounds that vary in level: the careful clock is worked out from the version that was issued, so a harder version gets its longer time. A second-chance round is timed by the version it repeats.
- The blank refusal: the answer opens again and nothing was recorded, so neither "recorded" nor "Round complete for you" is said. A round with no clock has no end at which a blank could be dropped.
- "Not started" as one line on a phone, and "1 on another lesson": a student on another lesson has no tile, so there is no line to fold.
- The skill record: nothing in the new base reads or writes it in a new place. Recoveries turned in at the end of time write the Recovery and its misconceptions, not the skill record.

**First loads**, each file on top of the one before, measured on `92c7fee40ce2` with the build's stamp held still, bytes before compression. Sign-in: 0 for every file.

| File | Student Home | Teacher Home |
| --- | --- | --- |
| 1 to 5, 8, 10 to 13 | 0 | 0 |
| 6 | 0 | +57 |
| 7 | 0 | +460 (452 on the base before) |
| 9, switched off | +130 (125 before) | +214 (209 before) |

**Checks on the end tree**

- Every platform test file that the set or these files change (250), and the wider set around them: 11,784 tests in 1,085 files, run on `92c7fee40ce2` with files 1 to 13. Nine failed, all the base's own; its four newest commits repair them, and on the end tree those files pass, with every other test file those commits change.
- Every emulator, tool and rules test file that the set or these files change, each through the repository's own command: 819 emulator tests, 332 tool tests, the whole rules suite (487 and the older 258), 0 fail.
- Switch ledger from `28507a816231`: 0 after each file. Lint: 0.
- In a browser: the CI jobs `polish-screens` (59) and `question-editor` (5). Two failed on a machine that was running the emulators and the platform tests as well, and pass when run again: `homeBadgeSaysOnlyWhatIsKnown`, twice, and the projector equation check, in its lighter form. `teacher-new-view`: 120 journeys and 72 screens, no findings; the 65 accessibility cases all pass. Nothing was asked of any other machine.
- The two CI jobs' other checks, and the emulator, tool and rules tests, ran on `92c7fee40ce2` with files 1 to 13; `teacher-new-view`, the accessibility cases and the two repeats on the end tree itself.
- Not run: the full platform suite.

**Before a switch goes on, not before a merge**

- File 9's browser look at a student's own pages, on a laptop (1366) and a phone (390), with made-up work: done. A held Quiz: both pages read exactly as if there were no Quiz. After the release: they read exactly as with the switch off, and Mastery Overview shows the Quiz's skill as Secure. The marks stay stored throughout. Nothing was asked of any other machine.
- File 9: no test names `historyEvents`, the list Practice History shows a teacher. The check audit nine asks for before the switch goes on is cut: `ready/LATER-HISTORY-LIST-TEST` on file 13, a test only, sha256 `0c561e1223aa0f51a631a4e061e2db251a582f71c0c8cab46ea05ceb0a6e7b5d`, tree `d9ff1a0f949d9576e8f78b60270f5d9bf5514c21`; it fails when the page is given the old list.
- File 9 and the last three switches lane's question repair: whichever lands second joins four places, `data-map.md`, `studentAccountMerge.mjs.json`, `studentDeletionSeed.json` and `districtRequestCoverage.test.mjs`.

## Files 12 and 13: the notes behind them

**CLAIM, row 348** of the polish walk page: two students with the same work and the same share right get different places. No open pull request, lane page or patch holds it (looked 25 December, 17:28 UTC). Files: `functions/shared/liveChallengeModes.mjs`, `functions/shared/lineGraphConfig.mjs`, the four set-up panels `GraphFeatureRushSetup`, `InequalityRushSetup`, `SystemsRushSetup` and `LineGraphSetup`, three pages in `docs/architecture/`, two tests.


It rewrites sentences that file 2 also rewrites, so it goes on after file 2.

4. **Answered: yes, Q553.** You accepted "Time never breaks a tie" for the design (LC-6). In the Rush games and Graph the Line, the faster of two equal students still gets the better place. May they share the place and its points? A teacher setting up those games would read "then accuracy. Equal on both is a tie." in place of "then accuracy, then who finished first.", and the Sprint would read "Most right, then fewest misses." A round is ranked once, as it closes, so no finished game changes. Recommended: yes.

Checks: both tests fail on the old rule and pass on the new one; 3,088 related tests, 0 fail; 129 emulator tests of these games, 0 fail; lint 0; switch ledger from the file before, 0. Two test titles are reworded to say the new rule, none is lost.

Not in it: Standard Challenge and Solver Race with championship points, where time still decides between two equal scores (row 79). Without it everybody who is right in a round would share first place there, so it belongs with the one points model (LC-1).

**CLAIM, rows 76 and 381** of the polish walk page. No open pull request, lane page or patch holds them (looked 25 December, 18:00 UTC). Files: `src/platform/liveChallenge/liveChallengeProjectorModel.js`, `src/platform/liveChallenge/challengeStandingsModel.js`, `src/components/liveChallenge/LiveChallengeArenaProjector.jsx`, their two tests, and the browser check `liveChallengeProjectorEquation`.


5. **Answered: yes, Q554.** Over a question from the bank, the class screen shows two small tags, "6.2A" and "3". May they say the skill's name, such as "Solving linear equations", and "Level 3"? A standard with no short name would say "Standard 6.2A". And when six play and four answer, may a student read "You tied for 1st of the 4 who answered" in place of "You tied for 1st of 4"? Recommended: yes to both.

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
| Projector: whole names and a whole lobby | `projector-names-and-lobby/LC-PROJECTOR-NAMES-AND-LOBBY.patch` | none; a visible change, needs the owner's yes by number | the launch line `c501c212b` | n/a | `fbcc7e869c08` | `26a315fd21d0…` | `projector-names-and-lobby/README.md`; audit nine: TAKE |
| LC-22, three switches on | `switch-on/LC-THREE-SWITCHES-ON.patch` | turns on `LIVE_CHALLENGE_CAREFUL_CLOCK`, `LIVE_CHALLENGE_FAIR_GUESSING`, `LIVE_CHALLENGE_PACE`: needs the owner's yes by number | the launch line `c501c212b`, with the display patch above | n/a | `079c1ec96870` | `ff32cb215bb5…` | `switch-on/README.md`, and the report with pictures `switch-on/REPORT.md`; audit nine: TAKE |
| LC-22, the pace words | `pace-words/LC-PACE-WORDS.patch` | none; new words a teacher and a student see, needs the owner's yes by number | the switch-on above | n/a | `6b59c51d060a` | `280584b0c8f3…` | `pace-words/README.md`; audit nine: TAKE |
| LC-22, no speed points with no clock | `no-clock-speed/LC-NO-CLOCK-NO-SPEED-POINTS.patch` | none; a rule and new words, needs the owner's yes (Q763) | the pace words above | n/a | `baa676ac0b9b` | `11e27646450e…` | `no-clock-speed/README.md`; audit nine reads it |

Full hashes are in the notes.

**Patches 6 and 7 go on together, in that order.** Patch 7 records two of patch 6's lines again, so the switch ledger is red when 7 is compared with 6 alone. It passes against patch 6's own base and against main (audit eleven).

## On a newer main

Patches 1 to 7 apply on `3c11bfcef`, the base they were tested on. On main `5f52032a5` (2026-12-23) steps 1, 2 and 3 each stop on one line of `vite.config.js`, where main added an import beside theirs. **Simplest: apply all seven on `3c11bfcef`, then merge main.** That gives one clash, in that file. Keep both lines. Tried here with the first five: the switch ledger passes and this lane's 55 tests pass. The full suite was not run on that merge.
