# Classroom checkpoint jobs (pull request E)

Thirty hunks in four files, each box d (a fix): decision 63 (the lead's), the audit's items 10 and 11. Why each has its box, and the tests that hold it. Both fixes act with every switch off.

**Item 10: one refused assignment no longer stops the pass.** The two checkpoint schedulers walk every linked assignment and queue the Google Classroom pushes each one owes. Before, one assignment whose checkpoint state was refused, or whose write failed, threw and ended the whole pass, so every assignment after it waited for the next run. Now that assignment is set aside, the others are checkpointed, and the run fails at the end naming each one set aside (`failIfAnyRefused`).

**Item 11: a class's pushes and its state land together.** Before, the scheduler queued a class's pushes and then wrote its checkpoint state as a separate write. A run cut off between the two queued the pushes again next time. Now the queue entries and the state are written in one transaction (`enqueueClassroomPushesWithState`). A class over 499 students, too many for one transaction, keeps the old order: queued first, then its state.

**The files.**
- **`functions/classroomFunctions.js`, 13 hunks:** the whole-assignment scheduler (`queueClassroomGradeCheckpoints`). Its other seven hunks are first-sign-in work and belong to L.
- **`functions/classroomSectionEntry.js`, 10 hunks:** the section scheduler, changed the same way. The `walkDistrict` pass-throughs inside these hunks are unchanged wiring from `main`: they do nothing while `scopeJobWalks` is off.
- **`functions/lib/classroomCheckpointScan.js`, 2 hunks:** `failIfAnyRefused`.
- **`functions/lib/classroomPushQueue.js`, 5 hunks:** `enqueueClassroomPushesWithState`, sharing `entriesFor` with `enqueueClassroomPushes`, whose entries are unchanged. One more raw hunk in this file is a stamp line the ledger strips before diffing; it is part of the same change.

**Tests.**
- `tests/platform/classroomCheckpointScans.test.mjs`, for each scheduler ("whole-assignment" and "section"):
  - "a state stored as another district's is refused alone; the others are checkpointed and the run fails naming it";
  - "a run cut off at the state's write leaves no push queued";
  - "a class over 499 students is queued before its state, as before".
- `tests/platform/classroomPushPacing.test.mjs`, `districtStamping.test.mjs` and `districtStampStoredUnmerged.test.mjs` hold the queue's entries and their district stamp as they were. The fakes that let these tests run are `helpers/checkpointSchedulerFirestore.mjs` and `helpers/sectionPassbackHarness.mjs`.
