# Grade 6 inverse property question: it now asks for the property its choices show

**What reaches students:** nothing when this is merged. The corrected question arrives in My Math Path only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. Until then students still get the wrong one.

- **Patch:** `slice-patches/ADDITIVE-INVERSE-QUESTION.patch`, on `main` `870b3d781`. It needs none of this lane's other patches.
- **Question:** `mm_gen_6_6_7D_identity-inverse` (standard 6.7D), polish walk row 351.

## What a student saw

"For the nonzero number 7, which statement shows the multiplicative inverse property?" The choices were 7 + (−7) = 0, 7 + 0 = 7 and 7 + x = x + 7. None of them shows it. The first was marked right, and it is the *additive* inverse property. A student who knew the difference had no right choice, and one who was marked right was taught the wrong name.

## The fix

| Where | Before | After |
|---|---|---|
| prompt | `For the nonzero number {{a}}, which statement shows the multiplicative inverse property?` | `Which statement shows the additive inverse property for the number {{a}}?` |
| solution, step 2 | `Put both quantities in the same form or use the same measure before deciding which is greater.` | `${{a}}+0={{a}}$ shows the identity property, and ${{a}}+x=x+{{a}}$ shows the commutative property.` |
| hint | `Identify the quantities that are connected, then use that connection.` | `Which number do you add to a number to get back to 0?` |
| `familyVersion` | 1 | 2 |

The key does not change. The choices, key and solution were already about the additive property, so the one wrong word was in the prompt.

## Proof

- New test `pathPropertyQuestions.test.mjs`. It works out which property each statement shows from the statement itself, then marks every choice with the server's own grader, on 30 draws. It fails on `main`'s question and passes on this one.
- **The same fault elsewhere: none.** The test covers every question in the nine banks that names a property and offers choices. That is this one, the other two Grade 6 questions (commutative, associative) and one ASVAB question. I also read the other 6.7D questions and found no fault of this kind.

## Work already done

No stored answer is marked again. An answer already marked keeps its mark, and `familyVersion` does not affect mastery, which is scored by standard and `familyId`.

## Gates

- `npm run -s test:platform`: 22,112 tests, 22,110 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 870b3d781 --head HEAD` exits 0.
