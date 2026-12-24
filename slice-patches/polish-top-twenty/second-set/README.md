# Polish top twenty, second set

What is delivered, and what ran, is in `docs/handoffs/lanes/polish-top-twenty.md`. Base: main `06dfdc16382a` for `path-coverage-words` and `graded-means-finished`, main `44403d0d1fe9` for the other three, but `classes-before-repairs`, recut on main `480698680928`, and `this-week-for-a-teacher`, recut on main `498674247c56`. Every patch waits for the owner's yes. Server functions touched: none.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `demo-plain-words.patch` | 143 | `f189fbb909dcec73d4f4071c4d95d706ec5bb4eaa35f996d20ed472e7dda3317` | `d503f762bce38092db9dc669c2fe654e4bc43c6c` |
| `path-coverage-words.patch` | 152, 160 | `8be2387f0bdaa5ee504b2540aebecaa258b7579eb2232b5a514ba0d41a6f3b5d` | `f23103209803d98bcb74ca5b793b044a19d6693d` |
| `this-week-for-a-teacher.patch` | 321 | `b8caddb4652215ee2db6c5b175c03752352f47bc17d30b64c7a52b6417e743cb` | `34bba226a7420f84c35ca7111955fccfa121dce6` |
| `classes-before-repairs.patch` | 159 | `6d8cbf8fd7adef5dce68a01cd44f92b9f965d34f7fe65f361a688a69efc457f3`, cut for main `45f9341d7e24`, the ledger record only | `d0311654cd4a25449517851906c6c9bb821009bd` |
| `graded-means-finished.patch` | coordinator's first hour, rank 17 | `24e3a52fd64f9f26a2b0c356d32d7c0ed045bdd734cf499a2329e842e6f8fded`, cut for main `45f9341d7e24`, the ledger record only | `8e83b42ee83c7e7a3e321d0f6cbeaf7dc5ef06ad` |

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
