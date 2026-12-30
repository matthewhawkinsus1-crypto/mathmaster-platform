# Row 55 over the integrator's trial, adding nothing to the first load

The fifteen patches of row 55 and one more, 00, to go on after the trial. Cut again on 30 December so that no page's first load grows.

- **Base:** `claude/lane-after-release-set` at `d84b42b9a5e7bb441d4e40fc95458497e3290438`, then its `slice-patches/launch-trial-other-side/` 02 to 32, without 26 and 27 (01 is on the line). Tree `57992107ffcf11e1ed9a727b4e12bca005d0d482`.
- **End tree:** `87405f6fc564d6db3d8c5e3b218348f95e67e1c1`. `git apply --index` each file in name order. Checksums: `SHA256SUMS`.
- **The same files as before:** 01 to 06, 08, 10, 11, 14, 15. **Ledger records only:** 12, 13. **Code changed:** 07 (it sits on 00; its own lines are the same) and 09. **New:** 00.

## First load

`slice-patches/first-load-bytes/measure.mjs`, compressed bytes, against the trial alone (133,820 / 628,908 / 758,421):

| After patch | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| 00 | -409 | -405 | -405 |
| 07 | -362 | -358 | -357 |
| 08 | -246 | -242 | -241 |
| 09 | -144 | -141 | -140 |
| 11 | -144 | -140 | -23 |
| 12 | -144 | -140 | +4 |
| **15, the whole set** | **-144** | **-140** | **-21** |

**It is zero or less as a set, not piece by piece.** By subtraction, 04 to 07 cost 47 bytes, 08 costs 116, 09 costs 102, 11 costs 117 and 12 costs 27 on the teacher Home. Take the set whole: stopped after 12, the teacher Home is 4 bytes over, and 13 takes that back. **Without 00 the set would add about 265 bytes on sign-in and the student Home and 384 on the teacher Home.** 00 pays for the rest by moving out something that was there already and that most people never see.

**Loading late is not free, and does not suit every piece.** The line that fetches a late file stays in the first load, 45 to 70 bytes each. 08 was tried as a late file and put back: "Finishing sign in…" shows for a moment on every page open, so every browser fetched it, where this measure does not look. Kept in, it also works when the connection drops during the wait.

**The teacher Home's extra** (the 122 in the lead's question) was patch 11 (+118) and patch 12 (+28), with 13 giving back 25. Patch 11's words load only when Save is pressed. Holding an `import()` puts its file, `classSettingsControls.js`, in another of the teacher's joined files, and that costs the bytes. It is left as it was.

## What changed

- **00, new.** "Connect your account" and "Your account is not added yet" move from `LoginScreen.jsx` to `src/auth/AccountNotConnected.jsx`, loaded when shown. The same words, boxes and buttons. **One difference:** the panel under the title comes a moment after it, once its file arrives. If the file does not arrive, the app's own page for a late screen shows: "MathMaster was just updated" with a button, or, with no connection, "MathMaster could not load this screen".
- **09.** The stand-in for a refused storage, and its sentence, are fetched only by a browser that refuses storage, before the page opens. If the file does not arrive, the page opens as it does today.
- No sentence is changed. The baseline is not raised.

## Checked

Ledger in one step from the trial 0, order test 0 after each patch, lint 0. **Sign-in walk on the sealed rig (proved), on this tree: 102 of 102**, the 91 as before and 11 new: which late files a browser fetches, the stand-in's file missing, and the two not-connected screens up to a student connecting with ID, code and PIN. **Still running:** the whole suite and audit three's read. Not ready to take until this line says so.
