# Lesson classes saved in steps, on R4's head `ed4c212c7` (where it lands: after R3, R4 and the district chain)

The six patch files of `../stepped-save-on-next-main/` unchanged (they apply on `ed4c212c7` with no conflict), then
one tests-only patch here.

| # | Patch | Commit | Tree |
|---|---|---|---|
| 1 | `../stepped-save-on-next-main/stepped-save-1.patch` | `c865ec75b5933117be1ba0dcdbec5410d86e4ed8` | `188b391e4562a0863c6f2620793e149ea4ed0342` |
| 2 | `stepped-save-2.patch` (same folder) | `68c30a7f64f487da5f89afc47785b7dd852ae658` | `a3a0e2b5310d2fedce6d4d7944ae476517e2b6eb` |
| 3 | `stepped-save-3.patch` | `fb97727d9d950aee59abaa41bba03567687dc46b` | `b709c6bcda23b8e1ea872f70d871305d007d344d` |
| 4 | `stepped-save-4.patch` | `2292bc407e078df04e1e1e0d537ec9005581d6e5` | `c0e2769744f0244d2cf8234c95f8feb3aa0f19e9` |
| 5 | `stepped-save-5.patch` | `b5ba6d72b351c763094e254fd00c8c1c9c2c52c1` | `2e5e293e22d8b37167a27d907b115be8d468321a` |
| 6 | `stepped-save-6.patch` (ledger records) | `acd6ab9bf963850818ea4b0d5dbd0ee53f72f1b4` | `3a592fed8529529f64fec7967baa4211080444df` |
| 7 | `stepped-save-7.patch` (here; tests only) | `49cfe38f38c85ed85a93e7b31706cd6ced393837` | `182d139b94e826739258bd5bce8bcd5108bc7e63` |

Rebuild: `git checkout ed4c212c7`, then `git am --committer-date-is-author-date
slice-patches/stepped-save-on-next-main/stepped-save-[1-6].patch slice-patches/stepped-save-on-r4/stepped-save-7.patch`.

Patch 7: this base has the promoted rules, which deleted the rules draft file. `tests/rules/publishFirstCommitFits.test.mjs`
listed it, so every case failed, and `tests/platform/rulesOneFile.test.mjs` went red because a tracked file named
it. The line is taken out of the list. With it: the rules test 22 of 22, `rulesOneFile` 3 of 3. It is not for next
`main` `54ecf00dc`, where the draft still exists.

The gate on the end tree `182d139b94e8`: lint exit 0; both builds exit 0; 287 functions identical to `ed4c212c7`; the
switch ledger from `ed4c212c7` over the whole exit 0; platform 24,982 tests, 24,979 pass, 0 fail, 3 skipped; emulator
suites 45 of 45 exit 0, 2,144 tests, 0 fail; the rules test 22 of 22, `rulesOneFile` 3 of 3.

Audit nine: TAKE, the whole cut, patch 7 included.

Every `run` step of `student-teacher-journeys.yml`, job by job, on `49cfe38f38c8` (in a container, not on GitHub's
runners): 200 steps run on a push, 194 green, 6 red; 9 nightly-only steps NOT RUN. The six red are the six that are red
in this container on trees without this cut too (see the table in `../README.md`): five fail only on outside files
refused here (every failing line is a 403), and "The projector shows every Solver Race equation" stops on a network
error. Those six are not proven green here.

NOT RUN: the nightly-only steps; the suites on each patch alone; nothing against any real project.
