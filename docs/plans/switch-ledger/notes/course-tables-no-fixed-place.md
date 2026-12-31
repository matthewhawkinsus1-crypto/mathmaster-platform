# Two course questions: the boxes of COURSE-TABLES-NO-FIXED-PLACE

Content only. Every hunk under `functions/seeds/` is box **(d), a fix**.

- **Grade 6, 6.4B, which store costs less per item.** Store A was the cheaper one in every version. The question now has two versions, one for each store, drawn equally often.
- **Grade 7, 7.11B, the candidate table.** The middle candidate was right in every version. The right one is now in any of the three rows, equally often, and the wrong two follow it.

The words do not change; the numbers do. Each family version goes up by one. The family ids do not move, so stored evidence counts as before, and marks already given are not changed.

**What holds it.** `tests/platform/pathTableQuestionsServeTheirTable.test.mjs` works out the right row from the printed numbers over 300 versions of each, and the list of questions with a fixed place now holds no course question.

**Release note.** The course Path release id changes from `course-path-v2-65a44afd38ab611f` to `course-path-v2-e92b856a1bb2b5d6`, if nothing else changes a course bank first. It is written by `npm run release:path:build` into the committed manifest and into the website's own record of the release (`src/platform/path/pathReleaseManifest.generated.js`), so the website, the functions and the path-admin functions are all released before **Publish certified course Path release** is pressed. Against `65a44afd38ab611f` the publish compare reads: added 0, changed 2, unchanged 1,176, superseded 0.
