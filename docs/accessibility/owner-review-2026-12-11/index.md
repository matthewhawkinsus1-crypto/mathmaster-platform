# Student screens: what still falls short, and what to do about it (11 December 2026)

**Update, 11 December 2026:** you said yes to item 1 (04:39 UTC) and it is made on the accessibility work branch; you
approved item 2's listing, and later its fixes A, B and C (12:28 UTC, see
[the graph fixes page](../owner-review-2026-12-11-graphs/index.md)). The rest of this page is kept as it was when you decided.

*As written before your decision:* **Nothing on this page has changed in MathMaster.** One change below is built and tested and waits for your yes; the
others are findings with a recommendation. Each is numbered so you can answer each one on its own.

The pictures come from the test copy of MathMaster. No real student or teacher appears in them.

How this was measured: every student screen the accessibility sweep reads (sign-in, Home, Assignments, Grades, My Math
Path, a secure test, Live Challenge, and every one of the 47 question types), on a laptop and on a phone, in the light
and the dark theme. Wherever the automatic checker could not decide whether text is dark or light enough against what
is behind it (text over a gradient, a picture, or lines), a second tool measured the actual pixels.

| # | What | Your decision |
| --- | --- | --- |
| 1 | The sign-in page's blue panel | **Yes or no** (built, ready) |
| 2 | Numbers on graphs | **Yes or no** to looking into it tool by tool (nothing built) |
| 3 | The mastery wheel's small wedges | Already decided on 10 December; measured, nothing to change |
| 4 | The "Information you need" card | Nothing to decide: the warning was the measuring tool's mistake |

---

## 1. The sign-in page's blue panel

**Approved on 11 December and applied** (`6a42aaa5`), exactly as shown below.

| Today | After |
| --- | --- |
| ![Today: the blue panel](1-signin-before.png) | ![After: the same panel, a slightly deeper blue at the top left, the small text full white](1-signin-after.png) |

- **What a student sees today:** on a laptop or Chromebook (the panel is not shown on a phone), the left half of the
  sign-in page is a blue panel. Its top-left corner is a bright blue, and the small writing on it (the line under the
  big headline and the three ticked points) is drawn slightly see-through. Where that writing crosses the bright part
  and the faint grid, it is too pale against the blue.
- **Who meets it, and how often:** every student and teacher who signs in on a laptop, each time they sign in.
- **What standard it fails, and by how much:** WCAG 1.4.3 asks for 4.5 to 1 for ordinary text and 3 to 1 for large
  text. Measured today: the ticked points 3.56 to 1, the line under the headline 3.62 to 1, the MathMaster name and
  its logo 2.99 to 1.
- **The smallest change that passes:** four colour values in one stylesheet. The panel's top-left corner starts at a
  slightly deeper blue (#1f52c4 instead of #2f6bff); the line under the headline and the three points become full
  white instead of 86% and 90% white; the circles behind the ticks become fainter (10% white instead of 18%).
  Measured after: the points 4.64 to 1, the line under the headline 4.51 to 1, the headline 4.46 to 1 (large text, 3
  needed), the name and logo 3.5 to 1. Nothing on the panel fails in either theme.
- **What it costs:** the top-left of the panel is a little darker and the small writing a little brighter, as in the
  pictures; nothing moves and no words change. The sign-in page's first load: no larger (measured 136,841 bytes, against 136,849 without it).
- **Recommendation: yes.**

## 2. Numbers on graphs

**Approved on 11 December: the listing is done, in [graphs.md](graphs.md)** (which graphs a line really crosses, one
picture per graph in light and dark, what draws each, and the smallest fix). Nothing on a graph has changed.

![Today: a graph in the Graphing question](2-graph-today.png)

| Today, close up: the "0" under the y-axis | Today, close up: a line passing above a "0" |
| --- | --- |
| ![The 0 at the origin, with the vertical axis drawn through it](2-zero-on-axis-today.png) | ![A plotted line passing just above a 0, not touching it](2-line-above-zero-today.png) |

- **What a student sees today:** the numbers along a graph's axes (and a few point labels) in 16 of the 47 question
  types. In some places a line runs through a number: most clearly the "0" where the axes cross in the Graphing
  question, where the vertical axis is drawn on top of it (left close-up).
- **What the measurement says, and why it overstates:** 39 readings in the light theme and 90 in the dark theme fall
  short of 4.5 to 1, some as low as 1 to 1. But most of them are the measuring tool counting a line that passes
  through the empty space of a number's box, above or beside the digits, without touching them (right close-up: the
  blue line passes above the "0"). Only some are real, like the "0" under the axis.
- **The smallest change that passes:** there is no one-line fix. A thin outline around every number was built and
  tried: it does not help, because in the Graphing question (at least) the axis is drawn after the numbers, on top of them. The real
  fix is per graph: draw the numbers last, and move the "0" off the axis where it sits on it. That is 16 graph
  components to look at one by one.
- **What it would cost:** a small visible change in each graph touched (the "0" moves a few pixels; lines stop short
  of numbers). Nothing on the first load (the graphs load only with a question).
- **Recommendation: yes to looking into it.** An engineer lists which of the 16 graphs have a number a line really
  crosses, and brings you one before-and-after picture per graph before anything changes.

## 3. The mastery wheel's small wedges (decided on 10 December)

You decided on 10 December that the list beside My Math Path's wheel stands in for the wheel's wedges. It was measured
on 11 December to check that decision holds:

- The Algebra I wheel has 49 wedges. Each is 10 to 17 pixels wide on a laptop and 8.5 to 14 on a phone, with 1 to 2
  pixels between them; WCAG 2.5.8 asks for 24. Making each 24 pixels wide would need a wheel wider than a phone's
  screen, so there is no size that fits.
- The list under the wheel has every one of the 49 skills, each a button at least 44 pixels tall and the full width of
  the list, and pressing one does exactly what pressing its wedge does. The standard allows exactly this.
- **Nothing to change.** A person reviewing the report should still confirm it.

## 4. The "Information you need" card (no decision needed)

On one question type on a phone the checker reported the card's small heading as slightly too pale (4.17 to 1 in light,
4.29 in dark). The pixels behind the words are the card's plain background, against which the heading reads about 7.6
to 1. The low figure came from a shading elsewhere in the card that the words do not sit on. **Nothing to change.**

---

## What stays "Partially Supports" even if you say yes to everything

- **1.4.3 Contrast, for students,** stays Partially Supports until item 2 is done: some numbers on graphs have a line
  through them.
- **2.5.8 Target size, for students,** can be recorded as Supports on the strength of item 3 (the list is the wheel's
  equivalent, measured), once a reviewer confirms it.
- The draft report's other "Partially Supports" rows for students (for example 1.1.1 descriptions, 1.4.11 the edges of
  controls, 4.1.3 announcements) are about other things and are not touched by this page; most need a person with a
  screen reader to settle.

## For the engineer: what was applied

The owner approved item 1 on 2026-12-11 at 04:39 UTC. It is applied on the lane branch as `6a42aaa5`, and `4c72f240` later
replaced its white colour literals with `inherit` (same computed colours). It was one commit, prepared on 2026-12-11, and is
kept as a patch here (`prepared-fixes/0001-APPROVED-AND-APPLIED-*.patch`). It changes `src/LoginScreen.css` only (four values). Gates on it (local branch `local/student-prepared`, 9bf9dcfc, on 947da944): lint, both builds and the first-load budget pass; 20,596 platform tests, 20,593 pass, 0 fail, 3 skipped. The patch applies with `git am` on 947da944.
