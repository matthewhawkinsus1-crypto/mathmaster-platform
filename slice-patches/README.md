# Slice patches, for the lead to apply

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine. This lane's branch is never merged (an old commit on it names a model), so the patch is the delivery.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| DP | `74a5b34dc` (the spine `claude/district-platform-phase2`, the lead's ruling) | `2b87c3859228caae49d5056c16142083a7b3926d` | `8d30c68c1805a0a70166d482c98ebdf3a6ed6732` | `46ff4db2dfc1487a5cf427db14f950db81decb3ab3f70ed0831e13a0b590ef9d` | one commit, made with `git format-patch --binary`: the demo people writer |

**Why the spine, not `main` (agreed with the lead):**
- the writer's three shapes are pinned to `tests/integration/breakRehearsal/realShapes.mjs`;
- the scheduled jobs' rule with `BROWSER_CARRIES_DISTRICT` (W2);
- the demo seeder harness.

All three are on the spine only.

## DP: the demo people writer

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

**Mutations, each run, seen red, and restored** (19). Each removed or weakened one of these:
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

**Checked on the slice alone** (`2b87c3859`, in its own worktree), every step exit 0:
- `npm run lint`: 0 errors;
- `npm run ledger:switches`: every hunk has a box;
- `npm run test:platform`, whole: 21,423 tests, 21,421 pass, 0 fail, 2 skipped (the two existing "real callable" tests);
- `node --test tests/tools/*.test.mjs`: 2,001 pass, 0 fail, 0 skipped;
- `npm run build` and `npm run build:firebase`;
- `npm run test:rules`: 406 pass;
- `npm run test:demo-people-writer:emulator`: 8 pass;
- `npm run test:demo-district-seed:emulator`: 7 pass;
- `node scripts/functions-manifest.mjs --compare 74a5b34dc`: 272 functions, every definition identical;
- `node scripts/check-text-pinned-tests.mjs`: nothing beyond the baseline;
- `git am` of the patch on a fresh checkout of `74a5b34dc` gives tree `8d30c68c1`;
- the patch names no model, and has no co-author line and no session link.

**Status:** for the second audit lane to read (the load guard's pinned lists are unchanged; the new tool goes through the opener). Running it against any real project is the owner's own later yes.
