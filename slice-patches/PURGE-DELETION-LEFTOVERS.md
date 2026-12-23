# PURGE-DELETION-LEFTOVERS.patch: what the student deletion leaves behind

On main `dc8f618d2`. sha256 `e0855dabe621ebe3d1fa6e48b38dae094dbb07141b57fd4dba1fd0e954724b22`; applied to main it gives tree `3440c7fa0ce0750e09f26a0b16062d007bc0a7bd`. Emulator and made-up data only. Not part of the preview: it is kept here for the audits. **It contains `PURGE-SHARED-RECORDS.patch`, already audited: take this one instead of it, not after it.**

The student deletion leaves some Live Challenge and sync records behind. This clears them, for one student deleted from the app and for a purge alike (they run the same code), and shows the plan, the run and the check agree. `--verify` now matches whole ids only, and also looks for the planned students' first and last names, which it never prints.

| Check | Result |
| --- | --- |
| Student deletion suite | 64 of 64 |
| Student purge suite | 42 of 42 |
| Outside ids, account merge, deleted-student link | 11, 14 and 20, all pass |
| The new tests on main without the patch | all red |
| Switch ledger, lint | 0, 0 |

Not decided here: whether an administrators' audit entry may keep a deleted student's id by default. Today, and with this patch, it is kept and counted as kept; it is replaced by the deletion's receipt number when the kept records are asked for.

Make a new plan after this lands. A plan made before it is short.
