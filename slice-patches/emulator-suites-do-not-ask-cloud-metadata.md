# The emulator suites do not ask the cloud metadata service who they are

**Third cut. Take this one:** `slice-patches/emulator-suites-do-not-ask-cloud-metadata-3.patch`
sha256: `a23c2b9be0767ebd5b53a16c84903b6527de2163a4badec7750551baa079c1e7`
Base: main `df50a21a8c9c63e1d60e53d56339f216e6e459f3` (the new main)
Tree after: `c88592bd7a322c02ac1f00e6a2aa4f9c75877dbe`

**Not tests only any more: one script line in `package.json` changes.** The
rest is `tests/integration/support/emulatorTransactions.mjs` and three test files.

History of the cuts:
- First (`…-metadata.patch`, sha256 `6c62b277f83f…`, base 60a4f37aa616): audit
  four, TAKE WITH CHANGES. The change is right; on the new main its own test is
  red, because #963 brought a new emulator script,
  `test:real-rules-browser:emulator`, that does not load the module.
- Second (sha256 `2398495fde65…`): withdrawn and removed from this folder. It
  named that script as an unmeasured exception. Audit four had meanwhile
  measured it: it asks both metadata addresses, once each. An exception was the
  wrong answer.
- Third, this one, as audit four asked: that script loads the module like the
  41 others (`node --import ./tests/integration/support/emulatorTransactions.mjs
  tests/browser/realRules/studentLessonJourney.mjs`), and
  `tests/platform/realRulesBrowserHarness.test.mjs`, which holds that script's
  exact text, expects the new text. `test:rules` stays the one exception.
  Audit four ran that script with the module loaded: nothing asked, 25 of 25.
  I have not run it myself.

One side effect to know: the module also re-runs a transaction the emulator
closes (its first purpose). That driver now gets that too, as every other
browser driver against the emulator does.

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
