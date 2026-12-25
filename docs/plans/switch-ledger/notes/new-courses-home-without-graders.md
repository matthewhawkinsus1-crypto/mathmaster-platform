# HOME-WITHOUT-GRADERS

All in box c: no behaviour change. The marking code leaves the first load; what each question is marked, and what is saved, is as it was.

- `ordinaryResponse.mjs` holds `serverGradingSupport`, `normalizeOrdinaryResponse` and `responseIsBlank`, moved from `ordinaryResponseGrading.mjs`, which gives out the same names.
- `pairKeyReader.mjs` is where `answerUtils.mjs` puts `orderedPairKey`, for the one question those helpers asked a grader.
- One difference, before any question has loaded the graders: a `system` or `orderedPair` key that nobody can read, such as `(1, x)`, is not refused yet. The browser asks only with a question open, when they have loaded; and the server asks again before it marks.
