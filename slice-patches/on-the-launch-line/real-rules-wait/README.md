# The real-rules journeys wait for a repeated draft's second save

`REAL-RULES-WAIT-FOR-THE-SECOND-SAVE.patch`, `5638f669c4c1`. Tests only; nothing in `src` or `functions`.

When the server answers a lesson draft's save "already exists", Firestore's library sends it again after a short pause. Two journeys could judge inside that pause and go red over a draft that was about to be saved. They now wait first, 10 seconds at most, and only while a repeated draft has no answer yet. A draft that is never saved is still red. So is every other refusal, at once.

| Put on | Tree after it |
|---|---|
| after 57v | `abb435694da0` |
| after 61 | `a19fa4014b03` |
| after 61 and the held patch, in either order | `d6c4623c2b86` |
| main `23f5bdcca` | `af33c21acf84` |

Lint 0. Six platform tests, three of them new, and each fails when its rule is taken out.

**Audit nine: TAKE** (its page, 30 December).

**Where it goes, by the integrator's word:** the CI test set, opened after R7 is out (Q288), with patches 12 and 14 of the CI repair lane's `slice-patches/ci-set/`. On main `23f5bdcca7c9` with those two (`994f09487115`), unchanged: tree `e5e4f47dbb7a`, lint 0, its platform tests pass. It is not on the launch list.

| In the browser, after 61 | Result |
|---|---|
| The first save sent twice, so the server answers 409, and the draft is then saved | 4 of 4 runs green, two 409s in each (without the mend: 3 of 8 red) |
| The same, and the draft is never saved | red, on the already-exists line |
| `real-rules-browser` and `district-switches-browser` with the first cut of the switch on too | both green |

Why the draft was already there, and a fault at Log Out found on the way: [WHAT-WAS-FOUND.md](WHAT-WAS-FOUND.md).
