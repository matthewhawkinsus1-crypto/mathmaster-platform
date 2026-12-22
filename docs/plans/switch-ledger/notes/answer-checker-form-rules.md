# FORM-RULES (the owner's Q51 and Q52): why each hunk is in its box

Lane: answer-checker survey. Built on CHECKER-FIXES (third cut, `4eb095344`); its 34 box (d) records are kept as they are.

## Box (a): an owner-approved visible change

The owner accepted the integrator's recommendations on Q51 and Q52 on 2026-12-20. A box may ask for a form on top of its value, as a field setting, `answerForm`:

- `complexStandardForm`: one complex number with nothing left to combine or multiply, in either order, with the key's own spelling (`6+(-9)*i`). A zero part may be written in either order (`2i+0`), because the A2.7A fidelity test and the Path bank sweep take the key's terms reversed and stay untouched. One pair of brackets around the whole entry is allowed (`(2i)`, `(6-9i)`): the grading-parity audit takes a right answer in redundant brackets as right.
- `fraction`: a fraction, a mixed number, or a whole number for a whole value. Never a decimal or a calculation.
- **An imaginary term's coefficient may come before or after `i`.** `9i`, `9*i`, `(-9)i`, `i`, `i9`, `i*9`, `i(-9)`, `i*(-9)` and `i*-9` all count, because the graders take each of them today. This is the integrator's ruling: the owner accepted "simplified", not "the coefficient before `i`". A power or a root (`i^2`, `\sqrt{4}i`, `2\sqrt{-1}`) is not yet a number.
- **The complex sentence says what the entry lacks.**
  - Terms left to put together (`i+i`, `5+1-9i`): "Combine the real parts and the imaginary parts: write it as one complex number, a + bi."
  - A term not yet a number (`\sqrt{4}i`, `2*3i`, a bracketed sum or product): "Simplify it to one number, a + bi."
- **"Fraction" never means lowest terms.** On the six DOL5 boxes whose prompt asks for "a fraction in simplest form" (review q11, q20, q24 and the Honors q11, q20, q24), `-14/6` and `6/50` stay right, as on main. A "simplest form" setting is a possible later one for the owner; it is not built.
- **Release notes.** Lesson assignments already created keep their stored questions without the setting until the teacher imports them again. A Path item issued before the release is graded as it was issued (the setting is stored at issue).
- **The family-version check** (`scripts/check-family-version-bumps.mjs`) now compares `answerForm` too. A box that gains, drops or changes it at the same version turns the check red (`tests/platform/familyVersionBumpCheck.test.mjs`).

These change what is marked right, so they are box (a), not (d).

- **The rule.** It lives in `functions/shared/answerFormRules.mjs` and is read only on a box with the setting. Nothing reads a letter `i` or the word "fraction".
- **The screen.** An entry not in the form is held back with a sentence before it is sent, so no try is spent. This applies to:
  - the lesson shape guard (`answerShapeGuard.js`);
  - the Path entry rule (`pathResponseEntry.js`);
  - Live Challenge (`liveChallengeEntry.js`, `LiveChallengeFieldQuestion.jsx`);
  - the Test Cycle runtime (`RichQuestionRuntime.jsx`).
- **The graders.** They refuse the same entries. An entry written exactly as a key is never refused. The marking step is `functions/shared/answerFormGrading.mjs` `withAnswerForms`. It is applied by the server's grading dispatch (`questionResponseGrading.mjs`) and by the lesson screen (`MultiAnswerGrader.jsx`). The Path, the Test Cycle and Live Challenge are marked by `mathPath.js` `valuesEquivalent`, which loads the rule on the server. It is not in `answerUtils.mjs` or `ordinaryResponseGrading.mjs`: both ride in every student's first load, and `answerUtils.mjs` is byte for byte CHECKER-FIXES's.
- **Nothing is added to the first load.** The integrator's audit refused the first cut, which added 1,783 raw bytes to it.
  - No screen imports the rule. `src/platform/interaction/useAnswerFormRules.js` loads it by one dynamic import when a box that asks for a form is on screen, as `useFollowThroughRules.js` loads the follow-through rules.
  - Until the rule is in, an entry in such a box is held with "One moment: getting this box ready to check your answer." Check and lock-in stay disabled, so nothing is sent unjudged. A failed load is tried again every 3 seconds.
  - Measured against CHECKER-FIXES with content-hash names normalised, every first-load page has the same gzip bytes. Raw bytes are the same, except one chunk (`graphing`) that lists the same six imports in another order: −1 byte.
- **What the Path stores.** It stores the setting at issue, on the private grading and on the public field, on new issues only. A stored item keeps what it was issued with, and nothing is re-graded.
- **Pre-Flight** (`gradingContract.js`) accepts the two settings by an inline list, pinned by a test to `answerFormRules.mjs`. It does not load the rule, so it no longer names a key not in its box's form. `tests/platform/answerFormRules.test.mjs` reads every key of every box with the setting, in the Path bank (three draws a family) and the lessons, and pins their counts.
- **The response inspector** names the form when an equal answer was refused for it.

The boxes that carry the setting:

| Form | Boxes |
| --- | --- |
| `complexStandardForm`, 11 boxes | The typed final box of five A2.7A families (familyVersion 3 → 4). The six root boxes of `a2r1-cw-6` and `a2r1-p-7`. |
| `fraction`, 15 boxes | Grade 6: 6.2E ×2, 6.4E and 6.4F (familyVersion 1 → 2). DOL5 review q10, q11, q20 and q24, and the Honors q11, q20 and q24. `m4t1l1-pr-7` and its Honors twin, the "as a fraction" box only. `a2r3-wu-2`. `tgp-u10-3`. |

The grading-parity audit (`scripts/lib/gradingParityAudit/audit.mjs`, not a ledgered file) has two changes.

1. It reads the screen as it is once a box's form rule is in. It loads the rule and marks as `MultiAnswerGrader.jsx` does, as it already reads the screen with the follow-through rules in. This moves rows on the 17 lesson boxes with the setting and on no other box.
2. It now writes a follow-through answer carried onto a box with `answerForm: fraction` as a fraction (`1/126`), the way the follow-through key is written. Before, it wrote it as a decimal (`0.007937`), which that box refuses. With this change the parity output is identical to CHECKER-FIXES's. Without it, `tgp-u10-3` becomes the one firm verdict not on the review list.

## Box (c): no behaviour change

- `pathReleaseManifest.generated.js`: the release identity, regenerated by `npm run release:path:build`.

## Proof

- `tests/platform/answerFormRules.test.mjs` and `tests/platform/answerFormLoading.test.mjs` (the screens before the rule is in, and a failed load). Each insertion point is mutation-checked.
- A browser check on a real Path item (6.4E percent-to-fraction, key `19/100`) with the rule's module held back:
  - while it loads, `19/100` and `0.19` both show the loading sentence, Check is disabled, and nothing is sent;
  - once it is in, `0.19` shows "Write it as a fraction…" and stays held, and `19/100` is sent once.
- **The survey before and after**, on CHECKER-FIXES and on this patch: 12 verdicts change, every one on a box with the setting.
- **A probe of every box with the setting**: Path and Test Cycle at 3 draws, lessons at 2 seats, 729 entries. It finds:
  - 0 entries held on the screen but right on a grader;
  - 0 disagreements between screen and server;
  - 0 changes to an entry not held back.

## The audit's items on the combined cut at `c3db58b24` (2026-12-20)

- **(b) Pre-Flight checks keys again.** `gradingContract.js` loads the rule by the same dynamic import as the screens (`loadPreflightAnswerForms`). Once it is in, a key not written in its box's form is an error again (`{ answer: '0.5', answerForm: 'fraction' }`).
  - The Pre-Flight screen (`LessonPreflightModal.jsx`) loads the rule when it opens. When it comes in, it builds the reviewed assignment again, and with it the model; the model's own memo, pinned by `newAssignmentRulesPreflight.test.mjs`, is unchanged.
  - Before the rule is in, Pre-Flight says nothing of the keys. A warning was tried, and it broke `algebra1Dol5Review.test.mjs`, which requires no warning on those imports. A top-level `await` in the screen was tried too: it made the bundler split the first load (13 more files, +2,051 raw bytes for a student), so it is not used.
  - No first-load page grows, student or teacher; the Pre-Flight chunks are lazy.
- **(c) The loading sentence carries no verdict.** In a secure Test (navigationMode), "As it stands it cannot be marked right." is not added to it.
- **(d) Nothing is reported right while loading.** Until the rule is in, `withAnswerFormsApplied` reports a part in a box that asks for a form, and the question, as not right. A question with no such box comes back as it came, the same object.
- **(f) Lesson keys on real seats.** The content test reads every lesson key on eight preview seats drawn by `questionFamilyInstance.mjs` (negatives and computed values), not a template filled in.

## The audit of the pair (2026-12-20): Create waits for the form rule

The audit found the hole in (b). Pre-Flight's screen started loading the rule and swallowed a failure, and Create had no term for it. So while the rule loaded, and for good if its chunk failed (a stale hash after a deploy, a dropped network), a key outside its box's form passed Pre-Flight with no message. Now:

- **Create waits.** Where any box in the assignment asks for a form (`asksForAnswerForms`), Create waits until the rule is in (`preflightAnswerFormGate`). Until then the footer says "Still checking the answer keys…".
- **A failed load is shown.** The footer shows "The answer keys could not be checked: the check did not load. Try again." with a Retry, and Create stays blocked.
- **Once the rule is in,** a key outside its form is an error by name, and Create stays blocked by Pre-Flight itself.
- **An assignment with no such box** loads nothing, waits for nothing, and shows no new text.
- **Other callers.** `validateQuestionGradingContracts` callers other than the Pre-Flight screen (`semanticValidation.js` and those that use it) get the key-in-form check only if Pre-Flight has already loaded the rule in that tab. Pre-Flight is the gate.
- **The footer's ready line** (the lanes lead's ruling). While the form gate holds Create back, the line where "Ready to create" stood says the gate's line instead: "Still checking the answer keys…", or the failed-load error with its Retry. It never says "Ready to create" beside a held Create. The gate's separate line is drawn only beside things still to fix, so nothing is said twice. Once the rule is in with good keys, and wherever no box asks for a form, the footer is as on `b7edad65c` (`preflightReadyLine`).

## The lanes lead's audit of the final recut (2026-12-20): every write of teacher keys loads the rule

The Pre-Flight screen was the only gate, so a write of answer keys that never opened it judged them without the rule. Now every path that saves teacher keys outside the screen calls `ensurePreflightAnswerForms` first (`gradingContract.js`):

- **Which paths.** The Question Editor's Save (`saveQuestionEditor`), Create's final check, the setup update, a Teacher Question Review repair (before it is staged), and a Full Assignment Audit repair (before it is committed or made a content release; that path runs no Pre-Flight, so it reads the key-in-form errors alone, `answerFormKeyErrors`).
- **A box that asks for a form.** The rule is loaded, and a key outside its form is refused by name.
- **A rule that will not load.** The write is refused: "Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again."
- **No such box.** Nothing is loaded, and the write is as before.
- **The screen's gate** turns 'ready' only once the rule is really in (`settlePreflightAnswerForms` reads `preflightAnswerFormsLoaded`), never because a load merely settled.
- **The server.** `commitTeacherQuestionRepair`, `commitFullAssignmentRepair`, `createAssignmentContentVersion` and the root-admin `seedPathQuestionBank` take keys without the check. They are reported to the lanes lead and not changed here.

## SERVER-KEY-FORM-CHECK (2026-12-20): the server refuses a new or changed key outside its box's form

The integrator ruled YES (its lead page, 18:03 UTC) on the four server callables the write-path table found accepting teacher keys with no key-in-form check, and the lanes lead gave the go on the plan.

- **One check, shared.**
  - `functions/shared/answerFormKeyCheck.mjs` imports only `answerFormRules.mjs` and no screen code. It holds:
    - Pre-Flight's choice of a box's keys;
    - the check;
    - the comparison with the stored box;
    - the sentences a teacher reads.
  - Pre-Flight calls it through `answerFormGrading.mjs`, the chunk it already loads; the first load is untouched.
  - The callables load it through `functions/lib/answerFormKeyGate.js`. It ships in the `functions` source.
- **What is read.** Only keys of a box that carries the setting, and of those only keys that are new or changed against the stored box.
  - **Matching:** the stored box is found by collection and id, or by place only when the box has no id. A changed id makes a new box.
  - **Comparison:** keys are trimmed and nothing else, so "1/2" against a stored "0.5" is a changed key.
  - **New or changed setting:** if the box's setting itself is new or changed, every key of the box is read, and the sentence says the box now asks for the form (the lanes lead's ruling, isolated in `answerFormSettingIsNew`).
  - **Question Family:** judged on its preview, as Pre-Flight judges it.
  - **Path bank template:** judged on the issue plan's 8 seats.
- **Where.**
  - `commitTeacherQuestionRepair` compares with the assignment as read in its transaction at baseRevision.
  - `commitFullAssignmentRepair` and `createAssignmentContentVersion` compare with `prepareCommit`'s stored question.
  - `seedPathQuestionBank` compares with the stored bank document. It reads that document only when an item carries the setting.
  - Each refuses before its first write. A check that will not load refuses with "Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again."
- **No answerForm in the call:** the answer, the writes and the reads are those of `5deed0ef9` (recorded on the emulators).
- **No switch:** no guarded screen sends what the server refuses (condition (c), proved over the lessons, the Path bank and their keys written out of form: 0 differences).
