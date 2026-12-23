# A local rig that cannot reach a real service

Runs the real app on the Firebase emulators with an invented school, and refuses and logs every request to a host that is not this machine.

```
npm ci && (cd functions && npm ci)      # once; java is needed too
bash start.sh                           # emulators and the app on http://127.0.0.1:5299
node school.mjs                         # in another shell: the invented school
node drive.mjs                          # walks it, prints whatever tried to leave
pkill -TERM -f rig/start.sh             # stops everything and removes the two files it wrote at the root
```

| File | What it does |
|---|---|
| `localOnly.mjs` | The block for the browser. **Use this in any driver:** `openLocalOnly()` instead of `chromium.launch()`. Two locks: Chromium's own host rules (no name but localhost resolves, no proxy), and a handler that refuses and logs. It proves both before giving you a page. |
| `localOnly.cjs` | The block for the emulators' Node processes: refuses and logs any socket that leaves this machine. |
| `firebase.js`, `firebaseApp.js`, `vite.config.mjs` | The two modules with the live project's settings are swapped for ones on the emulators, project `demo-first-hour`. |
| `start.sh`, `firebase.emulators.json`, `school.mjs`, `drive.mjs` | Start and stop, the ports, the school, the walk. |

`openLocalOnly({ blockAllSiteData: true })` opens the full Chromium with its own "block all cookies" setting, so the browser itself refuses all storage.

**What it logged on 2026-12-23** (sign-in and its errors, "Continue with Google", the teacher's screens in both views, a student's six pages). `drive.mjs` counts every press, and names what it could not press: five Setup screens in the usual view, which the new view opened, and Math Tools in the new view, left out on purpose. **The first two runs that day did not open the student's pages after Home**, and did not say so; the count was added for that.

- The browser tried one address: `https://apis.google.com/js/api.js`, a script, no body, only when "Continue with Google" is pressed.
- The emulators' processes tried three hosts at start: `metadata.google.internal`, `169.254.169.254` (is this a Google machine?) and `registry.npmjs.org` (`npm show`, a version check).

Not covered: the Firestore emulator is a Java process, outside `localOnly.cjs`. With the script refused, the emulator's own Google window does not open; by reading, that window also loads styles and scripts from `fonts.googleapis.com` and `unpkg.com`.

**Three faults of the rig, mended on 23 December in the second hour:** `localOnly.cjs` now drops the machine's proxy and Google Cloud settings, because a proxy on this machine was a way out it would have allowed; the browser's block no longer fails on the first request of a new window; the school's class is "Period 3", the name the screens offer, so its bell times apply. That pass tried one more address, refused: `outlook.office.com`, the compose page, when "Open in Outlook" was pressed.

The app's server does not watch files: after changing product code, start it again, or start a second one with `--port 5298`.
