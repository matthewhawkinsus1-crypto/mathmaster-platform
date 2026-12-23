# GEOMETRY-B3-AUDIT-FIXES: delivery note

What audits eight and ten owed on GEOMETRY-B and GEOMETRY-C, in one patch on top of `GEOMETRY-A7-PRINT`. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `7ad3f5d6cb5d1d4ff3206282816576c32fa2617e` (the head of GEOMETRY-A7), tree `06c806b6f93ee17dad373a477db9bc1a3d4cb4b2`.
- **Patch:** `slice-patches/GEOMETRY-B3-AUDIT-FIXES.patch` (2 commits). `git am` on the base gives the same tree.
- **Head commit:** `5db020e290d27013f93f235a0434113beebc743b`; **tree:** `e5f112cc9ec4387fe9649419fef29a9ebdddb148`.
- **sha256:** `09db71c6c847dbece4b2469481d74c57d8c6ad8cdc74928d74f0b568bb4defc3`.

| Asked by | What it was | Now |
|---|---|---|
| Audit eight, B 1 | pressing ↑ twice put the line back | the keyboard goes up with the line. Line 1 has a ↑ that does nothing, as in "Put it in order" |
| Audit eight, B 2 | the keyboard fell to the page after Remove, or when "Add a line" went | it goes to the Statement of the line that took the place, or of the new line |
| Audit eight, B 3 | nothing tested that a use no longer shown is dropped | the four line changes are in `proofLines.js`, with their own tests |
| Audit eight, B small | "(lines 2)" | "(line 2)" |
| Audit ten | with an empty line 2, a wrong line 3 was called line 2 | a line keeps the number beside it on the screen. Which answers are right, and the score, do not change |
| Audit eight, C 1 | in a short window, Given and Prove sat under the bottom bar | the picture is pinned only where all of it fits; else it scrolls with the page |
| Audit eight, C 2 | a printed proof had no lines | in `GEOMETRY-A7-PRINT`, under this patch |
| Audit eight, C 3 | proof 2's description left out its marks | it says the matching marks and the right angle |
| Audit eight, C 4 | three faults no test saw | each has a test |

| Check | Result |
|---|---|
| Off build | all 782 files byte for byte main's (with the three other lanes' patches PRECALCULUS-E names) |
| Full platform suite | 22,250 tests, 22,248 pass, 0 fail, 2 skipped |
| Switch ledger, lint | exit 0 (every hunk box (b)), exit 0 |
| Planted faults | 11 of 11 red |
| Browser, keyboard only (`tests/browser/proofBuilder.mjs`) | pass at 1366x768 and 390x844, authored and as the server sends it; the picture at 1366x768, 1366x700, 1366x625, 1280x585 and 1024x560 |

At 1366x625 my test page has no room for the whole picture, so it scrolls there.
