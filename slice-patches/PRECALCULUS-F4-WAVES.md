# PRECALCULUS-F4-WAVES: delivery note

Sine and cosine graphs, for Precalculus (P.2F, P.2G, P.2I). Behind `NEW_COURSES`, which ships **off**.

- **Base:** `b902f291a7a75d23a25c48588ac62cf7facf78b2`, tree `4da6228a3b8e9f5ddc3d4b5e74d1fe32b9b6bb80`: PRECALCULUS-F5B-PIECEWISE-FIXES (`3c9df3e4e`) with NO-TRACKING-TEST-LISTS-THE-MATHS-FILES applied on it. Without that second patch the privacy test refuses the word "amplitude", so this one waits for it.
- **Patch:** `slice-patches/PRECALCULUS-F4-WAVES.patch` (5 commits). `git am` on the base gives the same tree.
- **Head commit:** `8e3a5c541682f4219ffa534dd4cbc9c081865646`; **tree:** `cb3c5e562299fac2f527bc3fa6dc0fee1460b834`.
- **sha256:** `1bc180aabe4282f98e082afb97492818d11b7ee0aae18bc470a15fc15fe27328`.

- **What a student does:** places a point on the midline, then the high or low point next to it. The wave is drawn through them, across the whole grid, on an axis marked in π or in plain numbers. By pressing, by the arrow keys, or by four buttons.
- **How it is marked:** four parts (midline, amplitude, period, where the cycle starts), each read by itself. Any right pair of points on the wave is right. Two points that make no wave are not an answer.
- **What the server sends:** the prompt and the grid, never the wave. The grid is the author's or the same for every wave with π, so it gives nothing away.
- **On paper:** the empty grid; the key draws the wave and gives its equation, amplitude, period and midline.
- **For a Live Challenge round:** items from a seed in three tiers, with a server marker. Nothing calls it yet.
- `Sine_and_Cosine_Graphs.json`: ten questions a teacher can import. They need a teacher's review.
- **The privacy test:** five wave files are added to its written list, each with its reason. A listed file now also refuses workers, `new Image`, the page address, axios, and `eval` or `fetch` in any form, as audit eight asked. Each of those four patterns was taken out in turn and the test went red.
- **Shared with piecewise graphs:** both tools now draw one grid, on the screen and on paper. An axis whose numbers would pass 9999 is refused, with the reason.
- **One test for piecewise graphs,** from audit ten: a shorter copy of a piece drawn over it changes nothing.

| Check | Result |
|---|---|
| `tests/platform/waveGraph.test.mjs` | every pair of points up to 5 steps apart on four questions' grids is right exactly when `Math.sin` or `Math.cos` of the question's own numbers says so; 1,500 seeded items asked, sent and marked |
| `tests/browser/waveGraph.mjs` | 1366×768 and 390×844, as authored and as issued: the drawn wave is within 0.05 of a step of the right one; a swipe scrolls and places nothing |
| `tests/browser/newCourseWorksheet.mjs` | printed, 38 questions in three copies: nothing is cut off, a student's grids are empty, and each key's wave is the one worked by hand |
| `tests/browser/pieceGraph.mjs`, `tests/browser/unitCircle.mjs` | both pass, four ways each |
| Planted faults | on this base, 7 of 7 red: tracking code in a listed wave file, a network call in another, tracking code in `src/main.jsx`, no limit up the axis, a wrong key, an upside-down wave, a part always right. On the first version, 18 of 18 |
| Off build | identical, 783 files |
| First load, courses on | a student's Home 695.9 KB against a limit of 693.0, a teacher's 812.1 against 809.3. The tool adds about 0.3 KB; it needs a main with #937, as COURSES-FIRST-LOAD's note says. Off, nothing is added |
| Full platform suite | 22,350 tests: 22,348 pass, 0 fail, 2 skipped (two halves, 10,987 and 11,363), at the head commit above |
| Switch ledger; lint | exit 0; exit 0 |

**Not in it:** tangent, and reading a wave that is already drawn. **Not checked:** a real phone, Safari, a real screen reader. **The owner has not seen this tool's words.**
