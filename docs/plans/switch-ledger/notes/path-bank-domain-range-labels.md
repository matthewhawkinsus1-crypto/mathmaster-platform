# Path bank: the boxes of PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER

**Waits for the owner's yes, by number.** The decisions page has none for this patch. The lanes lead asked for the build; that approves nothing.

Two labels in one version of one question. Every hunk under `functions/seeds/` is box **(d), a fix**; the release identity in `src/platform/path/pathReleaseManifest.generated.js` is box **(c)**.

**What was wrong.** `mm_A_2A_v2_context-domain-range`, 4th of 4 versions (DOK 3): a tank fills for some minutes, "Let t be time in minutes and V be the amount of water". The domain is keyed in t and the range in V. The labels were "Reasonable domain" and "Reasonable range", with no letter, so the keypad built for the two boxes offered only x and y. The family's other versions say "Reasonable domain of h" and "Range of C".

**What changes.** The labels are "Reasonable domain of t" and "Reasonable range of V". `familyVersion` goes from 6 to 7, so an old copy can be told from a new one. No prompt, key or solution changes, and the marking is the same.

**How it was found.** `tests/platform/secureInequalityKeypadLetters.test.mjs` reads the version each family issues when no level is named, which was always the easiest. The Live Challenge patch makes it meet the harder ones. That test is not touched. `tests/platform/bankLettersOnKeypad.test.mjs` now reads all 7,313 versions in the banks and secure tests: only these two boxes had the gap.

**Not confirmed on a phone screen.** The tests check the keys the keypad is built from. A computer keyboard was never affected.

**Release.** `npm run deploy:path-admin`, then **Publish certified course Path release**. Items already issued keep their old labels.
