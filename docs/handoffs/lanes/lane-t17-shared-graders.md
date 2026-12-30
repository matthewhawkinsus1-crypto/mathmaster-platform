# Track 17: status

The server keeps a device's verdict: detail with the owner.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81`, the tip of `claude/lane-after-release-set`. This branch holds patches and this page only.

## Patches (`slice-patches/lane-t17-shared-graders/third-cut/`)

The tree before each is the tree after the one above it; before 01, the base's.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `01-SHOWN-VERSION-MODULE` | `f487d43f48c649cc5ee948aebb372803daac0d998c926216350e15e1c787173a` | `2065edeb3f5a` |
| `02-COUNT-OF-STORED-ATTEMPTS-BY-KIND` | `58cb5288b3c31ca90e64500057a4b3060a26db453a2a0b491affef1ff9f775ae` | `fdb54d9624c0` |
| `03-FUNCTION-GRAPHS` | `8d56230b495dc3b1892a2871f4882230c93613c5a98eafd109243860a2fdfbc1` | `341c800310a8` |
| `04-STEP-EQUATIONS` | `17a34dd01645adeab1ff6b7a59eef6e0b549090059107d6b5347e74fb81618b2` | `9967f9040a45` |
| `05-FUNCTION-TABLES` | `2e648e9ca59fea2c81d156ca10e9182c65b560fee507d53d6b9a3bf8ddc38517` | `3ba5feb1c317` |
| `06-LINEAR-SYSTEMS` | `1660b088cdfb358464ebd62234b9c9e83d307a498567ee6a873542c0bc782dea` | `fee03ea6d79f` |
| `07-LINE-FEATURES` | `2abc20e7bb671e3e024d7eff51d7fb80484e837049deb776ab58f056b0e1e5e7` | `640af275e138` |
| `08-LINE-GRAPHS` | `6de94885432b78add240221e6e6ffee0e441f1d830718a68c236fcaa1bd96882` | `3bae9719ac39` |
| `09-ORDERED-PAIRS` | `dea60bbf53bafb13d689eeed01f8fd37e07be606f6655ff146683defe9f48d09` | `96093226e321` |
| `10-LITERAL-EQUATIONS` | `bafeb923db6c760929cd0a8c1e93fc0dba833b979ea69fd3160e01a8e8bf608f` | `4f0b0a197f67` |
| `11-GRAPH-FEATURES` | `cf2e2ae1586729bc6257cb431560325912187148049bc9651c804684666aaf99` | `221d0433870f` |
| `12-OWN-NUMBER-TEMPLATES` | `2a6cbbd583e090129b1663ba832569adc9766dc7cfc7d8b7bc420c700b11c8a5` | `7a9650784e8c` |
| `12w-WORKFLOW-RUNS-THE-COUNT-SUITE` | `295f1e819361651acd4d24f5e77b545fbc5d4eacc02c8ea02ac396466441b9e3` | `4cb8668577ad` |

**Audit of the second cut** (`audit-t17-second-cut.md` on `claude/lane-audit-t03`): 02 with 12w TAKE; 01 TAKE WITH CHANGES; 03 to 12 TAKE once cut again on the new 01. The change is made here, with a second one found while making it, each with a failing test first. **The third cut: TAKE, 01 to 12 (audit one, 18:04 UTC); 02 and 12w stand, and land together.**

**Run on the third cut:**

- The module's unit tests: green at each patch's own cut.
- The built site is the base's, byte for byte (the build's stamp held still). First load change 0 / 0 / 0.
- Switch ledger from the base in one step: exit 0 after each patch.
- Breaks by hand of 01's new lines: 4 of 4 red.
- With 12w on: the emulator-suite coverage, CI split and ledger files green.

**The whole unit suite on `4cb8668577ad` (01 to 12 and 12w), finished 30 December:** `tests/platform` in four parts: 25,600 tests, 25,598 pass, 0 failed, 2 skipped (the two that ask for a real callable transaction). `tests/tools`: 2,165 of 2,165. Lint: exit 0.

**A correction.** This page and my messages said CI's planner names no browser job for these files. That was wrong: I had read only the end of its list. For the whole third cut it names **102 jobs**, most of them browser jobs:

| Workflow | Jobs |
| --- | --- |
| student-teacher-journeys | 25 |
| accessibility-certification | 24 |
| full-platform-suite | 13 |
| student-runtime-browser-gates | 12 |
| work-view-stage-4-certification | 8 |
| student-pass3-emulator-journeys | 6 |
| theme-certification | 5 |
| work-view-browser-matrix | 2 |
| algebra1-fidelity-v2, answer-acceptance-audit, interactive-capability, live-challenge-option-b, path-tool-browser-contract, question-family-cases-browser, systems-substitution-browser | 1 each |

**Of those, run on `4cb8668577ad`:** the four unit parts; every step of "Tool tests, audits, builds and lint" (the tool tests, the Path, Algebra, SAT, ACT, TSIA2 and CCMR release checks, the authoring, theme-colour and answer-acceptance audits, both builds, the first-load budget and lint), each exit 0; the switch ledger, exit 0; and 02's emulator suite, 4 of 4, the only one that loads the new module (02's script is its only caller).

**Not run:** every browser job, and the other emulator suites, whose code does not load the new module.

## The proof that the built site is the base's: how to repeat it

Both builds must be made in the SAME folder with the same installed packages: a linked `node_modules` writes other paths into the manifest. From a clean checkout, with the patches in `$P` (this branch's `third-cut/`, copied outside the checkout):

```
npm ci
export VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z
git checkout --detach ad2e1ba374aa7a25847181ff51889fd07c052b81
npx vite build --outDir /tmp/t17-base --emptyOutDir
for n in 01 02 03 04 05 06 07 08 09 10 11 12; do git apply --index "$P"/$n-*.patch; done
git write-tree        # 7a9650784e8c...
npx vite build --outDir /tmp/t17-patched --emptyOutDir
diff -r /tmp/t17-base /tmp/t17-patched && echo identical
for d in base patched; do (cd /tmp/t17-$d && find . -type f | wc -l && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum); done
node slice-patches/first-load-bytes/measure.mjs /tmp/t17-base /tmp/t17-patched
```

The two variables hold the build's own stamp still; without them two builds of one commit differ.

| | Base | With 01 to 12 |
| --- | --- | --- |
| Files | 830 | 830 |
| Bytes, all files | 47,855,382 | 47,855,382 |
| Checksum of all checksums | `2333fe155608b9faef40997e05d3acf8da3e88b67e352f9585947fc6c44c5bad` | the same |
| First load, gzip: sign-in / student Home / teacher Home | 138,273 / 663,035 / 789,202 | the same |

These figures are from running the lines above as written. The checksum this page gave before, `f48328e54463`, was of a pair built in a folder with a linked `node_modules`: also equal to each other, but other paths in the manifest. The checksum can differ on another machine or another Node version; what must hold is that the two are equal. Here: Node v22.24.0. 12w was not in that build: it changes one workflow file and one test. No patch changes a file under `src/` or `public/`, `index.html` or `vite.config.js`.

## Also on this branch

Track 18's fourth cut, `slice-patches/t18-readiness-counts-fourth-cut/`, by the lanes lead's order.

## Waiting

- The integrator's word, by file, before any existing file of the server's marking is edited.
- The integrator: whether that proof stands in place of the browser jobs the planner names (rule 9). None of them has been run.
- The owner: SV1, SV2 and the line for 12w, on the lanes lead's board.
