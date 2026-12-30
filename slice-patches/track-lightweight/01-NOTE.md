# 01: the first load is joined, not scattered

**Status: see `docs/handoffs/lanes/track-lightweight.md`.** **The owner chose the MIDDLE FORM (LW1, 29 December 2026): `01c` with `01b`, end tree `d311dd4e0283`.** Building only: no merge, release or switch by that answer.

**`01a` (the full join) is NOT CHOSEN: do not apply it.** It stays here, with its numbers, only as the record of what was compared.

The change is one pull request of two files, `01c` and `01b`. (His answer named tree `eec6d6c81701`. The end tree changed after it, for audit three's guard; what the build makes is the same byte for byte.)

| File | sha256 | End tree |
|---|---|---|
| NOT CHOSEN, DO NOT APPLY: `01a-join-first-load.patch` (new `scripts/lib/firstLoadChunks.mjs`, new `tests/platform/firstLoadChunks.test.mjs`, `scripts/first-load-baseline.json`) | `7c8295effb6c2ff130371cb997b18ba229ea71b949c64f94f619805bebbcb821` | `60f63313e29b` |
| `01b-vite-config-INTEGRATOR.patch` (`vite.config.js` only, for the integrator to place) | `5068f4ac7e555c0d4eb094891db1351c684d825669a99860da45a433c5fd7804` | on 01a: `f636ee6343ee` |
| **CHOSEN: `01c-MIDDLE-FORM-instead-of-01a.patch`** (the same three files as 01a) | `4dcbc1ef23adbb53c3581ac8521aab746b465424d072de859e8f9d9ef73444b2` | alone `9da6733881ba`, with 01b `d311dd4e0283` |

Base: commit `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`. Both also apply on `da38f483a`. 01a or 01c alone is red on one test (`vite.config.js asks for the join`), on purpose: do not land it alone.
No file under `src/` or `functions/` changes. No server function is touched. Nothing to switch off: no screen changes.

## What the owner chose between (LW1, answered: the middle form)

Bytes downloaded (gzip) to open **student Home**:

| | Today | Full join | Middle form |
|---|---|---|---|
| **First visit** (or a Chromebook that clears itself) | 663,040 | 604,793 | **629,887** |
| Returning, after `87c8d9fbd` to `37c44e455` (6 files changed) | 269,373 | 262,325 | **264,935** |
| Returning, after `37c44e455` to `f151716d8` (1 file) | 290,265 | 368,674 | **253,341** |
| Returning, after `f151716d8` to `c7d76ab21` (96 files, not released yet) | 374,551 | 386,573 | **314,979** |

The middle form is better than today in every row above. **It is not better after every release.** Replayed on all seven steps since 21 December that could be built:

| Returning student, student Home | Today | Full join | Middle form |
|---|---|---|---|
| `e281c2f33` to `2bd2bc82a` | 422,306 | 438,582 | 369,936 |
| `2bd2bc82a` to `7205e19b4` | 391,124 | 401,739 | 342,927 |
| `7205e19b4` to `e621c17f0` | 356,338 | 380,144 | 300,914 |
| `e621c17f0` to `87c8d9fbd` | 323,991 | 464,723 | **467,302 (143,311 more than today)** |
| the three above, together | 934,189 | 1,017,572 | 833,255 |
| **All seven** | 2,745,615 | 2,702,760 | **2,314,334** |

So the middle form is less than today in six of seven, and 16% less over all seven. The exception renewed the file that holds the packages. The cause, proved by audit three: the release used one more thing from the packages (`startLibrary` went from 41 exports to 42, the same modules), so every short name in that file moved, it got a new name, and so did each file that names it.
The first release that carries either form is, for every student, close to a full download, once.

**How often is a release?** The decisions page records eight releases of the website between 18 and 29 December (`33782fbd1`, `e281c2f33`, `2bd2bc82a`, `7205e19b4`, `e621c17f0`, `87c8d9fbd`, `37c44e455`, `f151716d8`), five of them from 27 to 29 December. I found none recorded for 29 November to 17 December. Most of these fall in the school break, so **the repository does not show how often a release happens in term time.** "Per release" is the honest unit.

## The three numbers (gzip bytes)

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Before (`measure.mjs`) | 138,273 | 663,040 | 789,205 |
| Full join | 132,181 (-6,092) | 604,793 (-58,247) | 733,825 (-55,380) |
| **Middle form** | **133,888 (-4,385)** | **629,887 (-33,153)** | **759,119 (-30,086)** |
| Files: before, full, middle | 19, 8, 8 | 191, 20, 103 | 235, 66, 149 |
| Mark before | 134,803 | 698,455 | 812,815 |
| Mark after, full join (CI's own check) | 132,198 | 604,760 | 733,776 |
| Mark after, middle form (CI's own check) | 133,900 | 629,877 | 759,098 |

All three marks move, all down, in either form. The allowance (8,192) is as it was. `--write-baseline` was not used.

## What it does

Home came as 191 files that are always fetched together, each compressed on its own. The build now joins the modules that one arrival always loads in full: sign-in, Home, the teacher's kit and workspace, the teacher's Home. The same modules load; only the files they come in differ.

Two rules keep it from costing anyone else:

- **A module that can be reached without the teacher's code is not put in the teacher's file.** The first attempt did not have this rule, and made 75 later screens heavier for a student, by up to 91 KB each. Now, of 196 pieces of code loaded on demand, none is more than 24 bytes heavier once its own Home is loaded. After student Home alone, five teacher pieces measure larger; only a teacher asks for them, and with the teacher's files loaded none is.
- **No stylesheet is joined, nor a module that brings one.** The first attempt moved `uiKit.css` and `rewards.css` behind rules they came before.

Four modules are named in the code as left out: Home's imports reach them, but Home uses nothing of them, and joined they would have been added to the first load. **Not any module may be named.** I had written that naming one is always safe; audit three showed it is not. A module that a joined file imports, and that itself imports from one, makes two files import each other: with `src/firebase.js` named, the build, the tests and the budget all passed and the app then failed to load. The four named are safe today. The build now stops, and names the files, if it ever makes two that import each other; a test builds that case.

## Why each group is several files

With one file for each arrival, any release cost a returning student Home 578 KB again, against 267 KB today, because the build's stamp gave the file a new name. So each group is up to four files: packages; shared rules; code that holds neither the stamp nor an `import()`; and the rest. **The middle form also leaves apart the shared rules that a later screen loads too.** That is its only difference from the full join.

## Proof

1. **Signed-in first screens** (shared rig `308fa23a5`, "proved" first; built files, not a dev server). At 1366 and 390 wide, base and patched build opened at the same moment: student Home usual and new, teacher Home usual and new, a lesson, the secure Test's start rules, and inside the Test. Fourteen pairs for each form: no page error, the same words (running clocks set aside), 0 pixels different. The new student view and the Test's sandbox were switched on for these two scratch builds only.
   Real sign-in on the emulators, patched build (both forms, both widths): first time with a class code, reload, Log Out, wrong PIN, ID and PIN, teacher by password: all pass. Google sign-in cannot be tried in the rig. **"Every kind of storage refused" is red on the base too**, at the same screen.
   The middle form's sign-in and the timing ran on the mended rig (`8590bdb9345e`), unchanged, on a clean checkout of the patch. For the runs before it, changed in the scratch copy of the rig: its seed read the administrator's address from an export this base no longer has. A made-up administrator was used instead, in the scratch trees only.
2. **Module order** (the same result in both forms). Read from the finished bundles: the same 598 modules run on the first load. None runs before a module it imports (on the base one does, harmlessly). There is no import cycle between files. Eight of the app's own modules do something as they run, not only declare. Two of them moved (`masteryRule.mjs`, `lazyScreens.js`), and each touches only its own exports.
3. **Stylesheets.** All 35 have the same content; the eight on the first loads link in the same order.
4. **Returning student:** the tables above.
5. **Cache lists.** The app has no service worker and no cache list. `mathmaster-build.json` names no code file. Hosting's cache rules go by folder and are unchanged.
6. **Slow connection: Home is not later than today, on any line, in either form.** The real app, built, on the rig's emulators; a student and a teacher already signed in, their browser cache empty; HTTP/2 and gzip, as Hosting serves; Chromium's own throttle, processor slowed four times; 1366 wide. Six loads of each, the three builds taking turns, nothing else running. Time until student Home shows its places and greeting, or teacher Home its live class; median, in seconds:

   | Line | Student: today | full join | middle form | Teacher: today | full join | middle form |
   |---|---|---|---|---|---|---|
   | No limit | 2.5 | 2.1 | **2.3** | 3.9 | 3.3 | **3.5** |
   | 10 Mbit/s, 40 ms | 3.0 | 2.7 | **2.8** | 4.2 | 4.0 | **4.0** |
   | 1.6 Mbit/s, 150 ms | 7.1 | 5.9 | **6.6** | 10.2 | 8.7 | **9.3** |

   At 10 Mbit/s single loads overlap between the builds, so read that row as "not later", no more. On the slowest line no load of today's build was as fast as the slowest of the middle form's for the student. The rig has no slow-machine setting; these figures compare builds on one machine and are not a Chromebook's own times. A first visit was timed. A returning student was measured in bytes only.
7. **The integrator's unlanded 81, 82 and 91:** they do not meet it. Their changes to `vite.config.js`, `scripts/check-first-load-budget.mjs` and `scripts/lib/` were applied on top of this patch in a scratch tree, in order, without a conflict; the rest of those patches touches no file of this one. The join is worked out from each build's own imports, so what 81 and 91 take out of Home leaves the joined file too. Their numbers must be measured again on this patch. 91 already loads the open assignment's screen on demand in the new view, which is most of what I had listed as my cut 2.

**CI's browser jobs.** The rig lists 20 jobs because `vite.config.js` changed. All of them run on dev servers, or build with a configuration of their own (`harnessProduction.config.mjs`), and none opens a file this patch changes. Shown by resolving the dev configuration before and after: the same plugins in the same order, and no difference but the build-only option. So they cannot prove the joined files; the walks above and audit three's do that. Three were run all the same, on the chosen form (`d311dd4e0283`; mended rig `8590bdb9345e`, CI's fonts): `student-runtime-4`, `pass3-student-screens-2` and `pass3-secure-screens`, 35 commands, all pass. `real-rules-browser` is red on the bare base for a reason of its own, so it was run on the chosen form with the tests-only cure `REAL-RULES-STUDENT-ID-BOX.patch` on top (`0576ce9994b3`; the cure is not part of this line): 8 commands, all pass. The other jobs were not run.

**Tests.** The patches were recut after audit three's first word (the guard above, its two tests, and comments). **Both forms build byte for byte as before the recut**, so every browser, timing and byte result here still holds. The whole platform suite was run again on the chosen form's new tree (`d311dd4e0283`): 25,337 tests, 25,335 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; lint, the Firebase build and the first-load budget exit 0. It was not run again on the full join's (`f636ee6343ee`), which was not chosen. On the trees before the recut: full join (`a77511c397ec`) 25,334 tests, 25,332 pass, 0 fail, 2 skipped; middle form (`eec6d6c81701`) 25,335, 25,333, 0, 2; `tests/tools` 2,165 of 2,165 on each.
CI's plain checks, 21 commands, all exit 0 (release, seed and audit checks, both builds, first-load budget after each build, lint). `node scripts/switch-ledger.mjs --base c7d76ab21`: exit 0.
New test: 12 cases (middle form 13). Each rule was broken in turn, 25 ways (middle form 29): every one goes red.
The plain checks above ran on the full join. The middle form differs only in the plan, its test and the marks; its build, first-load check and ledger were run again: exit 0.
`npm run certify:performance` is red on the base too, with the same message; CI does not run it.

## Not measured

**The time a returning student waits after a release.** Only the bytes were measured (the tables at the top). The times in proof 6 are first visits.

## Not built, and why

- **Cut 2, the open assignment's screen loaded on demand: dropped by the lanes lead, 29 December 2026.** The integrator's unlanded patch 91 already does it for the new student view and belongs to its landing set; a second patch would serve today's view only, which is being replaced. The estimate was up to 17 KB on both Homes; it was never built or measured.
- **Cut 3, the Weekly Path plan and the teacher dialogs out of the teacher's first load: blocked.** It needs `src/app/teacher/useTeacherLearningPaths.js`, which the integrator holds until EV-2 is READY. The estimate was up to 11 KB on teacher Home.

## Audit three: TAKE, 29 December 2026

On both forms, the chosen one at tree `d311dd4e0283`: the trees and all the numbers are its own too, the guard stops the bad build, and 62 screens walked on built files have every word and the look of every part the same as today's.

Its suggestion, not a condition; now patch 02 (`02-NOTE.md`): `tests/browser/harnessProduction.config.mjs` and `tests/browser/teacherWorkflow/vite.production.config.mjs` say they build as `vite.config.js` does, and now do not. Two lines in each would let CI's browser jobs open joined files.
