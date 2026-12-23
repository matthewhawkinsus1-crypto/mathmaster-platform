# Where this app leans on behaviour that differs in Safari or Firefox

Read from the source at `main` `5f52032`, 23 December 2026. **Nothing here was seen in Safari or Firefox**: neither is installed. Ranked by what a visiting teacher on an iPad would meet first.

**How sure:**
- **Bundled** = shown by a tool in `node_modules`, with no network. Only two hold any such data, the JavaScript and CSS compilers; there is no `caniuse` or MDN set here.
- **Imitated** = I made Chromium behave as Safari is documented to, and saw what the app does. It shows the consequence, not that Safari does it.
- **Read** = the code is as described; that the browser differs is from general knowledge, and needs the engine or a real iPad.

## Ranked

| # | What a person would meet | Where | Safari / Firefox behaviour | How sure | Needs |
|---|---|---|---|---|---|
| 1 | **iPad or Mac on about Safari 15.4 to 16.3: the sign-in page works, then "Something went wrong on this screen" for everybody. Reloading cannot help.** On much older ones the sign-in page itself should not open either | The five files that stop it, all loaded before Home for students and teachers: `functions/shared/algebraicForm.mjs`, `answerEquivalence.mjs`, `attemptPolicy.mjs`, `stackDivisions.mjs` (the integrator's: grading) and `src/platform/language/mathSafeText.js`. In all, 104 look-behind lines in 41 files (`older-safari.md`). Vite's default build target is Safari 16.4 | Safari before 16.4 cannot read `(?<!…)`, so the whole file fails | **Bundled** (the compiler rewrites it for 16.3, not for 16.4) and **imitated** (none of the six sign-in steps gets in). Confirmed by this lane's audit on `main` `e9327740c` | Owner's word on the oldest iPad to support |
| 2 | **"Continue with Google" on an iPad or Mac: the Google window may be blocked, and the fallback then may bring the person back still signed out, with no message** | `src/auth/authService.js:151` waits for storage before opening the window; `:162` falls back to a redirect; a failed return goes only to the console (`:175`). The sign-in domain (`src/firebaseApp.js:27`) is not the site's own (`src/platform/runtime/buildFreshness.js:22`) | Safari blocks a window opened too long after the tap. Safari 16.1+ and recent Firefox keep the other domain's storage apart, which breaks the redirect | Read | **A real iPad.** This rig cannot walk Google |
| 3 | **Printing a worksheet or answer key, or exporting grades: the file may fail to save if the person takes more than a second over Safari's "Download?" question** | The file is thrown away after 1 second: `src/platform/resources/assignmentWorksheetPdf.js:368`, `src/components/teacher/GradeTransferCenter.jsx:91`, `SupportEvidenceReportView.jsx:44`, `caseReview/StudentCaseReviewView.jsx:83`. At once: `src/TexasStandardsDashboard.jsx:42`, `ParentContactCenter.jsx:132`, `ClassroomSyncReview.jsx:52`, `src/components/admin/PastedRosterDialog.jsx:77` | iPad Safari asks before downloading | Read | Real iPad |
| 4 | **Live Challenge: sounds may be silent.** The effects and announcer are new players started by the game, not by a tap | `src/platform/liveChallenge/liveChallengeAudio.js:249`, `:265`; a student's own: `liveChallengePlayerSound.js:51`; the timer's bell: `src/app/teacher/useLiveTeachingTimer.js:29` | Safari wants a tap for each player, unless the person allows sound for the site | Read | Real iPad, by ear |
| 5 | **Secure Test: full screen.** iPhone has none; the screen copes by not offering it. On an iPad, leaving full screen by a swipe is counted as leaving it | `src/components/assessment/SecureExamContainer.jsx:728`, `:939`, `:1142`; `src/platform/assessment/examIntegrityLogger.js:68` | iPad Safari shows its own close button, and may warn when typing in full screen | Read | Real iPad, with and without a keyboard |
| 6 | **Dragging on a graph may select the words around it** | `userSelect: 'none'` without Safari's own name for it: `src/tools/shared/CoordinatePlane.jsx:995`, `src/StepByStepAlgebraCore.jsx:2563`, `src/components/assessment/GraphingCalculatorPanel.jsx:1248`, `src/components/CalculatorPanel.jsx:591`, `src/components/common/ResponsiveMathCanvas.jsx:19`, and the two student wheels. The three Live Challenge graphs (`LineGraphCanvas`, `GraphFeatureRushGraph`, `InequalityNumberLine`) already have it | Safari still needs `-webkit-user-select`, 16.4 included | **Bundled** (the CSS compiler adds it for 16.4). These are written in the components, which no build step touches | WebKit |
| 7 | **Dragging a term by touch in step algebra** | `src/StepByStepAlgebraCore.jsx:2462`, `:2880`; `src/StepAlgebraStructureTools.jsx:288`, `:447`. The graph and axis editors turn dragging off for touch, an iPad included (`src/platform/mobile/mobileInteractionFoundation.js:80`) | iPad starts a drag only after a long press | Read | Real iPad |
| 8 | **Read aloud: may say nothing, or use another voice** | `src/platform/language/speechText.js:2398` stops and speaks in the same breath | Safari and Firefox can drop speech started right after a stop; voices differ by device | Read | Real device, by ear |
| 9 | **With all site data blocked, nobody gets in** (finding 1 on the main page) | `src/auth/authService.js:134`, `src/firebase.js:16` | Safari's "Block All Cookies". Ordinary private windows allow storage | Imitated | Real iPad |
| 10 | **"Keep me signed in" and unsent work may be gone after a week away** | Everything in `localStorage` and the database: `src/questionDraftStorage.js`, `src/firebase.js:16` | Safari clears script-written storage after 7 days of not visiting | Read | Cannot be hurried; note for support |
| 11 | **Date and time boxes** look and size differently, and an empty one may show nothing | 9 files hold date-and-time or time boxes, more hold dates; first met: `src/components/teacher/LessonPreflightModal.jsx:1411` to `:1413` and the Assign form | Each browser draws its own. Safari's picker may let a date outside the limits be chosen | Read | WebKit, then iPad |
| 12 | **After closing a window opened with a tap, the keyboard's place is lost** | `src/ui/Dialog.jsx:134`; `AssignmentReferenceSheet.jsx:110`; `GraphingCalculatorPanel.jsx:418`; `SecureExamNavigator.jsx:67`; `TeamsAuditGrid.jsx:245` | Safari does not put the keyboard on a button you press | Imitated: 33 steps of the walk still work, so nothing is blocked. It matters to keyboard and screen-reader users | WebKit |
| 13 | **Library, folder menu (⋯) may stay open** when the person taps elsewhere | `src/AssignmentLibraryBase.jsx:110` closes it only when the keyboard leaves | As row 12 | Read | WebKit |
| 14 | **Support Evidence and Case Review printing** may print the closed-up version | `SupportEvidenceReportView.jsx:177`, `:232`; `StudentCaseReviewView.jsx:186` close the report when the browser says printing ended | iPad Safari may say so early | Read | Real iPad |
| 15 | **STAAR mode's paste button** | `src/components/staar/StaarShell.jsx:791` | Safari shows its own "Paste" bubble first; older Firefox has no such reading, and nothing happens | Read | WebKit, Firefox |

## What will break on old versions, judged from the code

| Feature | Safari needs | Without it here | Where |
|---|---|---|---|
| Look-behind expressions | 16.4 (bundled) | **The app does not open** | row 1 |
| Everything else the build leaves modern | 16.4 (Vite's own list: Safari and iOS 16.4, Firefox 114, Chrome 111) | Hidden behind row 1 | whole build |
| `container-type`, `@container` | 16.0 (from memory) | Narrow layouts of four tools do not switch | `MultiAnswerGrader.css:8`, `LinearMultipleRepresentationsBoard.css:13`, `PolynomialWorkshop.css:61`, `InequalityWorkspace.css:93`, `AlgebraicSystemMode.css:1132` |
| `color-mix` | 16.2 (from memory) | Scroll shadows and tints missing | `WorkViewShell.css:89`, `MathToolMobileLayout.css:308`, `WorkflowFocusMode.css:117`, `src/index.css:268` |
| `dvh` | 15.4 (from memory) | Panels lose their height limit | 22 files, first `WorkViewShell.css:28` |
| `:has()` | 15.4; Firefox 121 (from memory) | **Firefox ESR 115: 59 rules do nothing**, most in `WorkViewShell.css`, `App.css` and `MathToolMobileLayout.css`, so Work View and the phone layout may be wrong | nine files |
| `Object.hasOwn`, `.at()`, `structuredClone`, `crypto.randomUUID` | 15.4 (from memory) | Errors | hidden behind row 1 |
| `text-wrap: balance` | 17.5 (from memory) | Line breaks less even; harmless | 3 files |

**Row 1 has a held cure:** `older-safari.md`. It covers iPadOS 15.4 to 16.3; the rows of this table would then show.

**So for Safari 15 only row 1 matters: nothing after it is reached.** Rewriting the look-behinds for old Safari would not be enough by itself. The compiler turns them into the same expression made later, which old Safari refuses too.

## Looked at and found sound

- **`requestIdleCallback`** (Safari has none): all six users fall back. The walk also passes with it removed.
- **Copying to the clipboard:** the text is made before the copy is asked for, in the ones I opened, so the tap still counts. Reading the clipboard is refused politely where it is missing.
- **Saving a draft when the page closes:** question answers and tools use `pagehide`, which iPad Safari does send. `beforeunload`, which it does not, is used alone only for "leave this page?" warnings.
- **Service worker:** none. **Scroll snapping:** one place, `GraphScenarioMatch.css:426`. **Flex gap:** Safari 14.1, older than anything above.
- **Full screen missing:** the secure Test and the projector both check first.
