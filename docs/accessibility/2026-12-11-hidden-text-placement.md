# Text only a screen reader reads, and what places it (2026-12-11)

Written after a regression in this lane: eight empty table header cells were given a name only a screen reader reads
(`<span class="mm-visually-hidden">Actions</span>`, `caaab826`). That class is `position: absolute`, and an absolutely
placed element is placed by its nearest positioned ancestor. None of those cells had one, so the span was placed by
the page, outside the table's own sideways scroll. On a 390px phone the classic Students page and the Google Classroom
roster became 608px and 602px wide and the whole page scrolled sideways (WCAG 1.4.10). The fix (`5098ffbc`) makes each
of those cells `position: relative`, which draws nothing; `accessibilityNamedControls.test.mjs` holds it. The
certification now measures, on every certified scene at both sizes, that the page is no wider than the screen
(`mm-page-wider-than-screen`).

## What was looked for

Every element on the certified screens (the 49 screens of `CERTIFIED_SCREENS` and the new teacher view's places,
1366×768 and a 390×844 touch phone, every scene) that is drawn as text only a screen reader reads, by any helper
(`.mm-visually-hidden`, `.mm-math-spoken`, `.tw-sr-only`, or an inline style that clips to nothing), and that is
`position: absolute` with a box that scrolls sideways (`overflow-x` other than `visible`) between it and the ancestor
that places it. Such an element is not held by that box: if the box's content is wide, the element can sit beyond
the screen's right edge and widen the page, as the header names did.

One scene could not be reached in this run (Step-by-Step Algebra, `assignment-tools/step-algebra`, timed out); the
certification reaches it.

## What was found

65 distinct elements, all of them escaping a box that scrolls sideways. **None widens the page today:** on every
reading the page was no wider than the screen. Each is a place where a wide table or tool panel could widen it.

| Helper | Where | Count | Examples (what places it) |
| --- | --- | --- | --- |
| `.mm-math-spoken` (a formula's words) | Math Tools Lab and its Work View | 19 | Function Operations, Representation Match, Relation Mapping, Matrix Lab, Radical Workshop, Response Formats (the tool's figure) |
| `.mm-math-spoken` | Live Challenge: student round, teacher console | 10 | the question and its choices (a div; the page) |
| `.mm-math-spoken` | Assignments (a completed section), Step-by-Step Algebra | 5 | "6 over 8"; "3 x minus 5 equals 10" (the page) |
| inline style | Live Challenge final results | 11 | "1st", "2nd", "3rd", the results table's header names (the page) |
| inline style | Assignments (filters, question shell), tools' headers, TEAMS average, Response Inspector caption | 10 | "Search assignments", "Marking period", "TEAMS average" (the page; a div) |
| `.mm-visually-hidden` | student Home, Assignments, Grades, My Math Path, Live Challenge | 7 | the screen-change announcements, "My Math Path", "Live Challenge is running" (the page) |
| `.tw-sr-only` | Grade export, Discipline, the new view's Class and TEAMS | 3 | status regions in cards (the page) |

The full list, with selectors and every scene each was seen in, was written by the sweep's script (not kept in the
repository; it is reproducible by the method above).

## Recommendation (for the lead)

- No change is needed today for the user: nothing widens the page, and the certification now fails the run if
  anything ever does, on any certified scene.
- If one helper is to be made safe everywhere at once, the smallest change is in the helpers themselves, not in 65
  places: give `.mm-visually-hidden`, `.mm-math-spoken` and `.tw-sr-only` an explicit `top: 0; left: 0` so the
  element sits at its placing ancestor's top-left corner, which is never past the page's right edge. That draws
  nothing, but it is a change to shared styles on the first load (a few bytes), and a screen reader moving to the
  text may scroll the page to the new place, so it is the lead's call, with the first-load budget, a sweep before and
  after, and a person's screen-reader check.
