# GRADES-6-8-5-circle-graphs: delivery note

Circle graphs, the last part of 7.6G. **Off as shipped**, behind the same switch as the other data displays (`PATH_DATA_DISPLAYS`). It adds no switch.

- **Base:** main `d542afea7b2f` with patches 1, 2 and 3 of this lane. Lands after patch 3.
- **Head:** `4e858faf7681`; **tree:** `a8b82be4c29c`. `git am` on the base gives the same tree.
- **sha256:** `9b67e65d3d2ff98d58f84b679735a66588b3af50492809609ec3b6852c75a90e`.

## What a student sees, once it is on

A circle with 2 to 5 parts. Each part's name and number stand beside it. The number is a percent or a count, and the title says which. The parts are told apart by lines and names, never by color. A screen reader gets the same numbers as a table.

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
- **The picture:** the test measures each part from its own corners. It must match its number, and no name may touch another.
- **The explanation:** every sum and percent in it must be true, and its answer the right one, on 200 draws.
- **Planted faults:** 27, all caught by the test as it now stands.
- **In a browser:** 1366x768 and 390x844, normal and largest text, dark mode and a contrast theme. No words overlap or leave the picture. Not checked with a real screen reader.
- **Off build:** all 783 files are byte for byte patch 3's.
- **Lint** and the **switch ledger:** exit 0.
- **Full platform suite:** running on the first cut (sha256 `ed29b266ca7d`); the result will be added here.

## Audit

Audit ten took the five keys and the server half of the first cut, if its own full run is clean. It asked for two things before the switch goes on, and both are in this cut: a percent copied from the graph is never the right answer, and the test holds the explanation, the limits and the percent signs. Only the drafts file and its test changed. Audit eight has the drawing.

## Turning it on

It turns on with the other data displays, by the steps on the lane page (`docs/handoffs/lanes/grades-6-8-tools.md`). Deploy Functions and Hosting before anything is published.
