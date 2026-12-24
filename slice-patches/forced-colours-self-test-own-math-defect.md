# The forced-colours self-test proves the formula rule on a page of its own making

**Second cut. Take this one:** `slice-patches/forced-colours-self-test-own-math-defect-2.patch`
sha256: `14fcf628cd41d99df68ffa73cfa7c5cc02b919a1a9be4a896ebd66279326f782`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525`
Tree after: `27a5cf259b73875604fd3527eed74d1cf5852cc3`
Tests and one docs page only. No workflow, no action, no product code.

The first cut (`…-defect.patch`, sha256 `421be777543f…5e7f`) is superseded: it put
three comment lines in `.github/actions/setup/action.yml`. The integrator asked
for them out. The pointer for whoever moves the Playwright pin is now a section
in `docs/ci.md`, "Before you move the Playwright version", and a line in the
test file's own note. Nothing else differs between the cuts.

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
- `docs/ci.md` gains a short section telling whoever moves the pin what will
  happen and where to read. The platform test holds the note and that section
  to the version the setup action really installs, so moving the pin without
  reading them turns it red.

## Checks

- In the browser here (Chromium 159): the new page is found in light, nothing in
  dark. The old page fails here exactly as reported, and is meant to.
  **The whole self-test is therefore red on this machine and I could not see it
  green.** On CI's browser the old page passes today; the new page must pass
  there too, and that is the one thing to confirm: audit four on Playwright
  1.55 if it has it, otherwise the pull request's own theme-certification run.
- `tests/platform/forcedColorsSelfTestMathPages.test.mjs`: 5 of 5; with the
  existing forced-colours tests 33 of 33; the tests that read `docs/ci.md` 33 of 33. `npm run lint`: 0.
- Planted faults on the first cut, 9 of 9 red; on the second cut the six
  against the platform test again, 6 of 6 red, now with the docs section renamed
  away, the docs no longer naming the owner's decision, and the note no longer
  pointing to the docs. The first cut's six against the platform test: the part no longer
  kept out of forced colours, the old page loosened, the new page expecting
  nothing, the new page renamed away, the pointer removed, the pin moved
  without the note. Three in the browser, each making the self-test fail the new
  page by name: the same style without `forced-color-adjust`, the rule made to
  never fire, the part given the theme's own colour.
- Not run: the whole platform suite.
