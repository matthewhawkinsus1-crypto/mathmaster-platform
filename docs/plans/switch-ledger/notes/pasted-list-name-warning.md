# Pasted list: the same name already on the roster

Lane `claude/lane-pasted-list-switch-on`, on top of the parser fixes. A ready row whose name is already on the roster
under another ID stays ready, says which ID holds it, and Confirm counts such rows. Advised by audit four and added on
the integrator's word that it is small; **the owner has not been asked**, and it is a patch of its own so it can be
left out.

- **(d)** The warning (model and dialog), held by `pastedRosterValidation.test.mjs` and `pastedRosterRun.test.mjs`. It
  guards against a second account for one child; nothing is blocked and nothing sent differs.
- **(c)** The model's imports and a comment.
