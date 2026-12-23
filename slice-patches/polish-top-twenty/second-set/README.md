# Polish top twenty, second set

What is delivered, and what ran, is in `docs/handoffs/lanes/polish-top-twenty.md`. Base of each: main `06dfdc16382a`. Every patch waits for the owner's yes. Server functions touched: none.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `demo-plain-words.patch` | 143 | `8140706f9df8a613c9896664d8e75f81243ff7f39e97b873c0f50f64b79a0e1c` | `0bd789a3d56e3d88cbb1bc057a9a6f820c7812b5` |
| `path-coverage-words.patch` | 152, 160 | `8be2387f0bdaa5ee504b2540aebecaa258b7579eb2232b5a514ba0d41a6f3b5d` | `f23103209803d98bcb74ca5b793b044a19d6693d` |
| `this-week-for-a-teacher.patch` | 321 | `3365d96f2b85f4ae35df5cfb80be8a15b84a1d3613823911d0d49b1cd0d905a7` | `b167b0821eec59d827d3e339d946094db5833b0a` |
| `classes-before-repairs.patch` | 159 | `1ab87f4bfcc5d6997d5fe0760d0538ca06346de2fdb381ac856397841ad4e049` | `7f00710ece904109504e88f72e5ef185376e05d3` |
| `graded-means-finished.patch` | coordinator's first hour, rank 17 | `5652f4fce5b7cf8a7bd362e40bd27914ca0d3bab70a42ec0c8ed59d27777f348` | `2c39e90a92e4fa8b534bb8142a658633e1ceb910` |

**Words.** Today's words stand beside the proposed ones in each patch's own note (`docs/plans/switch-ledger/notes/polish-top-twenty-*.md`, inside the patch).

**The owner's other choices, not built.** Row 143: show Demo Experience only to the platform administrator (today every teacher sees it); that needs `src/TeacherSidebar.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, the integrator's to clear. Row 159: move the repairs to a page of their own.

**Two existing tests changed**, both in `path-coverage-words`, words only: `teacherScreensAccessibility.test.mjs` finds the table by its name, and `pathReleaseV2AdminWiring.test.mjs` finds the folded section by its title. What each protects is as before.

## Beside the other lanes' patches

`git apply --3way` on main `5f52032a5`, both orders; main's changes since then touch none of these files. "Record only": the one conflict is the switch ledger's record of the shared file; keep both entries. Tried before the last small change to `this-week-for-a-teacher` and `path-coverage-words`, which touched only their own new lines.

| Mine | Theirs | Theirs, then mine | Mine, then theirs |
| --- | --- | --- | --- |
| this-week-for-a-teacher | polish-fixes-teacher-data: STUDENT-PROFILE-WORDS.patch | record only | record only |
| classes-before-repairs | first-release-readiness: DEACT.patch | theirs is not on this main | theirs refused, as on main |
| classes-before-repairs | roles-district-admins: A3/S.patch | theirs is not on this main | theirs refused, as on main |
| classes-before-repairs | roles-district-admins: main-0e2ed7cd5/S.patch | theirs is not on this main | theirs refused, as on main |
| classes-before-repairs | roles-district-admins: main-0e2ed7cd5/SA3.patch | theirs is not on this main | theirs refused, as on main |
| classes-before-repairs | roles-district-admins: main-94ba51c2b/S.patch | theirs is not on this main | theirs refused, as on main |
| classes-before-repairs | roles-district-admins: main-94ba51c2b/SA3.patch | theirs is not on this main | theirs refused, as on main |
| graded-means-finished | accessibility-fixes: groups/3-PLAN-SUPPORTS/01-A11Y-M-LARGER-TEXT.patch | theirs is not on this main | theirs refused, as on main |
| graded-means-finished | accessibility-fixes: groups/A11Y-GROUP-3-PLAN-SUPPORTS.patch | theirs is not on this main | theirs refused, as on main |

No other lane's patch was found in the files of `demo-plain-words` or `path-coverage-words`.
