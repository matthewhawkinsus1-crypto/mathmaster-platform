# One number in an answer with a power (polish row 573)

No switch: a right answer the grader marked wrong. `(.5)^t`, `(50/100)^t` and `(1/2)^t` are right for the key `(0.5)^t`, and `e^{-t}` for the key `e^(-t)`. `functions/shared/powerNumbers.mjs` says what is rewritten; the comparison is read once more with it only after every other comparison has refused the answer, so no right answer can turn wrong.
