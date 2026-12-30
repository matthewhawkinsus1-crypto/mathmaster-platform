# Row 55 over the integrator's trial, adding nothing to the first load

The fifteen patches of row 55 and one more, 00, to go on after the trial. Cut again on 30 December so that no page's first load grows.

- **Base:** `claude/lane-after-release-set` at `d84b42b9a5e7bb441d4e40fc95458497e3290438`, then its `slice-patches/launch-trial-other-side/` 02 to 32, without 26 and 27 (01 is on the line). Tree `57992107ffcf11e1ed9a727b4e12bca005d0d482`.
- **End tree:** `9135e31b5918bd8e630cd4afea2f21a19e114d80`. `git apply --index` each file in name order. Checksums: `SHA256SUMS`.
- **The same files as before:** 01 to 06, 10, 11, 14, 15. **Ledger records only:** 12, 13. **Code changed:** 07 (it sits on 00; its own lines are the same), 08, 09. **New:** 00.

## First load

`slice-patches/first-load-bytes/measure.mjs`, compressed bytes, against the trial alone (133,820 / 628,908 / 758,421):

| After patch | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| 00 | -409 | -405 | -405 |
| 07 | -362 | -358 | -357 |
| 08 | -296 | -292 | -291 |
| 09 | -192 | -189 | -188 |
| 11 | -192 | -188 | -71 |
| 12 | -192 | -188 | -44 |
| **15, the whole set** | **-192** | **-189** | **-70** |

**Without 00 the set would still add about 215 bytes on sign-in and the student Home and 335 on the teacher Home** (by subtraction). Loading a piece late is not free: the line that fetches it stays in the first load, 45 to 70 bytes each. The new words and code of 08 and 09 do load late now, and still cost 66 and 104 bytes. So 00 moves out something that was there already and that most people never see.

**The teacher Home's extra** was patch 11 (+118) and patch 12 (+28), with 13 giving back 25. Patch 11's words load only when Save is pressed. Holding an `import()` puts its file, `classSettingsControls.js`, in another of the teacher's joined files, and that costs the bytes. It is left as it was.

## What changed

- **00, new.** "Connect your account" and "Your account is not added yet" move from `LoginScreen.jsx` to `src/auth/AccountNotConnected.jsx`, loaded when shown. The same words, boxes and buttons. **One difference:** the panel under the title comes a moment after it, once its file arrives. If the file does not arrive, the app's own page for a late screen shows: "MathMaster was just updated" with a button, or, with no connection, "MathMaster could not load this screen".
- **08.** "This is taking longer than usual." and "Try again" are in `src/app/shell/SlowSignIn.jsx`, fetched as the wait begins. If the file does not arrive, the wait stands as it does today, without them.
- **09.** The stand-in for a refused storage, and its sentence, are fetched only by a browser that refuses storage, before the page opens. If the file does not arrive, the page opens as it does today.
- No sentence is changed. The baseline is not raised.

## Checked

Ledger in one step from the trial 0, order test 0 after each patch, lint 0. **Still running at 09:40 UTC:** near tests, the whole suite, the sign-in walk on the sealed rig, and audit three's read. Not ready to take until this line says so.
