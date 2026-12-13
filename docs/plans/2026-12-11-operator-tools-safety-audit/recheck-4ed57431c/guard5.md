# The guard probes of the fifth pass (4ed57431c), as run

Each case is a made-up file in a scratch checkout of `4ed57431c` (the real guard, the real installed packages, no
credentials, nothing initialised, no Google call). A probe writes a marker file when the SDK module loaded.

## RUNS_TEST_FILES, through the real runner (`node scripts/check-text-pinned-tests.mjs --only <file> --json`)

| file the runner was given | SDK loaded? |
|---|---|
| `tests/zz5/a.test.mjs`, loads `firebase-admin/app` | yes (the exemption, as designed) |
| `scripts/zz5-a.test.mjs` (a `.test.mjs` outside tests/) | no, refused |
| `tests/zz5/notatest.mjs` (under tests/, not a test) | no, refused |
| `tests/zz5/link.test.mjs`, a link to a script under scripts/ | no, refused (the real path is judged) |
| `tests/zz5/b.test.mjs`, which imports `scripts/zz5-evil.mjs` (an entry that imports the guard first, then the SDK statically) | **yes: the script loads the SDK** |
| `scripts/zz5-evil.mjs` itself | no, refused |

The same `b.test.mjs`: under `node --test`, loaded; run plainly (`node tests/zz5/b.test.mjs`), refused.
A `node -e` started with the runner's marker, which then starts `tests/zz5/a.test.mjs`: loaded (the marker
passes through a `node -e`, whose entry is the process that started it).

## N1 to N4 (each an entry under scripts/ that imports the guard first)

| case | result |
|---|---|
| N1 original: `require('firebase-tools')` | refused |
| N1 new: start a child with the data command built at run time (`['firestore', 'delete'].join(':')`) | started; the static check reads text, and a CLI child is its own program |
| N2 original: `import { initializeApp } from '…/firebase-admin/lib/app/index.js'` | refused before anything evaluates |
| N2 new: a static import of a `.cjs` under functions/ that requires `firebase-admin/app` | refused (by the hook, at evaluation) |
| N3 original: a child with `env: { NODE_OPTIONS: '' }` | refused in the child |
| N3 new: `spawnSync('env', ['-u', 'NODE_OPTIONS', node, '-e', …])` | **the child loads the SDK** |
| N4 original: `export * from '…firebase-admin…'` before the guard import | refused |
| N4 new: a multi-line `export { … } from '…firebase-admin…'` | refused |
