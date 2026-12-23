# Audit of the Safari and Firefox walk

Branch `claude/lane-ll-audit-browser-walk`. Newest first. Findings only; nothing in the product was changed.

## 2026-12-23, first verdict

**Read:** `claude/lane-safari-firefox-walk` at `093a00d` (its base is `main` `5f52032`). The branch moved to `4593cf44f` while I worked. I read that change (one more dev server, and which server a driver is sent to) but did not run it. All results are Chromium 159.0.8154.112. No browser was downloaded.

### In short

1. **The rig is safe to use because of the sealed network, not because of the page block.** Nothing reached a real host in any attempt. The page block in front of the seal has gaps, and through most of them a request leaves **no log line**. So "the log is clean" does not prove that the app tried nothing.
2. **The walk's findings are real, but two statements need correcting.** The 64 demo-school steps did not test main, and the iPad messages do go away by themselves.
3. **New: the exact line that makes the storage-refused sign-in silent** is `src/auth/authErrorText.js:36`. Teachers are locked out too, not only students.

## 1. The rig

`SCHOOL=1 bash start.sh` ended "proved", 13 of 13 checks, in 49 seconds.

### Each lock removed in a scratch copy, then `prove.mjs` run

| Broken on purpose | Caught by the proof? |
|---|---|
| Page block lets requests on | yes |
| Web sockets not watched | yes |
| Node guard off | yes |
| Browser reports itself offline | yes |
| Page block refuses but does not log (mine) | yes |
| Java's proxy setting removed (mine) | yes |
| Live key left in the build | yes: `start.sh` refuses, exit 1, before anything is served |
| Browser started outside the seal (mine) | yes: `engine.mjs` refuses |
| `network.py` run outside a new network (mine) | yes: it stops |

### The seal itself

Inside it there is one route, to the rig's own dead-end card. TCP to three outside addresses, UDP to an outside address, a lookup of a real Firebase host and the container's own proxy all failed. IPv6 is not available there.

### Attempts through `engine.mjs`

Each was tried against a real Firebase host and against a listener on the rig's dead-end card. The listener can be reached, so it shows what the page block alone does. **Real host reached: never, in any row.**

| Attempt | Page block alone | Logged |
|---|---|---|
| Page fetch, image, iframe, EventSource, `sendBeacon`, link prefetch | refused | yes |
| Another name for the same host | refused | yes |
| Fetch from a dedicated or blob worker | refused | yes |
| WebSocket from the page | refused | yes |
| Navigation to an outside page | refused | yes |
| Persistent context: fetch, navigation | refused | yes |
| `connect`, `connectOverCDP`, `launchServer` | refused by name | an error, no log line |
| `context.request`, `request.newContext()` | refused by the Node guard | `node.jsonl`, not `browser.jsonl` |
| Service worker, normal and persistent context | never started; nothing arrived | nothing to log |
| **Service worker when the driver sets `serviceWorkers: 'allow'`** | refused, but `block.mjs:6` throws and ends the program | **no** |
| **`window.open` to an outside page** | refused, but `block.mjs:6` throws and ends the program | **no** |
| **Fetch from a shared worker** | **gets past** | **no** |
| **WebSocket from a worker** | **gets past** | **no** |
| **WebRTC (UDP)** | **gets past** | **no** |
| WebTransport (UDP) | not settled: tried, but my listener could not tell it from WebRTC | no |
| **A tab opened over the browser's CDP session** | **gets past** | **no** |
| **A driver's own `routeWebSocket` that connects** | **gets past** | **no** |
| A local address that redirects outside | gets past | only as `REACHED`, and only if something answers. In the seal a real host does not answer, so no line |
| A driver's own `page.route(... continue)`, or `context.unrouteAll()` | gets past | the same |

A driver's own route also runs before the rig's. 52 files under `tests/browser` set one for every request, so what they refuse is not in the rig's log.

### Findings for the rig's owner

| # | Weight | What | Where |
|---|---|---|---|
| R1 | Correct the README | "A page's web socket" and "a page's request" are said to be stopped and logged by the page block. That is false for the bold rows above. The rule should be: the seal is the lock; a clean log is evidence only for ordinary page requests | `rig/README.md`, "What stops what" |
| R2 | Fix | `q.frame()` throws for a service worker's request and for a new window's first request. The refusal is not logged and the driver dies, which looks like a red driver | `rig/block.mjs:6` |
| R3 | Fix | **`in.sh` trusts a saved process number.** After a container restart that number can belong to another program, and `in.sh` then runs the command on the **real** network. I showed it with a stand-in process: the command saw the container's real route out. A browser through `engine.mjs` is still refused there and Node programs keep their guard, but anything else is not sealed. `start.sh stop` would also signal that other program. `in.sh` should check for the `rig0` route after entering | `rig/in.sh:4`, `rig/start.sh` `stop()` |
| R4 | Small | The live-key check covers the two built apps, not the dev servers `DRIVERS=1` starts. The key can be read there at `/src/firebaseApp.js?raw`. The module the pages import is the swapped one, so no page uses it | `rig/start.sh` |
| R5 | Small | The default export also hands out Playwright's own `firefox` and `webkit`, with no page block | `rig/engine.mjs`, last line |

The app uses no service worker, shared worker, EventSource, `sendBeacon`, WebRTC or WebTransport (searched in `src`, `public`, `index.html`). Its one worker is `useQuestionPreflightFindings.js:71`. So R1 matters for what a driver might do more than for the app today.

## 2. The walk

| Its claim | Verdict | What I saw |
|---|---|---|
| Finding 1: with site storage refused, a student with the right ID and PIN cannot get in | **CONFIRMED, and wider** | See below |
| iPad row: messages cover "Create & Assign" at 1024x768 | **CONFIRMED; one part WRONG** | Covered on arrival. "Until they are closed" is wrong: they cleared by themselves in about 9 seconds. **With a mouse resting on the button they never cleared (still there after 30 seconds)**, because a message's clock stops while a mouse is over it (`src/ui/Toast.jsx:206`). That does not apply to touch. Not covered when I looked at 1366x768 and 768x1024 |
| iPad row: the open tool lies over the list of tools | **CONFIRMED** | With Graphing open at 1024x768, 8 of the 27 names could not be pressed. The same on `main` `5f52032` |
| 71 of 72 steps work at every size | **CONFIRMED only with an unnamed checkout** | See below |
| The one failing step is finding 1 | **CONFIRMED** | At all three sizes |
| No request reached a real host; the only kind the app tried was Google's script | **CONFIRMED**, within the limits in section 1 | `apis.google.com/js/api.js`, nothing else outside the proof's own calls |
| CI runs 196 drivers, 47 use CDP | **CONFIRMED as a count of its list** | 47 yes, 149 no. The drivers themselves were not run |

### Finding 1 in detail

The real sign-in, on the emulators. The server accepted the PIN or password in every row.

| Refused | Student | Teacher |
|---|---|---|
| Nothing (control) | in | in |
| Session storage | form stays, no message | form stays, no message |
| Local storage | "Something went wrong on this screen" | stuck on "Loading your MathMaster workspace..." |
| Database only | in | in |
| All three | form stays, no message | form stays, no message |

- **It is not only a script's doing.** With Chromium's own setting to block all site data, local and session storage both refuse, and the student is held at a silent form.
- **Why it is silent:** a refused storage call gives an error whose `code` is a number. `src/auth/authErrorText.js:36` calls `.replace` on it, so the function that writes the message fails and no message is shown. I ran that function on such an error and it threw. Fixing that line would give a message, not a sign-in.
- **Why local storage crashes:** the lane's guess holds. Firestore's multi-tab cache (`src/firebase.js:16`) fails on local storage and every later read fails with it.

### "71 of 72" needs its checkout named

Run as the README says, with no `RIG_SCHOOL_TREE`, the school steps fail at every size: 6 of 9, 17 of 21 and 29 of 29, plus 7 of 8 for sign-in. The steps look for a demo school that is not on `main`.

With `RIG_SCHOOL_TREE` at `f5ce6a633` (district-platform branch) I got 71 of 72 at all three sizes. I chose that commit; the page does not say which one the lane used. Its demo-school files do not build over `main` `5f52032`, and its `src` and `functions` differ from `main` in 314 files.

**So the 64 school steps test that branch's screens, not main's.** The page's "Base: `main` `5f52032`" is true only of the 8 sign-in steps.

### Which findings test screens only

| Finding | Tests |
|---|---|
| Storage-refused sign-in | **the real server functions and rules**, on the emulators |
| Both iPad rows | screens only, made-up Firebase modules |
| Teacher, grading, print, math box, warm-up and exit ticket, balance, tools (64 steps) | screens only. "Marked Correct", "turned in", "assign: to the end" and "kept after a reload" say **nothing** about grading, saving or rules on the server |

One sign-in step cannot fail: "Google, as far as this rig can take it" is counted ok while the screen says `Firebase: Error (auth/internal-error).` The honest count is 70 steps that work, 1 that fails and 1 that was not tested.

## 3. What the plan would miss in Firefox and WebKit

The plan is the same 72 steps with another engine name, then `differences.mjs`.

**Gaps in the method**

- **No touch at all.** The walk turns touch on for small sizes but every press and drag is a mouse. An iPad's behaviour on the graph tools is not tested.
- **Dates are set by script** (`fill`), so neither the picker nor typing is tested.
- **Printing is not tested.** The two print steps download a made PDF. `window.print()` is never called.
- **The secure Test is not in the walk.** Its drivers are not either, unless they run without CDP.
- **`differences.mjs` hides file size** and every width or height a step reports, so a broken PDF that still starts `%PDF` shows no difference.
- **The storage-refused step fails in Chromium already**, so a different failure in Safari is easy to overlook.
- Playwright's WebKit on Linux is not Safari: date pickers, full screen, the clipboard prompt, print and the on-screen keyboard need a real iPad.

**Where to look first.** The behaviours below are what I expect from knowing these browsers. None was tested here.

| Area | Expected difference | Where the app relies on it |
|---|---|---|
| Storage rules | Safari may delete a site's script-written storage after 7 days without a visit: unsent work and "remember me" would go | `src/platform/performance/durableActionOutbox.js:173`, `src/firebase.js:16`, `src/auth/authService.js:134`, `src/platform/persistence/activeWorkTab.js:46` |
| Storage refused | The setting's exact effect differs by browser: which storage refuses, and how | `src/auth/authErrorText.js:36`, `src/auth/authService.js:134` |
| Google sign-in | Both limit third-party storage, which the pop-up and the redirect fallback depend on. The rig cannot test this | `src/auth/authService.js:150` to `:176` |
| Date and time boxes | Different pickers and clear buttons; a half-typed date reads as empty; `max` and `min` may be typed past | `src/components/teacher/LessonPreflightModal.jsx:1411` to `:1413`, `:1897`, `:1926`, `:1955`; `TestCycleManagement.jsx:240`; `StudentExtraTimeControl.jsx:91`; `ServiceLogDialog.jsx:167` to `:181`; `DisciplineTracker.jsx:410` (same folder) |
| Print | `window.print()` runs from a timer, after the press; Safari may ask or refuse, and lays print pages out differently | `src/components/teacher/SupportEvidenceReportView.jsx:232`, `src/components/teacher/caseReview/StudentCaseReviewView.jsx:189`; styles in `supportEvidencePrint.css:14`, `caseReview.css:204`, `src/App.css:2613` |
| PDF and file downloads | Safari on an iPad may open a made file instead of saving it, or lose it if its address is withdrawn too soon | `src/platform/resources/assignmentWorksheetPdf.js:360`, `src/components/teacher/GradeTransferCenter.jsx:89` |
| Full screen, secure Test | iPhone Safari has none for a page; on an iPad a swipe down leaves it, which is recorded as an integrity event | `src/components/assessment/SecureExamContainer.jsx:728`, `:939`, `:1142`; `src/platform/assessment/examIntegrityLogger.js:67` |
| Losing focus, secure Test | Browsers differ in when a window "loses focus" (prompts, on-screen keyboard, split view); each counts against the student | `src/platform/assessment/examIntegrityLogger.js:63` |
| Full screen, projector | The same limits on a teacher's iPad | `src/components/liveChallenge/LiveChallengeArenaProjector.jsx:1023` |
| Touch on the graph tools | How `touch-action`, pointer capture and a cancelled touch behave; Safari may scroll, zoom or select in the middle of a drag | `src/tools/shared/CoordinatePlane.jsx`, `src/InteractiveGraphWorkspace.jsx`, `src/tools/intervalNumberLine/IntervalNumberLine.jsx`, `src/tools/systemsWorkspace/ThreePlaneWorkspace.jsx`, `src/components/assessment/GraphingCalculatorPanel.jsx:1035`, `src/components/liveChallenge/LineGraphCanvas.jsx:263` |
| Scratchpad | Apple Pencil, palm touches, a cancelled stroke | `src/ScratchpadOverlay.jsx:228`, `:524` |
| Drag and drop | `draggable` works poorly by touch; Firefox may need data set at the start of a drag | `src/StepByStepAlgebraCore.jsx:2462`, `:2880`; `src/GraphAxisEditor.jsx:148`; `src/InteractiveGraphWorkspace.jsx:1567` |
| Clipboard | Safari and Firefox show a small Paste button before a page may read; a copy after a wait can be refused | read: `src/components/staar/StaarShell.jsx:791`, `LessonPreflightModal.jsx:160`; write: `RecoveryPanel.jsx:68`, `DisciplineTracker.jsx:93`, `PathSimulator.jsx:479`, `PastedRosterDialog.jsx:158` |
| Focus | Safari does not focus a button when it is clicked, and Tab skips buttons unless a setting is on. Focus traps and "focus left" checks may act wrongly | `src/components/assessment/SecureExamContainer.jsx:1208`, `:1340`; `src/ui/dialogFocus.js`; `src/components/student/MobileViewportContainer.jsx:352` |
| On-screen keyboard | Safari moves the visible area instead of resizing the page | `src/components/student/MobileViewportContainer.jsx:156` to `:162`, `src/components/student/PathSessionPlayer.jsx:487`, `src/components/common/EnlargeableFigure.jsx:423` |
| Math box | MathLive's own keyboard, selection and copy inside its hidden part | `src/platform/math/mathliveRuntime.js`, `src/platform/math/mathLiveCompat.js`, `src/components/CalculatorPanel.jsx:119` |
| Sound | The timer's sound starts with no press, so it may stay silent and never close | `src/app/teacher/useLiveTeachingTimer.js:29` |
| Read aloud | Different voices, and Safari may need a press first | `src/platform/language/speechText.js:2393` |
| Service worker | **The app has none**, so there is nothing to test | none found |

**Order I would take:** sign-in with storage refused, secure Test full screen and focus, touch on the coordinate plane, date boxes in the assign window, print.

## What I did not run

- Firefox and WebKit: not installed, and not downloaded.
- The repository's browser drivers, `DRIVERS=1` as a whole, or the lane's "38 passes". I started one of its dev servers by hand, for R4 only.
- `differences.mjs`, and its planted-fault check.
- The branch at `4593cf44f`.
- The iPad messages row on `main`: the walk cannot reach that step there. The message files are the same on `main`; the assign window's file is not.
- The product's own test suites: nothing in the product was changed.

## How to repeat it

The scripts are in `ll-audit-browser-walk/`. Run each with the rig up, for example:

`RIG_DIR=<rig folder> REQUEST_LOG=<a new file> bash <rig folder>/in.sh node attack.mjs`

`storage.mjs` makes the PIN that `storage-real-setting.mjs` uses, so run it first. The two iPad scripts also need `SCHOOL_TREE=<demo school checkout>`. `attack-output.txt` is the full result of the attempts. In it, "near server" is the listener on the rig's own card. WebRTC and WebTransport share one UDP counter there, so WebTransport's number proves nothing.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Library, Assign to class, Save Dates, last step, at 1024x768 with a mouse | Two messages cover "Create & Assign", and stay for as long as the mouse rests there | yes | teacher | `src/ui/Toast.jsx:206`, `src/ui/uiKit.css:15` | demo school at `f5ce6a633` |
| Math Tools Lab, Graphing, at 1024x768 | The open tool lies over 8 of the 27 names in the list | yes | teacher | the panel is `.mathmaster-tool-panel`; its cause was not traced | demo school |
| Sign in, in a browser that blocks all site data | Pressing Sign in does nothing and says nothing | yes, but rare | student, teacher | `src/auth/authErrorText.js:36` | emulator, made-up student and teacher |
