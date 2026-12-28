# Lesson classes saved in steps, cut again on next `main` `54ecf00dc` (GATED GREEN, audit nine: TAKE, 2026-12-28)

The six commits of `../stepped-save/`, applied on next `main` `54ecf00dc`. Two files were joined by hand, nothing
else: `tests/browser/teacherWorkflow/fakeFirestore.js` (next `main` added a held write at the same place; both are
kept) and the ledger records of `src/app/teacher/workspaceAssignmentActions.js` (made again for this base).

| # | Patch | Commit | Tree |
|---|---|---|---|
| 1 | `stepped-save-1.patch` | `1604398dd4d00fb9ae5ddc9731450bcbf5ded121` | `512be3c144b01212b3e78a5d380b679d39e54453` |
| 2 | `stepped-save-2.patch` | `985a72db794e2f9911e5444a26982350c6be09c8` | `4b6c409f22ee22574671643a204169ea06a05d71` |
| 3 | `stepped-save-3.patch` | `aac4e3ba45e7bd6b2da7595d7112ef774c8e34dd` | `24a9b08ee42668deb67028b6a23e8448e7d24ad0` |
| 4 | `stepped-save-4.patch` | `f6080b40a64f311bd4c8a990a1ceeb9aacdcfa36` | `85b33d4e7425a6218c45c34a55956070ae2a2481` |
| 5 | `stepped-save-5.patch` | `49b5a0a83709bed4709e32c03d61835e0622c92b` | `64a4e17a0b6e00f6bae51eac720243ed17e31d19` |
| 6 | `stepped-save-6.patch` (ledger records) | `23f4049f9ce158a8f3341525688c2442bebeb77c` | `6a64ad83820186eedd6e72e5171d69d95403dc52` |

Rebuild: `git checkout 54ecf00dc`, then `git am --committer-date-is-author-date
slice-patches/stepped-save-on-next-main/stepped-save-[1-6].patch`. sha256 of each file: `../SHA256SUMS`.

Run so far on the end tree: lint exit 0; both builds exit 0; 287 functions identical to next `main`; the switch
ledger from `54ecf00dc` over the whole set exit 0 (the last patch is ledger records only and is measured that way,
as in the first cut); three test files beside the change, 49 of 49.

First load, gzip bytes, same fixed build stamp, next `main` then this set: sign-in 137,704 then 137,707 (19
files both); student home 665,962 then 665,946 (192 files both); teacher home 786,581 then 786,552 (236 files
both). The same files by name on each path; the few bytes are the fingerprints in file names. Nothing joined the
first load.

The rest of the gate, on the end tree: platform 24,947 tests, 24,944 pass, 0 fail, 3 skipped; emulator suites 39 of
39 exit 0, 2,075 tests, 0 fail; `polish-screens` 28 of 28 (one with the job's own `AUDIT_ORIGIN`); the two class-save
journeys (`manyClassJourneys`, `colleagueClassJourneys`) pass.

Audit nine read this cut: TAKE. It shows a teacher new words, so it waits for the owner's yes.

NOT RUN: the suites on each patch alone; nothing against any real project.
