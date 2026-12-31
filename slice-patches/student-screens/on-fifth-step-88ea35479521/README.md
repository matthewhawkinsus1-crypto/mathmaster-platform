# 21 to 28 and row 50, on the launch list's fifth step (30 December 2026)

**Use this folder. It takes the place of `../on-launch-line-recut/`.**

- **Base: track 3's end, tree `88ea35479521a0e6f0ad2609bb72b120786979a4`** (`claude/lane-polish-fixes-assignments-library` at `0ace1eeb76`, `slice-patches/track-3-fifth-step/`, without its owner-gated workflow files). Rebuilt here from the files, every tree exact. `20c` is in it already, as `T-ROW-76`; so are SP1 to SP3, as 0100 to 0102.
- **End: `93ba2fa1faeb7da79677b1023c7c5f3d78c6d322`.** Plain `git am`, in name order. Land all ten together. **The base has moved by one test line since: use the trees of the next section.**
- **The owner's yes:** Q710 (30 December, about 06:40 UTC); for each patch see the table in `../on-launch-line-recut/README.md`. Each merge and release is its own yes. No switch: students see each once it is released.
- The finisher's four `workflow-OWNER-GATED` files still apply after these: `6b06d0a47580a7fd4a1e90bad351bb7b8d047446`.

## THE BASE MOVED BY ONE TEST LINE (20:55 UTC): the trees to use

The launch list's `53k` adds one line to `tests/platform/gradesIndexExemptions.test.mjs`. The fourth step's end is `d2941fbe7e47`, track 3's end on it is `48cb80b8d047bef11d339da80d3640375e9b9f7a`. **These ten files go on it unchanged. END: `f8e9426c878802090237b5e2963dc7db8f3e38d5`.** Ledger from main `23f5bdcca`: 0.

Trees after 21, 22, 23, 24, 24b, 25, 26, 27, 28, 29: `f21055f406f3`, `2da003eee825`, `e43488c1a916`, `212cafc93e2a`, `462b3af669e0`, `e1e1514e11a9`, `799f6388cafb`, `67a8974567f5`, `b01620634540`, `f8e9426c8788`.

**The built site is the same byte for byte** on `93ba2fa1faeb` and on `f8e9426c8788` (748 files, `diff -r`, the build's stamp fixed), and nothing in `functions/` differs. So what runs in a browser on the first stands for the second.

## TRACK 3'S END MOVED AGAIN BY ONE TEST FILE (31 December, 01:41 UTC): THE TREES TO USE NOW

Track 3's end is `aba2c5f81edcc58ab8735f674b4ef0b52805ee3e` (`T-TEAMS-ONE-CARD-CHECK`, one browser test). **These ten go on it unchanged, plain `git am`. END: `c255582ebd75b23c408d7a765e70307709bc8354`.** Ledger from `23f5bdcca` and from today's main: 0.

| After | Tree |
| --- | --- |
| 21 | `32343b888f7a0b8e1a0d4731dbe6bda7e5f02ff1` |
| 22 | `1e1b9e55e314b304229994d1e21d711fd474a633` |
| 23 | `a3f913c33948793c53f5212d5d628aab0e982eee` |
| 24 | `27b681383d462e91aea98b7154c881e66183c614` |
| 24b | `27e60c1a4d0aef40e794381b6b24fe6b225efc15` |
| 25 | `fe707464194eeff40fca10d54daa7c5df0ff0c56` |
| 26 | `9d5783f21d6490edc51fa6fd6f9436637b97de68` |
| 27 | `031175503781297af521fe8e2b229360b25fe6b8` |
| 28 | `114ac5bc9675f67595a9f04c43e78156fdafc1f9` |
| 29, **END** | `c255582ebd75b23c408d7a765e70307709bc8354` |

With `T2-TEAMS-CLASS-JUST-UNLINKED-CHECK` too (base `fbd4a48088fa`), before these or after: `365b7f5c63e8d89071ce7335026ed47bca43263c`.

**WHETHER FILE 29 GOES IN DEPENDS ON THE LANDING (31 December, 08:40 UTC; the ledger in one step):**

| Landing | Take | Ledger |
| --- | --- | --- |
| the launch list, track 3 and these in ONE landing | all ten, END `c255582ebd75` | 0 from `23f5bdcca` |
| the launch list on main first, then track 3 and these in one | all ten, END `c255582ebd75` | **red from `d2941fbe7e47`: 8 hunks with no box, 11 records gone. All are track 3's own,** the same ones without these ten; track 3's lane has cut its records file, `08f79dc49efa` (tree `33cb8bf4282a`); with it, then all ten: `c9cfd21a4017cbf68e4dffa52cb4739a95657594`, 0 |
| these AFTER track 3 is on main | nine, 21 to 28, **leave 29 out**, END `114ac5bc9675f67595a9f04c43e78156fdafc1f9` | 0 from `aba2c5f81edc`; with 29 it is red (1 hunk with no box, 1 record gone) |

29 joins a record of track 3's with one of 26's, and changes nothing but that record. (For a short time on 31 December this table said 0 from `d2941fbe7e47`; that was wrong.) With the CI files (WORKFLOW-01 to 04 and
the split's two), the closed screen's mend and its records file too, on top of the nine: `780dfb5019fa55a9b6ca004131e00eeccaa3b64c`, 0 from
`aba2c5f81edc`; it differs from the tree that was run, `b01c69d72b7c`, in two ledger records only.

**Audit: TAKE on this end, both ways** (student-polish audit, 31 December; `docs/handoffs/lanes/ll-audit-student-polish.md` on `claude/lane-ll-audit-student-polish` at `bff34c47db`, top entry): all ten when track 3 is in the same landing; 21 to 28 without 29, END `114ac5bc9675`, when track 3 is already on main. Every tree exact; 3,231 of 3,231 tests here (its entry at `aaa4372a04`). **If main holds more records on the day, count the ledger again first.**

This end differs from `f8e9426c8788` in one file, `tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`, so what ran there stands for the app here. On this end itself: the unit test files these ten touch and `gradesIndexExemptions.test.mjs`, 90 of 90. Not run on it: any browser job. The whole suite ran on it with seven more files on top (WORKFLOW-01 to 04, the CI split's two and the closed screen's mend, tree `b01c69d72b7c`): 28,695 run, 0 fail, 2 skipped.

## The files, with the trees on `88ea35479521`

| Patch | sha256 | Tree after | What moved in this cut |
| --- | --- | --- | --- |
| `21-WORDS-START-AT-THE-LEFT.patch` | `863253d0be7d4deada47f04972226bfa2673b3fea7b3bf8da298054402725f32` | `9241ff1860efd2666d64ca2155fa784743446d71` | none: same file as before |
| `22-ROW-210-ROUND-NOT-DRAWN.patch` | `59badf4c630d3b2f0540553cba2ae897b33da7ffb7eca6f54fab179e6f53e18a` | `b608b6afea6debd876636fa3debb6d88f9f45c0a` | none: same file as before |
| `23-ROW-286-NO-GRAPH-PRAISED.patch` | `417cd606735000fb3bae350b04df4563d40236a5fef4b3555e346104a3847a7f` | `89ebb2926eff5ae41332e74e97577fba5d88437a` | none: same file as before |
| `24-ROW-261-PHONE-DIGIT-PAD.patch` | `c787fdda605d0e95b2dc80d63179320a2558bcd37519c028695ca6abbce38bb3` | `175868943ddeb0e8cd8cc09e266b0b66f9496d7b` | none: same file as before |
| `24b-ROW-50-HELD-ENTER-ONE-SUBMIT.patch` | `01b48d46d68c628730893bf93de200b740b0893d527f9adfb2378a9ad9fcdfcf` | `078c8a5627137df2c2f5ab0674e338c601141941` | ledger records joined |
| `25-ROW-514-UNCHANGED-ANSWER-ASKS.patch` | `261744a97f7e21db9ff727d4f17c268132915f69b30085998fd548925d78c42f` | `4270993863e5b67d74809eedaeb6d6f8d185bf87` | ledger records joined |
| `26-ROW-531-ONE-WAY-BACK.patch` | `0fa4e8884cd9565ae355fa03302901d5158507beb552e47fb04fad9af5a430bb` | `c161d3c0cc39ba16c80948d5dc5045af6f4bd4cc` | ledger records joined |
| `27-ROW-209-SLOW-LINE-TIME-UP.patch` | `49a3d30b4cb7c5c8b1a3ed52e7fab31242a03f2b21359fc9485be65953bd5529` | `48f279f929d4d8a9a17a5ca8aae60d0288343da6` | ledger records joined |
| `28-ROW-528-OVERVIEW-BY-KEYBOARD.patch` | `70e6d13493a3fb22c56a16aa4bde474be6949025da03ff3d9c7bcd09eb3db934` | `8ca98c35b60a1199786291d6b3a6256d15738fd8` | ledger records joined |
| `29-LEDGER-JOIN-ROW-30-AND-26-IN-ONE-LANDING.patch` | `51bc6dbf5f5b29173ea550c854e68abf0348c248c9e5744f5f8204f3998bb8ed` | `93ba2fa1faeb7da79677b1023c7c5f3d78c6d322` | none: same file as before |

- **No code, test or note line is different** from the cut the student-polish audit took (10:49 UTC): from base to end, every added and removed line outside the ledger is the same, compared by program. New for an audit: the joined records only.
- **Ledger** from main `23f5bdcca`, in one step: 0. After 26, 27 and 28 it is 1 until 29 is on. From track 3's end alone it is 1 (file 29 joins a record of track 3's with one of 26's, so it is right only counted from main).

## Ran

- **Whole unit suite (19:37 to 20:40 UTC): 28,685 run, 15 failed, 2 skipped.** All 15 are in `gradesIndexExemptions.test.mjs`, and the same count is red on `ae1bfe9d3e2f`, without track 3 and without these. The base's `53k` cures them: on `f8e9426c8788` that file is 27 of 27. The suite ran on `e94a2cbb93fe`, a rehearsal of `93ba2fa1faeb` which differs from it only in two files of ledger records (`CalculatorPanel.jsx.json`, `toolCapabilities.js.json`); the 17 test files that name the ledger ran again on `93ba2fa1faeb`: none red. (Six of their tests were red in a checkout without `@anthropic-ai/sdk`, and pass with it, 30 of 30.)
- **First load,** these ten on track 3's end: 0 / 0 / 0. Lint: exit 0.
- **Student-polish audit, 20:14 UTC: its TAKE stands on this cut,** all ten together; nothing in the new base meets these lines.
- **Browser jobs, sealed rig, no alarm.** On `88ea35479521`, for track 3: asked 6, ran 6, 49 steps, 0 failed. **On `93ba2fa1faeb`: asked 13, ran 13, 140 steps, every job green, one of them on its second run.** pass3-student-screens 11 steps, -2 22, student-runtime 15, -2 8, -4 9, honors-ccmr 2, submit-and-finish 1, pass3-student-journeys 8, app-urls 19, student-teaching 7, keyboard-and-names 25, student-grade-journeys 8, accessibility-ratchet 5. The one that failed first: `pass3-student-screens-2`, Grab the Graph, eight pages not loaded in 30 seconds, all opened at once; the whole job again: 22 steps, 0 failed. `liveChallengeGame.mjs` by hand: passes.
- **They stand for `f8e9426c8788`:** the built site is the same, 748 files byte for byte.
- **Emulator suites:** not on this end itself. The emulator suites on `b01c69d72b7c`, these ten on `aba2c5f81edc` with the CI split and the closed screen's mend (31 December, 03:14 to 04:39 UTC): 40 asked, 40 ran, 2,310 tests, 0 fail, with no network; and `real-rules-browser`, 8 of 8 steps, sealed rig, no alarm.
