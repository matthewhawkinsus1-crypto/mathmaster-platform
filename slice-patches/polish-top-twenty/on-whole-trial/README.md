# On the END of the whole trial, 30 December

**Take these in place of `../on-trial-folder/`,** which stays published beside them (`1c`, `0377d93df2eb`, fits the trial's first step only). Never both.

Under them: `claude/lane-after-release-set` at `3c48a26ae7`, with every file of `slice-patches/launch-trial-other-side/`, 02 to 61, in its README's order; `pair-off-the-line/` kept off. Tree: `c6e8e9b791d1`. The same files on the README's own tip `6d31bab28` give its end tree, `20f132861af7`; all 69 trees it states from 18 on were matched.

In this order (`git am`, or `git apply --index`):

| # | Patch | sha256 | Tree after | Owner |
| --- | --- | --- | --- | --- |
| 1 | `1d-contacts-on-the-whole-trial.patch` | `d8d4c6695f0054f364f534dc4486ecec7e4ab541bd3fb97e85c0efc467a868f1` | `b412328a94cf` | yes to build, 25 December, group 3; the launch release is being asked |
| 2 | `1d2-Ledger-joined-record-for-1d.patch`, records only; goes with 1 | `58430efc94696dc69e6a5adbb783715bae79dd85db9feb441115d7cde5f2d43a` | `4cfea409787b` | none needed |
| 3 | `2d-row-36-tied-medal.patch` | `6d58f8786d12350be0c21dccdfe1cfc7382d1058f91f6629b627ee1d9b4db8b3` | `5125a5546da3` | yes, 23 December, group 8 |
| 4 | `3d-row-330-progress-brief.patch` | `209e40e54bd481b096d07bfb946562968eb6588400cde27f13256f0a065350d8` | `265c8cc9e82f` | **OWNER-GATED**; last; stands on 1 |

Server functions, rules, indexes, switches: none in any.

## Contacts, `1d`: what is not `1c`

**One join, by hand,** `src/components/teacher/ParentContactCenter.jsx`, just above the component: the visitor set's `centerTitle` and its comment (57r to 57v) and contacts' `Written` and its comment stand one after the other. Both are kept whole; the headings that call `centerTitle()` are the trial's. Every other source file went on with no conflict.

**Three lines of contacts moved, for the first load:**

- `ParentContactCenter.jsx` no longer imports `useToast`. It is handed `toastError` by the workspace. As it stood in `1c` the form pulled a style sheet's name into the list both Homes carry: +5 bytes on student Home on this trial.
- `src/app/teacher/TeacherWorkspace.jsx`: one line, `toastError={toastError}`, beside `onClose`.
- The notice, its words and when it is given are the same.

**Two tests of this lane's own follow that:** `contactRefusedElsewhere.test.mjs` reads the notice where it is now handed in, its pretend page has the root element that `centerTitle` reads, and it has one new test, that the workspace hands the notice in. `contactClosesFollowUp.test.mjs` no longer stands in for `window.alert`. No assertion was taken out or loosened. Turned red, one at a time: the workspace not handing it in; the notice not given; Home reloading over words that are kept.

**Why there is a second file.** Contacts and the visitor set change neighbouring lines. Read from the trial they are two changes, read from the district chain's end they are one, and one set of records cannot say both. So, as the trial does for 45, 49, 57p2 and 57q2, the joined record is a file of its own.

## Rows 34, 35 and 36, `2d`: only the medal is left

The trial's 58 stands. At 1280x720, 1366x768 and 1920x1080, each one-line name and title was drawn with and without its clipping and the pixels compared:

| | Before | With 58 |
| --- | --- | --- |
| Row 34, tails of the podium's names | cut, 45 to 145 pixels a name | whole; at most 5 pixels, at a letter's top |
| Row 34, tail of the game's title | cut, 143 to 146 pixels | whole; at most 2 pixels |
| Row 35, "Round results · championship points" | two lines, one on top of the other | one line |

**So nothing is left of rows 34 and 35, and they are withdrawn,** with their test. Picture: `rows-34-35-before-and-with-58-1366x768.jpg`, before on the left, with 58 on the right.

**Row 36 is untouched by 58** and is all `2d` holds: on a student's own results, "T-1st" broke over two lines in a round medal. Its lines are the audited ones. Picture: `row-36-before-and-after.jpg`, before above. Its test is unchanged.

## Row 330, `3d`

Its source lines are `3c`'s. Only records and places moved.

## Bytes

**First load,** `measure.mjs`, sign-in / student Home / teacher Home, against the whole trial's tree: **0 / +1 / -24** after contacts, and the same after each of the others.
**The +1 is the tool's, not the patch's, and this patch cannot take it away.** For the integrator to rule on.

- Every file of student Home is the same, byte for byte, once file names are masked.
- The tool gives each file a steady name by its source. Two files share the source name `QuestionEngine`, one script and one style sheet, and it numbers them in the order the build lists them, which is by their random letters. The script's letters follow every change to any file it names. Before `Clu8Ybbj`, the style sheet's, the figure is one; after it, one byte more.
- **Proof with no contacts in it:** the trial's own tree, one word of the Parent Contacts screen changed for another of the same length ("All classes" to "Every classes", then to "Whole classes"). First word: 0 on student Home. Second word: +1.

| Build | Script's letters | Student Home |
| --- | --- | --- |
| The trial | `BPRJ3Opi`, before | 629,041 |
| The trial, "Every" | `CitFQq7r`, before | 629,041 (0) |
| The trial, "Whole" | `DR1_baIY`, after | 629,042 (+1) |
| With these patches | `D1EPnqBp`, after | 629,042 (+1) |
| With these patches, the one line moved up (tried once, not taken) | `DyG97d_b`, after | 629,042 (+1) |

Another change to any late screen may turn it back to 0, or turn a patch that is 0 today to +1.

**Really fetched,** gzip, `../on-trial-folder/count/count.mjs`, the harness built as production, sealed rig "proved", 30 s after opening, whole trial against the tree after 3:

| | Before | After | Files more than before |
| --- | --- | --- | --- |
| Sign-in | 1,232,291 | 1,232,324 | none |
| Student Home | 2,398,360 | 2,398,426 | none |
| Teacher Home, usual view | 2,397,361 | 2,398,478 (+1,117) | `ParentFollowUpRows.js` |
| Teacher Home, new view | 2,390,935 | 2,392,133 (+1,198) | `ParentFollowUpRows.js` |

File names are not held still here, so a figure moves by up to about 250 bytes with no change of content. 

**The +1,117 and +1,198 are late-loaded and contacts only.** Most of it (about 955 bytes) is `ParentFollowUpRows.js`, the rows of the Parent Follow-Up list; the rest is small growth and file names in files already fetched. The rows are fetched while the page is idle, after Home is drawn. Not first load.
**There is no "contacts off":** contacts has no switch, as the owner's yes was to a change with none. The file is fetched for every teacher whose Home opens, with a follow-up waiting or not. Fetching it only when one is waiting was tried on `1c` and not taken: `../on-trial-folder/README.md`.

## Ran

- Switch ledger. From the district chain's end `9c9f13f819e7`: the trial alone exit 0, and exit 0 after 2, 3 and 4; after 1 alone it needs 2. From the patch under it: 1, 3 and 4 exit 0; **2 exits 1**, measured from 1 alone and also from the trial's own end, because its record is for two hunks that only join when read from the chain's end. So 1 and 2 land together, and the measure that counts is the one from the chain's end.
- Near tests, 167 files, 1,891 tests: 1,890 passed; the one red was this lane's own pretend page, mended as above and green since (23 of 23 in the two files).
- Whole suite on the last tree `265c8cc9e82f`: 26,205 tests, 26,203 passed, 0 failed, 2 skipped. `tests/tools`: 2,174 of 2,174.
- Audit two, 17:51 UTC: 1, 2 and 3 CONFIRMED, TAKE once the suite and the browser jobs are green; 4 CONFIRMED, still for the owner's yes. Its page: `4d0529b06b`.
- Browser jobs on `5125a5546da3` (after 1, 2 and 3), CI's fonts: 9 asked, 9 ran, 9 passed, 18:42 UTC. Seven open contacts (`real-rules-browser`, `teacher`, `teacher-case-review`, `polish-screens`, `polish-screens-2`, `teacher-new-view`, `pass3-student-journeys`), two are for row 36 (`live-challenge-option-b/browser`, `pass3-live-challenge-shell`). Not run on the tree after 4.
- **Nothing is owed by this lane.** Open: the integrator's ruling on the tool's +1; the owner's word on contacts in a launch release, and on 4.
