# NEW-COURSES-LIVE-TITLES: delivery note

The two things audit eight asked for on COURSES-FIRST-LOAD, owed before `NEW_COURSES` goes on. Behind that switch, which ships **off**.

- **Base:** `5e97bb539adf5d45db1eda81634cda1f73aa4b34` (the head of PRECALCULUS-F-UNIT-CIRCLE), tree `4274f311e60d04a30767877f818a0becb9cb1b7c`.
- **Patch:** `slice-patches/NEW-COURSES-LIVE-TITLES.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `eba5131be4ee01213a51ebd4e4a6833e23d1f5ce`; **tree:** `ef6f8e5e95214b91dae18b5c678e477f9fc5df88`.
- **sha256:** `c40a8a6258518ce58f65466a6780999016f5281f712e79a6351d637b24f498b8`.

1. **A skill's title could stay blank.** `getSkillGraph` copied each standard's sentence into a list kept for the life of the page. Built before the sentences arrived, it stayed blank. Now a title that is not here yet is read when it is asked for. A new test builds the graph first, in a process of its own with the browser's version of the standards, waits for the sentences and reads the titles again.
2. **Nothing failed if App was mounted anew when the sentences arrive.** `tests/browser/newCourseStandardsApp.mjs` now opens the whole app as a student, on My Math Path, puts the keyboard on a button and lets the sentences arrive. All 177 elements stay and so does the keyboard. It is audit eight's own check, on the teacher-workflow harness, with a config that turns the courses on. The pictures job of `new-courses-browser.yml` runs it on a server of its own, about a minute more.

| Check | Result |
|---|---|
| Each check with its fault planted | red; red, 174 of 177 elements replaced |
| `newCourseStandards.mjs`, beside the new one | pass |
| Off build | all 783 files the same but Vite's own manifest |
| Full platform suite | 22,317 tests, 22,315 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

It changes no verdict.
