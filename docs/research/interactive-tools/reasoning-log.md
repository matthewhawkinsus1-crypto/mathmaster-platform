# Reasoning log

Every source below was read on **22 December 2026**. "Here" means measured in this session.
Certainty: **high** (read or measured directly), **medium** (reasoned from what was read), **low** (general knowledge).

## 1. The machine

| Conclusion | Based on | Certainty and doubts |
| --- | --- | --- |
| SVG is fine to about 100 moving marks and fails by 500 to 900 | Here: `results/drawing-*.json` | High for this machine. The exact limit on a Chromebook is unknown. |
| WebGL holds as scenes grow | Here: at 6x, 43 frames a second at 500 cubes and 30 at 2,000 | High here. The graphics card was software, and the throttle does not slow it. On a real device the graphics chip decides. |
| Solids with shadows are possible at about 30 | Here: 30 on 4 cores, 27 on 2, at 6x | Medium. It is at the line, not above it. One 2.5 second run each. |
| Today's tool costs far more than its drawing | Here: 28 ms a frame at 6x, against 7 ms for a plain SVG scene with more marks | Medium. The tool also re-reads its geometry and its words each frame. How the 28 ms divides was not profiled. |
| A school can switch WebGL off | Chromium policy file `Disable3DAPIs.yaml`: "prevents webpages from accessing the WebGL API"; `chrome_os:11-` | High that it exists. **How common it is: unknown.** |
| Switching off graphics acceleration is a desktop policy | `HardwareAccelerationModeEnabled.yaml`: `chrome.*:46-`, no ChromeOS line | High for the file as it stands today. |
| No software WebGL fallback since Chrome 139 | `EnableUnsafeSwiftShader.yaml` and `docs/gpu/swiftshader.md` | High. The two agree. The test browser here still used software, as it is a testing build. |
| 16 drawings a page | Here: `bench/limits.mjs`, 24 asked, 16 alive, the first one lost | High for Chromium 159 on this machine. |
| Graphics memory limits | MDN: WebGL has no way to ask; loss can come from running out | High that it cannot be asked. No figure for a 4 GB Chromebook was found. |

**A mistake caught:** in the first version of the bench, the flat drawing and the WebGL drawing looked from different angles, so one plane was edge-on and cheaper to draw. It was fixed and all numbers were taken after that.

## 2. The libraries

- **Licences** were read from the licence file inside each npm package. The exceptions: ogl and zdog have no licence file in the package or at the root of their repository. Their licence is from `package.json` and the README. @react-three/fiber's was read from its repository.
- **Sizes** were built here with esbuild and gzipped at level 9. Vite may differ by a few KB. "Typical" is this lane's own choice of parts.
- **How alive:** release dates and counts are from registry.npmjs.org. Issues and contributors were not checked, because GitHub's API is limited to this repository.
- **three.js over ogl** is a judgement: 117 KB more, for a library still released 10 times a year against none. If size matters more, ogl is a fair choice. Certainty: medium.
- **No physics engine for graded work:** reasoned from this codebase's rule that a grader gives the same result on every machine. Certainty: medium. Some engines promise repeatable results; that was not tested.
- **The SVG fallback draws crossing planes wrongly:** seen here, `pictures/one-scene-two-renderers.png`. High.
- **Cutting the planes into pieces fixes it:** reasoned, not built. Each plane is cut by at most two lines, so at most 4 pieces each. Certainty: medium.

## 3. The craft

- The education sites were refused. Following the brief, nothing was filled in from memory without the mark **G**.
- W3C's cognitive accessibility guidance is about people with cognitive disabilities, not about mathematics lessons. Using it for feedback in general is this lane's step. Certainty: medium.
- The **C** rules are this platform's own notes from classroom and review findings, read in the code comments. They are experience, not studies.
- **A search tool did show a summary** of Texas's math quality rubric. The rubric itself was refused, so it is listed as something to read and not used as a source.

## 4. Accessibility

- **The rule and its dates:** ada.gov has two pages that differ. The regulation page prints 24 April 2026 and 26 April 2027. The fact sheet says an interim rule of 20 April 2026 moved them to 26 April 2027 and 26 April 2028. The fact sheet is newer, so its dates are used. The Federal Register itself was refused. Certainty: high, but have it confirmed before telling a district.
- **No separate accessible version:** 28 CFR 35.202, quoted. Whether a simpler drawing inside the same tool counts as an "alternate version" is a legal question. This lane's reading is that one tool with real controls avoids it. Certainty: medium.
- **2.2.2 and the ten-second turn:** the rule's limit is five seconds. A key press or drag does stop it. Whether that meets the rule was not settled.
- **Elements inside a canvas** are exposed to assistive technology: HTML-AAM says they are "mapped separately". Not tried with a real screen reader here.

## 5. This codebase

- The list of places a tool plugs in came from following Matrix Lab through `src`, `functions` and `scripts`, plus the grading guide. A tool with an unusual need may touch more.
- The layout was measured by drawing the real question through the real `QuestionEngine`, without the app's own bars. The true position in the app is lower. By how much was not measured here; a note in `src/App.css` records that tools started 432 to 481px down before a later fix.
- The cut-off planes: measured on one lesson question. The cause is in the scale, so any question whose planes reach the cube's corners will show it.
- "Can be answered without touching the model" was read from the grader (`spatial` reads only `responses`).
- **The brief said the key is never in the browser.** The code says otherwise for ordinary practice. The README states what the code does.

## 6. Generated levels

- The family engine's design was read in `functions/shared/questionFamilyContract.mjs`, `questionFamilyExact.mjs` and `docs/architecture/question-families-and-practice-recovery.md`.
- The four checks ran here. The counts of 35 six-square shapes and 11 cube nets came out of the program; they also match what is generally known.
- The turning puzzle has one method, not two. Its 24 positions match the number of ways to turn a cube.
- Whether teachers can approve sets of generated levels in an existing screen was **not checked**.

## Not done

- No run on a real Chromebook.
- No look inside other companies' tools. Their sites were refused, and copying is not allowed in any case.
- No check of sound, of phones, or of WebGPU.
