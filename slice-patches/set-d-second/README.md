# Set D on the second joined set: Gate Rider, every switch off (Q543, row 16)

**For a base with #1015 in it take `../set-d-third/`: this folder's first file does not apply there.**

One series of 17 commits, one file each (`git am slice-patches/set-d-second/*.patch`). It takes the place of `../set-d/`, which does not build on this base.

- **Base:** `28507a81623173748716a248d06902c7a150eeb3`, the head of `claude/pr-second-set-25-december` (#1014), tree `5510b7af0109bc653eae683e6c0126a1402ef6c9`.
- **End tree:** `a198236798d2a1ed795e1e67c00616057187a3d5`. #1014's head has since moved to `a76f6c2ec6d0`, seven lines in one browser check: the same files apply, end tree `65e516dceda9…` (audit one's figure).
- **Audit one: TAKE AS A WHOLE** (22:21 UTC, 25 December), ready with the browser jobs below.
- **Owner's yes:** O88, 25 December, 16:22 UTC: in, switched off.

## What changed from the first folder, and why

`BLANK-SUBMIT-SPENDS-NO-TRY` is in this base. It met the set in two places that git showed no clash for:

1. **`bindToolGrader` moved** to `toolGraderBinding.mjs`. The grader (commit 2) imports it from there, as every other tool's does. Without this nothing builds.
2. **Every tool needs a rule for what a blank answer is.** Gate Rider's (commit 2) is the track exactly as the question opened it. It stands in `blankRules.mjs` beside Plane Space's, and is dropped from a browser build with the switch off in the same way. New test: `tests/tools/gateRiderBlankRule.test.mjs`, 5 tests. With the rule taken out, two of the platform's own tests, which ask it of every tool, are red.

Then three things that follow:

- **The tool's declaration** (commit 2) is written out, where it called `declareTool`. In the question editor's worker the bundler keeps a call for each import of that file, so the build with the switch off differed from the base's by a few bytes. The new test holds it equal to what `declareTool` makes. The older test that named the call (commit 3, `gateRiderSwitch.test.mjs`) now asks for this form, and that the file imports nothing.
- **Commit 10 is new, checks only.** With nothing moved, Submit is now closed and reads "Submit — enter an answer first", as every tool's does (Q522). `gateRider.mjs` and `gateRiderApp.mjs` read that; before, they read the tool's own note. As strict as before or stricter: the button is closed, says why, is in view, answers a press for a screen reader, and sends nothing.
- **Ledger records** in commits 2, 3, 7 and the last, both sides' rows kept.

The other commits add and take away the same lines as in the first folder. The two places chosen by hand there, `responseInspectorView.mjs` and `toolSchemas.js`, are as described in `../set-d/README.md`.

## What it was shown to do

| What | Result |
| --- | --- |
| Switch ledger, whole set in one step from the base | 0. Also 0 after each of the first 16 commits; the last, the join, is right only for the whole |
| `switchLedger.test.mjs` | 14 of 14 after each commit |
| Lint | 0 |
| 341 platform and tools test files: all the set changes or adds, all that name a file it touches, all that read the tool list or the shared Submit | 4,659 of 4,659 |
| Server tests on the emulator: this tool's, and the blank answer's | 9 of 9 |
| Built site, every switch off, against the base's | byte for byte the same, 824 files; first load +0, +0, +0 |
| First load with this switch on, for the day it is asked | +0, +344, +355 bytes (sign-in, student Home, teacher Home); the budget check passes both ways |
| Browser jobs on the end tree, rig `308fa23a5` | 7 asked for, 7 ran, 7 pass, no alarm: `polish-screens`, `teacher-new-view`, `pass3-student-screens`, `pass3-student-screens-2` (the tool's own page and the real app are in it), the Math Tools Lab's three accessibility jobs. CI will run more; those were not run |
| Tests lost | none |

- **At release:** no rules, no indexes; the function `ingestStudentSubmissions`, and the rest of `gradingFunctions.js`, which loads the same shared files. With the switch off none acts differently.
- **Workflow:** commit 4 adds this tool's checks to `student-runtime-browser-gates.yml`.
- **The held switch-on patch** is cut again on this end tree, in `../gate-rider/held/`. It is in no set.

## sha256

```
28204eb6f4d8e038fe9d82a39a234fb9ce7f7bcdd8b3b90d0f989384989b69d7  0001-Gate-Rider-1-the-switch-off-as-shipped.patch
a00235e7cd87a6f168e63b0ba699ac36c39e0d0b59afa80b45e174f3bc25ef22  0002-Gate-Rider-2-the-server-s-own-marking-held-for-the-t.patch
4dc42a0fdd8b115ee73c7c5ad5e30a6cdddc51c225111c6a9f90a62d8f6022d3  0003-Gate-Rider-3-the-tool-its-question-check-and-its-pla.patch
e5738ebd0ebe7a5120f4178c74afee3e51b3be3ebbb0d649330e2db5fee1c42e  0004-Gate-Rider-4-its-browser-checks-run-in-CI.patch
a669a1081a143d1401bd267220210ee05e3bd46a93bb029e0dabc1074d25be10  0005-Gate-Rider-6-the-ride-stays-in-view.patch
e4538830df9d26d552b756ddc8bb63414ec986de94907473738f9b4ab3b76b8b  0006-Gate-Rider-7-your-own-track.patch
bd7f217b5c3b6b85c14873ae8f6cdbecc5e4b9e20f265b8844ca75c2750acbfd  0007-Gate-Rider-8-the-method-line-by-line.patch
a19d942466800b2d02ec6a2f2023abfd2e660676e7e388e4a1005ee1687ed0a4  0008-Gate-Rider-9A-right-in-the-real-app.patch
0a3815e685bbf174dd407bd13c23b3e69f1532a9399dfedf7ac370d7a9a9f8ad  0009-Gate-Rider-9B-the-ride.patch
535bdcfb0a3a401fd0fc6dce750adf15254306d0966304a8a1cc03aa2f3c496d  0010-Gate-Rider-9C-room-on-every-screen.patch
67209c119a3f77f68637c4e70797e48f99f8b9a5ef030df85328de4c6d97c836  0011-Gate-Rider-9D-the-note-on-the-method.patch
27dfb2e0e08109c759992e78c9430a5913641f00056977b45cf80ee8afee31dd  0012-Gate-Rider-9E-Check-my-work-where-a-press-costs-no-t.patch
25cdae0f2d9f765ae1c0a8b1201ffce57269eda2d9afd4022ea72482d98696c7  0013-Gate-Rider-9F-Start-over-keeps-the-keyboard-s-place.patch
f9473e9390161260133ec25d311f0c40e72100409546327d6c37be12b23682b9  0014-Gate-Rider-9G-the-scroll-check-no-longer-depends-on-.patch
ace507867e12ddc492e9e12480885559b2ff4e0c6dcd4945cfc267c722917fbd  0015-Gate-Rider-5-a-lesson-with-no-exit-ticket-never-time.patch
050a3b77fd438da785604e067e7ea2c2b61ef6445ea2790e3a01446708de853f  0016-Gate-Rider-10-with-nothing-moved-Submit-is-closed-an.patch
f04f313a2903f115b9a693798044601961c1284f0c11a6b0f09b4e92c16b8739  0017-Gate-Rider-its-switch-ledger-records-joined-for-one-.patch
```
