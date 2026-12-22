# Interactive math tools: what is possible, and what makes them teach

Research for the tools think tank, 22 December 2026. Nothing here changes the product.
How each conclusion was reached, with sources and doubts: [reasoning-log.md](reasoning-log.md).

## The short version

1. **3D is possible on weak machines, within limits.** With the page slowed 6 times, lit solids with shadows still drew at 27 to 30 frames a second here. This was an emulated slowdown, not a real Chromebook (section 1).
2. **WebGL can be missing.** A school can switch it off, and Chrome no longer falls back to software drawing. A 3D tool must still be answerable without it.
3. **Use three.js where solids or surfaces need it, and plain SVG for small scenes.** three.js is MIT licensed and about 134 KB, loaded only when the tool opens (section 2).
4. **Today's 3D planes tool has faults to fix before any redesign.** It cuts off its own planes in every view of a full turn, its Submit button is off a 1366x768 screen, and the planes do not look as if they pass through each other (section 5).
5. **What the student does to the model is not graded.** Only the multiple choice under it is. Grading the moves is the difference between a tool and a form.
6. **A separate "accessible version" is not a safe plan.** The federal rule allows one only where direct access is not possible (section 4).
7. **The platform can already generate and check levels exactly.** Its Question Family engine does this; new 3D level types need new exact checks, and four were tried here (section 6).
8. **The teaching evidence could not be read.** The education research sites are refused by this session's network. Section 3 says which rules have a source and which do not.

## 1. The machine

### What was measured

The same mathematics was drawn three ways, 900x560, turning every frame so the whole scene is redrawn.
Browser: Chromium 159, 4 cores. Slowdown: Chrome's own CPU throttle, 4 and 6 times.

**Frames per second** (60 is the most possible; 30 is the target):

| Scene | Drawn with | No slowdown | 4x | 6x | 6x, 2 cores |
| --- | --- | --- | --- | --- | --- |
| Three planes with grids, axes, labels (about 80 marks) | SVG | 60 | 60 | 60 | 60 |
| | canvas | 60 | 60 | 60 | 60 |
| | WebGL | 60 | 58 | 42 | 40 |
| Curved surface, 900 tiles | SVG | 60 | 22 | **12** | **14** |
| | canvas | 60 | 47 | 31 | **22** |
| | WebGL | 60 | 56 | 44 | 42 |
| Curved surface, 3,600 tiles | canvas | 60 | **14** | **11** | **8** |
| | WebGL | 60 | 40 | 34 | 34 |
| 100 cubes | SVG | 60 | 56 | 44 | 51 |
| | canvas | 60 | 60 | 45 | 53 |
| | WebGL | 60 | 54 | 36 | 41 |
| 500 cubes | SVG | 59 | **17** | **10** | **14** |
| | canvas | 60 | **21** | **14** | **20** |
| | WebGL | 60 | 48 | 43 | 39 |
| 2,000 cubes | WebGL | 56 | 39 | 30 | **27** |
| Lit cone and sphere, shadows, a moving cut | WebGL | 58 | 37 | 30 | **27** |
| **Today's three-plane tool**, turned by mouse | SVG through React | 60 | 50 | 36 | not run |

Bold is below 30. Every number is in [results/](results/), with the slowest frames and the time to the first picture.
Each scene ran once for 2.5 seconds, so treat a gap of a few frames as noise.

### What these numbers are not

- **An emulated slowdown is not a real Chromebook.** It slows only the page's main thread. It does not slow the graphics work, the memory or the disk, and it adds no heat or other tabs.
- **There is no graphics card here.** WebGL was drawn by software on the processor. A real Chromebook has a graphics chip, so WebGL may do better there, but this was not measured.
- **Nobody has run these on a school Chromebook.** One run on a real low-end managed device should come before any promise. The bench is a plain web page, so this takes minutes.

### What it means for a design

| Scene | Use |
| --- | --- |
| Up to about 100 moving marks | SVG. It is smooth, and each part can carry a name. |
| About 100 to 300 moving faces | Either. Canvas is a little faster than SVG and says nothing to a screen reader. |
| Above about 300 moving faces, smooth surfaces, lit solids | WebGL |

- **Do not send every frame through React.** Today's tool costs 28 ms of page time a frame at 6x. A plain SVG scene with more marks costs 7 ms. Change the drawing directly while the student drags, and tell React when they stop.
- **Draw only when something changes.** A still scene should cost nothing.
- **One WebGL drawing per page, released when the tool closes.** Of 24 asked for, 16 stayed alive and the oldest were lost ([bench/limits.mjs](bench/limits.mjs)).
- **First picture:** WebGL took 0.3 to 0.6 seconds at 6x, SVG and canvas mostly 0.1 to 0.2. That excludes the download.
- **Memory:** the page's own script memory stayed under 11 MB in every scene. Graphics memory could not be measured. WebGL gives no way to ask how much there is, and a browser may take the drawing away when it runs out, so handle `webglcontextlost` ([MDN][mdn-webgl]).

### What a school can switch off

These are Chrome's own policy definitions. **How many districts use them is not known.**

| Setting | Effect | On ChromeOS |
| --- | --- | --- |
| [Disable3DAPIs][p-3d] | Pages cannot use WebGL | Yes, since version 11 |
| [HardwareAccelerationModeEnabled][p-hw], set to off | Also turns WebGL off | Listed for desktop Chrome, not ChromeOS |
| [EnableUnsafeSwiftShader][p-sw] | Without it, no software WebGL since Chrome 139 | Listed for desktop Chrome, not ChromeOS |
| [DefaultJavaScriptJitSetting][p-jit], set to block | Slower scripts, and may disable WebAssembly | Yes, since version 93 |

Chromium's own advice is that browsers "do not guarantee WebGL availability", so pages should handle the failure and fall back, for example to canvas ([Chromium][sw]).
With WebGL switched off here, the page got no WebGL at all, and canvas still worked.

## 2. The libraries

### What is already here

- React 19, Vite 8, and JSXGraph 1.13.1. No 3D library.
- JSXGraph loads only when the graphing calculator opens (`src/components/assessment/GraphingCalculatorPanel.jsx:161`). It has a 3D view, but the whole library is 250 KB gzipped.
- **The first-load budget:** a student's Home is 701,435 bytes gzipped and may grow by 8,192 (`scripts/first-load-baseline.json`). It counts files loaded at the start. Every tool is loaded on demand by `src/tools/toolRegistry.js`, so a library imported only inside a tool is not counted.

### The candidates

Sizes were built here with esbuild, minified and gzipped. "Typical" is the parts a math tool needs.
Licences were read from the licence file unless noted.

| Library | Licence | Typical | Whole | Shrinks to what is used? | Last release, releases in a year | Accessibility |
| --- | --- | --- | --- | --- | --- | --- |
| **three** 0.188.0 | MIT | 134 KB | 188 KB | A little | 21 Dec 2026, 10 | None built in. Labels can be HTML. |
| **ogl** 1.0.11 | Unlicense (package and README; no licence file found) | 17 KB | 38 KB | Yes | Jan 2025, 0 | None |
| playcanvas 2.25.0 | MIT | 532 KB | same | No | 17 Dec 2026, 50 | Not checked |
| @babylonjs/core 9.40.0 | Apache-2.0 | 136 KB, up to 369 KB with parts loaded later | 1,230 KB at the start | Yes | 14 Dec 2026, 131 | Not checked |
| @react-three/fiber 9.8.2 | MIT | 246 KB with three | | No: brings all of three | 14 Oct 2026, 7 | An add-on, last released in 2022 |
| zdog 1.1.3 | MIT (README; no licence file found) | 8 KB | 8 KB | No | Jan 2022, 0 | Can draw as SVG |
| pixi.js 8.24.0 (2D) | MIT | 168 KB | | Partly | 18 Dec 2026, 13 | Has an accessibility module |
| phaser 4.3.0 (2D games) | MIT | 417 KB | same | No | 10 Dec 2026, 5 | Not checked |
| konva 10.14.0 (2D) | MIT | 59 KB | same | Not checked | 9 Dec 2026, 23 | Not checked |
| planck 1.4.2 (2D physics) | MIT | 47 KB | same | Not checked | 12 Oct 2026, 3 | Not a drawing library |
| matter-js 0.20.0 (2D physics) | MIT | 27 KB | same | No | Jun 2024, 0 | Not a drawing library |
| mafs 0.21.0 (2D math) | MIT | 94 KB | | Not checked | Oct 2024, 0 | Draws SVG |

**Avoid without a decision from the owner:** p5 (LGPL-2.1, 379 KB), and gsap (its own "no charge" licence, not an open-source one; the full text is on a site this session cannot reach).

### Recommendation

1. **Small scenes: no library.** The platform already has its own 3D arithmetic and SVG drawing in `threePlaneGeometry.mjs`.
2. **Solids and surfaces: three.js, without the React wrapper.** It is the best kept of the light options. ogl is far smaller but has had no release in nearly two years.
3. **2D game feel: no library.** SVG or canvas with the platform's own code. A game engine costs 170 to 420 KB for features a math tool will not use.
4. **No physics engine for graded work.** Results must be the same on the student's machine and the server. Use exact arithmetic.

### A warning about falling back

three.js can also draw a scene as SVG, for 6 KB more. This was tried with WebGL switched off ([picture](pictures/one-scene-two-renderers.png)):

- Solid cubes kept the right shape, but the shading was wrong and one side came out black.
- **Crossing planes were drawn wrongly.** Whole planes are painted in order, so they no longer pass through each other. For a lesson about where planes meet, that is a wrong picture.
- The cure for planes is to cut each plane along the lines where the others cross it, then paint the pieces from back to front. Three planes give at most 12 pieces, which SVG draws easily.

## 3. The craft

**Read this first.** Most education research sites were refused by the network (section 7). Rules are marked **S** where a source was read, **C** where this codebase's own record supports it, and **G** for "NOT VERIFIED, from general knowledge".

### Feedback

- **S** Show the result of every action quickly and clearly ([W3C, cognitive accessibility, 4.5.10][coga]).
- **C** Say what to rethink, not only "Not yet". The code records that "Not yet" alone "told a first-time 3D learner nothing about what to rethink" (`ThreePlaneWorkspace.jsx`, at the feedback panel).
- **G** Let the picture answer first. If a student moves a plane and the crossing line moves, they can judge it themselves before a verdict.
- **G** Separate what happened (at once) from whether it is right (when they ask).

### Productive struggle

- **C** Never let the tool state the answer beside the question. An earlier caption named the kind of system the student was being asked about, and had to be rewritten (`threePlaneDescription.js`, #361).
- **G** Ask for a prediction before the reveal, then let the student test it.
- **G** Make wrong moves possible, visible and free to undo. A tool that blocks every wrong move teaches guessing.
- **G** Fade help across levels instead of offering it all at once.

### When game elements hurt

- **S** Avoid interruptions and moving content the student cannot stop ([W3C, 4.6.1][coga]).
- **S** A time limit must be one the student can turn off, adjust or extend, with narrow exceptions ([WCAG 2.2.1][wcag]). Default to no timer.
- **G** The mathematics should be the move. If the student could win without the idea, or the game would work the same with the math removed, redesign it.
- **G** Points, streaks and ranks can pull attention from the idea and discourage slower students. Reward a found idea, not speed.

### 3D reasoning

- **C** Open on a view where every part can be seen. One fixed angle showed two of three planes as thin slivers (`threePlaneGeometry.mjs`, `legibleCamera`, #361).
- **C** Mark where things meet. See-through planes alone "do not show a student WHERE they meet" (same file).
- **G** Link the 3D model to a flat view and to the numbers, and move them together.
- **G** Give named views (front, top, side). Free turning alone gets students lost.
- **G** Ask students to go both ways: from solid to slice, and from slice to solid.

### A test for any concept

1. What does the student **do** that is the mathematics?
2. Can that action be graded by the server, without the multiple choice?
3. What does a wrong move look like, and what does the student learn from it?
4. Does it work with the keyboard only, without WebGL, and with sound off?

## 4. Accessibility

### The federal rule

- State and local governments' web content must meet **WCAG 2.1 Level AA**, including content provided "through contractual, licensing, or other arrangements" ([28 CFR 35.200][ada-reg]). That covers a vendor's product.
- **Dates:** 26 April 2027 for 50,000 people or more, and 26 April 2028 for smaller governments and special districts ([ada.gov fact sheet][ada-fact]). The regulation page still prints the older dates; the fact sheet says a rule of April 2026 extended them.
- **A separate accessible version is allowed only** "where it is not possible to make web content directly accessible due to technical or legal limitations" ([35.202][ada-reg]). The tool itself must be accessible.
- This is a research summary, not legal advice.

### What W3C asks, and what it means for a 3D tool

| W3C says | For a 3D tool |
| --- | --- |
| All functions work by keyboard, without timed key presses. Dragging to a place counts as something a keyboard can do ([2.1.1][u211]). | Every move has a key: pick a part, move it a step, undo. MouseKeys does not count. |
| Non-text content has a text alternative. A test that would be invalid as text still needs a description of what it is ([1.1.1][u111]). | Say what the scene shows and update it as it changes, without giving away the answer. |
| Name, role and value are available to assistive technology ([4.1.2][wcag]). | Every movable part has a real HTML or SVG control behind it. |
| Parts of a picture needed to understand it have 3:1 contrast ([1.4.11][wcag]). | Edges and crossing lines need it, on see-through colours too. |
| Colour is never the only sign ([1.4.1][wcag]). | Label planes and faces, or give them patterns. |
| Movement that starts by itself and lasts over 5 seconds can be paused, stopped or hidden ([2.2.2][wcag]). | Today's model turns by itself for up to 10 seconds. Dragging it or pressing a key stops it, which may be enough. Stopping at 5 seconds is safer. |
| Nothing flashes more than three times a second ([2.3.1][wcag]). | Applies to win effects. |
| Status messages reach a screen reader without moving focus ([4.1.3][wcag]). | Announce the result of a move. |
| Text can grow to 200% ([1.4.4][wcag]). | Put labels in HTML or SVG, not in the WebGL picture. |

**Not in the federal rule but worth doing:** WCAG 2.2 asks that anything done by dragging can also be done by clicking ([2.5.7][u257]). A keyboard route alone does not meet it. School Chromebooks have no touch screens, and dragging on a trackpad is hard.

### Canvas and WebGL

- A canvas is "just a bitmap" and tells assistive technology nothing about what is drawn ([MDN][mdn-canvas]).
- W3C's graphics module shows the way, with a canvas game as its example: put elements for the scene's objects inside the `<canvas>` ([Graphics ARIA, Example 7][garia]). Browsers expose those elements separately from the canvas ([HTML-AAM][haam]).
- **The pattern to build:** a list of real controls, one per part, that both the keyboard and the mouse act through. The picture only shows the state. This also gives the version without WebGL, and it is what the server grades.
- W3C's advice for immersive scenes adds: let the user reset their view, change speed, ask about an object, and avoid fine movement ([XAUR][xaur]).

## 5. This codebase

### Where a new tool plugs in

There are 27 tools. One more, for calculator technique, exists only with its switch on. A new tool touches these places:

| Step | File |
| --- | --- |
| Name and courses | `src/tools/toolCatalog.js` |
| Loading on demand | `src/tools/toolRegistry.js` (`TOOL_LOADERS`) |
| What it supports | `src/tools/toolCapabilities.js` |
| Checking an authored question | `src/tools/toolSchemas.js` |
| Saving unfinished work | `src/tools/toolStatePersistence.js`, and `usePersistentToolState` in the tool |
| Large view and undo | `src/tools/workViewInventory.js` |
| Phone layout | `src/platform/mobile/mobileToolProfiles.js` |
| Teacher and AI authoring | `src/platform/contract/authoringIntentV5Core.js` |
| Who grades it | `functions/shared/serverGrading/declarations/<tool>.mjs`, listed in `gradingManifest.mjs` |
| The grader | `functions/shared/serverGrading/tools/<tool>.mjs`, listed in `toolGraders.mjs` |
| Its mathematics | `functions/shared/toolMath/<tool>/` (no React, no page, no clock) |
| Worked solution | `src/tools/shared/reviews/<tool>Review.js` |
| Points value and hints | `functions/shared/questionValue.mjs`, `src/platform/supports/hints/questionHints.js` |
| Trying it out | `src/dev/MathToolsLab.jsx` |
| Printing and Spanish | `assignmentWorksheetPdfModel.js`, `src/platform/language/packs/` |
| Proof that both graders agree | `tests/tools/<tool>SharedGrading.test.mjs` |

This list came from following one recent tool, Matrix Lab. Full guide: `docs/architecture/adding-server-grading-to-a-tool.md`. The model to copy is Complex Plane Lab.
`tests/platform/serverGradingCoverageGate.test.mjs` fails if the grading decision is missing.

**Two ways in.** A new mode of an existing tool is smaller than a new tool. The 3D planes are a mode (`spatial`) of Systems Workspace.

### How it is drawn, graded and reviewed

1. `src/QuestionEngine.jsx` looks the tool up in the registry and draws it.
2. The tool reports the student's work as plain data (`useReportToolWork`). It never sends a verdict.
3. On Check, the browser runs the shared grader for quick feedback. The server runs the same code on the same data, and the server's result is the one recorded.
4. The student sees the worked solution through `src/SolutionReviewPanel.jsx`. A teacher looks at responses in `src/components/teacher/StudentResponseInspector.jsx`.

**About the answer key.** The brief says the key is never in the browser. That is true only on **secure Tests**, retests and corrections, for tools listed in `functions/shared/secureToolCertification.mjs`: the server sends an allowed list of fields and keeps the answer. In ordinary practice the browser grades too, so it has what it needs to work out the answer. A new tool is not allowed on a secure Test until it is added there.

**What this means for a 3D tool:** the graded work is the state (which plane, which position, which slice), stored as exact numbers or steps. It is never a screenshot, a camera angle or a pixel. If snapping makes positions exact, the server can grade the build itself.

### Today's 3D planes tool

- **Drawing:** `src/tools/systemsWorkspace/ThreePlaneWorkspace.jsx`, plain SVG with no library. Arithmetic: `functions/shared/toolMath/systemsWorkspace/threePlaneGeometry.mjs`.
- **What it does well:** arrow keys turn it, it is described in words, it respects reduced motion, and it chooses a readable opening view.
- **In the demo:** shot 4 (`docs/plans/2026-12-12-demo-school.md`).

**Why it does not fit 1366x768** (measured on Classwork Q1 of the Day 1 lesson; [the whole page](pictures/today-three-planes-whole-page.png)):

| Part | From the top | On a 768px screen |
| --- | --- | --- |
| Model | 273 to 657 | Fits, just |
| Reset view | 701 to 745 | Under the bar of support buttons |
| Answer choices | 800 to 898 | Off screen |
| Submit | 912 to 956 | Off screen |

This is without the app's own bars, so in the app it starts lower. The causes:

1. **Everything is stacked.** The task, the title bar and a two-line instruction take 273px before the model. The question comes after it.
2. **The model cuts off its own planes.** All 63 views of a full turn had a plane outside the picture, by up to 73px. The scale is `0.42 x size / R`, which fits half a cube's side. A turned cube reaches its corners, 1.73 times farther. To always fit, the number must be at most 0.289.
3. **Space is wasted at the sides.** The box is 560 wide and 384 tall, but the drawing is square. The style sheet limits the width too, and the tool's inline `maxWidth: 560` overrides it.

**Why it feels like a form:**

- The grader reads only `{ responses }`, the answers to the choices (`serverGrading/tools/systemsWorkspace/graphical.mjs`, `spatial`). Turning the model or hiding planes changes nothing. A student can answer without touching it.
- Whole planes are painted in order (`orderedPolygons`), so they overlap instead of passing through each other. The dashed lines do that work.

### A gap 3D would fill

TEKS **G.10A** asks students to identify cross-sections of solids, and solids made by turning a flat shape. The Geometry lane's own plan marks it "In part: No solid or slice can be drawn" (`docs/plans/2026-12-22-geometry-precalculus-calculus.md` on `claude/lane-new-courses-geometry-precalc-calculus`). Its plan for calculus volumes by slices waits on the same missing piece.

## 6. Generated levels

### What exists

The Question Family engine (`functions/shared/questionFamily*.mjs`) already does most of this:

- It draws from finite lists, so the number of different questions can be counted.
- Each family names its rules, and a question that breaks one is refused.
- The answer comes from the same numbers as the question.
- It works in exact fractions (`questionFamilyExact.mjs`) and re-checks **the equation the student will see**, not what the generator meant.
- A delivered question can be rebuilt on the server from its record.

### What was tried here

[bench/verifyLevels.mjs](bench/verifyLevels.mjs) runs in under a second. Three of the four kinds are judged by two separate methods that must agree.

| Level | Checks | Result |
| --- | --- | --- |
| Three planes: one point, none, or endless | The platform's own classifier against exact row reduction | 3,000 systems, no disagreement |
| Which shapes fold into a cube | Folding against rolling a die over the shape | 35 shapes, 11 fold, agreed on all |
| Slicing a cube | Exact corners against sides left on the faces | 432 cuts, 3 to 6 sides, no disagreement |
| Turn a block to match a picture | Search of every position (one method) | 24 positions, at most 3 quarter turns; a mirror-image goal is caught as impossible |

The checks were also broken on purpose, and each one failed as it should. The slice check first failed for a real reason: a cut along the cube's edge was counted twice.

### The steps for a level

1. **Generate** offline from finite lists of whole numbers or fractions.
2. **Solve** by a second method that does not share the generator's code. Record the fewest moves.
3. **Refuse** a level that cannot be solved, has more answers than intended, is already solved at the start, or has a feature off screen.
4. **Accept every right answer.** If two builds are right, the grader tests the property, not one stored answer.
5. **Check the picture:** the opening view shows every part. Exact arithmetic decides right and wrong. Decimals are only for drawing.
6. **Run the real grader** on the solver's answer (must pass) and on common wrong answers (must fail).
7. **A teacher approves** the set, seeing each level, its answer and its difficulty. Store the approved level with a fingerprint, and refuse to show one whose fingerprint has changed.
8. **AI may suggest** a story or a theme. It never decides an answer, and its text passes the same checks and the teacher.

Steps 1 to 4 and 6 follow the family engine's design. The approval step and the fingerprint lock in step 7 are proposals; whether an existing approval screen can be reused was not checked.

## 7. What is still open

**Hosts refused by the network, for the integrator.** In order of use:

1. `ies.ed.gov`, `eric.ed.gov`, `files.eric.ed.gov`: practice guides and studies on feedback and struggle.
2. `im.tea.texas.gov`: Texas's math quality rubric. A search summary says it has a productive struggle section. The file itself was not read: `/sites/default/files/rubrics/sboe-approved-imra-k-12-math-quality-rubric.pdf`.
3. `pmc.ncbi.nlm.nih.gov`, `www.frontiersin.org`, `journals.plos.org`, `arxiv.org`, `doi.org`: open studies on games and 3D reasoning.
4. `www.nctm.org`, `nap.nationalacademies.org`, `udlguidelines.cast.org`: teaching guidance.
5. `phet.colorado.edu`: design notes for math and science simulations. Its public code is now marked out of date.
6. `support.google.com`, `chromeenterprise.google`: ChromeOS details and device lists.
7. `web3dsurvey.com`, `caniuse.com`: how many devices support WebGL.
8. `www.ecfr.gov`, `www.federalregister.gov`, `www.section508.gov`: the current text of the accessibility rule.
9. `gsap.com` was not tried; the gsap licence is there.

**Not answered:**

- Real Chromebook speed. It needs a device.
- How common WebGL is on school devices, and how many districts switch it off.
- The teaching rules marked G.

## How to run the bench

```sh
# 1. Put three and esbuild in a folder outside the repository
mkdir /tmp/bench-libs && cd /tmp/bench-libs && npm init -y && npm i --ignore-scripts three@0.188.0 esbuild
# 2. Build the page (from the repository)
cd docs/research/interactive-tools/bench
NODE_PATH=/tmp/bench-libs/node_modules /tmp/bench-libs/node_modules/.bin/esbuild bench.js --bundle --splitting --format=esm --minify --outdir=/tmp/bench-page
cp index.html /tmp/bench-page/
# 3. Run it (about four minutes; one scene at a time)
node runBench.mjs /tmp/bench-page /tmp/bench.json
```

On a real Chromebook, serve `/tmp/bench-page` and open `index.html?scene=solid&draw=webgl&show=1`. The page prints its own frames per second, so no developer tools are needed.
Scenes: `planes`, `surface`, `cubes`, `solid` (WebGL only). Add `&n=500` for the number of cubes, or `&n=30` for the surface.

[mdn-webgl]: https://github.com/mdn/content/blob/main/files/en-us/web/api/webgl_api/webgl_best_practices/index.md
[mdn-canvas]: https://github.com/mdn/content/blob/main/files/en-us/web/html/reference/elements/canvas/index.md
[p-3d]: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/Disable3DAPIs.yaml
[p-hw]: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/HardwareAccelerationModeEnabled.yaml
[p-sw]: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/EnableUnsafeSwiftShader.yaml
[p-jit]: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/ContentSettings/DefaultJavaScriptJitSetting.yaml
[sw]: https://github.com/chromium/chromium/blob/main/docs/gpu/swiftshader.md
[wcag]: https://www.w3.org/TR/WCAG21/
[u111]: https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html
[u211]: https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html
[u257]: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
[garia]: https://www.w3.org/TR/graphics-aria-1.0/
[haam]: https://www.w3.org/TR/html-aam-1.0/
[xaur]: https://www.w3.org/TR/xaur/
[coga]: https://www.w3.org/TR/coga-usable/
[ada-reg]: https://www.ada.gov/law-and-regs/regulations/title-ii-2010-regulations/
[ada-fact]: https://www.ada.gov/resources/2024-03-08-web-rule/
