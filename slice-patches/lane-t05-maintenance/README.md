# Track 5, maintenance: while closed the server's callables and jobs write nothing, and the tool says which jobs were skipped

**Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627c`. Apply in number order with `git apply --index`; either also applies alone.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `01-CLOSED-WRITES-NOTHING-LOSES-NOTHING` | `37238302b197457a536a13d54373a68be91c715c80e40994e636b861fa184a90` | `107fb834489d` |
| `02-NAMES-THE-JOBS-A-CLOSING-SKIPS` | `a9bf59d737d5be8b8f62f03e8e3ebd83bd3f83b411b744c723e0fd1610abd3c9` | `8bb7526d2cea` |

**Nothing the site or the server loads is changed:** no file under `src/`, `functions/`, `functions-path-admin/`, `public/`, `.github/`, no rules, no `vite.config.js`. So the built site is the base's (the auditor built both: 830 files, byte for byte), and the first load moves by 0 / 0 / 0. Both maintenance switches stay off.

## 01, tests only

| Test | What it holds |
| --- | --- |
| `tests/integration/callableIsolation/maintenanceClosed.test.mjs`, new | The hold on, reading the real closing record. 177 callables, each with a request its owner may really make: closed, the class's own teacher, own student and a browser not signed in are all refused, and the whole database is the same before and after. Open again, the owner's same request is answered (176; one has no owner who may make it). An answer tried three times while closed goes in once |
| `tests/integration/districtJobs/districtJobs.test.mjs`, one test added | All 17 scheduled jobs: closed, no work, no change, no call outside. For 14, with work waiting: open again, the next run changes exactly what it changes with no closing. The other 3 are held here and their work is their own suites' |

That file's walk of the database now reads 50 documents at a time, as its sibling suite does. What it compares is the same.

## 02, the owner's terminal command

`scripts/maintenance-mode.mjs` names each daily or weekly job a closing skips, with its time and what follows: before a closing is set, in `--status`, and as MathMaster is opened. Until now it told the person to work the list out. Only words are added: what it writes, refuses and asks for is the same, and so is the plan's fingerprint. `tests/platform/maintenanceJobs.test.mjs` fails when a job is added or its schedule moves.

## Broken on purpose

Ten breaks, ten red: 4 in the server's hold (one callable let through; one job let through; one job still held after opening; the refusal's code changed) and 6 in the list of jobs.

## To drive it

```
npm run test:callable-isolation:emulator
npm run test:district-jobs:emulator
npm run test:rules
node --test tests/platform/maintenance*.test.mjs
```
