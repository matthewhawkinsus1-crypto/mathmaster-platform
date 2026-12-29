# Grade Export without the sync (T7), its own patch

**The owner said yes to HT1 and HT2** (29 December 2026, 20:59 UTC, on the lanes lead's board under OWNER'S ANSWERS): the words and the building. Not a merge, not a release, not turning the switch on; each of those is asked by number. Off as shipped, behind the same switch and the same one function (`toolsOfDistrict`). The audit's word: TAKE once the owner says yes; it would rather read "in your gradebook" and "These files" than "in Gradebook" and "Gradebook files", which were written before this patch. **Not READY:** the whole suite and the browser jobs are to run.

**The patch is `../3-GRADE-EXPORT-WITHOUT-THE-SYNC.patch`,** on base `c7d76ab2144f` after files 1 and 2. The integrator's district-ID patch (Q681) is already in that base (`4f978af2d`). It no longer sits on row 59's file 0060.

## What it shares with file 0060 (track 3), for whoever joins them

- **`src/components/teacher/GradeTransferCenter.jsx`:** both change it, in different places, and both apply in either order. 0060 adds one import after `useGradeTransferUnits` and changes the "Held back, excused or needing review" line of `ExportRow`. This patch adds one import after `districtScreenOn`, and changes the three constants above `ExportRow`, `syncClasses`, and the "In TEAMS" row of the review.
- **`docs/plans/switch-ledger/src/components/teacher/GradeTransferCenter.jsx.json`: the only clash, and 0060 has it with the new base already,** without this patch, because the district-ID patch wrote in the same place. 0060 has to be cut again on `c7d76ab2144f` for that one file. After it is, this patch meets it in the same record: whichever lands second needs the record joined. Keep every entry of both, sorted by `key`, one to a line, a comma after all but the last; then run the ledger once.
- Nothing else: 0060's other files (`transferReasonWords.js`, its test, its note, `teacherSurfaceStudentIdentity.test.mjs`) are not touched here.

## What a district without the sync sees

- No "Automatic TEAMS sync", in either view.
- "Final grades as CSV files", and "Gradebook" where it said TEAMS. Both were written already for such a district and never reached.
- After a corrected ID: "export again so **your gradebook** gets their grades" (new words).
- In the review before a download, no row about "Overwrite existing grades?": that is TEAMS's own question.

## Shown

- Switch off, all 784 built files are the base's, byte for byte.
- `hideSwitchedOffGradeExport.test.mjs` draws the screen in four views: off and on are the same for the current district; no TEAMS anywhere in it, titles and labels too, for another. The review before a download is held by source only.
- Ledger and near tests: in `../README.md`.
- **One expectation changed**, being what this patch changes: `tests/platform/gradeExportDistrict.test.mjs:95`, `const EXPORT_WORDS = gradeExportWords();` is now `let EXPORT_WORDS = gradeExportWords();`.

## Not changed, for the lead

**The files themselves.** Another district's download is still laid out as the current district's gradebook imports it, and its MANIFEST.txt still says whether to answer YES to "Overwrite existing grades?". The platform has a plain layout for such a district; choosing it changes what is in a file, not what a screen says.
