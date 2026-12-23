# Review / Edit Setup holds what student work stands on

Audit eight's fault, "Found on main".

- **Base:** `main` `44403d0d1fe9`
- **Patch:** `setup-edit-guard.patch`, sha256 `f29979c737176ff2607ba1f053fa8f9a92c173dcdcf1ba0386154d61e1bd80d1`, resulting tree `f6ab9c662382`
- **Owner's yes needed:** the new words, listed on `docs/handoffs/lanes/grades-6-8-tools.md`. No switch.
- **What it does, its limits and its reads:** `docs/plans/switch-ledger/notes/setup-edit-guard.md`, inside the patch

**Reproduced on `5f52032a5c5c`.** The new walk, run on the unpatched code, stored a new calculator rule on a lesson a student had worked in, and the screen said nothing.

**One thing to know when auditing.** Giving the old check the grades would not have been a fix. It compared the stored lesson with the reviewed copy, which the review fills in. Of the 56 lessons in `teacher-import-jsons` that open in the review, 49 would have been refused for a new title alone. The patch compares with the same review untouched: 0 of 56 are refused.

**Checks.**

- Faults planted: 10 of 10 make a unit test fail. The walk was also run on 5 of them: 4 fail it, and one (comparing with the stored copy) does not, because the walk's lesson is not one of the 49. One fault, key order, passed the first version of the unit test; a case was added for it.
- `setupGuardJourneys.mjs`: passes on desktop and phone, and is in the workflow. `practicePassSwitchJourneys` and `dol2ReviewHonorsJourneys` pass. The faults and these two walks ran on `5f52032a5c5c`, before the recut; the new walk ran again after it.
- Three standing tests quoted the old code and now hold the new code to the same rule.
- First load against `44403d0d1`: teacher's Home about +54 compressed bytes (96 raw), within the baseline. The student's Home gains no code.
- Lint has no errors, the build passes, and the switch ledger exits 0.

**Full test run:** in progress; the result is added here when it finishes.
