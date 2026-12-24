# The emulator suites do not ask the cloud metadata service who they are

**Fourth cut. Take this one:** `slice-patches/emulator-suites-do-not-ask-cloud-metadata-4.patch`
sha256: `c30d433307ced76680630c8ac487944111a42267ebb2c157837fb8275a80eade`
Base: main `df50a21a8c9c63e1d60e53d56339f216e6e459f3` (the new main)
Tree after: `eb4d4c5b1e6b86fc6c65cd78a7452acf9aca4a07`
**Tests only**: the emulator support module, one import line in a browser
driver's helper, and one new platform test. No `package.json`, no workflow.

History of the cuts (only the first and the fourth are in this folder):
- First (`…-metadata.patch`, sha256 `6c62b277f83f…`, base 60a4f37aa616): audit
  four, TAKE WITH CHANGES. The change is right; on the new main its own test is
  red, because #963 brought a new emulator script,
  `test:real-rules-browser:emulator`, that does not load the module. Audit four
  measured that script: it asks both metadata addresses, once each.
- Second (an exception for that script) and third (the module loaded in that
  script's line in `package.json`): withdrawn and removed. The second was the
  wrong answer; the third was right in effect but changed `package.json`, which
  is not tests only.
- Fourth, this one, as the integrator asked: the same end reached in a test
  file. The driver's helper, `tests/browser/realRules/realRulesSchool.mjs`, loads
  the module as its first import, before the Admin SDK it requires later. The
  script line is unchanged, so the test that pins its text is unchanged too.
  The new platform test holds that the import is there, is first, and that the
  driver reaches for nothing of the SDK ahead of its helper.

**For audit four to weigh:** whether the import is weaker than the script line.
The difference I can see: a second driver added to that script later, with a
helper of its own, would not load the module, where a script-line `--import`
would cover it. The test's list of exceptions would not catch that either,
since the script is already on it. If that matters, the integrator asks the
owner for the script line.

Not run by me: that script under its emulators with the import in place (my
emulator was busy with the final run). I checked that loading the helper under
emulator variables sets the switch. Audit four ran the script with the module
loaded by `--import` (nothing asked, 25 of 25); the import should be run the
same way before this is taken.

One side effect to know: the module also re-runs a transaction the emulator
closes (its first purpose). That driver now gets that too, as every other
browser driver against the emulator does.

Checks on this cut, on the new main: the new test 7 of 7; with the harness
tests that read that driver 15 of 15; with the module's own test 19 of 19;
lint 0; four faults on the new part 4 of 4 red (the import removed, the import
not first, the driver reaching for the SDK first, the switch never called).
The eight faults below were run on the first cut.

## Final run, done

All 44 scripts as package.json has them with this patch and the guard's flag,
guard refusing: 44 of 44 exit 0, 1,970 tests, 0 failed, no outside connection
refused. One request remains that neither patch reaches: the Firebase
command-line tool's own, once per script, before the emulators start. See
`package-test-runs-load-the-guard.md`.

## Measured first (24 December 2026, main 60a4f37aa616)

44 scripts: `test:rules`, `test:live-challenge`, `test:path-release` and the 41
emulator suites. Each was run with the guard loaded, every outside connection
refused and named, no proxy in the way.

- **One destination only:** the cloud metadata service, as `169.254.169.254:80`
  and `metadata.google.internal:80`, always as a pair. No other host anywhere.
- **36 of the 40 emulator suites that could start asked it.** The guard failed
  163 tests, each for that and nothing else. It is the Admin SDK looking for
  credentials it does not need against an emulator; it asks once for each
  process. Some of it came from programs the tests start: `deviceFarmWorker.mjs`
  and six scripts under `scripts/`.
- **Clean:** `test:rules` (481 tests), `test:live-challenge` (5),
  `test:path-release` (114), `test:callable-isolation:emulator` (5).
- The four suites that need the storage emulator did not start in that run (my
  wrapper blocked the emulator's own download). They ran in the second.

**Second run**, the same 44 with the SDK's switch `METADATA_SERVER_DETECTION=none`
set and the guard still on: **43 scripts green, 1,968 tests, nothing tried
anywhere**, the four storage suites among them (8, 21, 6 and 28 tests). So
nothing else was hiding behind the first refusal. The 44th, `test:challenge-finish`,
was 707 of 708 with nothing tried: the one failure is a test file I stopped by
mistake while clearing what I took for a leftover process. It is being run
again in the final run below.

On a GitHub runner that address is the host's own metadata service. It is not
the live project and nothing of ours is sent, but every one of those jobs
connects off the machine today.

## The change

`emulatorTransactions.mjs` is already loaded first by every emulator suite
(`node --import`), and by the one emulator test a workflow runs by itself. It
gains one function, called as the module loads:

```js
export function doNotAskCloudMetadata(env = process.env) {
  if (!EMULATOR_VARIABLES.some((name) => env[name])) return false;
  env.METADATA_SERVER_DETECTION ||= 'none';
  return true;
}
```

Only under an emulator variable; a value somebody already set is kept; the
programs a suite starts inherit it. Audit four read the switch in the SDK
(`gcp-metadata`): it makes "is the metadata server there?" answer no without
asking, and nothing else.

`test:rules` does not load the module and never asked; the test pins it as the
one exception.

## Checks

- `tests/platform/emulatorSuitesDoNotAskMetadata.test.mjs`: 7 of 7; with the
  module's existing test 19 of 19. `npm run lint`: 0.
- Planted faults, 8 of 8 red: never called, a value the SDK does not know,
  overriding a choice already made, set outside an emulator, the auth emulator
  alone not counted, `assume-present` instead of `none`, one suite no longer
  loading the module, the workflow's emulator test no longer loading it.
- The two measurement runs above. A final run of all 44 scripts exactly as
  `package.json` has them, on the tree with this patch and the guard's flag
  (the next patch), was started at 05:44 UTC; its result is added here when it ends.
- Not run: the whole platform suite.
