# Track 17: status

The server keeps a device's verdict: detail with the owner.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81`, the tip of `claude/lane-after-release-set`. This branch holds patches and this page only.

## Patches (`slice-patches/lane-t17-shared-graders/second-cut/`)

The tree before each is the tree after the one above it; before 01, the base's.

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

**Audit:** the first cut's 01 and 02 had TAKE WITH CHANGES. Those changes are made here, each fault with a failing test first. The second cut waits for its audit.

**Run:**

- The new unit tests: green at each patch's own cut.
- 02's emulator suite, on the end tree `e79a23505720`: 4 of 4.
- The built site is the base's, byte for byte (the build's stamp held still). First load 138,273 / 663,035 / 789,202, change 0 / 0 / 0.
- Switch ledger from the base in one step: exit 0 after each patch.
- Breaks by hand: 4 of 4 red for the second cut's new lines. On the first cut: 14 of 16, 2 of 2, 3 of 3 and 8 of 8; the two that lived led to a rewritten check. 03: 5 of 6 on its own file, and the sixth is red in 01's. 05 to 12: 8 of 8 red, one break for each kind.

**The whole unit suite, on `e79a23505720` (01 to 12, without 12w):** `tests/platform` in four parts: 25,597 tests, 25,594 pass, 2 skipped, **1 red**. `tests/tools`: 2,165 of 2,165. Lint: exit 0.

- The red is `integrationSuiteCoverage.test.mjs`: CI must run 02's emulator suite, and only 12w adds that step. With 12w on (tree `87bb2af13c11`) that file and the three CI files are green, 56 of 56. The whole suite was not run again with 12w. **02 and 12w go together.**
- The 2 skipped are the ones that ask for a real callable transaction.

**Not run:** any browser job (CI's planner named none for the first cut), the other emulator suites, CI's release and audit scripts.

## Waiting

- The integrator's word, by file, before any existing file of the server's marking is edited.
- The owner: SV1 and SV2, on the lanes lead's board.
