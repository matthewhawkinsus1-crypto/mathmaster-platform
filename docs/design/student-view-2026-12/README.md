# Student view pictures (decision 75)

Design pictures only. Nothing here is loaded by the app or part of any build. Every student, title and number in the mock-ups is invented. The documents they belong to:
- `docs/plans/2026-12-14-student-view-design.md`: the design and the owner's answers.
- `docs/plans/2026-12-14-student-view-build-plan.md`: how it would be built.
- `docs/plans/2026-12-14-student-view-inventory.md`: what exists today.

## What is kept in the repository

| Path | What it is |
| --- | --- |
| `mockups/*.html` | **The source of every laptop/Chromebook picture.** Self-contained HTML, made by `build-mockups.cjs`. |
| `phone/mockups/*.html` | **The source of every phone picture.** Made by `build-phone.cjs`. |
| `pictures/NN-name-today-vs-proposal.png` | Laptop: today's screen beside the proposal, for the 10 screens. |
| `phone/pNN-name-compare.png` | Phone: today, the first phone attempt, then the phone design at 360 and 430 wide, for the 12 screens. |
| `today/` | Real screenshots of today's student screens that **no compare picture already contains**: every 1920×1080 shot, and the 1366 and phone shots of My Path, Recovery on Home, Rewards (1366) and Tests. |
| `teacher-preview.html`, `teacher-preview.pdf`, `teacher-preview/` | The handout for two or three teachers (HTML, the three-page PDF, and its ten small pictures). |
| `*.cjs` | The scripts below. |

The single renders (`pictures/*-1366.png`, `pictures/*-phone.png`, `phone/*-360.png`, `phone/*-430.png`) are **not kept**: the HTML regenerates them. `.gitignore` keeps them out.

The pictures that are kept were reduced to 256-colour PNG at the size a reader needs.

## Regenerating any picture

From the repository root, with the pre-installed Playwright (`require('playwright')` works and `chromium.launch()` needs no options; do not run `playwright install`):

```bash
node docs/design/student-view-2026-12/build-mockups.cjs    # rewrite mockups/*.html from the script
node docs/design/student-view-2026-12/render-mockups.cjs   # -> pictures/NN-name-1366.png and -phone.png
node docs/design/student-view-2026-12/render-mockups.cjs 06-grades       # one screen only

node docs/design/student-view-2026-12/build-phone.cjs      # rewrite phone/mockups/*.html
node docs/design/student-view-2026-12/render-phone.cjs     # -> phone/pNN-name-360.png and -430.png
node docs/design/student-view-2026-12/render-phone.cjs p07-grade-detail

node docs/design/student-view-2026-12/render-handout.cjs   # -> teacher-preview.pdf
```

**To just look at one screen,** open its HTML in a browser and narrow the window. The laptop mock-ups switch to their first phone layout below 760 px; the phone mock-ups are meant for 360 to 430 px.

**A compare picture is rebuilt only when all of its sources are on disk.** Today's screenshots that a compare already holds are not kept, so a rerun leaves the committed compare as it is.

**Today's screenshots** come from the demo school (in-browser stand-ins, no Firebase project): `npm run demo:school` in one terminal, then `node docs/design/student-view-2026-12/capture-today.cjs` (or `capture-today.cjs home,grades` for some). The demo school is built around the moment it opens, so times and countdowns differ from the kept pictures.

Rendered pictures are large. Before committing a new one, reduce it as the kept ones were: a 256-colour PNG at reading width. For example, with Python's Pillow: `Image.open(p).convert('RGB').resize(...).quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)`.
