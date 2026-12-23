# Gate Rider: four patches, for audit

The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Nothing here is applied to this branch's tree. Every check below passes on this cut.

Base commit: main `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so one more re-cut is expected.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `5f52032a5c5c` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `e514ab0b7aaabf6bd0ef8c5b1ea20d4b7211bc9c` | `35e56f60a93c4b0f7cfce192dbdc8182d5bbaf169affae517cbfb53756f3f59e` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `8a59b6de27a32dda2a28d6eaf3c3d42695a0e41b` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, View Student Work, the browser check | `b6cb983409f7b943e9ff0866a7b18bb80f59af39` | `6ee0d428c816352326a83cdc9b8842743b12d4005ef59b2767bb86f9141e454b` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs`. Last, and separate | `e41b84a94dcef12fe25af303b1db375f520972b8` | `6932c8e7295a29d53bd3ac351ff665d112bb4fd80902497f0950910f0773feb4` |

**Run on this cut:**

- Each patch applied in order gives the tree above. The switch ledger exits 0 for each patch on the one before it. Lint, the writing check and the theme-colour audit pass.
- The off build is byte for byte main's (783 files). First load, by content, names held still: 0 bytes off; on, +193 student, +202 teacher, +11 sign-in.
- Functions: 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it.
- The emulator tests, 6 of 6, and the browser check, 828 checks at 1366 by 768, were both run in a network namespace with only the loopback address. The browser also refuses and logs every request off this machine: the page tried none.
- Full platform suite, once, alone, with history fetched: 22,153 tests, 22,151 pass, 0 fail, 2 skipped (both need the emulator, and are main's own). `tests/tools`: 2,052 tests, 2,052 pass, 0 fail.

Patch 4's step has not run on GitHub.
