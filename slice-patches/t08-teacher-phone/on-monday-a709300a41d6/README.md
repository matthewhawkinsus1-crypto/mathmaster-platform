# Track 8, lane A: 01 to 05 cut again on Monday's end tree

Base `a709300a41d6`. Plain `git am` in number order. Everything about the pieces is in `../on-the-line-afc3f8d44/README.md`; the switch is the same, `TEACHER_PHONE_LAYOUT`, off. **These take the place of that folder's files on a tree that has Monday's list; the old ones stand for the line.** NOT READY: a read of what differs is owed.

| | sha256 | Tree after |
| --- | --- | --- |
| 01 | `a03e72b3d380` | `966cfd5c6dd7` |
| 02 | `aae31070ea33` | `a5858e3228d1` |
| 03 | `a466782c1579` | `34a4a7915c0c` |
| 04 | `43982daf13a5` | `168c7b60e3ad` |
| 05 | `a2e5846ceb4e` | `a95d77f4fdf6` |

**What differs from the files on the line,** all in 01 and 02, no screen and no stylesheet:

1. `vite.config.js` and the page of switches: the same lines beside other neighbours.
2. `teacherPhoneLayout.test.mjs`, and the class grid's test: they build with the app's own options and read `rolldownOptions.treeshake`. This tree's build has no such options, so they stopped. Now `rolldownOptions?.treeshake`: the app's own, whatever they are. No assertion changed. Lane C found it.

**Run:** off, the build is the base's byte for byte, 916 files; first load change 0 / 0 / 0; ledger 0 after each; 19 of 19 phone and ledger tests. FS3 (`slice-patches/t08-home-screen/`) goes on after them by `git am -3`. The auditor's walks on this tree: 37, 33, 23 and 36, all pass. **Not run on this tree by this lane:** the whole suites (the auditor has them running).
