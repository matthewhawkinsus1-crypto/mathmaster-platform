# Audit, track 9 (full screen and a desktop view on a phone), and track 8 (a phone's layout for the teacher's pages)

Track 8 is here because the lanes lead asked for it: its own auditor could not start.

## Verdicts, 30 December 2026, 19:20 UTC

| Track | Files | End tree | Base | Verdict |
| --- | --- | --- | --- | --- |
| 9, piece 1 | `01-PHONE-VIEW-CHOICES` `21b4dcd55e84a69ffbb2c24c2592135e40cf232e1999b9011db92f09836ccaac`; `02-VITE-SWITCH-LINE` `3703f7724d4e5eab7d26f2741b7cf479d7a30118746a5c738617c8a12b38be43` | `8b152ab2f36a` | `225bf1b91d64` | **TAKE**, both together, switched off. Nothing owed |
| 8, pieces 01 to 04 | `01` `c190adb215a4afb8095168b4ba6c07d59c4797e60fd8bd5202347c88b840bde4`; `02` `0139f673ee3ee994bb74715e981ddd4973445a3cb1e1848bf02f3235b55b582a`; `03` `8d007dfcff5e30822fc521e065289617e4981ec340553de3634c2e87e7ae68e3`; `04` `6e8ad69336651a281d473ccf3f07d44519d5c8b4a0eabe09102b49c256e4afcb` | `f789ce429a68` | `ad2e1ba374aa` | **TAKE**, all four together, switched off. `02` never without `04` |
| 8, piece 05 | `9c9383ebb58b` | `1b5fac0853d7` | after 04 | **NO WORD YET.** Read, not driven. One of its checks could not fail; the lane is cutting it again |

Turning either switch on waits for the owner, as the lanes say.

**On the launch line's tip `afc3f8d44` (tree `55914f0884f7`), looked at only, nothing run there:** track 9's two files apply unchanged, trees `1443cf1f79cf` and `151c926ffbfc`. Track 8's `01` does not apply (`vite.config.js`, line 5), so 02 to 04 do not either: it needs its new cut.

## What the audit found, and what became of it

| Track | Fault, with the switch on | Now |
| --- | --- | --- |
| 9 | "Phone view" lay over the last lines of long pages | cured: the page ends with room for it. Home, Gradebook, Class grid and Students are clear at 390, 740 and 844 wide |
| 9 | On a laptop, full screen begun by something else ended when the teacher's bar went | cured |
| 9 | The keyboard's place was lost after "Phone view" | cured: it goes to the account menu's button |
| 9 | Every device fetched the file only a phone uses | cured: only a phone fetches it |
| 8 | If the phone list's file did not arrive, the whole Class grid was lost, on a laptop too | cured by `04`: the grid stays, seen at 390 and 1366 |
| 8 | The keyboard's place was lost at the first and last lesson | cured by `04` |

## Run by the audit on these exact files

| What | Track 9 | Track 8, 01 to 04 | Both together, tree `9f39428bd030` |
| --- | --- | --- | --- |
| Trees rebuilt from the files | equal | equal | |
| Switch off, whole build against the base | 830 files, byte for byte | the same | the same |
| The lane's browser checks, sealed rig, "proved" | 51 of 51 | Gradebook 37, Class grid 33, Students 23: all | |
| Switch ledger from the base; lint | 0; 0 | 0; not run alone | 0; 0 |
| `tests/platform`, whole | | | 25,577 run, 25,575 pass, 0 fail, 2 skipped (they need an emulator) |
| `tests/tools`, whole | | | 2,165 of 2,165 |
| CI's plain checks (17), the build, the first-load budget | | | every one exit 0 |
| CI's browser job `teacher-new-view` | | | 3 of 3 commands |

- **Gradebook's 37** were run on `01` and `02`; `03` and `04` do not touch that sheet.
- **Breaks by the audit's hand:** 15 in track 9 (12 unit, 3 browser), 13 in track 8 (9 unit, 4 browser). All red. Most of track 9's were made on its first and second cuts. Since then the question "is this a phone" has moved to a file of its own and is asked by the top bar, so the breaks on it speak for the earlier place; on the last cut the lane broke that question itself, five checks red.
- **Track 8 on, wider than a phone:** Gradebook, Class grid and Students at 601, 768 and 1366 are the base's to the pixel.
- **Text at 200%, the browser's own:** Gradebook and Class grid at 390 and 360, Students at 390: nothing slides sideways.
- **Both on:** desktop view turns the phone layout off, and coming back keeps the lesson that was chosen. What is typed in an open Find stays, with the cursor in it.
- **First load, both on, by `measure.mjs`** (sign-in / student Home / teacher Home): 0 / -1 / -1. Measured, like the browser count below, before `04` was added.
- **Counted in a browser, both on:** a phone in the new teacher view fetches one file more at opening, about 2.3 KB by the lane's figure; a laptop none. The lanes lead has ruled on this: a figure for the owner.
- One earlier run of the whole suite went red and is not counted: servers the audit had left running used up this machine's file watchers and memory. The run above is a new one, from the start, on the last cut.

## Not run

- Firefox, WebKit, any real phone. No result above speaks for them. What a real phone does with its own bars, or with the wide page after it is turned, is not known.
- The other browser jobs the planner names for these files (accessibility, theme, student and emulator journeys, work view). With the switches off the built site is the base's, byte for byte.
- The emulator suites.
- The lanes' new browser checks are not in CI yet: their step is to come as a WORKFLOW file.

## When they land

- Both tracks add a row at one place on the page of switches (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`), and git calls it a conflict. Keep both rows.
- Track 8 will be cut once more on the launch line's tip (the lanes lead). That cut is to be read before it lands.

## What each engine here allows

Measured before any change, on the built sign-in page, as a touch phone, at 390 by 844, 844 by 390, 360 by 740 and 740 by 360.

| Engine | Full screen of the whole page | A 1280-wide page asked for by the viewport line |
| --- | --- | --- |
| Chromium 159 (phone emulation) | granted on a press, at all four sizes | taken at once, and put back at once; upright drawn at 0.30 (390) and 0.28 (360) of its size, sideways at 0.66 and 0.58 |
| Firefox | NOT RUN: not in this container | NOT RUN |
| WebKit | NOT RUN: not in this container | NOT RUN |
