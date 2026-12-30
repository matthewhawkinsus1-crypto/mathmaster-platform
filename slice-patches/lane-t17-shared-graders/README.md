# Track 17: patches

The server keeps a device's verdict: detail with the owner.

**Take only `second-cut/`.** The three patches beside this page are the first cut: replaced, and not to be applied.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` on `claude/lane-after-release-set`. Apply in this order with `git apply --index`.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `01-SHOWN-VERSION-MODULE` | `947417569738f9c85a69d88937825ea7554f2ff0a7165b746fe6cdbb91641b0f` | `4d9170c5dee1` |
| `02-COUNT-OF-STORED-ATTEMPTS-BY-KIND` | `58cb5288b3c31ca90e64500057a4b3060a26db453a2a0b491affef1ff9f775ae` | `87f31a6f0499` |
| `03-FUNCTION-GRAPHS` | `ac4818843df2dbb5435f4f28ef13200d15409a00bcd4a43755a3ead316594709` | `b5d6dc51208c` |
| `04-STEP-EQUATIONS` | `b5b8bdc9a2b725ccb4227c7b2e466364a73fc3adcff93dd738c26df76b6d68e5` | `a27f25be2bbd` |
| `05-FUNCTION-TABLES` | `0bba977b81c4ea000fba449856f42533b400dc4c3d0deaba89bfd8ac28df4b03` | `5b4175946451` |
| `06-LINEAR-SYSTEMS` | `e5bbe8d2f91d3e8d8da30016f7b601b658e49a146b05b370ea43228d7b1d3582` | `743b9f7acbde` |
| `07-LINE-FEATURES` | `0e3a9e41d2bbb969f77ac1e2267cb852922981ab0da6ad5ba91ea56dd05360b5` | `3b738924b8f3` |
| `08-LINE-GRAPHS` | `7b4cb4b76cf1cd3c5b85b172eec834b6bfebcb8cd14c7d510a2fb7b7d70ea384` | `5f4e2410905d` |
| `09-ORDERED-PAIRS` | `06eb0061b70e74584a83583422c93fde390baa2211a20f122ec9a6fa1cee9db1` | `81441fb6798e` |
| `10-LITERAL-EQUATIONS` | `3dfde3d7f799fa907151a051cc134d7b60e647dd0c31add855bb6cfdafc849ff` | `16714b9136f4` |
| `11-GRAPH-FEATURES` | `84e768fae52717bd4510aa6275f1b647abcade6bfa5aeac73a072a0256bd3ff2` | `5883dcfe4ea6` |
| `12-OWN-NUMBER-TEMPLATES` | `7835d5eff49f6d714a57225e9e985b905fbc10ff42ffb94b89bcda84f2215fe5` | `e79a23505720` |
| `12w-WORKFLOW-RUNS-THE-COUNT-SUITE` | `295f1e819361651acd4d24f5e77b545fbc5d4eacc02c8ea02ac396466441b9e3` | `87bb2af13c11` |

- **01 and 03 to 12:** one new module under `functions/shared`, loaded by nothing, and its tests. Nothing a person sees changes.
- **02:** a read-only count for the owner's terminal. Run only by the owner, or the person the owner names. It writes nothing, has no writing form, and prints no name, id, class, lesson or answer.
  `node scripts/count-attempts-by-kind.mjs --project <project-id> --confirm-project <project-id>`
- **12w:** WORKFLOW, the integrator's to place. **02 and 12w go together:** 02 without 12w leaves `tests/platform/integrationSuiteCoverage.test.mjs` red. 12w applies after 12, or straight after 02 (tree `228dd8db398f`).

All thirteen also apply on the tip with the whole trial list (02 to 60) on it.
