# Place 7, second part: small decimals in eight tools, then empty answers

For main `bbd2fce5a9fd` (tree `6af0a9685736`), each patch on the one above it: `git apply --index`. **Two pull requests, in this
order.** Audit ten: TAKE on both; all trees match. Functions go out with or before Hosting. Nothing stored is marked again.

## First: `1-small-decimals`

End tree `358db69c33f2c051a84e56676451f1509ccc4e6d`.

| Patch | sha256 | Tree after it | The owner's yes |
| --- | --- | --- | --- |
| `01-ROW-POLYNOMIAL-SMALL-VALUES` | `1fb44f455545af7debf2eecdfaeb093b01ff5b8010b6ed19b15124771e9bf193` | `94597e34e834` | Q523 |
| `02-ROW-INVESTIGATION-SMALL-VALUES` | `9f1882ab4175d86285ad0d62dfcfb27f213417fc75a0a77b56575dfebc68e811` | `1c3635b92471` | Q523 |
| `03-ROW-PARABOLA-SMALL-VALUES` | `23bc9960ce5b24590201cd6327a38dd3d5c913393ab0bc41b4f7c8a1f7a89534` | `a63103fd5002` | Q523 |
| `04-ROW-COMPLEX-PLANE-SMALL-VALUES` | `09e4a760155f26f5b913f0e986afd25b48bf96bb5758701c404fcf4a5d80498d` | `31e64207f6c7` | Q523 |
| `05-ROW-INVERSE-SMALL-VALUES` | `0d0650f9357cbcf082425758ab88ca7deb821d23c98629cb64c9c9ee815494b5` | `a829e4429f70` | Q523 |
| `06-ROW-TRANSFORMATIONS-SMALL-VALUES` | `d10c39b926fac85c7b09cc29d6139655eef616aa37643bc2c14d39e44a5d6c1b` | `7ad383509f25` | Q523 |
| `07-ROW-SIGN-ANALYZER-SMALL-VALUES` | `8971b95868330d4703bad9e37d38abe4f24eaddb7d83ffecb482f21fd77275ad` | `da19fdc03845` | Q523 |
| `08-ROW-SYSTEMS-SMALL-VALUES` | `49b65a20290f6a15451af013c6841cf6b8d4e1ef012e216e687ca37ade97e473` | `72827d29853f` | Q524 |
| `09-SMALL-VALUES-FOLLOW-UP` | `274a3bea1e6c100415338904bc7d54e35fbba5c9e8adc94e262d577052279110` | `19f8fc795644` | Q523 |
| `10-SYSTEMS-SMALL-VALUES-FOLLOW-UP` | `057e962740939211eafaaa33da9b9dbfd70440f7af9c419b12532b15023460dd` | `358db69c33f2` | Q524 |

The tool sample lane's patches, as cut. Only 09 is recut (it was `5d7f6a0e4595`): one ledger record joined with 07's.

## Second: `2-empty-answers`

End tree `5fa479adbb5961f94449c1f014b7c4bd74ad0bf6`.

| Patch | sha256 | Tree after it | The owner's yes |
| --- | --- | --- | --- |
| `1-BLANK-SUBMIT-SPENDS-NO-TRY` | `7afba651e75f34c86b8e5f0f383df3e31258071298eec435d3f724d84225784f` | `d813449e90a5` | Q522 |
| `2-GREYED-SUBMIT-IS-REACHABLE` | `14ba8be29d31e5f17c57ad5218bd41e47f73cf3abfea93940fba357472b29c78` | `5fa479adbb59` | Q522 |

Recut from `../after-polish-set-a/` (`107da5381af0`, `ae11036766a5`): ledger records only. Every other added or removed
line is the same.

## Checks

| | First | Second, on the first |
| --- | --- | --- |
| Switch ledger over the whole set in one step | exit 0, from main | exit 0, from the first |
| CI job `polish-screens` | 54 of 54 | 54 of 54 |
| `tests/tools` | | 2,105 of 2,105 |
| The 494 nearest platform files | | 5,802 of 5,802 |
| Emulator: callable, late answers and Warm-Up | | 153 of 153, 139 of 139 |
| `blankSubmit.mjs` in a browser | | all pass |

No full platform suite was run on these trees.

| First load, bytes downloaded | Main | After the first | After the second |
| --- | --- | --- | --- |
| Sign in | 137,234 | 137,233 | 137,239 |
| Student Home | 665,454 | 665,460 | 664,711 |
| Teacher Home | 781,916 | 781,930 | 781,188 |

The main column was measured on `ceeb0f8ac`, before #961.
