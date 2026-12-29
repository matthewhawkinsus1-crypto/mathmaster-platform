# Continue with Google

For the end of the district chain. Not part of R4 or of the first set.

| File | sha256 |
|---|---|
| `patch-1-google-sign-in-says-why.patch` | `f9c8faa61860d58bfda12741fbeb53ab5af43a92b30ccb1e327eca333deb21a4` |
| `patch-2-google-sign-in-without-pop-ups.patch` | `30e9c5dd193fdf0cf4d0c487565d5e1ca277abd0fd04cdf99961c05626b533ef` |
| `patch-3-google-sign-in-shared-computers.patch` | `aaf1880de533495bb2ad14031d8d30fdcd04207ec948d14d973ce58d3fe99eef` |

They go on in order, and **in one pull request**: the switch ledger is right for them together, not one at a time. The design of patch 2, with **the owner's steps**, is `design-without-pop-ups.md` here; the patch adds the same page under `docs/plans/`.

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

## Patch 2: Continue with Google works with pop-ups blocked

Cut on `5b8c6bb9e` with patch 1 (end tree `93ee2d4444d5`). Both also apply cleanly on main with R4 (`37c44e455`). Website only: no function, rule, index or `firebase.json` change.

**Not released before the owner's steps 1 to 5 are done** (`design-without-pop-ups.md`). If it were, everyone whose pop-up works would be untouched, and a person whose pop-up is blocked would meet a Google error page.

- Google's window stays the first way, unchanged. When the browser refuses it, the page itself goes to Google and comes back signed in.
- Only on the two addresses the owner holds. Anywhere else the person is told, as in patch 1.
- A page inside another app is not sent, because Google refuses to sign people in there. The student is pointed to their ID and PIN.
- On a shared computer, a trip somebody walked away from never signs in the next person.

### Checked

| What | Result |
|---|---|
| The journey, real Chromium with its pop-up blocker and its storage separation on (`test:google-sign-in-browser:emulator`), ten cases | passes |
| Its control: the helper on another address, as the site has it today | signs nobody in; with the separation turned off it does, and the journey fails |
| Unit tests (`tests/platform`) | 24,981: 24,979 pass, 0 fail, 2 skipped |
| Tool tests (`tests/tools`) | 2,165 pass, 0 fail |
| The code broken thirteen ways, one at a time | a unit test fails each time |
| Lint, build, first-load budget, switch ledger | pass |
| The other six real-rules journeys, and the "not added yet" journey | pass |
| First load, in bytes, against the commit before either patch | sign-in screen 137,756 → 138,084; student Home 666,730 → 667,051; teacher Home 787,393 → 787,710 |

After the full run, four more browsers were added to one unit test and one sentence to the design. That test file, lint and the ledger were run again.

**Not run:** the Work View and forced-colours jobs; Firefox and Safari; a teacher's account by page; anything on the live site.

**Not real in the journey:** Google and the script Firebase loads from it, and Hosting's own helper page (the Auth emulator's stands in for it). The owner's steps 4 to 6 are the check of those.

## Patch 3: tidying up after a trip to Google

Cut on patch 2 (end tree `1df67672fa18`). From audit nine's suggestions on patch 2.

- Nothing of a trip to Google stays in the tab once the page has loaded again, however the trip ended.
- If Google does not answer on the way back, the person is told after half a minute and can go on. An answer that comes later signs nobody in.

The sign-in screen is 138,149 bytes with it (student Home 667,110; teacher Home 787,763).

**Checked, on all three together:** unit tests 24,983 (24,981 pass, 0 fail, 2 skipped); tool tests 2,165 pass; lint, build, first-load budget and ledger pass; the journey, now with an eleventh case, and the other real-browser journeys pass; the new code broken five ways, and the unit tests stopped each. One unit test was made stricter after the full run and run again, with lint and the ledger.
