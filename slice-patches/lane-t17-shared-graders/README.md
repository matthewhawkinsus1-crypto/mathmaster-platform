# Track 17: patches

The server keeps a device's verdict: detail with the owner.

**Take only `third-cut/`.** `second-cut/` and the three patches beside this page are withdrawn. 02 and 12w are the same files in the second and third cuts.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81` on `claude/lane-after-release-set`. Apply in this order with `git apply --index`.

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

- **01 and 03 to 12:** one new module under `functions/shared`, loaded by nothing, and its tests. Nothing a person sees changes.
- **02:** a read-only count for the owner's terminal. Run only by the owner, or the person the owner names. It writes nothing, has no writing form, and prints no name, id, class, lesson or answer.
  `node scripts/count-attempts-by-kind.mjs --project <project-id> --confirm-project <project-id>`
- **12w:** WORKFLOW, the integrator's to place. **02 and 12w go together:** 02 without 12w leaves `tests/platform/integrationSuiteCoverage.test.mjs` red.
