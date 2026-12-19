STATE: finished

# Lane: the people writer on `main`, the scheduled jobs' guard (R6), and the DEACT follow-up

Branch `claude/lane-people-writer`. Lead: the district-platform lead session. This lane delivers patches only, in `slice-patches/` (the README there has each patch's full description and gate). No pull request, no merge, no deploy, nothing run against production (`mathmaster-aleks`). The writer and its undo ran only against emulators and made-up `demo-` projects.

To apply a patch: check out its base, run `git am --committer-date-is-author-date slice-patches/<NAME>.patch`, and confirm that `git rev-parse HEAD` and `git rev-parse HEAD^{tree}` match the commit and tree below.

## Status (2026-12-19, final)

Every patch is delivered, gated in a separate worktree and confirmed by its audits. Nothing is owed by this lane.

| Patch | Base | Commit | Tree | sha256 of the patch | Audit verdicts | Where it is now |
|---|---|---|---|---|---|---|
| R6-GUARD | `a53a3ab0d` (`main`) | `ed70daa36` | `8fe11df0ddd0f5f5ae8d2175a831c33e5c7c5515` | `4a00cb066f658a383e89c99f82d0eb239135677da0d39f072b041abadb12e8e4` | audit two: TAKE, nothing owed | on `main` (pull request #833, re-cut by the lead) |
| R6-GUARD-TEST | `0e9c946f5` (#833's head) | `08ffa7765` | `a5da4a49a3a4bfa717afba81b5627137f5b49f92` | `51e0c2fec5f7dbc273c099b503f57e64006c55b31c0ec71527fc25ae8dc9373f` | audit two: CONFIRMED, nothing owed | added to #833 by the lead |
| PEOPLE-WRITER | `ed70daa36` | `a13236192` | `ba3e1ffcbc93bdaa9cc11d7d314c3c26649c0813` | `b7e283bbe97f1ab1d4d886835b94bd52ede05a20d0b99c4347ba4461bf5c4eb6` | audit two: CONFIRMED; audit three: operator page CONFIRMED | on `main` (pull request #838) |
| PURGE-DRY-RUN | `a13236192` | `bdf409fe5` | `7e81d44c3c3f2037bfbbac0297dfa1303ae6fb2c` | `5846241e8a74bab4e2f2b0d737dc2531ba61841e1118ab94da9c806a4a7d506a` | audit two: TAKE; audit three: CONFIRMED | on `main` (#838) |
| PURGE-DRY-RUN-FOLLOW | `bdf409fe5` | `c9cd78220` | `02c79fdf2720ca9790c9ad8275c3932a5d215d1e` | `02a080e6a8c42330405840b9c71faab09097fbdf448afba3225f39a9a3fed808` | audit two: TAKE; audit three: CONFIRMED | on `main` (#838) |
| RUNBOOK-NIT | `c9cd78220` | `612c66829` | `e95da198c7c30f66ab45017863f641ea2303ac44` | `e3c3d8d7987b431733fdbeb42443bcab2e287b4fba817fa83f2f443b76121eda` | audit three: CONFIRMED | on `main` (#838) |
| DEACT-2 | `51c80e807` (`main`) | `c5c603741` | `6583a77661ba0e282851ccf4b4b1b8daf62eb9b2` | `a214a9d5e47de6a462259bb6ab60c987f6a063d766f915bdfb2c123d0b5c74d8` | audit two: CONFIRMED, nothing owed; audit three: notes page CONFIRMED | **not on `main` yet**: only in the patch file |

### DEACT-2 in plain words

Before this patch, a student whose roster row was deactivated could still get in with Google if their browser already held a student token. The app checked with the server only for teachers and for tokens with no role.

With the patch:
- The app checks a student's start too, in the background, so the student's screen never waits on it.
- If the server refuses, the student is signed out with the existing "account is deactivated" message.
- The server also turns off the Google account named in that token, and records that it did. Reactivating the student turns that account back on.
- The refusal applies only to the session it was asked for: the next student on a shared device is left alone (journey K6).
- No new server function, no rules change, no switch.
- First load grows by 58, 86 and 105 gzip bytes (sign-in, student Home, teacher Home), within baseline.
- The CI job "pass3-student-journeys" gains about 5 minutes, to about 23 of its 30.

## Owed next, and by whom

- **The lead or the integrator:** DEACT-2 is the only patch not yet on `main`. Applying it on `51c80e807` reproduces the commit and tree above. If `main` has moved, it needs a re-cut and one full gate on the new head, as before. Its full gate and mutations are in `slice-patches/README.md` under "DEACT-2".
- **Not this lane:** part (3) of the DEACT proposal, the security rules reading the roster row's status, is a separate paper proposal with its own read cost.
- **Housekeeping on `main`, not this lane:** `npm run ledger:switches` reports about 30 "ON THE BASE" entries in `docs/plans/switch-ledger/functions/accountsFunctions.js.json`. They are #835's records and should move to `docs/plans/switch-ledger/on-main/`. The ledger still exits 0 with them in place.
- **For the owner** (from the operator page `docs/plans/2026-12-19-people-writer-and-its-way-back.md`):
  - the demo record's retention is 30 days, and a profile file cannot set it;
  - the ended record stays;
  - bringing the demo district back after a purge is not rehearsed.
