# Lesson classes saved in steps (kept here so it is not lost; NOT on next `main` yet)

Six commits on `main` `c87620a6588f` (not next `main`): when a lesson names more classes than one save can carry,
the save goes in steps; a step that is refused is told to the teacher by class name and can be finished; the Dates
and Classes save shows a refusal. Audit nine read this cut: take, nothing owed. It shows a teacher new words, so it
is the owner's yes before any release. It is to be cut again on next `main` and read again by audit nine.

| # | Patch | Commit | Tree |
|---|---|---|---|
| 1 | `stepped-save-1.patch` | `d69ab850c63a` | `7dff0cd572ba` |
| 2 | `stepped-save-2.patch` | `cb057a042` | `9afb3f84c7f3` |
| 3 | `stepped-save-3.patch` | `0e09a6c38` | `0e99ba5f8b12` |
| 4 | `stepped-save-4.patch` | `9dcbb4e05` | `ca17e1243719` |
| 5 | `stepped-save-5.patch` | `7b160bda5` | `4afc03d2be58` |
| 6 | `stepped-save-6.patch` (ledger records) | `293815226c59` | `bb10bdd77e41` |

Rebuild: `git checkout c87620a6588f`, then `git am --committer-date-is-author-date slice-patches/stepped-save/stepped-save-[1-6].patch`
(done here; the end commit and tree above come out). sha256 of each file: `../SHA256SUMS`.

On that `main` its gate was clean: platform 25,555 tests, 0 fail, 4 skipped; lint as `main`; both builds; 38 of 38
emulator suites, 1,890 tests, 0 fail; `polish-screens` 54 of 54. Nothing of this was run on next `main`.
