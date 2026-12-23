# Audit of the Safari and Firefox walk

Branch `claude/lane-ll-audit-browser-walk`. Newest first. Findings only; nothing in the product was changed.

## 2026-12-23, S1 checked: FIXED. The cure is sound as an offered draft, with nothing open from this audit

**Read and run:** `1e75a77c0` on `claude/lane-safari-firefox-walk`, over `main` `e9327740c`.

| Patch | sha256 | Tree |
|---|---|---|
| `open-on-older-safari.patch` | `528e9489e13a…` | `7753abae73ad` |
| `device-too-old-notice.patch` | `597c52a94c0c…` | `1b4d75a5f771` over the cure |

Sums and these trees match the lane's message. I did not check the notice's tree without the cure.

- **What changed since the cut I audited:** the script's address now ends in the first 8 characters of the file's own sha256, and the tests follow it. The stand-in file is byte for byte the same, so the fourth verdict's comparisons still hold.
- **It cannot be forgotten:** I changed the file and left the address, and the test went red.
- **Why it cures S1:** the page names the exact copy it needs, so an old copy kept by a device is not used. No change to `firebase.json` is needed.
- **In the browser, both patches together, real sign-in on the emulators, old devices imitated:** see the fourth verdict's table; the same results on this cut. The iPadOS 15.8 level gets in, student and teacher, and asks for the file by its new address. The 15.3 level gets the notice. Today's browser gets in and never asks for the file.
- Tests 15 of 15 with both patches. `index.html` with the cure alone: 2,341 bytes compressed, +110 on main by my measure (the lane says +107).

Still needed, as before: the integrator for `vite.config.js` and `index.html`, the owner's yes and words, and one real iPad on iPadOS 15.8.

## 2026-12-23, R6 checked again: FIXED

`differences.mjs` at `162ee41b0` (the fix is in `517cb7392`). I planted the faults of the third verdict again, in one saved Chromium walk at 1366x768, with `plant-comparison-faults.py`.

| Planted | Before the fix | Now |
|---|---|---|
| Nothing | 0 | 0 |
| Wrong times in 12 control names | 0 reported | all 12 |
| Morning and evening swapped in the same 12 | not tried | all 12 |
| The same 12, two minutes out | not tried | 0, by design: these class buttons may differ by up to 3 minutes |
| Wrong times in 3 steps' answers, the date-and-time boxes among them | 0 reported | all 3 |
| Three made files cut to 40 bytes | 0 reported | all 3 |

The comparison can be used for the other two engines. A pop-up message that only one engine shows is still not reported, as its README says.

**The notice's second check is right:** with `Object.hasOwn` missing and no notice, the app does fail for student and teacher (fourth verdict, section 3).

## 2026-12-23, fourth verdict: the held cure for look-behind, and the notice

**Read:** `claude/lane-safari-firefox-walk` at `c3980bd13` (the cut I was sent, `d1bce0e6…`), then `162ee41b0`, because the lane replaced the patch while I worked. **This verdict is for the current cut:** `open-on-older-safari.patch`, sha256 `4680a496…`, tree `55b642b4f4f7`. Base `main` `e9327740c`. Hashes and trees match the lane's page. Nothing was seen in Safari.

### Verdict: SOUND as an offered draft, with one thing to fix first (S1)

| Asked | Answer | How sure |
|---|---|---|
| 1. Today's browsers: same grading? | **Yes** | Measured |
| 1. The server: untouched? | **Yes** | Measured |
| 2. The stand-in: any text where it differs? | **None found** | Measured, in Node |
| 2. Can a typed answer hang the page? | **Not that I could make it.** The slowest case at 5,000 characters was 108 ms here | Measured, in Node |
| 3. Safari 15.4 to 16.3 | Opens | Imitated |
| 3. iPadOS 15.0 to 15.3 | **Still the error screen**, or the notice if the second patch is taken | Imitated |
| 4. Fetched by a current browser? | **Never** | Seen: 0 requests |
| 5. Content security, serving | No policy blocks it. **Caching needs a rule: S1** | Read |
| 6. First load | Sign-in 0, each Home **+93**, by content. `index.html` 2,231 to 2,329 bytes compressed (+98; the lane says 97) | Measured |

### 1. Grading

- **The two builds are the same program for a current browser.** I compared every built file as a parsed tree, with each pattern written one way, names aside. All but one are the same. The one is the editor's background worker: the patched build keeps a few unused patterns that main's build drops. No look-behind literal is left in the patched build. Styles are the same.
- **The server runs main's code.** The patch has no line under `functions/`. The server is deployed from that folder as it stands, not from the web build, and none of the scripts that run before a deploy reads `vite.config.js`.

### 2. The stand-in against Node's own engine

| Test | Size | Differences |
|---|---|---|
| **The repository's own tests, 36 files on grading, answer forms and reading aloud.** Every look-behind went through the stand-in, and every call was made again on the native engine | 5.8 million calls, 198 patterns | **0**; none refused; none over 60 ms |
| Made-up texts, first cut | 1.8 million | 0 |
| Made-up texts aimed at the second cut's new code: over 500 characters, one pattern used on many texts in turn, a pattern used again inside its own replacement | 240,000 rounds, 857 long texts | **0** |

**These tests can fail.** I planted five faults in the stand-in. The made-up texts caught all five and the repository's tests three. The two they missed were a look-back window of one character, and a fault only in texts over 500 characters.

**Speed.** The first cut took up to 605 ms on 5,000 characters. The second takes 108 ms at worst, in one pattern of 98. An old iPad will be several times slower.

### 3. Old devices, imitated in Chromium with the real sign-in

| Copied | Cure | Cure and notice |
|---|---|---|
| Today's browser | in | in, no notice |
| Look-behind missing only | in, student and teacher | not run |
| iPadOS 15.8: also without the newer built-ins the app names | in, student and teacher | in (student) |
| iPadOS 15.0 to 15.3 | "Something went wrong", student and teacher: `Object.hasOwn` is missing | the notice, before anyone types |

At the 15.8 level, with the first cut, **63 of 63 demo-school steps worked** at 1024x768, all 27 tools included. The demo school has an `index.html` and build file of its own, which the patch does not touch, so I added the same lines there. The lane's page should say it did the same for its "20 of 20".

iPadOS 15.0 to 15.3 matters little, since those iPads can update to 15.8. iPadOS 12 to 14 was not imitated.

### 4 and 5. Fetching, security, serving

- No current browser asked for the file, at sign-in or on Home, as student or teacher.
- There is no content security policy in `index.html` or `firebase.json`, so nothing blocks it. If one is added later, both the inline line and `document.write` will need allowing.
- `document.write` is right here: it is the plain way to make a script run before the app's own.

**S1, fix before landing: the stand-in can go stale.** It has a fixed name and no cache rule in `firebase.json`; Firebase's default is an hour (from memory). It must match the patterns in the app: it holds hand-written equals for some, and refuses any it does not know. After a later deploy that changes one of those, an old iPad could run the new app with the old stand-in, and see the error screen for up to an hour. Cure: the same no-cache rule `index.html` has, or a version in the address. `firebase.json` is not in the patch.

### Smaller points

| # | What |
|---|---|
| S2 | JSXGraph, the graphing calculator's library, reads `RegExp.$1`, which goes through the stand-in. It works in Chromium's engine. Old Safari's is not checked |
| S3 | On iPadOS before 16.4 the secure Test should find no full screen, and not offer it (by reading) |
| S4 | The editor's worker is outside the stand-in's reach, as the lane says. By reading, the page then does the work itself |
| S5 | A pattern put together while the app runs could be refused only then. The 36 test files met none |

### The notice

`device-too-old-notice.patch`, sha256 `ea6a722c…`, over the cure gives tree `1caf897840f1`, as the page says. Its tests and the cure's pass together, 15 of 15. In the browser it showed at the 15.3 level, in place of sign-in, and not at 15.8 or on today's. With both, `index.html` is 2,566 bytes compressed (+335). I did not run it without the cure. **It is a placeholder until the owner writes the words.**

### Also run

Lint exit 0 and the switch ledger exit 0, both on the first cut. The cure's own test, 8 of 8, on the second.

### Not run

- Real Safari, any old iPad, and iPadOS 14 or older.
- The full platform suite. I began it with the comparison on and stopped it, because it was too slow.
- The demo-school steps on the second cut. Its build differs from the first only in the stand-in file; sign-in was run on it.

### What it needs

The integrator's word for `vite.config.js`, `index.html` and, for S1, `firebase.json`. The owner's yes to older iPads, to the bytes, and to the notice's words. Then one real iPad on 15.8, which nothing here replaces.

## 2026-12-23, third verdict: the corrected rig, and a correction of mine

**Read and run:** `claude/lane-safari-firefox-walk` at `41504acce`. Chromium 159.0.8154.112. No attempt reached a real host.

### My correction

**I was wrong about which screens the 64 school steps show.** My first verdict said they test another branch's screens, not main's. The lane has now named its tree: `src` and `functions` of `main` `5f52032`, the demo school's test files from `6f0e93e0d`, and one extra file, `src/platform/algebra/committedWorkSteps.js`. I built it that way. It builds, and the walk gives the same results. **So those steps do show main's screens at `5f52032`.** They still say nothing about the server. My earlier build had failed for want of that one file, and I drew too much from it.

This also settles a row I had left open: "messages cover Create & Assign" at 1024x768 is **CONFIRMED on `main` `5f52032`**, with the same timing (clears in about 9 seconds, stays while a mouse rests on it).

The README still does not say how to make that tree. It should name the two commits and the extra file.

### The five rig findings

| # | Verdict | What I saw |
|---|---|---|
| R1, README | **FIXED**, with one gap | The table is right for the rows it has. It leaves out a **local address that redirects outside**: that gets past the page block, and is logged only if something answers |
| R2, `block.mjs` | **FIXED** | A new window and a **running** service worker's own request are both refused and logged, and the program lives. This was my attempt, not the lane's page fetch |
| R3, `in.sh` | **FIXED** | See the next table |
| R4, live key on the dev servers | **Written down**, not fixed | Enough: nothing imports it and the seal holds |
| R5, default export | **FIXED** | Playwright's own Firefox now refuses. I read the WebKit half, and did not call it |

### Trying to fool `in.sh`

The command was run once, for the real rig. Every other time it was not run.

| Saved number points at | Result |
|---|---|
| The rig (control) | runs |
| A live program on the real network | refused, exit 97; `stop` left it alone |
| An empty network with no card | refused, 97 |
| The rig's card plus a gateway | refused, 97 |
| The right cards, but the outside address answers (the second lock alone) | refused, 97 |
| Nobody, nothing, or words | refused, 97 |
| Process 1, or 0 | not run, but exit 1 from `nsenter`, not 97. Harmless |

One limit: it checks for **a** sealed rig network, not **this** rig's. With two rigs on one machine, a stale number could enter the other one, and `stop` could signal it. Still sealed, so small. Read, not tried.

### Faults planted again on this commit

All caught: page block off, web sockets not watched, refusals not logged, the old `block.mjs` line, Node guard off, Java's proxy off, browser offline, live key left in the build. The seal's own check is in the table above.

### The walk

`run.sh chromium` on the corrected tree: **70 of 72 work, 1 fails (storage refused), 1 not tested (Google)**, at all three sizes. The count is now honest.

### New since the first verdict

| What | Verdict |
|---|---|
| `jobs.py` | **Sound as a list:** 210 commands in 202 files. No browser driver named in a workflow is missing. I did not run the drivers |
| `differences.mjs`, new filter | **Finding R6, fix before the other engines are walked.** See below |
| `STANDIN` | Read only |
| `PRETEND=oldregex` | Fair for the sign-in screen, slightly too harsh elsewhere (second verdict). The other three were read only |
| `engine-list.md` | Second verdict. Row 1's example files and row 6 still need correcting there, unless a later commit has done it |

**R6. The comparison hides every wrong clock time.** It replaces all times with "t", in control names (new) and in what a step reports (older). I planted wrong times in 12 control names and in 3 steps' answers, among them the date-and-time boxes. **It reported 0 differences.** Dates and times are among the likeliest things to differ in Safari, so this is the wrong thing to be blind to. The school's clock is fixed, so only the few labels that really move should be left out, by name.

It also hides a file's size: a PDF of 40 bytes passes as the same. A missing button and a failed step were both reported, as they should be. The filter for pop-up messages works, but it means a message that shows in one engine only is not reported.

### WebTransport, settled as far as it can be

Tried alone: it failed, my listener heard no packet, and nothing was logged. So I have no sign that it gets past the page block.

### Not run

The repository's drivers, `STANDIN`, `PRETEND` other than as said, and Firefox and WebKit.

## 2026-12-23, second verdict: the engine list, and "the app does not open on Safari older than 16.4"

**Read:** `engine-list.md` on `claude/lane-safari-firefox-walk` at `a58233031`. **Checked on:** `main` `e9327740ce0d`, a fresh build. Nothing was seen in Safari: no such engine is here.

### The claim: CONFIRMED, with three corrections

**Safe to tell the owner:** "On an iPad or Mac with Safari older than 16.4, the sign-in page should open and accept the sign-in, and then every student and teacher gets 'Something went wrong on this screen'. Reloading does not help. We have not seen it on a real device."

| Question | Answer | How sure |
|---|---|---|
| Is look-behind in the first load for both roles? | **Yes.** Parsed, not searched as text: four files hold a real one (`algebraicForm`, `answerEquivalence`, `attemptPolicy`, `mathSafeText`), and a fifth, `stackDivisions`, makes one from text as it loads. All five are on both the student and the teacher path. None of the sign-in screen's 17 script files holds any | Measured |
| Does the build tool lower it? | **No.** Vite 8.2.0's default target is Safari 16.4, and there it is left as written | Measured |
| Is 16.4 the right cut-off? | **Yes, from two sources.** The compiler rewrites it for 16.3 (Safari and iOS) and keeps it for 16.4. WebKit's own page on Safari 16.4 lists look-behind among its features | Compiler data and [WebKit](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) |
| Is the lane's stand-in fair? | **Fair for this screen, slightly too harsh in general.** It breaks any file that contains the characters, 29 files. Only 24 hold a real one; the other five hold it in text, which fails when that line runs. My stricter version breaks only the 24, and refuses the rest at run time as old Safari should. **Same screen, student and teacher, and after a reload (student)** | Imitated |

**Corrections to the lane's row**

1. **Its example files are not the ones that stop the app.** `mathSegments.js` and `speechText.js` are not on the first load; they load later. The five are `functions/shared/algebraicForm.mjs`, `functions/shared/answerEquivalence.mjs`, `functions/shared/attemptPolicy.mjs`, `functions/shared/stackDivisions.mjs` and `src/platform/language/mathSafeText.js`. Someone fixing its examples would change nothing.
2. **"The sign-in page works" holds for about Safari 15.4 to 16.3, not for everything older.** The sign-in files use `??=`, which needs Safari 14 (from memory), so on iPadOS 13 or 12 the sign-in page itself should not open.
3. **Say who it touches.** iPads that can never pass iPadOS 15 are the iPad Air 2 and iPad mini 4 ([report](https://tagteam.harvard.edu/hub_feeds/3382/feed_items/6789980/content)); older ones stop at 12. The iPad 5th generation and later can run iPadOS 16 ([Apple](https://support.apple.com/en-us/103267)), so for those an update cures it. From memory: Chrome and Firefox on an iPad use the same engine, so changing browser there does not help.

### How many, and where

- **Built output:** 29 files, with 123 real expressions and 26 more in text.
- **Source:** 104 lines in 41 files. The most are in `src/platform/language/speechText.js` (35) and `functions/shared/answerEquivalence.mjs` (11). 16 of the 41 are under `functions/shared`, which the server grader uses too.

### The smallest cure

| Choice | What it does | Cost |
|---|---|---|
| **A. Say so before sign-in (my pick)** | One check for look-behind, and a plain sentence: this device needs iPadOS 16.4 or newer. The app still does not run there, but the person knows why and does not type a PIN for nothing | One small change. Its words are the owner's. It must sit on the sign-in page or `index.html`, and its first-load bytes must be measured |
| B. Rewrite the five first-load files | Home opens | **Not a cure by itself.** I imitated it, and Home opened for both roles. But 15 further files asked for on the student's Home and 12 on the teacher's were still unreadable, so opening work would fail later, which is worse. Four of the five are shared with the server |
| C. Rewrite all 104 lines | Look-behind would no longer stop the app on Safari 15.4 and later | Changes grading and reading-aloud patterns across 41 files, so it needs the integrator's go-ahead and full parity tests. Other gaps on Safari 15 would then show |
| Not a cure: a lower build target | The compiler only turns the expression into the same one made at run time. **I imitated that: the same error screen** | none |

Choice A was not built or measured.

### The other rows, by how sure they are

"Code" is whether I found the code as described on `e9327740c`. The browser's side is unproven in every row.

| Rank | Row | Code | Verdict |
|---|---|---|---|
| 1 | 9, all site data blocked | as described | **Sure.** Repeated with Chromium's own setting (first verdict). Teachers too |
| 2 | 15, STAAR paste button | as described | **Likely.** A refusal is caught, so little harm |
| 3 | 11, date and time boxes | as described | **Likely** that they look different; harm unknown |
| 4 | 12, keyboard's place lost | `Dialog.jsx:134` as described | **Likely.** Safari not focusing a pressed button is long known. The other four files were not opened |
| 5 | 13, folder menu stays open | as described | **Likely**, follows from row 12. Escape and choosing an item still close it |
| 6 | 5, full screen in the secure Test | as described | **Likely** |
| 7 | 10, storage gone after a week | not traced further | **Likely** for ordinary Safari tabs |
| 8 | 2, Google sign-in | as described; the sign-in domain does differ from the site's | **Plausible, and the most important to try on a real iPad**, since it may stop people getting in |
| 9 | 3, file thrown away after 1 second | as described in the three files I opened | **Plausible.** Whether Safari has taken its copy by then is unknown |
| 10 | 4, Live Challenge sound | sounds are new players, as described. The code waits for a first press, but a press may not unlock later players | **Plausible** |
| 11 | 8, read aloud | as described | **Plausible** |
| 12 | 14, print closes early | `SupportEvidenceReportView.jsx` as described | **Plausible**; the other file was not opened |
| 13 | 7, dragging a term by touch | not re-read | **Unsure** |
| 14 | 6, dragging selects the words | **partly WRONG** | See below |

**Row 6 needs correcting.** Three of its five named files do have Safari's own name for the setting, on the very next line: `LineGraphCanvas.jsx:355`, `GraphFeatureRushGraph.jsx:462`, `InequalityNumberLine.jsx:174`. That was already so on the lane's base, `5f52032`. Inside a student's question, `MathToolMobileLayout.css:183` also covers interactive graph drawings. What is left is `StepByStepAlgebraCore.jsx:2563`, `CoordinatePlane.jsx:995` outside a student's question, the title bars of the two calculators, `ResponsiveMathCanvas.jsx:19` and two wheels.

### Not run

- No real Safari, iPad or older engine. The imitation shows what follows if Safari refuses the expression; it does not show Safari doing it.
- Opening a lesson with the five files fixed: the made-up class has no lesson. That it fails later is judged from the unreadable files.
- The lane's table of other old-version gaps (`container-type`, `color-mix`, `dvh`, `:has()`): not checked.

Scripts: `lookbehind-scan.mjs`, `compiler-cutoff.mjs`, `first-load-syntax.mjs`, `old-safari-imitation.mjs` (its "cured" mode leaves out `stackDivisions`, which is how the fifth file was found) and `old-safari-five-files.mjs`.

## 2026-12-23, first verdict

**Read:** `claude/lane-safari-firefox-walk` at `093a00d` (its base is `main` `5f52032`). The branch moved to `4593cf44f` while I worked. I read that change (one more dev server, and which server a driver is sent to) but did not run it. All results are Chromium 159.0.8154.112. No browser was downloaded.

### In short

1. **The rig is safe to use because of the sealed network, not because of the page block.** Nothing reached a real host in any attempt. The page block in front of the seal has gaps, and through most of them a request leaves **no log line**. So "the log is clean" does not prove that the app tried nothing.
2. **The walk's findings are real, but two statements need correcting.** Its page does not name the demo-school checkout, and the iPad messages do go away by themselves. (Corrected: I first wrote that the 64 school steps did not test main. They did; see the third verdict.)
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

**CORRECTED, see the third verdict:** I wrote here that the 64 school steps test that branch's screens, not main's. That was true of my run, not of the lane's. Theirs ran on main's own source.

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
- The iPad messages row on `main` (since done, third verdict): the walk could not reach that step there. The message files are the same on `main`; the assign window's file is not.
- The product's own test suites: nothing in the product was changed.

## How to repeat it

The scripts are in `ll-audit-browser-walk/`. Run each with the rig up, for example:

`RIG_DIR=<rig folder> REQUEST_LOG=<a new file> bash <rig folder>/in.sh node attack.mjs`

`storage.mjs` makes the PIN that `storage-real-setting.mjs` uses, so run it first. The two iPad scripts also need `SCHOOL_TREE=<demo school checkout>`. `attack-output.txt` is the full result of the attempts at `093a00d`, and `attack-output-41504acce.txt` at `41504acce`. At `093a00d` the script also needed a handler for uncaught errors, because the page block threw. In it, "near server" is the listener on the rig's own card. WebRTC and WebTransport share one UDP counter there, so WebTransport's number proves nothing.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Library, Assign to class, Save Dates, last step, at 1024x768 with a mouse | Two messages cover "Create & Assign", and stay for as long as the mouse rests there | yes | teacher | `src/ui/Toast.jsx:206`, `src/ui/uiKit.css:15` | demo school at `f5ce6a633` |
| Math Tools Lab, Graphing, at 1024x768 | The open tool lies over 8 of the 27 names in the list | yes | teacher | the panel is `.mathmaster-tool-panel`; its cause was not traced | demo school |
| Sign in, in a browser that blocks all site data | Pressing Sign in does nothing and says nothing | yes, but rare | student, teacher | `src/auth/authErrorText.js:36` | emulator, made-up student and teacher |
| Sign in on an iPad or Mac with Safari older than 16.4 (imitated in Chromium) | After signing in: "Something went wrong on this screen", and again after every reload | yes | student, teacher | the five first-load files named in the second verdict | emulator, made-up student and teacher |
