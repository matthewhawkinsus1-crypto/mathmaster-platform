# Safari and Firefox walk of the demo school

Branch `claude/lane-safari-firefox-walk`. Base: `main` `5f52032`. Newest first. Findings only. Local build and emulators only, made-up people only.

## 2026-12-23, 01:00 UTC: the rig is safe to use; the two engines are not here

**No Safari or Firefox result exists yet.** No difference has been looked for, and no journey has been walked in any engine.

### Engines (Playwright 1.63.0 on Ubuntu 24.04, x86_64)

| Engine | Build | State |
|---|---|---|
| Chromium 153 | 1243 | already in the container |
| Firefox 155.0 | 1543 | missing |
| WebKit 26.6 | 2359 | missing |

**Browsers downloaded: none.** The lead said yes; the session's own permission check then refused the command before it ran, because it cleared the container's `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` setting. A person has to approve it. Other downloads: npm packages (`npm ci`, root and functions) and the Firestore emulator 1.19.8, fetched by the repository's Firebase tools.

WebKit under Playwright on Linux is not Safari on a Mac or an iPad. One check on a real device is owed whatever this walk finds.

### The rig

The real app, built with the repository's own `vite.config.js` in `firebaseProduction` mode. Only `src/firebase.js` and `src/firebaseApp.js` are swapped, through `tests/browser/emulator/swapModules.mjs`. Real rules and real functions, on the Auth, Firestore and Functions emulators, project `demo-browser-walk`. No file under `src/` changed. Copies are in `safari-firefox-walk/rig/` for reading; they ran from a scratch folder, whose path is written `<scratch>`.

Two blocks, one behind the other:

1. The browser refuses and logs every request that is not to this machine, web sockets included.
2. The browser, the emulators and the functions run in a network namespace that has only the loopback address.

### Proof (Chromium, 1366x768)

| Check | Result |
|---|---|
| Six calls to real Google and Firebase hosts from a blank page, before the build was opened | all refused and logged |
| Opening a real Firestore address as a page | refused and logged |
| One such call with the first block taken away | refused by the namespace |
| A made-up teacher signs in on the real build | reached the teacher's Home; sign-in, role and data calls went to 127.0.0.1 only |
| Non-local requests the build itself tried in that sign-in | none |

Log: `safari-firefox-walk/rig/proof-requests.jsonl`. Picture: `safari-firefox-walk/proof-after-sign-in.png`.

### Not done, and known limits

- The demo school's data is not in this rig yet: one made-up teacher, no class, no student.
- Google sign-in has not been tried here. Firebase's pop-up normally loads a script from a Google address, which the block refuses, so it may not be walkable in this rig.
- No repository browser driver has been run on any engine.
- The Storage emulator is not running.

## Differences

None recorded: not looked for yet.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
