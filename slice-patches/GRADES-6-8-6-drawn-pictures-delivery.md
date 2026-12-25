# GRADES-6-8-6-drawn-pictures: delivery note

18 grade 6 to 8 questions that named a picture and drew none, now with the picture. **Drafts, in neither bank.** No code changes: they use only drawings My Math Path already has.

- **Base:** patch 5 of this lane (`a2bb393912eb`, on main `d542afea7b2f`). Lands after patch 5.
- **Head:** `6ce47b5af6f8`; **tree:** `af7808b964df`. `git am` on the base gives the same tree.
- **sha256:** `b9c68b8ad7f25c9dd86baf1579df7566627c781b8629b3c44bbae08b4eda09be`.

## Recut on 25 December: these facts replace the ones below

- **Base:** patch 5 of this recut, tree `4b2635e5afc4`, on `main` `ec2d0ec5700a`.
- **sha256:** `f54102ab0907ba42f386a5eb02e4604ffdaca39d57bdefd33ddc55d0ed910daf`.
- **End tree:** `4847f2ceaf02512c39dc48debfaf7034ae3b0077`. `git am` on the base gives the same tree. 1 commit.
- **17 questions, not 18.** 8.11A `trend-predict` is out: `main` rewrote it to ask for a point on a scatterplot, a different question, and replacing it would undo that.
- 12 of the 17 need no switch.
- `main` changed 6 of the other questions, so those 6 drafts have a higher version.
- The planted fault in the removed question went with it.
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## The questions

Each takes the place of the bank question with the same id, one version up. The list of today's wording is in `docs/handoffs/lanes/grades-6-8-pictures-check.md`.

| Drawn as | Questions |
|---|---|
| Data display (needs `PATH_DATA_DISPLAYS`) | 6.12B `range-from-display` (dot plot), `shape-symmetric` (histogram), `center-from-boxplot`, `median-from-ordered` (stem-and-leaf plot); 7.12C `overlap-interpretation` (two box plots) |
| Scatterplot | 8.5C `scatter-description`; 8.11A `association-description`, `trend-predict`, `causation-error` |
| Line or curve | 6.6A `input-output`, `machine-output`; 7.4C `point-k`; 8.4B `reverse-point`; 8.5G `vertical-line` |
| Table | 7.4A `match-equation`, `check-every-step`; 7.4C `ratio-must-hold-everywhere`; 8.4C `intercept-not-first-row` |

- **The student reads the picture.** The numbers left the words. In `trend-predict` no point sits at the week asked about, and none sits on the line.
- **The right choice changes where it can.** The histogram may lean left, lean right or match on both sides. The scatterplots may rise, fall, bend or have no pattern. The curve may or may not be a function.
- **13 of the 18 need no switch.** Graphs and tables are already live in My Math Path. They wait only for a bank change and a Path release.

## What ran

- **Answers:** 24 draws of each. The test works out the answer from what the student is sent, and the My Math Path grader marks it, with 2 or more wrong answers each time (3 or more for a number).
- **Words:** no sentence over 15 words; every sum in an explanation is true; no question points to another one.
- **Planted faults:** 13 in these drafts, all caught.
- **On screen:** all 18 at 1366, 390 and 320 wide; dark mode, a contrast theme, and 150% text.
- **Lint** and the **switch ledger:** exit 0.
- **Full platform suite:** 22,209 tests: 22,207 pass, 0 fail, 2 skipped (run at `6ce47b5af6f8`).

## Known

- On a phone the graph's own "y" touches the top number on its axis. The graph does that for every question today. It is on the lane page as a polish note.
- A screen reader hears each point of a scatterplot. It is never told the pattern. Not tried with a real screen reader.
