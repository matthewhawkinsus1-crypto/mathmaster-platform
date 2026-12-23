# The print check, and how it could be split for CI

A note for the lanes lead and the integrator. **Nothing under `.github/` is changed.** The files here are text; they would go to `tests/browser/`.

`PART=1/3` takes every third lesson. The checks on a few sheets (theme, window, text size, density, slow fonts, missing fonts, failures) go with part 1. The parts together are all 171 sheets; part 1 makes three of them a second time.

| Part | Sheets | Time here | Result |
| --- | --- | --- | --- |
| 1 of 3 | 57, and 3 for the checks on a few sheets | 244 seconds | passes |
| 2 of 3 | 57 | 76 seconds | passes |
| 3 of 3 | 57 | 74 seconds | passes |

- Timed one after another on a machine with 4 processors and 4 browsers at once, each time starting the dev server too. **CI's own machines were not timed.** One run each.
- **Every third lesson, not a range of names:** neighbouring lessons are alike in length, so a range would be uneven.
- **My proposal:** three jobs side by side. In one job it is about six and a half minutes here, under the repository's ten-minute mark, but close to it on a slower machine.
- It would run when a pull request changes the printed sheet, its fonts, or what they draw from: `src/platform/resources/`, the graph and figure code, `src/index.css`, `mathlive` and the lessons.
- One check compares the height of the title with today's, which uses the machine's own font. If CI has a narrower one, that line could fail there; it should be tried on CI before it is required.
