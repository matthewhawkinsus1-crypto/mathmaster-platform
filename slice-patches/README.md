# Live Challenge patches (LC-19)

Patches 1 to 5 are one step each, behind a switch, off as shipped. `LC-SHARED-DEVICE.patch` is a fix with no switch, on its own base. Nothing here is merged or deployed. Read the delivery note beside each patch.

| Order | Patch | Switch | Base | Head commit | Tree | sha256 | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `LC-19-STEP-1-CAREFUL-CLOCK.patch` | `LIVE_CHALLENGE_CAREFUL_CLOCK` | main `3c11bfcef` | `97cc47e79f3e` | `f1a40d190159` | `ac7c837594e6…` | audit eleven: TAKE |
| 2 | `LC-19-STEP-2-FAIR-GUESSING.patch` | `LIVE_CHALLENGE_FAIR_GUESSING` | step 1 | `494e30aeadad` | `7294df6ea23b` | `81bd858a15a2…` | audit eleven: TAKE WITH CHANGES; see 5 |
| 3 | `LC-19-STEP-3-PACE.patch` | `LIVE_CHALLENGE_PACE` (needs step 1's on) | step 2 | `9ecdd68e7cb9` | `23a385d473e9` | `e9d4e33dfaa4…` | ready for audit |
| 4 | `LC-23-GAME-LENGTH.patch` | `LIVE_CHALLENGE_PACE` | step 3 | `17a1359e4d60` | `0ce3159028a3` | `a1e514141891…` | ready for audit |
| 5 | `LC-19-STEP-2-FOLLOW-UP.patch` | `LIVE_CHALLENGE_FAIR_GUESSING` | LC-23 | `898eda746da9` | `a2fb415cde72` | `b914c3bf6f3d…` | audit eleven's two changes; back to audit |
| alone | `LC-SHARED-DEVICE.patch` | none: a fix | main `06dfdc163` | `28c3b787a8aa` | `ae2f4d02481d` | `324706421b5d…` | with audit eleven; full suite still running |

Full hashes are in the notes.

## On a newer main

All five apply on `3c11bfcef`, the base they were tested on. On main `5f52032a5` (2026-12-23) steps 1, 2 and 3 each stop on one line of `vite.config.js`, where main added an import beside theirs. **Simplest: apply all five on `3c11bfcef`, then merge main.** That gives one clash, in that file. Keep both lines. Tried here: the switch ledger passes and this lane's 55 tests pass. The full suite was not run on that merge.
