# 21 to 28 and row 50, on the launch list's fifth step (30 December 2026)

**Use this folder. It takes the place of `../on-launch-line-recut/`.**

- **Base: track 3's end, tree `88ea35479521a0e6f0ad2609bb72b120786979a4`** (`claude/lane-polish-fixes-assignments-library` at `0ace1eeb76`, `slice-patches/track-3-fifth-step/`, without its owner-gated workflow files). Rebuilt here from the files, every tree exact. `20c` is in it already, as `T-ROW-76`; so are SP1 to SP3, as 0100 to 0102.
- **End: `93ba2fa1faeb7da79677b1023c7c5f3d78c6d322`.** Plain `git am`, in name order. Land all ten together.
- **The owner's yes:** Q710 (30 December, about 06:40 UTC); for each patch see the table in `../on-launch-line-recut/README.md`. Each merge and release is its own yes. No switch: students see each once it is released.
- The finisher's four `workflow-OWNER-GATED` files still apply after these: `6b06d0a47580a7fd4a1e90bad351bb7b8d047446`.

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

Running: the whole unit suite, then the browser jobs. Results come here.
