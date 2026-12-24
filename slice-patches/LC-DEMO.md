# Live Challenge before a demo: nine small fixes, delivery note

Found by playing the games as a teacher from another district would, with 3 students. **No switches:** each is a fix. Each patch is on its own and has a test that fails on main.

- **Base of every patch:** main `0d0883f236ff09ea0276b275b392b8e7cb9c8619`.
- **What to read first:** patches 1 and 2. The others are small.
- **Page:** `docs/plans/2026-12-23-live-challenge-demo.md` (what was played, sound, ideas).

## What a person sees

| # | On main | With the patch |
|---|---|---|
| 1 | A student who opened a Solver Race and did nothing was paid. Three idle students got 900 points each and shared first place. | Work left as it was given earns 0. |
| 2 | "The table lists points on a line…" with no table. In a Solver Race the class screen never showed the equation. | The table, graph, steps or equation is on the student's screen, the class screen and the teacher's own screen. A long equation is drawn smaller, never cut off. |
| 3 | "New leader" was spoken when everyone had 0. Then nothing was said when a student really took the lead. | It is spoken only when one student is in front, with points. |
| 4 | On the class screen, "End the game now?" opened under the controls and squashed the results. | It opens in the middle, over the whole screen. |
| 5 | A student who had scrolled down saw the results, the next round and the finish cut off at the top. | Each one opens at its top. Nothing moves while a student is answering. |
| 6 | The 3, 2, 1 card was too short for its own words. | The card is as tall as what it says. |
| 7 | The teacher's report said "texas:A.3E". | It says "A.3E". What is stored is unchanged. |
| 8 | Setup said "the class sees the top 5". With 3 students the standings show no names. | Setup says so, and names the choice that shows them: Full standings. The rule is unchanged. The podium is left out of the sentence: Q180 (never empty) covers it. |
| 9 | In Graph the Line, the class screen said "Place two points" while students were choosing an equation. | It says what the round asks. |

## The patches

| # | Patch | Head | Tree | sha256 |
|---|---|---|---|---|
| 1 | `LC-DEMO-01-UNTOUCHED-PAYS-NOTHING.patch` | `a0797030601f645edf13d2cb7c61afbb79204418` | `89fc1da8e8f597aa4978461dfa4a24ed2d2a4939` | `b8d556ac158ca98ba561903513eba703315e7ed3201e5a671fc68fbbf9842789` |
| 2 | `LC-DEMO-02-QUESTION-MATERIAL.patch` | `2240bf8490262b8b6ce181720393846db4f85088` | `01118578784afb30d89f55c5877f60a64088e98f` | `ff1a9e8970cf4c0f8618fdcb3c5c4a613caf17e431673e409cf518b2a1b11865` |
| 3 | `LC-DEMO-03-NEW-LEADER.patch` | `2018f6838fc87a0f893e1903a1722113efe0ccad` | `9178aa6c63f0dd347eea327bef80dd3e9fb5a19d` | `5ae6a026be2a8e09fb7c98caa0b095dbcb8507065d8faee89001467b2fcaccf2` |
| 4 | `LC-DEMO-04-PROJECTOR-DIALOG.patch` | `657fb98b48becbe83cc4a3fe5f4db17fda602bde` | `8144904c554a2a3e608b65a1b9fc08d39fa17875` | `3e85090f5252b97e7ddfcb9375a1638c41d1719b4820033a39d77556b68dde4b` |
| 5 | `LC-DEMO-05-STUDENT-SCENE-TOP.patch` | `edb5d481e4c365900b0a3f59855f0d59c1e0b5c2` | `364b3f13856633c44e40ddfae6e9befd828572ea` | `4f570254b5ab338ba3e2d7e7a0e34b36e75d27a08db2d73b0dfe58da8c429128` |
| 6 | `LC-DEMO-06-COUNTDOWN-CARD.patch` | `d9eb4154f03964596fedf40317455bb566f2263f` | `f55fc671bdae2d96fcce22e3b0f8328051279ed8` | `e9ed8dd079bb18d6cb34b5527817ae65155c31709dfc94b5fea1c95e466854ba` |
| 7 | `LC-DEMO-07-REPORT-STANDARD.patch` | `4b9b38990dd311afd645d51b3c2da1853cebd5c8` | `4cc2d55759eac617f06c9ed24736adf0e63b1beb` | `d1b0a058143ab31554f645f8d4b73c7e47039ce1ce6d996eb913bd881949ad87` |
| 8 | `LC-DEMO-08-SMALL-CLASS-WORDS.patch` | `d873c73d0164c58ba661808634741c8d1169da20` | `5ddec905a8d954cde1bd49056c2aa0b8121baad7` | `33525fd3dcdd28428283a74d4d29a03c6776458e9adaf6641973d7de82553888` |
| 9 | `LC-DEMO-09-LINE-TASK-WORDS.patch` | `824496657da6b29604ad689848011f77cf0cb7ed` | `4573b565ee5e26f329292b8d356c9de22f6fbcdb` | `35e71fd895ba6465884a06cbfe0255a5935c7ffb00728d0a35bc9c1e7e15bd2e` |

## Putting them on

- Any one of them applies alone on the base.
- The nine apply in order on top of `LC-LANDING-1` and `LC-LANDING-2` on main `c31cb695c453` (tried here; ledger and lint pass). **The product code never clashes.** The switch ledger's files do, from patch 4 on, because two patches add lines side by side: keep both sides' lines.
- On the landing files, run one ledger refresh at the end (`node scripts/switch-ledger.mjs --write-pending --prune`).

## Which have the owner's yes

- **Patch 1: yes** (Q347, 24 December; row 536 of the polish list). It may merge once its checks are clean. This is not a release. The patch the owner saw is this one, and it goes onto main `5083a3cd6aac` with no line changed: tree `a268cf0c98d8`, ledger and lint pass, 995 of 995 game and Solver Race tests pass. Full suite there: 22,488 tests, 22,486 pass, 0 fail, 2 skipped. It also goes unchanged onto main `498674247` (tree `edeea1c9bcba`; ledger, lint and the same tests pass).
- **Patches 2 to 9: yes** (Q386, 24 December), once their full run is clean and audit eleven has read the changed patch 2. They land as one file, `LC-LANDING-4-DEMO-2-TO-9.patch`, after patch 1 (#967).
- **Patch 2 was cut a third time (24 December).** The full suite on 2 to 9 together, on main `498674247`, found one failure: `pxFontSizeRatchet.test.mjs` read a rounding step inside the equation's size as a fixed pixel size. The rounding moved into the helper; the size on the screen is the same (299 of 299 equations whole again). This lane had run only the game tests on the second cut, so it missed it.
- **Patch 1 is on main** (#967).
- **The landing file, second cut,** on main `df50a21a8c9c` (which has #967 and #956): 29 commits, the 28 of the first cut and one more ledger commit. First load: 16 bytes more for students and for teachers, none for sign-in, measured on this main. End tree `4080f298f321`, sha256 `0dd66df3dbabf20f9c0458f6b226d7b02e76416b6f5e6504fdb8cc1c8630f7e7`. Only one ledger file needed joining, with #956's two lines; every other added or removed line is the same as in the first cut. Ledger and lint pass; 1,264 of 1,264 related tests pass. **Full suite on that tree: 22,920 tests, 22,918 pass, 0 fail, 2 skipped.** Audit eleven: TAKE once clean. It is.
- **The first cut,** on #967's head (tree `76a173d393dd`, sha256 starting `633208420369`): full suite 22,583 tests, 22,581 pass, 0 fail, 2 skipped. Audit eleven: TAKE. The owner said yes (Q386), and to its 16 bytes (Q420).
- **First load:** patch 2 adds 16 bytes for students and teachers; the others add 0.

## Dropped, by the integrator's ruling of 23 December

- **10, whole letters, and 11, the tied medal:** the top twenty lane's `projector-whole-letters` and `tied-medal` mend the same faults, and the owner has said yes to those. 10 changes the same three places and 11 the same medal; neither fixes anything more. The two files stay here for the record. **Do not land them.**
- **The polish fixes lane's `PROJECTOR-EQUATION` is replaced by patch 2.** Patch 2 now has its fit to the width, its browser check and its CI step, with thanks: without them patch 2 cut off long equations.
- **6 and that lane's `COUNTDOWN-IN-ITS-BOX`:** both work. The integrator ruled on audit eleven's recommendation: 6's change stands, with that lane's browser check and CI step added, with thanks. 6 is cut that way. `COUNTDOWN-IN-ITS-BOX` is withdrawn.

## Checks

- **First full suite, on the first ten together:** 22,309 tests, 22,305 pass, 2 fail, 2 skipped. Both failures were tests that read the exact opening of the student page, which patch 5 had changed. Patch 5 now leaves that text as it was, and both tests pass unchanged.
- **Final full suite, on all eleven stacked on the two landing files** (main `dc8f618d28a3`, tree `443021df0e3e`): 22,413 tests, 22,411 pass, 0 fail, 2 skipped.
- **After that suite:** patch 2 was recut (the equation fits its box). The landing file will have a full suite of its own.
- **Audit eleven, before the recut:** TAKE for all eleven. Patch 3 got one more test at their request, after the full suite: a first row on 0 is no leader. No other line changed. They ran no browser, so the browser measurements are this lane's own.
- **Lint:** no errors, on all of them together.
- **Switch ledger:** passes for each patch alone and for all of them together.
- **Red on main:** each test was run against main's code and failed, then passed with the fix. Patch 5's helper is a new file, so on main its test stops at the import. Patches 5, 6 and 8 check the wording of the source, because the page needs a browser; 4, 5 and 6 were measured in one.
- **Patch 1, counted:** of 1,960 made-up Solver Race questions, 1,350 paid for no work on main and 0 do now. The right final answer still counts in all 1,960.

## Known limits

- **Patch 2:** on a short class screen (768 pixels tall) a very long Algebra II question still scrolls inside its panel. The student's own screen shows all of it.
- **Patch 2, graphs:** the class screen stands a graph beside the words, so all of it shows at 768 pixels. Two or more graphs in one question were not seen in a browser.
- **Patch 2, equations:** every Solver Race equation was drawn on the class screen at 1024, 1280, 1366, 1920 and 390 pixels wide: 299 of 299 show whole. The cut before this one lost the end of the longest: 7 of 99 at 1024, 2 of 50 at 1280 and at 1366, 35 of 50 at 390.
- **Patch 9:** a game that mixes drawing and naming says "Draw it or name it, as your screen asks", because the class screen is not told which kind this round is.
