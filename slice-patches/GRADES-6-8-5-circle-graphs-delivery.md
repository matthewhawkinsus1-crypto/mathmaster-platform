# GRADES-6-8-5-circle-graphs: delivery note

Circle graphs, the last part of 7.6G. **Off as shipped**, behind the same switch as the other data displays (`PATH_DATA_DISPLAYS`). It adds no switch.

- **Base:** main `d542afea7b2f` with patches 1, 2 and 3 of this lane. Lands after patch 3.
- **Head:** `a2bb393912eb`; **tree:** `dc6b31b8e093`. `git am` on the base gives the same tree.
- **sha256:** `b8d54e3ab7b5609a8cb55a931ae3230e8ebc4231e0c219d5bde9d2d2c3ab8372`.

## Recut on 25 December: these facts replace the ones below

- **Base:** patch 3 of this recut, tree `7d7557e42378`, on `main` `ec2d0ec5700a`.
- **sha256:** `b07481e14701f2c9d222864bd49e45c817cf115333883e2e089742f3d3fcbe08`.
- **End tree:** `4b2635e5afc44e13300071c1118a2bf9ea26f4f3`. `git am` on the base gives the same tree. 2 commits.
- The questions are the same.
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## What a student sees, once it is on

A circle with 2 to 5 parts. Each part's name and number stand beside it. On a phone or with large text, each part has a letter, and the names and numbers are listed under the circle. The number is a percent or a count, and the title says which. The parts are told apart by lines and names, never by color. A screen reader gets the same numbers as a table.

| Question | What it asks | |
|---|---|---|
| `circle-part` | 100 students, tennis is 40%: how many chose tennis? | takes the place of one that described its graph in words |
| `circle-whole` | 6 students are 30%: how many students in all? | new |
| `circle-part-to-part` | the ratio of walk to bus, as a fraction | new |
| `circle-two-parts` | 100 campers: how many chose swimming or art? | new |
| `circle-percent-from-counts` | the parts show counts: what percent is pop? | new |

They wait in `drafts/data-displays/grade7.json`, in no bank.

## What the server refuses

A circle graph whose percents do not make 100, with a part under a tenth of the circle (too thin to name), with more than 5 parts or only 1, with a name used twice or longer than 10 letters, or with a number that is not whole.

## What ran

- **Answers:** 24 draws of each question. The test works out the answer from the picture's numbers, as sent to the student, and the My Math Path grader marks it. At least three usual mistakes are marked wrong each time.
- **The picture:** the test measures each part from its own corners. It must match its number, and no words may touch or leave the picture. It draws the graph at five widths and four text sizes; the words are always the size the student asked for. The longest names allowed are drawn at every one of those sizes too.
- **The explanation:** every sum and percent in it must be true, and its answer the right one, on 200 draws.
- **Planted faults:** 39, all caught by the test as it now stands.
- **In a browser:** 1366, 390, 360 and 320 pixels wide, with text at 100%; 150% at 360 wide; 200% at 390 and 320 wide. A ten-letter name was also seen at 390, 360 and 320 with large text. No words overlap or leave the picture. The words grow when the text size is changed while the question is open. Dark mode and a contrast theme were seen on the first cut. Not checked with a real screen reader.
- **Off build:** all 783 files are byte for byte patch 3's.
- **Lint** and the **switch ledger:** exit 0.
- **Full platform suite:** 22,168 pass, 0 fail, 2 skipped, on this cut.

## Audit

This is the fourth cut (after `ed29b266ca7d`, `9b67e65d3d2f` and `1907600ffb59`). **Both audits take it, final:** eight for the drawing, ten for the keys and the server half, with the switch off.

- **Audit ten** took the five keys and the server half of the first cut, if its own full run is clean. It asked for two things before the switch goes on. Both are in: a percent copied from the graph is never the right answer, and the test holds the explanation, the limits and the percent signs.
- **Audit eight** took the first cut with changes. All three are in: on a phone the words no longer shrink as text grows, a long title wraps, and a test holds the limit just under a tenth. On the third cut it asked for one more line: a long listed name lost its first letter. That is fixed, and the same name no longer loses its end at 320 wide. Every display now also follows a text size changed while the question is open, which patch 2 did not.

## Turning it on

It turns on with the other data displays, by the steps on the lane page (`docs/handoffs/lanes/grades-6-8-tools.md`). Deploy Functions and Hosting before anything is published.
