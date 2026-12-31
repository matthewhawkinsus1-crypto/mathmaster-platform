# Track 8, lane C: the live day, TEAMS, Families and Setup on a phone

Base: `afc3f8d442e6` (tree `55914f0884f7`) plus lane A's `on-the-line-afc3f8d44/` 01 to 05, end tree `da09958ff70c`. `git am` in number order. OFF: `TEACHER_PHONE_LAYOUT` is false. Full sha256 in `SHA256SUMS`. **None is READY: the audit of these cuts is owed.** Whole suites green on C7's tree; running on C8's, then on LC5's.

| File | sha256 | Tree after | What | To turn on, the owner's |
| --- | --- | --- | --- | --- |
| `C1-FILES` | `cf9a926cabcb` | `560838ea2ddc` | Files (CSV), shorter; the export bar clear of the foot; the chosen class kept in sight | PH1, LC3 |
| `C3-CLASS-PAGE` | `422d343d0f7d` | `95d30e396052` | the Class page | PH1, LC4 |
| `C4-ATTENDANCE-CONDUCT` | `4d501c6447a2` | `9491f95c6e8b` | Attendance and Conduct | PH1, LC4 |
| `C5-LIVE-CHALLENGE` | `ce9693357b09` | `5290298a50a0` | Live Challenge, the teacher's form and console | PH1, LC4 |
| `C6-TEAMS` | `6f6852baa280` | `5795185768ce` | the other five TEAMS tabs | PH1, LC4 |
| `C7-SETUP-AND-FAMILIES` | `67877eb4b3cd` | `85bd9dc50510` | Schedule's courses, Class settings, Accounts; Families | PH1, LC4 |
| `C8-LIVE-ROOM-NOT-BEFORE-THE-INTEGRATOR` | `a892d49750c0` | `de76a63980e9` | the Live room, the class first | PH1, LC1, **and the integrator's word** |

**C8 waits for the integrator:** it changes `src/components/teacher/next/NewTeacherHome.jsx` and `src/TeacherHome.jsx`, both folded out while off. C1 to C7 stand without it; what is lost is the Live room's phone layout, nothing else. There is no C2: it was cut again as C8.

## The separate fix, NOT APPLIED

`LC5-TWO-FAULTS-NOT-APPLIED.patch`, sha256 `1f00bab474c1`. **No switch: it acts for every teacher in the new view, so it waits for the owner (LC5).** It is on its own: on `afc3f8d44` alone its tree is `d13fd5257e6d`. It applies before or after C1 to C8 (after C8: `7c72b20d575b`), and also on the launch line at `166a12379`, where nothing was run. **On the fourth step's end, tree `d2941fbe7e47`** (rebuilt here from the integrator's files 34 to 61, equal): it applies unchanged, tree after `547c9fe29bd0`.

## Withdrawn

`e8bf16a56eb2` (C1), `9a91297557f7` (C2), `97051f76b9dc` (C3), `08615625cbfa` (C4), `f3a26f44c2f7` (C5), `d5761437c6d9` (C6), `65c14638bec1` and `ae06942a2a35` (C7).

## Schedule at 601 wide

Not the base's to the pixel: 56 of 1,154,521 pixels differ, by at most 2 shades in 255. Two pictures with the switch off differ from each other by as much. Every element's place, size and colour is the same.

**Joins:** each piece edits the list in `phoneLayouts.js` and its ledger record; lane B's do too.
**Browser checks are in no CI job yet;** they wait for the one last WORKFLOW file for lanes A, B and C.
Pictures: `pictures/`. In the before-and-after pictures of C1 to C8 the letters differ a little: "before" was drawn in this machine's fonts, "after" in CI's.
