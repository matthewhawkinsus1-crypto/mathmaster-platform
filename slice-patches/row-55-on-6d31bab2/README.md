# Row 55: fifteen patches of a new teacher's first hour

Base: `claude/lane-after-release-set` at `6d31bab280fcca9fb62843a36e29c7769b414e18`, tree `a5b906d7033a`. **End tree `ed8a2649e9833512d6672a513fa1995e0a92ca06`.** `git apply --index` each file in name order. Full checksums: `SHA256SUMS`.

| # | Patch | sha256 | Owner's yes to build | Against the audited cut |
|---|---|---|---|---|
| 01 | `export-says-late-answers-wait-3` | `c01237572d03` | O77 | Ledger record joined |
| 02 | `gradebook-with-no-lessons` | `bb3c03f9e486` | O67 | Unchanged file |
| 03 | `case-skills-plain-words-2` | `61d8e3f971b5` | O68 | Unchanged file |
| 04 | `sign-in-no-library-text` | `794615e9dd59` | Q347, Q591 | Unchanged file |
| 05 | `sign-in-numeric-error-code` | `228c2edcfe10` | Q347 | Unchanged file |
| 06 | `teacher-form-after-failed-sign-in` | `d7c350a2a125` | Q347 | Ledger record joined |
| 07 | `password-reset-no-connection` | `76fcc439c923` | Q347 | Re-cut in code |
| 08 | `slow-sign-in-way-on` | `81031426f5a4` | Q347 | Unchanged file |
| 09 | `sign-in-storage-refused` | `70837128e33a` | Q347, Q356 | Re-cut in code; every changed app and test line is as before |
| 10 | `weekly-path-no-class-words` | `38e36aeff226` | Q222 | Ledger record joined |
| 11 | `bell-times-not-in-use` | `5759e347f924` | Q347 | Re-cut in code |
| 12 | `new-view-no-class-says-why-BAR` | `57e54b3a390c` | Q224 | Unchanged file |
| 13 | `administrator-words-three-sentences` | `6a0317fdd1bb` | Q166, Q170 | Re-cut in code: only three sentences left |
| 14 | `student-record-opens-on-lessons` | `209c73e80028` | O66 | Re-cut in code |
| 15 | `grades-caught-up` | `3ac335cfe6ea` | Q347 | Unchanged file |

The yes to merge is still to be asked. No switch. Website only: no rule, index, function, server write or new callable.

**The button cure is not here.** It comes with the fourth set, as its commit 30.

**Once `launch-trial-other-side/` is under it** (tried, all seventeen files): thirteen of the fifteen apply as they are. Two stop on a ledger record only, none on code:

- 12 on `TeacherWorkspace.jsx.json`
- 13 on `ClassContextBar.jsx.json`

**Changed in the re-cuts:** 07, the import line; 11, the save now goes through `writeSharedSetting`, and the test's stand-in follows it; 13, the button line is gone (`64ce43460` does it) and the three sentences stay; 14, a line beside its import. Nothing a person reads differs from the audited cuts.
