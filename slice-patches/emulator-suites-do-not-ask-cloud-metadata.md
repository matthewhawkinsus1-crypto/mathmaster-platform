# The emulator suites do not ask the cloud metadata service who they are

**Second cut. Take this one:** `slice-patches/emulator-suites-do-not-ask-cloud-metadata-2.patch`
sha256: `2398495fde65003ffba7462ec3c34ea03177322833a0542cc2bbc00991034911`
Base: main `df50a21a8c9c63e1d60e53d56339f216e6e459f3` (the new main)
Tree after: `afb196ca40bfc06aadcc5445e489a06c5c46e164`
Tests only: `tests/integration/support/emulatorTransactions.mjs` and a new
platform test. Independent of the guard patches.

The first cut (`…-metadata.patch`, sha256 `6c62b277f83f…c61d`, base 60a4f37aa616)
is superseded: **on the new main its own test fails.** Nine merges brought one
new emulator script, `test:real-rules-browser:emulator`, which does not load the
module, and the first cut's test allowed only `test:rules` not to. The second
cut differs in that one test: it names both. The module's change is the same.

That new script is a browser driver run with plain `node`. It loads the Admin
SDK to seed its school. **It is not measured**, and very likely asks the
metadata service as the others did. Making it load the module is a change to
another lane's new driver (one import in its helper, tests only) or to its
script line; it is not in this patch. No workflow runs that script yet.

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
