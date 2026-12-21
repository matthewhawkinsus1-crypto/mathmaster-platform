# Lane: lesson-import recut (merge of main into #862)

Branch `claude/lane-lesson-import-recut`. The merge commit is the first of the two commits on top of `8cc0d52d2ec3`;
this note is the second and changes nothing else.

- Merge commit: `23a3ae54906f17b297a31f7f07f674eb77c75d18`
- Parents: `8cc0d52d2ec3a983b46f93b04d1410c735fedc99` (#862 head), `f3156b0b3927023562dc2a7988ade0728235befc` (main)
- Tree: `498093794b3a80ecbb58ea15b8d3c77c6f3a1596`
- Built by `git commit-tree` from a checked tree, so there was no amend; the checking branch was a throwaway.

## The seven conflicts

| File | Resolution |
| --- | --- |
| `functions/shared/districtFeatureGate.mjs` | Both entries kept: `aiLessonImport` then main's `studentGoals`. |
| `tests/platform/ciFirestoreSplit.test.mjs` | Main's `ADDED_SINCE` / `PINNED` kept; `test:lesson-import:emulator` (10) and `test:storage-rules:emulator` (10) added to `ADDED_SINCE`. Main's test title and assertions kept; nothing dropped. |
| `docs/plans/switch-ledger/functions/shared/districtFeatureGate.mjs.json` | All rows of both sides kept, key order, existing format. **Two rows moved:** `346abb1b376d3025` (aiLessonImport) and `a693be9129307480` (studentGoals) now touch adjacent lines, so `ledger:switches` reported them gone and one new hunk, `db18b2216fa6abb5` at `+81,6`. They are one row now: box `c`, both explanations joined. The other four rows are untouched. |
| `docs/plans/switch-ledger/functions/shared/districtProfile.mjs.json` | All seven rows (four of #862, three of main) kept in key order; no hunk moved. |
| `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` | Both table rows kept (`aiLessonImport`, `studentGoals`). |
| `docs/commercial/data-map.md` | Main's text, then regenerated with `node scripts/generate-district-data-map.mjs` (170 collections, 156 district, 109 hold student data). |
| `docs/plans/2026-12-10-rules-permissions-sorted.md` | Main's text, generated block replaced by `node scripts/list-rules-permissions.mjs` (264 permissions). Its "at commit" line says `8cc0d52`, the checkout the script ran in; `rulesPermissions.test.mjs` passes with it. |

No file that did not conflict was touched.

## The gate (on the merge tree)

- `npm ci` (root and `functions/`): ok.
- `ledger:switches`: exit 0 ("every hunk has a box ... none gone"); 11 entries are the merge base's, as on #862.
- `lint`: exit 0, 0 errors, 699 warnings (not compared with main's count).
- `test:rules`: exit 0; 258/258 in the first script, 414 tests, 414 pass, 0 fail.
- `test:platform`: 21737 tests, 21733 pass, 3 skipped, **1 fail** — `testsAffected.test.mjs` "over past pull requests ..." with `a real sample was checked (99)`. It needs at least 100 merges of history and this clone is shallow. The same test fails the same way on a clean `origin/main` worktree here, and after `git fetch --deepen=1500 origin main` it passes (5 of 5). Not caused by the merge; no test changed.
- `npm run build` and `npm run build:firebase`: both exit 0. With the switch off the output is **not byte-identical** to origin/main's: after taking out file-name hashes and the build stamp (sha, time, branch), 739 files match and only `assets/districtProfile-*.js` (and `.vite/manifest.json`, which lists it) differs. The cause is #862's own edit to `functions/shared/districtProfile.mjs`, which the browser imports: the profile now also accepts and defaults the server-only switches. Every other chunk is identical.
- `node scripts/functions-manifest.mjs --compare origin/main`: exit 1, "272 function(s) at origin/main, 276 in this checkout", added `discardLessonImport`, `draftAssignmentFromLesson`, `purgeExpiredLessonImports`, `startLessonImport`; "The definitions differ." Those four are #862's new functions.
- `test:lesson-import:emulator`: 6/6. `test:storage-rules:emulator`: 8/8.
- Also run, as the merge touched or #862 changed their files: `test:callable-isolation:emulator` 5/5; `test:student-deletion:emulator` 46/46.

## Unsure
- The build difference above is real source, not noise; I take it to be intended, but it means "off is identical" holds for everything except that one chunk.
- The ledger row join is my judgement; the tool only checks that a row exists with a box.
