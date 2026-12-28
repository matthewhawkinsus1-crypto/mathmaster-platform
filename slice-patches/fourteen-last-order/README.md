# The fourteen in the last order, 28 December, on main `e621c17f0d0d`

Order: row 47 `b398cd51a4dc`, the fourth set (82), the eleven `c8f34c47dd21`, row 30, row 60 (L `459f4b8e31a6`), then these. Base tree `41c9f09ae224`; each step rebuilt here, every tree the lead's.

**Three files are cut again and are here. The other eleven, and the ALTERNATIVE records, are the files in `restack-after-fourth-set/`.** `ROWS.txt` has the order, sha256 and trees. No added or removed line of any of the three differs from the cut before.

| File | sha256 | Why it stopped |
| --- | --- | --- |
| `SOLVER-SUPPORT-0-DISTRICT-SWITCH` | `ff7b7a35599a` | Main added a row to the switches page and tests to the end of `districtReadiness.test.mjs`, where this file adds its own row and test. Both sides kept, main's first |
| `SOLVER-SUPPORT-3B-CALLER` | `896fde63afac` | One record, `gradingFunctions.js.json`; both sides' rows kept |
| `SOLVER-SUPPORT-5C-BUTTON` | `848a0dd598ae` | One record, `QuestionEngine.jsx.json`; both sides' rows kept. On the switches page only the place moved |

End tree **`4abd8cddfc8c`**; in one step with the ALTERNATIVE records `5452de362c1c`. Ledger 0 at each step and in one step from the base; from main 1, for row 60's Bell Schedule only.

`src/platform/district/districtLaterScreens.js`: main `e621c17f0d0d` did not change it, nor anything else in that folder, since `7205e19b49f0`; the lines of `SOLVER-SUPPORT-0` apply there as they are.

**Audit two, 28 December, 02:13 UTC:** all three CONFIRMED; it rebuilt the whole order, every tree the same.

**The whole unit suite, once, on `4abd8cddfc8c`, the last tree of the order, 02:37 UTC:** 2,955 files, 27,522 tests, 27,520 pass, 0 fail, 2 skipped, the same two gradebook tests as before. No browser job and no emulator suite on it.

**Emulator suites, on the lead's word, 28 December, 02:39 to 03:37 UTC, once each on `4abd8cddfc8c`:** the planner's 39 for the server files the fourteen change. Asked 39, ran 39, 39 pass, 0 red; 2,048 tests counted, 0 fail, 0 skipped. The solver's own server test runs in `test:challenge-finish`. Not run: `accommodation-review`, which also drives a browser. Browser jobs are held for the integrator.
