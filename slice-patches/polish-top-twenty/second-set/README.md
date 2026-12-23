# Polish top twenty, second set

What is delivered, and what ran, is in `docs/handoffs/lanes/polish-top-twenty.md`. Base of each: main `5f52032a5`. Every patch waits for the owner's yes. Server functions touched: none.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `demo-plain-words.patch` | 143 | `6a3cad0f69270c0861cf6e1a8dac262fc7cce5ae69f8b430c83aed27b009efc3` | `a2880aa7f6be7b85f809056ac7ff1eaf8c56df0f` |
| `path-coverage-words.patch` | 152, 160 | `7816ec453a4e58aa1c5450044c83859a7d8066158d465889f2864cd0d0a6b75b` | `1b6220a561fc2a8b8e97d4a302426a868eebf4a0` |
| `this-week-for-a-teacher.patch` | 321 | `07ae2d16f93b57487849a254838da079b9fb02a7780263e03660ff9f090a6271` | `8b16e7adb2e85ad865c0f2fd812ed1dca7799e6b` |
| `classes-before-repairs.patch` | 159 | `8ff5ef139263489ee01e5bda7c598bdd5cc8b9ddfe90799da2ecacd8965656e7` | `25022f49f48cdcbfb7bb2461ffaf951235dab2bf` |
| `graded-means-finished.patch` | coordinator's first hour, rank 17 | `3410730305015963d0918ce670f95336e2df8ae713baf8cd5e78e565a4518c5a` | `7605379194d5d955d1c05dec22d6a76ea629ca8f` |

**Words.** Today's words stand beside the proposed ones in each patch's own note (`docs/plans/switch-ledger/notes/polish-top-twenty-*.md`, inside the patch).

**The owner's other choices, not built.** Row 143: show Demo Experience only to the platform administrator (today every teacher sees it); that needs `src/TeacherSidebar.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, the integrator's to clear. Row 159: move the repairs to a page of their own.

**Two existing tests changed**, both in `path-coverage-words`, words only: `teacherScreensAccessibility.test.mjs` finds the table by its name, and `pathReleaseV2AdminWiring.test.mjs` finds the folded section by its title. What each protects is as before.

## Beside the other lanes' patches

`git apply --3way` on main, both orders. "Record only": the one conflict is the switch ledger's record of the shared file; keep both entries. Tried before the last small change to `this-week-for-a-teacher` and `path-coverage-words`, which touched only their own new lines.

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
