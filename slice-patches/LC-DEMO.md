# Live Challenge before a demo: eleven small fixes, delivery note

Found by playing the games as a teacher from another district would, with 3 students. **No switches:** each is a fix. Each patch is on its own and has a test that fails on main.

- **Base of every patch:** main `0d0883f236ff09ea0276b275b392b8e7cb9c8619`.
- **What to read first:** patches 1 and 2. The others are small.
- **Page:** `docs/plans/2026-12-23-live-challenge-demo.md` (what was played, sound, ideas).

## What a person sees

| # | On main | With the patch |
|---|---|---|
| 1 | A student who opened a Solver Race and did nothing was paid. Three idle students got 900 points each and shared first place. | Work left as it was given earns 0. |
| 2 | "The table lists points on a line…" with no table. In a Solver Race the class screen never showed the equation. | The table, graph, steps or equation is on the student's screen, the class screen and the teacher's own screen. |
| 3 | "New leader" was spoken when everyone had 0. Then nothing was said when a student really took the lead. | It is spoken only when one student is in front, with points. |
| 4 | On the class screen, "End the game now?" opened under the controls and squashed the results. | It opens in the middle, over the whole screen. |
| 5 | A student who had scrolled down saw the results, the next round and the finish cut off at the top. | Each one opens at its top. Nothing moves while a student is answering. |
| 6 | The 3, 2, 1 card was too short for its own words. | The card is as tall as what it says. |
| 7 | The teacher's report said "texas:A.3E". | It says "A.3E". What is stored is unchanged. |
| 8 | Setup said "the class sees the top 5". With 3 students the standings show no names. | Setup says so, and names the choice that shows them: Full standings. The rule is unchanged. The podium is left out of the sentence: Q180 (never empty) covers it. |
| 9 | In Graph the Line, the class screen said "Place two points" while students were choosing an equation. | It says what the round asks. |
| 10 | The tails of letters were cut off in the game's title and the winner's name. | Whole letters. A long results heading no longer runs into itself. |
| 11 | Two students tied for first in a round saw "T-1st" broken over two lines on the medal. | One line, on a wider medal. A plain "1st" is the circle it was. |

## The patches

| # | Patch | Head | Tree | sha256 |
|---|---|---|---|---|
| 1 | `LC-DEMO-01-UNTOUCHED-PAYS-NOTHING.patch` | `a0797030601f645edf13d2cb7c61afbb79204418` | `89fc1da8e8f597aa4978461dfa4a24ed2d2a4939` | `b8d556ac158ca98ba561903513eba703315e7ed3201e5a671fc68fbbf9842789` |
| 2 | `LC-DEMO-02-QUESTION-MATERIAL.patch` | `f7b6c54c3695adfd1484c29d53c18828863a61d0` | `3fb75d8f256cf305c529f3623569002af6e34da8` | `29108cb4897a92e2405b9f7e0813513fd82df3678c908d7b82088ba8b834f648` |
| 3 | `LC-DEMO-03-NEW-LEADER.patch` | `2018f6838fc87a0f893e1903a1722113efe0ccad` | `9178aa6c63f0dd347eea327bef80dd3e9fb5a19d` | `5ae6a026be2a8e09fb7c98caa0b095dbcb8507065d8faee89001467b2fcaccf2` |
| 4 | `LC-DEMO-04-PROJECTOR-DIALOG.patch` | `657fb98b48becbe83cc4a3fe5f4db17fda602bde` | `8144904c554a2a3e608b65a1b9fc08d39fa17875` | `3e85090f5252b97e7ddfcb9375a1638c41d1719b4820033a39d77556b68dde4b` |
| 5 | `LC-DEMO-05-STUDENT-SCENE-TOP.patch` | `edb5d481e4c365900b0a3f59855f0d59c1e0b5c2` | `364b3f13856633c44e40ddfae6e9befd828572ea` | `4f570254b5ab338ba3e2d7e7a0e34b36e75d27a08db2d73b0dfe58da8c429128` |
| 6 | `LC-DEMO-06-COUNTDOWN-CARD.patch` | `b1655a9f69cd19892baa5bb0b04c7920470ae9bd` | `a4b05c0a660727d05d1d2914ad452951488b7b51` | `5c44ba133368ea1e13a773fba63db30be8d8d2b213a67dce58bd2fdd1de328b4` |
| 7 | `LC-DEMO-07-REPORT-STANDARD.patch` | `4b9b38990dd311afd645d51b3c2da1853cebd5c8` | `4cc2d55759eac617f06c9ed24736adf0e63b1beb` | `d1b0a058143ab31554f645f8d4b73c7e47039ce1ce6d996eb913bd881949ad87` |
| 8 | `LC-DEMO-08-SMALL-CLASS-WORDS.patch` | `d873c73d0164c58ba661808634741c8d1169da20` | `5ddec905a8d954cde1bd49056c2aa0b8121baad7` | `33525fd3dcdd28428283a74d4d29a03c6776458e9adaf6641973d7de82553888` |
| 9 | `LC-DEMO-09-LINE-TASK-WORDS.patch` | `824496657da6b29604ad689848011f77cf0cb7ed` | `4573b565ee5e26f329292b8d356c9de22f6fbcdb` | `35e71fd895ba6465884a06cbfe0255a5935c7ffb00728d0a35bc9c1e7e15bd2e` |
| 10 | `LC-DEMO-10-PROJECTOR-LETTERS.patch` | `392d0b324f47ee8cdf65725244c25ec0466b6032` | `8e13e1c8cdacdfd1f587d62144de0825e04d15f6` | `7f96c4778e2a02ad093b4bfaefdf164dc96402c228950382ff16be73aec5131e` |
| 11 | `LC-DEMO-11-TIED-MEDAL.patch` | `1bf8055183b0f92b74641455380db4f9e78c9f29` | `4af3d58d451191dfca66b9823cbd7910c820aeba` | `6698e113e9e6ca5721cfa540310dedd0c716a72a0ea7050b2b101984069cb24f` |

## Putting them on

- Any one of them applies alone on the base.
- All eleven apply in order, and also on top of `LC-LANDING-1` and `LC-LANDING-2` on main `dc8f618d28a3` (tried here). **The product code never clashes.** The switch ledger's files do, from patch 4 on, because two patches add lines side by side: keep both sides' lines.
- On the landing files, run one ledger refresh at the end (`node scripts/switch-ledger.mjs --write-pending --prune`).

## Checks

- **First full suite, on the first ten together:** 22,309 tests, 22,305 pass, 2 fail, 2 skipped. Both failures were tests that read the exact opening of the student page, which patch 5 had changed. Patch 5 now leaves that text as it was, and both tests pass unchanged.
- **Final full suite, on all eleven stacked on the two landing files** (main `dc8f618d28a3`, tree `443021df0e3e`): 22,413 tests, 22,411 pass, 0 fail, 2 skipped.
- **Audit eleven:** ten TAKE. Patch 3 needed one more test: a first row on 0 is no leader, even when nobody shares its rank. It was added after the full suite; no other line changed. They ran no browser, so the browser measurements are this lane's own.
- **Lint:** no errors, on all of them together.
- **Switch ledger:** passes for each patch alone and for all of them together.
- **Red on main:** each test was run against main's code and failed, then passed with the fix. Patch 5's helper is a new file, so on main its test stops at the import. Patches 5, 6, 8 and 11 check the wording of the source, because the page needs a browser; 4, 5, 6, 11 and the title in 10 were measured in one.
- **Patch 1, counted:** of 1,960 made-up Solver Race questions, 1,350 paid for no work on main and 0 do now. The right final answer still counts in all 1,960.

## Known limits

- **Patch 2:** on a short class screen (768 pixels tall) a very long Algebra II question still scrolls inside its panel. The student's own screen shows all of it.
- **Patch 2, graphs:** the class screen stands a graph beside the words, so all of it shows at 768 pixels. Two or more graphs in one question were not seen in a browser.
- **Patch 11:** no real tie came up on the fixed screen; "T-1st" was put on the medal by hand to measure it.
- **Patch 9:** a game that mixes drawing and naming says "Draw it or name it, as your screen asks", because the class screen is not told which kind this round is.
