# The forced-colours self-test proves the formula rule on a page of its own making

Patch: `slice-patches/forced-colours-self-test-own-math-defect.patch`
sha256: `421be777543fa53cd43b55e90e8b86bfb72871f7a94fffeffe1ef9ad960a5e7f`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525`
Tree after: `a9fbc71f59c6594e33f1c4b29083c6898d673013`
Tests only, plus **three comment lines in `.github/actions/setup/action.yml`**
beside the Playwright pin (the integrator asked for the pointer there). No step,
version or command in that file changes. If a comment in the setup action counts
as a workflow change, that part needs the owner's yes; the rest stands without it.

## What was reported

On a machine with Playwright 1.63, `forcedColorsSelfTest.mjs` fails to find one
planted fault, "math-fixed-colour" in the light theme, every time, on plain
main. CI, with Playwright 1.55, passes.

## What it is

Reproduced here (Playwright 1.63, Chromium 159). The self-test's logic and the
walk are both right. The page changed under them: the browser did.

"math-fixed-colour" has no defect in its own markup. It opens in the dark
contrast theme, typesets a formula inside white words, and switches to the
light theme. Older Chromium left the typeset formula white on the white page;
that is the defect the walk finds. Chromium 159 redraws the formula in the new
theme. I read every element inside the formula after the switch (all black,
like the words) and looked at the picture (black on white). There is nothing
there to find, and the walk finds nothing.

So on the day the Playwright pin moves, the self-test goes red on main although
nothing is broken. And on the newer browser the real fault the rule guards
against no longer happens by that route.

Not done: the same reading on CI's browser (Chromium 140). Its download is
blocked from this session. That CI passes says the old browser still shows it.

## The change

- A new planted page, `math-part-fixed-colour`: the page's own style gives the
  formula's part a fixed white and keeps it out of forced colours
  (`math-span::part(render) { color: #fff; forced-color-adjust: none; }`). That
  is a defect on any browser. The walk must find it in the light theme and
  nothing in the dark one, where white is the theme's text colour.
- "math-fixed-colour" is **unchanged and still a must-find** (the owner's rule:
  never loosen a test). A note beside it says it depends on the pinned browser,
  what will happen when the pin moves, and that what becomes of it then is the
  owner's decision.
- Three comment lines beside the pin in the setup action point to that note.

## Checks

- In the browser here (Chromium 159): the new page is found in light, nothing in
  dark. The old page fails here exactly as reported, and is meant to.
  **The whole self-test is therefore red on this machine and I could not see it
  green.** On CI's browser the old page passes today; the new page must pass
  there too, and that is the one thing to confirm: audit four on Playwright
  1.55 if it has it, otherwise the pull request's own theme-certification run.
- `tests/platform/forcedColorsSelfTestMathPages.test.mjs`: 5 of 5; with the
  existing forced-colours and lockfile tests 39 of 39; the tests that read the
  setup action 48 of 48. `npm run lint`: 0.
- Planted faults, 9 of 9 red. Six against the platform test: the part no longer
  kept out of forced colours, the old page loosened, the new page expecting
  nothing, the new page renamed away, the pointer removed, the pin moved
  without the note. Three in the browser, each making the self-test fail the new
  page by name: the same style without `forced-color-adjust`, the rule made to
  never fire, the part given the theme's own colour.
- Not run: the whole platform suite.
