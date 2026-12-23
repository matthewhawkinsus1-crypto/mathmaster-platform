# Review / Edit Setup holds what student work stands on

Audit eight's fault, "Found on main".

- **Base:** `main` `c9734b4b6bbe`. Recut on 23 December; the code is what was audited.
- **Patch:** `setup-edit-guard.patch`, sha256 `6ba77ae64d7b1f94cf1865cb044b4b4333a2783783d29cce4cb49e5dc04f3868`, resulting tree `e024e3a77cf9`
- **Owner's yes needed:** the new words, listed on `docs/handoffs/lanes/grades-6-8-tools.md`. No switch.
- **What it does, its limits and its reads:** `docs/plans/switch-ledger/notes/setup-edit-guard.md`, inside the patch

**Reproduced on `5f52032a5c5c`.** The new walk, run on the unpatched code, stored a new calculator rule on a lesson a student had worked in, and the screen said nothing.

**One thing to know when auditing.** Giving the old check the grades would not have been a fix. It compared the stored lesson with the reviewed copy, which the review fills in. Of the 56 lessons in `teacher-import-jsons` that open in the review, 49 would have been refused for a new title alone. The patch compares with the same review untouched: 0 of 56 are refused.

**Third cut: a student who has moved.** The integrator ruled that work must be found by the lesson, not by the teacher on the student's record. A teacher's browser may read only that teacher's own students, so the server answers: `getAssignmentEvidenceSummary` gets a second question, `everyStudent`, which says yes or no and names nobody. The delete dialog's own question is unchanged. **This patch now needs Functions and Hosting deployed together.**

**Checks.**

- Faults planted on this cut: 14 of 14 make a unit test fail.
- `studentWorkAnywhere.test.mjs` runs the real callable on a database in memory. Audit eight ran it against the Firestore emulator; this container has none.
- The walk has a new step, G2-moved: the only student with work belongs to another teacher now, and the change is still refused.
- `setupGuardJourneys.mjs`: passes on desktop and phone, and is in the workflow. `practicePassSwitchJourneys` and `dol2ReviewHonorsJourneys` pass. All three walks ran on this cut.
- Three standing tests quoted the old code and now hold the new code to the same rule.
- First load against `44403d0d1`: teacher's Home about +84 compressed bytes, within the baseline. The student's Home gains no code.
- Lint has no errors, the build passes, and the switch ledger exits 0.

**Audit eight: TAKE**, with the owner's yes on the words. It ran the real callable on the Firestore emulator with 301 records and found the moved student.

**For the owner:** a teacher of none of a lesson's classes can no longer add their own class to it here.

**Full test run:** on the earlier base, 22,170 tests, 22,168 passed, 0 failed, 2 skipped, on tree `2633f8b6fa40`. On this one: running.
