# The one rig: the real app on the emulators, sealed in, and proved sealed

> **`SCHOOL=1` is NOT what a visitor to the preview sees.** It builds the demo school with this rig's own settings. The preview's command (`npm run demo:school -- --new-student-view`) turns on more switches and adds stand-ins for server functions that `SCHOOL=1` lacks, so with `SCHOOL=1` some screens show a programmer's error no visitor meets ("Message a family" is one). **Before you report what a visitor sees, look at it with `PREVIEW=1`.**

For every lane that opens the app in a browser. It joins four lanes' work: the sealed network and the real build (this lane), the Node guard and the refusing proxy (audit three, first hour), the school made through the app's own server functions (first hour), and the dead-end network card (question screen).

```
npm ci && (cd functions && npm ci) && npx firebase setup:emulators:firestore   # once, before sealing; java too
export RIG_WORK=/some/scratch/folder
bash start.sh                      # build, seal, start, make the school, prove. "proved" is the last line, or do not go on
bash in.sh node my-driver.mjs      # your script, inside the sealed network
bash start.sh stop
```

In your script, instead of Playwright: `import { chromium } from '<this folder>/engine.mjs'`. For a repository driver: `PLAYWRIGHT_MODULE=<this folder>/engine.mjs`. The app is at `http://127.0.0.1:5410/`; `school.json` in `$RIG_WORK` has the made-up teacher and the class code. `RIG_TREE=<checkout>` tests another checkout. `SCHOOL=1 RIG_SCHOOL_TREE=<checkout with the demo school's files>` also serves the demo school on 5420. `PREVIEW=1 RIG_SCHOOL_TREE=<checkout of claude/preview-new-student-view>` runs the preview by its own command, unchanged, behind the same seal, on 5430; the first start waits for its build. `DRIVERS=1` also starts the dev servers the drivers use, on 5188 and 5199.

## Rules

- **Use the sealed network and the page block. Never rely on a browser switch.** The Chromium installed in these containers is a wrapper that sends traffic through the machine's proxy: another lane turned off outside name lookup in Chromium, and five requests still got out.
- **Prove the block with a refused call before any page of the app opens.** `start.sh` does; run `bash in.sh node prove.mjs` again after any change to the rig.
- **A clean log is not proof by itself.** With no network card a browser calls itself offline and the app holds screens back, so nothing is tried. The rig adds a card that leads nowhere, and the proof opens Students and Grades and looks for a made-up student.

## What stops what

**The sealed network is the lock. The page block is a log for ordinary page traffic, and it has gaps. A clean browser log is NOT proof that the app, or your driver, tried nothing.**

| Trying to leave | Stopped by | Logged in `$RIG_WORK/logs/` |
|---|---|---|
| A page's request: fetch, image, frame, navigation, a new window, a worker's fetch | page block, then the sealed network | `browser.jsonl` |
| A web socket opened by the page itself | page block, then the sealed network | `browser.jsonl` |
| A Node program, such as the functions emulator | `nodeGuard.cjs`, then the sealed network | `node.jsonl` |
| Java (the Firestore emulator) | the refusing proxy if it uses it; the sealed network if it goes direct | `proxy.jsonl`, by proxy only |
| **A shared worker's fetch, a worker's web socket, WebRTC, a tab opened over a CDP session** | **the sealed network only** | **no** |
| **Whatever your driver's own `page.route` or `routeWebSocket` lets on, or everything after `unrouteAll()`** | **the sealed network only.** A driver's own route runs before the rig's; 52 files under `tests/browser` set one | **no** |
| **A local address that redirects outside** | **the sealed network only** | only if something answers, which in the sealed network nothing does |
| **A browser started some other way** | **the sealed network only** | **no** |

The gaps were found by this rig's audit (`claude/lane-ll-audit-browser-walk`). The app itself uses no shared worker, WebRTC or service worker.

**`in.sh` asks the network itself, every time** (`sealed.sh`): only loopback and the dead-end card, no gateway, and a call to an outside address fails. If not, nothing is run. A saved process number is not trusted, because after a container restart it can be another program's. `start.sh` shows this refusal on every start, and `stop` signals only programs inside a sealed network.

`start.sh` also refuses to start if the live project's key is anywhere in the built app, and `engine.mjs` refuses to start a browser outside the sealed network.

## How the proof was itself checked

`prove.mjs` was run with each lock broken, in a scratch copy: page block letting requests on, web sockets not watched, a block that dies on a new window, Node guard off, a browser that says it is offline, the live key left in. Each was caught. The first version missed the first of these, because the sealed network hid it, so the proof now also uses a server that can be reached and is not "this machine". The sealed network itself was not broken on purpose.

## Limits

- Linux, as root.
- Expect refused tries at `metadata.google.internal` and `169.254.169.254`: the Admin library asks whether it runs in the cloud.
- Google sign-in cannot be walked: Firebase's pop-up needs a script from `apis.google.com`, which is refused.
- The Storage emulator is not started: `src/` has no Storage client that I found.
- The live-key check covers the built apps, not the dev servers `DRIVERS=1` starts: there the unswapped file can be read at `/src/firebaseApp.js?raw`. No page imports it.
- It writes `firebase.local-rig.json` in the checkout and removes it on `stop`.

## The walk on it

**The 72 steps need this exact school checkout**, or the 64 school steps fail: `main` `5f52032`, with `tests/browser/teacherWorkflow/` from `claude/district-platform-phase2` at `6f0e93e0d` laid over it, and that commit's `src/platform/algebra/committedWorkSteps.js` added. Give its folder as `RIG_SCHOOL_TREE`. The app imports nothing from that extra file, so the steps show `main`'s own screens.

`differences.mjs` compares times to the minute. Only the class buttons on the teacher's Home and the running exit ticket may differ, by up to 3 minutes. It leaves out pop-up messages, so one that only one engine shows is not reported.

`SCHOOL=1 bash start.sh`, then `bash run.sh <chromium|firefox|webkit>` (`PW_ENGINES=<folder>` if the engine is not the container's own), then `bash in.sh node differences.mjs`. `drivers.mjs` runs the repository's own drivers on the engine named in `ENGINE`.

- `STANDIN=1` runs the code paths of the engine named, on Chromium. It proves the scripts, never the browser; results go under `firefox-standin` or `webkit-standin`.
- `PRETEND=clickfocus,noidle,oldregex,nofullscreen` makes Chromium copy a documented Safari habit (see `engine.mjs`).
- **On a 16 GB machine run one thing at a time.** `ONE=1` queues the drivers. With three lanes of drivers and a walk together, memory ran out and sound drivers went red.
- `ORIGIN=http://127.0.0.1:5430` walks the preview's own build. `NO STAND-IN:` after a step names a server function the page asked for that the build cannot answer: that step shows a screen, not a save. `preview.mjs` shows one screen in both builds and fails if they do not differ.
- **`!!! REACHED` stops the work until it is explained.** It has one known harmless cause: a driver that answers an outside address itself with `route.fulfill` (`teamsEmailPage`, `teamsReportCardPage`). The block cannot tell that from a real answer. Look for the `fulfill` in the driver, and check that the sealed network still has no way out.
- The runner does not start the servers CI starts for `secureAccessParity` (5203) and `accommodationReviewQa` (its own Firestore emulator); start those by hand.
