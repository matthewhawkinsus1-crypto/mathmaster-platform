# The test runs package.json starts load the guard

**Second cut. Take this one:** `slice-patches/package-test-runs-load-the-guard-2.patch`
sha256: `12febb49069d5102fb783059dce7134a93a778b2371c5df57d756e2ed874137c`
Tree after: `fc3fa505b4fd26085598c7beeb7d1f59d28993b4`

The first cut (`…-guard.patch`, sha256 `7651f564ad93…a9b9`, tree b115914702cb)
differs only in the test file; **package.json is the same in both**, so a run
of the scripts on the first cut holds for the second. Audit four found that the
first cut's test saw only test runs that begin with `node`: a new script
written `CI=1 node --test …`, `npx cross-env … node --test …`,
`sh -c 'node --test …'` or `tsx --test …` stayed green without the flag. The
second cut adds one test that looks for `--test` or a `.test.` file anywhere in
every script and requires `node`, then the flag, at the start of that run. The
one exception is named: `test:platform`, whose runner loads the guard itself.
Nine ways of writing an unflagged test script, those four among them: 9 of 9
red. The new test 8 of 8; 566 of 566 tests that read package.json; lint 0.

The Firebase tool's own metadata request and the #963 browser script without
the flag are left as they are, by the integrator's word; both are described below.

**Base: not main alone. It stacks.** Main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`
with these six applied in this order gives tree
`2e7199265071c10fe7316bb7e6ff99adb177204d`, the base:
teacher-journey-stop-names-step-and-locator, district-id-job-keeps-pictures-on-failure,
tests-refuse-outside-connections, workflow-test-runs-load-the-guard,
forced-colours-self-test-own-math-defect-2, emulator-suites-do-not-ask-cloud-metadata-4.
It needs two of them: the guard itself, and the metadata patch. **Without the
metadata patch on main first, this turns 36 emulator suites red**, because the
guard then refuses the Admin SDK's metadata request.

**Not tests only: `package.json` changes** (script lines only, no dependency).
Owner's yes: Q429 for the 44 measured scripts, Q433 for the three small ones.
Both are in this one patch; the earlier plan of two patches is dropped since
both have their yes.

## The change

- 41 emulator suites: `node --import …/emulatorTransactions.mjs --import
  …/outsideConnectionsGuard.mjs --test …`. Support file first, as its own test pins.
- `test:rules` (both runs), `test:live-challenge`, `test:path-release`,
  `test:authoring-v5`, `test:assignment-v5-followup`, `test:persistence-v3`:
  `node --import …/outsideConnectionsGuard.mjs …`.
- `tests/platform/packageTestRunsAreGuarded.test.mjs` (new, 7 tests): every
  test run in package.json carries the flag once, before any test file; a new
  test script without it goes red.
- `tests/platform/emulatorTransactionRetry.test.mjs`: its pin on the script
  text now also requires the guard's flag. It only adds a requirement.

No file is taken out of any run and no `--test` is dropped; the test holds both.

## Not covered, on purpose, and named in the test

Two emulator scripts are not test runs and do not carry the flag:
- `profile:live-challenge-standings`: a measuring program, not a test.
- `test:real-rules-browser:emulator`: came to main (#963) after the
  measurement. A browser driver run with plain `node`, like every other browser
  driver; none is guarded. Not measured under the guard, and no owner's yes
  covers its line. The metadata patch already stops its metadata request.

## Final run

All 44 measured scripts, exactly as `package.json` has them with this change,
guard refusing, on the old base (main 60a4f37aa616 with the patches): **44 of
44 exit 0, 1,970 tests, 0 failed, 0 cancelled, no outside connection refused.**
`test:challenge-finish`, which I spoiled in the second run by stopping one of
its files, passed whole. The three small scripts were run earlier under the
guard: 761, 102 and 29 pass.
Not re-run on the new main: the script lines are produced by the same rule and
the nine merges added no test to these scripts' lists that I know of; the
platform tests that read package.json pass there, 565 of 565. Lint 0.

**One thing the final run showed that the guard does not cover.** In 42 of the
44 outputs there is one `MetadataLookupWarning … 403`, printed before the
emulators start. It is the Firebase command-line tool itself asking the cloud
metadata service who it is, once per script. It is not a test, it is not under
the guard, and the metadata patch does not reach it (in my second measuring run
the switch was set for the whole shell, which silenced it and hid this). On a
CI runner the same request goes out. So the warning I read in #971's log may
have been the tool's and not a test's; I told the integrator it confirmed the
measurement, and that was more than it showed. Setting
`METADATA_SERVER_DETECTION=none` for those steps would stop it, and that is a
workflow change, not proposed here.

## Planted faults

13 of 13 red: the flag taken off an emulator suite, off the second `test:rules`
run, off `test:live-challenge`, off a small script; the flag twice; the guard
before the support file; the flag after the test files; the support file
dropped; `--test` dropped; a file dropped from `test:path-release`; a wrong
guard path; a new unguarded test script; the browser driver quietly given the flag.
