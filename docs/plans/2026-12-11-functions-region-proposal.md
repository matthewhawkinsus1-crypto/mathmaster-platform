# Functions region: today's value, and setting it explicitly

**Date:** 2026-12-11, on the spine's `f2d40398d`.
**For:** the lead. **Decided on 2026-12-11: option (b), done** (see "Done" at the end). The first version of this page changed nothing. Asked as gap 4 of `docs/commercial/2026-12-11-site-claims-ledger.md`, before the site says "United States".

## What deploys today

**Neither codebase sets a region.**
- `functions/index.js:55`: `setGlobalOptions({ invoker: "public", memory: FUNCTION_MEMORY_FLOOR, labels: deployProvenanceLabels })`.
- `functions-path-admin/index.js:40`: `setGlobalOptions({ labels: deployProvenanceLabels })`.
- No function sets its own region: there is no `region:` anywhere in `functions/` or `functions-path-admin/` outside `node_modules`.
- In the manifest each codebase exports (`node scripts/functions-manifest.mjs --dir <codebase>`), all 267 + 4 functions have no `endpoint.region`.

**With no region, the CLI deploys to `us-central1`.**
- `firebase-tools` 13.35.1 reads each function's endpoint (`firebase-functions` 5.1.1 serves `__/functions.yaml` from `__endpoint`; `node_modules/firebase-tools/lib/deploy/functions/runtimes/node/index.js:150-175`).
- An endpoint with no region gets `[api.functionsDefaultRegion()]` (`node_modules/firebase-tools/lib/deploy/functions/build.js:182-183`).
- That default is `utils.envOverride("FIREBASE_FUNCTIONS_DEFAULT_REGION", "us-central1")` (`node_modules/firebase-tools/lib/api.js:69`).
- So today's region is `us-central1`, unless the machine that deploys sets `FIREBASE_FUNCTIONS_DEFAULT_REGION`. Nothing in the repository sets it. `scripts/release-firebase.mjs:109` reads it and falls back to `DEFAULT_FUNCTIONS_REGION = 'us-central1'` (`scripts/lib/releasePlan.mjs:120`).

**The live functions are in `us-central1`.** Two things in the repository show it:
- The web app calls them there: `getFunctions(app)` with no region (`src/firebaseApp.js:40`) calls `https://us-central1-<project>.cloudfunctions.net/...`. The live app could not work if the callables were anywhere else.
- `docs/DEPLOY_FROM_CLOUD_SHELL.md:186` checks the deployed build at `https://us-central1-mathmaster-aleks.cloudfunctions.net/platformBuildInfo`. The release script reads the build the same way (`scripts/release-firebase.mjs:304`, `:420`).

**Firestore triggers follow the database, not this setting.** At deploy, each Firestore trigger's event region is set to the database's own location, and a mismatch is refused (`node_modules/firebase-tools/lib/deploy/functions/services/firestore.js:16-25`). A function region set in code does not change it.

## The change

```diff
--- a/functions/index.js
-setGlobalOptions({ invoker: "public", memory: FUNCTION_MEMORY_FLOOR, labels: deployProvenanceLabels });
+setGlobalOptions({ region: "us-central1", invoker: "public", memory: FUNCTION_MEMORY_FLOOR, labels: deployProvenanceLabels });
--- a/functions-path-admin/index.js
-setGlobalOptions({ labels: deployProvenanceLabels });
+setGlobalOptions({ region: "us-central1", labels: deployProvenanceLabels });
```

## The proof that it is a no-op for deploy, and what it does change

I made the change in a scratch worktree, not committed, and ran `node scripts/functions-manifest.mjs --dir <codebase> --compare HEAD`.
- **The manifest text changes.** The compare exits 1: `changed <name>: endpoint.region, trigger.regions` for every function (267 in `functions`, 4 in `functions-path-admin`).
- **Those are the only fields that change.** Field by field, over all 267 functions, the only differences are:
  - `endpoint.region`: absent, then `["us-central1"]` (267);
  - `trigger.regions`: absent, then `["us-central1"]` (245; the legacy `__trigger`, which this CLI does not read).
- **The deployed functions do not change.** An absent region is read by the CLI as `us-central1`, so every endpoint resolves to the same region before and after. No function is deleted or recreated.
  - This holds while the deploying machine does not set `FIREBASE_FUNCTIONS_DEFAULT_REGION`.
  - If it ever did, the live functions would already be there, and the web app's calls to `us-central1` would fail. So the explicit value matches the live one.

**What the gate would say.** The standing gate step `node scripts/functions-manifest.mjs --compare origin/main` exits 1 on this change, so it needs one of these:
- **(a) Accept the one known diff for this commit.**
- **(b) Recommended:** teach `scripts/functions-manifest.mjs` to read an absent `endpoint.region` as the CLI does (`process.env.FIREBASE_FUNCTIONS_DEFAULT_REGION || DEFAULT_FUNCTIONS_REGION`), and to drop the legacy `trigger` from the comparison. Then the compare shows no change, and the proof is the tool's own output. Land (b) first, then the region change; the compare after it is empty.

A test to pin it: every `setGlobalOptions` in `functions/` and `functions-path-admin/` names `region: "us-central1"`, and no `region` elsewhere names anything else. Changing either value to `europe-west1` fails it.

## Where the storage locations can be read without the console

The repository holds none of them.
- `firebase.json` names only rules and indexes for Firestore and rules for the Realtime Database.
- `.firebaserc` names only the project.
- No deploy script sets or reads a location.

Read-only commands the owner can run, each against the real project and so not run here:
- **Firestore:** `gcloud firestore databases describe --database='(default)' --project mathmaster-aleks --format='value(locationId)'`. A `firebase deploy --only functions --debug` also logs it, because every Firestore trigger's region is read from it.
- **Storage:** `gcloud storage buckets describe gs://mathmaster-aleks.firebasestorage.app --format='value(location,locationType)'`.
- **Realtime Database:** `firebase database:instances:list --project mathmaster-aleks` (each instance with its location). Its rules deny every read and write (`database.rules.json`).
- **Firebase Authentication** has no region setting; it is a global Google service.

Recommendation: run the three commands, record their output in `docs/commercial/data-map.md`, and let the site say "United States" only if all three answer with a US location.

## Done (2026-12-11), as the lead decided: option (b), two commits

**1. The compare reads regions as the CLI deploys them.** `scripts/functions-manifest.mjs`, `asDeployed` and `cliDefaultRegion`:
- A function that names no region is compared as `FIREBASE_FUNCTIONS_DEFAULT_REGION`, else `us-central1`.
- The legacy trigger's `regions` is left out.
- `tests/platform/functionsManifestRegion.test.mjs` checks:
  - stating the default is no change;
  - a move to another region, of one function or of all, still fails the compare, on made-up manifests and on both real codebases;
  - the deploying machine's setting is honoured.
- 6 mutations red:
  - an absent region not read as the default;
  - every region read as the default;
  - the legacy regions kept;
  - the trigger mangled;
  - the compare skipping `asDeployed`;
  - the machine's setting ignored.
- Today's tree against `origin/main`: identical in both codebases.

**2. The region stated.** `const FUNCTIONS_REGION = "us-central1"`, passed to `setGlobalOptions` in `functions/index.js` and `functions-path-admin/index.js`.
- `node scripts/functions-manifest.mjs --dir <codebase> --compare HEAD` gives "Every function's definition is identical." for both.
- Every endpoint's region, before and after, read from the exported manifests:

  | Codebase | Functions | Region as exported, before → after | Region the CLI resolves, before → after | Names |
  |---|---|---|---|---|
  | `functions` | 267 | absent → `["us-central1"]` | `["us-central1"]` → `["us-central1"]` | the same 267 |
  | `functions-path-admin` | 4 | absent → `["us-central1"]` | `["us-central1"]` → `["us-central1"]` | the same 4 |

  No function changes region, so the CLI deletes and recreates none.
- `tests/platform/functionsRegion.test.mjs` reads the real endpoints. It fails if either codebase leaves a function's region unstated, or if the two codebases differ. 4 mutations red: the region removed from `functions`, removed from `functions-path-admin`, the two set differently, both moved together.
- `tests/platform/releasePlan.test.mjs` asserted that `functions/index.js` sets no region. It now asserts that it states the region the release check URL uses.

**Still the owner's to read:** the Firestore, Storage and Realtime Database locations are console settings. They are read with the three commands above, and recorded in `docs/commercial/data-map.md` before the site says "United States".

