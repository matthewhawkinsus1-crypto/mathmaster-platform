# Track 8, lane C: the live day, TEAMS, Families and Setup on a phone

Base: `afc3f8d442e6` (tree `55914f0884f7`) plus lane A's `on-the-line-afc3f8d44/` 01 to 05, end tree `da09958ff70c`. `git am` in number order. OFF: `TEACHER_PHONE_LAYOUT` is false. sha256 in `SHA256SUMS`. **None is READY: the audit and the whole suite are owed.**

| File | sha256 | Tree after | What | To turn on, the owner's |
| --- | --- | --- | --- | --- |
| `C1-FILES` | `e8bf16a56eb2` | `7305d5ff131c` | Files (CSV), shorter; the export bar clear of the foot | PH1, LC3 |
| `C2-LIVE-ROOM` | `9a91297557f7` | `2122ceefcc98` | the Live room: the class first, then the lesson controls | PH1, LC1 |
| `C3-CLASS-PAGE` | `97051f76b9dc` | `616edc6f2e40` | the Class page: "View Grades" beside each name | PH1, LC4 |
| `C4-ATTENDANCE-CONDUCT` | `08615625cbfa` | `6e4a5c4c402c` | Attendance and Conduct: about twice the students on a screen | PH1, LC4 |
| `C5-LIVE-CHALLENGE` | `f3a26f44c2f7` | `2ab4da5b38c1` | Live Challenge, the teacher's form and console | PH1, LC4 |
| `C6-TEAMS` | `d5761437c6d9` | `a011f661f6b9` | the five TEAMS tabs with a linked class | PH1, LC4 |
| `C7-SETUP-AND-FAMILIES` | `ae06942a2a35` | `6757cbdc9c67` | Schedule's courses, Class settings, Accounts; Families' three tabs | PH1, LC4 |

**C7's first cut, `65c14638bec1`, is withdrawn:** once fetched, its sheet changed four other pages by a few pixels (To review, Class grid, Sync, Files).

**Joins:** each piece edits the list in `phoneLayouts.js` and its ledger record; lane B's will too.
**Browser checks are in no CI job yet;** they wait for the one last WORKFLOW file for lanes A, B and C.
Pictures: `pictures/`. In the before-and-after of the Class page, Attendance and Conduct the letters differ a little: the first row was drawn in this machine's fonts, the second in CI's.
