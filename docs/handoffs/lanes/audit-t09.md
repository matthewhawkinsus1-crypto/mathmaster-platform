# Audit, track 9 (full screen and a desktop view on a phone), and track 8 (a phone's layout for the teacher's pages)

Track 8 is here because the lanes lead asked for it: its own auditor could not start.

## Track 8 on the launch line, 30 December 2026, 21:05 UTC: THE CUT TO TAKE

Folder `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/` on `claude/lane-t08-teacher-phone`, base `afc3f8d44` (tree `55914f0884f7`).

| Files | End tree | Verdict |
| --- | --- | --- |
| `01` `02726bd12ccc0d85a1c3cafb307ab5812aa5b532e9822885a4bf851d9d0e4313`; `02` `f915a0f5443102c4123b4a99235d88f7a137911cee3a83f0a567e3a0f51b7dad`; `03` `8d007dfcff5e` and `04` `6e8ad6933665`, the same files as below | `847c12d5511c` | **TAKE**, all four together, switched off. Nothing owed. `02` never without `04` |
| `05` `8da7ffdc22a7407cd85b6656dab34520ecde17dd135a2b2d2b6f82138adf068e` | `da09958ff70c` | **TAKE**, after the four, switched off. Nothing owed |

- **Against the files taken at 19:20:** one join in `vite.config.js`, both sides kept; one line in each of two tests, which now take only the setting they need from the app's build. Their guards taken away: still red.
- **`05`:** its stylesheets are those first read. The check that could not fail now waits for what Pause, Unlock and +5 min do. The audit took Unlock's action away: red at 390 and 360.
- **`05`, every state, staged by the audit in the app with made-up data** (not started, under way, paused, locked after leaving, finished three ways, released; practice and course Tests): at 390 and 360, 100 and 200% text, every button is on the screen and 44 pixels high or more. Pause, Unlock and +5 min answer to a finger and to a key; Release answers; Submit asks first. The lane did the same through the real functions on the emulators; the audit read that script and did not run it.
- **At 601, 768 and 1366, switch on:** Item Analysis is the base's to the pixel. The Student Matrix is too, but for 46 pixels by one shade at 601, which the base shows against itself as well. Tests was compared at 601 and 1366: only the made-up session's random code differs, and the base differs from itself there; at 768 the pictures differed too and were not looked into further. Every rule of the sheets is inside a width of 600 or less.
- **`01` to `04` without `05`:** built off, 744 files, the base's byte for byte; ledger 0; lint 0; 24 of 24 near tests. The whole suite was not run on that tree alone and need not be: `05` adds two stylesheets, the two lines that fetch them and one browser check.

| Run on this cut | Result |
| --- | --- |
| Switch off, whole build against the base | 744 files, byte for byte, alone and with track 9 |
| First load, both tracks on (sign-in / student Home / teacher Home) | 133,820 / 628,908 / 758,421: 0 / 0 / 0 |
| The lane's browser checks, sealed rig (`946e22f43098`), "proved" | 37, 33, 23 and 36: all |
| `tests/platform`, whole, with track 9 (tree `eba0a1c44ef8`) | 25,721 run, 25,719 pass, 0 fail, 2 skipped (they need an emulator) |
| `tests/tools`, whole, the same tree | 2,165 of 2,165 |
| CI's 17 plain checks, build, first-load budget, the same tree | every one exit 0 |
| CI's browser job `teacher-new-view`, the same tree | 3 of 3 commands |
| Breaks by the audit's hand | 3 unit, 1 browser: all red |

So **track 9's two files are proved on `afc3f8d44` as well** (alone, tree `151c926ffbfc`; its own walk was not run again there).

**The line has moved** to `0efb9ca4b` (tree `b69eab6fe60d`). Looked at only, nothing run: each track applies unchanged, track 9 to tree `1e9eae5afcaf`, track 8 to tree `06942c2b3f39`.

## The first verdicts, 19:20 UTC (track 9 stands; track 8's are replaced by the cut above)

| Track | Files | End tree | Base | Verdict |
| --- | --- | --- | --- | --- |
| 9, piece 1 | `01-PHONE-VIEW-CHOICES` `21b4dcd55e84a69ffbb2c24c2592135e40cf232e1999b9011db92f09836ccaac`; `02-VITE-SWITCH-LINE` `3703f7724d4e5eab7d26f2741b7cf479d7a30118746a5c738617c8a12b38be43` | `8b152ab2f36a` | `225bf1b91d64` | **TAKE**, both together, switched off. Nothing owed |
| 8, pieces 01 to 04 | `01` `c190adb215a4afb8095168b4ba6c07d59c4797e60fd8bd5202347c88b840bde4`; `02` `0139f673ee3ee994bb74715e981ddd4973445a3cb1e1848bf02f3235b55b582a`; `03` `8d007dfcff5e30822fc521e065289617e4981ec340553de3634c2e87e7ae68e3`; `04` `6e8ad69336651a281d473ccf3f07d44519d5c8b4a0eabe09102b49c256e4afcb` | `f789ce429a68` | `ad2e1ba374aa` | **TAKE**, all four together, switched off. `02` never without `04` |
| 8, piece 05 | `9c9383ebb58b` | `1b5fac0853d7` | after 04 | Withdrawn by the lane: one of its checks could not fail. See above |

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
- Track 8 lands from its cut on the launch line, at the top of this page.

## What each engine here allows

Measured before any change, on the built sign-in page, as a touch phone, at 390 by 844, 844 by 390, 360 by 740 and 740 by 360.

| Engine | Full screen of the whole page | A 1280-wide page asked for by the viewport line |
| --- | --- | --- |
| Chromium 159 (phone emulation) | granted on a press, at all four sizes | taken at once, and put back at once; upright drawn at 0.30 (390) and 0.28 (360) of its size, sideways at 0.66 and 0.58 |
| Firefox | NOT RUN: not in this container | NOT RUN |
| WebKit | NOT RUN: not in this container | NOT RUN |

## FS3, opening from a phone's home screen: the audit's own answer, written BEFORE the builder's was seen (2 January 2027)

Asked for by the owner at 02:50 UTC (Q1020), switched off; the phone layout's lane builds it. Base rebuilt by the audit from `79087a5276b4` with the 46 patches of `FINAL-LIST.tsv` that follow tree `1916d77183a1`: every sha256 and every tree right, end `a709300a41d6`. NO VERDICT: nothing has been delivered yet. What follows is read from the code and from what browsers document; nothing of it was seen on a phone.

**How the audit would build it**
- One build switch, off. On, the build adds one line to `index.html` for a web manifest, one for Apple's icon and one for Apple's short name, and writes the manifest and the icon pictures. They cannot lie in `public/`: what lies there is copied into every build, so the built site would change with the switch off.
- The manifest: name and short name MathMaster; an `id`, `start_url` and `scope` of `/`; `display: standalone`, not `fullscreen`, so the phone keeps its clock and battery; no orientation, so a tablet or a turned phone is not held.
- The pictures: PNG, 192 and 512; one drawn to the edge for phones that cut their own shape; 180 for Apple, with no clear corners. From the icon the app has.
- No service worker. The app has none, and one would keep old files: a risk to real work out of all proportion to this piece.

**What the audit will look for**
1. Off: every built file the base's, byte for byte, and no new file in the build. First load 0.
2. On: what is really fetched at opening (manifest and icon), counted in a browser.
3. Google sign-in. Teachers sign in by a window that opens; on an iPhone such a window behaves differently when the page has no browser round it. Not testable here. It must be tried on a real iPhone before the switch goes on.
4. No reload and no Back button. Each screen that tells a person to reload needs its own button, and a page that opens without a network is a dead end on an iPhone.
5. What opens elsewhere: five files with links to a new window, two calls that open one, two screens that print, nine files that save a file. On an iPhone without the browser's bars each needs a way back.
6. A manifest speaks to every browser, not only to phones: laptops and Chromebooks may offer "Install MathMaster" in the address bar, and Android may offer it by itself. The owner was asked about phones, so this must be told or prevented.
7. An iPhone keeps the home-screen app's storage apart from Safari's: a person signs in once more, and work kept only in Safari's storage is not there. To be said, not cured.
8. Track 9's sentence, "For full screen on an iPhone, add MathMaster to your Home Screen", becomes true with this piece and must be gone inside it.
9. A secure Test: opening without bars must not count as leaving, nor pass for the Test's own full screen.
