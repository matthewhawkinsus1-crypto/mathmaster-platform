# Lane: restroom pass

Branch `claude/lane-restroom-pass`, cut from the spine `claude/district-platform-phase2` at `311c8132`. Lead: the district-platform lead session.

**Design only.** No app code, functions, rules, indexes, tests or build configuration. The owner said: "a design document with screen pictures and the list of records, for my review. No code until I approve it."

It builds on pull request #775 (`docs/plans/2026-12-10-restroom-pass-design.md` on `claude/restroom-pass-design-20261210`, head `530638e6`). #775 was read and not changed or commented on.

## Done

- `docs/plans/2026-12-16-restroom-pass-district-design.md`:
  - a plain summary;
  - screen pictures;
  - the list of records, with who writes and reads each and how its district is stamped at first write;
  - the neutral pass record and the `hallPass` connector slot;
  - the switch per district and per school, core now and paid by a setting, and its ledger row;
  - visibility for the five audiences, small-number protection and sharing;
  - retention as a per-district setting, deletion with the student and the district;
  - the named list of server functions;
  - the rules change in words;
  - the first-load proof;
  - the build plan;
  - the open questions.
- `docs/plans/assets/restroom-pass/`: 11 static mock-up pages and `mock.css`, loaded by nothing in the app, and 33 pictures, each page at 1366 × 768, 1440 × 900 and 390 × 844. Every picture was looked at before committing. Overflow and cut-off text found on the phone were fixed: the class picker, the label over the navigation, and the full-length admin pages. Made-up names only.

## Owed

Nothing until the owner answers. Then, on his yes to the function list and the plan, step 1 of section 12 as its own slice.

## Open questions for the owner

These are in section 13 of the design.

**From #775, not answered** (the design keeps #775's recommended defaults):
1. Emergencies.
2. Numbers-only line.
3. The nudge.
4. The weekly limit.
5. Pausing.
6. Pattern evidence.

Also not answered: 9 to 23.

**New:**
- N1: stamping (`stampNewWrites`) must be on before the pass is on anywhere, the January pilot included.
- N2: there is no school administrator role (the roles design says "no campus admin in version 1").
- N3: classes do not yet carry a school, so per school is "all" or "none" for now.
- N4: no browser read of pass records for the root administrator.
- N5: the summer delete date, recommended July 1.
- N6: names for district administrators: a setting, off.
- N7: log every administrator view.
- N8: how long a share can last.
- N9: #775's Securly rule ("one pass system per district").
- N10: a student's own history list.

## Checks run before push

Run on the tree pushed with the design, with the new files in place and nothing else changed:

- **`npm ci`:** passed.
- **`npm run lint`:** exit 0, warnings only.
- **`npm run test:platform`, the whole suite, which includes every test that reads documents:**
  - **First run:** 17,482 passed, 3 skipped. 335 test files failed for one reason: the backend's own packages (`functions/node_modules`) were not installed in this container ("Cannot find module 'firebase-functions/logger'").
  - **After `npm ci` in `functions/`:** those 335 files were run again, and all 3,847 of their tests passed, 0 failed.

  Neither the design nor the pictures touch anything those tests read.
