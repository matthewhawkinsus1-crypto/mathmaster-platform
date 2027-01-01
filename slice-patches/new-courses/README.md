# Geometry and Precalculus: 102 patches, in order

Behind `NEW_COURSES`, off as shipped; Shapes on the Plane also has `SHAPES_TOOL`, off. This is the whole set the audits took one by one, cut again on one base, as the lead asked on 30 December. It replaces the single files of the same names in `slice-patches/`.

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. `git am`, 1 to 113. Applied in order, they give the last tree below.
- **101 and 102 are new, and with both audits** (item 52 below): what the audits asked for on 98 and 99.
- **98 to 100** (items 50 and 51 below): small mends to vectors and parametric graphs, and conic sections. Audit eight: TAKE, **98 only together with 100**, one mend owed. Audit ten: TAKE with two small changes. All three are in 101.
- **96 and 97** (item 49 below): points changed between polar and rectangular coordinates. Both audits: TAKE, full run clean.
- **92 to 95** (items 47 and 48 below): parametric graphs, and the small list audit eight left on vectors. Both audits: TAKE, and **92 only together with 94.**
- **87 to 91** (items 44 to 46 below): two small polar points, and vectors as arrows, a new tool. Both audits: TAKE, and **88 only together with 90.**
- **79 to 86** (items 39 to 43 below): polar points and graphs, a new tool, and two checks. Both audits: TAKE, and 81 only together with 82, 83 and 85.
- **80** (item 40 below): tests only. Audit ten: TAKE.
- **79** (item 39 below): tests only. Audit ten: TAKE. So 68 to 79 are all TAKE.
- **77 and 78** (item 38 below): a second, smaller repair of 73. Audits eight and ten: TAKE, joined too, nothing owed. So 68 to 78 are TAKE as one set.
- **75 and 76** (item 37 below): the repair both asked for on 73. Take 73 only with 75 and 77 on top. Audit eight: TAKE. Audit ten: with the repair in 77.
- **72 to 74** (items 35 and 36 below). Audits eight and ten: 72 TAKE; 73 with the repair.
- **68 to 71** (items 33 and 34 below). Take 68 only with 70 on top. Audits eight and ten: TAKE, with 72.
- **60 to 67** (items 28 to 32 below). Take 61 only with 64 and 66 on top. Audits eight and ten: TAKE, joined too, nothing owed.
- **58 and 59** (item 27 below): both audits TAKE, joined too. Audit eight's two small mends hold nothing back, and are patch 62.
- **56 and 57 are new** (item 26 below). Audits eight and ten: TAKE, nothing owed.
- **54 and 55** (item 25 below). Audits eight and ten: TAKE, nothing owed.
- **49 to 53** (items 22 to 24 below). Audits eight and ten: TAKE, nothing owed.
- **47 and 48** (item 21 below): one sentence on the screen, and the ledger. Audits eight and ten: TAKE, nothing owed.
- **44 to 46** (items 19 and 20 below). Audits eight and ten: TAKE, with the two in `with-reading-arcsine/`, nothing owed. 1 to 40 are the same files.
- **41 to 43 are cut again** after both audits' first reading: one marking repair in 41, with its test, and one way of writing a set that 41 had stopped reading. 42 is unchanged; 43 is counted again. Audits eight and ten: TAKE, nothing owed (items 16 to 18 below).
- **37 to 40** (items 13 to 15 below). Audits eight and ten: TAKE, with the two in `with-arcsine-graphs/`.
- **35 and 36** (reading a drawn step or piecewise graph, item 12). Audits eight and ten: TAKE, with the two in `with-read-a-piecewise-graph/`.
- **31 and 32** (reading a drawn wave). Audits eight and ten: TAKE, with the four in `with-read-a-wave/`.
- **33 and 34:** audit eight's two small points. Audit ten: TAKE, nothing owed. A number with brackets round it is read, such as -(3π/4), (-3π)/4 and (-4π), and a test goes red if the screen stops reporting what is typed. Tests only near it were run (246 pass); two planted faults red; switched off, built, the same as the base; ledger 0 over the whole set. 1 to 30 are the files both audits took, unchanged, and can be placed without them. The owner has approved its words (Q842).
- **29 and 30 are new since `7847486d4`,** for audit eight and the full suite; 1 to 28 are the same files. 27 and 28 were new there: the note above each proof, and the ledger count with it.
- 1 to 26 merge onto the launch line's tip of 30 December (`d84b42b9a`) with no conflict. No tests were run on that merged tree.
- With "an unfinished answer uses no try" as well: [the joining folder](../new-courses-and-unfinished-answer/README.md).

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | Shapes on the Plane, the first Geometry tool, behind NEW_COURSES | `8ee64dd93c51376d9ea4af5d60e6328a18bf8d41` | `33e978eb3fadf9de61c70144a777457172ebe4d0` | `f82fc8bc13df4b5e78876e6b85cb3058d64a0e02996348b7f5acb53f9ea64124` |
| 2 | Shapes on the Plane: the grader tests the audit asked for | `a38b793e03f37c68825306524d98f377ebb91f2e` | `77d246ea10e894b37cc03e7d3ac52303011b7246` | `9d6ece5591d13485e63f4e2ddf2cbefb2504aeb8772bfa1b6a6686291682ece3` |
| 3 | Geometry and Precalculus standards, and Shapes on the Plane issued by the server | `29f8cf9d9cc6e425c07c3a7ad796516a2cbbb48f` | `27ef546d074149d3c2997ff2c8fb61f2086ed619` | `6a1e53c7ea27bbc149ee87192b80d8299f654c92da87f8370f6d961e6e551022` |
| 4 | The Proof Builder, behind NEW_COURSES | `be6b6f5195df108df60bccd63c67d9b3e011a01d` | `5a2fb231c87a5d13e71df8bd822e3637cbabba14` | `d9897fce0bf9380dbb46b87e7704529760e717c6bf95b98aadd9e498ca82e5dc` |
| 5 | Geometry diagrams, behind NEW_COURSES | `6d97512a29c78cfeb31c1352fe98ccfe616547f5` | `99723d209b6b506ade0a0f8fbe5d8cb93047644e` | `51108a416809e59070280fe554367f337b9fecc6f8231db99c147d3c6bf51a36` |
| 6 | Exact answers: a typed box marked by exact maths, behind NEW_COURSES | `130de67efb34a48beadac62eb9a3eefea94d693f` | `8a52e701e1761b07185d066484cb873e753efe5a` | `9e7170e107701b276c29c89605aad214ff2a1e2555215841cb0ed96cbb7aab93` |
| 7 | The Proof Builder: a teacher may let students leave out the lines a step uses | `3eaec376a0ae0323b7da23fcf7a2f6bb5673efb2` | `a162f1394e577587ac25d6d1d60ba263ad18882f` | `2b482e26230159a6c7ecbe7da762a8ff83fb8d1bab96d57d05e8012610df2891` |
| 8 | Shapes on the Plane has a switch of its own, off | `bb5ea935141622326272f021d04b9a29f39a2551` | `ffad61c75278be7156d4f470ae6101b5af7cab3f` | `667f64686602efeee3c459d869fc6962d7cc33fd9ce843df1678bedce231a5bb` |
| 9 | A proof and a figure to move print what they ask, and their answers | `8e80c0e3009908a06b4015dad8c77e352c92be13` | `e93e9657ca7a7e45fcce5be81fdcdb4a7a267cfd` | `cb1bd04272cb271ed7edea3c293ea78f988a2082c8625abf88c3066f1456fbec` |
| 10 | Proof Builder: what its audits asked for | `defc7c29ad641e2ac2b2acb75a590d2da8831034` | `c45d99850b0ae607ab67c3229068e6aea78fcd66` | `19916ae233f975b33397057d03a9239b7a003a58df5c79aad6e04d679187c925` |
| 11 | Exact answers: what their audits asked for | `3362fbff3f4ad8aa1eb15ffeb37ad6745ef1701f` | `32c9905c9b05552f0e992d0713eedadf1ed41d0c` | `eeaebd0ffb30b8dd85401e0d1e87a948e19857612a70a0502a47cd6593a44460` |
| 12 | Nothing entered, in the new courses' tools | `55a4ca5e5a4de6f6caec828c69754bf53a02c6ef` | `95c1e77dad96d606fec7ddddd8f2530a5e095368` | `d5f15bced13b349fb38eb202b554ca5edd19fb98f745868014965177c09660c1` |
| 13 | A geometry diagram is checked in every theme and on paper | `f81225227fbf17882e9f40e230277ec22cbbeea0` | `72c6d9d7b366cddaf4a1e26cbb534add3f82fc74` | `550b3ec9fd515f0a7cee0954f3af693ae3764e1bc5a034b439d4cad8a3585332` |
| 14 | The Geometry and Precalculus browser checks run in CI | `57bbcf9d25ef3a1caee611e392a71e86dc3b9b25` | `6cbc38c0cf88c227d4871441351c0a08121b2123` | `9ad9b3c0ccdc3a3834551022d8b2d61241fd67e11badf583eeb6d63cb09eace2` |
| 15 | A printed grid has whole numbers with room for each | `a967694ddf3f0636e423890d4962afa290174270` | `8abeefedd0c25700cc3766ed0893980dc0a8462b` | `91d7510498a7123e2ed5137d2750bf4b9df7ba7d3aaeaeb2277f90ef3b4fd204` |
| 16 | Exact answers: "where n is an integer." is read as a sentence | `36f1c22fa90491b8d14c8c5b5e892e0ef6ba43d3` | `656ca27b0e1e990fad39a50e0274f632d1c03862` | `aa38677887eab5c87d68294a9d255baf4c3d5fd5bc71d7b10e803b2bafbe9e87` |
| 17 | With the courses on, the first load keeps its limit and every new skill has its name | `bb736449a4d14ee7b854288376a050d9421d88f5` | `f9320d80944c054289442e39e9d10c975907a893` | `89a41187fc7a8547c34db06382f591b28c852c778fb6fc54045b041a8eb041c2` |
| 18 | The Unit Circle, behind NEW_COURSES | `5495db51cb12e98192594db72e852fa405b5e2eb` | `125c96aa128506be0f67c280a75b70875fd2617d` | `4e1c8cfa00eb71d0e32e49b67bd4dfc7f1a54bf1e9567d9ef8bf609307298df2` |
| 19 | The Unit Circle on a phone and by ear | `60db3023c300b8284fae08db4e26a43b5f14549c` | `6b9a992fffc95c6b924d08c062db340bf3665ad3` | `fa99508cafeb21b21a9a94566c41c82543c3a9db89b1ba524e25550a0c3f5f19` |
| 20 | A printed Unit Circle question has its circle | `15da455f74ed59fcef9126a2d6ebc42cd854b4b4` | `38e9bb163cf22489dd117aedf40d72eef42f18b2` | `b553b83d80ffae2068102f159141ff9e20143f898643c23c6c8595ce12d6a238` |
| 21 | The printed circle's key is compared with its own question | `4a69297d4e4ce57caa81f78fb65c05336b285d15` | `964e3ea102580ccba334f648e7e6d3f85be67764` | `1c12d070e0bb07e80c8fcf206e2f0aa09f300684d1eccc269cb8024ea122165c` |
| 22 | Step and piecewise graphs, behind NEW_COURSES | `04ef7c28c9aa4eda989dae15408dad264fa75300` | `abb39fb6c22cd18c21edcc66e8ec6887744f9386` | `774c42e4ac1f7029139707bd97b8a0d02b39f8a71df2e74d5d75950375e8ba46` |
| 23 | Piecewise graphs: what their audit asked for | `744a74de044ae86d8fb8435788cf80096f949927` | `ac533d590d2d93cca58578e07c9f7a12e05e36a9` | `4c9e8780d5b5aff2af814d997b070700d0b42ee8617675d109e3cce9dad2be54` |
| 24 | Sine and cosine graphs, behind NEW_COURSES | `b1db3162a05efaa7a6a8a2ea4d97484a9bd4131a` | `d86811af49fbaba3b09d16e3370788247e1285ed` | `fc37622b5ca64da93e8f16551850c39586e314d0bc6b0790331456ffb9fc0e7f` |
| 25 | The numbers on a phone's grid are 12 px or more | `45e8c2c6b1692a2fbb197421b8b23ea42ea25515` | `03e83b0b3d9ce8c1da380ef7aa09b92a357ccd9a` | `214a11223791850f2e26f5370031d7fe047b17a79fdd7207ad506f723447069e` |
| 26 | Geometry and Precalculus: the switch ledger counted over the whole set | `7ba20a0c1ff14ab62f48678e3e97309ad3a8237d` | `d4becc87306968ee6ca5a289746d4f2c70014f96` | `4b054a37556009cc86675bbe12ec22deed32686fadf867b9ceee0e21bb154ba4` |
| 27 | Geometry: Pre-Flight says to check each proof before it is assigned | `2e8f6657a5e9ffbcba4ebc647e469988ff8eb870` | `a8cd4bd6141c4bb6c3c214fa28332cf86e9f665c` | `b2919cf623005c208ff62b1e31914e57e8cf3bcd61666d4ea175d7539859c925` |
| 28 | New courses: the switch ledger counted over the whole set, with the note above each proof | `96b8772ff2ad9834153c49c4d8d6d7a8c57d0330` | `e23dd5a43c11b5c8449f187f7c9c357815328cff` | `902580e13dcd428d59c6e80a832051d53666f332bdc5f976355ccd9180482570` |
| 29 | New courses: what the printed worksheet loads for them is on the build's list | `e623f64480febe501abb76c0f97c5bf6296bafdb` | `2d0dab0c80c7c2d829e1d20c4a034c1223b83fce` | `cb243ebf3994dfbcae60cff64e23d0a678bcee2d5363691d861e6ac8eae7a3a5` |
| 30 | Geometry: the diagram check waits for the printed sheet, which main now builds later | `506480a182d611bba0782e02a9b37744e0475354` | `f0bcf58f901a34cffec19f7e3873eef419cca483` | `697ddec86bc0bf6e4913a4dd405131f649a4c6d6208b35ed5b8d62ea24b40303` |
| 31 | A sine or cosine graph to read: its highest and lowest values, midline, amplitude, period, and where it rises or falls | `a3bece137a65ce66776a7758ee66936d78723201` | `c7be21c62d4d384abc0bb5f70116c2331af29f7c` | `f7251583079371535a798def32fd9f8239dc77a0f74b052d35fa3bbddb3cc654` |
| 32 | New courses: the switch ledger counted over the whole set, with reading a wave | `4a1d035bd7cc225ce2ad9cb357373aa754315041` | `5d2f44e3399e6f905c82653e61772e64b88e0a22` | `59ad956405a0ac4e63a9888f2b461cc8484d2eed466045fb4ecbca461fc804d7` |
| 33 | Reading a wave: brackets round a number are read | `c44fe2b23698470cf18cc9a3c5d5cbd6baba94b3` | `3a67c0147b3e329b4c48c72fe30e22075321418d` | `a759f854270cd6d3f10083661089234bf65a6cf02862a221489649fcb987c6d9` |
| 34 | New courses: the switch ledger with the brackets read | `c65a9ea5ecbf703fbd68870027b8274deb84e3ed` | `34b336e1c4290e2bdec4b5cbcefea4256be9123d` | `b2972a69f600412a878ee2a133e10bc56171f1426c0fd45ddb7601702ad71740` |
| 35 | Precalculus: read a drawn piecewise graph (P.2I, P.2D) | `57895c362a455c43c9d0946abf1e5d9ec2cbade6` | `2447bc3858060b51143c2c831e3d46c727d2272c` | `2c322c9cfca81a72758a5dfc8aae18c03006bbc8060efc29ae664793db52471c` |
| 36 | New courses: the switch ledger with a piecewise graph to read | `17c6eea65a2f0ad516bf104a7988af1b47118dca` | `927ca6a31b63f8844d68344d122e583a809450ae` | `48b6ffdb39759d2e3111d06be53f112ce946c5a057df21299869bf4092cb4b4f` |
| 37 | Reading a piecewise graph: a zero past the edge of the grid is not asked for | `99acdab5100f7da9cdec44836174e147366a9e5e` | `9702e94856df8c67af6158d76b0a9720cba27536` | `c1368a064f7aea5b7abccb028962cb8a3fd9690eea7897e1b83eb34371f2b200` |
| 38 | Arcsine and arccosine graphs, drawn from two points (P.2F, P.2G) | `d9672fe14c844b7548f273ec7375117707b9816e` | `995423c52ec8dc35c59a33576cc0749cf20a4cf1` | `83730aa022603a88a3430ff8f868cc6107e1aa72bc542020e6c2f678ccafcaff` |
| 39 | Reading a graph: a calculus bracket at a jump is right, and paper has room to write | `d8b12e9eb41a3d067a527c5cb652368e28df5143` | `9a75922fa91e78dd726e8b4b4ebf05c64d137e3e` | `16c17b53aeda2b79c0266192655f4081ab6c417653a9612b87db0f1974e83e8e` |
| 40 | New courses: the switch ledger with arcsine and arccosine graphs | `ef58e1d17197947a9d2a8d3c1200df315d920bfc` | `c37d579cec0b00ba3ec8b5f8153f8bc358f65102` | `f181da9ab472c0e800b110b9dd4e2a372f5eaea7995e1fbde6ebbb93b0c902c0` |
| 41 | Reading a graph: relative maximum and minimum of a piecewise graph, and the zeros of a wave (P.2I) | `923cb47f291968359e34cf9e784faa83a9532e6b` | `dfa9130ec12fae9126f3f0edbf8fe7d38ba58b0d` | `2c99e80fedd3bc45fe0def47de750997bfcdfcbef1d666058d3f675818281a06` |
| 42 | Reading a piecewise graph: the printed key names the square brackets that are right too | `c0cfa2e8b7f4457e561723d687a2135b74d10b63` | `3f22b3b4144e26725c3079b47f50637ef149f4fb` | `b8f271e83f868b8e60c6094a98e51241fa30e18d4298e15e07a8dde410de422f` |
| 43 | New courses: the switch ledger with relative maximums and zeros of a wave | `ceb7cb56a470dbed55b443edeb69228dd3cc32ed` | `6b707a0f4dd903f39db18f1706943d2567dc07b5` | `d1cc539eef8a8693e19e10ebd001d1592e908c5b01de6525ac2cf2e355c5aff6` |
| 44 | Reading a graph: an arcsine or an arccosine (P.2I) | `623f64c06d424186f7d60eb56c13fef1db044995` | `69c2eb380d339a4742f73e6decea6b77f9318c7d` | `c84016db94b245a37c5db9a4fe5db9c3e0113402e0c6c6d5821ddd6c5172a038` |
| 45 | New courses: the switch ledger with an arcsine or an arccosine to read | `1b7eb929e76accd9a5e1bf1df83107a70c616192` | `a24540cf74bb571c208a7c05ee4f94faf757cefd` | `978236596bf799437d0c6f65e3df879485a41c5be1c0f1b6f0f637d1f8f991f1` |
| 46 | Reading a graph: the browser checks hold the rule beside a box to its screen-reader description | `e3e1818309aa43f9877b77e34173f1854ca7ea63` | `c5cf6a9ea9e4ffac928782c3feae08692630264c` | `07fd2fde30aa7fe102dd711ce80932739e556c356cb17f14e53c145076a1571e` |
| 47 | Reading an arcsine graph: the words by the boxes say to write π, not a decimal | `e526da18a60ef853aed1bb9dc35f2c7dc5a7db5f` | `4b11f3c8d02d08e3967c7d25d332f3927f6cf3e0` | `9e56ca83af25a68348c84cadc163490be2c9add7128ee2d448ac1b359fa89941` |
| 48 | New courses: the switch ledger with the words for π | `d32196e5a495550bf36abff5928bcfdfb8dfd880` | `03eb9e4b113fd83961d12829582dfdebbc25be98` | `b14b1761f29e183646205db91e1ee10730cb09da5287cef2df687942ebac12b5` |
| 49 | Tangent and cotangent graphs, drawn from two points (P.2F) | `ef9da57fab468743bcce5dbf0555ef5efaca6985` | `ef4a0cb5c2bc22e65550e590f7d736234b0a3a0c` | `a31dd4a02bea9480ecc88e8be94a271b84df63b76fb0684c1ad7d0755a5a8954` |
| 50 | Reading a piecewise graph: a browser check holds its own three hints | `c7a8fd4e25604798991d66846915e5a117422da1` | `b68189bca98ae134069fd7ad929ba3e789fc0fdd` | `c49c1171fb35b852202b0003a1ec9b4431ddf7be85a040e3a427c2b67b50dbaa` |
| 51 | New courses: the switch ledger with tangent and cotangent graphs | `211018c2c43a9be0cb47ce7e21bb28157ba60ba7` | `a352ab6fd1e1c953bfe6c3d254049d679a84aa3a` | `41bdbd6e76832c7acd1e916b351b6e6ee695a42f85def9478871f5c6e6840fe7` |
| 52 | Graphing arcsin x and arccos x is named P.2H | `977394b7bc054b1b57986eb5d0387cb766ff50dd` | `23f8b5d8db0d4201d122fcfcd842dd71fd0f07c6` | `67abc809c06a7e9281b1e88d766dcd04139c2a744316a57d8500ea4db5881da4` |
| 53 | New courses: the switch ledger with P.2H | `e0b1d2b32fbd9964862b90e337c912d1bcb325ce` | `0dda95f04db07e27dd5240abb10fd8ccc1455ad3` | `ccb19086dceb229a55f47167ad83171c798df8b9a8f196445166c2edf7758f63` |
| 54 | Reading a graph: a tangent or a cotangent (P.2I) | `c4d23c13d171e741a2ae561696c3386dbd8441e6` | `76f10b95e9d3abb428f6210ce4e36e181d886838` | `5c20a260a476df0cf80e277bd5e0b61de1edf93e4ecceaa4a9212c9ef2b5d207` |
| 55 | New courses: the switch ledger with reading a tangent or a cotangent | `66f58282dd50b6de51cb7a7426c017d6527c3ad0` | `ed074186afacfb1f5a7fafeca69703ea14d06983` | `18f45d121f273e3d2a5842ccc6afa221faa9656922e11340e8dd1bb179f9808a` |
| 56 | Arctangent graphs, to draw and to read (P.2F, P.2G, P.2I) | `40283912dd22aacc1962f9c37f981392ff27285d` | `acc1da7195be45749ab8717eb727d02a6978ee06` | `abb28b491436b8a43e0966a4b6e1263031d6ea06b3c43eaa080e7aa74447f67c` |
| 57 | New courses: the switch ledger with arctangent graphs | `d36bc1042c08f471a84c0d9e6bc16d2f37e8689b` | `f5e3f1bf37d6262526a7545b1df9f9e4f406eec3` | `e77c6f53639ccf06469f8463b1c903f428a5194c6bbf8bcf698002d3a9a75875` |
| 58 | Secant and cosecant graphs, to draw and to read (P.2F, P.2I) | `bd728bd23b532945ad68687a0a8a4fef8dbb7623` | `5050e522eb6a8e8f12e65cf546574345d6649cf8` | `06f1a5a8c810b159073dc39aa2818d56275301b7756a93407e71e3be9ee52521` |
| 59 | New courses: the switch ledger with secant and cosecant graphs | `8a77b3f19c8e26953bc8c98b40d3f292de5408a0` | `ff8d728bdf375f8079ae890ce144fb1dcbec7f82` | `41f5525419320778d8dcc5a64d538caeed099a4ea5700a8a270b22f9a98216b1` |
| 60 | Beside an arctangent, a zero is asked for as a plain number; the print check has a job of its own | `ba1a5038edf592a028bfbd8994539414fc1d3408` | `43b12de6deed8eddaa11219a8622a4099fc50939` | `9cc52ee490cb738de5841fbc61809f1cf0687294fbb7f582c65c40118caae3c6` |
| 61 | Curved pieces in a piecewise graph, to draw and to read (P.2F, P.2I) | `d0b825f56bb994d7cad2adf66e86ee0acbd6ce7b` | `d3115459f825564c55552d3aadc5383698f22023` | `4ab3b2e5bea7a0c57d3e73764dbd8d774d9c6891326de6d05d14309315ddee61` |
| 62 | Secant graphs: no empty branch while one is placed, and a height is asked for as a plain number | `0d7cea632202e9a1fc9ffaefaac9e1794e1e8625` | `32a12b65b714130e1d929f721ec1f95e196eeeac` | `ebb512c955b1c987d4abdc1e2256f856e441449272161b7e3adc5ff0bffc6f89` |
| 63 | New courses: the switch ledger with curved pieces | `5d0479fe7d0a113d99288516fb54a75295980d29` | `62d80397bbcf3f76a04534d6fc0be9ce57d094f4` | `a3216a0865ca6be17504946b2c95de68efb364579b787ac6370a428c2e38ec92` |
| 64 | A curve that turns on the edge of the grid is drawn whole | `e8be9fd6cc7e5523ab8e58aabf241c2ae142a094` | `b2114b9e5b9835f9b4adccb8f04b38609e181ae5` | `005f4437eb70da1d5ea6743ba365f23eeb19c8c840b792e294d6971339969901` |
| 65 | New courses: the switch ledger with the curve on the edge | `1307ed2a60686dad4796ab08befb3168f7d25b8a` | `7b838c75edea14c074a6991545b90f4e25490fa4` | `6b861d1b82b4d614b395b74bf3cd99fc42fba5c57056bc99da5751b16d4f80b0` |
| 66 | Reading a curve with thirds, fifths or ninths: its turn is worked out exactly | `d534eb9e920ff5bb33c254542bc7f00030fe4bf1` | `4361caa08f6eb83585d63f81db0cf406c923d79f` | `0320096449df53481cd466bb09f9673fb7573a96eeff7b75f67da653013cee4e` |
| 67 | New courses: the switch ledger with the exact turn | `f3a188b38ecb38214ef866110975625d669d8420` | `1ccee671f3ebe19d5c8241218659ad80ce277efb` | `106f846f6a18489b8a0cb6db39217ab4498faca7d38d842f4cd61b7756a72717` |
| 68 | Exact answers: roots of sums, cos(x²) and e^(x²), and one function written as two or three (P.2C) | `db73e1fa70eef9c40adffe7615dfb48cd661658d` | `814e3987b072a8432b271fd1a7e1a37a6be3c475` | `89191a7a159fa27a2c84ecd8997e6c987ea13322b28e8f16469a20c00d9c03e5` |
| 69 | The switch ledger, counted over the whole set | `b2266230b9d46f9583fc7a4e294688c7103fabf7` | `854b5cd6938c183a8c3a27956d020c56bc918be3` | `26184bff475f51ea2ac163c0ff46cf38899a72f27e3ee36f3df470c1874ef3b2` |
| 70 | Two repairs to 68, asked for by audit ten | `68058e4e60af463f2727ca118a67ba47c474b82a` | `f291ea8b2e082cbbb850e73bef5b1e4e94419336` | `c44d0076b3b80ed1d56b3d09f5e23059e7136295a261bf46aeb99c91b3a3ccd9` |
| 71 | The switch ledger, counted over the whole set | `da61195c0bf01f5e05063a0f1a8ede8b9e12c303` | `659bb547a156e8bad32ec39dcd500b8774231cfd` | `0ad9e192a57c54cba30bc5f472229a2850f4664ca7784aa343b2025a9dfe43a8` |
| 72 | Tests only: the browser check's pictures keep the phone's touch | `b418325b3438ae9ca5077ea1226ef93fb01ae52e` | `55bbdad6802ebddedcc012df72cd6d1e3c78d573` | `b48785bd24a25019276ba56f916e6b7c3e430a8ef56f3928881397b2bb2acd0a` |
| 73 | Exact answers: parametric equations for a given relation (P.3B) | `b332628159c7c7b4b2d320e4132fafb7ef06b793` | `8c7fd01bd7f2764d2feec525658f2dd0c686a383` | `e24ebe216d819f2269eac771b9e4eb08abacbbca1d308edd969e37c00a66fb82` |
| 74 | The switch ledger, counted over the whole set | `78ef65f3625a5b135d8a24d08ccf2fa01729027d` | `2fe2d89aee34292be58e7b6abdf3fff660db8239` | `dd78ec849c0eb7f859f059a5dc34697914bc5e49edaf124790f81005251963f9` |
| 75 | Parametric equations: the whole of a graph is looked for along its own letter | `dc0625fd36351afe8d5cd657c6044461ac318286` | `a57f6334ac5547044754ab90dd98d42635cf9411` | `e15ab6f02a1c99d03447c7cc6b33ed249f975bf0e5ebf8ac7b447f97b04d3dc2` |
| 76 | The switch ledger, counted over the whole set | `f959170eef2e129f96062a3e9720591e088bfeaf` | `31759dbff4009252f1e0b2804cb68fa3a4b236b0` | `a1e47b351d671b48494ff1f833365820ab5ac447b51ae5c7ea5ba15f87e90577` |
| 77 | Parametric equations: graphs that begin or end, and e^t far to the left | `b608bace29699cb219345a631f314efcf0e709a2` | `f1c76c10b998ccbb88f07e3696408519c22359b5` | `41d86b02f4a02e9422bc860bf66709285a660f5dddc472a6881f1fd002b0f2ca` |
| 78 | The switch ledger, counted over the whole set | `5d261c83ad48374ac33432c76dcf3088b8e51b05` | `ab0f063ecf5f71e6efa361dd39445e547aaa8bb5` | `8c962d40331642460f0f1bd601edffb760451efe184eeb5a2879e22e26ce25bc` |
| 79 | Tests only: the browser check taps an empty place that stays | `9e827911cba941fbcefedf0cbbd12fd8a5d5b6a0` | `e20d1ed8bf51a34700f5aac013120934c8ccf336` | `b7471df36dd8c698317a078771a7033644499844d071d212ea6069818779a31c` |
| 80 | Tests only: the browser checks wait for Submit to go off | `14f5e73b5dde83ac668d00f7caa487148383526d` | `fe1d66d9b6270ccc90fc05c3d270a5e971a44b53` | `75da9e15c86ec41fddc1d0b503d6a0d8ef0190e94b55e7bf220cc2626fe530c5` |
| 81 | Precalculus: polar points and polar equations on a round grid (P.3D, P.3E) | `4ee1b0dc2d578b025338a1905f92359a5557685e` | `537fec9bf9ccf102e19a6c727164e79dd1c78e32` | `9cb4bace3372c77fd90898bbc12a8f30947562ec96baecf5a24bf246b26d4c8e` |
| 82 | The switch ledger, counted over the whole set | `07767114b72983ad19753fcec1cb2d4ebc470a89` | `b9eea23bf75b0fa4308e78c675c9739a6dcf9aec` | `c8540a89a7b715b711b1a20307bfdda4ae0c8fdedff083d109785795e08ba50f` |
| 83 | Polar graphs: a larger grid, with numbers of 12 px or more on the smallest phone | `59c63fe8cf65b835c19ad4b6f8f8f81b9c413245` | `1cb6e8e22852ca71439448560c1b75ede9d5036d` | `8ab23bdded2de7b6d2871c75ee00e116d82da7ad9a43cebfb66dbeb19a384f94` |
| 84 | The switch ledger, counted over the whole set | `e7234e2ce80095b7632241cff8f06e394c20f24b` | `612502cc91fa2e8b3e591c270f1f71988219afd3` | `0119c8f188815ce91643d060f176c020615f29eb9a59ce42935bf62a199ea5b5` |
| 85 | Polar graphs: the whole graph fits its grid, Space only goes on, and names stay clear | `22c54f9cb3da4c7e49d9e60f9031b9c49aea8fff` | `32639d2174ec69df83b2b440b10f141517841723` | `5de83ce4d81c30d49bf6aa25cb0a3d24ff13ae7ecb348f6c38f2b4a49a9dcf9b` |
| 86 | The switch ledger, counted over the whole set | `1f1820b30fb9931f9d7a78db45ced408a37ea481` | `1de537d518f1c4dfbdbcd53da71f8df4260fe055` | `07168477ceda2a6decba4cc8f50d1fac5c51fb7229fbd56ddef61f3dbe690cda` |
| 87 | Polar graphs: a plotted point is heard as plotted, and a petal's question says the rest is drawn | `5f9eea920d238fe318992f467f8437f00e0f8c56` | `6fd4039093eb00079b77e9d12814f60605e5b605` | `04d204f8a62a5ad770dca34fe20fe252515e0bc521f8b9c211ef43bb56b05ef2` |
| 88 | Precalculus: vectors as arrows (P.4I, P.4J) | `ccf3d742eef51b9fb477665e19f5b1b98a486466` | `e046edb9b73e571475446903c07d6df2a1f40cb2` | `b9cacd9c981c4dd254f84b0ba3a8d8826264a632962ddcfb63ea845456db4921` |
| 89 | The switch ledger, counted over the whole set | `7253fd88c40606298890e4b4f64a491fb5fb11f7` | `1d9190a32ba5d22695b66117b65103a71f1193d1` | `77684d296f06bf0a031cb36129c9308bf4d0b901fb67d90e8e82d460f1f5c81f` |
| 90 | Vectors: room for every order, and a start that counts only for the right arrow | `ea0c68bfbd924b102fa279bc0988ba34cd20a2b7` | `4561dd7fc148536628eb6588c17f6550c2c754dc` | `b8143ee1f2e854e36c2aa5ce6c8758c1f04a3a0681bfaea35a22188c8b495ac6` |
| 91 | The switch ledger, counted over the whole set | `61c4a6e87e5b498e141c2bbd3b495ef971a5d798` | `a8647a85ece06d3a51a6aff049c1d13409b42c12` | `10a26d69176fb476259d83188de45c8f688e71ebb83acf8006bef42b462841bd` |
| 92 | Precalculus: a point that moves, parametric graphs (P.3A); and the small vector list | `3cdf09e80dfce749d6062a3b1ca085e59aa94c91` | `e0a27bc6384e4e004aabdc8ddb59fc879bed9c2d` | `1162d1820b7992e667893bf39c4633ba1ffc149fc71fb6e591214eeceb636d77` |
| 93 | The switch ledger, counted over the whole set | `ce963d59ffe83b720e83319a48f8b4446260c327` | `2f665122b909db705899928fcd4d097003fc0630` | `854ea93e0d9428d9b9e0bf63fa52539e140c5ae84b37f2ccd8810a7bdea16a50` |
| 94 | Parametric graphs: the question's own letter, and no path drawn as another | `3c763c434ea4da99a72b993ef73faa0405464ef6` | `24f9e7fe1ad9fb6783db600fa2e76b14552d9cc3` | `41f620859ab7726aeb287827747987ad737678fd282b0b0309397cdf857fd442` |
| 95 | The switch ledger, counted over the whole set | `3321ab38f83b31479e2bae9efd5fc9413b962d67` | `ba7031210088bb4dd08046ed1a706e2f1fabedba` | `31c034bbd6dfdf1a5d8079a62818a4ad12a7a1bde27c006db84e1c7d90065eec` |
| 96 | Precalculus: points between polar and rectangular coordinates (P.3D) | `3d520698bf158ca7cb35c76d336d0798ddd2de9e` | `95dbc149720494f24cbc82403aed65093ffef89d` | `0ded90d20f0814030a1cd92ae2dacc0d485a665babff29f17ecbe359dff417e6` |
| 97 | The switch ledger, counted over the whole set | `d8e45236a31e8c2a2c8a0fae9b8de2199c0855fa` | `e72ed7c90d80917960577ceb878559dc42ff8f7b` | `58d999ef10657e665edd2611f6c24fa3c0851919b14ecdf036c0b61540a247de` |
| 98 | Precalculus: small mends to the arrows, the moving point and the key for polar points | `c4ae24e1cab5d2a5c4bd58e657f445c1cb66f03f` | `1acefddb366dd6dc562852beacd060d2f1da18cb` | `535472bdbcd011367b5330b4c7a491b02cfbc28075207726f0af958aebac1e4d` |
| 99 | Precalculus: conic sections, points from the rule and the foci (P.3G) | `4d945baae1ba80cbe02c0a3989c7cf1b313a46c7` | `beab3126dbb1d05fa84e55bfe0ed05a0a9375108` | `1349c197e18964f3f53428347bd3f7361e2821fdb083a45c2ca33a6b903bd2a8` |
| 100 | The switch ledger, counted over the whole set | `470af87a0582785e00329e916a3706ec682ddc54` | `3a87aed176c3d94c52fd044c6d8b5c3e321b260e` | `ef519b3f905986d3afff045b339804aac161f127153d1566bc85e322768abae2` |
| 101 | Precalculus: a hint by the directrix, an arrow on every path, and a key that always prints | `71cab6278b5d90aa2c7eaa756559f2e599c9b12e` | `ef2e4b1ec125e9ee19e7ce22fe7e9dad3e769d2a` | `b809761fe3c4ef1471ac4ceb49e90013f6160e5682519669c221fa45425fa951` |
| 102 | The switch ledger, counted over the whole set | `1be27faaaac4c5ff484ed922da97f80396e65a10` | `8cfe32337f8dc6a8637de5942b58bb10a40df2c9` | `3b27bc853e18cfd4771f8b0e96d4c243094b0bd46516f6fae61ef8eb3302aed0` |
| 103 | A plane through a double cone: cut a named curve, or name the cut (P.3F) | `e8b03c86aab2e300961d157f87de9189b6cc79ff` | `3401504eb6b90e97f5bc18117fc86f0b64f0e2cf` | `67672344b8669cfc559979ba9393094aeeb1d290e43753ffc6c5c7d01eea6134` |
| 104 | The switch ledger, counted over the whole set | `6ceeb536ae7333f16540399ab1df684cdae36172` | `6d5d1b4764a9ad8ce1e3e0065939819fdb882aca` | `9c4d8239f0442af4d89bd0eb1531aea9b8915c94bf0ffa1da85c62bde1107bfe` |
| 105 | The names of two foci stay apart at the edges of the grid | `41cd26a43d03ed9acc86c77e453be012690aab5e` | `bee7634cf373e067868a2cf46a1bcfa2440226e7` | `077e276d6e69d76543a329bcbcbcb7b36d6293c80a2a8c6fe3f71d569590230b` |
| 106 | A cone question may name the ellipse as the screen does | `2a38c467285cd3042d32d580bf4c623876eee0d9` | `3e9f7e34841f739fb563d3776762c1896383690a` | `401c8c95a688335a37f0c7ff0b748f7d508ff885b0729c056bb88fd86149aac5` |
| 107 | Every cut of the cone is seen once it is right, and a small one is clear | `28ebd3064712b9c95cbd549e5d36bf61d2524c69` | `bf228899ec6b5d5a554847dff6fada7e1e1abc9f` | `736f5131f1ae1566e738e41917a51a3b5cee995a33b41a55a69d848ec360df2b` |
| 108 | The switch ledger, counted over the whole set | `f55be4a3f6ce2d9876be5febe21231cab7a63098` | `cedbeacc0596d8ec21e8bacb0d78f1596d112641` | `2ef89636f6a82238a8ed9d03e7725ab6e7b944a0cd7cf1a6fc9147fa95c6b7d4` |
| 109 | The name of each focus is beside its own | `4087a38b6a04e05d68ed6bb4e7c3cef67696fcf7` | `544f1d3bd2f75c9884ae527e854951fb2bd6c4bf` | `ae75414106d629af9ffcd9c869d48005c971b13a308536939f14312f401b55e5` |
| 110 | The switch ledger, counted over the whole set | `b1f71a547534196664b679a7e82aeabf9d76a3a4` | `9063d0afabcf51e4568c66498058b3a219d70746` | `952c8870dbe1b2bc7019781239243e59bbca01f45d69572cd1f9199b75b43572` |
| 111 | Example questions for inverses and for breaks in a graph (P.2E, P.2L) | `5c1cba55ce8572baf799339a82a51fd256921e34` | `e689862908179644dd85c267fd064723808c68f3` | `fc34f80bd0d24a0c7a50156c7ee17963b9c4098a02dbfa0285ea9767efc3979a` |
| 112 | A truer reason for a hidden hole, and the test reads each function from its question | `abc9f16b2ff042d1c22266bdd0ef161556f5eae8` | `a55ed08ee2b62fa8a7dae63d443371a05cad10c7` | `0ef935c0ed3eae00652c407b57df03b52456c834a66eecff6bb80efdc016751a` |
| 113 | A table row's power prints as one, and every typed key is checked against its question | `c57b68ed9486408711eee94a669cb40dd24d9559` | `9c5263f8654c9d1c22aa7b6fea8f71105db32a85` | `c6580e013f8e703dd0cb0a2f35f19cb0681056555561ae71aa67d8b06c2909bf` |

## What is not as the audits read it

Everything not named here is the audited code, moved.

1. **The standards** follow main's split into facts and sentences: `texasHighSchoolStandards.mjs` has the 106 rows, `texasHighSchoolDescriptions.mjs` their sentences. All 106 were compared with the audited ones and are the same.
2. **NEW-COURSES-LIVE-TITLES is gone, and COURSES-FIRST-LOAD is small.** Main now loads every course's sentences after the first screen, which is what those two did for these. What is left of the second is the 106 student names and the size check in CI.
3. **"Nothing entered" rules** sit in main's own table (`blankRules.mjs`), one line for the five tools.
4. **One general build rule** (`vite.config.js`, `new-courses-left-out`) stands where there were several. It also covers Pre-Flight's worker, which had been carrying 16 KB of these tools while they were off. New test: `newCoursesLeftOut.test.mjs`.
5. **Printing** goes through main's new table code: the proof table's column widths and row height, and the corners' names.
6. **GEOMETRY-A-TESTS** (2) is in the set. The stack it was cut from had left it out.
7. **Two graph questions with thousands on the axis** had no wrong-answer case and were not known to the worksheet check. Both added (25).

8. **The note above each proof** (27) is new to both audits. The owner approved its words (Q714). In Pre-Flight's preview, above each proof: "Check this proof before you assign it. Students get credit only for the steps saved in this question. If a student uses a correct step that is not saved, it does not count." Students never see it.
9. **What the printed worksheet loads** (29): the base lists every file the worksheet loads, and `printLoadsAreListed.test.mjs` was red from patch 9 on. The four files of these tools are on the build's list now.
10. **The diagram check** (30) waits for the printed sheet, which main now builds later. Without it the job of these tools would have been red.

11. **Reading a drawn wave** (31): the wave graph tool's second kind of question, `describeWave`. The student types the maximum, minimum, midline, amplitude and period, and one whole stretch where the wave rises or falls. A teacher's question picks which. The server marks it, and the question it hands a student has the curve to draw but not the equation. The check that a prompt's graph is really there now knows that this question draws its own.
12. **Reading a drawn step or piecewise graph** (35): the piecewise tool's second kind of question, `describePieces`. The student types the domain, the range and where the graph is increasing, decreasing or constant; a teacher's question may also ask for the zeros, the maximum, the minimum and the symmetry. The rules of what is asked follow `graphFeatureFamilies.mjs`: no jump between two rising (or two falling) pieces. A square bracket on a stretch is taken where that end is on the stretch, which that file does not say. The server marks it, and hands a student the drawing and what is asked, not the rule. The grid's drawing moved out of `PieceGraph.jsx` into `PieceLines.jsx`, for both screens. **Its words wait for the owner** (the plan page).
13. **A zero past the edge of the grid is not asked for** (37), audit ten's request.
14. **Arcsine and arccosine graphs** (38): the wave graph tool's third kind of question, `drawInverse`. The student places the middle point and either end. Four parts are marked: the middle, how far across, how far up and down, and which way. The server hands a student the prompt and the grid, never the function. The lengths with π in them moved from `waveMath.mjs` to `waveLengths.mjs`, unchanged. **Its words wait for the owner** (the plan page).
15. **Two points of audit eight's** (39). A square bracket on an increasing, decreasing or constant stretch is right exactly where the graph, with its point at that end, still only rises, falls or stays level, as calculus defines it. Audit ten agreed to the rule before the cut. It takes away no answer 35 accepts. Round brackets, the domain, the range and what is refused are as in 35. And a graph to read prints a table to write the answers in, with "If there is none, write none." where that can be the answer. The table's two headings wait for the owner too.
16. **Relative maximum and relative minimum** (41): two more things to ask of a piecewise graph to read, `relativeMaximum` and `relativeMinimum`. The student types the y-values. Classes differ on whether an end of the graph counts, so the list with every such end and the list with none are both right, and one with some of them is not. Not asked of a graph with a level piece. **Its words wait for the owner** (the plan page).
17. **The zeros of a wave** (41): `zeros` for `describeWave`. The screen names the two edges of the grid, and both count. Asked only when every zero is at a high, low or midline point, and there are six at most. A comma inside a number is read when it can only be that ("2,000"); "2,500" may be two numbers, so it is no answer yet. **Its words wait for the owner.** With it, audit ten's two requests on 37: zeros are not asked when the x-axis is off the grid, and a zero past the right edge has a test.
18. **The printed key** (42), audit eight's idea: "Decreasing: (−5, 0), or [−5, 0]."
19. **Reading an arcsine or arccosine graph** (44): the wave graph tool's fourth kind of question, `describeInverse`. It asks for the domain, range, increasing, decreasing, zeros, maximum, minimum and symmetry. Three things in it reach past the new question:
    - The piecewise graphs' reader and marks are shared, with the number reader handed in, and their panel is `ReadGraph.jsx` (it was `DescribePieces.jsx`, which now holds only its own drawing and words). Two tests that named the old file name the new one.
    - An interval may hold brackets inside its ends: [−(1/2)π, (1/2)π], and [(−12/2), ∞) for a piecewise graph. Before, that was "not readable", never wrong.
    - A repair to 38: My Math Path's quality check said an arcsine question had no answer key, because it looked for a wave's field alone.
20. **The rule beside a box is what a screen reader says for it** (46), audit eight's idea: one line in `waveReading.mjs` and one in `pieceReading.mjs` hold it. Tests only.
21. **"Write π, not a decimal: press the π button or type pi."** (47), audit ten's idea. It was "For π, press the π button or type pi." Marking is not touched. `inverseReading.mjs` passes at every size with the new words; switches off, built, the same as the base; ledger 0 for 47, and over the whole set with 48; lint 0. The full suite was not run again.
22. **Tangent and cotangent graphs** (49): the wave graph tool's fifth kind of question, `drawTangent`. Two points draw it: the middle of a branch, and the point a quarter of a period from it. Two moves of code that waves use too, with no change to them:
    - The grid's reader is in `waveGrid.mjs`, from `waveMath.mjs`.
    - The equation's writer is `curveText` in `waveLengths.mjs`; `equationText` in `waveMath.mjs` calls it.
23. **A piecewise graph's own hints** (50), audit eight's idea: `pieceReading.mjs` opens each of the three and reads it. Tests only.
24. **P.2H named** (52, and 53 its ledger): two example questions, y = arcsin x and y = arccos x, said P.2F and now say P.2H, and the lines a teacher's AI reads name P.2H too. No screen or marking changes.
25. **Reading a tangent or cotangent graph** (54, and 55 its ledger): `describeTangent`. The boxes are the piecewise graphs' (`ReadGraph.jsx`); what is right is in `tangentReading.mjs`. Two changes reach further:
    - A line of paper goes under every asymptote, on the screen and on paper, for graphs to draw (49) as well. One on the y-axis, as cot x has, looked like the axis.
    - My Math Path takes up to 80 characters for asymptotes and zeros, not 60: five of them with "x =" are longer than 60.
26. **Arctangent graphs** (56, and 57 its ledger): `drawInverse` and `describeInverse` with `"fn": "arctan"`. It is marked in `inverseMath.mjs` and `inverseReading.mjs`, beside the arcsine.
    - The copy the server sends of one to draw says `flat: true`, so that the screen asks for a second point and not an end. It never holds the function.
    - Its asymptotes are a new ask, `horizontalAsymptotes`, because a tangent's `asymptotes` are x-values.
    - A printed table with more than 8 rows has lower ones (30, not 34), so that it stays on the page with its graph.
27. **Secant and cosecant graphs** (58, and 59 its ledger): `drawSecant` and `describeSecant`, with `"secant": { "fn": "sec" }` or `"csc"`. What is right is in `secantMath.mjs` and `secantReading.mjs`; the boxes are the piecewise graphs'.
    - Two points draw it: where an asymptote crosses the midline, and the turning point beside it.
    - The relative maximum is the lower turning point and the relative minimum the higher one. At a turning point either bracket is right for increasing and decreasing; in the range it is square.
    - Asymptotes can be asked only when six or fewer are on the grid. The domain is never asked.
    - The tangent and the secant share one drawing of branches and dashed lines, on the screen (`WaveLines.jsx`) and on paper.
    - The browser checks for reading a tangent and an arctangent now hold the hint about round brackets (audit eight's one uncaught fault on 54). It opens after a try, so the test page takes `&tries=1`.
28. **Two ideas of audit eight's on 56** (60). Beside an arctangent's horizontal asymptotes, "Check how you wrote Zeros" no longer suggests π: `written` may name an ask, not only a kind of answer. The printed worksheet's check has a job of its own, `new-courses-print`.
29. **Curved pieces in a piecewise graph** (61): `"square"` beside `slope` and `intercept` makes a piece part of a parabola.
    - The student places a third point, `c`, on the piece. Three points make one parabola, so any point of the rule is right, and the marking is exact. A piece without a `c` is straight, as before.
    - The copy the server sends of one to draw says `curves: true`, so that the screen has Straight and Curve to choose from. A question with no curve is sent and shown as it was.
    - To read one, `oneWay` cuts a curve in two where it turns, and the rules for reading lines then hold. It must turn at a crossing of the grid.
    - A printed table with ten or eleven rows was put on the page after its graph, for straight pieces too. Its rows are now as tall as fits.
30. **Audit eight's two mends on 58** (62; 63 is the whole set's ledger). While a graph was being placed, a branch that turns off the grid was drawn as a line with no numbers in it, and is now left out. A relative maximum or minimum that could not be read is asked for as "numbers such as −3, 1", with no π.
31. **A curve that turns exactly on the top or bottom edge of the grid** (64, and 65 its ledger) could vanish, for some fractions, because of the last decimal. Audit eight found it in 61. It is drawn whole now, on screen and on paper; no mark changes.
32. **One marking repair in 61** (66, and 67 its ledger), asked for by audit ten: where a curve to read turns is worked out exactly.
33. **One function written as two or three** (68, P.2C; 69 is the whole set's ledger), and what the exact-answer checker needed for it.
    - `functions/shared/exactMath/compositeAnswer.mjs`: a new `ask`, `"composite"`. The student types f(x) = √x, g(x) = x² + 1. The key is one right answer. The server puts each list together and compares what they come to, so any that do are right. A function that is x alone is held at the box and uses no try.
    - Two lists can come to the same wherever both have a value and still differ: x⁴ with √(x − 1) has no value below 1, and (x − 1)² has. So where each side has a value is looked at too, at 301 places, never how large it is.
    - The checker now reads the root of a sum, and sin, cos and powers of e or a number with x², πx, √x or 1/x inside. The root of a sum is one new number in the algebra.
    - "Equal" is never said from decimals. A "no" that the algebra cannot prove, for a sum under a root, is now said when the two are far apart at three places or more. When they are close, the answer still goes to the teacher.
    - Still not read: a trig or log expression under a root, (x + 1)² inside a sine, | | around a sum, inverse trig.
34. **Two repairs to 68** (70, and 71 its ledger), asked for by audit ten.
    - One verdict takes only so many steps in all, and then says "is too long".
    - Where a question says its letters are positive, only x above zero is looked at. Thirds, fifths, sixths and sevenths are looked at too, so a hole there is seen.
35. **The browser check of 68** (72) takes its pictures with the helper that keeps a phone's touch, as `touchSurvivesScreenshots.test.mjs` asks.
36. **Parametric equations for a line, parabola, circle or ellipse** (73, P.3B; 74 is the ledger).
    - `functions/shared/exactMath/parametricAnswer.mjs`: a new `ask`, `"parametric"`, with `"relation": "y = 2x + 1"`, the equation the prompt gives. The student types x = t, y = 2t + 1. The key is one right answer.
    - Two things are asked. Put into the relation, x and y make it true for every t: the exact algebra settles that. And they reach what the key reaches: x = t², y = 2t² + 1 is only half of the line, and wrong.
    - Reaching is looked for in decimals, near zero and far out (item 37). One or two places missing, as x = 1/t leaves out one point of a line, goes to the teacher.
    - Not caught: a curve that leaves out one point and comes so near it that a decimal can't tell, as (eᵗ − 1)/(eᵗ + 1) with 1.
    - `ln(−x)` is still not read, and no longer says that it takes the log of a negative number.
37. **How much of the graph is reached, done another way** (75; 76 is the ledger). 73 marked some whole graphs wrong (x = ln(t) on a line; a parabola with t moved by more than 20) and some halves of a steep or high line right.
    - Where the graph has one point for each x, or one for each y, only that letter is looked at, and it must reach every value the graph has. The relation shows it (y = …), or the key does (x = t).
    - Places are looked at out to 210,000. A curve that still takes steps as long as before when t is ten times larger, as ln(t) does, goes on for ever.
    - A very long formula, or a wave too quick to follow, goes to the teacher.
    - A key that gives only a part of its relation is refused when the question is imported.
    - θ pasted as the character is read.
    - Not seen: one point left out at a place that is not looked at, as x = 1/t + 0.7 leaves out 0.7.
38. **Graphs that begin or end, as y = √(x − 20) or a half circle** (77; 78 is the ledger).
    - Where a curve begins or ends between two places looked at, that place is now found. Without it, x = 3t was marked wrong on the half circle y = √(1 − x²), and some good keys were refused at import.
    - The graph's own beginning and end are looked at closely. A piece missing there was marked right.
    - e^t far to the left is as good as 0, not unknown: x = e^t + t is right on a line. Nor is e^t + 19 − 19 ever taken for 0: x = e^t + 19, y = t is right for y = ln(x − 19).
    - 1/t⁵ is soon as good as 0 and never 0, so that goes to the teacher.
    - √(−5 − x) is still not read, and now says "has a root this box does not read".
39. **`tests/browser/exactAnswers.mjs` failed now and then** (79) at its tap on an empty place, with "Element is not visible". MathLive draws the line again a moment after each key, and the tap could be on the line before. It now waits for an empty place that has stayed for 150 ms, then taps once. It is not tried again, so a real fault still fails.
40. **The same check, and `compositeAnswer.mjs`, asked once whether Submit was off** (80), as soon as the sentence showed. Submit goes off a few milliseconds later. They now wait for it, up to five seconds, and still fail by name. It was only the check's fault: audit ten pressed 58 times in that moment, and nothing was sent and no try was used.
41. **Polar points and graphs** (81; the ledger over the whole set is 82). A new tool, `polarGrid`, on a round grid of 24 directions, 15° apart, and 2 to 8 rings.
    - *Plot the points the prompt names.* (2, π/3), (−2, 4π/3) and (2, −5π/3) are one place, so any name of it is right. Up to six points, with negative r, and angles past one turn, in degrees or radians.
    - *Graph an equation:* r = a, a cos(nθ), a sin(nθ), a + b cos(nθ), a + b sin(nθ). The student works out r for each θ, plots it, and the points are joined in order. When all are right, the smooth graph is drawn.
    - Press the grid, or use the arrow keys, or the buttons. The screen says "ring 3, 4 marks counterclockwise", never (r, θ), so it does not give the answer away.
    - The server sends the names or the θ's, never a place or the equation apart from the prompt.
    - On paper: the grid, and for an equation a table of θ and r to fill in. The key has every r, the points and the graph.
    - For the teacher's AI: two new actions, `plotPolarPoints` and `graphPolarEquation`. Ten example questions in `docs/plans/new-courses/teacher-import/Polar_Points_and_Graphs.json`.
    - The build's leave-out rule names each tool, and the first build with the switch off had five bytes more in one file because the new name was not there. It is now, and a test reads the files of every tool on the list, so the next one cannot be forgotten.
    - Not in it yet: arrows (P.4I, P.4J), a moving point (P.3A), and questions made from a seed.
42. **The round grid is a little larger** (83; the ledger is 84). On a phone 320 wide its numbers were 11.2 px. They are 12 px or more now, there and on paper the grid fills more of its square, and there is more room to press. Dark mode and high contrast were looked at: every line, number and point shows.
43. **Polar graphs, mended** (85; the ledger is 86). Both audits found the first two.
    - The finished graph could run off its grid, on the screen and on the answer key. A graph now has room for all of it, and one that needs more than 8 rings, or more than the author asked for, is refused.
    - Space plotted a point at the pole when the point had no place yet, though the steps say it only goes to the next one. Now it only goes on. Down, or a press in the middle, puts a point at the pole.
    - An equation with every point at the pole, and angles written out of order in `at`, are refused, each with its reason.
    - A point's name covers no other point, name or number. Points at one place share one name, "A, B".
    - A screen reader now hears "plotted" on a point's button, and the printed sheet's own copy of the drawing is marked as such in the build. Two tests said so, and the full run on 84 showed them: I had not run them before sending 81.
44. **Two small polar points** (87), from audit eight. A check now fails if a screen reader would not hear that a point is plotted. A question about one petal says the other petals are drawn once it is right, because the finished graph is the whole rose.
45. **Vectors as arrows** (88; the ledger is 89). A new tool, `vectorGrid`, on a square grid.
    - *Draw one arrow:* a sum, a difference or a multiple (u + v, −2u, 1/2w), or a trip the prompt tells. Right anywhere on the grid, unless the question names a place to start, which then has a mark of its own.
    - *Show a sum tip to tail:* an arrow for each of 2 to 4 terms, in any order, and then the sum. Tip to tail has a mark of its own.
    - An arrow is placed by its tail and then its tip: a press, or the marker moved by arrow keys or buttons and placed with Space. Moving the marker changes no answer.
    - The names of the arrows keep off each other, every arrow and the numbers on the axes, on the screen and on paper.
    - The server sends the arrows the question gives, and never how far an answer goes.
    - On paper: the grid and the given arrows. The key has one right answer, drawn and written.
    - For the teacher's AI: `drawVector` and `addVectorsTipToTail`. Ten example questions in `docs/plans/new-courses/teacher-import/Vectors_as_Arrows.json`.
    - It was first named `arrowGrid`. The build takes screens in the order of their names, so a new one early in the alphabet moved two import lines in two files of the build with the switch off. Under this name that build is the same, file by file.
    - Not in it: vectors given by size and angle, and parts that are not whole numbers. A moving point (P.3A) is next.
46. **Vector mends** (90; the ledger is 91), from audit ten.
    - The terms of a sum may be drawn in any order, but the room was measured only for the order as written. With a named place to start, another right order could run off the grid. Every order now has room, or the question is refused and says how far the grid would have to reach.
    - When one arrow must start at a named place, the start now counts only for the right arrow. Before, a wrong arrow from that place got half the credit.
    - Two tests: the sum has to end at the last tip, and a sum with no named start still has to fit its grid.
    - A name no longer sits by the tip of another arrow, where it read as that arrow's.
47. **A point that moves** (92; the ledger is 93): parametric graphs, P.3A.
    - It is a third kind of question on the `vectorGrid` square grid, mode `movingPoint`, not one more tool. The student works out x and y for each t and plots that point. A point put where another t's belongs is wrong.
    - Points beside each other in t are joined, with a small arrow that shows which way the point moves. Once every point is right, the whole path is drawn.
    - The teacher gives two equations and 3 to 9 values of t, such as -1, 1/2 or 3π/2. Each has to give whole numbers for x and y, and the whole path has to stay on the grid, or the question is refused and says why.
    - The server sends the prompt and the values of t, never a point or the equations.
    - On paper: a table of t, x and y and the grid. The key has the numbers, the points and the path.
    - For the teacher's AI: `plotParametric`. Ten example questions in `docs/plans/new-courses/teacher-import/A_Point_That_Moves.json`.
    - The direction is shown to the student, not asked for. Nothing marks it.
    - From audit eight's list on vectors: a key's arrow no longer lies on a given one when there is room; the numbers on a grid of 11 or 12 stay apart (every fourth is written); a name is nearer to its own arrow (in 616 names over many sets of arrows, 142 were nearer to another before, and 50 now); and two checks it found missing.
    - Still on that list: when vectors lie on one line, their sum covers its terms.
48. **What audit ten asked for on 92** (94; the ledger is 95):
    - A question written in θ, such as x = 4cos(θ), y = 3sin(θ), was taken, and the screen still said t. Now the buttons, steps, hints, part names and the printed table use the letter the question uses. The server sends it with the values.
    - Between two points the path is drawn in short straight pieces. One that turns too quickly for that, such as y = 4sin(40πt), would have been drawn as a straight line once right. It is refused now, and says why.
    - Left as it is: x = 3sqrt(sin(t)) is refused at t = π, because the sine comes out a hair below 0 there.
    - From audit eight, small and still to do: a key's arrow over part of a given one; way marks that touch the dots, or cross, where there is little room; a refusal that names the turns when the path leaves the grid; one line of the names' placing that no test holds.
49. **Points between polar and rectangular coordinates** (96; the ledger is 97): the rest of P.3D.
    - Two more kinds of exact answer in the ordinary typed box, not a new tool: `point`, such as (1, √3), and `polar`, such as (2, π/3).
    - Every name of a polar point is right: (2, π/3), (-2, 4π/3) and (2, -5π/3) are one point. At the pole every angle is right.
    - A question may ask for one name, with `"r": "positive"` or `"negative"`, and `"oneTurn": true` for an angle from 0 up to one whole turn. Another name of the right point is then held at the box, which says what to use. No try is spent.
    - The angle has to be an exact number of degrees, or of π. The angle of (3, 4) is not one, so such a question is refused.
    - Ten example questions in `docs/plans/new-courses/teacher-import/Polar_and_Rectangular_Points.json`.
    - In parametric equations the word theta is now read as θ. Audit ten found that it was not.
50. **Small mends** (98), from audit eight's lists on 90, 92 and 96:
    - A key's arrow no longer lies along any part of one the question gives, as 1/2u or 2u did over u.
    - The small arrows that show the way on a path sit a little past halfway, get smaller where two points are close, and are left out where there is no room. They no longer touch the dots.
    - A path that leaves the grid is now refused for that, before it is refused for turning too quickly.
    - The printed key for a polar or a rectangular point says "Another name of this point is right too, such as (−√2, 5π/4)." It does so only for a polar answer, and only where the question does not ask for one name.
    - Two checks it found missing: how a name's distance from its arrow counts, and π²/3 and √π/3, which are not angles.
    - Still on the list: when vectors lie on one line, their sum covers its terms.
51. **Conic sections** (99; the ledger is 100): P.3G, a fourth mode of the arrows' tool.
    - From the rule: the foci are drawn, or a focus and its directrix, and the student plots 2 to 6 points that fit. An ellipse, a hyperbola or a parabola. Any points of the curve are right, in any order, each place once.
    - From the equation: the student plots the foci, or a parabola's one focus. Any equal form of the equation is read.
    - The curve is drawn once every point is right.
    - Refused, with the reason: a circle, a tilted curve, a focus off the crossings, distances no point has, and a curve that meets too few crossings of the grid for the points asked.
    - The server sends the prompt, the kind of rule and what is drawn. It never sends the curve, a right place, or the foci when those are the answer.
    - On paper: the grid with what the question gives. The key has the curve and every right point.
    - For the teacher's AI: `plotConic`. Ten example questions in `docs/plans/new-courses/teacher-import/Conic_Sections_and_Foci.json`.
    - The tool's name in the lists is now "Vectors, Parametric Graphs and Conics".
    - Its words for students are on the plan page, piece H. They wait for the owner.
52. **What the audits asked for on 98 and 99** (101; the ledger is 102):
    - The hint "Then look at the points level with F" was wrong where the directrix goes up and down. There it now says "straight above and below F".
    - On a grid of 9 or more, a path whose points are all one square apart had no arrow at all. One small arrow now goes beside it.
    - The printed answer key with a polar key that cannot be read stopped the whole sheet. Now it prints, without the line about another name. The key checks refuse such a key, so none was found in a lesson.
    - The names of two foci one or two squares apart no longer run together.
    - Left as it is: a curve, a dashed line or a dot can cover an axis number.
53. **A plane through a double cone** (103; the ledger is 104): P.3F, a new tool, `coneSlice`.
    - To cut: the student tilts a plane and moves it away from the tip until it cuts the curve asked: a circle, an ellipse, a parabola, a hyperbola, or, through the tip, a point, a line or two lines. One to four curves in a question. Any plane that cuts the curve is right.
    - To name: one to four planes are drawn, and the student names each cut from the seven names.
    - The cone's side is at 60°, and the plane tilts in steps of 15°, so each cut is exact. A level plane is a circle and is not taken for the ellipse: the button says "Ellipse (not a circle)".
    - The cut is drawn on the cone once every answer is right. By the buttons under the cone, or by the arrow keys.
    - The server sends the prompt and the curves to cut, or the planes that are drawn. It never sends the name of a cut that is asked for.
    - On paper: an empty cone for each curve, to sketch a plane on, or the planes with a line under each for its name. The key has both.
    - For the teacher's AI: `sliceCone` and `nameConeSlice`. Ten example questions in `docs/plans/new-courses/teacher-import/Slicing_a_Cone.json`.
    - Its words for students are on the plan page, piece H. They wait for the owner.
54. **One small thing audit eight found in 101** (105): with one focus on the right or top edge of a fine grid and the other three squares in, their names could touch. Now the first pair of places is taken where neither name covers the other, or the other's focus. Most names stay where they were.
55. **One idea from audit ten on 103** (106): a teacher, or the teacher's AI, may write "Ellipse (not a circle)", the name on the button, and it is read.
56. **What audit eight asked for on 103** (107; the ledger, with 105 and 106, is 108):
    - After a right answer only the last cut worked on could be seen, and the question was closed. Now every cut asked for is drawn, side by side, each with its name.
    - On a small phone the smallest circle was a blob. The plane now stops at 2 from the tip, not 3, each step is drawn larger, and the view is from a little higher.
    - On paper three cones stand in one row, and four are smaller, so the words and the drawings have room on one page.
57. **What audit ten asked for on 105** (109; the ledger is 110): 105 kept the names of two close foci apart, but some stood nearer the other focus, so F₁ and F₂ could be read the wrong way round. Now each name is always nearer its own. **105 goes only with 109.** No mark changes.
58. **The last two Precalculus standards, which need only questions** (111): two example sets of six, for P.2E (an inverse as values, as a graph and as a rule) and P.2L (holes, jumps, vertical asymptotes, and what a graphing calculator does not show). No program file changes: two question files, their lines in the list, and a test. They need a teacher's review.
59. **Two ideas from audit ten on 111** (112): one right choice now says that the calculator joined the points on each side of the hole, and the test reads each function out of the question's own words.
60. **What audit eight asked for on 111 and 112** (113): on paper, a row of the table printed x^2 with its caret, so the file now writes the power in braces. The test checks every typed key against its question's words, and the two labels of br-02 read well on the key.

## Checks

| Check | Result |
|---|---|
| Patch 40: switches off, built | the same as the base, file by file |
| Patch 38, before one import moved: switches on, built | student Home 651.3 KB, teacher Home 774.7 KB: as with 36 |
| Patches 37 to 40: switch ledger | exit 0 for 38 against 37 and 39 against 38, and over the whole set with 40 |
| Patches 37 to 40: planted faults | 38: 29 of 29 red. 39: 4 of 4 red, and a generated test compares the bracket rule with the definition on 600 graphs |
| Patches 37 to 40: browser | `inverseGraph.mjs` and `pieceReading.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server; `waveGraph.mjs` and `waveReading.mjs` on 38. Printed worksheet: 51 questions, student 49 pages, answer key 48, teacher copy 48, nothing cut off (before the symmetry choices were set apart with a stroke) |
| Patches 37 to 40: full platform suite, tool tests, `polish-screens` | run on the tree joined with the unfinished-answer set: [the joining folder](../new-courses-and-unfinished-answer/README.md) |
| Patches 41 to 43: switch ledger, lint | exit 0 for each patch from the tree under it, and over the whole set with 43; lint 0 |
| Patches 41 to 43: planted faults | 41: 37 of 37 red. 42: 3 of 3 red |
| Patches 41 to 43: generated tests | relative maximums and minimums on up to 800 made graphs, with jumps, gaps and open ends, against the graph's own values close by; zeros on 756 waves against `Math.sin` and `Math.cos` |
| Patches 41 to 43: browser | on 41, `pieceReading.mjs` and `waveReading.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet, run again with 42 in: 53 questions, student 51 pages, answer key 50, teacher copy 50, nothing cut off |
| Patch 41: switches on, built | student Home 651.3 KB, teacher Home 774.6 KB |
| Patches 41 to 43: switches off, built | the same as the base, file by file |
| Patches 41 to 43: full platform suite, tool tests, `polish-screens` | run on the tree joined with the unfinished-answer set: [the joining folder](../new-courses-and-unfinished-answer/README.md) |
| Patch 44: planted faults | 39 of 41 red. The other two changed no answer: a value multiplied by zero, and a limit in the bracket pattern that was not needed, now gone |
| Patch 44: generated test | 660 arcsine and arccosine graphs against `Math.asin` and `Math.acos`: domain, range, which way, greatest, least, symmetry, and the zero found by halving |
| Patch 44: browser | `inverseReading.mjs` (new), `pieceReading.mjs`, `waveReading.mjs` and `inverseGraph.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 57 questions, student 55 pages, answer key 54, teacher copy 54, nothing cut off |
| Patches 44 and 45: switch ledger, lint, builds | ledger exit 0 for 44 from the tree under it and over the whole set with 45; lint 0; switches off, built, the same as the base, file by file; switches on, student Home 651.3 KB, teacher Home 774.7 KB |
| Patches 41 to 45: full platform suite, tool tests, `polish-screens` | run on the tree joined with the unfinished-answer set: [the joining folder](../new-courses-and-unfinished-answer/README.md) |
| Patch 60: browser | `arctanGraph`, `inverseReading`, `pieceReading` and `tangentReading` pass at every size, and with the question issued by the server |
| Patch 61: planted faults | 44 planted: 32 red at once, 11 more after checks were added. The last changes nothing: a curve that turns exactly at its end turns at a crossing already |
| Patch 61: tests | thousands of curves drawn at random and judged by their heights at 245 places; more than 700 made graphs read, against their rules close by; six imported questions worked by hand |
| Patch 61: browser | `pieceGraph.mjs` and `pieceReading.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 83 questions, student 81 pages, answer key 80, teacher 80, nothing cut off |
| Patch 62 | its test goes red with the mend taken out; `secantGraph.mjs` passes at every size, and with the question issued by the server |
| Patches 60 to 63: switch ledger, lint | ledger exit 0 for each from the tree under it, and over the whole set with 63; lint 0 |
| Patches 66 and 67 | the exact turn: 990 curves with thirds, fifths and ninths, each answered right in seven boxes and marked right; red without the repair. The refusal of a turn between two lines of the grid, across and up: red with either half taken out. Ledger 0, lint 0. The full suite again on the joined tree 1a1301254fb9: 25,949 tests, 25,946 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; the unfinished-answer browser check, 645 of 645 |
| Patch 68: planted faults | 47 planted: 45 red at once, one more after a check was added. The last takes out a guard on very high powers, and changes no answer |
| Patch 68: tests | 3,000 random pairs with roots of sums, sin and cos of x² and πx, and e^(x²), against decimals worked out by separate code: every "equal" is equal, every "not equal" different; 27 pairs of functions worked by hand; six imported questions marked alike by the lesson, its screen and My Math Path |
| Patch 68: browser | `compositeAnswer.mjs` (new: typed on a laptop, tapped on a phone's pad, held at the box) and `exactAnswers.mjs` pass |
| Patches 68 and 69: switch ledger, lint, build | ledger exit 0 for 68 from the tree under it, and over the whole set with 69; lint 0; switches off, built, the same as the base, file by file |
| Patches 70 and 71 | each repair's test goes red with the repair taken out, 4 of 4; the most any answer in the tests uses is a quarter of the steps allowed; ledger 0, lint 0; switches off, built, the same as the base, file by file |
| Patch 73: planted faults | 32 planted, 30 red. The other two change no mark: a limit on how many far-out points of a wave are looked at closely, and the wider steps for degrees |
| Patch 73: tests | 90 made lines, parabolas and ellipses, each at another speed or start (right) and as a part or another curve (wrong); 45 worked by hand on eight relations; six imported questions marked alike by the lesson, its screen and My Math Path |
| Patch 73: browser | `compositeAnswer.mjs` has parametric equations too, typed, tapped on a phone's pad and held: passes |
| Patches 72 to 74: switch ledger, lint, build | ledger exit 0 for each, and over the whole set with 74; lint 0; switches off, built, the same as the base, file by file |
| Patch 75: planted faults | 27 of 27 red |
| Patch 75: made answers | 2,057 random lines, parabolas, cubics and ellipses, moved by up to 999, in radians and degrees: all 1,560 whole graphs right, all 497 parts wrong. 1,694 chosen answers, nearly all on lines: all 726 whole graphs right, no part right, and a line with one point left out goes to the teacher |
| Patches 68 to 74: full platform suite, tool tests | on the joined tree 6727c6cbac8a: 25,962 tests, 25,959 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165 |
| Patch 77: planted faults | 17 of 17 red |
| Patch 77: made answers | graphs beginning or ending at every whole number from −60 to 60 (√, ln, 1/√), both angle settings: every key accepted but √(h − x) for h of 0 and less, which is not read; 3,872 later-starting parts, none right. 941 random whole graphs and parts: all as they should be |
| Patches 68 to 76: full platform suite, tool tests, `polish-screens`, `unfinishedAnswer.mjs` | on the joined tree 3326db344fbe: 25,964 tests, 25,961 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 645 checks |
| Patch 79 | before it, 1 of 6 runs failed here; with it, 12 of 12 passed. Ledger exit 0, lint 0, 322 tests about the browser checks pass |
| Patches 68 to 78: full platform suite | on the joined tree 51935068dd5a: 25,965 tests, 25,962 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own) |
| Patches 68 to 78: tool tests, `polish-screens`, `unfinishedAnswer.mjs` | on the same tree: tool tests 2,165 of 2,165; 59 of 59 screens; 645 checks |
| Patch 80 | `exactAnswers.mjs` passed 11 of 12 on the joined tree, then 13 of 13, twelve of those with the computer kept busy. The one that failed was the first, and its words were not kept, so its cause is not known. `compositeAnswer.mjs` passed 2 of 2. A planted fault is still caught by name. Ledger exit 0, lint 0 |
| Patch 81: planted faults | 34 planted: 32 red at once, and the other 2 after a check was added for each |
| Patch 81: tests | seven points, each tried at every place on the grid, against `Math.sin` and `Math.cos`; ten imported questions worked by hand, marked alike by the lesson, the server and My Math Path; 1,356 tests of the tool lists, all but two passing at first, and those two are lists where a new drawing says why it is there |
| Patch 81: browser | `polarGrid.mjs` (new) passes at 1366, 390 and 320 wide, by press, by keyboard and by button, and with the question issued by the server. Printed worksheet: 89 questions, student 87 pages, answer key 86, teacher 86, nothing cut off |
| Patches 81 to 84: switch ledger, lint, build | ledger exit 0 over the whole set with 84, and for 83 from the tree under it. 81 from the tree under it exits 1, with 48 changes that have no row yet: 82 brings their rows, so take the two together (this line said 0 before, which was wrong; audit eight found it); lint 0; switches off, built, the same as the base, file by file |
| Patches 79 to 84: full platform suite, tool tests, `polish-screens`, `unfinishedAnswer.mjs` | on the joined tree 22e689344f04: 25,982 tests, 25,977 pass, 2 skipped, 3 fail: `recordsWithoutDistrict`, which the base fails too, and the two that 85 mends. Tool tests 2,165 of 2,165; 59 of 59 screens; 731 checks; switches off, built, the same as the base |
| Patch 85 | nine faults planted, eight red at once, and the ninth after a case was added; ledger exit 0 from 84 and, with 86, over the whole set; lint 0; `polarGrid.mjs` passes at 1366, 390 and 320 wide; the worksheet has nothing cut off |
| Patches 85 and 86: full run | on the joined tree 30c4af8acf29: 25,985 tests, 25,982 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 731 checks; switches off, built, the same as the base |
| Patch 88: tests | every arrow on a grid of 13 by 13 for one sum; the key's own answer marked right for more than 150 questions; ten imported questions worked by hand, marked alike by the lesson, the server and My Math Path; 32 faults planted, 31 red at once, and the last after a case was added |
| Patch 88: browser | `vectorGrid.mjs` (new) passes at 1366, 390 and 320 wide, by press, by keyboard and by button, and with the question issued by the server; dark mode and high contrast looked at. Printed worksheet: 95 questions, student 94 pages, answer key 92, teacher 92, nothing cut off |
| Patches 87 to 89: switch ledger, lint, build | ledger exit 0 for 87 and 88 from the tree under each and over the whole set with 89; lint 0; switches off, built, the same as the base, file by file; with the courses on it builds |
| Patches 87 to 89: full run | on the joined tree e2436e6abcf3: 26,005 tests, 26,002 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; 59 of 59 screens |
| Patch 90 | 5 of 5 planted faults red; `vectorGrid.mjs` and the printed worksheet pass again; ledger exit 0 for 90 and, with 91, for the whole set; lint 0 |
| Patches 90 and 91: full run, and the build with the switches off | on the joined tree d39c09dea3a7: 26,007 tests, 26,004 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 774 checks; switches off, built, the same as the base |
| Patch 92: tests and browser | ten imported questions worked by hand, marked alike by the lesson, the server and My Math Path; 29 faults planted, 23 red at once, and the other 6 after cases were added. `movingPoint.mjs` (new) and `vectorGrid.mjs` pass at 1366, 390 and 320 wide, by press, by keyboard and by button, and with the question issued by the server. Printed worksheet: 99 questions, student 98 pages, answer key 96, teacher 96, nothing cut off |
| Patches 92 and 93: switch ledger, lint, build | ledger exit 0 for 92 from the tree under it and over the whole set with 93; lint 0; switches off, built, the same as the base, file by file |
| Patches 92 and 93: full run | on the joined tree 075dd35a5158: 26,021 tests, 26,018 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165. Stopped there, before the screens, for 94 |
| Patch 94: tests and browser | 7 faults planted, 7 red. `movingPoint.mjs` now has a question in θ and looks for a stray t; it and `vectorGrid.mjs` pass. Printed worksheet: 99 questions, nothing cut off. Dark mode and high contrast looked at by eye, good |
| Patches 94 and 95: switch ledger, lint | ledger exit 0 for 94 from the tree under it and over the whole set with 95; lint 0 |
| Patches 94 and 95: full run, and the build with the switches off | on the joined tree ee93183b8689: 26,022 tests, 26,019 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 817 checks; switches off, built, the same as the base |
| Patch 96: tests and browser | over 4,000 pairs of polar points compared with their x and y worked out apart: no two disagree. Ten imported questions worked by hand, marked alike by the lesson, its screen, the server and My Math Path. 18 faults planted, 17 red at once, the other after a case was added. `compositeAnswer.mjs` passes: 23 typed on a laptop, 7 tapped on a phone's pad, 8 held |
| Patches 96 and 97: switch ledger, lint | ledger exit 0 for 96 from the tree under it and over the whole set with 97; lint 0 |
| Patches 96 and 97: full run, and the build with the switches off | on the joined tree c0043c6fa7c7: 26,028 tests, 26,025 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 817 checks; switches off, built, the same as the base |
| Patch 98: tests and browser | 8 faults planted, all red after cases were added for some; `movingPoint.mjs` and `vectorGrid.mjs` pass; printed worksheet: 99 questions, nothing cut off |
| Patch 99: tests | over 500 rules of distances, each compared with every crossing of the grid, worked out apart; twelve equations; ten imported questions worked by hand, marked alike by the lesson, the server and My Math Path. 38 faults planted, 34 red at once, the other 4 after cases were added |
| Patch 99: browser | `conicPoints.mjs` (new) passes at 1366, 390 and 320 wide, by press, by keyboard and by button, and with the question issued by the server. Printed worksheet: 104 questions, student 102 pages, answer key 101, teacher 101, nothing cut off. That driver now also stops when a drawing cannot be read |
| Patches 98 to 100: switch ledger, lint, build | ledger exit 0 for 99 from the tree under it and over the whole set with 100; **1 for 98 from 97**, seven lines without a box, which 100 fills (audit eight found this; this page said 0); lint 0; switches off, built, the same as the base, file by file |
| Patches 98 to 100: full run | on the joined tree c2b13fe780ad: 26,040 tests, 26,037 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 860 checks; switches off, built, the same as the base |
| Patch 101: tests and browser | 10 faults planted, 10 red. `conicPoints.mjs` passes; `movingPoint.mjs` and `vectorGrid.mjs` passed before the last small change to which gap the arrow goes beside. Dark mode, high contrast and the new arrow looked at by eye, good. The printed worksheet was not run again |
| Patches 101 and 102: switch ledger, lint, build | ledger exit 0 for 101 from 100 and over the whole set with 102; lint 0; switches off, built, the same as the base, file by file |
| Patches 101 and 102: full run | on the joined tree 987385598d18: 26,043 tests, 26,040 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 860 checks; switches off, built, the same as the base |
| Patch 103: tests | all 28 planes: each cut's name compared with the one its equation gives, worked out apart; every cut is drawn on its plane and inside the drawing, in as many pieces as its name says; ten imported questions worked by hand, marked alike by the lesson, the server and My Math Path. 37 faults planted, 36 red at once, the other after a case was added |
| Patch 103: browser | `coneSlice.mjs` (new) passes at 1366, 390 and 320 wide, by button and by keyboard, and with the question issued by the server; dark mode and high contrast looked at by eye, good. Printed worksheet: 109 questions, 107 pages each for the student, the answer key and the teacher, nothing cut off |
| Patches 103 and 104: switch ledger, lint, build | ledger exit 0 for 103 from 102 and over the whole set with 104; lint 0; switches off, built, the same as the base, file by file; switches on, built: student Home 652.2 KB (limit 693.0), teacher Home 775.6 KB (limit 809.3) |
| Patches 103 and 104: full run | on the joined tree 305e91328b56: 26,052 tests, 26,049 pass, 2 skipped, 1 fails (the base's own); tool tests 2,165 of 2,165; 59 of 59 screens; 946 checks; switches off, built, the same as the base |
| Patch 105 | every pair of foci one to six squares apart, across and up, on every grid from 4 to 12: 55,332, edges and corners too: no name touches the other name or a focus. 11 faults planted, 11 red after a case was added. Ledger exit 0 from 104; 0 over the whole set with 108. Lint 0. `conicPoints.mjs` passes; printed worksheet: nothing cut off |
| Patches 106 and 107 | the name on every button is read. `coneSlice.mjs` passes at 1366, 390 and 320 wide; it now counts every cut after a right answer, and that the smallest circle has room inside its line. 7 faults planted, 7 red. Ledger exit 0 for each from the one under it and over the whole set with 108; lint 0; switches off, built, the same as the base, file by file |
| Patches 105 to 108: printed worksheet | 109 questions: student 107 pages, answer key 106, teacher 106, nothing cut off |
| Patch 109 | the same 55,332 pairs of foci, each name nearer its own focus too; 12 faults planted, 12 red; `conicPoints.mjs` passes; ledger exit 0 from 108 and over the whole set with 110; lint 0; 649 tests near it pass; switches off, built, the same as the base, file by file |
| Patches 105 to 110: full run | on the joined tree ff6701120e2c: 26,052 tests, 26,049 pass, 2 skipped, 1 fail (`recordsWithoutDistrict`, red on the base too); tools 2,165 of 2,165; polish-screens 59 ok, 0 red; `unfinishedAnswer.mjs` 946 ok; switches off, built, the same as the base |
| Patch 111 | both files import with no error and no warning; right and wrong answers to all 12 are marked as they should be; each inverse key is checked against its function; 7 faults planted in the keys, 7 red; 649 tests near it pass; all 12 questions show with no finding on a laptop and a phone (`everyQuestionRenders.mjs`, pointed at the two files); ledger exit 0, alone and over the whole set. The full suite was not run again, and they were not printed |
| Patch 112 | the set's own tests pass; 6 faults planted in the questions' words, 6 red; ledger exit 0, alone and over the whole set; lint 0 |
| Patch 113 | 7 faults planted in the words, the keys and the power, 7 red; all 12 questions printed for a student and looked at: whole, and the power is right; every question has its answer on the teacher's key; ledger exit 0, alone and over the whole set; lint 0 |
| Patches 64 and 65 | made after the full run on 63, with the checks near them: a test of more than 400 curves that turn on an edge, red with either half of the mend taken out; `pieceGraph.mjs` and `pieceReading.mjs` pass at every size; the tests near it 116 of 116 on the joined tree; ledger 0, lint 0; switches off, built, alone and joined: the same as the base, file by file |
| Patches 60 to 63: switches on, built | student Home 651.3 KB, teacher Home 774.7 KB: as before |
| Patches 60 to 63: full platform suite, tool tests, `polish-screens`, switches-off build | on the joined tree 09af78c7305b: 25,946 tests, 25,943 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; the unfinished-answer browser check, 645 of 645. Switches off, built, 60 to 63 alone and joined: the same as the base, file by file |
| Patch 58: planted faults | 59 planted: 58 red at once, and the last after a check was added |
| Patch 58: tests | every pair of points on the grid for eight graphs, 312 functions made and compared with `Math.sin` and `Math.cos`, and six imported questions worked by hand |
| Patch 58: browser | `secantGraph.mjs` (new), `tangentReading.mjs` and `arctanGraph.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 78 questions, student 76 pages, answer key 75, teacher 75, nothing cut off |
| Patches 58 and 59: switch ledger, lint | ledger exit 0 for 58 from the tree under it and over the whole set with 59; lint 0 |
| Patches 58 and 59: full platform suite, tool tests, `polish-screens`, switches-off build | on the joined tree 8dd5fb3b9bc4: 25,940 tests, 25,937 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59; the unfinished-answer browser check, 602 of 602. Switches off, built, 58 and 59 alone and joined: the same as the base, file by file |
| Patches 58 and 59: switches on, built | student Home 651.3 KB, teacher Home 774.7 KB: as before |
| Patch 56: planted faults | 33 planted: 31 red at once, and the other 2 after a check was added for each |
| Patch 56: tests | every pair of points on the grid, and 480 functions against `Math.atan`; six imported questions worked by hand |
| Patch 56: browser | `arctanGraph.mjs` (new) passes at 1366, 390 and 320 wide, and with the question issued by the server; `inverseGraph`, `inverseReading` and `tangentReading` pass. Printed worksheet: 70 questions, student 68 pages, answer key 67, teacher copy 67, nothing cut off. It is printed as two papers now: one of them all took longer than the check waits |
| Patches 56 and 57: switch ledger, lint | ledger exit 0 for 56 from the tree under it and over the whole set with 57; lint 0 |
| Patches 56 and 57: full platform suite, tool tests, `polish-screens`, switches-off build | on the joined tree cebe95e1c6de: 25,927 tests, 25,924 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59. Switches-off builds of the set and of the join: the base's, file by file |
| Patch 54: planted faults | 47 planted: 45 red; one showed a branch of code with no effect, taken out; one changes only the list of a tool's files, nothing a student meets |
| Patch 54: tests | every reading of every graph on 4 kinds of grid against `Math.tan`; six imported questions read by hand; 1,909 tests nearby pass |
| Patch 54: browser | `tangentReading.mjs` (new) passes at 1366, 390 and 320 wide, and with the question issued by the server; the five other files that draw or read these graphs pass. Printed worksheet: 65 questions, student 63 pages, answer key 62, teacher copy 62, nothing cut off |
| Patches 54 and 55: switch ledger, lint, first load | ledger exit 0 for 54 from the tree under it and over the whole set with 55; lint 0; switches on, student Home 651.3 KB, teacher Home 774.6 KB, as before |
| Patches 54 and 55: full platform suite, tool tests, `polish-screens`, switches-off build | on the joined tree 5ff63dfe7c95: 25,915 tests, 25,912 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 of 2,165; `polish-screens` 59 of 59. Switches-off builds of the set and of the join: the base's, file by file |
| Patch 49: planted faults | 41 of 41 red (one, a question's `up` written as text, after a test was added) |
| Patch 49: tests | every pair of points on four grids against `Math.tan`; the drawn graph on 50 graphs, branch by branch, and its asymptotes; six imported questions worked by hand |
| Patch 49: browser | `tangentGraph.mjs` (new) passes at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 61 questions, student 59 pages, answer key 58, teacher copy 58, nothing cut off |
| Patch 50: tests only | `pieceReading.mjs` passes at every size, and goes red when the hints are ignored |
| Patches 49 to 51: switch ledger, lint, first load | ledger exit 0 for 49 from the tree under it and over the whole set with 51; lint 0; switches on, student Home 651.3 KB, teacher Home 774.7 KB, as before |
| Patches 49 to 51: full platform suite, tool tests, `polish-screens`, switches-off build | on the joined tree `1c6159bde964`: 25,901 tests, 25,898 pass, 2 skipped, 1 fails (`recordsWithoutDistrict`, the base's own); tool tests 2,165 pass; `polish-screens` all 59; `unfinishedAnswer.mjs --new-courses` 387. Switches off, the set and the join are each built the same as the base, file by file |
| Patches 52 and 53 | after that run: 177 tests nearby pass on the joined end tree; the new test goes red with the old standard; ledger exit 0 for 52 and over the whole set with 53; lint 0; switches off, both built the same as the base. The full suite was not run again |
| Patch 46: tests only | the two browser files pass at every size; each goes red when its box's description is taken away; ledger 0, lint 0 |
| Patch 35: switches off, built | the same as the base, file by file |
| Patch 35: switches on, built | student Home 651.3 KB, teacher Home 774.7 KB: as with 34 |
| Patches 35 and 36: switch ledger | exit 0 for 35 against 34, and over the whole set with 36 |
| Patch 35: planted faults | 32 of 32 red |
| Patch 35: browser | `pieceReading.mjs` and `pieceGraph.mjs` pass at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 47 questions, student 45 pages, answer key 44, teacher copy 44, nothing cut off |
| Patches 35 and 36: full platform suite, tool tests, `polish-screens` | run on the tree joined with the unfinished-answer set: [the joining folder](../new-courses-and-unfinished-answer/README.md) |
| Patch 31: switches off, built | the same as the base, file by file; first load unchanged |
| Patch 31: switches on, built | student Home 651.3 KB (limit 693.0), teacher Home 774.7 KB (limit 809.3) |
| Patches 31 and 32: switch ledger | exit 0 for 31 against 30, and over the whole set with 32 |
| Patch 31: planted faults | 18 of 18 red |
| Patch 31: browser | `waveReading.mjs` passes at 1366, 390 and 320 wide, and with the question issued by the server. Printed worksheet: 43 questions, student 41 pages, answer key 40, teacher copy 40, nothing cut off |
| Tool tests (`tests/tools`), patch 32 | 2,165 pass, none fail |
| Full platform suite, patch 32 | 25,788 tests: 25,783 pass, 2 skipped, 3 fail. One is the base's own `recordsWithoutDistrict.test.mjs`. Two were 31's own: the new driver did not name the server it needs (`newCoursesBrowserCi.test.mjs`), and the new grid file was not on the contrast list (`forcedColorsStylesheet.test.mjs`). Both are mended in these files, in one test and one comment; the 377 tests near them pass. The whole suite was not run again after that |
| CI job `polish-screens`, patch 32 | all 59 checks pass, on the cut before the two test repairs |
| Switches off, built, after each of 1 to 25, and after 27 and 29 | the same as the base, file by file; first load unchanged (sign-in 135.0, student Home 647.5, teacher Home 770.7 KB) |
| Switches on, built | student Home 651.3 KB (limit 693.0), teacher Home 774.6 KB (limit 809.3) |
| Switch ledger | exit 0 for each patch against the one below, over 1 to 26, and over the whole set |
| The set's own tests, on each patch's own tree | all pass |
| Planted faults, where the recut changed code | 4 of 4 red |
| Lint | exit 0 |
| Browser, courses on | Shapes, Proof Builder, exact answers, Unit Circle, piecewise graphs, waves, diagram looks: all pass. Printed worksheet: 40 questions, student 38 pages, answer key 37, teacher copy 37, nothing cut off. The last two again on 30: pass |
| Full platform suite, patch 28 | 25,777 tests: 25,773 pass, 2 skipped, 2 fail: the worksheet's list, mended by 29, and the base's own `recordsWithoutDistrict.test.mjs` |
| Tool tests (`tests/tools`), patch 30 | 2,165 pass, none fail |
| Full platform suite, patch 30 | 25,777 tests: 25,774 pass, 2 skipped, 1 fails, the base's own `recordsWithoutDistrict.test.mjs` |
| CI job `polish-screens`, patch 30 | all 59 checks pass |
| Database emulator tests | not run: this container has no emulator |

## Waits for the owner

The printed words for proofs and figures, and the owner's own reading of the proof reasons and the six example proofs, all before the switch goes on.
