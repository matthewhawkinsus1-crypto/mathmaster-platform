# The coordinator's role (track 2 of twenty), off

Design: `docs/plans/2026-12-29-coordinator-role.md` on `claude/lane-company-sign-in-design`. Cut on `ad2e1ba37` (the tip of `claude/lane-after-release-set`, tree `e0e6a530627c`). Apply in order with `git apply --index`. Hashes: `SHA256SUMS`.

| Patch | Tree after | What it is |
|---|---|---|
| `01-THE-ROLE-AS-RULES` | `1127645667e7` | `functions/shared/coordinatorRole.mjs`: the role and its guards as pure rules. The switch `COORDINATOR_SWITCHES.giveRole` is off. No code loads it. |
| `02-A-SIGN-IN-HELD-TO-A-SHORT-LIST` | `a1bb25f9e97b` | `functions/lib/narrowSignIn.js`: a sign-in that may ask only a short list of functions. No code loads it. The company's visit (track 3) is to be its second kind. |
| `03-THE-HOOK` | `3c73d1b543bc` | `functions/lib/districtRequest.js`, `withCallerDistrict` only: asks 02 before a function starts. **WAITS for the integrator's go-ahead by file: do not apply before it.** |

No new server function, trigger, database write or rule. No file under `src/` is changed. What ran, and what did not: `docs/handoffs/lanes/coordinator-reports-design.md`.
