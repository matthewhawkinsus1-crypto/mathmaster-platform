# Create from my lesson, first slice: delivery note

Written 2026-12-20 by the challenge-solver-faults lane for the integrator lead. Nothing here is a pull request, a merge or a deploy. No production data was read. Every patch is a file under `slice-patches/` on the lane branch `claude/lane-challenge-solver-faults`.

## What this is, in plain words

A teacher uploads a lesson PDF; the server reads its text layer, takes names and contact details out, asks the AI model for a draft assignment, checks the answer keys by computer algebra, and stores the draft for the teacher to review. All of it sits behind one switch, `aiLessonImport`, which is OFF for every district and is read only by the server. With it off, today's behaviour is byte for byte unchanged.

## The re-cut onto main e281c2f33

Files: `slice-patches/recut-e281c2f33/`. The earlier cut on main 51c80e807 (the one audit four read) is still in `slice-patches/` unchanged, for comparison.

Apply in this order with `git am --3way`: A, A2, B, B2a, then either C (alone, from main) or C-after-chain (if the chain is applied first). C alone and the chain both touch three lines that sit next to each other (one `package.json` script, one CI step, one pinned list), so C applied after the chain conflicts on those three; the `-after-chain` file is C with that done.

**What the re-cut changed, and nothing else.** I compared the added and removed lines of the whole chain, file by file, against the audited cut. The same lines are added in every file except these:
1. `.github/workflows/full-platform-suite.yml`: main split the Firestore job into four since 51c80e807. My lesson-import step (and C's storage-rules step) now sit in job 3/4 after the district-records step; the step text is unchanged.
2. `tests/platform/ciFirestoreSplit.test.mjs`: that pin says the four jobs run the old job's 32 suites and nothing else. It still says that (32, each once, each with its limit); a short second list, `ADDED_AFTER_THE_SPLIT`, names the suites added after the split (`test:lesson-import:emulator` in A, `test:storage-rules:emulator` in C), each with its limit, and the check is over both lists. Removing any suite still fails it.
3. `tests/platform/districtRequestCoverage.test.mjs`: the count of deployed functions. Main is at 245 callables and 15 scheduled; A makes it 247 and 16 (start, discard, purge); B makes it 248 (draft).
4. `functions/shared/districtFeatureGate.mjs`: my `aiLessonImport` entry sits after main's new `recommendations` entry; both kept.
5. Generated pages regenerated, not edited: `docs/commercial/data-map.md` (4 numbers: 167 collections, 153 belong to a district), `docs/plans/2026-12-10-rules-permissions-sorted.md` (rows renumbered because main's rules moved), and my one row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` put back.
6. Switch-ledger records: main moved merged records to `docs/plans/switch-ledger/on-main/`, which dropped a record file my cut had edited. The record for `districtProfile.mjs` carried one main hunk (the 2026-12-14 audit) that now lives in `on-main/`; it is gone from mine. My boxes and texts were carried over by hunk key; one record text (`lessonImportFunctions.js`) was extended to say "one request at a time per instance" (that was already in the fifth cut).

## The patches

"Scratch commit" ids are those of my working copies; applying the patch gives a different commit id (the date differs), so the **tree** and the **sha256 of the patch file** are what identify a patch. The trees below are the tree after applying that patch on the chain before it.

### Re-cut on main e281c2f33 (what to land)

| Patch | scratch commit | tree after | sha256 of the file |
| --- | --- | --- | --- |
| `LESSON-IMPORT-A.patch` | e0688483 | d224f0b866626f8563d56b379ac974db71432af5 | 7358cb6574a26ebe1ecb37c4e891f106ad5294530e5eda5962321d6fce96b997 |
| `LESSON-IMPORT-A2.patch` | ec3c8f16 | c5eee82cb5e9b25279ad2e09cccfb8a158ced3d5 | 011c277cd77094ec0d77f2d176135eebd6f672abe6f15c6dadbc0732a2bbbc0a |
| `LESSON-IMPORT-B.patch` | 55503b14 | 45ba6224df3f682078bba7714bb85407ea6bc189 | 196b19575286349110d2cdc5a3645ceded44eb40e30f972fe33f125facbb84e8 |
| `AI-AUTHORING-B2A.patch` | 1dadf149 | 7f2ff7391716a3dec98215fd74e8668191ce4501 | 2a1d2185929fdeeb31848efdfac7b8312cbe118dc6973fc9e5911bb3f4305086 |
| `LESSON-IMPORT-C-STORAGE-RULES.patch` (on main alone) | 834d3902 | 81c2904780e94cf95ff1e54d10c645c7f984a995 | 5010b1538c2ac7d6b26ab7071bfef5b699babe943cf50d864b84607aae670828 |
| `LESSON-IMPORT-C-STORAGE-RULES-after-chain.patch` (on the chain) | 9b5ae2db | 811cd3949b9956671f0fc8ac429e3c4514dd7a63 | 87a1742b52abd2b7917176b4f222766171f1e98f5d4700b80b839c8638981469 |

The chain applied with `git am --3way` on main e281c2f33 reproduces the B2a tree above, from a clean checkout (checked twice, the second time after the author lines were set to the project's usual one).

### What audit four read (main 51c80e807), for the delta

| Patch | tree | sha256 | audit four's verdict |
| --- | --- | --- | --- |
| A (9a3ef21c) | ec717fd8edcedd6e6bd5e7980993c9a325c79928 | b06c570f81beead9952608c360fa6e323c2cc731804c3f9e4325416cb42858cf | take (with changes, made, then A2) |
| A2 (ac09cbcb) | 4cad45eea5676a524919f52070204edd56cae7a8 | cd573a57d6840356a982713396bc295bf9d716184d63b2ca72f106510c270ee9 | take |
| B, fifth cut (428c4608) | 09a2165ffbc86d69ab120b8a10916fcf1caaf20c | 246f7662c2a9c5afd42f1028a3b7f848f31b65e3937db6294a53596439195928 | take (fifth cut; nothing owed) |
| B2a, fifth cut (f38a21ed) | 3ccd98fcedbc4921f454b9816f8c126d508ad6bf | b0e879c1ebbf84167c6e31029d72fb0db979d8ec38f24394d480a759ead28b4c | take |
| C (on 51c80e807) | 9775fb8ca53368152ece6a334a95bcb9bb44910b | 8683420797de175c251385aa9ec26c61562cb06ab9e7097f99c7e76d2a67e41a | take |

Where recorded: audit four's verdicts reached this lane as messages (the last, on the fifth cut, from `session_01CM3eFmJk14XnGoiouhy4mT`); its own rows are in its `audit-four.md` on `claude/lane-audit-four`, which I have not read. This lane's file `docs/handoffs/lanes/challenge-solver-faults.md` has a section per cut (third, fourth and fifth cuts of B and B2a, and C) with what each audit found and what was changed.

## New or changed server functions, by name

New (all four from `functions/lessonImportFunctions.js`; definitions from `scripts/functions-manifest.mjs`, which against main shows exactly these four added and no existing function changed):

| Function | Kind | Memory | Timeout | Concurrency | Behind `aiLessonImport`? |
| --- | --- | --- | --- | --- | --- |
| `startLessonImport` | callable | 512 MB | default | default | yes |
| `draftAssignmentFromLesson` | callable, secret `OPENAI_API_KEY` | 1 GiB | 540 s | 1 | yes |
| `discardLessonImport` | callable | 512 MB | default | default | no, on purpose: a district must be able to delete what it holds |
| `purgeExpiredLessonImports` | scheduled, 03:17 America/Chicago daily | 512 MB | 300 s | default | no, same reason |

Changed in behaviour but not in definition (B2a): `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI` now read the platform kill switch, reserve and settle spend against the district's AI budget (a district with no budget document is metered, never refused), and no longer write the teacher's email to the audit record `assignmentAiAudit` (account id only). `authorHonorsAssignmentWithGemini` (in `functions/entry.js`) stops writing the email too. `assignmentAiSelfTest` needed no change. Existing audit rows already holding an email are not touched.

New collections (all deny-all to browsers, server only): `aiLessonImports`, `aiUsageBudgets`, `aiUsageMonths`, `aiUsageLedger`; one document `platformSettings/aiKillSwitch`; one composite index (`aiLessonImports`: district, expiresAtMs). New dependency: `pdfjs-dist` 4.10.38 exactly, in `functions/` only, loaded lazily by one file.

## First-load bytes

Nothing is added to the browser's first load. Measured with `node scripts/first-load-exact.mjs --report` on main e281c2f33 and on the chain: the same file list and the same sizes (sign-in 133.7 KB gzip in 19 files; student home 690.5 KB in 193 files; teacher home 801.5 KB in 232 files, against 801.6 on main, a rounding of one chunk's name); `check-first-load-budget` says "within baseline". The build has one more module (3,289 against 3,288): the server-only switch name's small lazily loaded chunk that the lead accepted earlier.

## Every switch and what it does off

- `aiLessonImport` (server only, `functions/shared/districtServerFeatures.mjs`; not in the browser-shared list). Off for every district, the demo district included, unless its district record says `features.aiLessonImport: true` (written with `scripts/write-district-record.mjs`). Off: `startLessonImport` and `draftAssignmentFromLesson` refuse before reading anything (a teacher with no district gets today's answer); `discardLessonImport` and `purgeExpiredLessonImports` work either way; the daily purge reads one empty query per district. The browser has no screen for any of it in this slice.
- Platform kill switch `platformSettings/aiKillSwitch` (`allowed` boolean) and per-district budget `aiUsageBudgets/{districtId}.monthlyBudgetMicros` (whole micro-dollars; default 25,000,000 for the lesson import): both read by the functions only, a failed read refuses with `unavailable` (fails closed). For the existing AI callables, an absent kill-switch document means allowed, and a district with no budget document is metered but never refused.
- Other limits, as numbers in `functions/shared/aiLessonImportPolicy.mjs`: PDF at most 10 pages and a size cap; at most 5 open imports per teacher (soft); 20 drafts a week per teacher; model rounds at most 2 repairs.

## What C's storage rules change, and what must be deployed before the switch goes on

C adds `storage.rules` (deny everything to browsers, signed in or not) and the `storage` target in `firebase.json`. The rules take effect only when someone deploys them (`firebase deploy --only storage`), and deploying **replaces whatever rules the bucket has now**; I did not read production, so I do not know what it has. Before `aiLessonImport` goes on in any district: (1) C's rules are deployed and the owner has seen the current bucket rules first; (2) the four new functions and the Firestore rules and index are deployed; (3) the kill switch document and a budget exist for the district (a missing budget uses the default). The README `docs/plans/2026-12-19-lesson-import-storage-rules.md` says the same. Uploads go to signed URLs the server issues, so no browser rule is needed for them.

## What ran, with results

On the re-cut chain head (tree 7f2ff739…), main e281c2f33:
- `npm run lint`: 0 errors (warnings that main already has).
- `npm run ledger:switches`: exit 0 ("every hunk has a box, none unexplained, none gone").
- Whole `npm run test:platform`: 21,634 tests, 21,631 pass, 0 fail, 3 skipped. (A first run found 3 failures, all from the re-cut: the CI-split pin and the function counts above; fixed, then the whole suite re-run on the final head.)
- `npm run test:rules`: 411 tests, 411 pass, 0 fail.
- The 22 CI-job steps of "Tool tests, audits, builds and lint" (`ci-gate.sh`, includes `npm run build`, the first-load budget, `build:firebase`, lint, ledger): all pass.
- Emulator suites the chain touches: callable isolation 5/0, callable boundaries 80/0, lesson-import 6/0 (all exit 0).
- `scripts/functions-manifest.mjs --compare e281c2f33`: four functions added, none changed; `scripts/verify-functions-discovery.mjs` finds all four.

On C alone (main e281c2f33 + C): whole `test:platform` 21,567 tests, 21,564 pass, 0 fail, 3 skipped; 22 CI-job steps pass; `ledger:switches` exit 0; `test:storage-rules:emulator` 8 tests, 8 pass; lint 0 errors.

## What did not run

- C-after-chain (the two together): only `ledger:switches` (exit 0), `ciFirestoreSplit` and `storageRulesFile` tests (7 pass) and a clean apply were run; not the whole platform suite, not the 22 steps, not the storage emulator on that head. Each half is green on its own head.
- Browser drivers (nothing in the first load or any screen changed).
- Nothing was run against production, a real bucket or the real OpenAI service: the model is stood in by a test double, and storage by a stand-in, in every test; only the Firestore emulator is real. The signed-URL flow and the real model's answers have therefore not been seen.
- No deploy, no pull request, no merge.

## B2b, and whether the chain is complete without it

B2b is the second half of the owner's "changes to the existing AI functions": the three existing AI callables (`authorAssignmentWithAI`, `repairAssignmentQuestionWithAI`, `assignmentAiSelfTest`) today receive the whole model request, prompt text and size caps included, from the teacher's browser. B2b would build that request on the server from plain inputs, so the browser can no longer choose the prompt. It needs the roughly 900-line request-building module (`authoringContract.js`) on the server and changes to five browser call sites, so it is a front-end change with its own first-load and behaviour questions; a smaller, server-only alternative (fixed headings and caps, per-callable counters) is described in the lane file. **The chain is complete without it.** The lesson import builds its own request on the server already, and B2a already meters and de-identifies the existing callables. Without B2b the existing callables still accept a browser-built prompt, as they do today, but now count against the district's budget. B2b needs the owner's decision on which of the two shapes he wants.
