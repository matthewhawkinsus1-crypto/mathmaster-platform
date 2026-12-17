# Slice patches, for the lead to apply

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine. This lane's branch is never merged (an old commit on it names a model), so the patch is the delivery.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| DP | `60e8c2de4` (the spine `claude/district-platform-phase2`, current when cut; it holds `main` `62d65bd54`) | `647807016819a27bf47f7d37d7fd2542c532fa22` | `fd2558dc7f60f03eed6a55b929c17cf788358539` | `c8a792b8b538b9a4a046d55b13817384fd165a7e24ca8d72df91df87e4577e0c` | one commit, made with `git format-patch --binary`: the demo people writer, the final cut (the first audit's confirm at `df087f20b`, with its one ask) |
| A4S2 | `f27e5a596` (`main`, frozen for the first release; A4S2 is not in that release) | `073ac0bf4158376d00990ea58db367da086b192a` | `d472469f1770108265a1b64cb3c097cb66fc6733` | `ece9167754ddf6e87948df6ac364c3e5df8c261eb8ace135e021c9528279296f` | one commit, made with `git format-patch --binary`: A4 script 2, the audit's confirmed cut (`dda6f6f79`, row `5331c019f`) re-cut on `f27e5a596` unchanged |

**Why the spine, not `main` (agreed with the lead):**
- the writer's three shapes are pinned to `tests/integration/breakRehearsal/realShapes.mjs`;
- the scheduled jobs' rule with `BROWSER_CARRIES_DISTRICT` (W2);
- the demo seeder harness.

All three are on the spine only.

## DP: the demo people writer

**The final cut, 2026-12-17, on the spine `60e8c2de4`.** It replaces the re-cut on `eca270e9c` (`d5e8ce6dc`, which the first audit CONFIRMED at `df087f20b`) and the first cut on `74a5b34dc`. It now holds 15 files, +1392/−4.

**What the final cut adds, the audit's one ask:** a static pin in `tests/platform/demoPeopleWriter.test.mjs` holds the command's own use of guard 16, which was untested before. The command must:
- decide the backend first;
- ask `deploymentProblems` with `--execute`, the backend, and this checkout (read only for a live `--execute`);
- end the run with `process.exit(1)` on any problem from it, before `openDatabase`.

With that block removed, the pin goes red (measured).

The changes of the re-cut, kept:

- **A (the first audit, `a2e61c334`): guard 16.** At `--execute` against a live project, this checkout must be exactly the commit the deployed functions run, clean. That is the purge tool's own check (`scripts/lib/deploymentVouches.mjs`, `deploymentVouches` with `readCheckout`). Guard 7 judges this checkout's switches, and the jobs run the deployed code. A dry run and the emulators ask nothing. Tested in `tests/platform/demoPeopleWriter.test.mjs`: a matching commit passes; another commit, a dirty tree, untracked files and a deployment from an unclean tree are each refused; a dry run and the emulators never ask. Mutated red.
- **B (the first audit): the two green paths are now tested,** each mutated red:
  - a class written but not yet journaled is recorded on `--resume` with nothing sent again;
  - a class partly there, or present but changed, is refused on `--resume` with nothing more written. The changed case is also the second audit's D27: with `sameAsPlanned` forced true, it goes red.
- **C (the first audit):** the receipt's `note` and the design (guard 16's row and the W4 section) say that the audit entries name the demo teachers' addresses and the made-up students, and that the first district's audit screen has no district filter yet.
- **The second audit's (1), a real gap: ids in every written form.** Guard 9 now uses the server's own rule (`districtStudentIdVariants`, imported from `functions/shared/studentDistrictId.mjs`). Every leading-zero form of each planned id is checked as a district id (`sisStudentId`), as an account id (`grades/{form}`) and as an alias (`studentAliases/{form}`). Tested with zero-padded holders of all three kinds, and mutated red (exact text only; the account forms dropped).
- **The second audit's D23:** `--resume` with a journal of another plan, or another project, is refused with nothing written. Mutated red.

**What it is.** 14 files, +1234/−4. Built from `docs/plans/2026-12-17-demo-people-writer-design.md` with the audit's W1 to W8 applied, on the lead's rulings of 2026-12-17:
- the demo district only;
- no training mode;
- no undo of its own: the way back is `purge-students` and `purge-district-data`.

| File | What |
|---|---|
| `scripts/write-demo-people.mjs` (new) | The command line. It needs: `--input` (a private file, mode 0600, outside the repository), `--project` and `--confirm-project`, `--operator-email`, `--readiness` (the first district's report with `--expect enforced=true --json`), and `--out`. The dry run is the default. `--execute` also needs `--plan <fingerprint>`, `--operator` and `--confirm "WRITE <n> DEMO PEOPLE TO mathmaster-demo"`. `--resume` finishes a run that was cut off |
| `scripts/lib/demoPeopleWriter.mjs` (new) | The plan (one batch per class, at most 100 students a class, at most 304 writes a batch), the shapes, every guard as a pure function, the reads (`gatherFacts`), the journaled write (`writePlan`, every write a `create()`), and `runDemoPeople`, which the command line and the emulator suite both call |
| `scripts/lib/demoPeopleNames.mjs` (new) | The invented names, outside `tests/` (W6), held equal to the demo school's `FIRST` and `LAST` by a test |
| `scripts/lib/districtProfileFile.mjs`, `scripts/lib/districtRecordWriter.mjs`, `scripts/write-district-record.mjs` | **The demo mark (W1's precondition).** A profile file may hold `demo: true` (only `true`; `false` is refused). The record gets `demo: true` only then. Every other record is byte for byte as before (a test holds that a record without the mark has no `demo` field at all). The record writer already refuses a record that differs from the one stored, so the mark is never changed |
| `scripts/lib/districtReadiness.mjs` | One export, `browserCarriesDistrictInThisCheckout()`, so the readiness script stays the one importer of the browser's module outside `src/` (`browserCarriesDistrict.test.mjs`) |
| `tests/platform/demoPeopleWriter.test.mjs` (new) | 13 tests: the names; `normalizeEmail` equal to `functions/lib/auth.js`'s; the three shapes equal to `realShapes.mjs`'s; the plan and its fingerprint; no credential or PIN planned; every pure guard; the receipt naming nobody; the demo mark |
| `tests/integration/demoPeopleWriter/` (new), `package.json`, `.github/workflows/full-platform-suite.yml` | `npm run test:demo-people-writer:emulator` (Firestore emulator, the shared transaction retry loaded), as its own step beside the demo seeder's. 8 tests: the command line with the checkout's switches refuses; the command line's own refusals (input readable by others, `--execute` without its confirmations, the project not typed twice); the dry run writes nothing; each guard that reads the project refuses with nothing written (wrong district, flag not enforced, no `demo: true`, an id already some student's district id, a teacher with a staff record, the jobs' rule, a stale report); a run cut off after its first class is finished by `--resume`; a run writes exactly the planned documents, each carrying the demo district, with no credential, and a second run is refused; a document someone else wrote after the read is never overwritten (create, not set); the first district's own teacher, class and student are byte for byte unchanged |
| `tests/platform/operatorToolDefaults.test.mjs`, `operatorToolConfirmProject.test.mjs` | The new tool named in both lists: its default is "refuses", and `--execute` without `--confirm-project` is refused before anything opens |

**Not in it:**
- no server function, rules or index change;
- nothing under `functions/` or `src/`;
- no switch ledger record needed;
- the operator load guard's pinned lists are unchanged: the tool opens the database only through the opener, `districtDataCli.mjs`.

**Not tested here** (the design's section 4, items 6 to 8): the people signing in, the first district's administrator's views, and the way back through `purge-students` and `purge-district-data`. They need the Functions emulator and the break rehearsal's state. They belong to the rehearsal section proposed in `docs/plans/2026-12-17-demo-district-before-january.md`, 3(f).

**How it differs from the design's words:**
- **The input file:** its exact shape is in the library's `readInput`. Ids are made by the tool from `firstStudentId`, which defaults to the block's start; they are never typed.
- **Class ids are fixed:** `mathmaster-demo-class-<n>`.
- **Audit entry ids are fixed:** `write-demo-people-<plan>-<class>-<n>`. Fixed ids are what make a rerun refuse and a resume work.
- **The receipt names the id block by its constant, not its numbers.** The block's first number is the first student's id.
- **Guard 13 is as W8 says:** the re-read at `--execute` and `create()`.

**Mutations, each run, seen red, and restored** (19 at the first cut, and 7 more at the re-cut, listed above). Each removed or weakened one of these:
- W1: `demo: true`, the district id, and the program-list check;
- W2: `claimRequired`, and the jobs' rule;
- guard 12: the flag, the report's age, and line 7;
- W7: the id block;
- guard 10: the domain, and exactly one domain;
- guard 11: the audit entries;
- guard 9: the district-id holders;
- W3: the cap;
- `create` replaced by `set` with merge (red only after the race test was added: the first run found it surviving);
- the district left off the roster rows;
- the journal's line;
- the receipt given the teachers;
- the demo mark written as `false` on every record.

**Checked on the slice alone** (`647807016`, in its own worktree), every step exit 0:
- `npm run lint`: 0 errors;
- `npm run ledger:switches`: every hunk has a box;
- `npm run test:platform`, whole: 21,455 tests, 21,453 pass, 0 fail, 2 skipped (the two existing "real callable" tests);
- `node --test tests/tools/*.test.mjs`: 2,001 pass, 0 fail, 0 skipped;
- `npm run build` and `npm run build:firebase`;
- `npm run test:rules`: 406 pass;
- `npm run test:demo-people-writer:emulator`: 11 pass;
- `npm run test:demo-district-seed:emulator`: 7 pass;
- `node scripts/functions-manifest.mjs --compare 60e8c2de4`: 272 functions, every definition identical;
- `node scripts/check-text-pinned-tests.mjs`: nothing beyond the baseline;
- `git am` of the patch on a fresh checkout of `60e8c2de4` gives tree `fd2558dc7`;
- the patch names no model, and has no co-author line and no session link.

**Status:** for the second audit lane to read (the load guard's pinned lists are unchanged; the new tool goes through the opener). Running it against any real project is the owner's own later yes.


## A4S2: a district's two messaging switches

**Re-cut on `main` `f27e5a596`** (#813 and #814 merged; `main` is frozen for the first release, which A4S2 is not in). The confirmed cut (`dda6f6f79`, the first audit's TAKE with nothing owed, row `5331c019f`) was applied with `git am`, cleanly.
- **The change is the same, line for line.** Against the confirmed cut's diff, the only difference is one hunk header's line number in `tests/platform/operatorToolDefaults.test.mjs` (`-75` became `-76`): #813 or #814 added a line above it.
- **How the commit id was made (the first audit's read, `1f977f86a`):** `git am` of the patch on `f27e5a596`, with the patch author as committer (`Claude <noreply@anthropic.com>`), but **without** `--committer-date-is-author-date`. So its committer date is the time of the `git am`, `2026-12-17T22:18:32+00:00`, not the author date `2026-12-17T21:21:37+00:00`. That is why `--committer-date-is-author-date` gives another id (`26d9b9238`) for the same tree `d472469f1`. The content is unaffected. Both ids are reproduced from the patch on a fresh `f27e5a596`, with the patch author as committer: `git am --committer-date-is-author-date` gives `26d9b9238`, and `GIT_COMMITTER_DATE=2026-12-17T22:18:32+00:00 git am` gives `073ac0bf4`. Either commit is the same tree, and so the same change.
- **Whole suite run,** because #813 and #814 also changed three files this patch touches (`.github/workflows/full-platform-suite.yml`, `package.json`, `tests/platform/operatorToolDefaults.test.mjs`).

**Checked on `073ac0bf4` alone**, every step exit 0:
- lint: 0;
- ledger: every hunk has a box;
- `npm run test:platform`, whole: 21,302 tests, 21,300 pass, 0 fail, 2 skipped;
- tools: 2,001 pass;
- `npm run build` and `npm run build:firebase`;
- rules: 389 pass;
- `npm run test:district-messaging-switches:emulator`: 14 pass;
- the functions manifest against `f27e5a596`: 268, identical;
- text-pinned: nothing beyond the baseline;
- `git am` on a fresh `f27e5a596` gives tree `d472469f1`.

**The cut the audit confirmed**, kept below for the record:


**The final cut, 2026-12-17, on `main` `92258ee18`** (it replaces `ecd69cfe1`, which the first audit CONFIRMED at `97a3ebc71` with one pin owed). It now holds 14 files, +1120/−5. What it adds:
- **The pin:** an emulator test where the database write fails. The folder already holds the receipt, marked pending, with what was there before; nothing was written; and the way back refuses that receipt as unfinished. With only the pending receipt's write removed (the folder still made), it goes red.
- **The audit's small point, taken in part:** the way back refuses a receipt whose route does not fit its district ("current" only for the current district, "copy" only for any other). Tested both ways, mutated red. **Not taken:** checking that a receipt's `before` is a value the callable would write. The audit did not ask for it as a change.

**Checked on `dda6f6f79` alone**, every step exit 0:
- `npm run lint`: 0;
- `npm run ledger:switches`: every hunk has a box;
- `npm run test:platform`, whole: 21,283 tests, 21,281 pass, 0 fail, 2 skipped;
- tools: 2,001 pass;
- `npm run build` and `npm run build:firebase`;
- `npm run test:rules`: 389 pass;
- `npm run test:district-messaging-switches:emulator`: 14 pass;
- the functions manifest against `92258ee18`: 268, identical;
- text-pinned: nothing beyond the baseline;
- `git am` on a fresh `92258ee18` gives tree `a9301219a`.

**The earlier re-cut**, kept below for the record:


**Re-cut on 2026-12-17 on `main` `92258ee18`, after the first audit's TAKE WITH CHANGES** (row `d9ff1b3eb`; it replaces `5733369e1` on `ab041bd72`). It now holds 14 files, +1081/−5. The four changes, each tested on the emulator and mutated red:
1. **The receipt's folder, and what was there before, are written BEFORE any database write.** On either route, a run that cannot keep its receipt writes nothing. Tested with a folder that does not exist yet (made, and the receipt is there) and one that cannot be made (refused, nothing written).
2. **A way back that would switch real families on again** (family test or live, TEAMS on) needs `--i-understand-this-reaches-real-families` and passes the run's own refusals: ended, being set up, feature off. Turning back to `off` is never held back.
3. **The way back works out its documents from the district, the setting and the route** (`targetsOf`), never from the receipt. It refuses a receipt that is not this tool's (`kind`, `toolName`), did not finish (`state` not `written`), names a setting this tool does not write, or names other documents. Tested with a receipt pointing at `grades/600001`: refused, and the document unchanged.
4. **The project check moved into the library** (`receiptProblems`) and is tested.

Also the audit's small point: the "root administrator turns emails through TEAMS" comment is back above `setTeamsNoticeSwitch`. Moving it changed two hunk keys of the switch ledger, re-boxed (c).

**Checked:** the whole gate on `94d0db16d`, whose tree differs from this commit's only in `docs/plans/switch-ledger/functions/lib/teamsNoticeOutbox.js.json` (the two re-boxed keys), every step exit 0 but one:
- `npm run lint`: 0;
- `npm run test:platform`, whole: 21,283 tests, 21,281 pass, 0 fail, 2 skipped;
- tools: 2,001 pass;
- `npm run build` and `npm run build:firebase`;
- `npm run test:rules`: 389 pass;
- `npm run test:district-messaging-switches:emulator`: 12 pass;
- the functions manifest against `92258ee18`: 268, identical;
- text-pinned: nothing beyond the baseline;
- the exception: `npm run ledger:switches` said two recorded hunks were gone, which is the comment's move.

**On `ecd69cfe1` itself:**
- `npm run ledger:switches`: every hunk has a box;
- `npm run lint`: 0;
- the tests that read the ledger, the two outboxes' and this tool's: 128 pass, 0 fail;
- `git am` on a fresh `92258ee18` gives tree `80f2457fe`.


**What it is.** 14 files, +973/−4, on `main` `ab041bd72`. It is A4 script 2 of option A, built to its audited paper design ("A4 script 2, on paper" in `docs/plans/2026-12-17-district-admin-option-a-work-list.md` on the roles lane, `82616a5ed`; the audit's TAKE WITH CHANGES, row `76a50a6f6`), on the lead's go.

| File | What |
| --- | --- |
| `scripts/set-district-messaging-switches.mjs` (new) | The command line: `--project` typed twice, `--district` (never defaulted), `--family-messaging off\|test\|live` with `--test-students` for test, `--teams-notices on\|off`, `--operator-email`. A dry run by default. `--execute` with `--plan`, `--operator`, a new `--out`, `--i-understand-this-writes`, and `--i-understand-this-reaches-real-families` for family test or live and TEAMS on. `--turn-back --receipt` for the way back. The backend is decided, and guard 16 asked, before the database opens |
| `scripts/lib/districtMessagingSwitches.mjs` (new) | The facts (gatherFacts), every refusal (planProblems), guard 16 (deploymentProblems), the plan and its fingerprint, the dry run's report, the run (applyPlan), the way back (planTurnBack, turnBack), and runMessagingSwitches, which the command line and the emulator suite both call |
| `functions/lib/familyMessageOutbox.js`, `functions/lib/teamsNoticeOutbox.js` | Box (c), no behaviour change. The value is split out as `messagingSettingsRecord` and `teamsNoticeSwitchRecord` (the same validation, the same fields); the callables' own functions build their value there and write exactly as before. Ledger records under `docs/plans/switch-ledger/functions/lib/`, notes in `docs/plans/switch-ledger/notes/a4-script-2.md` |
| `tests/platform/districtMessagingSwitches.test.mjs` (new) | What is asked; what reaches real families; guard 16 as a function; the command's own refusals before anything opens (the reaches-real-families flag, the way back taking nothing but the receipt); a static pin on the command's refuse-and-exit on guard 16 before the database opens |
| `tests/integration/districtMessagingSwitches/` (new), `package.json`, `.github/workflows/full-platform-suite.yml` | `npm run test:district-messaging-switches:emulator` (Firestore emulator, the shared transaction retry loaded), as its own step after the district export and purge. 9 tests: the audit's eight (below), plus the other refusals and a fingerprint that differs |
| `tests/platform/operatorToolDefaults.test.mjs`, `operatorToolConfirmProject.test.mjs` | The new tool in both lists: its default is "refuses", and `--execute` without `--confirm-project` is refused before anything opens |

**The audit's eight test requirements, each a test on the emulator:**
1. a second district's run writes only its own two copies and one log line; the shared documents and A's copies are byte-identical;
2. B's copies and log line carry B;
3. another district is refused with either settings switch off, each alone;
4. a feature that is off is refused, and so is a district being set up with family test or live, or TEAMS on (off is allowed);
5. the way back never deletes a copy (an explicit `off` where there was none), restores exactly, never leaves the district reading further than before (measured), and refuses after a change;
6. the pure value equals what the callable's library writes, and the errors are the same, bad input included;
7. a dry run writes nothing, the log line included, on either route;
8. the current district's run writes exactly what the library writes, with `dualWriteDistrictSettings` off and on.

**Where it goes beyond the design, said plainly:**
- **Guard 16:** at `--execute` against a live project, the checkout must be exactly the commit the deployed functions run, clean (`scripts/lib/deploymentVouches.mjs`). It is the same check the first audit required of the demo people writer, because refusal 3 judges this checkout's settings switches.
- **The way back's "never more permissive" is held by construction:** each document goes back to what it held, or to `off`. It is measured by test 5. A separate check of it in the code could never fire, so it is not there: a guard no mutation can turn red was removed rather than shipped.
- **Test students are found by the server's own id variants** (`districtStudentIdVariants`). A student with no district on their row counts as the current district's only when the current district is the one named.

**Mutations, each run, seen red, and restored (19):**
- refusal 1, no record and ended;
- refusal 2;
- refusal 3, each switch;
- refusal 4;
- refusal 5;
- the copy route writing the shared document too;
- the copy, and the audit line, not stamped with the named district;
- a dry run that writes;
- the fingerprint not checked;
- the way back deleting where there was nothing;
- the way back's change check;
- guard 16;
- TEAMS on, and family test, not counted as reaching families;
- the command's reaches-real-families flag;
- the command's refuse-and-exit on guard 16 (the static pin).

**Checked on the slice alone** (`5733369e1`, in its own worktree), every step exit 0:
- `npm run lint`: 0 errors;
- `npm run ledger:switches`: every hunk has a box;
- `npm run test:platform`, whole: 21,275 tests, 21,273 pass, 0 fail, 2 skipped (the existing two);
- `node --test tests/tools/*.test.mjs`: 2,001 pass, 0 skipped;
- `npm run build` and `npm run build:firebase`;
- `npm run test:rules`: 389 pass;
- `npm run test:district-messaging-switches:emulator`: 9 pass;
- `node scripts/functions-manifest.mjs --compare ab041bd72`: 268 functions, every definition identical;
- `node scripts/check-text-pinned-tests.mjs`: nothing beyond the baseline;
- `git am` of the patch on a fresh checkout of `ab041bd72` gives tree `fba0dc220`;
- no ancestor names a model; the patch names no model, and has no co-author line and no session link.

**An earlier run on this commit's predecessor failed one test:** the ledger records were written with spaces after the separators, and `switchLedger.test.mjs` requires the compact form. That is fixed in this commit, whose whole gate is above.

**Not in it:** no server function, rules or index change. Nothing runs against a real project. Running it for real is the owner's own later yes. It changes nothing a district sees unless run.
