# Live Challenge patches (LC-19)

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
| after the banner | `LC-PACE-RACE-CLOCK-NAME.patch` | none: a fix a screen reader hears | the banner patch | `9cfd51d0e1fb` | `f0426c2524c9` | `5423084d34e6…` | full suite clean; with audit eleven |

Full hashes are in the notes.

**Patches 6 and 7 go on together, in that order.** Patch 7 records two of patch 6's lines again, so the switch ledger is red when 7 is compared with 6 alone. It passes against patch 6's own base and against main (audit eleven).

## On a newer main

Patches 1 to 7 apply on `3c11bfcef`, the base they were tested on. On main `5f52032a5` (2026-12-23) steps 1, 2 and 3 each stop on one line of `vite.config.js`, where main added an import beside theirs. **Simplest: apply all seven on `3c11bfcef`, then merge main.** That gives one clash, in that file. Keep both lines. Tried here with the first five: the switch ledger passes and this lane's 55 tests pass. The full suite was not run on that merge.
