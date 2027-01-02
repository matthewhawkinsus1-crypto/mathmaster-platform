# Audit of track 7: set-up codes, one switch per district

By track 4's auditor, on the lanes lead's word. The lane: `claude/lane-t07-setup-codes`. Newest first.

## 2027-01-02, 03:28 UTC: THE SECOND SET, ON THE LAUNCH LINE'S TIP

Base `b27256ecaeb3`, folder `slice-patches/set-up-codes-by-district-2/`. All five patches rebuilt, each tree the lane's, ending at `13ad8498a15f`.

- **04: NOT YET, detail with the owner.** `5f0b5db03223`, tree `27fc5e7cf25b`. I read its server side.
- **01, 02, 03, 05 and 04's sign-in page:** read by track 7's own auditor. No verdict from me on this base.

The verdict below is for the first set, on `ad2e1ba374aa`, and stands for it.

## 2026-12-30, 19:15 UTC: TAKE, nothing owed

**Read:** `910b1fe66cd6`, base `ad2e1ba374aa` (tree `e0e6a530627c`). Each tree rebuilt from the files and equal to the lane's. All three also apply on the launch line's tip `694dccb80`.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| 01 whether a district uses set-up codes | `f2bc65c773f3f39275bb8d3570a5a48e80a6644913e6a04423d4a68768d2a128` | `d907d1d862d9` |
| 02 class code count (detail with the owner) | `21b3160bec77fb02382922ad0b1a399a74175c8a79b5602ddfc36645976d2278` | `4cd2dd47d926` |
| 03 by district, off | `29134d5e23d60f1027531cd602f4c5758180f97c4090cc60418d7052dd1b65d8` | `3475e12cbd14` |

02 and 03 wait for the integrator's go-ahead on three server files. This is the third cut; what the earlier ones owed went by message, and is done.

| Check | Result |
| --- | --- |
| Switch off: built site, base against end tree | the same, byte for byte, 830 files |
| First load, sign-in / student Home / teacher Home | 138,273 / 663,035 / 789,202, before and after |
| Switch on, three made-up settings side by side | each district's setting changes only its own |
| My own 28 breaks | 28 red, one of them by a test added in this cut |
| First sign-in, on the emulators | 120 pass, 0 fail (on `56161b74e29a`) |
| Callable isolation 5, callable boundaries 168, readiness 14 | all pass (on `56161b74e29a`) |
| The changed emulator and unit test files, on the end tree | 46 pass, 0 fail |
| `switchLedger.test.mjs`, on the end tree | 14 pass, 0 fail |
| Switch ledger against main | the base's own open items (4 without a box, 8 gone), none added |

`56161b74e29a` differs from the end tree by four lines of one emulator test file.

**The long runs, ended since, on `56161b74e29a`:** whole unit suite 25,567 of 25,569 pass, none red, 2 skipped (they need an emulator); one file of it was stopped by this machine for want of memory and passes 6 of 6 alone. `tests/tools` 2,165 of 2,165. Export and purge 6, two-district rehearsal 28, all pass.

**Not run by me:** browser jobs, and the other emulator suites the lane names.
