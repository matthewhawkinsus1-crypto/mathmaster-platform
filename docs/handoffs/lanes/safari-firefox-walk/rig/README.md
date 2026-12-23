# The one rig: the real app on the emulators, sealed in, and proved sealed

For every lane that opens the app in a browser. It joins four lanes' work: the sealed network and the real build (this lane), the Node guard and the refusing proxy (audit three, first hour), the school made through the app's own server functions (first hour), and the dead-end network card (question screen).

```
npm ci && (cd functions && npm ci) && npx firebase setup:emulators:firestore   # once, before sealing; java too
export RIG_WORK=/some/scratch/folder
bash start.sh                      # build, seal, start, make the school, prove. "proved" is the last line, or do not go on
bash in.sh node my-driver.mjs      # your script, inside the sealed network
bash start.sh stop
```

In your script, instead of Playwright: `import { chromium } from '<this folder>/engine.mjs'`. For a repository driver: `PLAYWRIGHT_MODULE=<this folder>/engine.mjs`. The app is at `http://127.0.0.1:5410/`; `school.json` in `$RIG_WORK` has the made-up teacher and the class code. `RIG_TREE=<checkout>` tests another checkout. `SCHOOL=1 RIG_SCHOOL_TREE=<checkout with the demo school's files>` also serves the demo school on 5420. `DRIVERS=1` also starts the dev servers the drivers use, on 5188 and 5199.

## Rules

- **Use the sealed network and the page block. Never rely on a browser switch.** The Chromium installed in these containers is a wrapper that sends traffic through the machine's proxy: another lane turned off outside name lookup in Chromium, and five requests still got out.
- **Prove the block with a refused call before any page of the app opens.** `start.sh` does; run `bash in.sh node prove.mjs` again after any change to the rig.
- **A clean log is not proof by itself.** With no network card a browser calls itself offline and the app holds screens back, so nothing is tried. The rig adds a card that leads nowhere, and the proof opens Students and Grades and looks for a made-up student.

## What stops what

| Trying to leave | Stopped by | Logged in `$RIG_WORK/logs/` |
|---|---|---|
| A page's request | page block, then the sealed network | `browser.jsonl` |
| A page's web socket | page block (it has a handler of its own: a request block does not see web sockets), then the sealed network | `browser.jsonl` |
| A page in a persistent context opened through `engine.mjs` | the same two; `connect`, `connectOverCDP` and `launchServer` are refused | `browser.jsonl` |
| A browser started some other way | the sealed network only | **not logged** |
| A Node program, such as the functions emulator | `nodeGuard.cjs`, then the sealed network | `node.jsonl` |
| Java (the Firestore emulator) | the refusing proxy if it uses it; the sealed network if it goes direct | `proxy.jsonl`, by proxy only |

What the sealed network adds is that it does not matter which program it is: there is no route out. What it lacks is a log, so the others stand in front of it.

`start.sh` also refuses to start if the live project's key is anywhere in the built app, and `engine.mjs` refuses to start a browser outside the sealed network.

## How the proof was itself checked

`prove.mjs` was run with each lock broken, in a scratch copy: page block letting requests on, web sockets not watched, Node guard off, a browser that says it is offline, the live key left in. Each was caught. The first version missed the first of these, because the sealed network hid it, so the proof now also uses a server that can be reached and is not "this machine". The sealed network itself was not broken on purpose.

## Limits

- Linux, as root.
- Expect refused tries at `metadata.google.internal` and `169.254.169.254`: the Admin library asks whether it runs in the cloud.
- Google sign-in cannot be walked: Firebase's pop-up needs a script from `apis.google.com`, which is refused.
- The Storage emulator is not started: `src/` has no Storage client that I found.
- It writes `firebase.local-rig.json` in the checkout and removes it on `stop`.

## The walk on it

`SCHOOL=1 bash start.sh`, then `bash run.sh <chromium|firefox|webkit>` (`PW_ENGINES=<folder>` if the engine is not the container's own), then `bash in.sh node differences.mjs`. `drivers.mjs` runs the repository's own drivers on the engine named in `ENGINE`.

- `STANDIN=1` runs the code paths of the engine named, on Chromium. It proves the scripts, never the browser; results go under `firefox-standin` or `webkit-standin`.
- `PRETEND=clickfocus,noidle,oldregex,nofullscreen` makes Chromium copy a documented Safari habit (see `engine.mjs`).
- **On a 16 GB machine run one thing at a time.** `ONE=1` queues the drivers. With three lanes of drivers and a walk together, memory ran out and sound drivers went red.
