# 20c, 21 to 28 and row 50, on track 3's re-cut line (30 December 2026)

**Superseded, 30 December, 19:50 UTC: use `../on-fifth-step-88ea35479521/`.** Kept for the record.

It takes the place of `../on-main-e621c17f/waits-for-the-owner/` and `../on-launch-line-tip-7e54fc73/`.

- **Base: step 2's end, tree `fcd18f39c50ed6d796de3c64889c9912b0051d64`** (`claude/lane-polish-fixes-assignments-library` at `db3265f19c`, `slice-patches/track-sleek-look-on-launch-line/`, on tip `b094128cc41d`, with `on-b094128cc/0088`). Rebuilt here from the files, every tree exact.
- **End tree: `076285297981b0dc3ae723d4e925c2061051aea2`.** Plain `git am`, in name order.
- Then the finisher's `SERVER-*`, `WORKFLOW-01` and `02` still apply: `10c7bb5e70b1be961875faacfd6c5d3a9c9375a9`.
- **SP1 to SP3 are not here:** the line has them, as 0100 to 0102.
- **The owner's yes:** Q710 (30 December, about 06:40 UTC), and what the table names. Words, behaviour and building; each merge and release is its own yes. No switch: students see each once it is released.

| Patch | sha256 | Tree after | Yes | What moved in this cut |
| --- | --- | --- | --- | --- |
| `20c-WHAT-THE-COLORS-MEAN.patch` | `f799722c7a25dc2ee7a18599cc9f32853ddd80baf84a1d6e0149f3eb2ff56d2c` | `138b24fe3874ec67e84cf4a5a57025d46c129252` | S6 | none: same file as before |
| `21-WORDS-START-AT-THE-LEFT.patch` | `863253d0be7d4deada47f04972226bfa2673b3fea7b3bf8da298054402725f32` | `16224581afe68b87735a7e34fce58b8a9d9cdb7d` | S8, Q710 | ledger records joined |
| `22-ROW-210-ROUND-NOT-DRAWN.patch` | `59badf4c630d3b2f0540553cba2ae897b33da7ffb7eca6f54fab179e6f53e18a` | `fcb9dbeee284dafdfcc9e84313c300826f235774` | S4, Q710 | none: same file as before |
| `23-ROW-286-NO-GRAPH-PRAISED.patch` | `417cd606735000fb3bae350b04df4563d40236a5fef4b3555e346104a3847a7f` | `6ba380e960a52fb150ffb357750dc61810b57176` | Q710 | none: same file as before |
| `24-ROW-261-PHONE-DIGIT-PAD.patch` | `c787fdda605d0e95b2dc80d63179320a2558bcd37519c028695ca6abbce38bb3` | `58c196761c336a928b09f72ed184aa997ce0c151` | Q710 | ledger records joined |
| `24b-ROW-50-HELD-ENTER-ONE-SUBMIT.patch` | `55578a8d2193f4e593aac4179558f0e5e8f8ab3dc5d64f26a5cc28a3b66e6b68` | `df96e39cae262748087f92676d77dcc333c374ad` | N54, Q710 | ledger records joined |
| `25-ROW-514-UNCHANGED-ANSWER-ASKS.patch` | `8a8e2cfa186c60379d3a2d169423d8d10fb0ee44fc2ca73a7269dfa0d4560dec` | `afd51ab4b07a9cf80775424b482c51feea102b1d` | Q710 | ledger records joined |
| `26-ROW-531-ONE-WAY-BACK.patch` | `5802eaabac6a048d3ddcb42c330c878c603745a3fb80646cfec02fb8b1bc04a4` | `0cba0dd237972e36adc395a964233e2a29f2edc1` | Q710 | ledger records joined |
| `27-ROW-209-SLOW-LINE-TIME-UP.patch` | `3198b5bc72c6aa61f9e58801576d1f0917c9054700c52568d14962d268809a5e` | `5d7042af047c9fe2f54d7ffa1059c640816f9fac` | Q710 | ledger records joined |
| `28-ROW-528-OVERVIEW-BY-KEYBOARD.patch` | `53a41420951f7a88039695ed36aa87ff18a1be1e761d2b0aaa6812b1229f70d0` | `9a7510496eb89c9f37135e1d75f7e0a52a6229cd` | Q710 | ledger records joined |
| `29-LEDGER-JOIN-ROW-30-AND-26-IN-ONE-LANDING.patch` | `51bc6dbf5f5b29173ea550c854e68abf0348c248c9e5744f5f8204f3998bb8ed` | `076285297981b0dc3ae723d4e925c2061051aea2` | records only | none: the old 26b |

- **No code, test or note line is different** from the cuts the audit took (compared by program). `24b` is the accessibility lane's `HELD-ENTER-ONE-SUBMIT`, `917bf5edc868`; its record needs no 25a here.
- **Ledger:** 0 in one step from `9c9f13f819e7`. File 29 is for that: 0088 and 26 change neighbouring lines, so in one landing they are one entry. Measured from step 2's end alone it is 0 before 29 and 1 after.

## Ran

- **Whole unit suite, on the end tree itself (11:54 to 12:37 UTC): 28,148 run, 0 failed, 2 skipped.** The earlier run, on `038a07ede80c` before step 2's end moved, had one failure: `firstLoadChunks.test.mjs`, a fault of the line's which the finisher has mended.
- **Tests with the code of step 2's end:** 14 fail in the 13 test files, at least one for each patch with a code change but 21, which has a browser check only (`innerScreenBackJourneys.mjs`, job `app-urls`).
- **First load** (sign-in / student Home / teacher Home): 0 / 0 / 0 bytes. Lint: exit 0.
- **Browser jobs on the end tree, ended by 11:53 UTC: 13 asked, 13 ran, 137 steps, 0 failed; no request left the machine.** The lead's six, 46 steps: pass3-student-screens 8, student-runtime 15, student-runtime-2 8, honors-ccmr 2, student-grade-journeys 8, browser-accessibility-ratchet 5. Seven more, 91 steps: pass3-student-screens-2 22, pass3-student-journeys 8, submit-and-finish 1, app-urls 19, student-teaching 7, student-runtime-4 9, browser-accessibility-keyboard-and-names 25. `liveChallengeGame.mjs`, by hand: passes.
- **Student-polish audit, 10:49 UTC: TAKE on every one** (20c, 21 to 28, 24b, 29). By its reading 24b's lines are also the same as in `8a03ecc4083e`, the cut the lead's board names for row 50, so using `917bf5edc868` loses nothing. It held Enter beside row 60's changes: no try is used and the question of 25 does not open by itself. On `10c7bb5e70b1`: 6,448 of 6,448 tests, ten browser checks green.
- **Not run:** the emulator suites.

## On track 3's line as it stands now (the finisher's `38315be272`, 12:59 UTC): NOTHING TO CUT AGAIN

Under it: the launch line `b838b7303c45` with its trial list 02 to 33b, contacts 1c, and rows 34 to 36. **All eleven files here apply as they are;** what they change outside the ledger is the same, line for line; ledger 0 from `9c9f13f819e7`.

| | Tree |
| --- | --- |
| step 2's end | `352d8af18ad0e5f6c34b41020d9d3a72beab3234` |
| after these eleven | `f4dbd137347801c9e84942ec25f53dd9d3f2a339` |
| with `SERVER-*`, `WORKFLOW-01`, `02` | `4c26ac285d8028790ff1d6c026a0f1316f701683` |

- **Whole unit suite on `4c26ac285d80` (13:00 to 13:45 UTC): 28,262 run, 6 failed, 2 skipped.** The six were this checkout's, not the code's: its server packages were an old install without `@anthropic-ai/sdk`, and the first failure says so. The two files they are in (`anthropicProvider.test.mjs`, `lessonDraftFunction.test.mjs`), run on the same tree with the package `functions/package.json` asks for (1.20.0): **30 of 30.** No other test failed.
- **First load,** these eleven on step 2's end: 0 / 0 / 0. Lint: exit 0.
- **Not run on this tree:** browser jobs (the 13 above are on `076285297981`) and the emulator suites.

## On the launch line's tip before that, `82562bd0f8bb`

Checked by applying the files after the finisher's; **no test has run there.**

| Trial list | Step 2's end | After these eleven | With `SERVER-*`, `WORKFLOW-01`, `02` | Result |
| --- | --- | --- | --- | --- |
| first step, 02 to 33b | `ec92813cd0d4` | `ad9f1173e0ca` | `d10820ae2178` | every file applies as it is; the change outside the ledger is the same, line for line; ledger 0 from `9c9f13f819e7` |
| second step, to 45 | not clean: the finisher's own ledger records are not joined there yet | | | 22 and 27 stop on one ledger record each (`LiveChallengeFieldQuestion.jsx`, `LiveChallengeStudent.jsx`), no code; the other nine apply. Cut when that step is on the line |

The list has grown past 45 since; 46 on was not tried.
