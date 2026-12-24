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

In your script, instead of Playwright: `import { chromium } from '<this folder>/engine.mjs'`. For a repository driver: `PLAYWRIGHT_MODULE=<this folder>/engine.mjs`. The app is at `http://127.0.0.1:5410/`; `school.json` in `$RIG_WORK` has the made-up teacher and the class code. `RIG_TREE=<checkout>` tests another checkout. `SCHOOL=1 RIG_SCHOOL_TREE=<checkout with the demo school's files>` also serves the demo school on 5420. `PREVIEW=1 RIG_SCHOOL_TREE=<checkout of claude/preview-new-student-view>` runs the preview by its own command, unchanged, behind the same seal, on 5430; the first start waits for its build. `DRIVERS=1` also starts the dev servers the drivers use: 5188, 5199 (plain) and 5197 (the repository's stubbed one, which CI puts on 5199 for the accessibility jobs).

## Running CI's browser checks on your patch

`ci.mjs` needs no `start.sh`. It reads your checkout's own `.github/workflows/`, asks the repository's own planner what CI would run for your changes, and runs those jobs' steps as the workflow writes them, with the servers and emulators CI starts.

```
git fetch origin claude/lane-safari-firefox-walk && git worktree add --detach /some/scratch/rig FETCH_HEAD
cd /some/scratch/rig/docs/handoffs/lanes/safari-firefox-walk/rig; export RIG_WORK=/some/scratch/work
node ci.mjs <your checkout> --base origin/main --list          # what CI would run, and why. Runs nothing
node ci.mjs <your checkout> --base origin/main                 # run it. Start it in the background: whole workflows take hours
node ci.mjs <your checkout> --base origin/main --only 'work-view|liveChallengeShellQa'      # by job name or command
node ci.mjs <your checkout> --base origin/main --report        # exit code, seconds and command, for each
```

- **Your checkout needs `node_modules` and `functions/node_modules`** (links are fine). It is never written to: each job works in a copy of the files as they are at that moment, uncommitted ones too.
- **Stopped? Run the same line again.** What passed on exactly these files is not run again. Change one file and everything is new, on purpose.
- **Each job has its own sealed network, `/tmp`, set of programs and build caches,** all gone when it ends, so jobs cannot meet on a port or in a cache. It sees your `node_modules` under a layer of its own: nothing is written to your copy. If `node_modules/node_modules` exists (a stray link to itself, which gives pages two copies of React), nothing is run. Before its first step a job proves that an outside address is refused, by the network and by the page block. If not, it runs nothing.
- One job at a time unless you say `--shards 2`. Each command gets the limit CI gives its whole job, the nightly's too: 45 minutes for each of the four jobs CI splits `warmupReopenJourneys --slow` into (`--nightly`; in one piece it passed 50 minutes here). CI's limit also covers setting up the job, the runner's does not. `--limit 90` gives each command 90 minutes.
- **The fonts are CI's.** Every job asks Chromium which fonts it draws, says so in its log, and runs no step if one differs from CI's. See "Which fonts". Results from before this are kept apart (the results folder now ends in `-cifonts`).
- **The clock is CI's.** No workflow sets `TZ`, and GitHub's Ubuntu machines run on UTC, so every job runs on UTC. If a workflow sets `TZ` for a flow, a job or a step, that step gets it. A job on any machine but Ubuntu is refused. The log names the clock of every step.
- **Read `KNOWN-LOCAL-RESULTS.md` before you call a red yours, or the container's.**
- It does not run the jobs that open no browser (the platform suite, lint, build, the emulator suites); `--list` names them. The browser here is the container's, not CI's, so a pass here is strong evidence and CI still decides.

How it was checked, on `main` `2e9ff54b9927`: a changed sentence in the app turned its check red; a command over its limit is reported so; what passed was not run twice; the checkout stayed clean; with a page block that lets requests on, no step ran; and for a changed file it chose the workflows the repository's planner chose, less one that opens no browser.

### How a lane picks this up

Take a new rig at the START of a run, never in the middle of one. A run under way keeps the rig it started with and counts for what it is.

```
cd /some/scratch/rig && git fetch origin claude/lane-safari-firefox-walk && git checkout --detach FETCH_HEAD
RIG_TREE=<your checkout, with node_modules> bash docs/handoffs/lanes/safari-firefox-walk/rig/alarm.sh     # half a minute; the last line must be "the alarm is proved"
```

If you copied the rig's folder instead, copy the whole folder again: `block.mjs` and `ci-node/node` belong together.

- **An alarm** is a line in the job's `log.txt` that begins `!!! REACHED`, with the address after it. The command's exit code is 9 if it would have been 0. In `commands.tsv` the last column counts such lines, so anything but 0 there is an alarm. Stop, and find out why before anything else.
- **A failure** has no such line, and 0 in that column. The exit code is the driver's own.
- **Both can happen at once:** a driver that fails and rang keeps its own exit code. So look at the column, not only at the code.

### `--still-window`: past the full-screen resize

**Only for work on `main` `c9734b4b6bbe` or earlier.** From `474dd9eef5ed` on the driver does not need it: run it plain.

`node ci.mjs <checkout> --still-window --only secureExamNavigation` runs each chosen job twice: **as CI does, and then again under the name `… STILL WINDOW, NOT CI`**, with its own folder and result. In the second run the page is told it is in full screen and gets the event, but the window does not change, so a driver that resizes afterwards can go on. App and test are untouched. The idea is the third audit lane's.

- **Report both, and never the second alone.** It says nothing about real full screen: entering it, being refused, leaving with Escape, or what the exam does then.
- Full screen is given only just after a click or a key, as a browser gives it, and refused otherwise.
- Checked on `main` `c9734b4b6bbe`: with two planted breaks (focus not given back after the question list closes, nor after a teacher's pause) the second run went red on exactly those two steps, at both sizes. The plain run never reaches them.
- By hand, for one driver: `PRETEND=stillwindow` with `engine.mjs`.

## The server is warmed first

A dev server answers its first page slowly: about a thousand files, each prepared when first asked for. On a busy machine that passes the 8 seconds some drivers allow their first page (`page.goto: Timeout 8000ms exceeded`), on `main` too. So `ci.mjs`, `drivers.mjs` and `in.sh` first ask the server for the driver's page and every file it imports (`warm.mjs`), and only then start the driver. The log says `[rig] warmed …`.

| First page of `afterLastMiss`, three tries each | Cold | Warmed |
|---|---|---|
| Quiet machine, four cores | 5.0 to 5.9 s | 2.8 to 2.9 s |
| All four cores kept busy | 10.0 to 11.2 s | 3.7 to 4.2 s |

- **No test is loosened:** no driver or time limit is changed, no browser is opened, and the warming is outside the command's own time. If it fails, the driver starts all the same, unless the math fonts are refused (next section).
- **It is not CI's condition:** CI's server starts cold, on a machine of its own. If a patch makes a first page much heavier, CI will feel it before this does.
- **It does not cure an overloaded machine.** With three jobs and more at once on four cores, a warmed page still passed 8 seconds. Two jobs at most, and one rig at a time. A driver that starts its own server is not warmed.

## The math fonts

**If `node_modules` in your checkout is a link, a dev server refuses the math fonts (403), and every formula is drawn in a stand-in font of another size.** Found by the student polish audit in the demo-school server; the plain server does the same.

- **The driver is not started if the server refuses them.** The warming asks for the font file itself, at the address the page would use. A refusal prints `[rig] REFUSED: the math font …` and ends with code 97.
- **`ci.mjs` is not affected by a link:** it puts the real folder into each job's copy. **The rig's own servers (`DRIVERS=1`) are not either:** they are told to serve files outside the checkout. Both were checked, with a linked `node_modules`.
- **Affected:** a server you start yourself in a linked checkout, and a driver that starts its own. The second cannot be asked beforehand, so the rig only prints a `WARNING`. Give the checkout a real copy: `cp -al <the other>/node_modules node_modules`, then delete `node_modules/.vite`.
- Built pages are not checked for this: the build puts the fonts in its own folder.

## Which fonts

`tests/browser/support/ciFonts.conf` in the checkout gives the browser CI's fonts. `ci.mjs` always uses it; `in.sh` does for the repository's drivers. Your own scripts and the walk draw in the container's fonts: set `FONTCONFIG_FILE` to that file, by its full path.

| The app asks for | CI draws | This container, without the file | With it |
|---|---|---|---|
| `system-ui` | DejaVu Sans | Inter | DejaVu Sans |
| `"Segoe UI", sans-serif` (most student and teacher screens) | **Liberation Sans** | Inter | Liberation Sans |
| `"Segoe UI", system-ui, sans-serif` (the rush rounds) | DejaVu Sans | Inter | DejaVu Sans |
| `Inter, ui-sans-serif, system-ui, sans-serif` (Math Tools Lab) | DejaVu Sans | Inter | DejaVu Sans |
| `sans-serif`; buttons with no font of their own | Liberation Sans | Liberation Sans | Liberation Sans |
| `serif` | Liberation Serif | Liberation Serif | Liberation Serif |
| `monospace`, and the browser's own date and time boxes where the app sets no font | DejaVu Sans Mono | DejaVu Sans Mono | DejaVu Sans Mono |

- **How CI's column is known:** from the pictures CI itself kept from run `51305968648` on `main` `c9734b4b6bbe`, laid over the same screens drawn here. Three pieces of text in Liberation Sans match dot for dot. The others match by eye, in shape and width; fixed-width text was read from the date boxes on Attendance History and Parent Contacts.
- **The container's columns** come from Chromium (`CSS.getPlatformFontsForNode`), not from `fc-match`, which says DejaVu Sans for `sans-serif` where Chromium draws Liberation Sans.
- **The font file's own comment is wrong on one point:** it says CI draws "Segoe UI" in DejaVu Sans. That is so only where `system-ui` comes next in the list.
- **So Inter was wrong in both directions.** `system-ui` text is wider on CI than in Inter, "Segoe UI" text is narrower. A pass or a red about layout, in Inter, says little about CI.
- **One difference is left:** slanted DejaVu Sans is upright here, because the container lacks the slanted face. In the pictures compared, the widths are the same.

## Which clock

**Until 23 December, 09:55 UTC, `in.sh` ran everything on Chicago time.** That was right for the walk, whose browser should live in the school's zone, and wrong for the repository's own drivers: `warmupReopenDraft.mjs` works out its own times from the machine's zone and failed for it. If you ran a driver through an older `in.sh` and it went red, run it again.

| What runs | Clock |
|---|---|
| `ci.mjs` | the one CI gives that job: UTC today |
| `in.sh` with a file under `tests/browser/`, `certify-interactive-capabilities.mjs`, or `npm` in the command | UTC, as on CI |
| `in.sh` with your own script, and the walk | America/Chicago, so a browser that names no zone is in the school's |
| The rig's servers and emulators | UTC, as the live server functions |

`RIG_TZ=<zone>` before `in.sh` overrides it.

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
- **`!!! REACHED` stops the work until it is explained.** Since 24 December (the rig with `alarm.mjs` in it) an answer that a driver makes up itself with `route.fulfill` no longer rings: it is logged as `standIn`. A real answer rings, one the driver fetched first included, and a CI command that rang cannot end with 0. Known false rings, both on the safe side and in no driver on `main`: a local answer handed on under an outside address, and the first stand-in of a browser opened with `launchPersistentContext`. The sealed network remains the last line; the alarm is not a seal. `drivers.mjs` does not look for the line itself, so read its log. `bash alarm.sh` proves the alarm, needs no running rig, and takes `ENGINE=firefox` too.
- The runner does not start the servers CI starts for `secureAccessParity` (5203) and `accommodationReviewQa` (its own Firestore emulator); start those by hand.
