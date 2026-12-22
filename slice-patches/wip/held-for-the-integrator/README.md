# Gate Rider: the whole build, held

**HELD: not for audit or taking until the integrator's go-ahead by file.** Pushed on the lanes lead's ruling of 22 December 2026, 23:28 UTC, so that nothing is lost with the container. Nothing here is applied to this branch's tree.

Base commit: main `870b3d78159bfaa05668ed6b359b1c62bd8dcd85`, tree `64b45191617c53c610fdcbb725f955742aa3b40b`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `870b3d78159b` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `9f350691ad5e1aabe87691a7148644e5c6031773` | `a26962a2c1db3a4d74c8b47fa1524c23801f7cee934369a287da37d69b7144a7` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `d8f662f0819a71ce3c3d7f6c1f666610391609c7` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, View Student Work, the browser check | `54390780afecee91c073acbe9b2ce41d189fb9b9` | `3a1fd8ee3ba3834f6602efe75cb5f1f49b687b1cb78e90d98c726b8d8ca4eedc` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs`. Last, and separate | `bc47d561b836644ea1c8bd2795f55f5a805a55db` | `6932c8e7295a29d53bd3ac351ff665d112bb4fd80902497f0950910f0773feb4` |

**Run on this cut:** each patch applied in order gives the tree above; the switch ledger exits 0 for each patch on the one before it, and for the whole; this tool's tests pass at each step; the 488 tests that read the CI map or a workflow, with this tool's own, pass; lint and the writing check pass; `tests/tools` passes (2,052 tests, 0 fail); the off build is byte for byte main's (783 files); first load, by content: 0 bytes off, and on +193 student, +202 teacher, +11 sign-in.

**Not run on this cut:** the full platform suite, the emulator tests and the browser check. They passed on the same change cut on main `3c11bfcef` (the emulator tests before the last three fixes, which touch no server file). The full suite is run once more after the go-ahead fixes the cut. Patch 4's step has not run on GitHub.
