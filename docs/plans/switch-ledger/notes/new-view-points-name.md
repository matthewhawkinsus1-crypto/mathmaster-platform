# "+ Points" in the new teacher view names the student (review of a new teacher's first hour, finding 56)

**Three hunks, box d.** No new words. The usual view already did this and is unchanged.

**Before.** "+ Points" beside Gray Ellis opened "Award this student / Name unavailable · ID 910008", on the new Home and on the student's page.

**After.** It opens "Award Gray Ellis". A student with no name on file still opens as "Name unavailable · ID …".

**Why.** The window reads `name`; a roster record keeps first and last names and has no `name`. Both places now hand it over, as the usual view does.

**First load.** 0 bytes. The new Home grows by 7 compressed bytes (12 raw) and the student's page by 26 (69 raw); both load only in the new view.

**Tests.** `tests/platform/newViewAwardNames.test.mjs`; N5 in `tests/browser/teacherWorkflow/studentNameJourneys.mjs`.
