# A patch for main, beside R3 and R4

`admin-forms-keep-typing.patch` is for main, with `git am`. **It is already applied on this branch**, so R4 merges cleanly whether or not it has gone to main first.

It must be there before the real-rules browser journeys run on pull requests (a job this branch adds, on the owner's yes of 27 December 2026, Q621). Without it `newClassJourney.mjs` can fail on pull requests that did nothing wrong: it types the next class or student while the page is still about to empty the form.

## admin-forms-keep-typing.patch (on main 7205e19b4; applies on R4 too)

Four places on Administration emptied or closed themselves only after the whole account list had reloaded, over what had been typed or opened meanwhile: the student form, the teacher email box, the class form, and the permanent-delete window. Each now does so as soon as the server answers, and only if it still holds what was sent. Nine tests: seven fail on main, all pass with it. Ledger box d, recorded in the patch.

With every reload of the account list held for 2 seconds, on R4, `newClassJourney.mjs` passes with this patch, and failed when only the student and teacher forms were mended. It needs no wait of its own.
