# Continue with Google

For the end of the district chain. Not part of R4 or of the first set.

| File | sha256 |
|---|---|
| `patch-1-google-sign-in-says-why.patch` | `f9c8faa61860d58bfda12741fbeb53ab5af43a92b30ccb1e327eca333deb21a4` |

A second patch, the sign-in itself when pop-ups are blocked, comes after it. Its design is `docs/plans/2026-12-28-google-sign-in-without-pop-ups.md`.

## Patch 1: the sign-in screen says why

Cut on `5b8c6bb9e` (R4 with its test changes). It also applies cleanly on R4 (`6506abec7`), on the January rules promotion lane and on `pr-settings-one`. It applies cleanly on main with R4 too. Website only: no function, rule or index changes.

- **A blocked pop-up:** the person is told at once, in the owner's words. Before, the page went to Google and came back with no message, and could not sign anyone in.
- **A browser that keeps nothing for Google's window:** one new sentence, which points a student to their ID and PIN. The owner approved it (Q672, 28 December 2026): "Google sign-in does not work in this browser. Students can use their student ID and PIN. Or open MathMaster in Chrome."
- **An old two-hour Classroom mark** no longer signs the next person straight out.
- **An account switched off or deleted while it signs in:** the person is told.

An in-app browser with no pop-ups answers as a blocked one does, so it shows the first message, not the second.

### Checked

| What | Result |
|---|---|
| New journey, real Chromium with its pop-up blocker on (`test:google-sign-in-browser:emulator`) | passes; without the mend, 7 findings |
| Unit tests (`tests/platform`) | 24,972: 24,970 pass, 0 fail, 2 skipped |
| Tool tests (`tests/tools`) | 2,165 pass, 0 fail |
| The mend broken five ways, one at a time | a unit test fails each time |
| Lint, build, first-load budget, switch ledger | pass |
| The other six real-rules journeys, and the "not added yet" journey | pass; see below for one |
| First load, in bytes | sign-in screen 137,756 → 137,568; student Home 666,730 → 666,527; teacher Home 787,393 → 787,179 |

**The stored-copy journey** failed once while the whole suite ran beside it, and passed alone. Under a made-up load it fails the same three checks on the commit without this patch too (twice each), so it is the load, not this patch.

**Changed after the first audit:** `tests/tools/runCiPlanLocally.test.mjs` counts the real-rules journeys, and this patch adds the seventh. The first cut of the patch left the count at 6 and would have failed there; the first run had not included that folder. The `tests/platform` run was made before that one number changed.

**Not run:** the Work View and forced-colours jobs, which CI would run for a change under `src/`.

**Not real in the journey:** Google. The script Firebase loads from Google, and the choice of account, are stand-ins, because no test may leave the machine.
