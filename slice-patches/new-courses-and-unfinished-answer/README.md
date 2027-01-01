# The two sets together

[An unfinished answer uses no try](../unfinished-answer/README.md) and [Geometry and Precalculus](../new-courses/README.md) were cut from the same base and do not need each other. Once both are in, do this. Every switch stays off.

**Why:** four of the five new tools let a student press Submit half done (a proof line with no reason, a piece with one end, a wave with one point, a corner not placed). With both switches on that would use a try, which the owner's Q364 says it must not.

1. Merge one set onto the other. Five files conflict, four of them ledger records. Take the copies in [`resolved/`](resolved/): `toolDraftRender.mjs.txt` is `tests/platform/helpers/toolDraftRender.mjs`; the others go under `docs/plans/switch-ledger/functions/`: `lib/mathPath`, `lib/secureItems`, `shared/submissionIngestion` and `shared/serverGrading/blankRules`. The tree is then `bfa19c7bcc7308e0623aa084ca90d0dcb05923e0`.
2. `git am` the two patches here.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `f5c2f273eb92ed807a3d495fe63375a8ae42d4fc` | `14f8096ff9bbe89bdc7994ee18fb8605e1c39247` | `ae532430e5c7ee583af01612c3c8924c0f5fc547bcf36e77dfd62c96bb0f2781` |
| 2 | The two sets together: the switch ledger counted over both | `e1f3132422904493631364e10143c301f11bd81d` | `bf1405700a612c3e1f07b03a2b9e2cc6dbd5dccd` | `a2c5162cffdfb51ecb2c279ca5c64cb44730f08d9a60becaf33df5db89495bcd` |

**With 31 and 32 of the course set** (reading a drawn wave), do step 1 with 1 to 32, which gives the tree `fd21c2d10da83b2a95db71ee9f9250f45140b6d2`, and then the four patches in [`with-read-a-wave/`](with-read-a-wave/) in place of the two above. The third is the new rule: an empty box, or one that does not hold a number, is not finished. A rising or falling stretch has two boxes and is named once.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | The Geometry and Precalculus tools say what is still missing, behind both switches | `206b8aea4b15798145c7e6efed7d1da2f65cf441` | `b2184c4ab4b0af675fd2dbdb6e9e62d1bc8b02d1` | `2a9c3337f8f7537f94de59077fb647a59508bd5495ccb133b3b422b66db324ff` |
| 2 | The two sets together: the switch ledger counted over both | `a941d06493572006142acd5c46941cad67a91113` | `c1d0535777fdd7d1fba34508d0fa07760861a537` | `adbb1e6d66280d9e587edfffb7021a57e6e9e181c1b3989675bb362150a95017` |
| 3 | Reading a wave says what is still missing, behind both switches | `d5f705483a10eb944408ac391b961bc6d7d69611` | `ce22e14e5a724327b1119c374e2f9d626e208a80` | `35609e41d2e0a470b2623d333a9dc96d21b1a7c3c82b77185aa47d0b78ffcad4` |
| 4 | The two sets together: the switch ledger with reading a wave | `8a5ad1f7e01bb91585ced6c7c2a01fe7ac30aa6f` | `055cc402e7004bdba82359ad6725173ba84f4321` | `5f5e96df2afc8a869db9e6e05a527446b1de3af9da8e3b2304d7cdd656cc78fe` |

With 33 and 34 of the course set too, `git am` those two after the four: they apply as they are, ledger 0, tree `35341f53985f4ea1b6b48d7ce321d54d9cff3058`.

**With 35 and 36 too** (reading a drawn piecewise graph), `git am` 33 to 36 after the four, and then the two patches in [`with-read-a-piecewise-graph/`](with-read-a-piecewise-graph/). The first is the new rule: a box that is empty, or that holds nothing its question can be answered with, is not finished.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | Unfinished answers: a piecewise graph to read, by the names of its boxes | `c7006efc42c802bf616ebabad3941289d30e9eda` | `5bfdc0a904809240d602b3a9162d38dd4207895c` | `01f50948171b2620471a0885da70ab112c653e2cf767c2d6d4c2415b3209cc16` |
| 2 | Both sets: the switch ledger with a piecewise graph to read | `8da8b33f87c8d7ce976458bd3aaaa73d4046d049` | `07152094c33fbeff9376ddc7af2b641ed8e01875` | `ef841d34999634aa67109a0df23823227f555cba303d196e4b197702b1fbcec2` |

On that last tree: full platform suite 25,861 tests, 25,858 pass, 2 skipped, 1 fails, the base's own `recordsWithoutDistrict.test.mjs`; tool tests 2,165 pass, none fail; browser `unfinishedAnswer.mjs --new-courses`, all 258 checks pass; CI job `polish-screens`, all 59 checks pass; switches off, built, the same as the base; switch ledger exit 0 over everything; the new rule's planted fault red.

**With 37 to 40 too** (arcsine and arccosine graphs), `git am` 37, 38 and 39 after those, not 40, and then the two patches in [`with-arcsine-graphs/`](with-arcsine-graphs/). The first names the graph's two points, "Middle point" and "End point", where one is not placed.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | Unfinished answers: an arcsine or arccosine graph, by the names of its points | `2ed93aa9a328343b79a2dd59ddaf65e9ca136dad` | `c8a4477cb41664d45348f4ab9445996bf350e1d7` | `604b4fba4f6e5892f831124038e54a78a73e47f771b8aa87ca4b0df1512c8374` |
| 2 | Both sets: the switch ledger with arcsine and arccosine graphs | `782e51e0910438d8715e11c864666d6303d436cc` | `332afe2b4916cc5914647a81f622a55ccc4e01c6` | `bf548eb945e24a12637c762b37c6bbe7d4f816702c9c759e779568ae2f2ceb4a` |

On that last tree: full suite 25,872 tests, 25,869 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, which fails on the base without these patches too); tools tests 2,165 of 2,165; `unfinishedAnswer --new-courses` 301 ok; the switches-off build is the same as the base's, file by file; CI job `polish-screens`, all 59 checks pass.

**With 41 to 43 too** (relative maximums, zeros of a wave), `git am` 41 and 42 after those, not 43, and then the one patch in [`with-zeros-of-a-wave/`](with-zeros-of-a-wave/). It adds tests and the ledger: the rule itself needed no change.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | Tests that the new boxes are named when missing, and the switch ledger | `9e10fa33f06ad44c86f802ff1180c979c17567cb` | `5b123e3b7bcde64ae7f53a43270b512feaf43df7` | `dafd4c77efbb766f9f2e2512bbbb2605e1b53c18ce8049f01b8a29f81ec82c5b` |

The full suite was run on this tree's first cut (25,876 tests, 1 fails, the base's own). It was run again on the tree of 44 below, which holds the second cut.

**With 44 too** (reading an arcsine or arccosine graph), after those `git am` the two in [`with-reading-arcsine/`](with-reading-arcsine/), not 44 or 45. The first is 44 with one switch-ledger file joined by hand; its code is the same.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 44, on this tree | `aa3100105ac10dc632d6633e121e8f5dd829de74` | `84c2bedc4c85b26a5f05ecc08cc3ef9bea7c48d3` | `e95eff3c21b192afa0962f0451416292213e219c7456f49ccfca66290e599c98` |
| 2 | The new boxes are named when missing, and the switch ledger | `98582a13cc4ba2b4894a817d97a37c42f2c9ea5b` | `732ec780b9abff65260235a2db30b23d4642f4cd` | `bdfc463799cae6f4113087bf98bbc436c0df41d37361505f2c695e20b13cb3a1` |

On that last tree: planted faults in the rule 3 of 3 red; `unfinishedAnswer --new-courses` 344 ok; full suite 25,891 tests, 25,888 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, which fails on the base without these patches too); tools tests 2,165 of 2,165; the switches-off build is the same as the base's, file by file; CI job `polish-screens`, all 59 checks pass.

**With 56 too** (arctangent graphs), after those: the two in [`with-arctangent/`](with-arctangent/), not 56 or 57.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 56, on this tree; its code is the same, with switch-ledger files joined | `0678243b65bbd38ad64f871d2616cf96ada79e8e` | `6562bbb771a78d3a27d4145c8de20e37b625616b` | `cdae8808b972dcbef5be5f3c0591fb793bd0995d496a12aae5611d780812ba7f` |
| 2 | Its missing points and boxes are named, and the switch ledger | `cfcdef735ee2035321a14beb6421061a45d785d6` | `cebe95e1c6deaddac950030f7ef565476d101194` | `daec21c77f3ddebfefe6631887b59aba83d4b7c0ea017e1ae4cf73dc8f427bab` |

On that last tree: the planted fault in the rule red, ledger 0, lint 0. Full run on the joined tree cebe95e1c6de: 25,927 tests, 25,924 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; the unfinished-answer browser check, 516 of 516.

**With 58 too** (secant and cosecant graphs), after those: the two in [`with-secant/`](with-secant/), not 58 or 59.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 58, on this tree; its code is the same, with switch-ledger files joined | `d04254b4a44a9044ccd9d50130415e7610fa962e` | `91a354d2b1df3157a6733e31167b61017a73d670` | `e489ceab568d55f725a92a22c97a31cb769150ef1a23d9d61902593e528ebe41` |
| 2 | Its missing points and boxes are named, and the switch ledger | `37326eebec8bd5d1db67c4cb6b72978fcb4ee26d` | `8dd5fb3b9bc498004c3129b74deebed47b595404` | `f9039363ce8ede82c90f496988a94a0e6278346911ffa99de8bf084220a5f9b2` |

On that last tree: planted faults in the rule: 2 of 3 red. The third, the tangent's reader in place of the secant's, stays green because it changes nothing: the rule asks only whether an answer can be read, and the two readers differ only in the units they count in. Ledger 0, lint 0. Full run: 25,940 tests, 25,937 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; the unfinished-answer browser check, 602 of 602.

**With 60 to 66 too** (curved pieces), after those: the eight in [`with-curved-pieces/`](with-curved-pieces/), not 60 to 67.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 60, on this tree; the same code | `26f83ed0b4349d51837e80b927f39a08d5e7fdc6` | `3a01432543daee9810d0775ad0e46d7d8d3cc051` | `53cf0d291df5d3af401d8640c79a0af9c41b29b3b64f39fa1639fd1c2d6ca274` |
| 2 | 61, on this tree; its code is the same, with switch-ledger files joined | `4071aedb6a2ad3d303ed912f45c8e710ee51c501` | `26c2d56823b8b83383144332e1c9231c16cdeb5f` | `f4a7eab4cfdbc1ff3ceab82405a159fe395597e962cf8769c7e01c16895e513e` |
| 3 | 62, on this tree; the same code | `043bf846b48cfde92d82e491147b7e13ca70f40d` | `4e608c898a79f4f90c83d863059994f37fae2eb3` | `8caac09364f74c07551517128952e998de19055fb2c554a8895710aa6c0b02e8` |
| 4 | A curve's missing point is named, and the switch ledger | `f007dd666bd22849623cd2e2901979eb7451c06c` | `09af78c7305b0103664909feaa0be351d1129253` | `5821c146c927ddeecbe5fa6a7303aaeb133dd95eec4003fa06ceb5797125cdaf` |
| 5 | 64, on this tree; its code is the same | `26aadf7b7f8a6e2443a7ccfb760a2c8b5fb70b0b` | `7686bb57e7582891fe3b83034f1b0e15284b3dcd` | `341c7da3ed8549ee55fbf01e3d9d35fc1a9e1442331aad0609d254f07240486f` |
| 6 | The switch ledger | `4967cd1d46f553d3d1bdb69af2ee0170a7b52cd5` | `f96aaa6646ff9111980113a1919b315709603e9d` | `44c5e7d019aa36b94003aa84ede1181b753b2a255ecdb985c6852a59ad8c70aa` |
| 7 | 66, on this tree; its code is the same | `5a8079e8a3da873f34101196208daa214da3734a` | `a68d25fb6538118bfc52c4a1d42f5f0996f9c54b` | `303ca770baf67108fc7811a1e45fd7f73019c5bd18293d6891ce8d6b659d2a74` |
| 8 | The switch ledger | `5957dd6d44406b186b9b01db3ea73365225b6ad3` | `1a1301254fb938375b554757390a9a10a34295ce` | `bf093f23c73e5999f7ab21706077c0b14c3fb6c21d003258d1b7d8aa772085a1` |

On the tree of 4: planted faults in the rule 3 of 3 red, ledger 0, lint 0; the full run's numbers are on the other README.

**With 68 to 80 too** (one function from two, and parametric equations), after those: the thirteen in [`with-one-function-from-two/`](with-one-function-from-two/), not 68 to 80.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 68, on this tree; its code is the same, with switch-ledger files joined | `555357eaf3c0cd8ecee893a6035829bcdc87aef2` | `17f7b30e46c0b0f7bc67cb51fdd1c89efb6c76ef` | `a51670a26ac87f225f2b4561b2cb77907b15ba759a55d23bd20dbe87dc39c57a` |
| 2 | The switch ledger | `76eb4d98453684314b9f8335f818b24a975594ca` | `51f70d9108f93730a0580498ae3dc3952a3c90b2` | `e48ee5a70ee1110ba7ab4f8bcdb238b12eed5f329b0e0df8352f609a5763b3cd` |
| 3 | 70, on this tree; its code is the same | `72b9c3fed319621a552b83e0417b703d5b18245b` | `4fff56972e36aab3eb3ce2e88493a0112eb33bdc` | `3da3e9a08ff6c4316f361ae0b322772e069628b3a9736d0bb2fa63bb0a9e4392` |
| 4 | The switch ledger | `9f0fe8cf6d72f30a58746a9b38ef90dfcf51700f` | `e664fd7bbb4edf6c698cab6aaca961ac7d2929c4` | `df2f3ab187152dc23a123d9983acd7ba21ca229c234a181dbcfcbf515e627a7b` |
| 5 | 72, on this tree | `9a5006be79b9269ca3ad3e504b7b571f5a0460bf` | `ea039808ef00e5e6f51cf0f330840fd1896f0aeb` | `4b952d6c23050c4496c1afca0a26136c1dd600b6b5cb2728c03903c65a8c38ea` |
| 6 | 73, on this tree; its code is the same | `9e17791ac71fd3d9078344861c01ef8a9cd44752` | `8992f887c08c9e9d648b28c9e968bf05a486ee15` | `33e5bd3b7121a0e7252bead383cac920949ebb06b425dde062650b3e0eef288c` |
| 7 | The switch ledger | `88d53b7e168348b75519cd98f734b00ed655f367` | `6727c6cbac8a43600e9a89efc3e78e90d0f19d29` | `6ec120ea9f511f4d1c82b131b32f43af4da1cd7698e6a3972867836f1bbf4c02` |
| 8 | 75, on this tree; its code is the same | `717e2e46f77bfb01d5a9d751419b014814442f9c` | `9880cdcb1e858a2134107e839d27d09ad2fa5c8a` | `32982d62e37c56571cd994b6d2c0b629d8ee3aed488f86e5235f0a559506fa15` |
| 9 | The switch ledger | `45d5cfcb6885bac5f662425a299ddf1f5ef0b136` | `3326db344fbe74f53fe77ae44ff4843f0e331ca6` | `0718990bc983c6ecfd94980fcba18c0755d28f4702729d96cf9c89da3971816c` |
| 10 | 77, on this tree; its code is the same | `d71de91f2772e87ccb92c403afdbef563facc648` | `135650ee4c3488254a00424128254fee2604054c` | `df9cbb124c029414ea2631dd98d14866f69219f0e9496a1f620197d24e19a5a3` |
| 11 | The switch ledger | `498afac5780cbe214a1a5c00e077b23262f47b81` | `51935068dd5abdbc5935c77fc4ee132ae16739a3` | `acfce37f3b9c60fc8d8d17c739c5e69165e4032f3107760f1bf9ee5870bbcc73` |
| 12 | 79, on this tree; the same change | `6599dcb8681b1c51b689a7f404ef1f9ddc394dc2` | `fae28a0d68ba83b96eb704de2cf87575a01bfac0` | `00b20b344886de4db20ca2ea695dac016c546ed9c8fdd28aef15504849993468` |
| 13 | 80, on this tree; the same change | `75d06822810dbc19e61697855aaa144de557da1f` | `acfc7fd3e24711b13fc0f38540c3ff858504ab6d` | `c7898adc3cf31ff1ec81f49c3fef1f0c1c5151dedcc431e4134fa5bf90ef6032` |

**With 81 to 86 too** (polar points and graphs), after those: the six in [`with-polar-graphs/`](with-polar-graphs/), not 81 to 86. 2 has the one new line that names a point still to plot, by the words on its button.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 81, on this tree; its code is the same, with switch-ledger files joined | `22e7038518bf47495c6b6c379d0e5e53e22e8315` | `ac237a557977ca372ab53e737a93c2ad1b429b93` | `dd08adc7d4c87c47864fa4686fa3b5cfbcf0d256e771475a91f356d515fe1d00` |
| 2 | The points still to plot are named, and the switch ledger | `50d3a321d12ceaf5a74cd6dd016e52e9b30e254c` | `29a5c78db57fc7c04859e0f9ec0a1bf4d47b145f` | `11a9c7f5f47df273a3fe24101a000632c54b317410dc5f681abfe79036ec6a09` |
| 3 | 83, on this tree; its code is the same | `a66ff7336812031e9c81e42f8f90a633b79535fb` | `42f9e8488ac7780e3ad723ddb59df94c3043d561` | `1b65343af7dd64e7f38c9108e742ab6113a1e7d1450e61a8b0d8142a71dab300` |
| 4 | The switch ledger | `e5846adab74b5c8b754ada373a9bb4a2c0e98ae7` | `22e689344f04f284d652d542e3ba4300835833f9` | `c15db20d91c3a21cc924b592ba8baefba3374d417ac4a824bc0af3f1b4fcac13` |
| 5 | 85, on this tree; its code is the same | `ab74d8edc8df00ae67aa78a7a4f66007224e5c0a` | `809c29da82850a612feef9b9ac81d30343194b90` | `2f36b8ad03eb3c49058369ff09e256a06b83946dfa58d5da37515a49b5bceeb8` |
| 6 | The switch ledger | `ba10bcaaf33a517dad542a95b136e9255e34f63c` | `30c4af8acf299c252e93456a6877fa29d359597f` | `be9e8ca8ba53ab36d6bd3c576cb85ece6e8314057f3f9565aa589f24bda2569f` |

**With 87 to 91 too** (two small polar points, and vectors), after those: the five in [`with-vectors/`](with-vectors/), not 87 to 91. 3 has the rule that names an arrow still to draw.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 87, on this tree; its code is the same | `42058491546bc42b1c2bb0da72928ba5b86c6caa` | `243e119ee1b036113ae7bd041e6afb6b9f8f7178` | `48dda1839756fb080384e730884b524a77fd54e222f4fbb7c4808b7f53717b31` |
| 2 | 88, on this tree; its code is the same, with switch-ledger files joined | `336afd9caf04b3992b53999be4a87763d728e577` | `646472d1f5ee99d1b5b147ec4c2eef493fd03d08` | `9bea5696add26a71e78605ad24458c42b44db1a4bed120d8bc21537a9b0ce84e` |
| 3 | The arrows still to draw are named, and the switch ledger | `3eefcf73a2e031b8e442f4012ae5bd4916baebd9` | `e2436e6abcf3028b210797fb01875051af583fbd` | `c367fdf4e7c1b1585d59f1272dff5a9306834e91eec0f10c01d1b864fd6b9a2d` |
| 4 | 90, on this tree; its code is the same | `c0f180cf61318047383c73641ec075d0a08c6ead` | `88533caca55354aedc989b3f0bdef7270b31d8b3` | `6fa62c0c32987e6426c7b6643a5592eea0d1c07fcab8b5ed8c2c7b8afce148b3` |
| 5 | The switch ledger | `3ce33c85f51acbdb7cf8a5472be0fdb7d0b77e96` | `d39c09dea3a7e8e0585f5c1decd4120d3f660cd9` | `febbfd516a8dd637153b994b8d570f3be8719cb629d35494afb15a09203268fe` |

**With 92 to 95 too** (parametric graphs), after those: the four in [`with-parametric-graphs/`](with-parametric-graphs/), not 92 to 95. 2 has the lines that name a point still to plot.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 92, on this tree; its code is the same | `c6c0f5a143bb12e70868aefe9b39cdfb9f7b5c59` | `06b80c2d6a853b0512226be17ff0292b2def229e` | `a48e81be92a73a6067ba2b29d3c64089144deaa8df236f2156aaa5b6a708d072` |
| 2 | The points still to plot are named, and the switch ledger | `d7f2e2b7a5d982ace6c7e986279d18776692d8a6` | `075dd35a515873332d49de732370ed529276fc60` | `5535e8127800b50469df59969d8a759e523d940e2fcf0c06842c161cc53fd24b` |
| 3 | 94, on this tree; its code is the same | `3fa808969439a4a5e8a6a18863453dce73a86ef9` | `4b19ed42de31a5e638613fe26d4e5e71514cf8a6` | `7bd072f7f7ec6aefc9c0d93c04f34b044b499f20c41634fa6f4a80b31d3bd85a` |
| 4 | The points still to plot are named in the question's letter, and the switch ledger | `1ae2a2d17e0c059d91785d23d301ebb8c028b346` | `ee93183b8689ad810f24341f039bd4a5844e8a50` | `efe6a24d361e46a1d0d29ef0ec88f8c3e1f9ec054dba77d55af96f0b79b8e3f7` |

**With 96 and 97 too** (points as answers), after those: the two in [`with-point-answers/`](with-point-answers/), not 96 and 97.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 96, on this tree; its code is the same | `ad632bc7064b3473291f9507f071e748f84af5b9` | `eee71e42c43c7b6da4e7f38c2c9f265507f2d8fd` | `699044429cbc0ef3b9a5467275ac30716eaf98ceaa2b78d6188b6c03080e4b0f` |
| 2 | The switch ledger | `a5d1e021e2d0d01d651c510746e22615291b934c` | `c0043c6fa7c7b7ddc4b14c3ea7532d27348aa676` | `6adb038b555141f781daa160a4e0bc5d665afb40b3f36a198e72c4d694598316` |

**With 98 to 102 too** (small mends and conic sections), after those: the five in [`with-conic-points/`](with-conic-points/), not 98 to 102.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 98, on this tree; its code is the same | `32f5489306e9926c96d041b5285a4d234af2bd72` | `65795e04ffdc4694862184e01ddba5eabed05a1c` | `ab93a06dc29dfc2643a1fc3331d63336ed1bb90e494da15fd1df3143cf25dcbf` |
| 2 | 99, on this tree; its code is the same | `c32f453bd24fa871c5062ba4bb2dc31ade7a0dee` | `bde80fb227c1af4739e2a5ce4ee0e8ab52d9d95a` | `007e81f0c1f98cccb4501707cafe36b923b79bac4fab23cdfb7da77074f9e935` |
| 3 | Points of a conic section still to plot are named, and the switch ledger | `7e269fb25ac5b661fed5725f7c96833cbc525767` | `c2b13fe780ade48fe6eab6cb7e22554ac0aa2b3e` | `7a85aa7b3b8c1ed786300ff72063a514c07b674e8178e846378bf32f32c9742a` |
| 4 | 101, on this tree; its code is the same | `d9b92cc50f83054b27d6c12fb5d131d593fb408e` | `a3cf68d5f78f802479a19728198d1eed11a95189` | `8a96074242a97d821c2f0652c3ca040237b15e7305b27b9d48fb46ab1048779f` |
| 5 | The switch ledger | `4d52477e65cdddd7e6a2d120ccd39409f071d3a3` | `987385598d18dacb6b7635e29cbc6c2f140ff70a` | `8287d02aeefb8e3096fcf6bf7bb97dd3f81cb751cd7a98404702c6fd9b013ebe` |

**With 103 to 113 too** (a plane through a double cone, and what the audits asked for), after those: the eleven in [`with-cone-slice/`](with-cone-slice/), not 103 to 113. Apply them by number: a plain sort by name puts 10 and 11 after 1.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 103, on this tree; its code is the same | `bffe53784e1fe5072f460e2a5e1b05808abfc6bf` | `9d2843e88594eeea8556519b5105a3176bb9a495` | `40eb12e28dd7613505de4a25695d587caef0113cd7c966800e0c73805e12a078` |
| 2 | Cuts still to set or to name are listed, and the switch ledger | `87750abedbd2858ac49873d04400c2b75c270370` | `305e91328b56917f302720ebf9657624ea5d425d` | `d7045e0e43820a9afdff80b30a7f2affff5e08134a4e9d3ae1b6c43346544b0c` |
| 3 | 105, on this tree; its code is the same | `46f54ecb3164af56c0f06aef1917d17ee9dbdaef` | `05a1f00720c73330dd6d25bfb0c00b23bae65bb4` | `2b5262f679bc5d89cc98670195a65a6194b73033edfff69724e5bcc9519d29df` |
| 4 | 106, the same | `fd7e9899a34a7e28566304778994835aedf18dbe` | `4c6c41a230170b87bacd0ce916edd1bda872e296` | `888a91b95b07ff269c1f4dd91bcab067e0e0c4279d924b221fb8fe5744d6121d` |
| 5 | 107, the same | `e6e775cdb6f94bffa55050cd3bf369fc55953e6b` | `787079b13db137aad376735e0b7a3dc20f1a692e` | `0a125e85e48bf234918d3431fa90d73690b951123d1ab25ee8ee0db4da2c9356` |
| 6 | The switch ledger | `db54fe31c28cd690b72f4cceba4a7cb08486c068` | `cf96a61339452488862a3fb9ecf453e02b78b593` | `23d60e83934ec0d02705409a84e1ee1f5a51b8eab4f4e1808a3ce77b81609634` |
| 7 | 109, on this tree; its code is the same | `5af1f27a39c0d6e8b6f0fb7abbb62722090878e3` | `b4d65cb28b351694e3d223860399f54b9938f831` | `945a86693a8444c3cf57da0f82dff2ff46f6d8c93e3ce8f196f56ae6f8395d23` |
| 8 | The switch ledger | `728db88455802cf142ca8043a624038ddb469add` | `ff6701120e2cdeb86655fcbd1869f2bd660429b2` | `088205e120e24e0de4532d8f86c116ecc9973ef61a872e7ed1b67e7d72260023` |
| 9 | 111, the same files | `ea51c84b2b3ddc554bb7a2b1f7144fb27df50794` | `967d48122983493714e3a6f9f77b68b07fdf4498` | `08fda893db5da66ab61c28c84726bf1113dbb07198a0999b41b5e65721378dc5` |
| 10 | 112, the same | `cf877c100239b20f9137c31c59ea8d3cb3a33f96` | `d2351b0187d1a03a32ac4987d8f5cf4bcc331bf9` | `4607e826be2a3ac1cd18677b33050dc8221baaf431d48a26b1d727bd60010dec` |
| 11 | 113, the same | `0d1c6cecf84689d3a485239a1925537c117f1502` | `cc8e716d95d49c3579619f23793c85debea37962` | `12cdd883e7e9aeb0e8f597c01dca81c09fdeb071c9e33a24d1995e7027d39364` |

46 to 48 go on after those as they are: 46 (tests only) gives tree `34acfb33b46e419eea5a583ac4e07a47c20be714`, 47 (one sentence on the screen) `a9147489a264e31a66ef7f172feb0ee6e9df5ab2`, and 48 (ledger) `1dcad77cdf2e564e75dd3b9ae025a035c72cc4ba`; ledger 0 at the end. The full suite was not run again for them.

**With 49 too** (tangent and cotangent graphs), after those: `git am` 1 of [`with-tangent-graphs/`](with-tangent-graphs/) in place of 49, then 50 as it is, then 2 in place of 51, 3 in place of 52 and 4 in place of 53.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 49, on this tree; its code is the same, with switch-ledger files joined | `71b6c327332c3f63bc0312e966c47d20e7c3debf` | `a35c8ae1b79fe84dd6a887944e34c194a70a1783` | `65e032261ff98b7e8c06cc07252a553269a04188637d86d56390bc5e0fdd8383` |
| 50 | Tests only | `c17e9856984b8022efa5473a0e85acf2fab48b39` | `28f65ad7399187c3ffaee0c20d1473a74008b52d` | the same file |
| 2 | The two points are named when missing, and the switch ledger | `dc4d1eb8b772956f09c093ff90f793e1492761b4` | `1c6159bde9649de8e376343097f0369cdefbafb3` | `548c7705e29cb1a1a7ed31ebcaca756e7997d10d2ccbfb1ba41ca758be9b8521` |
| 3 | 52, on this tree; its code is the same, with switch-ledger files joined | `55faf562cd0ef30c9d59223d3b0e656a710b9e1a` | `81b45d9579441eaa441da96fa741f8b63998bf10` | `1a85552fea46b8c4d9e64cc23364f5cba574c54ccfa4721424d3d3fcf42bf65a` |
| 4 | The switch ledger | `fd1d1eb27c578a15f75ff686d2289e0ba9eaf932` | `15b7e073c7f4bdf927ad864e44f30d50a3f6dfb7` | `d10ed17622b471d796cd79783a9bd09a2b0d71721d51de41cfdb7041f265fdf0` |

On the tree of 4: planted faults in the rule 2 of 2 red, ledger 0, lint 0; full suite on the tree after 2: 25,901 tests, 25,898 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 pass; `polish-screens` all 59; `unfinishedAnswer.mjs --new-courses` 387; built with the switches off, the same as the base. After 3 and 4: 177 tests nearby pass, ledger 0, the same build; the full suite was not run again.

**With 54 too** (reading a tangent or cotangent graph), after those: the two in [`with-reading-tangent/`](with-reading-tangent/), not 54 or 55.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | 54, on this tree; its code is the same, with switch-ledger files joined | `cdc6c9a6cef99b7b43ec123dd000065e2e90140a` | `2fc4258f582fa21fecc3f551262a0ddc2694e049` | `578100a353c28dddf131fcffa6f0cc312dac7a393990eede8b76827765e1ec5a` |
| 2 | The new boxes are named when missing, and the switch ledger | `c4a831ffd007abbf1ac4a5dd468f1b39916ee599` | `5ff63dfe7c95331995ef0e4b6b7aeddc3a23ffe8` | `26c7c892a94fe9f7e68ab1a459dc05545f057ec56cde79cd2aa00d61cfde2c08` |

On the tree of 4: planted faults in the rule 3 of 3 red, ledger 0, lint 0; 25,915 platform tests, 25,912 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; `unfinishedAnswer.mjs --new-courses` 430 ok; the switches-off build is the base's, file by file.

Checks of the eight in `with-read-a-wave/`: `unfinishedNewCourses.test.mjs` 8 of 8; planted faults in the new rule 5 of 5 red; switch ledger exit 0 for 3 and over everything with 4; browser `unfinishedAnswer.mjs --new-courses`, all 215 checks pass, reading a wave among them. The full suite was not run on this tree.

The Unit Circle has no rule: a turned side is there or it is not, and how many marks a question wants is part of its answer. A proof's "lines it uses" are never called missing, because a given uses none.

The student reads the screen's own names after the words already approved: "Not finished yet: Line 1: reason, Prove: △ABD ≅ △CBD."

| Check | Result |
|---|---|
| Switches off, built | the same as the base, file by file |
| Switch ledger | exit 0 for patch 1, and over everything with patch 2 |
| Tests of the two sets that name an unfinished or blank answer or the new courses | all pass |
| Tool tests (`tests/tools`), this end tree | 2,165 pass, none fail |
| `unfinishedNewCourses.test.mjs` | 7 of 7; new since `6d81dfd37`, for audit ten: an empty added piece never makes a right piecewise answer unfinished; on every answer a student can make, the rule and the grader agree on what is finished |
| Planted faults | 6 of 6 red, on an earlier cut with the same rules; one for the new test, red |
| Browser, `unfinishedAnswer.mjs --new-courses` | 172 checks pass, again on this cut: four tools, on a computer, a phone and a small phone |
| Full platform suite, this end tree | 25,833 tests: 25,824 pass, 2 skipped, 7 fail. One is the base's own `recordsWithoutDistrict.test.mjs`. Six needed a server package the folder did not have; their files pass with it there, 30 of 30 |
