# Held Quiz and Test results and the skill record

The owner's Q482, accepted 24 December 2026. One patch, one commit, behind `HELD_RESULTS_WAIT`, **off as shipped**.

| | |
| --- | --- |
| Patch | `HELD-RESULTS-WAIT.patch` |
| sha256 | `68f87d925d68049161d4526fc66d22bb63db085339de31440ca0d0063de4a518` |
| Applies to tree | `62ee00308b54f8d055a51159b085b55af858cb23` (the firm base) |
| Tree after | `8c980bc739f740e98543ee26ebff337064e1b190` |

What it does, what is there while it is off, and the order to turn it on: `docs/plans/switch-ledger/notes/held-results.md`, inside the patch. It adds one collection, one server trigger, one rule and one index. No stored record is changed. No word on any page changes.

## Checked

This is the second cut, made after audit nine read the first.

- 22 emulator tests on the real server functions, 9 unit tests. All pass. 7 planted faults on the new part, 12 on the first cut: all caught.
- The whole integration folder (`test:challenge-finish`): 776 pass, 0 fail.
- 6,518 related tests pass. Two of them read the server's source, and now follow the answer through one more step.
- Switch ledger and lint: exit 0.
- The website built with the switch off: sign-in and the classic teacher Home load nothing more. A student's app loads 5 bytes more, My Math Path under 0.3 KB more.
- One test is renamed, from "the seven triggers" to "the eight triggers". None is dropped.

From the first cut, on parts this cut does not change: 3 rules tests, the whole rules suite (484 pass), and the emulator suites for district records, backfill, student deletion and purge, combined accounts, export, callable isolation and boundaries, jobs, Warm-Up reopening and the two-district rehearsal.

## Not done

- (The audit is done. Audit nine: TAKE, switched off.)
- No full suite on this cut. The first cut's, on `c8c7f3daa0b0`: 23,254 pass, 0 fail, 2 skipped.
- No browser look with the switch on. **Owed before the switch goes on, not before the merge:** a student's Path with a held Quiz, before and after the release.

## Clashes to join by keeping both lines

`vite.config.js`, `functions/shared/learningDesignSwitches.mjs` and the every-switch page, with the Mastered patches and with any patch that adds a switch.

On the firm base with the files that land before it, audit nine found that the held rules patch, the lab rules patch, MASTERED-1 and MASTERED-3 do not then apply unchanged. Whoever lands second recuts. On this cut the clash is with held rules plus lab rules, in three files: the rules-permissions plan, `districtAdminRules.test.mjs` and `districtIsolationMatrix.test.mjs`.
