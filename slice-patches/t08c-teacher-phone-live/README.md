# Track 8, lane C: the live day, TEAMS, Families and Setup on a phone

**For after Monday, use the folder `on-monday-a709300a41d6/`:** the same pieces cut again on Monday's end tree, and one new. What follows is the launch line's cut of 31 December.

Base: `afc3f8d442e6` (tree `55914f0884f7`) plus lane A's `on-the-line-afc3f8d44/` 01 to 05, end tree `da09958ff70c`. `git am` in number order. OFF: `TEACHER_PHONE_LAYOUT` is false. Full sha256 in `SHA256SUMS`. **C1 and C3 to C7: READY, switched off** (audit TAKE, whole suites green on C7's tree). **C7C: READY**, tests only. **C8:** audit TAKE, whole suites green; it waits only for the integrator's word. **LC5, Conduct and Restore:** audit TAKE, whole suites green, NOT APPLIED; each waits only for the owner's yes (LC5, CF1, CF2).

| File | sha256 | Tree after | What | To turn on, the owner's |
| --- | --- | --- | --- | --- |
| `C1-FILES` | `cf9a926cabcb` | `560838ea2ddc` | Files (CSV), shorter; the export bar clear of the foot; the chosen class kept in sight | PH1, LC3 |
| `C3-CLASS-PAGE` | `422d343d0f7d` | `95d30e396052` | the Class page | PH1, LC4 |
| `C4-ATTENDANCE-CONDUCT` | `4d501c6447a2` | `9491f95c6e8b` | Attendance and Conduct | PH1, LC4 |
| `C5-LIVE-CHALLENGE` | `ce9693357b09` | `5290298a50a0` | Live Challenge, the teacher's form and console | PH1, LC4 |
| `C6-TEAMS` | `6f6852baa280` | `5795185768ce` | the other five TEAMS tabs | PH1, LC4 |
| `C7-SETUP-AND-FAMILIES` | `67877eb4b3cd` | `85bd9dc50510` | Schedule's courses, Class settings, Accounts; Families | PH1, LC4 |
| `C7B-CHECKS-TESTS-ONLY` | `a013f6c908f3` | `e850f7bf7e9b` | the audit's patch: four browser checks that could not fail, now can. No page changes; C1 to C7 do not wait for it | nothing |
| `C7C-ONE-CLOCK-TESTS-ONLY` | `77fc1316f832` | `01b3812b344c` | three checks went red when the minute turned between the laptop's page and the phone's; both now read one clock. Tests only. Goes on before lane A's WORKFLOW file. C8 applies with or without it (with it: `a76cd8d5423a`) | nothing |
| `C8-LIVE-ROOM-NOT-BEFORE-THE-INTEGRATOR` | `720f564d6b45` | `5bed55130ab3` | the Live room, the class first | PH1, LC1, **and the integrator's word** |

**C8 waits for the integrator:** it changes `src/components/teacher/next/NewTeacherHome.jsx` and `src/TeacherHome.jsx`, both folded out while off. C1 to C7 stand without it; what is lost is the Live room's phone layout, nothing else. There is no C2: it was cut again as C8.

## The separate fix, NOT APPLIED

`LC5-TWO-FAULTS-NOT-APPLIED.patch`, sha256 `1f00bab474c1`. **No switch: it acts for every teacher in the new view, so it waits for the owner (LC5).** It is on its own: on `afc3f8d44` alone its tree is `d13fd5257e6d`. It applies before or after C1 to C8 (after C8: `7c72b20d575b`), and also on the launch line at `166a12379`, where nothing was run. **On the fourth step's end, tree `d2941fbe7e47`** (rebuilt here from the integrator's files 34 to 61, equal): it applies unchanged, tree after `547c9fe29bd0`; its browser check passes there, 22 of 22, and the first load is 133,820 / 629,041 / 758,593, change 0 / 0 / 0.

## Conduct and the class at the top, NOT APPLIED

`CONDUCT-CLASS-NOT-APPLIED.patch`, sha256 `75bf83ade041`. A fault in the app as it runs today, found by the student-polish audit. **No switch: it waits for the owner's yes.** One file of the app, six lines. The same file applies on:

| On | Tree before | Tree after |
| --- | --- | --- |
| **main now, `39c9edb0c258`** | `64c2a6711931` | `21a19b12c34d` |
| main at `06614a7ee2e2` | `20e7f785377b` | `857300c13f35` |
| main before `666581f983f9` | `0d5191cb13bc` | `7099c63d9fae` |
| the fourth step's end | `d2941fbe7e47` | `2883ab2a7710` |
| `afc3f8d442e6` | `55914f0884f7` | `a1b8184d1b52` |
| C8 | `5bed55130ab3` | `af86928ea55a` |

## "Restore a student's saved work" and the class at the top, NOT APPLIED

`RESTORE-CLASS-NOT-APPLIED.patch`, sha256 `841f023182ea`. The same fault in To review's box, the same cure. **No switch: it waits for the owner's yes (CF2).** One file of the app. It stands without Conduct's, or after it:

| On | Tree before | Tree after |
| --- | --- | --- |
| **main now, `39c9edb0c258`** | `64c2a6711931` | `77df135e71c5` |
| main at `06614a7ee2e2` | `20e7f785377b` | `40cf0cd4a26c` |
| the same, after Conduct's | `857300c13f35` | `ef1afa64ed9e` |
| main before `666581f983f9` | `0d5191cb13bc` | `e8cbc8e6764e` |
| the fourth step's end | `d2941fbe7e47` | `c48e6ec6dec7` |
| main, after Conduct's | `7099c63d9fae` | `516f7f97651c` |
| the fourth step's end, after Conduct's | `2883ab2a7710` | `33a572a25a31` |

Its browser check was run by this lane on the old main only; the auditor ran it on the end, over Conduct's.

## Withdrawn

`e8bf16a56eb2` (C1), `9a91297557f7` (C2), `97051f76b9dc` (C3), `08615625cbfa` (C4), `f3a26f44c2f7` (C5), `d5761437c6d9` (C6), `65c14638bec1` and `ae06942a2a35` (C7), `a892d49750c0` (C8: `teacherOfflineNotice.test.mjs` was red on it), `ec6ba908c79c` (Conduct: the same six lines, one test fewer), `4b80bf07282d` (C7C, tests only: it read every time of day as one, so the checks asked less).

## Schedule at 601 wide

Not the base's to the pixel: 56 of 1,154,521 pixels differ, by at most 2 shades in 255. Two pictures with the switch off differ from each other by as much. Every element's place, size and colour is the same.

## On the fourth step's end

On tree `d2941fbe7e47`, after lane A's five from `on-the-line-afc3f8d44/` (`f0a8766036c9`), all apply by `git am` as they are: C1 `e0943bf6487d`, C3 `9caf1a20fed8`, C4 `d7072966bc78`, C5 `186048a9a8ea`, C6 `31be31c4beaa`, C7 `2253a27e27c8`, C7B `82cb396b9312`, C8 `379890efc3ae`. With C7C between them: C7C `07841c3fab48`, C8 `2ad10ce63f15`. Ledger 0 after each, counted from `d2941fbe7e47`; the phone unit tests, `switchLedger` and `teacherOfflineNotice` pass at the end, 27 of 27. No browser check and no whole suite was run there.

**Joins:** each piece edits the list in `phoneLayouts.js` and its ledger record; lane B's do too.
**Browser checks are in no CI job yet;** they wait for the one last WORKFLOW file for lanes A, B and C.
Pictures: `pictures/`. In the before-and-after pictures of C1 to C8 the letters differ a little: "before" was drawn in this machine's fonts, "after" in CI's.
