# 01: the first load is joined, not scattered

**Status: see `docs/handoffs/lanes/track-lightweight.md`.** Two files that land together as one change:

| File | sha256 | End tree |
|---|---|---|
| `01a-join-first-load.patch` (new `scripts/lib/firstLoadChunks.mjs`, new `tests/platform/firstLoadChunks.test.mjs`, `scripts/first-load-baseline.json`) | `2d2e11d833f89b46d0206fc43a01133b01ba65906aafba8232e002c22309dd8a` | `5abbd643621b` |
| `01b-vite-config-INTEGRATOR.patch` (`vite.config.js` only, for the integrator to place) | `5068f4ac7e555c0d4eb094891db1351c684d825669a99860da45a433c5fd7804` | `a77511c397ec` |

Base: commit `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`. Both also apply on `da38f483a`. 01a alone is red on one test (`vite.config.js asks for the join`), on purpose: do not land it alone.
No file under `src/` or `functions/` changes. No server function is touched. Nothing to switch off: no screen changes.

## The three numbers (gzip bytes)

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Before (`measure.mjs`) | 138,273 | 663,040 | 789,205 |
| After (`measure.mjs`) | 132,181 | 604,793 | 733,825 |
| Change | -6,092 | -58,247 | -55,380 |
| Files, before and after | 19, 8 | 191, 20 | 235, 66 |
| After, by CI's own check (now the mark) | 132,198 | 604,760 | 733,776 |
| Mark before | 134,803 | 698,455 | 812,815 |

All three marks move, all down. The allowance (8,192) is as it was. `--write-baseline` was not used.

## What it does

Home came as 191 files that are always fetched together, each compressed on its own. The build now joins the modules that one arrival always loads in full: sign-in, Home, the teacher's kit and workspace, the teacher's Home. The same modules load; only the files they come in differ.

Two rules keep it from costing anyone else:

- **A module that can be reached without the teacher's code is not put in the teacher's file.** The first attempt did not have this rule, and made 75 later screens heavier for a student, by up to 91 KB each. Now, of 196 pieces of code loaded on demand, none is more than 24 bytes heavier once its own Home is loaded. After student Home alone, five teacher pieces measure larger; only a teacher asks for them, and with the teacher's files loaded none is.
- **No stylesheet is joined, nor a module that brings one.** The first attempt moved `uiKit.css` and `rewards.css` behind rules they came before.

Four modules are named in the code as left out: Home's imports reach them, but Home uses nothing of them, and joined they would have been added to the first load. Naming one is always safe.

## The honest cost: a returning student after a release

What is downloaded again (gzip bytes), replayed on the last three real steps of the code with their own commit stamps:

| Release step | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `87c8d9fbd` to `37c44e455` (6 files) | 82,614 to 26,021 | 269,373 to 262,325 | 365,812 to 371,581 |
| `37c44e455` to `f151716d8` (1 file) | 82,604 to 13,363 | 290,265 to **368,674** | 389,151 to **477,966** |
| `f151716d8` to `c7d76ab21` (96 files) | 85,837 to 26,625 | 374,551 to **386,573** | 484,411 to **501,222** |

("before to after".) Sign-in is always better. Student Home is 7 KB better, 78 KB worse and 12 KB worse. **So a first visit, or a Chromebook that clears itself, always gains 58 KB; a student whose browser keeps its files can lose up to about 78 KB once per release.** The first release that carries this patch is a full download of the joined files for everybody, once.

This was worse before it was cut: with one file each, any release cost Home 578 KB again against 267 KB today. Each group is therefore up to four files: packages; shared rules; code that holds neither the build's stamp nor an `import()`; and the rest. Splitting further was tried: it cost 3.7 KB more on Home and saved nothing on these three.

## Proof

1. **Signed-in first screens** (shared rig `308fa23a5`, "proved" first; built files, not a dev server). At 1366 and 390 wide, base and patched build opened at the same moment: student Home usual and new, teacher Home usual and new, a lesson, the secure Test's start rules, and inside the Test. Fourteen pairs: no page error, the same words (running clocks set aside), 0 pixels different. The new student view and the Test's sandbox were switched on for these two scratch builds only.
   Real sign-in on the emulators, patched build, both widths: first time with a class code, reload, Log Out, wrong PIN, ID and PIN, teacher by password: all pass. Google sign-in cannot be tried in the rig. **"Every kind of storage refused" is red on the base too**, at the same screen.
   Changed in the scratch copy of the rig: its seed read the administrator's address from an export this base no longer has. A made-up administrator was used instead, in the scratch trees only.
2. **Module order.** Read from the finished bundles: the same 598 modules run on the first load. None runs before a module it imports (on the base one does, harmlessly). There is no import cycle between files. Eight of the app's own modules do something as they run, not only declare. Two of them moved (`masteryRule.mjs`, `lazyScreens.js`), and each touches only its own exports.
3. **Stylesheets.** All 35 have the same content; the eight on the first loads link in the same order.
4. **Returning student:** above.
5. **Cache lists.** The app has no service worker and no cache list. `mathmaster-build.json` names no code file. Hosting's cache rules go by folder and are unchanged.
6. **Slow connection:** PENDING. One early reading only, on a busy machine: do not use it. To be measured when the suite is done.
7. **The integrator's unlanded 81, 82 and 91:** they do not meet it. Their changes to `vite.config.js`, `scripts/check-first-load-budget.mjs` and `scripts/lib/` were applied on top of this patch in a scratch tree, in order, without a conflict; the rest of those patches touches no file of this one. The join is worked out from each build's own imports, so what 81 and 91 take out of Home leaves the joined file too. Their numbers must be measured again on this patch. 91 already loads the open assignment's screen on demand in the new view, which is most of what I had listed as my cut 2.

**CI's browser jobs.** The rig lists 20 jobs because `vite.config.js` changed. All of them run on dev servers, or build with a configuration of their own (`harnessProduction.config.mjs`), and none opens a file this patch changes. Shown by resolving the dev configuration before and after: the same plugins in the same order, and no difference but the build-only option. So none was run again.

**Tests.** PENDING: the whole platform suite and tests/tools are running on tree `a77511c397ec`; no result yet.
CI's plain checks, 21 commands, all exit 0 (release, seed and audit checks, both builds, first-load budget after each build, lint). `node scripts/switch-ledger.mjs --base c7d76ab21`: exit 0.
New test: 10 cases. Each rule was broken in turn, 21 ways: every one goes red.
`npm run certify:performance` is red on the base too, with the same message; CI does not run it.
