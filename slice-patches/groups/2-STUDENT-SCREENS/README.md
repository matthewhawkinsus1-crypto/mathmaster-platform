# Group 2: one commit per fix

Base: the tree of #928's finished merge, `445bad634391742b8f6531410eb36d2df9c73d2a` (commit `6dd58cbca`; main is to have the same tree when #928 merges). Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `6e1f6130b9e473c14557a4a91677fa7bc530ce19`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `9558944855532711b79286b5d795816a43cfe81b1f4b5b12060f8712281c8e55`.

**Cut again on 24 December.** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`. Only ledger files needed joining.

| Check | Result |
| --- | --- |
| Ledger | exit 0 |
| First load, CI's check | not run on this group alone; passes with group 3 on top |
| Full platform suite, this group alone | 22,895 pass, 0 fail, 2 skipped |
| A fresh audit of this cut | audit eight: TAKE, with the owner's yes |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `c819f503b3130e87b4a41f533d2845efe56453b4cc7e58ebff91a085c192abb6` | 14737 | `f0292d79d9d12b590ab43943ff96771b377b0eed` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `c542721f04b1888e8d120130eb4fb2d2a80f21cf28ea1c8c1d5fe4fda462df65` | 7816 | `51675aec765487c554c9d4c6c28106241a0b2915` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `fdcfe5115064741df26270f33a3223a0b45af37248222a61aef25ab871483821` | 24619 | `2f210178d390417250b289c5982cf3aaa6391c6b` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `d11e807215b0701404cab43b95494b442e46337a0ea26f922fd45f77da5ff386` | 12119 | `3535c623246b08b08a0a3ddf3c5b289457c3359b` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `df2aa3526c1d60e0b998e05202813a3d8903a5ce210901f507ebbce1e1361dfb` | 9174 | `073f4cde29534211d04fc66ed3da65303c95062d` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `cbf58bba9b39b23df444e095d96dc9e8e8cc8e61acb8b61ec972e1d7d8f9f675` | 3865 | `4179d8086319b88b498cb5eacb6aeef91ece1449` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `95c7ac70348316833939a9d27397167350235489b8aa003f8612149e4d15f215` | 6925 | `b83cfe60af554137e3d0289018560f191594cdd0` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `b2735b63da947c6299fbf5b7ed9b93c9d01e611675028e2009ea746a9de5c604` | 11912 | `424730cd675578c40c236d7977456ac2cff5d6de` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `e4ce3ff944fcf20674bc0c53fe45d6d5caa30ea4` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `7279750ac2ab41d7a2ccc1e71c0548adfa6db45244ec0a98268112fef20baa68` | 9897 | `3787cc00332aa9fb3777d6fede92236f787b3e84` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `55c2ee41b47cc9ac6007aad2115be879392a3919c47769f826ac0f7ce38fc82d` | 6435 | `6e1f6130b9e473c14557a4a91677fa7bc530ce19` |
