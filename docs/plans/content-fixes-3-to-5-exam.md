# Content fixes 3 to 5, test prep: wording, solutions and tags

**What reaches students:** nothing when this is merged. Practice questions for the SAT, ACT and TSIA2 change only when the owner says yes to `npm run deploy:path-admin` and then the publish step in the admin screen; ASVAB questions when the owner says yes to a default functions deploy and then "Refresh ASVAB release"; and a one-try exam simulation takes the new questions **with the functions deploy alone**. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-3-TO-5-EXAM.patch`, on top of `CONTENT-FIXES-2-EXAM.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

On the finished stack every bank was drawn 83,425 times in all, and every draw gave a complete question. In ASVAB, the right answer stands in no position more often than chance allows.

All 585 changed questions were also issued and marked by the server's own grader, on 4 draws each. The right answer was marked right all 2,340 times. Every wrong option, or a set of wrong numbers for a number box, was refused: 7,017 refusals and no wrong answer accepted. No question showed the same option twice.

## What changed in this cut

Audits seven, eight and ten read the last cut and found these faults. All are fixed here. Where a question is also in the long table below, this table is the newer one.

| Question | What was wrong | Now |
|---|---|---|
| `mm_sat_A_10A_challenge_2_equivalent-sum-parameter_v21` | The prompt lost a bracket: "(7x+ 7)+ 4x+ 5)=kx+ 12" | "(7x+ 7)+(4x+ 5)=kx+ 12" |
| `mm_asvab_mk_8_5F_is_this_situation_proportional` | Two right answers. "The cost per copy changes as more are printed" is true | That option says the cost goes up by a different amount for each copy, which is false |
| `mm_asvab_mk_8_6B_thirding_the_radius` | Two right answers. Dividing the height by three also gives the right volume. The keyed option also read as if the right method gave the wrong volume | The other option multiplies the radius by three, which is false. The keyed one says "The volume is 864π, not 288π" |
| `mm_asvab_mk_A_12A_a_relation_described_in_words` | Hint: "Which distance around is the relation being read?" | "Which is the input here, the locker or the student?" |
| `mm_asvab_mk_A_2D_constant_taken_upside_down` | The solution said the wrong rule gives x back, which is false | It says the wrong rule does not give y |
| `mm_asvab_mk_7_11C_larger_angle_from_a_ratio_and_a_third` | "180 − 15 = 5+6 shares of 15°" | "180 − 15 = 165 degrees. That is 5 + 6 = 11 equal shares of 15°" |
| `mm_sat_A2_7E_challenge_quartic_complete_factor_v21` | The common error spoke of "the cubes"; two wrong options were equal | It names the step where a student stops too soon; the two options differ |
| `mm_asvab_mk_7_7_what_the_constant_stands_for` | "The extra $90 is there whatever 3 is" | "The extra $90 is the same for any number of days" |
| `mm_asvab_mk_8_8A_inequality_from_a_balance` | Some draws showed "1x" or "+ 0" | Those draws are left out |
| `mm_asvab_mk_8_8D_why_the_angles_total_180` | A wrong option was true but beside the point | It is false |
| `mm_asvab_ar_6_4E_largest_of_mixed_forms` | "the last two are", but the options are shuffled | "the other two are" |
| Three A2.3D SAT questions on counting intersections | "So there are 1." | "So the answer is 1." |

No key changed. `2-EXAM` still holds the two questions with two right answers, so **the two patches have to land together**.

**The ASVAB source files were behind.** The 7.11C line had been fixed in the bank but not in `scripts/author-asvab-mk-challenge.mjs`, which writes it. The next run of that script would have brought the old line back. All of the ASVAB fixes above are now in the scripts.

## New tests

- `pathQuestionChecker.test.mjs`, new in patch 5 for the course banks, now covers all nine banks. It marks every option of every choice box through the server's grader: exactly one is right, it is the keyed one, and no two read the same. It also fails on a lost bracket or on LaTeX left showing.
- `pathExplanationArithmetic.test.mjs`, from patch 4, now covers all nine banks. It works out the arithmetic in every explanation.
- `asvabAuthorScripts.test.mjs` runs the four ASVAB author scripts on a copy and fails if a draft differs from what they write. It fails on the last cut.

No test can see a wrong option that happens to be true. A person has to read for that, as the audits did.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 585 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

**A changed tag** is different. Work already done stays counted under the old standard. New answers count under the new one. Nothing is moved.

## What a future attempt marks differently

No choice that stays on the page changes from right to wrong, or from wrong to right. No typed box changes its key.

Three SAT questions now ask something different, so their right answer is different too:

- `mm_sat_A_12E_adv_challenge_2_parallel-resistance_v21` asks for b, not R.
- `mm_sat_A2_7E_challenge_quartic_complete_factor_v21` factors x⁴ − a⁴, not x⁶ − a⁶.
- `mm_sat_A_7C_challenge_challenge-compare-values_v21` compares two graphs, not two values.

A test already given is left alone: no stored attempt, score or review is marked again.

## Tests that changed with a question

`answerFormKeyLesson.json`, `ccmrContentFixes.test.mjs`, `ccmrContentFixPins.json`, `ccmrSolutionReviewPins.json`, `ccmrVisualPromisePins.json`, `radicalSupportSurfaces.json`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base e950912d9 --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `act_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_act_alg_4_exponential-same-base_v21` | the tag alone | prompt | `If $2^{x+{{a}}}=2^{{b}}$, what is the value of $x$?` | `If $2^{x{{a\|term}}}=2^{{b}}$, what is the value of $x$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…exponents must match: $x+{{a}}={{b}}$.…` | `…exponents must match: $x{{a\|term}}={{b}}$.…` |  |
| `mm_act_fn_2_piecewise-evaluation_v21` | the tag alone | prompt | `…$f(x)={{p\|coef}}x+{{q}}$ for $x…` | `…$f(x)={{p\|coef}}x{{q\|term}}$ for $x…` | explanation unclear |
|  |  | solutionReview › reasoning | `…"${{p\|coef}}({{x}})+{{q}}={{answe…` | `…"${{p\|coef}}({{x}}){{q\|term}}={{answe…` |  |
| `mm_act_geo_2_midpoint_v21` | the tag alone | solutionReview › reasoning | `…$\\frac{ {{x1}}{{x2\|signed}} }{2}=\\frac{ {{xsum}} }{2}={{mx}}$.", "$y$: $\\frac{ {{y1}}{{y2\|signed}} }{2}=\\…` | `…$\\frac{ {{x1}}{{x2\|term}} }{2}=\\frac{ {{xsum}} }{2}={{mx}}$.", "$y$: $\\frac{ {{y1}}{{y2\|term}} }{2}=\\…` | explanation unclear |
| `mm_act_ies_coordinateplane_3_midpoint_v21` | the tag alone | solutionReview › reasoning | `…$\\frac{ {{x1}}{{x2\|signed}} }{2}=\\frac{ {{sx}} }{2}={{mx}}$.", "$y$: $\\frac{ {{y1}}{{y2\|signed}} }{2}=\\…` | `…$\\frac{ {{x1}}{{x2\|term}} }{2}=\\frac{ {{sx}} }{2}={{mx}}$.", "$y$: $\\frac{ {{y1}}{{y2\|term}} }{2}=\\…` | explanation unclear |
| `mm_act_ies_measurementunitsconversion_ch2_cost-per-ounce_v21` | the tag alone | generator › parameters › centsPerOz › values | `[5, 10, 15, 20, 25, 30]` | `[8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24]` | explanation unclear; wording or numbers |
| `mm_act_ies_pythagoreantheorem_4_coordinate-distance-triple_v21` | the tag alone | solutionReview › reasoning | `…${{y2}}-{{y\|paren}}={{dy}}$.", "${{dx}}^2+{{dy}}^2={{sum…` | `…${{y2}}-{{y\|paren}}={{dy}}$.", "${{dx}}^2{{dy\|term}}^2={{sum…` | explanation unclear |
| `mm_act_ies_rnp_ch2_negative-reciprocal-chain_v21` | the tag alone | prompt | `For positive nonzero values $a$ and $b$, what is $-\dfrac{a}{b}\cdot\dfrac{b}{a}\cdot {{c}}$?` | `For positive numbers $a$ and $b$, what is $-\dfrac{a}{b}\cdot\dfrac{b}{a}\cdot {{c}}$?` | explanation unclear; wording or numbers |
| `mm_act_ies_scatterplots_1_positive-association-table_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Look at how $y$ changes as $x$ gets larger."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["Read the points in order of $x$. Do the $y$-values go up or down?"]` |  |
| `mm_act_ies_scatterplots_2_negative-association-table_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Look at how $y$ changes as $x$ gets larger."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["Read the points in order of $x$. Do the $y$-values go up or down?"]` |  |
| `mm_act_ies_scatterplots_3_line-of-fit-prediction_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Put the given $x$ into the equation of the line, then multiply before you add."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["The line gives a $y$ for every $x$. Which number goes in for $x$?"]` |  |
| `mm_act_ies_scatterplots_4_observed-versus-predicted_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Find the difference between the observed $y$ and the predicted $y$."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["Compare the $y$ of the point with the $y$ the line gives."]` |  |
| `mm_act_ies_scatterplots_5_select-linear-fit_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Test all three points in the equation you chose."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["How much does $y$ change when $x$ goes up by 1?"]` |  |
| `mm_act_ies_scatterplots_ch1_compare-model-errors_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["An error is a distance. Compare the two distances."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["Find how far each prediction is from the observed value."]` |  |
| `mm_act_ies_scatterplots_ch2_extend-linear-trend-table_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["Add the same step to the last value."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["How much is added from one value to the next?"]` |  |
| `mm_act_ies_scatterplots_ch3_outlier-residual_v21` | M160, None | attemptFeedback | `["Use the geometric relationships and measurements in the question to determine the requested value."]` | `["The order matters: observed minus predicted."]` | explanation wrong; explanation unclear |
|  |  | supportHints | `["Identify the relevant geometric property or measurement formula, then apply every stated condition."]` | `["Start with the observed value. What do you subtract?"]` |  |

### `asvab_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_asvab_ar_6_5A_model_to_real_reverse` |  | prompt | `…{{real}} centimetres. How many centimetres is it on…` | `…{{real}} centimeters. How many centimeters is it on…` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ centimetres on the model.` | `It is ${{answer}}$ centimeters on the model.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…{{real}} centimetres. How many centimetres is it on…` | `…{{real}} centimeters. How many centimeters is it on…` |  |
| `mm_asvab_ar_6_5A_proportion_missing_entry` | the tag alone | solutionReview › reasoning | `…{{a1}} with {{b1}}, so each {{unitA}} is worth {{k}}.", …` | `…{{a1}} with {{b1}}, and {{b1}} divided by {{a1}} is {{k}}.", …` | wording or numbers |
|  |  | supportHints | `["Work out what one unit in the left column is worth."]` | `["Divide to find what 1 in the left column matches."]` |  |
| `mm_asvab_ar_6_4E_percent_to_decimal` | the tag alone | prompt | `A {{shop}} enters a {{p}}% fee into a register that takes decimals. Which decimal does it enter?` | `A {{shop}} enters a fee of {{p}}% into a register that takes decimals. Which decimal does it enter?` | wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A {{shop}} enters a {{p}}% fee into a register that takes decimals. Which decimal does it enter?` | `A {{shop}} enters a fee of {{p}}% into a register that takes decimals. Which decimal does it enter?` |  |
| `mm_asvab_ar_6_4F_benchmark_percent_of_money` | the tag alone | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | wording or numbers |
|  |  | generator › constraints | `["answer!=d_…` | `["d_convertedWrongWay==round(d_convertedWrongWay)", "answer!=d_…` |  |
| `mm_asvab_ar_6_4G_tip_as_fraction_of_bill` | the tag alone | generator › parameters › p › values | `[10, 20, 25, 30, 60, 70, 75, 80]` | `[10, 12, 15, 18, 20, 22, 25, 30]` | wording or numbers |
|  |  | generator › parameters › hundreds › min | `1` | `2` |  |
|  |  | generator › parameters › hundreds › max | `12` | `40` |  |
|  |  | generator › derived › d_unitConversion | `p*10` | `(none)` |  |
|  |  | generator › derived › d_convertedWrongWay | `round(p/10)` | `round(1000*p/(100+p))/10` |  |
|  |  | generator › derived › d_forgotFinalStep | `(none)` | `hundreds` |  |
| | | 3 more places | | | the same change |
| `mm_asvab_ar_6_4G_discount_two_forms` |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | the same change as its sister questions |
| `mm_asvab_ar_6_4G_full_price_from_deposit` | the tag alone | prompt | `A {{p}}% deposit on a {{tool}} comes to $\${{deposit}}$. What is the full price?` | `The deposit on a {{tool}} is {{p}}% of its price, or $\${{deposit}}$. What is the full price?` | wording or numbers |
|  |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A {{p}}% deposit on a {{tool}} comes to $\${{deposit}}$. What is the full price?` | `The deposit on a {{tool}} is {{p}}% of its price, or $\${{deposit}}$. What is the full price?` |  |
| `mm_asvab_ar_6_5B_raise_then_reduction` |  | generator › constraints | `["answer>0", "answer!=d_…` | `["answer>0", "d_operationInverted>0", "answer!=d_…` | the same change as its sister questions |
| `mm_asvab_ar_7_4B_restate_rate_per_ten` |  | prompt | `A {{machine}} uses {{ml}} millilitres of oil every {{cycles}} cycles. How much does it use every 10 cycles?` | `A {{machine}} uses {{ml}} milliliters of oil every {{cycles}} cycles. How much does it use every 10 cycles?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…{{unit}} millilitres a cycle.…` | `…{{unit}} milliliters a cycle.…` |  |
|  |  | solutionReview › answerSummary | `It uses ${{answer}}$ millilitres every 10 cycles.` | `It uses ${{answer}}$ milliliters every 10 cycles.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A {{machine}} uses {{ml}} millilitres of oil every {{cycles}} cycles. How much does it use every 10 cycles?` | `A {{machine}} uses {{ml}} milliliters of oil every {{cycles}} cycles. How much does it use every 10 cycles?` |  |
| `mm_asvab_ar_7_4B_rate_from_two_readings` |  | generator › parameters › h1 › min | `1` | `2` | the same change as its sister questions |
| `mm_asvab_ar_7_4C_output_from_constant` |  | prompt | `A pump moves {{k}} litres a minute. How many litres does it move in {{x}} minutes?` | `A pump moves {{k}} liters a minute. How many liters does it move in {{x}} minutes?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["Every minute accounts for {{k}} litres.", "{{x}} minutes gives {{answer}}."]` | `["Every minute accounts for {{k}} liters.", "{{x}} minutes gives {{answer}}."]` |  |
|  |  | solutionReview › answerSummary | `It moves ${{answer}}$ litres.` | `It moves ${{answer}}$ liters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A pump moves {{k}} litres a minute. How many litres does it move in {{x}} minutes?` | `A pump moves {{k}} liters a minute. How many liters does it move in {{x}} minutes?` |  |
| `mm_asvab_ar_7_4C_input_from_constant` |  | prompt | `A {{vehicle}} burns {{k}} litres of fuel an hour. How long can it run on {{total}} litres?` | `A {{vehicle}} burns {{k}} liters of fuel an hour. How long can it run on {{total}} liters?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["Each hour costs {{k}} litres.", "{{total}} divided by {{k}} is {{answer}} hours."]` | `["Each hour costs {{k}} liters.", "{{total}} divided by {{k}} is {{answer}} hours."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A {{vehicle}} burns {{k}} litres of fuel an hour. How long can it run on {{total}} litres?` | `A {{vehicle}} burns {{k}} liters of fuel an hour. How long can it run on {{total}} liters?` |  |
| `mm_asvab_ar_6_14C_register_closing_balance` | the tag alone | generator › parameters › start › min | `100` | `200` | wording or numbers |
|  |  | generator › parameters › wd › min | `20` | `150` |  |
|  |  | generator › constraints | `["answer>0", "answer!=d_…` | `["answer>0", "d_forgotFinalStep>0", "answer!=d_…` |  |
| `mm_asvab_ar_7_13A_tax_gap_between_counties` | the tag alone | solutionReview › reasoning | `["The two rates differ by {{p}} against {{q}} percent.", "That difference applied to {{price}} is {{answer}}."]` | `["The rates differ by {{gap}}%.", "{{gap}}% of $\\${{price}}$ is $\\${{answer}}$."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › gap | `(none)` | `abs(p-q)` |  |
|  |  | generator › constraints | `["p!=q", "answer!=d_p…` | `["p!=q", "abs(p-q)*hundreds%10==0", "answer!=d_p…` |  |
| `mm_asvab_ar_7_13A_tax_rate_from_receipt` | the tag alone | generator › parameters › p › values | `[4, 5, 6, 8, 60, 70, 75, 80]` | `[4, 5, 6, 7, 8, 9, 10]` | wording or numbers |
|  |  | generator › parameters › hundreds › min | `2` | `1` |  |
|  |  | generator › parameters › hundreds › max | `20` | `13` |  |
|  |  | generator › derived › d_wrongPercentBase | `100-p` | `round(1000*p/(100+p))/10` |  |
| `mm_asvab_ar_7_13A_take_home_after_tax_and_dues` | the tag alone | generator › parameters › duesTens › max | `130` | `110` | wording or numbers |
|  |  | generator › derived › d_offByOneStep | `gross-gross*p/100-duesTens*20` | `gross*p/100` |  |
| `mm_asvab_ar_7_13A_which_item_carries_more_tax` | the tag alone | prompt | `Both items below are taxed at {{p}}%. How much more tax does the dearer one carry?` | `Both items below are taxed at {{p}}%. How much more tax does the more expensive one carry?` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `…prices differ by {{answer}} divided by {{p}} percent, that is by the gap between {{price1}} and {{price2}}.", "{{p}} percent of that gap is {{answer}}."]` | `…prices differ by $\\${{gap}}$.", "{{p}}% of $\\${{gap}}$ is $\\${{answer}}$."]` |  |
|  |  | generator › derived › gap | `(none)` | `abs(h1-h2)*100` |  |
|  |  | generator › constraints | `["h1!=h2", "answer!=d_p…` | `["h1!=h2", "abs(h1-h2)*p%10==0", "answer!=d_p…` |  |
|  |  | ccmrFidelity › sourcePrompt | `Both items below are taxed at {{p}}%. How much more tax does the dearer one carry?` | `Both items below are taxed at {{p}}%. How much more tax does the more expensive one carry?` |  |
| `mm_asvab_ar_7_13A_price_before_tax` | the tag alone | solutionReview › reasoning | `["Taking the {{fee}} fee off the bill leaves the price plus {{p}} percent of it.", "A price of {{answer}} gives exactly that."]` | `["Without the fee, the bill is $\\${{withTax}}$. That is {{pct}}% of the price.", "One percent is $\\${{hundreds}}$, so the price was $\\${{answer}}$."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › withTax | `(none)` | `price+price*p/100` |  |
|  |  | generator › derived › pct | `(none)` | `100+p` |  |
|  |  | generator › constraints | `["answer!=d_…` | `["d_wrongPercentBase==round(d_wrongPercentBase)", "answer!=d_…` |  |
| `mm_asvab_ar_7_13E_simple_high_rate_versus_compound` | the tag alone | generator › derived › d_unitConversion | `abs(k*400*rs/1000*2-k*400*rc/1000*2-k*400*rc*rc/100000)` | `abs(k*800*rs-k*800*rc-k*4*rc*rc)/1000` | wording or numbers |
|  |  | generator › constraints | `["simpleEarn!=compoundEarn", "answer!=d_…` | `["simpleEarn!=compoundEarn", "d_unitConversion==round(d_unitConversion)", "answer!=d_…` |  |
| `mm_asvab_ar_7_13E_compare_two_accounts` | the tag alone | generator › derived › d_unitConversion | `abs(kA*400*rA/1000-kB*400*rB/1000)` | `abs(kA*4*rA-kB*4*rB)/10` | wording or numbers |
|  |  | generator › constraints | `["intA!=intB", "answer!=d_…` | `["intA!=intB", "d_unitConversion==round(d_unitConversion)", "answer!=d_…` |  |
| `mm_asvab_ar_7_13F_coupon_then_pay` | the tag alone | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | wording or numbers |
|  |  | generator › derived › d_offByOneStep | `priceTens*10-couponTens*20` | `priceTens*10` |  |
| `mm_asvab_ar_7_13F_percent_off_versus_coupon` | the tag alone | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | wording or numbers |
|  |  | generator › constraints | `["percentOff!=coupon", "answer!=d_…` | `["percentOff!=coupon", "d_unitConversion==round(d_unitConversion)", "answer!=d_…` |  |
| `mm_asvab_ar_7_13F_rebate_after_purchase` |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | the same change as its sister questions |
| `mm_asvab_ar_7_13F_stacked_sale_and_coupon` | the tag alone | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | wording or numbers |
|  |  | generator › parameters › couponTens › max | `50` | `40` |  |
|  |  | generator › derived › d_offByOneStep | `hundreds*100-hundreds*100*p/100-couponTens*20` | `hundreds*100-couponTens*10` |  |
| `mm_asvab_ar_7_13F_best_saving_of_three` |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | the same change as its sister questions |
| `mm_asvab_ar_8_12A_term_difference_on_one_loan` | M172, None | solutionReview › reasoning | `["Each year costs {{perYear}} in interest.", "The terms are {{y1}} and {{y2}} years, and the years between them cost {{answer}}."]` | `["Each year costs $\\${{perYear}}$ in interest.", "The longer loan runs ${{gap}}$ more year{{gap\|plural}}, which cost $\\${{answer}}$."]` | ambiguous; explanation unclear |
|  |  | generator › derived › gap | `(none)` | `abs(y1-y2)` |  |
| `mm_asvab_ar_8_12A_monthly_payment_from_total` |  | prompt | `A loan is repaid in {{months}} equal monthly payments totalling $\${{total}}$. What is each payment?` | `A loan is repaid in {{months}} equal monthly payments totaling $\${{total}}$. What is each payment?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A loan is repaid in {{months}} equal monthly payments totalling $\${{total}}$. What is each payment?` | `A loan is repaid in {{months}} equal monthly payments totaling $\${{total}}$. What is each payment?` |  |
| `mm_asvab_ar_8_12A_cheaper_of_two_loans` | the tag alone | solutionReview › headline | `A lower rate over a longer term is not automatically cheaper.` | `Work out both totals, then subtract.` | explanation unclear; wording or numbers |
|  |  | generator › derived › d_unitConversion | `abs(hundreds*10*rA/100*yA-hundreds*10*rB/100*yB)` | `abs(hundreds*rA*yA-hundreds*rB*yB)/10` |  |
|  |  | generator › constraints | `["intA!=intB", "answer!=d_…` | `["intA!=intB", "d_unitConversion==round(d_unitConversion)", "intA==round(intA)", "answer!=d_…` |  |
| `mm_asvab_ar_8_12B_card_balance_after_payment` | the tag alone | generator › parameters › r › values | `[2, 4, 5, 10, 20, 25]` | `[1, 2, 3]` | wording or numbers |
|  |  | generator › constraints | `["answer>0", "answer!=d_…` | `["answer>0", "d_signError>0", "answer!=d_…` |  |
| `mm_asvab_ar_8_12B_cost_of_two_repayment_plans` | the tag alone | solutionReview › headline | `A smaller monthly payment can still cost more overall.` | `Work out both totals, then subtract.` | explanation unclear |
| `mm_asvab_ar_7_4D_value_lost_this_year` | the tag alone | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | wording or numbers |
|  |  | generator › constraints | `["p!=q", "answer!=d_…` | `["p!=q", "d_unitConversion==round(d_unitConversion)", "answer!=d_…` |  |
| `mm_asvab_ar_7_4D_value_after_two_decreases` |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | the same change as its sister questions |
| `mm_asvab_ar_7_4D_original_before_increase` | the tag alone | solutionReview › reasoning | `["{{after}} is the old charge plus {{p}} percent of it.", "A charge of {{answer}} rises by {{rise}} to give exactly {{after}}."]` | `["$\\${{after}}$ is {{pct}}% of the old charge.", "One percent is $\\${{hundreds}}$, so the old charge was $\\${{answer}}$."]` | explanation unclear; wording or numbers |
|  |  | generator › derived › pct | `(none)` | `100+p` |  |
|  |  | generator › constraints | `["answer!=d_…` | `["d_wrongPercentBase==round(d_wrongPercentBase)", "answer!=d_…` |  |
| `mm_asvab_ar_7_4D_markup_then_discount` |  | generator › parameters › tool › values | `["grinder", "compressor", "drill", "generator", "welder"]` | `["grinder", "compressor", "drill", "generator", "sander"]` | the same change as its sister questions |
| `mm_asvab_ar_7_4E_mixed_units_route_total` |  | prompt | `…mile = 1.6 kilometres, a route runs {{miles}} miles then {{extra}} kilometres. How many kilometres is the w…` | `…mile = 1.6 kilometers, a route runs {{miles}} miles then {{extra}} kilometers. How many kilometers is the w…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…{{converted}} kilometres.", "Adding the {{extra}} kilometres already …` | `…{{converted}} kilometers.", "Adding the {{extra}} kilometers already …` |  |
|  |  | solutionReview › answerSummary | `The route is ${{answer}}$ kilometres.` | `The route is ${{answer}}$ kilometers.` |  |
|  |  | attemptFeedback | `["Converting the whole route treats the kilometre leg as miles."]` | `["Converting the whole route treats the kilometer leg as miles."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…mile = 1.6 kilometres, a route runs {{miles}} miles then {{extra}} kilometres. How many kilometres is the w…` | `…mile = 1.6 kilometers, a route runs {{miles}} miles then {{extra}} kilometers. How many kilometers is the w…` |  |
| `mm_asvab_ar_7_4E_kilograms_to_pounds_total` |  | prompt | `…in pounds, on a {{pallet}}-pound pallet?` | `…in pounds, on a pallet of {{pallet}} pounds?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `…in pounds, on a {{pallet}}-pound pallet?` | `…in pounds, on a pallet of {{pallet}} pounds?` |  |
| `mm_asvab_ar_7_4E_drums_from_a_tank` |  | prompt | `Using 1 gallon = 4 litres, how many {{size}}-gallon drums does a {{litres}}-litre tank fill?` | `Using 1 gallon = 4 liters, how many {{size}}-gallon drums does a tank of {{liters}} liters fill?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["{{litres}} litres is {{gal…` | `["{{liters}} liters is {{gal…` |  |
|  |  | supportHints | `["The tank is measured in litres but the drums in gallons."]` | `["The tank is measured in liters but the drums in gallons."]` |  |
|  |  | generator › derived › litres | `size*drums*4` | `(none)` |  |
|  |  | generator › derived › d_convertedWrongWay | `round(litres/(size*16))` | `round(liters/(size*16))` |  |
|  |  | generator › derived › liters | `(none)` | `size*drums*4` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_ar_7_4E_compare_across_systems` |  | prompt | `…pounds heavier is a {{kg}}-kilogram load than a {{lb}}-pound one?` | `…pounds heavier is a load of {{kg}} kilograms than one of {{lb}} pounds?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `…pounds heavier is a {{kg}}-kilogram load than a {{lb}}-pound one?` | `…pounds heavier is a load of {{kg}} kilograms than one of {{lb}} pounds?` |  |
| `mm_asvab_ar_7_3B_decimal_money_split` | M193 | solutionReview › reasoning | `["The credit brings the bill down to {{d_partialTotal}}.", "Split {{people}} ways that is {{answer}} each."]` | `["The credit brings the bill down to $\\${{left}}$.", "Split {{people}} ways that is $\\${{answer}}$ each."]` | explanation wrong |
|  |  | generator › derived › left | `(none)` | `each*people` |  |
| `mm_asvab_ar_A_3B_depletion_rate` |  | prompt | `…held {{start}} litres at the start and {{end}} litres after {{hours}} hours. How many litres an hour …` | `…held {{start}} liters at the start and {{end}} liters after {{hours}} hours. How many liters an hour …` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["The tank lost {{d_forgotFinalStep}} litres over {{hours}} hours.", "That is {{answer}} litres an hour."]` | `["The tank lost {{d_forgotFinalStep}} liters over {{hours}} hours.", "That is {{answer}} liters an hour."]` |  |
|  |  | solutionReview › answerSummary | `It loses ${{answer}}$ litres an hour.` | `It loses ${{answer}}$ liters an hour.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…held {{start}} litres at the start and {{end}} litres after {{hours}} hours. How many litres an hour …` | `…held {{start}} liters at the start and {{end}} liters after {{hours}} hours. How many liters an hour …` |  |
| `mm_asvab_ar_A_3B_what_the_rate_means` |  | prompt | `…extra hour of labour, startin…` | `…extra hour of labor, startin…` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `…extra hour of labour, startin…` | `…extra hour of labor, startin…` |  |
| `mm_asvab_ar_A_3B_rising_against_falling` |  | prompt | `…hours. How many litres an hour …` | `…hours. How many liters an hour …` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["Tank A changes by {{rA}} litres an hour and tank B by {{rB}}.", "The gap is {{answer}}."]` | `["Tank A changes by {{rA}} liters an hour and tank B by {{rB}}.", "The gap is {{answer}}."]` |  |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ litres an hour more.` | `It is ${{answer}}$ liters an hour more.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…hours. How many litres an hour …` | `…hours. How many liters an hour …` |  |
| `mm_asvab_ar_6_9C_situation_for_a_one_step_equation` | M196 | solutionReview › reasoning | `…reaches {{total}}.", "Only the first situation leaves the starting amount unknown."]` | `…reaches {{total}}.", "The store that received {{add}} more has the unknown starting amount."]` | explanation wrong |
|  |  | solutionReview › answerSummary | `The first situation matches.` | `It is the store that received {{add}} more and then had {{total}}.` |  |
| `mm_asvab_ar_7_10C_situation_for_a_two_step_equation` | M196 | solutionReview › reasoning | `…once, so it is the call-out charge.",…` | `…once, so it is the service charge.",…` | explanation wrong |
|  |  | solutionReview › answerSummary | `The first situation matches.` | `It is $\${{fee}}$ once and $\${{rate}}$ for each hour.` |  |
|  |  | choices › choice-c › label | `…$\${{rate}}$ to call out plus …` | `…$\${{rate}}$ to come out plus …` |  |
|  |  | choices › choice-d › label | `…$\${{fee}}$ to call out plus …` | `…$\${{fee}}$ to come out plus …` |  |
| `mm_asvab_ar_7_10C_hours_from_a_bill` | the tag alone | prompt | `…$\${{fee}}$ to call out plus …` | `…$\${{fee}}$ to come out plus …` | wording or numbers |
|  |  | solutionReview › reasoning | `…off the {{fee}} call-out leaves {{…` | `…off the {{fee}} service charge leaves {{…` |  |
|  |  | attemptFeedback | `["Dividing the whole bill by the hourly rate counts the call-out as time."]` | `["Dividing the whole bill by the hourly rate counts the service charge as time."]` |  |
|  |  | generator › parameters › worker › values | `["mechanic", "electrician", "plumber", "technician"]` | `["mechanic", "roofer", "plumber", "technician"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{fee}}$ to call out plus …` | `…$\${{fee}}$ to come out plus …` |  |
| `mm_asvab_ar_7_10C_bill_from_hours` | the tag alone | prompt | `A {{worker}} charges $\${{fee}}$ to call out plus $\${{rate}}$ an hour. What is the bill for {{hours}} hours?` | `A {{worker}} charges $\${{fee}}$ to come out plus $\${{rate}}$ an hour. What is the bill for {{hours}} hours?` | wording or numbers |
|  |  | solutionReview › reasoning | `…{{d_forgotFinalStep}}.", "The {{fee}} call-out brings it…` | `…{{d_forgotFinalStep}}.", "The {{fee}} service charge brings it…` |  |
|  |  | attemptFeedback | `["The call-out is charged once, not per hour."]` | `["The service charge is charged once, not per hour."]` |  |
|  |  | generator › parameters › worker › values | `["mechanic", "electrician", "plumber", "technician"]` | `["mechanic", "roofer", "plumber", "technician"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A {{worker}} charges $\${{fee}}$ to call out plus $\${{rate}}$ an hour. What is the bill for {{hours}} hours?` | `A {{worker}} charges $\${{fee}}$ to come out plus $\${{rate}}$ an hour. What is the bill for {{hours}} hours?` |  |
| `mm_asvab_ar_7_10C_two_step_budget_limit` |  | prompt | `…$\${{fee}}$ permit, labour costs $\…` | `…$\${{fee}}$ permit, labor costs $\…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…{{fee}} for labour.", "At {…` | `…{{fee}} for labor.", "At {…` |  |
|  |  | supportHints | `["Not all of the budget is available for labour."]` | `["Not all of the budget is available for labor."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{fee}}$ permit, labour costs $\…` | `…$\${{fee}}$ permit, labor costs $\…` |  |
| `mm_asvab_ar_7_10C_rate_from_two_bills` |  | prompt | `The same call-out charge applies to both jobs below. What is the hourly rate?` | `The same service charge applies to both jobs below. What is the hourly rate?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…an hour, and the call-out cancels o…` | `…an hour, and the service charge cancels o…` |  |
|  |  | supportHints | `["The call-out appears in both bills, so the difference is all labour."]` | `["The service charge appears in both bills, so the difference is all labor."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `The same call-out charge applies to both jobs below. What is the hourly rate?` | `The same service charge applies to both jobs below. What is the hourly rate?` |  |
| `mm_asvab_ar_8_8B_which_equation_balances` | M175, M196 | solutionReview › answerSummary | `The first equation describes it.` | `It is ${{rateA}}x + {{feeA}} = {{rateB}}x + {{feeB}}$.` | ambiguous; explanation wrong |
| `mm_asvab_ar_8_8B_balance_both_sides_solve` | the tag alone | solutionReview › reasoning | `["Crew B starts {{d_forgotFinalStep}} times {{hours}} further behind but clears {{diffRate}} more an h…` | `["Crew B starts ${{gap}}$ further behind but clears ${{diffRate}}$ more an h…` | explanation unclear |
|  |  | generator › derived › gap | `(none)` | `diffRate*hours` |  |
| `mm_asvab_ar_8_12C_total_saved_over_years` |  | attemptFeedback | `["The amount already saved counts towards the total."]` | `["The amount already saved counts toward the total."]` | the same change as its sister questions |
| `mm_asvab_ar_8_12C_saving_earlier_versus_more` | the tag alone | solutionReview › headline | `Saving longer can beat saving more each month.` | `Work out both totals, then subtract.` | explanation unclear |
| `mm_asvab_ar_8_12D_interest_in_the_final_year` | the tag alone | generator › constraints | `…"answer==round(answer)", "answer!=d_…` | `…"answer==round(answer)", "d_unitConversion==round(d_unitConversion)", "answer!=d_…` | wording or numbers |
| `mm_asvab_ar_8_12G_four_year_cost` | M194 | solutionReview › reasoning | `["One year costs {{perYear}} plus {{living}}, or {{d_partialTotal}}.", "Four years cost {{answer}}."]` | `["One year costs $\\${{perYear}} + \\${{living}} = \\${{one}}$.", "Four years cost $4 \\times \\${{one}} = \\${{answer}}$."]` | explanation wrong |
|  |  | generator › derived › one | `(none)` | `perYear+living` |  |
| `mm_asvab_ar_8_12G_years_of_saving_already_done` |  | prompt | `…$\${{saved}}$ towards a $\${{ga…` | `…$\${{saved}}$ toward a $\${{ga…` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{saved}}$ towards a $\${{ga…` | `…$\${{saved}}$ toward a $\${{ga…` |  |
| `mm_asvab_mk_6_2C_order_three_values` | the tag alone | choices › choice-a › label | `$-{{a}},; -{{b}},; {{c}}$` | `$-{{a}}, -{{b}}, {{c}}$` | wording or numbers |
|  |  | choices › choice-b › label | `$-{{b}},; {{c}},; -{{a}}$` | `$-{{b}}, {{c}}, -{{a}}$` |  |
|  |  | choices › choice-c › label | `${{c}},; -{{b}},; -{{a}}$` | `${{c}}, -{{b}}, -{{a}}$` |  |
|  |  | choices › choice-d › label | `$-{{b}},; -{{a}},; {{c}}$` | `$-{{b}}, -{{a}}, {{c}}$` |  |
| `mm_asvab_mk_6_2D_order_mixed_signs` | the tag alone | choices › choice-a › label | `$-{{a}},; -{{b}},; \frac{{{num}}}{{{d}}}$` | `$-{{a}}, -{{b}}, \frac{{{num}}}{{{d}}}$` | wording or numbers |
|  |  | choices › choice-b › label | `$-{{b}},; -{{a}},; \frac{{{num}}}{{{d}}}$` | `$-{{b}}, -{{a}}, \frac{{{num}}}{{{d}}}$` |  |
|  |  | choices › choice-c › label | `$\frac{{{num}}}{{{d}}},; -{{a}},; -{{b}}$` | `$\frac{{{num}}}{{{d}}}, -{{a}}, -{{b}}$` |  |
|  |  | choices › choice-d › label | `$-{{a}},; \frac{{{num}}}{{{d}}},; -{{b}}$` | `$-{{a}}, \frac{{{num}}}{{{d}}}, -{{b}}$` |  |
| `mm_asvab_mk_6_2E_fraction_as_a_decimal` | the tag alone | generator › derived › d_ratioReversed | `b/a` | `round(b/a*100)/100` | wording or numbers |
|  |  | generator › constraints | `["a!=b", "answer!=d_…` | `["a!=b", "d_convertedWrongWay*1000==round(d_convertedWrongWay*1000)", "answer!=d_…` |  |
| `mm_asvab_mk_6_3A_which_division_gives_more` | M196 | solutionReview › reasoning | `["Dividing by a unit fraction multiplies, so the first two grow the value.", "Dividing by the larger count of parts gives the larger result."]` | `["Dividing by $\\frac{1}{{{b}}}$ is multiplying by ${{b}}$, so the value grows.", "Dividing by $\\frac{1}{{{bPlus}}}$ multiplies by ${{bPlus}}$, which is more."]` | explanation wrong |
| `mm_asvab_mk_6_3C_counters_after_zero_pairs` |  | attemptFeedback | `["Counting every counter ignores the cancelling."]` | `["Counting every counter ignores the canceling."]` | the same change as its sister questions |
| `mm_asvab_mk_6_3D_product_then_sum` | the tag alone | solutionReview › reasoning | `…the product is $-{{d_forgotFinalStep}}$ written as ${{d_forgot…` | `…the product is ${{d_forgot…` | explanation unclear |
| `mm_asvab_mk_6_3E_product_of_two_decimals` | the tag alone | generator › constraints | `["answer!=d_…` | `["p%10!=0", "q%10!=0", "answer!=d_…` | explanation unclear |
| `mm_asvab_mk_6_3E_cutting_a_decimal_length` |  | prompt | `A board ${{a}}$ metres long is cut into ${{c}}$ equal pieces. How long is each piece?` | `A board ${{a}}$ meters long is cut into ${{c}}$ equal pieces. How long is each piece?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["${{a}}$ shared between ${{c}}$ pieces is ${{a}} \\div {{c}}$.", "That is ${{answer}}$ metres each."]` | `["${{a}}$ shared between ${{c}}$ pieces is ${{a}} \\div {{c}}$.", "That is ${{answer}}$ meters each."]` |  |
|  |  | solutionReview › answerSummary | `Each piece is ${{answer}}$ metres.` | `Each piece is ${{answer}}$ meters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A board ${{a}}$ metres long is cut into ${{c}}$ equal pieces. How long is each piece?` | `A board ${{a}}$ meters long is cut into ${{c}}$ equal pieces. How long is each piece?` |  |
| `mm_asvab_mk_6_7A_prime_factorization_of_a_number` | the tag alone | solutionReview › reasoning | `…it stays even: that happens ${{e1}}$ times.", "What is left divides by $3$ ${{e2}}$ times, leaving the prime…` | `…it stays even: ${{e1}}$ time{{e1\|plural}}.", "Then divide by $3$ while you can: ${{e2}}$ time{{e2\|plural}}. That leaves the prime…` | explanation unclear |
|  |  | solutionReview › answerSummary | `${{n}} = 2^{{{e1}}} \times 3^{{{e2}}} \times {{p}}$.` | `${{n}} = 2{{e1\|pow}} \times 3{{e2\|pow}} \times {{p}}$.` |  |
|  |  | choices › choice-b › label | `$2^{{{e1p}}} \times 3^{{{e2}}} \times {{p}}$` | `$2^{{{e1p}}} \times 3{{e2\|pow}} \times {{p}}$` |  |
|  |  | choices › choice-c › label | `$2^{{{e1}}} \times 3^{{{e2}}} \times {{p}}$` | `$2{{e1\|pow}} \times 3{{e2\|pow}} \times {{p}}$` |  |
|  |  | choices › choice-d › label | `$2^{{{e2}}} \times 3^{{{e1}}} \times {{p}}$` | `$2{{e2\|pow}} \times 3{{e1\|pow}} \times {{p}}$` |  |
| `mm_asvab_mk_6_7A_which_power_is_greatest` | the tag alone | solutionReview › reasoning | `["Doubling ${{n}}$ times grows faster than squaring once when ${{n}}$ is at least five.", "So $2…` | `["$2^{{{n}}} = {{two}}$, while ${{n}}^2 = {{sq}}$ and ${{n}} + {{n}}^2 = {{mix}}$.", "So $2…` | explanation unclear |
|  |  | supportHints | `["Work out each one for the value of $n$ given."]` | `["Work out each one."]` |  |
|  |  | generator › derived › two | `(none)` | `pow(2,n)` |  |
|  |  | generator › derived › sq | `(none)` | `n*n` |  |
|  |  | generator › derived › mix | `(none)` | `n+n*n` |  |
| `mm_asvab_mk_6_6A_independent_letter_in_a_rule` |  | solutionReview › reasoning | `…not the other way round."]` | `…not the other way around."]` | the same change as its sister questions |
| `mm_asvab_mk_6_6A_dependent_from_a_description` |  | prompt | `A tank loses ${{r}}$ litres each minute. Which statement is correct?` | `A tank loses ${{r}}$ liters each minute. Which statement is correct?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…and ${{lost}}$ litres have gone.", "The time passing is what drives the loss, so the litres are the …` | `…and ${{lost}}$ liters have gone.", "The time passing is what drives the loss, so the liters are the …` |  |
|  |  | solutionReview › answerSummary | `The litres lost depend on the minutes.` | `The liters lost depend on the minutes.` |  |
|  |  | choices › choice-a › label | `The minutes elapsed depend on the litres lost.` | `The minutes elapsed depend on the liters lost.` |  |
|  |  | choices › choice-c › label | `The rate of ${{r}}$ litres a minute depends on the time.` | `The rate of ${{r}}$ liters a minute depends on the time.` |  |
|  |  | choices › choice-d › label | `The litres lost depend on the minutes elapsed.` | `The liters lost depend on the minutes elapsed.` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_mk_6_6B_row_that_breaks_the_rule` |  | solutionReview › headline | `Check each row against the rule, not against its neighbour.` | `Check each row against the rule, not against its neighbor.` | the same change as its sister questions |
| `mm_asvab_mk_6_6C_value_from_a_start_and_a_rate` |  | prompt | `…holds ${{b}}$ litres and a pump adds ${{k}}$ litres a minute…` | `…holds ${{b}}$ liters and a pump adds ${{k}}$ liters a minute…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…\\times {{m}}$ litres.", "On t…` | `…\\times {{m}}$ liters.", "On t…` |  |
|  |  | solutionReview › answerSummary | `The tank holds ${{answer}}$ litres.` | `The tank holds ${{answer}}$ liters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…holds ${{b}}$ litres and a pump adds ${{k}}$ litres a minute…` | `…holds ${{b}}$ liters and a pump adds ${{k}}$ liters a minute…` |  |
| `mm_asvab_mk_6_10A_height_from_a_triangle_area` |  | prompt | `A triangular plate has area ${{A}}$ square centimetres and base ${{b}}$ centimetres. What is its height?` | `A triangular plate has area ${{A}}$ square centimeters and base ${{b}}$ centimeters. What is its height?` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `The height is ${{answer}}$ centimetres.` | `The height is ${{answer}}$ centimeters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A triangular plate has area ${{A}}$ square centimetres and base ${{b}}$ centimetres. What is its height?` | `A triangular plate has area ${{A}}$ square centimeters and base ${{b}}$ centimeters. What is its height?` |  |
| `mm_asvab_mk_6_8B_parallelogram_cut_into_a_rectangle` |  | choices › choice-b › label | `A square with the same distance round the outside.` | `A square with the same distance around the outside.` | the same change as its sister questions |
| `mm_asvab_mk_6_8B_why_a_triangle_is_half` |  | choices › choice-b › label | `The distance round the outside is halved.` | `The distance around the outside is halved.` | the same change as its sister questions |
| `mm_asvab_mk_6_8B_area_of_one_of_the_two_triangles` |  | solutionReview › reasoning | `…square centimetres.", "The …` | `…square centimeters.", "The …` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `One piece covers ${{answer}}$ square centimetres.` | `One piece covers ${{answer}}$ square centimeters.` |  |
| `mm_asvab_mk_6_7B_evaluating_rather_than_solving` | M192 | solutionReview › reasoning | `…\\times {{v}} = {{a}}{{v}}$ is worked out first.", …` | `…\\times {{v}} = {{prod}}$ comes first.", …` | explanation wrong |
|  |  | generator › derived › prod | `(none)` | `a*v` |  |
| `mm_asvab_mk_6_7C_where_two_plans_agree` | the tag alone | solutionReview › reasoning | `["Each hour Plan A gains $\\$1$ times ${{a}} - 1$ on Plan B.", "Closing the $\\${{b}}$ head start therefore takes ${{answer…` | `["Plan A costs $\\${{more}}$ more each hour, and Plan B starts $\\${{b}}$ higher.", "${{b}} \\div {{more}} = {{answer}}$, so they agree at ${{answer…` | teks tag; explanation unclear |
|  |  | generator › derived › more | `(none)` | `a-1` |  |
| `mm_asvab_mk_6_8C_equation_for_a_rectangle_width` |  | attemptFeedback | `["Adding the sides measures the way round, not the area."]` | `["Adding the sides measures the distance around, not the area."]` | the same change as its sister questions |
| `mm_asvab_mk_6_8C_equation_for_a_box_height` |  | prompt | `…${{w}}$ centimetres and holds ${{V}}$ cubic centimetres. Which e…` | `…${{w}}$ centimeters and holds ${{V}}$ cubic centimeters. Which e…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…square centimetres.", "Each centimetre of height…` | `…square centimeters.", "Each centimeter of height…` |  |
|  |  | supportHints | `["What does one centimetre of height contribute?"]` | `["What does one centimeter of height contribute?"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…${{w}}$ centimetres and holds ${{V}}$ cubic centimetres. Which e…` | `…${{w}}$ centimeters and holds ${{V}}$ cubic centimeters. Which e…` |  |
| `mm_asvab_mk_6_8D_area_reported_in_the_wrong_unit` |  | prompt | `A student gives the volume of a crate as ${{V}}$ square centimetres. What is wrong?` | `A student gives the volume of a crate as ${{V}}$ square centimeters. What is wrong?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…gives cubic centimetres, not squ…` | `…gives cubic centimeters, not squ…` |  |
|  |  | solutionReview › answerSummary | `It should be ${{V}}$ cubic centimetres.` | `It should be ${{V}}$ cubic centimeters.` |  |
|  |  | choices › choice-b › label | `Volume fills space in three directions, so the unit is cubic centimetres.` | `Volume fills space in three directions, so the unit is cubic centimeters.` |  |
|  |  | choices › choice-c › label | `The unit should be plain centimetres, because it is a measurement.` | `The unit should be plain centimeters, because it is a measurement.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student gives the volume of a crate as ${{V}}$ square centimetres. What is wrong?` | `A student gives the volume of a crate as ${{V}}$ square centimeters. What is wrong?` |  |
| `mm_asvab_mk_7_2_whole_numbers_inside_integers` |  | solutionReview › headline | `The whole numbers sit inside the integers, not the other way round.` | `The whole numbers sit inside the integers, not the other way around.` | the same change as its sister questions |
| `mm_asvab_mk_7_3A_difference_of_two_decimals` | M217 | solutionReview › reasoning | `["Line the points up and subtract: ${{p}} - {{q}} = {{p}}$ minus ${{q}}$ in tenths.", "That gives ${{answe…` | `["Count in tenths: ${{x}}$ is ${{p}}$ tenths, and ${{y}}$ is ${{q}}$ tenths.", "${{p}} - {{q}}$ tenths is ${{answe…` | explanation unclear |
| `mm_asvab_mk_7_4A_drive_time_after_a_rest` |  | prompt | `A depot is open ${{rest}}$ hours a day. How long does a ${{d}}$ km drive at ${{r}}$ km an hour take?` | `A depot is open ${{rest}}$ hours a day. At ${{r}}$ km an hour, how long does a drive of ${{d}}$ km take?` | the same change as its sister questions |
|  |  | attemptFeedback | `["The distance in kilometres is not a number of hours."]` | `["The distance in kilometers is not a number of hours."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A depot is open ${{rest}}$ hours a day. How long does a ${{d}}$ km drive at ${{r}}$ km an hour take?` | `A depot is open ${{rest}}$ hours a day. At ${{r}}$ km an hour, how long does a drive of ${{d}}$ km take?` |  |
| `mm_asvab_mk_7_5A_right_angles_are_not_enough` |  | solutionReview › reasoning | `…sufficient.", "A ${{a}}$ by ${{ka}}$ rectangle is a different shape from a ${{a}}$ by ${{wide}}$ one, though b…` | `…sufficient.", "A rectangle ${{a}}$ by ${{ka}}$ is a different shape from one ${{a}}$ by ${{wide}}$, though b…` | the same change as its sister questions |
|  |  | choices › choice-d › label | `…one ratio, and a ${{a}}$ by ${{ka}}$ rectangle does not match a ${{a}}$ by ${{wide}}$ one.` | `…one ratio, and a rectangle ${{a}}$ by ${{ka}}$ does not match one ${{a}}$ by ${{wide}}$.` |  |
| `mm_asvab_mk_7_5B_what_pi_measures` |  | solutionReview › reasoning | `…diameters laid round a circle of diameter ${{d}}$ reach ${{around}}$ cm, a little short of the way round.", "…` | `…diameters laid around a circle of diameter ${{d}}$ reach ${{around}}$ cm, a little short of the distance around.", "…` | the same change as its sister questions |
| `mm_asvab_mk_7_5B_what_the_quotient_comes_to` |  | solutionReview › reasoning | `…${{c}}$ is the way round.", "The way round divi…` | `…${{c}}$ is the distance around.", "The distance around divi…` | the same change as its sister questions |
| `mm_asvab_mk_7_5B_circumference_of_a_pipe` | M197 | prompt | `Two pipes have diameters ${{d}}$ and ${{d2}}$ cm. What is the distance round the first?` | `Two pipes have diameters ${{d}}$ and ${{d2}}$ cm. What is the distance around the first?` | explanation wrong |
|  |  | solutionReview › reasoning | `["The way round is $\\pi$ times the diameter.", "For the first pipe that is ${{d}}\\pi$ cm."]` | `["The distance around is $\\pi$ times the diameter.", "For the first pipe that is ${{d}}\\pi$ cm."]` |  |
|  |  | attemptFeedback | `["That belongs to the second pipe."]` | `["Multiply the diameter of the first pipe by $\\pi$."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `Two pipes have diameters ${{d}}$ and ${{d2}}$ cm. What is the distance round the first?` | `Two pipes have diameters ${{d}}$ and ${{d2}}$ cm. What is the distance around the first?` |  |
| `mm_asvab_mk_7_5B_pi_against_the_radius` |  | solutionReview › reasoning | `…${{d}}$ cm and a way round of a…` | `…${{d}}$ cm and a distance around of a…` | the same change as its sister questions |
| `mm_asvab_mk_7_5C_actual_length_from_a_drawing` | M197 | solutionReview › reasoning | `["Each drawn centimetre stands for ${{s}}$ m.", "${{c}}$ cm therefore stands for ${{answer}}$ m."]` | `["Each drawn centimeter stands for ${{s}}$ m.", "${{c}}$ cm therefore stands for ${{answer}}$ m."]` | explanation wrong |
|  |  | attemptFeedback | `["That is the door, not the wall."]` | `["Use the measurement of the wall, not the door, and multiply by the scale."]` |  |
|  |  | supportHints | `["What does one centimetre on the drawing stand for?"]` | `["What does one centimeter on the drawing stand for?"]` |  |
| `mm_asvab_mk_7_5C_map_distance_from_a_real_one` |  | solutionReview › reasoning | `["Every ${{s}}$ km of ground takes one centimetre on the map.", "${{d}} \\div {{s}} = {{answer}}$ cm."]` | `["Every ${{s}}$ km of ground takes one centimeter on the map.", "${{d}} \\div {{s}} = {{answer}}$ cm."]` | the same change as its sister questions |
|  |  | attemptFeedback | `["The real distance in kilometres is not a length on the map."]` | `["The real distance in kilometers is not a length on the map."]` |  |
| `mm_asvab_mk_7_5C_row_drawn_to_the_wrong_scale` |  | solutionReview › reasoning | `["Every other row divides out to ${{s}}$ m per centimetre.", "${{bad}} \\div {{c3}}$ does not."]` | `["Every other row divides out to ${{s}}$ m per centimeter.", "${{bad}} \\div {{c3}}$ does not."]` | the same change as its sister questions |
| `mm_asvab_mk_7_5C_doubling_lengths_and_area` | M178 | solutionReview › reasoning | `["A ${{a}}$ by ${{b}}$ rectangle covers ${…` | `["A rectangle ${{a}}$ by ${{b}}$ covers ${…` | ambiguous |
| `mm_asvab_mk_7_7_what_the_constant_stands_for` | the tag alone | prompt | `A hire costs $y = {{m}}x + {{b}}$ dollars for $x$ days. What does ${{b}}$ stand for?` | `A rental costs $y = {{m}}x + {{b}}$ dollars for $x$ days. What does ${{b}}$ stand for?` | wording or numbers |
|  |  | choices › choice-a › label | `The total cost of the hire.` | `The total cost of the rental.` |  |
|  |  | choices › choice-b › label | `The cost of one day of hire.` | `The cost of one day of rental.` |  |
|  |  | choices › choice-c › label | `A fixed charge that applies however many days the hire runs.` | `A fixed charge that applies however many days the rental lasts.` |  |
|  |  | choices › choice-d › label | `The number of days the hire may run.` | `The number of days the rental may last.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A hire costs $y = {{m}}x + {{b}}$ dollars for $x$ days. What does ${{b}}$ stand for?` | `A rental costs $y = {{m}}x + {{b}}$ dollars for $x$ days. What does ${{b}}$ stand for?` |  |
| `mm_asvab_mk_7_8A_volume_of_the_pyramid_inside` | M197 | attemptFeedback | `["That is the second pyramid, not the first."]` | `["Use the base of the first pyramid, and take one third."]` | explanation wrong |
| `mm_asvab_mk_7_8A_prism_from_a_known_pyramid` | M197 | attemptFeedback | `["That is the prism around the second pyramid, not the first."]` | `["Use the height of the first pyramid. The prism is its base times its height."]` | explanation wrong |
| `mm_asvab_mk_7_8B_extra_room_in_the_prism` | M197 | attemptFeedback | `["That is what the prism holds altogether."]` | `["Find what the matching prism holds, then subtract the first pyramid."]` | explanation wrong |
| `mm_asvab_mk_7_8C_what_the_wedges_make` |  | choices › choice-a › label | `Half the way round, by the radius.` | `Half the distance around, by the radius.` | the same change as its sister questions |
|  |  | choices › choice-b › label | `Half the way round, by the diameter.` | `Half the distance around, by the diameter.` |  |
|  |  | choices › choice-d › label | `The whole way round, by the radius.` | `The whole distance around, by the radius.` |  |
| `mm_asvab_mk_7_8C_area_from_the_near_rectangle` | M177, M197 | attemptFeedback | `["That expression measures a distance, not an area."]` | `["An area comes from multiplying two lengths together."]` | ambiguous; explanation wrong |
| `mm_asvab_mk_7_8C_area_of_a_disc` | M197 | attemptFeedback | `["That is the second disc."]` | `["Use the radius of the first disc, and square it."]` | explanation wrong |
| `mm_asvab_mk_7_8C_what_the_string_supports` |  | prompt | `A string laid round a can of diameter ${{d}}$ cm measures about ${{c}}$ cm. Which formula does that support?` | `A string laid around a can of diameter ${{d}}$ cm measures about ${{c}}$ cm. Which formula does that support?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…$\\pi$, so the way round is $…` | `…$\\pi$, so the distance around is $…` |  |
|  |  | ccmrFidelity › sourcePrompt | `A string laid round a can of diameter ${{d}}$ cm measures about ${{c}}$ cm. Which formula does that support?` | `A string laid around a can of diameter ${{d}}$ cm measures about ${{c}}$ cm. Which formula does that support?` |  |
| `mm_asvab_mk_7_9A_length_of_a_triangular_prism` |  | solutionReview › reasoning | `["Each centimetre of length adds another ${{B}}$ cubic cm.", "${{V}} \\div {{B}} = {{answer}}$ cm."]` | `["Each centimeter of length adds another ${{B}}$ cubic cm.", "${{V}} \\div {{B}} = {{answer}}$ cm."]` | the same change as its sister questions |
|  |  | supportHints | `["What does one centimetre of length contribute?"]` | `["What does one centimeter of length contribute?"]` |  |
| `mm_asvab_mk_7_9A_volume_of_a_rectangular_pyramid` | M197 | attemptFeedback | `["That is the prism, not the pyramid."]` | `["Multiply the base area by the height, then take one third."]` | explanation wrong |
| `mm_asvab_mk_7_9B_circumference_from_a_radius` | M197 | solutionReview › reasoning | `["The way round is $…` | `["The distance around is $…` | explanation wrong |
|  |  | attemptFeedback | `["That belongs to the second circle."]` | `["Use the first circle. Double its radius before multiplying by $\\pi$."]` |  |
| `mm_asvab_mk_7_9B_area_from_a_diameter` | M197 | attemptFeedback | `["That is the second disc."]` | `["Halve the diameter of the first disc, then square the radius."]` | explanation wrong |
| `mm_asvab_mk_7_9B_circumference_with_a_fraction_for_pi` | M197, None | prompt | `…cm. What is the first one round?` | `…cm. What is the distance around the first one?` | explanation wrong; wording or numbers |
|  |  | solutionReview › reasoning | `["The way round is $…` | `["The distance around is $…` |  |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ cm round.` | `It is ${{answer}}$ cm around.` |  |
|  |  | attemptFeedback | `["That is the second pipe, not the first."]` | `["Multiply the diameter of the first pipe by $\\frac{22}{7}$."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…cm. What is the first one round?` | `…cm. What is the distance around the first one?` |  |
| `mm_asvab_mk_7_9B_circumference_formula_used_for_area` |  | solutionReview › reasoning | `…measures a distance round the …` | `…measures a distance around the …` | the same change as its sister questions |
|  |  | choices › choice-d › label | `That is the way round; the area is ${{rsq}}\pi$ square cm.` | `That is the distance around; the area is ${{rsq}}\pi$ square cm.` |  |
| `mm_asvab_mk_7_9C_square_with_a_quarter_circle_removed` | M197 | attemptFeedback | `["That is the piece removed, not what remains."]` | `["Take the area of the quarter circle away from the area of the square."]` | explanation wrong |
| `mm_asvab_mk_7_9C_rectangle_with_a_notch_cut_out` | M197 | attemptFeedback | `["That is the second sheet, which has no notch cut from it."]` | `["Find the area of the first sheet, then take away the notch."]` | explanation wrong |
| `mm_asvab_mk_7_9C_adding_perimeters_instead_of_areas` | the tag alone | solutionReview › headline | `Distance round and region covered are different measurements.` | `Distance around and region covered are different measurements.` | wording or numbers |
|  |  | solutionReview › reasoning | `["An ${{a}}$ by ${{b}}$ rectangle has a per…` | `["A rectangle ${{a}}$ cm by ${{b}}$ cm has a per…` |  |
| `mm_asvab_mk_7_9D_lateral_surface_of_a_box` | M197 | solutionReview › headline | `Lateral surface is the way round the base times the height.` | `Lateral surface is the distance around the base times the height.` | explanation wrong |
|  |  | attemptFeedback | `["That total includes the top and the bottom."]` | `["Count only the four sides, not the top or the bottom."]` |  |
| `mm_asvab_mk_7_9D_surface_of_a_square_pyramid` | the tag alone | solutionReview › reasoning | `["The base covers $s^2$, which is ${{base}}$ when $s = {{s}}$.", "Each of the four triangles covers $\\frac{sl}{2}$, so together they cover $2sl$, or ${{sides}}$."]` | `["The square base covers $s^2$, and each triangle covers $\\frac{sl}{2}$.", "Four triangles cover $2sl$. With $s = {{s}}$ and $l = {{l}}$ that is ${{base}} + {{sides}} = {{total}}$."]` | explanation unclear |
| `mm_asvab_mk_7_9D_doubling_the_lateral_surface` | M178 | solutionReview › headline | `One trip round the base covers every wall exactly once.` | `One trip around the base covers every wall exactly once.` | ambiguous |
|  |  | solutionReview › reasoning | `["Going once round the …` | `["Going once around the …` |  |
| `mm_asvab_mk_7_10A_equation_for_a_fee_plus_a_rate` | the tag alone | prompt | `A hire costs $\${{b}}$ plus $\${{m}}$ a day. Which equation gives the days $x$ for a total of $\${{t}}$?` | `A rental costs $\${{b}}$ plus $\${{m}}$ a day. Which equation gives the days $x$ for a total of $\${{t}}$?` | wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A hire costs $\${{b}}$ plus $\${{m}}$ a day. Which equation gives the days $x$ for a total of $\${{t}}$?` | `A rental costs $\${{b}}$ plus $\${{m}}$ a day. Which equation gives the days $x$ for a total of $\${{t}}$?` |  |
| `mm_asvab_mk_7_10A_equation_from_a_perimeter` |  | attemptFeedback | `["One length and one width cover only half the way round."]` | `["One length and one width cover only half the distance around."]` | the same change as its sister questions |
| `mm_asvab_mk_7_10B_where_the_single_dot_sits` | the tag alone | solutionReview › headline | `Undo the addition first, then the multiplication.` | `Undo the subtraction first, then the multiplication.` | explanation wrong |
| `mm_asvab_mk_7_10B_which_values_a_two_step_shades` | the tag alone | prompt | `Which values does ${{m}}x \le {{t}}$ shade?` | `Which values does ${{m}}x + {{b}} \le {{t}}$ shade?` | teks tag |
|  |  | solutionReview › reasoning | `["Dividing both sides by ${{m}}…` | `["Subtracting ${{b}}$ gives ${{m}}x \\le {{left}}$. Dividing by ${{m}}…` |  |
|  |  | supportHints | `["Divide before deciding what is shaded."]` | `["Solve the inequality before deciding what is shaded."]` |  |
|  |  | generator › parameters › b | `(none)` | `{"type": "int", "min": 2, "max": 20}` |  |
|  |  | generator › derived › t | `m*v` | `m*v+b` |  |
|  |  | generator › derived › below | `v-1` | `(none)` |  |
| | | 2 more places | | | the same change |
| `mm_asvab_mk_7_11A_rate_from_two_recorded_costs` | the tag alone | prompt | `A hire has a fixed fee and a daily rate. What is the daily rate?` | `A rental has a fixed fee and a daily rate. What is the daily rate?` | wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A hire has a fixed fee and a daily rate. What is the daily rate?` | `A rental has a fixed fee and a daily rate. What is the daily rate?` |  |
| `mm_asvab_mk_7_11B_substituting_into_a_two_step_difference` |  | attemptFeedback | `["Subtracting the other way round flips the sign."]` | `["Subtracting the other way around flips the sign."]` | the same change as its sister questions |
| `mm_asvab_mk_7_11B_does_the_load_fit` |  | prompt | `A shelf holds at most ${{t}}$ kg. Do ${{v}}$ boxes of ${{m}}$ kg on a ${{b}}$ kg pallet fit?` | `A shelf holds at most ${{t}}$ kg. Do ${{v}}$ boxes of ${{m}}$ kg on a pallet of ${{b}}$ kg fit?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A shelf holds at most ${{t}}$ kg. Do ${{v}}$ boxes of ${{m}}$ kg on a ${{b}}$ kg pallet fit?` | `A shelf holds at most ${{t}}$ kg. Do ${{v}}$ boxes of ${{m}}$ kg on a pallet of ${{b}}$ kg fit?` |  |
| `mm_asvab_mk_7_11C_solving_for_x_in_a_supplementary_pair` | M197 | attemptFeedback | `["That is the whole angle, not the value of $x$."]` | `["The two angles add to $180^\\circ$. Find the whole angle first, then solve for $x$."]` | explanation wrong |
| `mm_asvab_mk_8_2A_every_real_is_rational` | M195 | solutionReview › reasoning | `…$\\sqrt{{{n}}}$ lies between ${{a}}$ and ${{next}}$ without being a ratio.", "The r…` | `…$\\sqrt{{{n}}}$ is real, but no fraction of whole numbers equals it.", "The r…` | explanation wrong |
| `mm_asvab_mk_8_2B_between_which_whole_numbers` | M218 | solutionReview › reasoning | `…\\times {{a}} = {{n}}$ minus ${{off}}$, so ${{a}}$ squared is just below ${{n}}$.", "${{next}}$ squared is above ${{n}}$, so the r…` | `…\\times {{a}} = {{sq}}$ is just below ${{n}}$.", "${{next}} \\times {{next}} = {{sq1}}$ is above it, so the r…` | explanation unclear |
|  |  | generator › derived › sq | `(none)` | `a*a` |  |
|  |  | generator › derived › sq1 | `(none)` | `(a+1)*(a+1)` |  |
| `mm_asvab_mk_8_2B_what_is_true_of_pi` |  | supportHints | `["What does the way round divided by the diameter come to?"]` | `["What does the distance around divided by the diameter come to?"]` | the same change as its sister questions |
| `mm_asvab_mk_8_2C_back_to_a_plain_number` | M197 | attemptFeedback | `["That is the second reading, not the first."]` | `["Use the first reading. Check how far the point moves, and which way."]` | explanation wrong |
| `mm_asvab_mk_8_3A_scale_factor_of_a_dilation` |  | prompt | `A dilation centred at the origin sends $({{x}}, {{y}})$ to $({{kx}}, {{ky}})$. What is the scale factor?` | `A dilation centered at the origin sends $({{x}}, {{y}})$ to $({{kx}}, {{ky}})$. What is the scale factor?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A dilation centred at the origin sends $({{x}}, {{y}})$ to $({{kx}}, {{ky}})$. What is the scale factor?` | `A dilation centered at the origin sends $({{x}}, {{y}})$ to $({{kx}}, {{ky}})$. What is the scale factor?` |  |
| `mm_asvab_mk_8_3A_areas_of_similar_shapes` | M197 | attemptFeedback | `["That is the second rectangle, which was not dilated."]` | `["Use the first rectangle. Both of its sides are multiplied by the factor."]` | explanation wrong |
| `mm_asvab_mk_8_3B_what_a_dilation_leaves_alone` |  | attemptFeedback | `["Every distance from the centre is multiplied by the factor."]` | `["Every distance from the center is multiplied by the factor."]` | the same change as its sister questions |
| `mm_asvab_mk_8_3B_perimeter_after_a_dilation` | M197 | attemptFeedback | `["That is the second panel, which was not dilated."]` | `["Use the first panel. Every side is multiplied by the factor."]` | explanation wrong |
| `mm_asvab_mk_8_3B_image_under_a_reduction` |  | solutionReview › reasoning | `…the shape towards the origi…` | `…the shape toward the origi…` | the same change as its sister questions |
| `mm_asvab_mk_8_3B_every_point_moves_the_same_distance` | M178 | solutionReview › reasoning | `…distance from the centre, so a lar…` | `…distance from the center, so a lar…` | ambiguous |
| `mm_asvab_mk_8_3C_what_a_fraction_below_one_does` |  | solutionReview › answerSummary | `It shrinks towards the origin.` | `It shrinks toward the origin.` | the same change as its sister questions |
|  |  | choices › choice-b › label | `Shrinks it towards the origin, keeping its shape.` | `Shrinks it toward the origin, keeping its shape.` |  |
| `mm_asvab_mk_8_3C_length_after_a_rational_dilation` | M220 | attemptFeedback | `["That is the second rod, which was not dilated."]` | `["Use the first rod, and multiply its length by the whole fraction."]` | explanation unclear |
| `mm_asvab_mk_8_3C_fraction_factor_read_as_an_enlargement` | the tag alone | prompt | `…${{q}}$ are both above one.…` | `…${{q}}$ are both whole numbers above one.…` | wording or numbers |
|  |  | generator › constraints | `[]` | `["q-drop>1"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…${{q}}$ are both above one.…` | `…${{q}}$ are both whole numbers above one.…` |  |
| `mm_asvab_mk_8_4A_steeper_looking_stretch` | the tag alone | choices › choice-b › label | `Slope can only be measured between neighbouring points.` | `Slope can only be measured between neighboring points.` | ambiguous; wording or numbers |
| `mm_asvab_mk_8_4B_cost_per_unit_from_a_point` | M220 | attemptFeedback | `["That is the cost of ${{w}}$ kg, not of one."]` | `["Divide the cost by the weight to get the cost of one kilogram."]` | explanation unclear |
| `mm_asvab_mk_8_4B_value_further_along_a_proportional_graph` | M220 | attemptFeedback | `["That belongs to the second graph."]` | `["Use the first graph, and find its value at $x = 1$."]` | explanation unclear |
| `mm_asvab_mk_8_4C_what_the_starting_value_means` | the tag alone | prompt | `A tank fills so that $y = {{m}}x + {{b}}$ litres after $x$ minutes. What does ${{b}}$ describe?` | `A tank fills so that $y = {{m}}x + {{b}}$ liters after $x$ minutes. What does ${{b}}$ describe?` | wording or numbers |
|  |  | solutionReview › reasoning | `…${{added}}$ litres and the …` | `…${{added}}$ liters and the …` |  |
|  |  | ccmrFidelity › sourcePrompt | `A tank fills so that $y = {{m}}x + {{b}}$ litres after $x$ minutes. What does ${{b}}$ describe?` | `A tank fills so that $y = {{m}}x + {{b}}$ liters after $x$ minutes. What does ${{b}}$ describe?` |  |
| `mm_asvab_mk_8_5A_equation_for_a_proportional_situation` | the tag alone | prompt | `Cable costs $\${{k}}$ a metre with no other charge. Which equation gives the cost $y$ of $x$ metres?` | `Cable costs $\${{k}}$ a meter with no other charge. Which equation gives the cost $y$ of $x$ meters?` | wording or numbers |
|  |  | solutionReview › reasoning | `["Each metre adds $\\${{k}}$ and nothing is charged on top.", "So ${{x}}$ metres cost $\\…` | `["Each meter adds $\\${{k}}$ and nothing is charged on top.", "So ${{x}}$ meters cost $\\…` |  |
|  |  | attemptFeedback | `["A constant term would be a charge that applies at zero metres."]` | `["A constant term would be a charge that applies at zero meters."]` |  |
|  |  | supportHints | `["Is there anything to pay before the first metre?"]` | `["Is there anything to pay before the first meter?"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `Cable costs $\${{k}}$ a metre with no other charge. Which equation gives the cost $y$ of $x$ metres?` | `Cable costs $\${{k}}$ a meter with no other charge. Which equation gives the cost $y$ of $x$ meters?` |  |
| `mm_asvab_mk_8_5A_value_from_the_constant` | M220, None | prompt | `Rope costs $\${{k}}$ a metre and chain $\${{other}}$ a metre. What do ${{x}}$ metres of rope cost?` | `Rope costs $\${{k}}$ a meter and chain $\${{other}}$ a meter. What do ${{x}}$ meters of rope cost?` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `["Each metre of rope costs $\\${{k}}$.", "${{x}}$ metres therefore cost $\\${{answer}}$."]` | `["Each meter of rope costs $\\${{k}}$.", "${{x}}$ meters therefore cost $\\${{answer}}$."]` |  |
|  |  | attemptFeedback | `["That total belongs to the chain."]` | `["Use the price of rope, and multiply it by the number of meters."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `Rope costs $\${{k}}$ a metre and chain $\${{other}}$ a metre. What do ${{x}}$ metres of rope cost?` | `Rope costs $\${{k}}$ a meter and chain $\${{other}}$ a meter. What do ${{x}}$ meters of rope cost?` |  |
| `mm_asvab_mk_8_5B_gap_between_two_plans` | the tag alone | solutionReview › answerSummary | `The first is $\${{answer}}$ more, whatever ${{x}}$ is.` | `The first is $\${{answer}}$ more after any number of months.` | wording or numbers |
|  |  | generator › derived › d_arithmeticSlip | `g-m` | `abs(g-m)` |  |
|  |  | generator › constraints | `["answer!=d_…` | `["g!=m", "g!=2*m", "m!=2*g", "answer!=d_…` |  |
| `mm_asvab_mk_8_5E_find_y_under_direct_variation` | M220 | attemptFeedback | `["That is the value at the first $x$, not the second."]` | `["Find $y$ for one unit of $x$, then multiply by ${{x2}}$."]` | explanation unclear |
| `mm_asvab_mk_8_5E_stretch_of_a_spring` | M220 | attemptFeedback | `["That is the second spring, which is a different spring."]` | `["Use the first spring. Find how far one kilogram stretches it."]` | explanation unclear |
| `mm_asvab_mk_8_5G_which_set_of_pairs_is_a_function` | M198 | solutionReview › reasoning | `…output.", "Only the first set uses ${{a}}$, ${{b}}$ and ${{c}}$ once each."]` | `…output.", "Only the set with inputs ${{a}}$, ${{b}}$ and ${{c}}$ uses each input once."]` | explanation wrong |
| `mm_asvab_mk_8_5H_which_situation_is_proportional` | M221, None | solutionReview › reasoning | `["${{x}}$ metres of cloth cost $\\${{plain}}$, and no metres cost not…` | `["${{x}}$ meters of cloth cost $\\${{plain}}$, and no meters cost not…` | wording or numbers |
|  |  | solutionReview › answerSummary | `The cloth by the metre.` | `The cloth by the meter.` |  |
|  |  | supportHints | `["What does each situation cost when the amount is zero?"]` | `["What is each one worth when the amount is zero?"]` |  |
|  |  | choices › choice-c › label | `A pool draining from $\${{b}}$ litres at ${{k}}$ litres a minute.` | `A pool draining from ${{b}}$ liters at ${{k}}$ liters a minute.` |  |
|  |  | choices › choice-d › label | `Cloth at $\${{k}}$ a metre with no other charge.` | `Cloth at $\${{k}}$ a meter with no other charge.` |  |
| `mm_asvab_mk_8_5H_which_situation_is_not_proportional` | the tag alone | choices › choice-a › label | `Wire at $\${{k}}$ a metre.` | `Wire at $\${{k}}$ a meter.` | wording or numbers |
|  |  | choices › choice-c › label | `Fuel at $\${{k}}$ a litre.` | `Fuel at $\${{k}}$ a liter.` |  |
| `mm_asvab_mk_8_5H_cost_of_a_proportional_service` | M220, None | prompt | `…$\${{k}}$ a metre and rope $\${{other}}$ a metre, both with no other charge. What do ${{x}}$ metres of wire …` | `…$\${{k}}$ a meter and rope $\${{other}}$ a meter, both with no other charge. What do ${{x}}$ meters of wire …` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `…length.", "${{x}}$ metres at $\\${…` | `…length.", "${{x}}$ meters at $\\${…` |  |
|  |  | attemptFeedback | `["That total is for the rope."]` | `["Use the price of wire, and multiply it by the number of meters."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{k}}$ a metre and rope $\${{other}}$ a metre, both with no other charge. What do ${{x}}$ metres of wire …` | `…$\${{k}}$ a meter and rope $\${{other}}$ a meter, both with no other charge. What do ${{x}}$ meters of wire …` |  |
| `mm_asvab_mk_8_5H_table_of_a_real_situation` | the tag alone | solutionReview › headline | `A flag fall makes a fare linear but not proportional.` | `A starting charge makes a fare linear but not proportional.` | wording or numbers |
|  |  | solutionReview › reasoning | `["Each extra kilometre adds $\\$…` | `["Each extra kilometer adds $\\$…` |  |
|  |  | attemptFeedback | `["A constant increase per kilometre is not the same as a constant quotient."]` | `["A constant increase per kilometer is not the same as a constant quotient."]` |  |
|  |  | supportHints | `["What would a trip of zero kilometres cost?"]` | `["What would a trip of zero kilometers cost?"]` |  |
| `mm_asvab_mk_8_5H_doubling_the_amount` | the tag alone | prompt | `…says a $\${{b}}$ callout plus $\${…` | `…says a $\${{b}}$ service charge plus $\${…` | ambiguous; wording or numbers |
|  |  | solutionReview › reasoning | `…$\\${{doubled}}$, so the callout is counte…` | `…$\\${{doubled}}$, so the service charge is counte…` |  |
|  |  | choices › choice-c › label | `It is proportional only when the callout is larger than the rate.` | `It is proportional only when the service charge is larger than the rate.` |  |
|  |  | choices › choice-d › label | `The hourly rate does change once the callout is paid.` | `The hourly rate does change once the service charge is paid.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…says a $\${{b}}$ callout plus $\${…` | `…says a $\${{b}}$ service charge plus $\${…` |  |
| `mm_asvab_mk_8_5I_rate_and_constant_swapped` |  | choices › choice-b › label | `That line crosses at ${{atZeroWrong}}$, not ${{atZeroRight}}$: the two numbers are the wrong way round.` | `That line crosses at ${{atZeroWrong}}$, not ${{atZeroRight}}$: the two numbers are the wrong way around.` | the same change as its sister questions |
| `mm_asvab_mk_8_6A_what_b_stands_for` |  | attemptFeedback | `["A distance round is a length, and a length times a height is an area."]` | `["A distance around is a length, and a length times a height is an area."]` | the same change as its sister questions |
|  |  | choices › choice-a › label | `The distance round the base.` | `The distance around the base.` |  |
| `mm_asvab_mk_8_6A_volume_from_base_and_height` | M220, None | solutionReview › reasoning | `["Each centimetre of height adds another ${{B}}$ cubic cm.", "Over ${{h}}$ cm that gives ${{answer}}$."]` | `["Each centimeter of height adds another ${{B}}$ cubic cm.", "Over ${{h}}$ cm that gives ${{answer}}$."]` | explanation unclear; wording or numbers |
|  |  | attemptFeedback | `["That is the second tank, and a base area is not a volume."]` | `["Use the first tank, and multiply its base area by its height."]` |  |
|  |  | supportHints | `["What does one centimetre of height contribute?"]` | `["What does one centimeter of height contribute?"]` |  |
| `mm_asvab_mk_8_6A_height_from_volume_and_base` | M220, None | solutionReview › reasoning | `["Each centimetre of height holds ${{B}}$ cubic cm.", "${{V}} \\div {{B}} = {{answer}}$ cm."]` | `["Each centimeter of height holds ${{B}}$ cubic cm.", "${{V}} \\div {{B}} = {{answer}}$ cm."]` | explanation unclear; wording or numbers |
|  |  | attemptFeedback | `["That is the second tank."]` | `["Divide the volume of the first tank by its base area."]` |  |
|  |  | supportHints | `["How much does one centimetre of height hold?"]` | `["How much does one centimeter of height hold?"]` |  |
| `mm_asvab_mk_8_6A_circumference_used_as_the_base` | the tag alone | prompt | `…puts the distance round the …` | `…puts the distance around the …` | ambiguous |
|  |  | choices › choice-a › label | `The distance round is right but should be halved first.` | `The distance around is right but should be halved first.` |  |
|  |  | choices › choice-c › label | `$B$ must be an area: ${{rsq}}\pi$, not the ${{twoR}}\pi$ round the outside.` | `$B$ must be an area: ${{rsq}}\pi$, not the ${{twoR}}\pi$ around the outside.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…puts the distance round the …` | `…puts the distance around the …` |  |
| `mm_asvab_mk_8_6B_volume_of_a_cone` | M220 | attemptFeedback | `["That is the cylinder, not the cone."]` | `["Use the radius of the first cone, and take one third of the cylinder."]` | explanation unclear |
| `mm_asvab_mk_8_6B_cylinder_from_a_known_cone` | M220 | attemptFeedback | `["That is the second cone."]` | `["Use the first cone. How many times would it fill the cylinder?"]` | explanation unclear |
| `mm_asvab_mk_8_6C_length_of_the_longest_side` | the tag alone | generator › derived › d_signError | `2*n*(n+d)-((n+d)*(n+d)-n*n)` | `abs(2*n*(n+d)-((n+d)*(n+d)-n*n))` | wording or numbers |
| `mm_asvab_mk_8_6C_adding_the_sides_instead` |  | supportHints | `["Compare the diagonal of a rectangle with going round two sides."]` | `["Compare the diagonal of a rectangle with going around two sides."]` | the same change as its sister questions |
| `mm_asvab_mk_8_7A_volume_of_a_cylinder` | M220 | attemptFeedback | `["That is the second drum."]` | `["Use the radius of the first drum, and square it."]` | explanation unclear |
| `mm_asvab_mk_8_7A_volume_of_a_sphere` | M219, M220 | solutionReview › reasoning | `…${{r}}$ cubed is $27t^3$ with $t = {{t}}$.", "Four thirds of that is ${{ans…` | `…${{r}}$ cubed is ${{cube}}$.", "Four thirds of ${{cube}}$ is ${{ans…` | explanation unclear |
|  |  | attemptFeedback | `["That is the second sphere."]` | `["Use the radius of the first sphere, and cube it before multiplying."]` |  |
|  |  | generator › derived › cube | `(none)` | `27*t*t*t` |  |
| `mm_asvab_mk_8_7A_height_of_a_drum` | M220, None | attemptFeedback | `["That is the second drum."]` | `["Divide the volume of the first drum by the area of its base."]` | explanation unclear; wording or numbers |
|  |  | supportHints | `["What does one centimetre of height hold?"]` | `["What does one centimeter of height hold?"]` |  |
| `mm_asvab_mk_8_7B_curved_surface_unrolled` | M179 | solutionReview › reasoning | `…"Its width is the way round the …` | `…"Its width is the distance around the …` | ambiguous |
|  |  | supportHints | `["What distance does one trip round the base cover?"]` | `["What distance does one trip around the base cover?"]` |  |
| `mm_asvab_mk_8_7B_lateral_surface_of_a_cylinder` | M201 | prompt | `Two tins stand ${{h}}$ cm tall, with radii ${{r}}$ and ${{r2}}$ cm. What is the label area round the first?` | `Two cans stand ${{h}}$ cm tall, with radii ${{r}}$ and ${{r2}}$ cm. What is the label area around the first?` | explanation wrong |
|  |  | solutionReview › headline | `Lateral surface is the way round times the height.` | `Lateral surface is the distance around times the height.` |  |
|  |  | solutionReview › reasoning | `["The label is a rectangle ${{answer}}\\pi$ wide when unrolled... more precisely $2\\pi r$ round by ${{h}}$ tall.", "That comes to ${{answer…` | `["Unrolled, the label is a rectangle $2 \\times {{r}}\\pi$ cm wide and ${{h}}$ cm tall.", "Its area is ${{answer…` |  |
|  |  | ccmrFidelity › sourcePrompt | `Two tins stand ${{h}}$ cm tall, with radii ${{r}}$ and ${{r2}}$ cm. What is the label area round the first?` | `Two cans stand ${{h}}$ cm tall, with radii ${{r}}$ and ${{r2}}$ cm. What is the label area around the first?` |  |
| `mm_asvab_mk_8_7B_total_surface_of_a_cylinder` |  | attemptFeedback | `["One end leaves the tin open at the top."]` | `["One end leaves the can open at the top."]` | the same change as its sister questions |
| `mm_asvab_mk_8_7B_lateral_surface_of_a_triangular_prism` | M220 | solutionReview › reasoning | `…three rectangles round the sides have widths ${{a}}$, ${{b}}$ and ${{c}}$, totalling ${{pe…` | `…three rectangles around the sides have widths ${{a}}$, ${{b}}$ and ${{c}}$, totaling ${{pe…` | explanation unclear |
|  |  | attemptFeedback | `["That is the second prism, which is a different length."]` | `["Add the three end sides, then multiply by the length of the first prism."]` |  |
| `mm_asvab_mk_8_7B_ends_left_out_of_the_total` | the tag alone | prompt | `For a closed tin of radiu…` | `For a closed can of radiu…` | ambiguous |
|  |  | solutionReview › reasoning | `…h$ is the label round the side, which is the lateral surface.", "A closed tin also has…` | `…h$ is the label around the side, which is the lateral surface.", "A closed can also has…` |  |
|  |  | supportHints | `["What does a tin have besides its side?"]` | `["What does a can have besides its side?"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `For a closed tin of radiu…` | `For a closed can of radiu…` |  |
| `mm_asvab_mk_8_7C_ladder_against_a_wall` |  | prompt | `A ${{c}}$ m ladder stands ${{a}}$ m out from a wall, beside a ${{other}}$ m pole. How high…` | `A ladder ${{c}}$ m long stands ${{a}}$ m out from a wall, beside a pole of ${{other}}$ m. How high…` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A ${{c}}$ m ladder stands ${{a}}$ m out from a wall, beside a ${{other}}$ m pole. How high…` | `A ladder ${{c}}$ m long stands ${{a}}$ m out from a wall, beside a pole of ${{other}}$ m. How high…` |  |
| `mm_asvab_mk_8_7C_diagonal_of_a_rectangle` | the tag alone | prompt | `…gate is ${{a}}$ cm by ${{b}}$ cm, and a brace of ${{other}}$ cm is to hand. How long is the gate diagonal?` | `…gate is ${{a}}$ inches by ${{b}}$ inches, and a spare brace is ${{other}}$ inches long. How long is the gate's diagonal?` | wording or numbers |
|  |  | solutionReview › reasoning | `…gives ${{answer}}$ cm."]` | `…gives ${{answer}}$ inches."]` |  |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ cm.` | `It is ${{answer}}$ inches.` |  |
|  |  | generator › derived › d_signError | `2*n*(n+d)-((n+d)*(n+d)-n*n)` | `abs(2*n*(n+d)-((n+d)*(n+d)-n*n))` |  |
|  |  | ccmrFidelity › sourcePrompt | `…gate is ${{a}}$ cm by ${{b}}$ cm, and a brace of ${{other}}$ cm is to hand. How long is the gate diagonal?` | `…gate is ${{a}}$ inches by ${{b}}$ inches, and a spare brace is ${{other}}$ inches long. How long is the gate's diagonal?` |  |
| `mm_asvab_mk_8_7C_does_the_converse_hold` | the tag alone | generator › constraints | `[]` | `["a+b>c"]` | explanation wrong |
| `mm_asvab_mk_8_7D_distance_between_two_points` | M220 | attemptFeedback | `["That is the second leg of the route."]` | `["Use the first leg only. How far does each coordinate move?"]` | explanation unclear |
| `mm_asvab_mk_8_7D_adding_the_two_moves` | the tag alone | choices › choice-d › label | `That measures going round the corner: ${{sum}}$ rather than the ${{dist}}$ straight across.` | `That measures going around the corner: ${{sum}}$ rather than the ${{dist}}$ straight across.` | ambiguous |
| `mm_asvab_mk_8_8A_inequality_with_both_sides` | the tag alone | generator › constraints | `[]` | `["drop>rise"]` | explanation unclear |
| `mm_asvab_mk_8_8A_unknown_collected_too_early` | M180, None | solutionReview › reasoning | `…has to state that plan cost in full before th…` | `…has to state the full cost of one plan before th…` | ambiguous; wording or numbers |
| `mm_asvab_mk_8_8C_cost_where_two_plans_meet` | M220 | attemptFeedback | `["That is Plan C, which never enters the comparison."]` | `["Find the month when A and B match, then the cost in that month."]` | explanation unclear |
| `mm_asvab_mk_8_8C_total_mass_on_a_pan` | M220, None | attemptFeedback | `["That is what one box weighs, not the whole pan."]` | `["Find one box first, then total everything on the left pan."]` | explanation unclear; ambiguous |
| `mm_asvab_mk_8_8C_cancelling_unequal_terms` |  | choices › choice-d › label | `The constants should have been cancelled first.` | `The constants should have been canceled first.` | the same change as its sister questions |
| `mm_asvab_mk_8_8D_exterior_angle_of_a_triangle` | M220 | attemptFeedback | `["That is the interior angle at that vertex, not the exterior one."]` | `["The exterior angle and the interior angle beside it add to $180^\\circ$."]` | explanation unclear |
| `mm_asvab_mk_8_8D_angles_on_a_transversal` | the tag alone | solutionReview › headline | `Corresponding angles match; co-interior angles make a straight line.` | `Corresponding angles match; same-side interior angles add to $180^\circ$.` | wording or numbers |
|  |  | solutionReview › reasoning | `…partner unchanged.", "A co-interior angle sits beside that partner on a straight line, so it makes up ${{supp}}$."]` | `…partner unchanged.", "Same-side interior angles add to $180^\\circ$, so each one is ${{supp}}^\\circ$."]` |  |
|  |  | supportHints | `["Which pairs are equal and which pairs add to a straight line?"]` | `["Which pairs are equal, and which pairs add to $180^\\circ$?"]` |  |
|  |  | choices › choice-c › label | `Each corresponding angle is ${{supp}}^\circ$, and each co-interior angle is ${{a}}^\circ$.` | `Each corresponding angle is ${{supp}}^\circ$, and each same-side interior angle is ${{a}}^\circ$.` |  |
|  |  | choices › choice-d › label | `Each corresponding angle is also ${{a}}^\circ$, and each co-interior angle is ${{supp}}^\circ$.` | `Each corresponding angle is also ${{a}}^\circ$, and each same-side interior angle is ${{supp}}^\circ$.` |  |
| `mm_asvab_mk_8_8D_two_matching_angles` | the tag alone | supportHints | `["What is each triangle third angle?"]` | `["What is each triangle's third angle?"]` | wording or numbers |
| `mm_asvab_mk_8_8D_corresponding_called_supplementary` | the tag alone | solutionReview › reasoning | `…$180^\\circ$ are the co-interior o…` | `…$180^\\circ$ are the same-side interior o…` | wording or numbers |
|  |  | supportHints | `["Which pair sits on a straight line together?"]` | `["Which pairs sit in matching positions?"]` |  |
| `mm_asvab_mk_8_9_what_the_crossing_point_means` | the tag alone | solutionReview › reasoning | `…line satisfies that line equation, so a poi…` | `…line satisfies the equation of that line, so a poi…` | ambiguous; wording or numbers |
| `mm_asvab_mk_8_9_verify_a_candidate_point` | the tag alone | generator › constraints | `[]` | `["b1-rise*v!=0"]` | wording or numbers |
| `mm_asvab_mk_8_9_where_the_two_lines_meet` | M220, None | attemptFeedback | `["That is where the first line meets the vertical axis."]` | `["Set the two right sides equal to find $x$, then find $y$."]` | explanation unclear; wording or numbers |
|  |  | generator › constraints | `["v!=y"]` | `["v!=y", "b2!=0"]` |  |
| `mm_asvab_mk_A_2B_slope_intercept_from_a_point` | the tag alone | generator › constraints | `["b!=y1", "b!=swapped", "swapped!=y1"]` | `["b!=y1", "b!=swapped", "swapped!=y1", "b!=0", "swapped!=0"]` | wording or numbers |
| `mm_asvab_mk_A_2B_signs_in_point_slope` |  | attemptFeedback | `["Expanding keeps the error rather than cancelling it."]` | `["Expanding keeps the error rather than canceling it."]` | the same change as its sister questions |
| `mm_asvab_mk_A_2C_coefficients_attached_to_the_wrong_variable` | the tag alone | solutionReview › reasoning | `…belongs with that item count.", "Swapping them charges table times to chairs and the other way round."]` | `…belongs with the count of that item.", "Swapping them charges table times to chairs and the other way around."]` | wording or numbers |
| `mm_asvab_mk_A_2D_variation_equation_from_a_point` | M220 | attemptFeedback | `["That rule happens to fit the given point, but it is not a direct variation."]` | `["A direct variation has the form $y = kx$, with nothing added."]` | explanation unclear |
| `mm_asvab_mk_A_2D_value_after_an_increase` | M220 | attemptFeedback | `["That is the load added by the extra minutes alone."]` | `["Count the whole time, from the start to the end of the extra minutes."]` | explanation unclear |
| `mm_asvab_mk_A_2D_constant_taken_upside_down` | the tag alone | solutionReview › reasoning | `…{{x1}}$ into the student rule give…` | `…{{x1}}$ into the wrong rule give…` | wording or numbers |
|  |  | attemptFeedback | `["Using both numbers is not enough; they have to be the right way round."]` | `["Using both numbers is not enough; they have to be the right way around."]` |  |
|  |  | supportHints | `["Put the given $x$ into the student rule and see what comes out."]` | `["Put the given $x$ into the wrong rule and see what comes out."]` |  |
| `mm_asvab_mk_A_2E_parallel_through_a_point` | the tag alone | generator › constraints | `["b!=c", "c!=m", "wrongB!=c"]` | `["b!=c", "c!=m", "wrongB!=c", "b!=0"]` | wording or numbers |
| `mm_asvab_mk_A_2E_which_line_is_parallel` | M220 | attemptFeedback | `["That is the given line itself, not a line parallel to it."]` | `["Keep the slope the same, and make sure it is a different line."]` | explanation unclear |
| `mm_asvab_mk_A_2F_perpendicular_slope_from_standard_form` | M220 | attemptFeedback | `["That is the slope of the given line itself, not the perpendicular one."]` | `["Find the slope of the given line, then flip it and change its sign."]` | explanation unclear |
| `mm_asvab_mk_A_2G_equation_of_a_horizontal_line` | M220 | attemptFeedback | `["That equation fixes $x$, which draws a vertical line."]` | `["On a horizontal line, every point has the same $y$-value."]` | explanation unclear |
| `mm_asvab_mk_A_2G_line_midway_between_two_verticals` | M220 | attemptFeedback | `["That is the gap between the rails, not the position of the middle one."]` | `["Add the two positions, then divide by $2$."]` | explanation unclear |
| `mm_asvab_mk_A_2I_system_from_a_count_and_a_total` | M96, None | prompt | `A canteen sold ${{n…` | `A cafeteria sold ${{n…` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A canteen sold ${{n…` | `A cafeteria sold ${{n…` |  |
| `mm_asvab_mk_A_3A_hourly_rate_from_point_slope_form` | M220 | attemptFeedback | `["That is one recorded bill, not the rate at which it grows."]` | `["The rate is the number that multiplies the part with $x$."]` | explanation unclear |
| `mm_asvab_mk_A_3A_slope_when_solved_for_x` | M220 | attemptFeedback | `["That is how much $x$ changes per unit of $y$, which is the other way round."]` | `["Slope is the change in $y$ for each unit of $x$. Solve for $y$ first."]` | explanation unclear |
| `mm_asvab_mk_A_3C_zero_of_a_linear_function` | M220 | attemptFeedback | `["That is the constant in the rule, not the input that cancels it."]` | `["Set the rule equal to $0$ and solve for $x$."]` | explanation unclear |
| `mm_asvab_mk_A_3C_what_the_horizontal_crossing_stands_for` | the tag alone | prompt | `…{{b}} - {{m}}x$ litres after $x…` | `…{{b}} - {{m}}x$ liters after $x…` | wording or numbers |
|  |  | solutionReview › reasoning | `…where $y$, the litres held, is…` | `…where $y$, the liters held, is…` |  |
|  |  | choices › choice-b › label | `The tank holds ${{b}}$ litres at the start.` | `The tank holds ${{b}}$ liters at the start.` |  |
|  |  | choices › choice-c › label | `The tank loses ${{m}}$ litres every minute.` | `The tank loses ${{m}}$ liters every minute.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…{{b}} - {{m}}x$ litres after $x…` | `…{{b}} - {{m}}x$ liters after $x…` |  |
| `mm_asvab_mk_A_3F_about_when_two_plans_cost_the_same` | M204, M220 | attemptFeedback | `["That is the monthly difference, not the number of months it takes."]` | `["Divide the gap between the starting fees by the monthly difference."]` | explanation wrong; explanation unclear |
|  |  | generator › parameters › gain › min | `2` | `3` |  |
|  |  | generator › parameters › whole › max | `9` | `10` |  |
| `mm_asvab_mk_A_5B_direction_kept_after_a_negative_divide` | the tag alone | supportHints | `["Test a value that the student answer allows in the original inequality."]` | `["Test a value that the wrong answer allows in the original inequality."]` | wording or numbers |
| `mm_asvab_mk_A_5C_how_many_of_the_cheaper_ticket` | M220, None | attemptFeedback | `["That is how many of the other kind were bought."]` | `["Check which ticket the question asks about: the $\\${{b}}$ one."]` | explanation unclear; wording or numbers |
|  |  | supportHints | `["What would the whole group cost at the dearer price?"]` | `["What would the whole group cost at the higher price?"]` |  |
| `mm_asvab_mk_A_6A_domain_of_a_quadratic_rule` |  | choices › choice-c › label | `Only the numbers from ${{c}}$ upwards, where the rule starts.` | `Only the numbers from ${{c}}$ upward, where the rule starts.` | the same change as its sister questions |
| `mm_asvab_mk_A_6A_range_above_a_known_minimum` | M220 | prompt | `A quadratic opens upwards and its least value is ${{k}}$. What is its range?` | `A quadratic opens upward and its least value is ${{k}}$. What is its range?` | explanation unclear |
|  |  | solutionReview › reasoning | `["Opening upwards means the…` | `["Opening upward means the…` |  |
|  |  | solutionReview › answerSummary | `Every number from ${{k}}$ upwards.` | `Every number from ${{k}}$ upward.` |  |
|  |  | attemptFeedback | `["That range belongs to a parabola opening downwards from a maximum."]` | `["The curve opens upward, so no output is below the least value."]` |  |
|  |  | choices › choice-b › label | `Every number from ${{negK}}$ upwards.` | `Every number from ${{negK}}$ upward.` |  |
|  |  | choices › choice-d › label | `Every number from ${{k}}$ upwards.` | `Every number from ${{k}}$ upward.` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_mk_A_6A_range_below_a_known_maximum` |  | choices › choice-d › label | `Every number from ${{k}}$ upwards.` | `Every number from ${{k}}$ upward.` | the same change as its sister questions |
| `mm_asvab_mk_A_6A_domain_given_in_place_of_the_range` |  | solutionReview › answerSummary | `The range is every number from ${{k}}$ upwards.` | `The range is every number from ${{k}}$ upward.` | the same change as its sister questions |
|  |  | attemptFeedback | `["Carrying on forever sideways does not mean carrying on forever downwards."]` | `["Carrying on forever sideways does not mean carrying on forever downward."]` |  |
| `mm_asvab_mk_A_7A_vertex_read_from_symmetric_values` | M220, None | solutionReview › reasoning | `…row at that centre, $({{h}},…` | `…row at that center, $({{h}},…` | explanation unclear; wording or numbers |
|  |  | attemptFeedback | `["That row is one step from the centre, so it is not the turning point."]` | `["Find the row with equal outputs on both sides of it."]` |  |
| `mm_asvab_mk_A_7B_which_rule_has_these_zeros` | M220, None | prompt | `A projectile is at ground level after ${{r}}$ and ${{s}}$ seconds. Which rule gives its height?` | `A ball is thrown from the ground at ${{r}}$ seconds and lands at ${{s}}$ seconds. Which rule gives its height?` | explanation unclear; wording or numbers |
|  |  | attemptFeedback | `["That rule is at ground level at $0$ and ${{gap}}$ seconds, not at the two times given."]` | `["The height must be $0$ at both of the given times."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A projectile is at ground level after ${{r}}$ and ${{s}}$ seconds. Which rule gives its height?` | `A ball is thrown from the ground at ${{r}}$ seconds and lands at ${{s}}$ seconds. Which rule gives its height?` |  |
| `mm_asvab_mk_A_7B_zeros_read_straight_out_of_the_brackets` |  | choices › choice-d › label | `Both signs are the wrong way round: the zeros are ${{r}}$ and ${{negS}}$.` | `Both signs are the wrong way around: the zeros are ${{r}}$ and ${{negS}}$.` | the same change as its sister questions |
| `mm_asvab_mk_A_8A_solve_by_taking_square_roots` | M220 | attemptFeedback | `["That is one of the two solutions, but not both of them."]` | `["Two numbers square to ${{sq}}$, one positive and one negative."]` | explanation unclear |
| `mm_asvab_mk_A_8A_when_a_projectile_lands` | M220, None | prompt | `A stone thrown from ground level has height $h = {{v}}t - {{a}}t^2$ metres. After ho…` | `A toy rocket leaves the ground, and its height is $h = {{v}}t - {{a}}t^2$ feet. After ho…` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `…{{a}}t) = 0$.", "The stone is at gro…` | `…{{a}}t) = 0$.", "The rocket is at gro…` |  |
|  |  | attemptFeedback | `["That is when the stone is highest, which is halfway through the flight."]` | `["The rocket lands when its height is $0$ again, after the start."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A stone thrown from ground level has height $h = {{v}}t - {{a}}t^2$ metres. After ho…` | `A toy rocket leaves the ground, and its height is $h = {{v}}t - {{a}}t^2$ feet. After ho…` |  |
| `mm_asvab_mk_A_8A_completing_the_square` | the tag alone | generator › constraints | `["c!=hsq", "k!=wrongK", "h!=c"]` | `["c!=hsq", "k!=wrongK", "h!=c", "wrongK!=0"]` | wording or numbers |
| `mm_asvab_mk_A_10A_add_two_quadratics` | the tag alone | choices › choice-b › label | `${{da}}x^2 + {{db}}x + {{dc}}$` | `${{da\|coef}}x^2 + {{db\|coef}}x + {{dc}}$` | wording or numbers |
| `mm_asvab_mk_A_10A_subtract_a_quadratic` | the tag alone | solutionReview › reasoning | `…that leaves ${{ga}}x^2 + {{gb}}x + {{gc…` | `…that leaves ${{ga\|coef}}x^2 + {{gb\|coef}}x + {{gc…` | wording or numbers |
|  |  | solutionReview › answerSummary | `It is ${{ga}}x^2 + {{gb}}x + {{gc}}$.` | `It is ${{ga\|coef}}x^2 + {{gb\|coef}}x + {{gc}}$.` |  |
|  |  | choices › choice-b › label | `${{ha}}x^2 + {{hb}}x + {{hc}}$` | `${{ha\|coef}}x^2 + {{hb}}x + {{hc}}$` |  |
|  |  | choices › choice-c › label | `${{ra}}x^2 + {{rb}}x + {{rc}}$` | `${{ra\|coef}}x^2 {{rb\|xterm}} {{rc\|signed}}$` |  |
|  |  | choices › choice-d › label | `${{ga}}x^2 + {{gb}}x + {{gc}}$` | `${{ga\|coef}}x^2 + {{gb\|coef}}x + {{gc}}$` |  |
| `mm_asvab_mk_A_10A_perimeter_of_an_algebraic_rectangle` |  | attemptFeedback | `["That adds one of each side, which is half the way round."]` | `["That adds one of each side, which is half the distance around."]` | the same change as its sister questions |
| `mm_asvab_mk_A_10A_the_polynomial_that_completes_a_sum` | M220 | attemptFeedback | `["That is the total itself, which would double what is already there."]` | `["Subtract the polynomial you start with from the total, term by term."]` | explanation unclear |
| `mm_asvab_mk_A_10B_area_of_a_rectangle_with_algebraic_sides` |  | attemptFeedback | `["Adding the sides gives a distance round the shape, not the space inside it."]` | `["Adding the sides gives a distance around the shape, not the space inside it."]` | the same change as its sister questions |
| `mm_asvab_mk_A_10C_divide_a_quadratic_by_a_binomial` | M220 | attemptFeedback | `["That is the divisor itself, not what is left after dividing by it."]` | `["Factor the quadratic, then cancel the factor you divide by."]` | explanation unclear |
| `mm_asvab_mk_A_10C_quotient_when_one_factor_is_known` | M220, None | prompt | `If $x^2 - {{diff}}x - {{product}} = (x + {{p}})(x - {{q}})$, what is it divided by $(x - {{q}})$?` | `If $x^2 - {{diff\|coef}}x - {{product}} = (x + {{p}})(x - {{q}})$, what is it divided by $(x - {{q}})$?` | explanation unclear; wording or numbers |
|  |  | attemptFeedback | `["That is the factor being divided by, so it is the one that disappears."]` | `["The factor you divide by cancels. Which one is left?"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `If $x^2 - {{diff}}x - {{product}} = (x + {{p}})(x - {{q}})$, what is it divided by $(x - {{q}})$?` | `If $x^2 - {{diff\|coef}}x - {{product}} = (x + {{p}})(x - {{q}})$, what is it divided by $(x - {{q}})$?` |  |
| `mm_asvab_mk_A_10C_the_other_side_of_a_rectangle` | M220, None | attemptFeedback | `["That is the width again, and the two sides are different."]` | `["Length times width must give the area. Check by multiplying."]` | explanation unclear; wording or numbers |
|  |  | generator › constraints | `["b!=c", "a!=b", "b!=mid", "b!=last", "b!=ac"]` | `["b!=c", "a!=b", "b!=mid", "b!=last", "b!=ac", "mid!=last"]` |  |
| `mm_asvab_mk_A_10C_a_term_cancelled_instead_of_a_factor` |  | choices › choice-c › label | `Only whole factors may be cancelled: the top factors as $(x + {{p}})(x + {{q}})$, leaving $x + {{q}}$.` | `Only whole factors may be canceled: the top factors as $(x + {{p}})(x + {{q}})$, leaving $x + {{q}}$.` | the same change as its sister questions |
|  |  | choices › choice-d › label | `The cancelling is right but the ${{product}}$ should have gone too.` | `The canceling is right but the ${{product}}$ should have gone too.` |  |
| `mm_asvab_mk_A_10D_two_forms_agreeing_at_every_value` | the tag alone | choices › choice-d › label | `${{k}}{{a}}x + {{b}}$` | `${{ka}}x + {{b}}$` | wording or numbers |
| `mm_asvab_mk_A_10D_a_bill_written_two_ways` | the tag alone | prompt | `${{k}}$ people each buy a ticket at $\${{a}}$ and a programme at $\${{b}}$. Which expression is not the total?` | `${{k}}$ people each buy a ticket at $\${{a}}$ and a program at $\${{b}}$. Which expression is not the total?` | wording or numbers |
|  |  | solutionReview › reasoning | `…charges one programme for the w…` | `…charges one program for the w…` |  |
|  |  | supportHints | `["How many programmes are bought altogether?"]` | `["How many programs are bought altogether?"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `${{k}}$ people each buy a ticket at $\${{a}}$ and a programme at $\${{b}}$. Which expression is not the total?` | `${{k}}$ people each buy a ticket at $\${{a}}$ and a program at $\${{b}}$. Which expression is not the total?` |  |
| `mm_asvab_mk_A_10F_difference_of_squares_with_a_coefficient` | M220 | attemptFeedback | `["Those are the squares themselves, not their roots."]` | `["Each factor uses the square roots of ${{aSq}}$ and ${{bSq}}$."]` | explanation unclear |
| `mm_asvab_mk_A_11A_multiply_two_square_roots` | the tag alone | generator › derived › noRoot | `(none)` | `k*m*m` | wording or numbers |
|  |  | choices › choice-b › label | `${{outside}}{{m}}$` | `${{noRoot}}$` |  |
| `mm_asvab_mk_A_11A_adding_roots_that_match` | the tag alone | generator › derived › noRoot | `(none)` | `(p+q)*m` | wording or numbers |
|  |  | choices › choice-d › label | `${{total}}{{m}}$` | `${{noRoot}}$` |  |
| `mm_asvab_mk_A_11A_diagonal_of_a_rectangle` | M205 | generator › constraints | `["a!=b", "floor(sqrt(s))*floor(sqrt(s))!=s", "plainSum!=noRoot", "plainSum!=perim", "noRoot!=perim"]` | `["a!=b", "floor(sqrt(s))*floor(sqrt(s))!=s", "s!=20", "plainSum!=noRoot", "plainSum!=perim", "noRoot!=perim"]` | explanation wrong |
| `mm_asvab_mk_A_11A_a_root_split_across_a_sum` | the tag alone | supportHints | `["Square the student answer and compare it with ${{total}}$."]` | `["Square ${{split}}$ and compare it with ${{total}}$."]` | wording or numbers |
| `mm_asvab_mk_A_11B_multiply_and_divide_powers` |  | generator › constraints | `["a!=b", "e!=mult", "e!=added", "e!=prod", "mult!=added", "added!=prod"]` | `["a!=b", "e!=mult", "e!=added", "e!=prod", "mult!=added", "added!=prod", "e>1", "mult>1"]` | the same change as its sister questions |
| `mm_asvab_mk_A_11B_a_radical_as_a_rational_exponent` | the tag alone | supportHints | `["What power is a ${{n}}$th root equal to?"]` | `["What power of $x$ is the same as $\\sqrt[{{n}}]{x}$?"]` | wording or numbers |
|  |  | generator › parameters › n › min | `2` | `3` |  |
|  |  | generator › constraints | `["m!=n"]` | `["m!=n", "gcd(m,n)==1"]` |  |
| `mm_asvab_mk_A_12A_which_set_of_pairs_is_a_function` | M198 | solutionReview › reasoning | `…repeated.", "Only the first set has three different first coordinates."]` | `…repeated.", "Only the set with first coordinates ${{a}}$, ${{a2}}$ and ${{a3}}$ repeats none."]` | explanation wrong |
| `mm_asvab_mk_A_12A_a_relation_described_in_words` | the tag alone | prompt | `…to exactly one pupil, and some pupils have two. Is locker to pupil a functio…` | `…to exactly one student, and some students have two. Is locker to student a functio…` | wording or numbers |
|  |  | solutionReview › reasoning | `…from locker to pupil, each locker has exactly one destination.", "Two lockers sharing a pupil is a repe…` | `…from locker to student, each locker has exactly one destination.", "Two lockers sharing a student is a repe…` |  |
|  |  | supportHints | `["Which way round is the relation being read?"]` | `["Which distance around is the relation being read?"]` |  |
|  |  | choices › choice-a › label | `Yes: each locker leads to one pupil, which is all a function needs.` | `Yes: each locker leads to one student, which is all a function needs.` |  |
|  |  | choices › choice-b › label | `No, because there are more lockers than pupils.` | `No, because there are more lockers than students.` |  |
|  |  | choices › choice-c › label | `Yes, but only if every pupil has exactly one locker.` | `Yes, but only if every student has exactly one locker.` |  |
| | | 2 more places | | | the same change |
| `mm_asvab_mk_A_12B_read_a_function_value_from_a_table` | M220 | attemptFeedback | `["That is the input itself, not what the function gives back."]` | `["Find ${{v}}$ in the input column, then read the output beside it."]` | explanation unclear |
| `mm_asvab_mk_A_12B_a_charge_worked_out_from_a_rule` | the tag alone | prompt | `A hire costs $C(d) = {{a}}d + {{b}}$ dollars for $d$ days. What does a hire of ${{v}}$ days cost?` | `A rental costs $C(d) = {{a}}d + {{b}}$ dollars for $d$ days. What does a rental of ${{v}}$ days cost?` | wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A hire costs $C(d) = {{a}}d + {{b}}$ dollars for $d$ days. What does a hire of ${{v}}$ days cost?` | `A rental costs $C(d) = {{a}}d + {{b}}$ dollars for $d$ days. What does a rental of ${{v}}$ days cost?` |  |
| `mm_asvab_mk_A2_4D_vertex_found_by_completing_the_square` | M220 | attemptFeedback | `["That is the constant of the original form, not the height at the turning point."]` | `["Complete the square first. The number left over gives the height of the vertex."]` | explanation unclear |
|  |  | generator › constraints | `["h!=k", "h!=c", "k!=c", "h!=a"]` | `["h!=k", "h!=c", "k!=c", "h!=a", "k!=0"]` |  |
| `mm_asvab_mk_A2_4D_which_trinomial_is_already_a_perfect_square` | M220 | attemptFeedback | `["That constant is close to the right one but not equal to it."]` | `["Halve the middle coefficient and square it. That must equal the constant."]` | explanation unclear |
| `mm_asvab_mk_A2_4D_least_value_of_a_cost_rule` | M220 | attemptFeedback | `["That is the cost at $x = 0$, which is not where the minimum is."]` | `["The least cost comes where the squared part is $0$, not at $x = 0$."]` | explanation unclear |
| `mm_asvab_mk_A2_4F_time_from_a_depth_formula` | M200, None | prompt | `A depth follows $d = \sqrt{{{k}}t}$ metres after $t$ minutes. Which formula gives the time from the depth?` | `A depth follows $d = \sqrt{{{k}}t}$ meters after $t$ minutes. Which formula gives the time from the depth?` | explanation wrong; wording or numbers |
|  |  | attemptFeedback | `["Squaring the right side does not square the ${{k}}$, which is outside the root."]` | `["The ${{k}}$ is inside the root, so squaring gives ${{k}}t$. The ${{k}}$ is not squared."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A depth follows $d = \sqrt{{{k}}t}$ metres after $t$ minutes. Which formula gives the time from the depth?` | `A depth follows $d = \sqrt{{{k}}t}$ meters after $t$ minutes. Which formula gives the time from the depth?` |  |
| `mm_asvab_mk_A2_6B_side_of_a_cubical_tank` | the tag alone | prompt | `…${{v}}$ cubic metres and a se…` | `…${{v}}$ cubic meters and a se…` | wording or numbers |
|  |  | solutionReview › answerSummary | `It is ${{side}}$ metres.` | `It is ${{side}}$ meters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…${{v}}$ cubic metres and a se…` | `…${{v}}$ cubic meters and a se…` |  |
| `mm_asvab_mk_A2_6E_solve_a_linear_absolute_value_equation` | M220 | attemptFeedback | `["That is one of the two solutions; the negative case gives another."]` | `["The inside can equal ${{c}}$ or $-{{c}}$, so solve both cases."]` | explanation unclear |
| `mm_asvab_mk_A2_6E_where_a_distance_reaches_a_value` | the tag alone | solutionReview › headline | `A distance of ${{d}}$ is reached on both sides of the centre.` | `A distance of ${{d}}$ is reached on both sides of the center.` | wording or numbers |
|  |  | attemptFeedback | `["The centre is where the value is zero, not ${{d}}$."]` | `["The center is where the value is zero, not ${{d}}$."]` |  |
| `mm_asvab_mk_A2_6I_sharing_a_job_between_two_rates` |  | attemptFeedback | `["Multiplying the time by the rate scales the wrong way round."]` | `["Multiplying the time by the rate scales the wrong way around."]` | the same change as its sister questions |
| `mm_asvab_mk_A2_6L_find_y_under_inverse_variation` | M220 | attemptFeedback | `["That is one of the two $x$ values, not a $y$ value at all."]` | `["The product $xy$ stays the same. Divide it by the new $x$."]` | explanation unclear |
| `mm_asvab_mk_A2_6L_extra_workers_to_finish_sooner` | M220 | attemptFeedback | `["That is the whole crew required, not the extra on top of the one already working."]` | `["The question asks for extra workers, not the whole crew."]` | explanation unclear |
| `mm_asvab_mk_A2_7C_divide_a_cubic_by_a_binomial` | M220 | attemptFeedback | `["Those coefficients belong to the cubic, not to the quotient."]` | `["Check by multiplying: your answer times the divisor must give the cubic."]` | explanation unclear |
| `mm_asvab_mk_A2_7C_the_remainder_of_a_division` | M220 | attemptFeedback | `["That is the constant term of the cubic, not what is left over."]` | `["The remainder is what is left over after the whole division."]` | explanation unclear |
| `mm_asvab_mk_A2_7C_divide_by_a_quadratic` | M220 | attemptFeedback | `["That is the divisor itself, not what is left after dividing by it."]` | `["Check by multiplying: your answer times the divisor must give the first polynomial."]` | explanation unclear |
| `mm_asvab_mk_A2_7C_height_of_a_box_from_its_volume` | M220 | attemptFeedback | `["That is the whole constant term, which is all three constants multiplied."]` | `["Divide the volume by both sides of the base."]` | explanation unclear |
| `mm_asvab_mk_A2_7D_the_factors_that_remain` | M199 | attemptFeedback | `["Those signs would make the constant term negative."]` | `["Multiply all three factors out and check every term, not just the last one."]` | explanation wrong |
| `mm_asvab_mk_A2_7D_sides_of_a_crate_from_its_volume` | M220 | attemptFeedback | `["Those are coefficients of the volume, not lengths that multiply to give it."]` | `["The three sides must multiply to give the whole volume."]` | explanation unclear |
| `mm_asvab_mk_A2_7E_cubes_treated_like_squares` |  | choices › choice-a › label | `The signs should be the other way round in the two brackets.` | `The signs should be the other way around in the two brackets.` | the same change as its sister questions |
| `mm_asvab_mk_A2_7F_simplify_a_rational_expression` | M220 | solutionReview › headline | `Factor first; only a whole factor may be cancelled.` | `Factor first; only a whole factor may be canceled.` | explanation unclear |
|  |  | attemptFeedback | `["That is the bracket that cancels, not the one that survives."]` | `["Factor the top, then cancel the factor it shares with the bottom."]` |  |
| `mm_asvab_mk_A2_7F_multiply_two_rational_expressions` |  | attemptFeedback | `["Check which bracket is left on the bottom after cancelling."]` | `["Check which bracket is left on the bottom after canceling."]` | the same change as its sister questions |
| `mm_asvab_mk_A2_7F_divide_a_quadratic_fraction` |  | solutionReview › headline | `Factor the top before cancelling; only a whole factor may go.` | `Factor the top before canceling; only a whole factor may go.` | the same change as its sister questions |
| `mm_asvab_mk_A2_7F_the_other_side_of_a_plate` | M220 | attemptFeedback | `["That is the side you were given, and the two sides differ."]` | `["Divide the area by the side you know."]` | explanation unclear |
| `mm_asvab_mk_A2_7G_the_side_of_a_square_plot` | M220, None | prompt | `A square plot has area ${{sq}}x^{{{e}}}$ square metres. How long is its side, for $x \ge 0$?` | `A square plot has area ${{sq}}x^{{{e}}}$ square meters. How long is its side, for $x \ge 0$?` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `…${{k}}x^{{{half}}}$ metres."]` | `…${{k}}x^{{{half}}}$ meters."]` |  |
|  |  | solutionReview › answerSummary | `It is ${{k}}x^{{{half}}}$ metres.` | `It is ${{k}}x^{{{half}}}$ meters.` |  |
|  |  | attemptFeedback | `["That coefficient squares to something far larger than ${{sq}}$."]` | `["Take the square root of the coefficient, and halve the exponent."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A square plot has area ${{sq}}x^{{{e}}}$ square metres. How long is its side, for $x \ge 0$?` | `A square plot has area ${{sq}}x^{{{e}}}$ square meters. How long is its side, for $x \ge 0$?` |  |
| `mm_asvab_mk_A2_7H_evaluate_a_rational_exponent` | M220, None | solutionReview › reasoning | `["The denominator takes the ${{den}}$th root of ${{base}}$, which is ${{r}}$.", "The numerator then raises that to the power ${{num}}$, giving ${{answer}}…` | `["The bottom number names the root. Since ${{r}}^{{{den}}} = {{base}}$, that root is ${{r}}$.", "The top number is the power, and ${{r}}^{{{num}}} = {{answer}}…` | explanation unclear; teks tag; wording or numbers |
|  |  | attemptFeedback | `["That is the root on its own, before the power is applied."]` | `["Take the root first, then raise it to the power."]` |  |
| `mm_asvab_mk_A2_7H_a_rational_exponent_as_a_radical` | the tag alone | generator › parameters › m › min | `2` | `3` | teks tag; wording or numbers |
|  |  | generator › parameters › n › min | `2` | `3` |  |
| `mm_asvab_mk_A2_7H_scaling_a_cube_by_a_rational_power` | the tag alone | prompt | `…side ${{s}}$ metres is scale…` | `…side ${{s}}$ meters is scale…` | teks tag; wording or numbers |
|  |  | solutionReview › reasoning | `…= {{side}}$ metres."]` | `…= {{side}}$ meters."]` |  |
|  |  | solutionReview › answerSummary | `It is ${{side}}$ metres.` | `It is ${{side}}$ meters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…side ${{s}}$ metres is scale…` | `…side ${{s}}$ meters is scale…` |  |
| `mm_asvab_mk_A2_7H_numerator_and_denominator_swapped` | the tag alone | prompt | `A student reads ${{base}}^{\frac{{{num}}}{{{den}}}}$ as the ${{num}}$th root of ${{base}}$ raised to ${{den}}$. What is …` | `For ${{base}}^{\frac{{{num}}}{{{den}}}}$, a student uses ${{num}}$ as the root and ${{den}}$ as the power. What is …` | teks tag; wording or numbers |
|  |  | choices › choice-a › label | `The two are the wrong way round: the ${{den}}$th root comes first, then the power ${{num}}$, giving $…` | `The two are swapped: ${{den}}$ is the root and ${{num}}$ is the power, giving $…` |  |
|  |  | choices › choice-b › label | `Both should be roots, so it is the ${{num}}$th root of the ${{den}}$th root.` | `Both numbers name roots, so two roots should be taken in a row.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student reads ${{base}}^{\frac{{{num}}}{{{den}}}}$ as the ${{num}}$th root of ${{base}}$ raised to ${{den}}$. What is …` | `For ${{base}}^{\frac{{{num}}}{{{den}}}}$, a student uses ${{num}}$ as the root and ${{den}}$ as the power. What is …` |  |
| `mm_asvab_ar_6_4B_fuel_cost_for_a_longer_trip` |  | prompt | `…a gallon. What is the fuel cost of a {{m2}}-mile trip?` | `…a gallon. What does the fuel cost for {{m2}} miles?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `…a gallon. What is the fuel cost of a {{m2}}-mile trip?` | `…a gallon. What does the fuel cost for {{m2}} miles?` |  |
| `mm_asvab_ar_6_4C_smaller_share_after_reinforcement` | M202 | solutionReview › reasoning | `…{{total}} into {{a}}+{{b}} shares of…` | `…{{total}} into equal shares of…` | explanation wrong |
|  |  | attemptFeedback | `["The roster figure is the paper strength, not the number on this job."]` | `["Find the size of one share first, then add the ${{extra}}$ who joined driving."]` |  |
| `mm_asvab_ar_6_4D_which_supplier_is_cheaper_and_by_how_much` | the tag alone | solutionReview › reasoning | `["Supplier A works out at $\\${{eac…` | `["Supplier A comes to $\\${{eac…` | explanation wrong |
|  |  | generator › parameters › want › min | `10` | `20` |  |
|  |  | generator › parameters › want › max | `40` | `60` |  |
|  |  | generator › constraints | `…"abs(eachA-eachB)>1", "answer!=d_…` | `…"abs(eachA-eachB)>1", "nA!=nB", "answer!=d_…` |  |
| `mm_asvab_ar_6_5A_which_scale_row_is_wrong` | the tag alone | generator › constraints | `…"listed!=answer", "rBad!=r4", "answer!=d_f…` | `…"listed!=answer", "rBad!=r4", "a3!=a1+4", "a3!=a1", "answer!=d_f…` | wording or numbers |
| `mm_asvab_ar_6_4F_two_markdowns_in_sequence` | the tag alone | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | teks tag |
| `mm_asvab_ar_6_4F_list_price_behind_a_benchmark_cut` | the tag alone | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | teks tag |
| `mm_asvab_ar_6_4G_ticket_price_inside_a_total` | the tag alone | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | teks tag |
| `mm_asvab_ar_6_4G_total_cost_of_a_payment_plan` | the tag alone | solutionReview › headline | `A deposit and instalments are both part of the plan.` | `A deposit and installments are both part of the plan.` | teks tag; wording or numbers |
|  |  | solutionReview › reasoning | `…{{months}} payments add {{months}}x$\\${{monthly}}$.", "To…` | `…{{months}} payments add $\\${{d_forgotFinalStep}}$.", "To…` |  |
|  |  | attemptFeedback | `["The instalments alone leave the deposit unpaid."]` | `["The installments alone leave the deposit unpaid."]` |  |
|  |  | supportHints | `["The deposit is a percentage of the ticket price, not of the instalments."]` | `["The deposit is a percentage of the ticket price, not of the installments."]` |  |
|  |  | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` |  |
| `mm_asvab_ar_6_4H_material_in_two_units` | the tag alone | solutionReview › headline | `Work in one unit before totalling.` | `Work in one unit before totaling.` | ambiguous; wording or numbers |
|  |  | solutionReview › reasoning | `["Each length is {{feetEach}}x12+{{inchEach}} inches, s…` | `["Each length is ${{feetEach}} \\times 12 + {{inchEach}}$ inches, s…` |  |
| `mm_asvab_ar_6_4H_conversion_row_that_does_not_fit` | the tag alone | generator › constraints | `…"printed!=answer", "oBad!=o4", "answer!=d_f…` | `…"printed!=answer", "oBad!=o4", "a3!=a1+4", "answer!=d_f…` | wording or numbers |
| `mm_asvab_ar_6_5C_three_forms_of_one_order` | the tag alone | generator › parameters › held | `{"type": "int", "min": 100, "max": 470}` | `(none)` | wording or numbers |
|  |  | generator › parameters › heldShare | `(none)` | `{"type": "int", "min": 6, "max": 17}` |  |
|  |  | generator › derived › held | `(none)` | `hundreds*5*heldShare` |  |
| `mm_asvab_ar_6_5C_correcting_the_record_that_disagrees` | the tag alone | stimulus › rows | `…"{{cCount}} {{item}}"], ["Noted", "{{noted}} {{item}}"]]` | `…"{{cCount}} {{item}}"]]` | figure |
|  |  | generator › parameters › noted | `{"type": "int", "min": 30, "max": 400}` | `(none)` |  |
|  |  | generator › derived › d_usedGivenValue | `noted` | `total-answer` |  |
|  |  | generator › constraints | `["num<den", "noted!=answer", "round(answ…` | `["num<den", "round(answ…` |  |
| `mm_asvab_ar_7_4B_hours_behind_a_pay_packet` | the tag alone | solutionReview › reasoning | `…{{plain}} hours pay {{plain}}x$\\${{rate}}$, leaving …` | `…{{plain}} hours pay ${{plain}} \\times {{rate}}$ dollars, leaving …` | wording or numbers |
| `mm_asvab_ar_7_4B_which_quote_is_cheapest_per_unit` | the tag alone | solutionReview › reasoning | `["Per {{item}} the quotes work out at $\\${{low…` | `["The prices for one are $\\${{low…` | wording or numbers |
| `mm_asvab_ar_7_4C_time_to_finish_with_a_head_start` | the tag alone | solutionReview › reasoning | `…{{already}} done leaves {{k}}x{{hours}} still to …` | `…{{already}} done leaves ${{k}} \\times {{hours}}$ still to …` | wording or numbers |
| `mm_asvab_ar_7_4C_steady_rate_row_that_fails` | the tag alone | prompt | `A pump is supposed to move a steady number of litres a minute. One reading does not fit. What should it read?` | `A pump is supposed to move a steady number of liters a minute. One reading does not fit. What should it read?` | wording or numbers |
|  |  | stimulus › columns | `["Minutes", "Litres"]` | `["Minutes", "Liters"]` |  |
|  |  | solutionReview › reasoning | `…agree give {{k}} litres a minute.", "{{m3}} minutes should read {{answer}} litres, not {{l…` | `…agree give {{k}} liters a minute.", "{{m3}} minutes should read {{answer}} liters, not {{l…` |  |
|  |  | solutionReview › answerSummary | `It should read ${{answer}}$ litres.` | `It should read ${{answer}}$ liters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A pump is supposed to move a steady number of litres a minute. One reading does not fit. What should it read?` | `A pump is supposed to move a steady number of liters a minute. One reading does not fit. What should it read?` |  |
| `mm_asvab_ar_6_12C_average_across_two_weeks` | M203 | generator › constraints | `…"round((m1+m2)/2)!=answer", "answer!=d_…` | `…"round((m1+m2)/2)!=answer", "total%(d1+d2)==0", "answer!=d_…` | explanation wrong |
| `mm_asvab_ar_6_12C_run_needed_to_lift_an_average` | the tag alone | solutionReview › reasoning | `…{{goal}} minutes need {{goal}}x{{np1}} minutes in total.", "The first {{n}} used {{mean}}x{{n}}, so the n…` | `…{{goal}} minutes need ${{goal}} \\times {{np1}}$ minutes in total.", "The first {{n}} used ${{mean}} \\times {{n}}$, so the n…` | wording or numbers |
| `mm_asvab_ar_6_12C_average_pulled_by_one_large_load` | M203 | generator › constraints | `…"logged!=answer", "answer!=d_…` | `…"logged!=answer", "total%5==0", "answer!=d_…` | explanation wrong |
| `mm_asvab_ar_6_3B_scaling_row_that_does_not_hold` | the tag alone | generator › constraints | `…"sheet!=answer", "aBad!=a4", "answer!=d_…` | `…"sheet!=answer", "aBad!=a4", "u3!=u1+4", "answer!=d_…` | wording or numbers |
| `mm_asvab_ar_7_13A_gross_behind_a_pay_slip` | M206 | attemptFeedback | `["The dues came out of the gross, so adding them on top overstates it."]` | `["Add the $\\${{dues}}$ back first. What is left is {{pctLeft}}% of the gross, not all of it."]` | explanation wrong |
| `mm_asvab_ar_7_13A_which_bracket_the_receipt_shows` | M191 | prompt | `Two earners were taxed at the same rate, but one line is wrong. What tax should that line show?` | `Three earners were taxed at the same rate, but one line of the table is wrong. What tax should that line show?` | figure |
|  |  | ccmrFidelity › sourcePrompt | `Two earners were taxed at the same rate, but one line is wrong. What tax should that line show?` | `Three earners were taxed at the same rate, but one line of the table is wrong. What tax should that line show?` |  |
| `mm_asvab_ar_7_13E_principal_behind_the_interest` | the tag alone | solutionReview › reasoning | `…account earns {{r}}x{{years}}% of the…` | `…account earns {{years}} times {{r}}% of the…` | wording or numbers |
| `mm_asvab_ar_7_13E_compound_balance_after_two_years` | the tag alone | generator › parameters › r › max | `25` | `10` | wording or numbers |
|  |  | generator › constraints | `["posted!=answer", "answer!=d_simple…` | `["posted!=answer", "answer==round(answer)", "year1==round(year1)", "answer!=d_simple…` |  |
| `mm_asvab_ar_7_13F_sale_then_coupon_then_tax` | the tag alone | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | wording or numbers |
|  |  | generator › parameters › t › max | `25` | `10` |  |
|  |  | generator › constraints | `…"posted!=answer", "answer!=d_forgot…` | `…"posted!=answer", "answer==round(answer)", "d_percentNotApplied==round(d_percentNotApplied)", "answer!=d_forgot…` |  |
| `mm_asvab_ar_7_13F_list_price_behind_a_till_receipt` | M187 | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | ambiguous |
| `mm_asvab_ar_7_13F_how_many_the_budget_buys_on_sale` |  | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | the same change as its sister questions |
| `mm_asvab_ar_8_12A_term_behind_the_interest_charged` | the tag alone | generator › parameters › stated › min | `1` | `2` | wording or numbers |
| `mm_asvab_ar_8_12B_card_balance_across_two_months` | the tag alone | generator › parameters › r › min | `10` | `5` | wording or numbers |
|  |  | generator › parameters › r › max | `20` | `10` |  |
|  |  | generator › parameters › r › step | `10` | `5` |  |
|  |  | generator › constraints | `…"statement!=answer", "answer!=d_partia…` | `…"statement!=answer", "answer==round(answer)", "d_partialTotal==round(d_partialTotal)", "answer!=d_partia…` |  |
| `mm_asvab_ar_8_12B_months_to_clear_a_balance` | the tag alone | solutionReview › reasoning | `…already paid leaves $\\${{payment}}$x{{months}} outstandi…` | `…already paid leaves ${{payment}} \\times {{months}}$ dollars outstandi…` | wording or numbers |
| `mm_asvab_ar_7_4D_worth_once_two_years_of_loss_are_applied` |  | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | the same change as its sister questions |
| `mm_asvab_ar_7_4D_value_before_a_rise_and_a_fee` |  | generator › parameters › tool › values | `["drill", "compressor", "welder", "generator", "grinder"]` | `["drill", "compressor", "sander", "generator", "grinder"]` | the same change as its sister questions |
| `mm_asvab_ar_7_4E_drums_then_cost_from_a_tank` | the tag alone | prompt | `…1 gallon = 4 litres, a {{litres}}-litre tank is emptie…` | `…1 gallon = 4 liters, a tank of {{liters}} liters is emptie…` | wording or numbers |
|  |  | solutionReview › headline | `Litres to gallons to drums, then price the drums.` | `Liters to gallons to drums, then price the drums.` |  |
|  |  | solutionReview › reasoning | `["{{litres}} litres is {{gal…` | `["{{liters}} liters is {{gal…` |  |
|  |  | attemptFeedback | `["Pricing every litre charges far more than the drums cost."]` | `["Pricing every liter charges far more than the drums cost."]` |  |
|  |  | supportHints | `["The shipping is charged per drum, not per litre."]` | `["The shipping is charged per drum, not per liter."]` |  |
|  |  | generator › derived › litres | `gallons*4` | `(none)` |  |
| | | 3 more places | | | the same change |
| `mm_asvab_ar_7_4E_litres_needed_to_fill_an_order` |  | prompt | `…1 gallon = 4 litres, an order needs {{drums}} drums holding {{size}} gallons each. {{have}} litres are already in store. How many more litres are need…` | `…1 gallon = 4 liters, an order needs {{drums}} drums holding {{size}} gallons each. {{have}} liters are already in store. How many more liters are need…` | the same change as its sister questions |
|  |  | solutionReview › headline | `Convert the order to litres before subtracting the stock.` | `Convert the order to liters before subtracting the stock.` |  |
|  |  | solutionReview › reasoning | `…{{needLitres}} litres.", "With…` | `…{{needLitres}} liters.", "With…` |  |
|  |  | solutionReview › answerSummary | `${{answer}}$ more litres are needed.` | `${{answer}}$ more liters are needed.` |  |
|  |  | attemptFeedback | `["Subtracting litres from gallons compares two different units."]` | `["Subtracting liters from gallons compares two different units."]` |  |
|  |  | supportHints | `["The stock is measured in litres, so the order has to be too."]` | `["The stock is measured in liters, so the order has to be too."]` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_ar_7_3B_two_stages_against_a_shrinking_run` | the tag alone | prompt | `Out of {{total}} {{item}}, a {{machine}} completed {{n1}} in {{d1}}, and later {{n2}} in {{d2}} of the untouched balance. Against a sheet reading {{expected}}, how many stand unfinished?` | `A {{machine}} finishes $\frac{{{n1}}}{{{d1}}}$ of {{total}} {{item}}, then $\frac{{{n2}}}{{{d2}}}$ of what is left. A log sheet predicts {{expected}} left. How many are really left?` | wording or numbers |
|  |  | generator › constraints | `…"expected!=answer", "answer!=d_…` | `…"expected!=answer", "expected<total", "answer!=d_…` |  |
|  |  | ccmrFidelity › sourcePrompt | `Out of {{total}} {{item}}, a {{machine}} completed {{n1}} in {{d1}}, and later {{n2}} in {{d2}} of the untouched balance. Against a sheet reading {{expected}}, how many stand unfinished?` | `A {{machine}} finishes $\frac{{{n1}}}{{{d1}}}$ of {{total}} {{item}}, then $\frac{{{n2}}}{{{d2}}}$ of what is left. A log sheet predicts {{expected}} left. How many are really left?` |  |
| `mm_asvab_ar_A_3B_hours_until_a_tank_reaches_a_level` | the tag alone | prompt | `…held {{start}} litres and {{end}} litres {{hours}} hours later. At that rate, how many more hours until it holds {{floor}} litres?` | `…held {{start}} liters and {{end}} liters {{hours}} hours later. At that rate, how many more hours until it holds {{floor}} liters?` | wording or numbers |
|  |  | solutionReview › reasoning | `…falls {{rate}} litres an hour, and {{end}} less {{floor}} is {{rate}}x{{moreHours}}.", "That …` | `…falls {{rate}} liters an hour, and {{end}} less {{floor}} is ${{rate}} \\times {{moreHours}}$.", "That …` |  |
|  |  | ccmrFidelity › sourcePrompt | `…held {{start}} litres and {{end}} litres {{hours}} hours later. At that rate, how many more hours until it holds {{floor}} litres?` | `…held {{start}} liters and {{end}} liters {{hours}} hours later. At that rate, how many more hours until it holds {{floor}} liters?` |  |
| `mm_asvab_ar_A_3B_level_the_tank_started_from` |  | stimulus › columns | `["Hour", "Litres"]` | `["Hour", "Liters"]` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…loses {{rate}} litres an hour.…` | `…loses {{rate}} liters an hour.…` |  |
|  |  | solutionReview › answerSummary | `It held ${{answer}}$ litres.` | `It held ${{answer}}$ liters.` |  |
| `mm_asvab_ar_A_3B_faster_of_a_rising_and_a_falling_tank` |  | prompt | `Two tanks were logged over the same {{hours}} hours. How many litres an hour does the falling one lose?` | `Two tanks were logged over the same {{hours}} hours. How many liters an hour does the falling one lose?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…{{d_forgotFinalStep}} litres over {{hours}} hours.", "That is {{answer}} litres an hour.…` | `…{{d_forgotFinalStep}} liters over {{hours}} hours.", "That is {{answer}} liters an hour.…` |  |
|  |  | solutionReview › answerSummary | `It loses ${{answer}}$ litres an hour.` | `It loses ${{answer}}$ liters an hour.` |  |
|  |  | ccmrFidelity › sourcePrompt | `Two tanks were logged over the same {{hours}} hours. How many litres an hour does the falling one lose?` | `Two tanks were logged over the same {{hours}} hours. How many liters an hour does the falling one lose?` |  |
| `mm_asvab_ar_A2_6L_hours_after_the_crew_changes` | M188, None | generator › parameters › extra › min | `1` | `2` | ambiguous; wording or numbers |
|  |  | generator › parameters › quoted › max | `14` | `10` |  |
| `mm_asvab_ar_6_9C_how_many_fit_in_each_case` | the tag alone | solutionReview › reasoning | `…a case, leaving {{groups}}x{{each}} packed.",…` | `…a case, leaving ${{groups}} \\times {{each}}$ packed.",…` | teks tag; wording or numbers |
| `mm_asvab_ar_7_10C_bill_with_call_out_labour_and_parts` | the tag alone | prompt | `…$\${{fee}}$ to call out plus $\${{rate}}$ an hour, and fitted $\${{parts}}$ of parts. What is a {{hours}}-hour bill?` | `…$\${{fee}}$ to come out plus $\${{rate}}$ an hour, and used $\${{parts}}$ of parts. What is the bill for {{hours}} hours?` | teks tag; wording or numbers |
|  |  | solutionReview › headline | `The call-out is charged once, whatever the hours.` | `The service charge is charged once, whatever the hours.` |  |
|  |  | solutionReview › reasoning | `…is $\\${{rate}}$x{{hours}}, plus $\\${{parts}}$ of parts.", "With the $\\${{fee}}$ call-out the bill …` | `…is $\\${{rate}} \\times {{hours}}$, plus $\\${{parts}}$ of parts.", "With the $\\${{fee}}$ service charge the bill …` |  |
|  |  | attemptFeedback | `["Leaving the call-out out understates the bill."]` | `["Leaving out the service charge understates the bill."]` |  |
|  |  | generator › parameters › worker › values | `["mechanic", "technician", "plumber", "fitter", "electrician"]` | `["mechanic", "technician", "plumber", "fitter", "roofer"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{fee}}$ to call out plus $\${{rate}}$ an hour, and fitted $\${{parts}}$ of parts. What is a {{hours}}-hour bill?` | `…$\${{fee}}$ to come out plus $\${{rate}}$ an hour, and used $\${{parts}}$ of parts. What is the bill for {{hours}} hours?` |  |
| `mm_asvab_ar_7_10C_hours_inside_a_bill` | the tag alone | prompt | `…covers a $\${{fee}}$ call-out, $\${{parts}}$ of parts and labour at $\${{…` | `…covers a $\${{fee}}$ service charge, $\${{parts}}$ of parts and labor at $\${{…` | teks tag; wording or numbers |
|  |  | solutionReview › reasoning | `["Taking off the call-out and the parts leaves $\\${{rate}}$x{{hours}} of labour.", "At $…` | `["Taking off the service charge and the parts leaves $\\${{rate}} \\times {{hours}}$ of labor.", "At $…` |  |
|  |  | attemptFeedback | `["Dividing the whole bill counts the call-out and parts as labour."]` | `["Dividing the whole bill counts the service charge and parts as labor."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…covers a $\${{fee}}$ call-out, $\${{parts}}$ of parts and labour at $\${{…` | `…covers a $\${{fee}}$ service charge, $\${{parts}}$ of parts and labor at $\${{…` |  |
| `mm_asvab_ar_7_10C_hours_a_budget_covers` | the tag alone | prompt | `A job is costed below. How many whole hours of labour can be paid for?` | `A job is costed below. How many whole hours of labor can be paid for?` | teks tag; wording or numbers |
|  |  | stimulus › rows › 3 | `["Labour", "$\\${{rate}}$ an hour"]` | `["Labor", "$\\${{rate}}$ an hour"]` |  |
|  |  | solutionReview › headline | `The permit is paid before any labour.` | `The permit is paid before any labor.` |  |
|  |  | solutionReview › reasoning | `…leaving $\\${{rate}}$x{{hours}} and a lit…` | `…leaving $\\${{rate}} \\times {{hours}}$ and a lit…` |  |
|  |  | attemptFeedback | `["Spending the whole budget on labour leaves the permit unpaid."]` | `["Spending the whole budget on labor leaves the permit unpaid."]` |  |
|  |  | supportHints | `["Not all of the budget is available for labour."]` | `["Not all of the budget is available for labor."]` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_ar_8_8B_cost_of_a_plan_after_a_joining_fee` | the tag alone | solutionReview › reasoning | `…"The yearly charge applies {{years}} times, giving $…` | `…"The yearly charge is paid {{years}} time{{years\|plural}}, giving $…` | teks tag; wording or numbers |
| `mm_asvab_ar_8_8B_total_paid_on_the_better_plan` | the tag alone | solutionReview › headline | `A lower joining fee does not always mean a lower total.` | `Total both plans over the whole period.` | teks tag; explanation wrong |
| `mm_asvab_ar_8_12C_monthly_amount_a_target_needs` |  | attemptFeedback | `["Spreading the whole target ignores the money already put by."]` | `["Spreading the whole target ignores the money already saved."]` | the same change as its sister questions |
| `mm_asvab_ar_8_12C_months_still_to_go` | the tag alone | solutionReview › reasoning | `…$\\${{saved}}$ already put by leaves $\\${{monthly}}$x{{months}}.", "At $\…` | `…$\\${{saved}}$ already saved leaves $\\${{monthly}} \\times {{months}}$.", "At $\…` | wording or numbers |
| `mm_asvab_ar_8_12D_compounding_around_a_mid_term_withdrawal` | the tag alone | generator › parameters › r › min | `10` | `5` | wording or numbers |
|  |  | generator › parameters › r › max | `20` | `10` |  |
|  |  | generator › parameters › r › step | `10` | `5` |  |
|  |  | generator › constraints | `…"principal*r/100>wd", "answer!=d_partia…` | `…"principal*r/100>wd", "answer==round(answer)", "d_partialTotal==round(d_partialTotal)", "answer!=d_partia…` |  |
| `mm_asvab_ar_8_12D_deposit_behind_a_two_year_balance` | the tag alone | generator › parameters › r › min | `10` | `5` | wording or numbers |
|  |  | generator › parameters › r › max | `20` | `10` |  |
|  |  | generator › parameters › r › step | `10` | `5` |  |
|  |  | generator › constraints | `["listed!=answer", "answer!=d_…` | `["listed!=answer", "balance==round(balance)", "answer!=d_…` |  |
| `mm_asvab_mk_6_2A_counting_multiples_inside_a_range` | the tag alone | attemptFeedback | `["The range does not reach as far below zero as it does above, or the other way round."]` | `["Count both sides of zero, then add zero itself."]` | teks tag; explanation unclear |
| `mm_asvab_mk_6_2B_value_inside_an_absolute_equation` |  | attemptFeedback | `["Adding the distance gives the root that sits above the centre."]` | `["Adding the distance gives the root that sits above the center."]` | the same change as its sister questions |
| `mm_asvab_mk_6_2C_step_count_to_reach_a_value` |  | supportHints | `["The distance travelled is measured from the starting value."]` | `["The distance traveled is measured from the starting value."]` | the same change as its sister questions |
| `mm_asvab_mk_6_2E_doubling_a_quotient_into_mixed_form` | the tag alone | generator › constraints | `["n%b!=0", "2*n%b!=0", "floor(2*n/b)>1", "floor(n/(2*b))>0", "n%(2*b)!=0"]` | `["n%b!=0", "2*n%b!=0", "floor(2*n/b)>1", "floor(n/(2*b))>0", "n%(2*b)!=0", "gcd(rem,b)==1"]` | wording or numbers |
| `mm_asvab_mk_6_3A_diagnosing_a_multiplied_fraction` |  | choices › choice-d › label | `They cancelled ${{q}}$ from ${{n}}$ and from the numerator.` | `They canceled ${{q}}$ from ${{n}}$ and from the numerator.` | the same change as its sister questions |
| `mm_asvab_mk_6_3C_which_sequence_lands_on_the_target` |  | solutionReview › reasoning | `…distance travelled."]` | `…distance traveled."]` | the same change as its sister questions |
| `mm_asvab_mk_6_3D_diagnosing_a_double_negative` | the tag alone | solutionReview › reasoning | `…sign never cancelled the neg…` | `…sign never canceled the neg…` | ambiguous |
| `mm_asvab_mk_6_7A_product_less_a_grouped_quotient` |  | attemptFeedback | `["The quotient is subtracted from the product, not the other way round."]` | `["The quotient is subtracted from the product, not the other way around."]` | the same change as its sister questions |
| `mm_asvab_mk_6_7A_diagnosing_a_squared_product` | M216 | attemptFeedback | `["Squaring came first here; the order of operations was not the problem."]` | `["Only the ${{c}}$ is squared. Which number was multiplied in too soon?"]` | explanation wrong |
| `mm_asvab_mk_6_6A_pair_for_a_longer_shift` | the tag alone | generator › parameters › k › min | `1` | `2` | wording or numbers |
| `mm_asvab_mk_6_6C_starting_amount_behind_a_steady_rate` |  | prompt | `…adding ${{k}}$ litres a minute leaves a tank at ${{v}}$ litres after ${…` | `…adding ${{k}}$ liters a minute leaves a tank at ${{v}}$ liters after ${…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…\\times {{t}}$ litres.", "Taki…` | `…\\times {{t}}$ liters.", "Taki…` |  |
|  |  | solutionReview › answerSummary | `It held ${{answer}}$ litres.` | `It held ${{answer}}$ liters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…adding ${{k}}$ litres a minute leaves a tank at ${{v}}$ litres after ${…` | `…adding ${{k}}$ liters a minute leaves a tank at ${{v}}$ liters after ${…` |  |
| `mm_asvab_mk_6_8B_area_left_after_a_triangle_is_removed` |  | solutionReview › reasoning | `…square centimetres."]` | `…square centimeters."]` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ square centimetres larger.` | `It is ${{answer}}$ square centimeters larger.` |  |
| `mm_asvab_mk_6_8B_base_behind_a_joined_pair_of_triangles` | the tag alone | supportHints | `["The two triangles sit side by side along the height, not along the base."]` | `["The parallelogram has the same base and height as each triangle."]` | explanation unclear |
| `mm_asvab_mk_6_7B_calling_an_evaluation_a_solution` |  | solutionReview › answerSummary | `The answer was labelled as $x$ by mistake.` | `The answer was labeled as $x$ by mistake.` | the same change as its sister questions |
| `mm_asvab_mk_6_8D_how_much_more_the_second_plate_covers` |  | solutionReview › reasoning | `…square centimetres.", "The …` | `…square centimeters.", "The …` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `It covers ${{answer}}$ square centimetres more.` | `It covers ${{answer}}$ square centimeters more.` |  |
| `mm_asvab_mk_7_2_value_fitting_three_conditions` | the tag alone | solutionReview › headline | `Each condition rules out one of thechoices.` | `Each condition rules out one of the choices.` | wording or numbers |
| `mm_asvab_mk_7_4A_time_for_a_faster_machine` | the tag alone | solutionReview › reasoning | `["The faster machine fills ${{k}} \\times {{n}}$ crates an hour's worth of the original in the same time.", "${{m}}$ crates therefore take ${{answer…` | `["In ${{t}}$ hours the faster machine fills ${{k}} \\times {{n}} = {{kn}}$ crates.", "${{m}} \\div {{kn}} = {{z}}$, so it needs ${{z}}$ times as long: ${{answer…` | explanation unclear |
|  |  | generator › derived › kn | `(none)` | `k*n` |  |
| `mm_asvab_mk_7_5C_real_perimeter_from_a_plan` |  | prompt | `…perimeter in metres?` | `…perimeter in meters?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…cm.", "Each centimetre stands fo…` | `…cm.", "Each centimeter stands fo…` |  |
|  |  | ccmrFidelity › sourcePrompt | `…perimeter in metres?` | `…perimeter in meters?` |  |
| `mm_asvab_mk_7_5C_plan_area_behind_a_real_one` |  | prompt | `…${{A}}$ square metres covers w…` | `…${{A}}$ square meters covers w…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…square centimetre on the plan stands for ${{s}}^{2}$ square metres.", "So ${{A}}$ square metres cover ${{A}} \\div {{s}}^{2} = {{answer}}$ square centimetres."]` | `…square centimeter on the plan stands for ${{s}}^{2}$ square meters.", "So ${{A}}$ square meters cover ${{A}} \\div {{s}}^{2} = {{answer}}$ square centimeters."]` |  |
|  |  | solutionReview › answerSummary | `It covers ${{answer}}$ square centimetres.` | `It covers ${{answer}}$ square centimeters.` |  |
|  |  | supportHints | `["Work out what one square centimetre of plan represents."]` | `["Work out what one square centimeter of plan represents."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…${{A}}$ square metres covers w…` | `…${{A}}$ square meters covers w…` |  |
| `mm_asvab_mk_7_5C_claim_about_redrawing_at_half_scale` |  | prompt | `A plan of a ${{c}}$ cm by ${{c2}}$ cm rectangle is redrawn at half its scale. Which statement is wrong?` | `A rectangle ${{c}}$ cm by ${{c2}}$ cm on a plan is redrawn at half its scale. Which statement is wrong?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A plan of a ${{c}}$ cm by ${{c2}}$ cm rectangle is redrawn at half its scale. Which statement is wrong?` | `A rectangle ${{c}}$ cm by ${{c2}}$ cm on a plan is redrawn at half its scale. Which statement is wrong?` |  |
| `mm_asvab_mk_7_8A_pyramid_three_times_as_tall` | M214 | solutionReview › reasoning | `…holds a third of ${{B}} \\times 3{{h}}$, which is ${{B}} \\times {{h}}$.", "That …` | `…holds a third of its base times its height. Three times the height, cut to a third, is the height again.", "That …` | explanation wrong |
| `mm_asvab_mk_7_9B_laps_round_a_circular_track` |  | supportHints | `["Work out the distance round the track first."]` | `["Work out the distance around the track first."]` | the same change as its sister questions |
| `mm_asvab_mk_7_9C_perimeter_of_a_notched_rectangle` |  | prompt | `A ${{a}}$ by ${{b}}$ cm rectangle has a ${{…` | `A rectangle ${{a}}$ cm by ${{b}}$ cm has a ${{…` | the same change as its sister questions |
|  |  | attemptFeedback | `["The notch removes area, not distance round the outside."]` | `["The notch removes area, not distance around the outside."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A ${{a}}$ by ${{b}}$ cm rectangle has a ${{…` | `A rectangle ${{a}}$ cm by ${{b}}$ cm has a ${{…` |  |
| `mm_asvab_mk_7_9C_claim_about_a_corner_notch` |  | prompt | `A ${{a}}$ by ${{b}}$ cm rectangle has a small rectangle cut from one corner. Which statement is wrong?` | `A rectangle ${{a}}$ cm by ${{b}}$ cm has a small rectangle cut from one corner. Which statement is wrong?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…two edges inwards and adds two of the same lengths.", "The distance round the …` | `…two edges inward and adds two of the same lengths.", "The distance around the …` |  |
|  |  | supportHints | `["Walk round the new outline and compare it with the old one."]` | `["Walk around the new outline and compare it with the old one."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A ${{a}}$ by ${{b}}$ cm rectangle has a small rectangle cut from one corner. Which statement is wrong?` | `A rectangle ${{a}}$ cm by ${{b}}$ cm has a small rectangle cut from one corner. Which statement is wrong?` |  |
| `mm_asvab_mk_7_10A_situation_behind_a_two_step_equation` |  | choices › choice-a › label | `A hire costs $\${{m}}$ a day less a $\${{b}}$ discount and comes to $\${{t}}$.` | `A rental costs $\${{m}}$ a day less a $\${{b}}$ discount and comes to $\${{t}}$.` | the same change as its sister questions |
|  |  | choices › choice-b › label | `A hire costs $\${{b}}$ a day for ${{m}}$ days and comes to $\${{t}}$.` | `A rental costs $\${{b}}$ a day for ${{m}}$ days and comes to $\${{t}}$.` |  |
|  |  | choices › choice-c › label | `A hire costs $\${{b}}$ plus $\${{m}}$ a day and comes to $\${{t}}$.` | `A rental costs $\${{b}}$ plus $\${{m}}$ a day and comes to $\${{t}}$.` |  |
|  |  | choices › choice-d › label | `A hire costs $\${{m}}$ plus $\${{b}}$ a day and comes to $\${{t}}$.` | `A rental costs $\${{m}}$ plus $\${{b}}$ a day and comes to $\${{t}}$.` |  |
| `mm_asvab_mk_7_10A_subtraction_written_back_to_front` |  | solutionReview › answerSummary | `The two terms are the wrong way round.` | `The two terms are the wrong way around.` | the same change as its sister questions |
|  |  | choices › choice-a › label | `The subtraction is written the wrong way round.` | `The subtraction is written the wrong way around.` |  |
| `mm_asvab_mk_8_2D_nearest_value_to_a_root` | the tag alone | solutionReview › reasoning | `["Squaring ${{near}}$ lands within a tenth of ${{n}}$."…` | `["Squaring ${{near}}$ gives ${{nsq}}$, very close to ${{n}}$."…` | explanation wrong |
|  |  | generator › derived › nsq | `(none)` | `round(near*near*100)/100` |  |
| `mm_asvab_mk_8_2D_multiple_of_a_fraction_that_brackets_a_root` | the tag alone | solutionReview › reasoning | `…$\\frac{{{answer}}}{{{c}}}$ and the next ${{c}}$th."]` | `…$\\frac{{{answer}}}{{{c}}}$ and $\\frac{{{next}}}{{{c}}}$."]` | wording or numbers |
|  |  | generator › derived › next | `(none)` | `floor(sqrt(n)*c)+1` |  |
| `mm_asvab_mk_8_3A_point_after_two_dilations` |  | solutionReview › headline | `Two dilations about the same centre multiply their factors.` | `Two dilations about the same center multiply their factors.` | the same change as its sister questions |
| `mm_asvab_mk_8_3C_what_a_reduction_really_does` |  | solutionReview › headline | `A factor below one pulls everything towards the centre.` | `A factor below one pulls everything toward the center.` | the same change as its sister questions |
| `mm_asvab_mk_8_4C_claim_about_a_tank_that_starts_full` |  | prompt | `A tank holds $y = {{m}}x + {{b}}$ litres after $x$ minutes of filling. Which statement is wrong?` | `A tank holds $y = {{m}}x + {{b}}$ liters after $x$ minutes of filling. Which statement is wrong?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…gives ${{b}}$ litres, not zer…` | `…gives ${{b}}$ liters, not zer…` |  |
|  |  | attemptFeedback | `["The rate really is ${{m}}$ litres a minute; it is the starting point that is misread."]` | `["The rate really is ${{m}}$ liters a minute; it is the starting point that is misread."]` |  |
|  |  | choices › choice-a › label | `It gains ${{m}}$ litres a minute.` | `It gains ${{m}}$ liters a minute.` |  |
|  |  | choices › choice-b › label | `After ${{x1}}$ minutes it holds ${{val}}$ litres.` | `After ${{x1}}$ minutes it holds ${{val}}$ liters.` |  |
|  |  | choices › choice-c › label | `It already held ${{b}}$ litres before the filling began.` | `It already held ${{b}}$ liters before the filling began.` |  |
| | | 1 more places | | | the same change |
| `mm_asvab_mk_8_5A_length_that_matches_another_cost` | the tag alone | prompt | `…$\${{k}}$ a metre and chain $\${{other}}$ a metre. How many metres of rope cost as much as ${{n}}$ metres of chain…` | `…$\${{k}}$ a meter and chain $\${{other}}$ a meter. How many meters of rope cost as much as ${{n}}$ meters of chain…` | wording or numbers |
|  |  | solutionReview › reasoning | `["${{n}}$ metres of chain cost ${{n}} \\times {{other}}$ dollars.", "Dividing by ${{k}}$ gives ${{answer}}$ metres of rope.…` | `["${{n}}$ meters of chain cost ${{n}} \\times {{other}}$ dollars.", "Dividing by ${{k}}$ gives ${{answer}}$ meters of rope.…` |  |
|  |  | solutionReview › answerSummary | `It is ${{answer}}$ metres.` | `It is ${{answer}}$ meters.` |  |
|  |  | attemptFeedback | `["Chain costs ${{t}}$ times as much a metre, so the rope length is ${{t}}$ times as long."]` | `["Chain costs ${{t}}$ times as much a meter, so the rope length is ${{t}}$ times as long."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{k}}$ a metre and chain $\${{other}}$ a metre. How many metres of rope cost as much as ${{n}}$ metres of chain…` | `…$\${{k}}$ a meter and chain $\${{other}}$ a meter. How many meters of rope cost as much as ${{n}}$ meters of chain…` |  |
| `mm_asvab_mk_8_5F_setup_fee_behind_a_unit_cost` |  | prompt | `A setup fee plus $\${{m}}$ a copy works out at $\${{t}}$ a copy over ${{n}}$ copies. What is the setup fee?` | `A setup fee plus $\${{m}}$ a copy comes to $\${{t}}$ a copy over ${{n}}$ copies. What is the setup fee?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A setup fee plus $\${{m}}$ a copy works out at $\${{t}}$ a copy over ${{n}}$ copies. What is the setup fee?` | `A setup fee plus $\${{m}}$ a copy comes to $\${{t}}$ a copy over ${{n}}$ copies. What is the setup fee?` |  |
| `mm_asvab_mk_8_5H_length_where_two_suppliers_level` |  | prompt | `…$\${{k}}$ a metre outright, and rope costs $\${{b}}$ hire plus $\${{m}}$ a metre. At how many metres do they …` | `…$\${{k}}$ a meter outright, and rope costs $\${{b}}$ to rent plus $\${{m}}$ a meter. At how many meters do they …` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…${{gap}}$ more a metre, so it closes the ${{b}}$ hire charge at ${{gap}}$ a metre.", "That takes ${{answer}}$ metres."]` | `…${{gap}}$ more a meter, so it closes the ${{b}}$ rental charge at ${{gap}}$ a meter.", "That takes ${{answer}}$ meters."]` |  |
|  |  | solutionReview › answerSummary | `At ${{answer}}$ metres.` | `At ${{answer}}$ meters.` |  |
|  |  | attemptFeedback | `["The hire charge is money, not a length."]` | `["The rental charge is money, not a length."]` |  |
|  |  | supportHints | `["Compare the two rates before touching the hire charge."]` | `["Compare the two rates before touching the rental charge."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{k}}$ a metre outright, and rope costs $\${{b}}$ hire plus $\${{m}}$ a metre. At how many metres do they …` | `…$\${{k}}$ a meter outright, and rope costs $\${{b}}$ to rent plus $\${{m}}$ a meter. At how many meters do they …` |  |
| `mm_asvab_mk_8_5H_fare_a_proportional_rule_would_give` |  | solutionReview › reasoning | `…{{r}}$ a kilometre throughou…` | `…{{r}}$ a kilometer throughou…` | the same change as its sister questions |
| `mm_asvab_mk_8_5H_change_that_would_make_a_charge_proportional` |  | prompt | `…as a $\${{b}}$ callout plus $\${…` | `…as a $\${{b}}$ service charge plus $\${…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…zero hours.", "The callout charge is…` | `…zero hours.", "The service charge is…` |  |
|  |  | solutionReview › answerSummary | `Drop the callout charge.` | `Drop the service charge.` |  |
|  |  | choices › choice-a › label | `Dropping the callout charge.` | `Dropping the service charge.` |  |
|  |  | choices › choice-c › label | `Charging the callout twice.` | `Charging the service charge twice.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…as a $\${{b}}$ callout plus $\${…` | `…as a $\${{b}}$ service charge plus $\${…` |  |
| `mm_asvab_mk_8_5I_equation_for_a_tank_that_gains_and_loses` |  | prompt | `…holds ${{b}}$ litres, gains $…` | `…holds ${{b}}$ liters, gains $…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…${{m}} - {{c}}$ litres, and that is what multiplies $x$.", "The ${{b}}$ litres are alre…` | `…${{m}} - {{c}}$ liters, and that is what multiplies $x$.", "The ${{b}}$ liters are alre…` |  |
|  |  | ccmrFidelity › sourcePrompt | `…holds ${{b}}$ litres, gains $…` | `…holds ${{b}}$ liters, gains $…` |  |
| `mm_asvab_mk_8_5I_input_where_a_linear_rule_reaches_zero` | the tag alone | attemptFeedback | `["The crossing point is an input, not the rate multiplied by one."]` | `["Find the change in $y$ for one step, then count the steps to zero."]` | explanation wrong |
|  |  | supportHints | `["Work out how far $y$ has to fall and how many steps that takes."]` | `["Work out how far $y$ is from zero, and how many steps that takes."]` |  |
| `mm_asvab_mk_8_5I_falling_line_written_as_a_rising_one` |  | choices › choice-a › label | `The rate and the crossing value are the wrong way round.` | `The rate and the crossing value are the wrong way around.` | the same change as its sister questions |
| `mm_asvab_mk_8_7B_surface_of_an_open_tin` | M207 | prompt | `A tin of radius ${{r}}$ cm and height ${{h}}$ cm has no lid. What is its surface area, in terms of $\pi$?` | `A can of radius ${{r}}$ cm and height ${{h}}$ cm has no lid. What is its surface area, in terms of $\pi$?` | explanation wrong |
|  |  | solutionReview › headline | `Count the faces the tin actually has.` | `Count the faces the can actually has.` |  |
|  |  | solutionReview › reasoning | `…curved surface is $2{{r}}{{h}}\\pi$…` | `…curved surface is $2 \\times {{r}} \\times {{h}}\\pi$…` |  |
|  |  | attemptFeedback | `["Leaving both ends out drops the base the tin still has."]` | `["Leaving both ends out drops the base the can still has."]` |  |
|  |  | supportHints | `["An open tin has one circular face, not two."]` | `["An open can has one circular face, not two."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A tin of radius ${{r}}$ cm and height ${{h}}$ cm has no lid. What is its surface area, in terms of $\pi$?` | `A can of radius ${{r}}$ cm and height ${{h}}$ cm has no lid. What is its surface area, in terms of $\pi$?` |  |
| `mm_asvab_mk_8_7B_height_from_a_curved_surface` | M208 | prompt | `The curved surface of a tin of radius ${{r}}$ cm covers ${{S}}\pi$ square cm. How tall is it?` | `The curved surface of a can of radius ${{r}}$ cm covers ${{S}}\pi$ square cm. How tall is it?` | explanation wrong |
|  |  | solutionReview › reasoning | `…into a rectangle $2{{r}}\\pi$…` | `…into a rectangle $2 \\times {{r}}\\pi$…` |  |
|  |  | ccmrFidelity › sourcePrompt | `The curved surface of a tin of radius ${{r}}$ cm covers ${{S}}\pi$ square cm. How tall is it?` | `The curved surface of a can of radius ${{r}}$ cm covers ${{S}}\pi$ square cm. How tall is it?` |  |
| `mm_asvab_mk_8_7B_what_widening_and_shortening_does` |  | prompt | `A tin of radiu…` | `A can of radiu…` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A tin of radiu…` | `A can of radiu…` |  |
| `mm_asvab_mk_8_7D_pair_the_same_distance_apart` | the tag alone | solutionReview › reasoning | `…${{b}}$.", "Only the first pair repeats both moves exactly."]` | `…${{b}}$.", "Only $({{p}}, {{q}})$ and $({{px}}, {{py}})$ repeats both moves."]` | explanation wrong |
| `mm_asvab_mk_8_8A_monthly_charge_that_levels_two_plans` |  | solutionReview › reasoning | `…{{x}}$ dollars dearer, so Pla…` | `…{{x}}$ dollars higher, so Pla…` | the same change as its sister questions |
| `mm_asvab_mk_8_8C_constant_that_puts_the_crossing_in_place` |  | attemptFeedback | `["The difference comes off the given constant, not the other way round."]` | `["The difference comes off the given constant, not the other way around."]` | the same change as its sister questions |
| `mm_asvab_mk_8_8C_what_a_false_statement_settles` |  | solutionReview › reasoning | `…$x$ terms cancelled, leavin…` | `…$x$ terms canceled, leavin…` | the same change as its sister questions |
| `mm_asvab_mk_8_8D_gap_between_two_partners_of_one_angle` | M222 | prompt | `…${{a}}^\circ$. How far apart are its co-interior and alternate partners?` | `…${{a}}^\circ$. How many degrees larger is its same-side interior angle than its alternate interior angle?` | wording or numbers |
|  |  | solutionReview › headline | `One partner matches the angle and the other completes a straight line.` | `Alternate interior angles match, and same-side interior angles add to $180^\circ$.` |  |
|  |  | solutionReview › reasoning | `["The alternate partner equals the angle at ${{a}}^\\circ$, while the co-interior partner is ${{sup}}^\\circ$.", "They sit ${{answer}}^\\circ$ apart."]` | `["The alternate interior angle is also ${{a}}^\\circ$. The same-side interior angle is ${{sup}}^\\circ$.", "That is ${{answer}}^\\circ$ larger."]` |  |
|  |  | solutionReview › answerSummary | `They are ${{answer}}^\circ$ apart.` | `It is ${{answer}}^\circ$ larger.` |  |
|  |  | attemptFeedback | `["The co-interior partner on its own is not the gap between the two."]` | `["Find both angles first, then subtract."]` |  |
|  |  | supportHints | `["Decide for each partner whether it matches the angle or supplements it."]` | `["Which of the two angles matches the given one?"]` |  |
| | | 2 more places | | | the same change |
| `mm_asvab_mk_8_9_sum_of_the_crossing_coordinates` | the tag alone | generator › constraints | `…"u+m1*u+b1>12", "answer!=d_…` | `…"u+m1*u+b1>12", "m1-gap>1", "answer!=d_…` | wording or numbers |
| `mm_asvab_mk_A_2A_claim_about_a_range_on_a_closed_domain` | the tag alone | solutionReview › reasoning | `…be the other way round."]` | `…be the other way around."]` | ambiguous |
| `mm_asvab_mk_A_2D_input_behind_a_chained_variation` | M209 | solutionReview › reasoning | `…{{k}}x$, so $z = {{j}}{{k}}x$.", "…` | `…{{k}}x$, so $z = {{jk}}x$.", "…` | explanation wrong |
|  |  | generator › derived › jk | `(none)` | `j*k` |  |
| `mm_asvab_mk_A_2I_system_with_a_refund` | M101 | prompt | `A canteen sold ${{n…` | `A cafeteria sold ${{n…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A canteen sold ${{n…` | `A cafeteria sold ${{n…` |  |
| `mm_asvab_mk_A_2I_claim_about_a_counting_and_money_system` |  | prompt | `A canteen sells san…` | `A cafeteria sells san…` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `A canteen sells san…` | `A cafeteria sells san…` |  |
| `mm_asvab_mk_A_3C_litres_left_before_a_tank_empties` |  | prompt | `…{{b}} - {{m}}x$ litres after $x…` | `…{{b}} - {{m}}x$ liters after $x…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…{{answer}}$ litres."]` | `…{{answer}}$ liters."]` |  |
|  |  | solutionReview › answerSummary | `It holds ${{answer}}$ litres.` | `It holds ${{answer}}$ liters.` |  |
|  |  | ccmrFidelity › sourcePrompt | `…{{b}} - {{m}}x$ litres after $x…` | `…{{b}} - {{m}}x$ liters after $x…` |  |
| `mm_asvab_mk_A_7A_vertex_from_standard_form` | the tag alone | prompt | `What is the vertex of $y = {{a}}x^2 - {{b}}x + {{c}}$?` | `What is the vertex of $y = {{a\|coef}}x^2 - {{b}}x + {{c}}$?` | wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `What is the vertex of $y = {{a}}x^2 - {{b}}x + {{c}}$?` | `What is the vertex of $y = {{a\|coef}}x^2 - {{b}}x + {{c}}$?` |  |
| `mm_asvab_mk_A_7A_claim_about_a_parabola_in_vertex_form` |  | prompt | `The parabola $y = {{a}}(x - {{h}})^2 + {{k}}$ opens upwards. Which statement is wrong?` | `The parabola $y = {{a}}(x - {{h}})^2 + {{k}}$ opens upward. Which statement is wrong?` | the same change as its sister questions |
|  |  | ccmrFidelity › sourcePrompt | `The parabola $y = {{a}}(x - {{h}})^2 + {{k}}$ opens upwards. Which statement is wrong?` | `The parabola $y = {{a}}(x - {{h}})^2 + {{k}}$ opens upward. Which statement is wrong?` |  |
| `mm_asvab_mk_A_7B_coefficient_total_from_two_zeros` | M210 | solutionReview › reasoning | `…{{r}}$ and $c = -{{r}}{{s}}$, so t…` | `…{{r}}$ and $c = -{{rs}}$, so t…` | explanation wrong |
|  |  | generator › derived › rs | `(none)` | `r*s` |  |
| `mm_asvab_mk_A_10A_subtract_from_a_doubled_polynomial` | M213, None | solutionReview › reasoning | `…the first gives $2{{a}}x^2 + 2{{b}}x + 2{{c}}$.", "Subtracting the second takes each term away, leaving ${{qa}}x^2 + {{qb}}x + {{qc…` | `…the first gives ${{a2}}x^2 + {{b2}}x + {{c2}}$.", "Subtracting the second takes each term away, leaving ${{qa\|coef}}x^2 + {{qb\|coef}}x + {{qc…` | explanation wrong; wording or numbers |
|  |  | solutionReview › answerSummary | `It is ${{qa}}x^2 + {{qb}}x + {{qc}}$.` | `It is ${{qa\|coef}}x^2 + {{qb\|coef}}x + {{qc}}$.` |  |
|  |  | generator › derived › a2 | `(none)` | `2*a` |  |
|  |  | generator › derived › b2 | `(none)` | `2*b` |  |
|  |  | generator › derived › c2 | `(none)` | `2*c` |  |
|  |  | choices › choice-a › label | `${{qa}}x^2 + {{qb}}x + {{qc}}$` | `${{qa\|coef}}x^2 + {{qb\|coef}}x + {{qc}}$` |  |
| | | 2 more places | | | the same change |
| `mm_asvab_mk_A_10D_two_brackets_one_subtracted` |  | generator › constraints | `["k*a-m*c>0", "m*d-k*b>0", "d-b!=m*d-k*b", "k*a!=m*c"]` | `["k*a-m*c>0", "m*d-k*b>0", "d-b!=m*d-k*b", "k*a!=m*c", "d!=b", "coef>1"]` | the same change as its sister questions |
| `mm_asvab_mk_A_10E_claim_about_a_monic_factorisation` | M211 | solutionReview › reasoning | `…{{q}})x + {{p}}{{q}}$.", …` | `…{{q}})x + {{p}} \\times {{q}}$.", …` | explanation wrong |
| `mm_asvab_mk_A_10F_expression_that_is_not_a_difference_of_squares` |  | solutionReview › reasoning | `…no such factorisation over the …` | `…no such factoring over the …` | the same change as its sister questions |
| `mm_asvab_mk_A_11A_combine_two_scaled_roots` | the tag alone | solutionReview › headline | `Reduce both roots to the same surd before adding.` | `Reduce both roots to the same root before adding.` | wording or numbers |
|  |  | attemptFeedback | `["Roots add only once the surd inside them matches."]` | `["Roots add only once the number under them matches."]` |  |
| `mm_asvab_mk_A_11B_power_of_a_scaled_term_over_a_power` | the tag alone | choices › choice-b › label | `${{kb}}x^{{{expBad}}}$` | `${{kb}}x{{expBad\|pow}}$` | wording or numbers |
| `mm_asvab_mk_A_11B_claim_about_two_powers_of_the_same_base` |  | generator › constraints | `["a>b", "a+b!=a*b"]` | `["a>b", "a+b!=a*b", "a-b>1"]` | the same change as its sister questions |
| `mm_asvab_mk_A2_6B_extra_capacity_of_a_larger_cubical_tank` |  | prompt | `…${{v}}$ cubic metres and another has side ${{s2}}$ metres. How muc…` | `…${{v}}$ cubic meters and another has side ${{s2}}$ meters. How muc…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…$\\sqrt[3]{{{v}}} = {{s}}$ metres.", "The …` | `…$\\sqrt[3]{{{v}}} = {{s}}$ meters.", "The …` |  |
|  |  | ccmrFidelity › sourcePrompt | `…${{v}}$ cubic metres and another has side ${{s2}}$ metres. How muc…` | `…${{v}}$ cubic meters and another has side ${{s2}}$ meters. How muc…` |  |
| `mm_asvab_mk_A2_6E_other_solution_of_an_absolute_value_equation` | M97 | solutionReview › headline | `The two solutions straddle the centre by the same distance.` | `The two solutions straddle the center by the same distance.` | ambiguous |
|  |  | attemptFeedback | `["The other solution lies on the far side of the centre, not beyond the one given."]` | `["The other solution lies on the far side of the center, not beyond the one given."]` |  |
| `mm_asvab_mk_A2_7B_how_much_a_box_beats_a_cube` | M215 | solutionReview › reasoning | `…${{v}} \\times {{v}}+{{p}} \\times {{v}}+{{q}}$, and …` | `…${{v}} \\times {{vp}} \\times {{vq}}$, and …` | explanation wrong |
|  |  | generator › derived › vp | `(none)` | `v+p` |  |
|  |  | generator › derived › vq | `(none)` | `v+q` |  |
| `mm_asvab_mk_A2_7E_what_the_cube_difference_divides_to` | M212 | solutionReview › reasoning | `…{{b}})({{a}}^{2} + {{a}}{{b}} + {{…` | `…{{b}})({{a}}^{2} + {{a}} \\times {{b}} + {{…` | explanation wrong |
| `mm_asvab_mk_A2_7F_lowest_terms_over_a_difference_of_squares` |  | solutionReview › headline | `Factor both halves before cancelling anything.` | `Factor both halves before canceling anything.` | the same change as its sister questions |
| `mm_asvab_mk_A2_7G_square_against_a_rectangle_on_the_same_side` | the tag alone | prompt | `…$\sqrt{{{a}}x^{{{e}}}}$ metres and a rectangle ${{L}}$ metres wide sha…` | `…$\sqrt{{{a}}x^{{{e}}}}$ meters and a rectangle ${{L}}$ meters wide sha…` | wording or numbers |
|  |  | solutionReview › reasoning | `…simplifies to ${{m}}x^{{{h}}}$, which…` | `…simplifies to ${{m}}x{{h\|pow}}$, which…` |  |
|  |  | ccmrFidelity › sourcePrompt | `…$\sqrt{{{a}}x^{{{e}}}}$ metres and a rectangle ${{L}}$ metres wide sha…` | `…$\sqrt{{{a}}x^{{{e}}}}$ meters and a rectangle ${{L}}$ meters wide sha…` |  |
| `mm_asvab_mk_A2_7G_claim_about_an_odd_exponent_under_a_root` |  | choices › choice-d › label | `The result is ${{m}}x^{{{h}}}\sqrt{x}$.` | `The result is ${{m}}x{{h\|pow}}\sqrt{x}$.` | the same change as its sister questions |
| `mm_asvab_mk_A2_7H_two_rational_powers_multiplied` | the tag alone | solutionReview › reasoning | `["The first is the ${{n}}$th root of ${{b1}}$, raised to ${{m}}$, which is ${{u}}^{{{m}}}$.", "The second gives ${{w}}^{{{q}}}$, and the product…` | `["${{u}}^{{{n}}} = {{b1}}$, so the first power is ${{u}}$ raised to ${{m}}$.", "${{w}}^{{{r}}} = {{b2}}$, so the second is ${{w}}$ raised to ${{q}}$. The product…` | teks tag; wording or numbers |

### `digitalSAT_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_sat_A_10A_3_missing-linear-coefficient_v21` | the tag alone | prompt | `…expression $({{a}}x^2 {{p\|signed}}x+{{c}})+({{d}}x^2 {{q\|signed}}x+{{f}})$ is equivalent to ${{A}}x^2+bx+{{C}}$. What …` | `…expression $({{a\|coef}}x^2{{p\|xterm}}{{c\|term}})+({{d\|coef}}x^2{{q\|xterm}}{{f\|term}})$ is equivalent to ${{A\|coef}}x^2+bx{{C\|term}}$. What …` | explanation unclear |
|  |  | solutionReview › reasoning | `…$x$-terms are ${{p}}x$ and ${{q}}x$.", "Their sum is $({{p}})+({{q}})={{B}}$, s…` | `…$x$-terms are ${{p\|coef}}x$ and ${{q\|coef}}x$.", "Their sum is $({{p}}){{q\|term}}={{B}}$, s…` |  |
| `mm_sat_A_10A_5_subtraction-constant-parameter_v21` | the tag alone | prompt | `…expression $({{a}}x^2+{{b}}x+k)-({{d}}x^2+{{e}}x {{f\|signed}})$ is equivalent to ${{A}}x^2+{{B}}x {{target\|signed}}$. What …` | `…expression $({{a\|coef}}x^2{{b\|xterm}}+k)-({{d\|coef}}x^2{{e\|xterm}} {{f\|term}})$ is equivalent to ${{A\|coef}}x^2{{B\|xterm}} {{target\|term}}$. What …` | explanation unclear |
| `mm_sat_A_10A_challenge_1_nested-subtraction-linear-coefficient_v21` | the tag alone | prompt | `…expression $({{a}}x^2+{{b}}x+{{c}})-[({{d}}x^2 {{e\|signed}}x+{{f}})-({{g}}x^2 {{h\|signed}}x+{{j}})]$ is e…` | `…expression $({{a\|coef}}x^2{{b\|xterm}}{{c\|term}})-[({{d\|coef}}x^2{{e\|xterm}}{{f\|term}})-({{g\|coef}}x^2{{h\|xterm}}{{j\|term}})]$ is e…` | explanation unclear |
|  |  | solutionReview › reasoning | `…bracket is $({{d}}x^2 {{e\|signed}}x+{{f}})-({{g}}x^2 {{h\|signed}}x+{{j}})$, whose $x$-coefficient is $({{e}})-({{h}})$.", "Subtracting that from ${{b}}$ gives $B={{b}}-({{e}})+({{h}})={{B}}$."]` | `…bracket is $({{d\|coef}}x^2{{e\|xterm}}{{f\|term}})-({{g\|coef}}x^2{{h\|xterm}}{{j\|term}})$, whose $x$-coefficient is $({{e}})-({{h}})$.", "Subtracting that from ${{b}}$ gives $B={{b}}-({{e}}){{h\|term}}={{B}}$."]` |  |
| `mm_sat_A_10A_challenge_2_equivalent-sum-parameter_v21` | the tag alone | prompt | `…values of $x$, $({{p}}x+{{r}})+({{q}}x+{{s}})=kx+{{constant}}$. What …` | `…values of $x$, $({{p\|coef}}x{{r\|term}}){{q\|xterm}}{{s\|term}})=kx{{constant\|term}}$. What …` | explanation unclear |
|  |  | solutionReview › reasoning | `["The $x$-terms combine to $({{p}})+({{q}})={{k}}$.", "Equivalence for all $x$ forces $k={{k}}$."]` | `["The $x$-terms combine to $({{p}}){{q\|term}}={{k}}$.", "Equivalence for all $x$ forces $k={{k}}$."]` |  |
| `mm_sat_A_10B_5_rectangle-area-product_v21` | the tag alone | generator › derived › a1 | `(none)` | `a+1` | explanation unclear; wording or numbers |
|  |  | choices › choice-a › label | `$({{a}}+1)x^2+{{M}}x+{{C}}$` | `${{a1}}x^2+{{M}}x+{{C}}$` |  |
| `mm_sat_A_10B_challenge_3_three-factor-linear-coefficient_v21` | the tag alone | prompt | `The product $x(x {{p\|signed}})(x {{q\|signed}})$ is $x^3+bx^2+cx$. What is the value of $b$?` | `The product $x(x {{p\|term}})(x {{q\|term}})$ is $x^3+bx^2+cx$. What is the value of $b$?` | explanation unclear |
|  |  | solutionReview › reasoning | `["Expanding $(x {{p\|signed}})(x {{q\|signed}})$ gives…` | `["Expanding $(x {{p\|term}})(x {{q\|term}})$ gives…` |  |
| `mm_sat_A_10C_challenge_3_quadratic-dividend-parameter_v21` | the tag alone | prompt | `For $x\ne {{negp}}$, $\dfrac{x^2+bx {{k\|signed}}}{x {{p\|signed}}}=x {{q\|signed}}$. What is the value of $b$?` | `For $x\ne {{negp}}$, $\dfrac{x^2+bx {{k\|term}}}{x {{p\|term}}}=x {{q\|term}}$. What is the value of $b$?` | explanation unclear |
|  |  | solutionReview › reasoning | `["$(x {{p\|signed}})(x {{q\|signed}})=x^2+({{p}}+{{q}})x+{{k}}$.", "Ma…` | `["$(x {{p\|term}})(x {{q\|term}})=x^2+({{p}}+{{q}})x{{k\|term}}$.", "Ma…` |  |
| `mm_sat_A_10D_challenge_2_factor-with-negative-common_v21` | the tag alone | choices › choice-d › label | `$-{{k}}x({{a}}x-{{b}})$` | `$-{{k}}x({{a}}x+{{B}})$` | explanation unclear; wording or numbers |
| `mm_sat_A_10E_4_missing_middle_coefficient_v21` | the tag alone | prompt | `…$x^2+bx {{product\|signed}}$ is equivalent to $(x {{p\|signed}})(x {{q\|signed}})$. What…` | `…$x^2+bx {{product\|term}}$ is equivalent to $(x {{p\|term}})(x {{q\|term}})$. What…` | explanation unclear |
|  |  | solutionReview › reasoning | `["$(x {{p\|signed}})(x {{q\|signed}})=x^2+({{p}}+{{q}})x+{{product}}$.", "So $b={{p}}+({{q}})={{sum}}$."]` | `["$(x {{p\|term}})(x {{q\|term}})=x^2+({{p}}+{{q}})x{{product\|term}}$.", "So $b={{p}}+({{q}})={{sum}}$."]` |  |
| `mm_sat_A_10E_5_factor_monic_negative_middle_v21` | the tag alone | prompt | `Which expression is equivalent to $x^2-{{sum}}x+{{product}}$?` | `Which expression is equivalent to $x^2-{{sum\|coef}}x{{product\|term}}$?` | explanation unclear |
|  |  | solutionReview › headline | `Positive constant, negative middle term: both factors subtract, $(x-{{p}})(x-{{q}})$.` | `Positive constant, negative middle term: both factors subtract, ${{p\|xshift}}{{q\|xshift}}$.` |  |
|  |  | solutionReview › reasoning | `…$-{{p}}+(-{{q}})=-{{sum}}$.", "So $x^2-{{sum}}x+{{product}}=(x-{{p}})(x-{{q}})$."]` | `…$-{{p}}+(-{{q}})=-{{sum}}$.", "So $x^2-{{sum\|coef}}x{{product\|term}}={{p\|xshift}}{{q\|xshift}}$."]` |  |
|  |  | solutionReview › commonError | `Using plus signs, which give $+{{sum}}x$, or mixed signs, which give a negative constant.` | `Using plus signs, which give $+{{sum\|coef}}x$, or mixed signs, which give a negative constant.` |  |
|  |  | solutionReview › answerSummary | `$(x-{{p}})(x-{{q}})$` | `${{p\|xshift}}{{q\|xshift}}$` |  |
|  |  | choices › choice-d › label | `$(x-{{p}})(x-{{q}})$` | `${{p\|xshift}}{{q\|xshift}}$` |  |
| | | 3 more places | | | the same change |
| `mm_sat_A_10E_challenge_3_coefficient_from_nonmonic_factors_v21` | the tag alone | prompt | `…polynomial ${{r}}x^2+bx {{constant\|signed}}$ is equivalent to $(x {{p\|signed}})({{r}}x {{q\|signed}})$. What…` | `…polynomial ${{r\|coef}}x^2+bx {{constant\|term}}$ is equivalent to $(x {{p\|term}})({{r\|coef}}x {{q\|term}})$. What…` | explanation unclear |
| `mm_sat_A_11A_1_simplify-single-radical_v21` | the tag alone | generator › constraints | `["m!=4", "m!=9", "k!=m"]` | `["m!=4", "m!=9", "k!=m", "m!=8"]` | explanation unclear; wording or numbers |
| `mm_sat_A_11A_2_combine-like-radicals_v21` | the tag alone | generator › constraints | `["m!=4", "m!=9", "a!=b"]` | `["m!=4", "m!=9", "a!=b", "m!=8"]` | explanation unclear; wording or numbers |
| `mm_sat_A_11A_4_subtract-like-radicals_v21` | the tag alone | generator › constraints | `["m!=4", "m!=9"]` | `["m!=4", "m!=9", "m!=8"]` | explanation unclear; wording or numbers |
| `mm_sat_A_11A_challenge_1_two-hidden-square-factors_v21` | M164, None | generator › constraints | `["m!=4", "m!=9"]` | `["m!=4", "m!=9", "m!=8"]` | wording or numbers; explanation unclear |
| `mm_sat_A_11A_challenge_2_radical-product-shared-core_v21` | the tag alone | solutionReview › reasoning | `["$\\sqrt{{{rad1}}}\\cdot\\sqrt{{{rad2}}}=\\sqrt{{{a}}^2{{b}}^2\\c…` | `["$\\sqrt{{{rad1}}}\\cdot\\sqrt{{{rad2}}}=\\sqrt{{{a}}^2\\cdot{{b}}^2\\c…` | explanation unclear |
| `mm_sat_A_11A_challenge_3_radical-coefficient-parameter_v21` | the tag alone | generator › constraints | `["a!=b", "a*b!=2*a", "a-b!=2*a"]` | `["a!=b", "a*b!=2*a", "a-b!=2*a", "m!=8"]` | explanation unclear; wording or numbers |
| `mm_sat_A_12B_1_evaluate-linear_v21` | the tag alone | prompt | `For $f(x)={{m}}x {{b\|signed}}$, what is the value of $f({{a}})$?` | `For $f(x)={{m\|coef}}x {{b\|term}}$, what is the value of $f({{a}})$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…$x$ in $f(x)={{m}}x {{b\|signed}}$ with {{a}}.", "Multiply first, then add the constant: $f({{a}})={{m}}({{a\|paren}}) {{b\|signed}}={{ma}} {{b\|signed}}={{answe…` | `…$x$ in $f(x)={{m\|coef}}x {{b\|term}}$ with {{a}}.", "Multiply first, then add the constant: $f({{a}})={{m}}({{a\|paren}}) {{b\|term}}={{ma}} {{b\|term}}={{answe…` |  |
| `mm_sat_A_12B_4_find-input-from-output_v21` | the tag alone | prompt | `For $f(x)={{m}}x {{b\|signed}}$, $f(k)={{out}}$. What is the value of $k$?` | `For $f(x)={{m\|coef}}x {{b\|term}}$, $f(k)={{out}}$. What is the value of $k$?` | explanation unclear |
|  |  | solutionReview › headline | `Solve ${{m}}k {{b\|signed}}={{out}}$: $k={{k}}$.` | `Solve ${{m\|coef}}k {{b\|signed}}={{out}}$: $k={{k}}$.` |  |
|  |  | solutionReview › reasoning | `…is {{out}}: ${{m}}k {{b\|signed}}={{out}}$.", "Undo the constant: ${{m}}k={{out}} {{negb\|signed}}={{mk}}$.", "Divide by {{m}}: $k=\\frac{{{mk}}}{{{m}}}={{k}}$. Check: ${{m}}({{k\|paren}}) {{b\|signed}}={{out}}…` | `…is {{out}}: ${{m\|coef}}k {{b\|signed}}={{out}}$.", "Undo the constant: ${{m\|coef}}k={{out}} {{negb\|term}}={{mk}}$.", "Divide by {{m}}: $k=\\frac{{{mk}}}{{{m}}}={{k}}$. Check: ${{m}}({{k\|paren}}) {{b\|term}}={{out}}…` |  |
| `mm_sat_A_12B_5_compare-function-values_v21` | the tag alone | prompt | `For $f(x)={{m}}x {{b\|signed}}$, what is the value of $f({{p}})-f({{q}})$?` | `For $f(x)={{m\|coef}}x {{b\|term}}$, what is the value of $f({{p}})-f({{q}})$?` | explanation unclear |
|  |  | solutionReview › reasoning | `["$f({{p}})={{m}}({{p\|paren}}) {{b\|signed}}={{fp}}$ and $f({{q}})={{m}}({{q\|paren}}) {{b\|signed}}={{fq}}$…` | `["$f({{p}})={{m}}({{p\|paren}}) {{b\|term}}={{fp}}$ and $f({{q}})={{m}}({{q\|paren}}) {{b\|term}}={{fq}}$…` |  |
| `mm_sat_A_12B_challenge_2_two-functions-combined_v21` | the tag alone | prompt | `…functions $f(x)={{m1}}x {{b1\|signed}}$ and $g(x)={{m2}}x {{b2\|signed}}$ are li…` | `…functions $f(x)={{m1\|coef}}x {{b1\|term}}$ and $g(x)={{m2\|coef}}x {{b2\|term}}$ are li…` | explanation unclear |
|  |  | solutionReview › reasoning | `["$f({{a}})={{m1}}({{a\|paren}}) {{b1\|signed}}={{fa}}$.", "$g({{a}})={{m2}}({{a\|paren}}) {{b2\|signed}}={{ga}}$.", "Add the two outputs: $f({{a}})+g({{a}})={{fa}}+{{ga\|paren}}={{answe…` | `["$f({{a}})={{m1}}({{a\|paren}}) {{b1\|term}}={{fa}}$.", "$g({{a}})={{m2}}({{a\|paren}}) {{b2\|term}}={{ga}}$.", "Add the two outputs: $f({{a}})+g({{a}})={{fa}}{{ga\|term}}={{answe…` |  |
| `mm_sat_A_12B_challenge-quadratic-change_v21` | the tag alone | solutionReview › reasoning | `…${{a}}(2\\cdot{{p}}+1)+({{b}})={{ans}}$.…` | `…${{a}}(2\\cdot{{p}}+1){{b\|term}}={{ans}}$.…` | wording or numbers |
|  |  | prompt | `For $f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$, which expression gives $f({{p1}})-f({{p}})$?` | `For $f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$, what is the value of $f({{p1}})-f({{p}})$?` |  |
| `mm_sat_A_12B_challenge-reciprocal-function-value_v21` |  | prompt | `For $g(x)=\dfrac{{{A}}}{x-{{h}}} {{k\|signed}}$, what is the value of $g({{x0}})$?` | `For $g(x)=\dfrac{{{A}}}{x-{{h}}} {{k\|term}}$, what is the value of $g({{x0}})$?` | the same change as its sister questions |
| `mm_sat_A_12E_adv_3_shifted-quadratic-formula_v21` | the tag alone | prompt | `…the formula $y={{a}}(x {{nh\|signed}})^2 {{k\|signed}}$, $y={{…` | `…the formula $y={{a\|coef}}(x {{nh\|term}})^2 {{k\|term}}$, $y={{…` | ambiguous |
|  |  | solutionReview › reasoning | `["$(x {{nh\|signed}})^2=\\df…` | `["$(x {{nh\|term}})^2=\\df…` |  |
| `mm_sat_A_12E_adv_challenge_2_parallel-resistance_v21` | the tag alone | prompt | `…$a$, and $b$. If $a={{a}}$, $b={{b}}$, what is $R$?` | `…$a$, and $b$. If $R={{R}}$ and $a={{a}}$, what is $b$?` | teks tag |
|  |  | generator › parameters › hi | `{"type": "int", "min": 0, "max": 1}` | `(none)` |  |
|  |  | generator › derived › dSum | `(t+u)*(t+u)` | `a+R` |  |
|  |  | generator › derived › dDifference | `(t-u)*(t+u)` | `(none)` |  |
|  |  | generator › derived › dHarmonicConfusion | `hi*(2*t*u)+(1-hi)*(t*u/2)` | `(none)` |  |
|  |  | generator › derived › dDiff | `(none)` | `a-R` |  |
| | | 10 more places | | | the same change |
| `mm_sat_A_12E_challenge_2_solve-parameter-generated_v21` | the tag alone | prompt | `In the equation ${{a}}x+{{b}}y={{c}}$, $x={{x}}$. What is $y$?` | `In the equation ${{a\|coef}}x+{{b\|coef}}y={{c}}$, $x={{x}}$. What is $y$?` | ambiguous; explanation wrong; explanation unclear |
|  |  | solutionReview › reasoning | `…$x={{x}}$ into ${{a}}x+{{b}}y={{c}}$: ${{a}}({{x\|paren}})+{{b}}y={{c}}$.", "Move the known term: ${{b}}y={{c}}-…` | `…$x={{x}}$ into ${{a\|coef}}x+{{b\|coef}}y={{c}}$: ${{a}}({{x\|paren}})+{{b\|coef}}y={{c}}$.", "Move the known term: ${{b\|coef}}y={{c}}-…` |  |
|  |  | generator › parameters › x › exclude | `(none)` | `[0]` |  |
| `mm_sat_A_2B_2_two_points_equation_v21` | the tag alone | solutionReview › answerSummary | `$y={{m}}x {{b\|signed}}$` | `$y={{m\|coef}}x {{b\|term}}$` | explanation unclear |
|  |  | choices › choice-a › label | `$y={{m}}x {{b\|signed}}$` | `$y={{m\|coef}}x {{b\|term}}$` |  |
|  |  | choices › choice-b › label | `$y={{mneg}}x {{b\|signed}}$` | `$y={{mneg\|coef}}x {{b\|term}}$` |  |
|  |  | choices › choice-c › label | `$y={{m}}x {{b_alt\|signed}}$` | `$y={{m\|coef}}x {{b_alt\|term}}$` |  |
|  |  | choices › choice-d › label | `$y={{dx}}x {{b\|signed}}$` | `$y={{dx\|coef}}x {{b\|term}}$` |  |
| `mm_sat_A_2B_3_point_slope_form_v21` | the tag alone | solutionReview › answerSummary | `$y-({{y1}})={{m\|coef}}(x-({{x1}}))$` | `$y-{{y1}}={{m\|coef}}{{x1\|xshift}}$` | explanation unclear; wording or numbers |
|  |  | choices › choice-a › label | `$y-({{y1}})={{m\|coef}}(x-({{x1}}))$` | `$y-{{y1}}={{m\|coef}}{{x1\|xshift}}$` |  |
|  |  | choices › choice-b › label | `$y+({{y1}})={{m\|coef}}(x-({{x1}}))$` | `$y{{y1\|signed}}={{m\|coef}}{{x1\|xshift}}$` |  |
|  |  | choices › choice-c › label | `$y-({{y1}})={{m\|coef}}(x+({{x1}}))$` | `$y-{{y1}}={{m\|coef}}(x{{x1\|term}})$` |  |
|  |  | choices › choice-d › label | `$y-({{y1}})={{mneg\|coef}}(x-({{x1}}))$` | `$y-{{y1}}={{mneg\|coef}}{{x1\|xshift}}$` |  |
| `mm_sat_A_2B_5_intercept_parameter_v21` | the tag alone | solutionReview › reasoning | `["Substitute $x={{x1}}$ and $y={{y1}}$ into $y={{m}}x+b$ and solve for $b$."]` | `["Put in the point: ${{y1}}={{m}}({{x1}})+b$.", "So ${{y1}}={{mx}}+b$, and $b={{y1}}-{{mx\|paren}}={{b}}$."]` | explanation unclear |
|  |  | generator › derived › mx | `(none)` | `m*x1` |  |
| `mm_sat_A_2B_6_fractional_slope_two_points_v21` | the tag alone | solutionReview › answerSummary | `$y-({{y1}})=\frac{ {{dy}} }{ {{q}} }(x-({{x1}}))$` | `$y-{{y1}}=\frac{ {{dy}} }{ {{q}} }{{x1\|xshift}}$` | explanation unclear; wording or numbers |
|  |  | generator › derived › qs | `(none)` | `sgn*q` |  |
|  |  | generator › constraints | `["p!=q", "p!=1"]` | `["p!=q", "p!=1", "gcd(p,q)==1"]` |  |
|  |  | choices › choice-a › label | `$y-({{y1}})=\frac{ {{dy}} }{ {{q}} }(x-({{x1}}))$` | `$y-{{y1}}=\frac{ {{dy}} }{ {{q}} }{{x1\|xshift}}$` |  |
|  |  | choices › choice-b › label | `$y-({{y1}})=\frac{ {{q}} }{ {{dy}} }(x-({{x1}}))$` | `$y-{{y1}}=\frac{ {{qs}} }{ {{p}} }{{x1\|xshift}}$` |  |
|  |  | choices › choice-c › label | `$y-({{y1}})=\frac{ {{ndy}} }{ {{q}} }(x-({{x1}}))$` | `$y-{{y1}}=\frac{ {{ndy}} }{ {{q}} }{{x1\|xshift}}$` |  |
| | | 1 more places | | | the same change |
| `mm_sat_A_2E_1_parallel_slope_intercept_v21` | the tag alone | generator › derived › mx | `(none)` | `m*x1` | explanation unclear |
|  |  | solutionReview › reasoning | `…same slope.", "Substitute the new point into $y={{m}}x+b$ to determine the new intercept."]` | `…same slope.", "Put the point into $y={{m}}x+b$: ${{y1}}={{mx}}+b$, so $b={{b1}}$."]` |  |
| `mm_sat_A_2E_2_parallel_standard_form_v21` | the tag alone | solutionReview › reasoning | `…$x$ and $y$.", "Substitute the new point to determine the constant."]` | `…$x$ and $y$.", "Put in the point: ${{A}}({{x1}})+{{B}}({{y1}})={{C1}}$."]` | explanation unclear |
| `mm_sat_A_2F_1_perpendicular_point_slope_v21` | the tag alone | solutionReview › answerSummary | `$y-({{y1}})=-\frac{1}{ {{m}} }(x-({{x1}}))$` | `$y-{{y1}}=-\frac{1}{ {{m}} }{{x1\|xshift}}$` | explanation unclear; wording or numbers |
|  |  | choices › choice-a › label | `$y-({{y1}})=-\frac{1}{ {{m}} }(x-({{x1}}))$` | `$y-{{y1}}=-\frac{1}{ {{m}} }{{x1\|xshift}}$` |  |
|  |  | choices › choice-b › label | `$y-({{y1}})=\frac{1}{ {{m}} }(x-({{x1}}))$` | `$y-{{y1}}=\frac{1}{ {{m}} }{{x1\|xshift}}$` |  |
|  |  | choices › choice-c › label | `$y-({{y1}})=-{{m}}(x-({{x1}}))$` | `$y-{{y1}}=-{{m}}{{x1\|xshift}}$` |  |
|  |  | choices › choice-d › label | `$y+({{y1}})=-\frac{1}{ {{m}} }(x-({{x1}}))$` | `$y{{y1\|signed}}=-\frac{1}{ {{m}} }{{x1\|xshift}}$` |  |
| `mm_sat_A_2F_2_perpendicular_standard_form_v21` | the tag alone | solutionReview › headline | `Rotate the coefficient relationship for a perpendicular slope.` | `Flip the slope and change its sign, then use the point.` | explanation unclear |
| `mm_sat_A_2F_3_perpendicular_slope_two_points_v21` | M165, None | generator › derived › qs | `(none)` | `sgn*q` | wording or numbers; explanation unclear |
|  |  | generator › derived › nqs | `(none)` | `-sgn*q` |  |
|  |  | generator › constraints | `["p!=q"]` | `["p!=q", "gcd(p,q)==1"]` |  |
|  |  | solutionReview › reasoning | `…perpendicular slope is $-\\frac{ {{q}} }{ {{dy}} }$."]` | `…perpendicular slope is $\\frac{ {{nqs}} }{ {{p}} }$."]` |  |
|  |  | solutionReview › answerSummary | `$-\frac{ {{q}} }{ {{dy}} }$` | `$\frac{ {{nqs}} }{ {{p}} }$` |  |
|  |  | choices › choice-b › label | `$-\frac{ {{q}} }{ {{dy}} }$` | `$\frac{ {{nqs}} }{ {{p}} }$` |  |
| | | 2 more places | | | the same change |
| `mm_sat_A_2F_6_perpendicular_standard_parameter_v21` | the tag alone | generator › derived › Bq | `(none)` | `B*q` | explanation unclear |
|  |  | generator › derived › nBq | `(none)` | `-B*q` |  |
|  |  | solutionReview › reasoning | `…slope $-{{A}}/{{B}}$; the second has slope $-p/{{q}}$.", "For perpendicular lines their product is $-1$, which gives $p={{p}}$…` | `…slope $-{{A}}/{{B}}$. The second has slope $-p/{{q}}$.", "Perpendicular slopes multiply to $-1$: ${{A}}p/{{Bq}}=-1$.", "So ${{A}}p={{nBq}}$, and $p={{p}}$…` |  |
| `mm_sat_A_2F_7_perpendicular_rational_step_output_v21` | the tag alone | generator › derived › nqs | `(none)` | `-sgn*q` | explanation unclear |
|  |  | solutionReview › reasoning | `…of $\\ell$ is ${{dy}}/{{q}}$, so the perpendicular slope is $-{{q}}/{{dy}}$.", "From $x={{x1}}$ to $x={{x2}}$ the change in $x$ is {{run}}, so the change in $y$ is {{rise}}."]` | `…of $\\ell$ is $\\frac{ {{dy}} }{ {{q}} }$, so the perpendicular slope is $\\frac{ {{nqs}} }{ {{p}} }$.", "From $x={{x1}}$ to $x={{x2}}$ the change in $x$ is {{run}}. The change in $y$ is $\\frac{ {{nqs}} }{ {{p}} }\\cdot {{run…` |  |
| `mm_sat_A_2H_8_minimum_integer_under_constraint_v21` | the tag alone | generator › derived › by0 | `(none)` | `b*y0` | explanation unclear |
|  |  | generator › derived › need | `(none)` | `T-b*y0` |  |
|  |  | generator › derived › x1 | `(none)` | `xmin-1` |  |
|  |  | generator › derived › ax1 | `(none)` | `a*(xmin-1)` |  |
|  |  | generator › derived › axm | `(none)` | `a*xmin` |  |
|  |  | solutionReview › reasoning | `["With $y={{y0}}$, $x={{xmin}}-1$ falls short of the target by {{gap}}.", "Increasing $x$ to {{xmin}} adds {{a}}, which is enough to satisfy the requirement."]` | `["With $y={{y0}}$: ${{a}}x+{{by0}}\\ge {{T}}$, so ${{a}}x\\ge {{need}}$.", "$x={{x1}}$ gives only {{ax1}}. $x={{xmin}}$ gives {{axm}}, which is enough.", "The least value is $x={{xmin}}$."]` |  |
| `mm_sat_A_2I_5_lines_from_point_slopes_v21` | the tag alone | solutionReview › answerSummary | `$\begin{cases}y-({{y0}})={{m1\|coef}}(x-({{x0}}))\\y-({{y0}})={{m2\|coef}}(x-({{x0}}))\end{cases}$` | `$\begin{cases}y-{{y0}}={{m1\|coef}}{{x0\|xshift}}\\y-{{y0}}={{m2\|coef}}{{x0\|xshift}}\end{cases}$` | explanation unclear; wording or numbers |
|  |  | choices › choice-b › label | `$\begin{cases}y-({{y0}})={{m1\|coef}}(x-({{x0}}))\\y-({{y0}})={{m2\|coef}}(x-({{x0}}))\end{cases}$` | `$\begin{cases}y-{{y0}}={{m1\|coef}}{{x0\|xshift}}\\y-{{y0}}={{m2\|coef}}{{x0\|xshift}}\end{cases}$` |  |
|  |  | choices › choice-c › label | `$\begin{cases}y+({{y0}})={{m1\|coef}}(x-({{x0}}))\\y+({{y0}})={{m2\|coef}}(x-({{x0}}))\end{cases}$` | `$\begin{cases}y{{y0\|signed}}={{m1\|coef}}{{x0\|xshift}}\\y{{y0\|signed}}={{m2\|coef}}{{x0\|xshift}}\end{cases}$` |  |
|  |  | choices › choice-d › label | `$\begin{cases}y-({{y0}})={{m1\|coef}}(x+({{x0}}))\\y-({{y0}})={{m2\|coef}}(x+({{x0}}))\end{cases}$` | `$\begin{cases}y-{{y0}}={{m1\|coef}}(x{{x0\|term}})\\y-{{y0}}={{m2\|coef}}(x{{x0\|term}})\end{cases}$` |  |
|  |  | choices › choice-a › label | `$\begin{cases}y-({{x0}})={{m1\|coef}}(x-({{y0}}))\\y-({{x0}})={{m2\|coef}}(x-({{y0}}))\end{cases}$` | `$\begin{cases}y-{{x0}}={{m1\|coef}}{{y0\|xshift}}\\y-{{x0}}={{m2\|coef}}{{y0\|xshift}}\end{cases}$` |  |
| `mm_sat_A_2I_7_break_even_system_v21` | the tag alone | generator › constraints | `["r1!=r2", "f1!=f2"]` | `["r1!=r2", "f1!=f2", "(f2-f1)%(r1-r2)==0"]` | explanation unclear; wording or numbers |
| `mm_sat_A_3A_challenge_2_compare-representations_v21` |  | prompt | `…represented by $y={{mq}}x+{{bq}}$. What …` | `…represented by $y={{mq\|coef}}x{{bq\|term}}$. What …` | the same change as its sister questions |
| `mm_sat_A_3A_challenge_3_coordinate-parameter-slope_v21` | M161 | solutionReview › reasoning | `…"Add 2: $k=2 {{run\|signed}}={{k}}$.…` | `…"Add 2: $k=2 {{run\|term}}={{k}}$.…` | ambiguous |
| `mm_sat_A_3C_challenge_2_equation-from-intercepts_v21` |  | choices › choice-c › label | `$y={{m}}x {{yint\|signed}}$` | `$y={{m\|coef}}x {{yint\|term}}$` | the same change as its sister questions |
|  |  | choices › choice-d › label | `$y={{negm}}x {{yint\|signed}}$` | `$y={{negm\|coef}}x {{yint\|term}}$` |  |
|  |  | choices › choice-a › label | `$y={{m}}x {{wrongb\|signed}}$` | `$y={{m\|coef}}x {{wrongb\|term}}$` |  |
|  |  | choices › choice-b › label | `$y={{xint}}x {{yint\|signed}}$` | `$y={{xint\|coef}}x {{yint\|term}}$` |  |
|  |  | solutionReview › headline | `Slope from the two intercepts, $y$-intercept read off: $y={{m}}x {{yint\|signed}}$.` | `Slope from the two intercepts, $y$-intercept read off: $y={{m\|coef}}x {{yint\|term}}$.` |  |
|  |  | solutionReview › reasoning | `…the line is $y={{m}}x {{yint\|signed}}$. Check: at $x={{xint}}$, ${{m}}({{xint}}) {{yint\|signed}}=0$."]` | `…the line is $y={{m\|coef}}x {{yint\|term}}$. Check: at $x={{xint}}$, ${{m}}({{xint}}) {{yint\|term}}=0$."]` |  |
| | | 1 more places | | | the same change |
| `mm_sat_A_3D_1_point-satisfies-inequality_v21` | the tag alone | prompt | `Which point is in the solution set of $y>{{m}}x {{b\|signed}}$?` | `Which point is in the solution set of $y>{{m\|coef}}x {{b\|term}}$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…${{m}}({{x\|paren}}) {{b\|signed}}={{bound…` | `…${{m}}({{x\|paren}}) {{b\|term}}={{bound…` |  |
| `mm_sat_A_3D_challenge_1_parameter-boundary-point_v21` | the tag alone | prompt | `The point $({{x}},{{y}})$ lies on the boundary line of $y\le kx+{{b}}$. What is the value of $k$?` | `The point $({{x}},{{y}})$ lies on the boundary line of $y\le kx{{b\|term}}$. What is the value of $k$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…line, $y=kx {{b\|signed}}$ holds exactly.", "Substitute $({{x}},{{y}})$: ${{y}}=k\\cdot {{x}} {{b\|signed}}$.", "So…` | `…line, $y=kx {{b\|term}}$ holds exactly.", "Substitute $({{x}},{{y}})$: ${{y}}=k\\cdot {{x}} {{b\|term}}$.", "So…` |  |
| `mm_sat_A_3E_1_vertical-shift-intercept_v21` | the tag alone | prompt | `The function $f(x)={{m}}x…` | `The function $f$ is defined by $f(x)={{m}}x…` | explanation unclear; wording or numbers |
| `mm_sat_A_3E_2_same-slope-different-intercept_v21` | the tag alone | prompt | `…graphs of $f(x)={{m}}x {{b1\|signed}}$ and $g(x)={{m}}x {{b2\|signed}}$ are li…` | `…graphs of $f(x)={{m\|coef}}x {{b1\|term}}$ and $g(x)={{m\|coef}}x {{b2\|term}}$ are li…` | explanation unclear |
| `mm_sat_A_3E_5_intercept-change_v21` | the tag alone | prompt | `The line $y={{m}}x {{b\|signed}}$ is tra…` | `The line $y={{m\|coef}}x {{b\|term}}$ is tra…` | explanation unclear |
| `mm_sat_A_3E_challenge_2_parameter-pass-through-point_v21` | the tag alone | prompt | `…$g(x)=f(x)+k$ and $f(x)={{m}}x {{b\|signed}}$, passe…` | `…$g(x)=f(x)+k$ and $f(x)={{m\|coef}}x {{b\|term}}$, passe…` | explanation unclear |
|  |  | solutionReview › reasoning | `…$f({{x}})={{m}}({{x\|paren}}) {{b\|signed}}={{fx}}$…` | `…$f({{x}})={{m}}({{x\|paren}}) {{b\|term}}={{fx}}$…` |  |
| `mm_sat_A_3F_1_intersection-from-two-lines_v21` |  | prompt | `…graphs of $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$ inters…` | `…graphs of $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$ inters…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$ gives …` | `["${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$ gives …` |  |
| `mm_sat_A_3F_challenge_2_intersection-derived-sum_v21` | the tag alone | prompt | `…graphs of $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$ inters…` | `…graphs of $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$ inters…` | explanation unclear |
|  |  | solutionReview › reasoning | `…same $y$: ${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{p}}$, which is $p$.", "Then $q={{m…` | `…same $y$: ${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{p}}$, which is $p$.", "Then …` |  |
| `mm_sat_A_3G_2_meeting-time-interpretation_v21` | the tag alone | generator › constraints | `(none)` | `["d>=30*t", "d<=65*t"]` | explanation unclear; wording or numbers |
| `mm_sat_A_3G_5_graph-solution-context_v21` |  | prompt | `…given by $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$, where…` | `…given by $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$, where…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `["${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$ gives …` | `["${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$ gives …` |  |
| `mm_sat_A_3G_challenge_3_infer-intersection-from-models_v21` | the tag alone | prompt | `…models are $f(x)={{m1}}x {{b1\|signed}}$ and $g(x)={{m2}}x {{b2\|signed}}$. Their…` | `…models are $f(x)={{m1\|coef}}x {{b1\|term}}$ and $g(x)={{m2\|coef}}x {{b2\|term}}$. Their…` | explanation unclear |
|  |  | solutionReview › reasoning | `…are equal: ${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{p}}$.", "Check: both give ${{m1}}…` | `…are equal: ${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{p}}$.", "Check: both give $…` |  |
| `mm_sat_A_3H_1_point-satisfies-system_v21` | the tag alone | prompt | `Which point satisfies both $y\ge {{m1}}x {{b1\|signed}}$ and $y\le {{m2}}x {{b2\|signed}}$?` | `Which point satisfies both $y\ge {{m1\|coef}}x {{b1\|term}}$ and $y\le {{m2\|coef}}x {{b2\|term}}$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…${{m1}}({{x\|paren}}) {{b1\|signed}}={{low}}$ and the upper line gives ${{m2}}({{x\|paren}}) {{b2\|signed}}={{high}…` | `…${{m1}}({{x\|paren}}) {{b1\|term}}={{low}}$ and the upper line gives ${{m2}}({{x\|paren}}) {{b2\|term}}={{high}…` |  |
| `mm_sat_A_3H_3_context-feasible-combination_v21` | the tag alone | prompt | `A theater sells adult tickets for {{a}} dollars and student tickets for {{s}} dollars. It must sell at least {{nmin}} tickets and collect at most {…` | `A school buys adult tickets for {{a}} dollars each and student tickets for {{s}} dollars each. It must buy at least {{nmin}} tickets and can spend at most {…` | explanation unclear; wording or numbers |
|  |  | generator › constraints | `["a!=s"]` | `["a!=s", "s*nmin<=budget"]` |  |
|  |  | solutionReview › reasoning | `…{{nmin}}$.", "The money collected is ${{a}}…` | `…{{nmin}}$.", "The money spent is ${{a}}…` |  |
| `mm_sat_A_3H_challenge_2_integer-points-vertical-slice_v21` | the tag alone | prompt | `…satisfies $y\ge {{m}}x {{c\|signed}}$ and $y…` | `…satisfies $y\ge {{m\|coef}}x {{c\|term}}$ and $y…` | explanation unclear |
|  |  | solutionReview › reasoning | `…${{m}}({{x}}) {{c\|signed}}={{low}}…` | `…${{m}}({{x}}) {{c\|term}}={{low}}…` |  |
| `mm_sat_A_3H_challenge_3_intersection-feasible-vertex_v21` |  | prompt | `…region are $y={{m1}}x {{b1\|signed}}$ and $y={{m2}}x {{b2\|signed}}$. They …` | `…region are $y={{m1\|coef}}x {{b1\|term}}$ and $y={{m2\|coef}}x {{b2\|term}}$. They …` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…same $y$: ${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{x}}$.", "Check: ${{m1}}({{x\|paren}…` | `…same $y$: ${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$.", "Collect terms: $({{m1}}-{{m2\|paren}})x={{b2}}-{{b1\|paren}}$. The coefficient of $x$ is {{dm}} and the right side is {{db}}, so $x={{x}}$.", "Check: ${{m1}}({{x\|…` |  |
| `mm_sat_A_4C_ch2_compare_models_v21` | the tag alone | prompt | `…model A is $y={{m}}x {{b\|signed}}$ and model B is $y={{m2}}x {{b2\|signed}}$. Which…` | `…model A is $y={{m\|coef}}x {{b\|term}}$ and model B is $y={{m2\|coef}}x {{b2\|term}}$. Which…` | wording or numbers |
| `mm_sat_A_4C_ch3_parameter_prediction_v21` |  | solutionReview › reasoning | `…${{y0}}=m\\cdot {{x0}} {{b\|signed}}$, so ${{x0}}m={{y0}}-{{b\|paren}}={{mx0}}$ and $m=\\frac{{{mx0}}}{{{x0}}}={{m0}}$.", "At $x={{x1}}$: ${{m0}}({{x1}}) {{b\|signed}}={{mx1}} {{b\|signed}}={{answe…` | `…${{y0}}=m\\cdot {{x0}} {{b\|term}}$, so ${{x0\|coef}}m={{y0}}-{{b\|paren}}={{mx0}}$ and $m=\\frac{{{mx0}}}{{{x0}}}={{m0}}$.", "At $x={{x1}}$: ${{m0}}({{x1}}) {{b\|term}}={{mx1}} {{b\|term}}={{answe…` | the same change as its sister questions |
|  |  | prompt | `…form $y=mx {{b\|signed}}$. The m…` | `…form $y=mx {{b\|term}}$. The m…` |  |
| `mm_sat_A_5A_1_variable_both_sides_v21` | M163 | solutionReview › reasoning | `["Collect the variable terms on one side of the equation.", "Then isolate $x$; the equation was generated so that its solution is ${{x}}$."]` | `["Subtract ${{c}}x$ from both sides: ${{ac\|coef}}x{{b\|term}}={{d}}$.", "Move the constant: ${{ac\|coef}}x={{acx}}$.", "Divide by {{ac}}: $x={{x}}$."]` | explanation unclear |
|  |  | generator › derived › ac | `(none)` | `a-c` |  |
|  |  | generator › derived › acx | `(none)` | `(a-c)*x` |  |
|  |  | generator › constraints | `["a!=c", "d!=0"]` | `["a!=c", "d!=0", "a-c!=1", "c<a"]` |  |
| `mm_sat_A_5A_2_two_step_v21` | the tag alone | solutionReview › reasoning | `["Undo the constant term and then divide by the coefficient of $x$."]` | `["Move the constant: ${{a}}x={{ax}}$.", "Divide by {{a}}: $x={{x}}$.", "Check: ${{a}}({{x}}){{b\|term}}={{rhs}}$."]` | explanation unclear |
|  |  | generator › derived › ax | `(none)` | `a*x` |  |
| `mm_sat_A_5A_3_context_equation_v21` | the tag alone | solutionReview › reasoning | `…${{fee}}+{{rate}}m={{total}}$.", "Subtract the one-time fee, then divide by the charge per mile."]` | `…${{fee}}+{{rate}}m={{total}}$.", "Subtract the fee: ${{rate}}m={{rm}}$. Divide by {{rate}}: $m={{miles}}$."]` | explanation unclear |
|  |  | generator › derived › rm | `(none)` | `rate*miles` |  |
| `mm_sat_A_5A_4_distribution_v21` | the tag alone | solutionReview › reasoning | `["Divide by {{a}} first or distribute {{a}}; either approach leads to the same linear equation."]` | `["Divide both sides by {{a}}: $x{{b\|term}}={{inside}}$.", "Move the constant: $x={{x}}$.", "Check: ${{a}}({{x}}{{b\|term}})={{a}}({{inside}})={{rhs}}$."]` | explanation unclear |
|  |  | generator › constraints | `(none)` | `["a!=1", "a!=-1"]` |  |
| `mm_sat_A_5A_5_reverse_constant_v21` | the tag alone | solutionReview › reasoning | `["Substitute $x={{x}}$ into the equation and solve the resulting equation for the constant $b$."]` | `["Put in $x={{x}}$: ${{a}}({{x}})+b={{rhs}}$.", "So ${{ax}}+b={{rhs}}$, and $b={{rhs}}-{{ax\|paren}}={{b}}$."]` | explanation unclear |
|  |  | generator › derived › ax | `(none)` | `a*x` |  |
| `mm_sat_A_5A_challenge_1_nested_both_sides_v21` | the tag alone | solutionReview › reasoning | `["Distribute {{a}}, collect the variable terms, and then isolate $x$."]` | `["Distribute and combine constants: ${{a}}x{{k\|term}}={{d}}x{{e\|term}}$.", "Collect the $x$-terms on the left and the constants on the right: ${{ad\|coef}}x={{adx}}$.", "Divide by {{ad}}: $x={{x}}$."]` | explanation unclear |
|  |  | generator › derived › k | `(none)` | `a*b+c` |  |
|  |  | generator › derived › ad | `(none)` | `a-d` |  |
|  |  | generator › derived › adx | `(none)` | `(a-d)*x` |  |
|  |  | generator › constraints | `["a!=d", "e!=0"]` | `["a!=d", "e!=0", "a-d!=1"]` |  |
| `mm_sat_A_5A_challenge_2_equal_cost_v21` | the tag alone | solutionReview › reasoning | `["Model each total charge as a linear expression in the number of hours and solve the resulting equation."]` | `["After $h$ hours the charges are ${{baseA}}+{{rateA}}h$ and ${{baseB}}+{{rateB}}h$.", "Set them equal and collect terms: ${{dr\|coef}}h={{db}}$.", "So $h={{hours}}$."]` | explanation unclear |
|  |  | generator › derived › dr | `(none)` | `rateA-rateB` |  |
|  |  | generator › derived › db | `(none)` | `baseB-baseA` |  |
| `mm_sat_A_5B_1_positive_coefficient_v21` | the tag alone | solutionReview › reasoning | `["Subtract the constant term, then divide by the positive coefficient of $x$."]` | `["Move the constant: ${{a}}x<{{at}}$.", "Divide by {{a}}, a positive number, so the sign stays: $x<{{t}}$."]` | explanation unclear |
|  |  | generator › derived › at | `(none)` | `a*t` |  |
| `mm_sat_A_5B_2_negative_coefficient_v21` | the tag alone | solutionReview › reasoning | `["After isolating the variable term, divide by a negative number and reverse the inequality sign."]` | `["Move the constant: ${{a}}x\\ge {{at}}$.", "Divide by {{a}}. Dividing by a negative number turns the sign around: $x\\le {{t}}$."]` | explanation unclear |
|  |  | generator › derived › at | `(none)` | `a*t` |  |
| `mm_sat_A_5B_3_variables_both_sides_v21` | M163 | solutionReview › reasoning | `["Move the $x$-terms to one side and the constants to the other. The generated coefficient difference is positive."]` | `["Subtract ${{c}}x$ from both sides: ${{ac\|coef}}x{{b\|term}}>{{d}}$.", "Move the constant: ${{ac\|coef}}x>{{act}}$.", "Divide by {{ac}}, a positive number, so the sign stays: $x>{{t}}$."]` | explanation unclear |
|  |  | generator › derived › ac | `(none)` | `a-c` |  |
|  |  | generator › derived › act | `(none)` | `(a-c)*t` |  |
|  |  | generator › constraints | `["d!=0"]` | `["d!=0", "a-c!=1"]` |  |
| `mm_sat_A_5B_4_minimum_context_v21` | the tag alone | solutionReview › reasoning | `…${{start}}+{{rate}}n\\ge {{goal}}$. Solve for $n$ and use the least whole number that satisfies it."]` | `…${{start}}+{{rate}}n\\ge {{goal}}$, so ${{rate}}n\\ge {{need}}$.", "{{n1}} items bring in only {{r1}} dollars. {{n}} items bring in {{rn}} dollars, which is enough.", "The least number is {{n}}."]` | explanation unclear |
|  |  | generator › derived › need | `(none)` | `goal-start` |  |
|  |  | generator › derived › n1 | `(none)` | `n-1` |  |
|  |  | generator › derived › r1 | `(none)` | `rate*(n-1)` |  |
|  |  | generator › derived › rn | `(none)` | `rate*n` |  |
| `mm_sat_A_5B_challenge_1_distribution_v21` | the tag alone | solutionReview › reasoning | `["Distribute {{a}}, combine constants, and isolate $x$."]` | `["Distribute and combine constants: ${{a}}x{{k\|term}}\\le {{rhs}}$.", "Move the constant: ${{a}}x\\le {{at}}$.", "Divide by {{a}}, a positive number: $x\\le {{t}}$."]` | explanation unclear |
|  |  | generator › derived › k | `(none)` | `a*b+c` |  |
|  |  | generator › derived › at | `(none)` | `a*t` |  |
| `mm_sat_A_5B_challenge_2_budget_v21` | the tag alone | solutionReview › reasoning | `…${{fixed}}+{{rate}}p\\le {{budget}}$. Solve and take the greatest whole number that satisfies the inequality."]` | `…${{fixed}}+{{rate}}p\\le {{budget}}$, so ${{rate}}p\\le {{left}}$.", "{{p}} probes cost {{rp}} dollars, which fits. {{p1}} probes would cost {{rp1}} dollars, which is too much.", "The greatest number is {{p}}."]` | explanation unclear |
|  |  | generator › derived › left | `(none)` | `budget-fixed` |  |
|  |  | generator › derived › rp | `(none)` | `rate*p` |  |
|  |  | generator › derived › p1 | `(none)` | `p+1` |  |
|  |  | generator › derived › rp1 | `(none)` | `rate*(p+1)` |  |
| `mm_sat_A_5B_challenge_3_parameter_v21` |  | prompt | `…inequality $k x {{b\|signed}}>{{c}}x {{d\|signed}}$, $k$ i…` | `…inequality $k x {{b\|term}}>{{c\|coef}}x {{d\|term}}$, $k$ i…` | the same change as its sister questions |
| `mm_sat_A_5C_1_sum_system_v21` | the tag alone | solutionReview › reasoning | `…from the second to eliminate $y$."]` | `…from the second: ${{a1\|coef}}x={{ax}}$.", "So $x={{x}}$.", "Check: $y={{y}}$, and ${{x}}{{y\|term}}={{s}}$."]` | explanation unclear |
|  |  | generator › derived › a1 | `(none)` | `a-1` |  |
|  |  | generator › derived › ax | `(none)` | `(a-1)*x` |  |
|  |  | generator › constraints | `(none)` | `["a!=2"]` |  |
| `mm_sat_A_5C_2_elimination_pair_v21` | M163 | solutionReview › headline | `Use elimination or substitution.` | `Make the $y$-terms match, then subtract.` | explanation unclear |
|  |  | solutionReview › reasoning | `["The coefficient pairs are generated so the two lines have one intersection."]` | `["Multiply the first equation by {{d}} and the second by {{b}}: ${{ad}}x+{{bd}}y={{dr1}}$ and ${{bc}}x+{{bd}}y={{br2}}$.", "Subtract: ${{D\|coef}}x={{Dx}}$, so $x={{x}}$.", "Put $x={{x}}$ into the first equation: ${{b}}y={{r1}}-…` |  |
|  |  | generator › derived › ad | `(none)` | `a*d` |  |
|  |  | generator › derived › bd | `(none)` | `b*d` |  |
|  |  | generator › derived › bc | `(none)` | `b*c` |  |
|  |  | generator › derived › dr1 | `(none)` | `d*r1` |  |
| | | 5 more places | | | the same change |
| `mm_sat_A_5C_3_ticket_context_v21` | the tag alone | solutionReview › reasoning | `…student tickets. Then $a+s={{totalTickets}}$ and ${{adultPrice}}a+{{studentPrice}}s={{revenue}}$."]` | `…student tickets: $a+s={{totalTickets}}$ and ${{adultPrice}}a+{{studentPrice}}s={{revenue}}$.", "Multiply the first equation by {{studentPrice}}: ${{studentPrice}}a+{{studentPrice}}s={{sT}}$.", "Subtract: ${{dp}}a={{dpa}}$, so …` | explanation unclear |
|  |  | generator › derived › sT | `(none)` | `studentPrice*totalTickets` |  |
|  |  | generator › derived › dp | `(none)` | `adultPrice-studentPrice` |  |
|  |  | generator › derived › dpa | `(none)` | `dp*adult` |  |
| `mm_sat_A_5C_4_substitution_v21` | M87, None | solutionReview › reasoning | `…second equation with the expression from the first equation."]` | `…second equation: ${{a}}x+({{m}}x{{b\|term}})={{r}}$.", "Combine and move the constant: ${{am\|coef}}x={{amx}}$, so $x={{x}}$.", "Then $y={{m}}({{x}}){{b\|term}}={{y}}$."]` | wrong key; explanation unclear |
|  |  | generator › derived › am | `(none)` | `a+m` |  |
|  |  | generator › derived › amx | `(none)` | `(a+m)*x` |  |
|  |  | generator › constraints | `["a+m!=0"]` | `["a+m!=0", "a+m!=1"]` |  |
| `mm_sat_A_5C_challenge_2_mixture_v21` | the tag alone | solutionReview › reasoning | `["Write one equation for total volume and another for total amount of solute."]` | `["Let $h$ be the milliliters of the {{high}}% solution. The rest, ${{total}}-h$, is the {{low}}% solution.", "The dissolved amount is ${{high}}h+{{low}}({{total}}-h)={{target}}({{total}})$, in hundredths of a milliliter.", "So …` | explanation unclear |
|  |  | supportHints | `["Use $h+l={{total}}$ and a second equation for the amount of solute."]` | `["Let $h$ be the milliliters of the stronger solution. What is left for the weaker solution?"]` |  |
|  |  | generator › derived › dh | `(none)` | `high-low` |  |
|  |  | generator › derived › dhh | `(none)` | `(high-low)*h` |  |
| `mm_sat_A_5C_challenge_3_combined_value_v21` | the tag alone | solutionReview › reasoning | `["Add the equations to eliminate $y$, solve for $x$, then substitute to find $y$ and compute the requested sum."]` | `["Add the equations: ${{ac\|coef}}x={{acx}}$, so $x={{x}}$.", "Put $x={{x}}$ into the first equation: ${{b}}y={{r1}}-{{ax\|paren}}={{by}}$, so $y={{y}}$.", "Then $x+y={{x}}{{y\|signed}}={{sum}}$."]` | explanation unclear |
|  |  | generator › derived › ac | `(none)` | `a+c` |  |
|  |  | generator › derived › acx | `(none)` | `(a+c)*x` |  |
|  |  | generator › derived › ax | `(none)` | `a*x` |  |
|  |  | generator › derived › by | `(none)` | `b*y` |  |
| `mm_sat_A_6B_challenge_challenge-context-vertex-point_v21` | the tag alone | generator › constraints | `["k-a0*dt*dt>0", "k1!=0"]` | `["k-a0*dt*dt>0", "k1!=0", "k>=a0*v*v"]` | explanation unclear; wording or numbers |
| `mm_sat_A_6B_standard-coefficient-from-vertex_v21` | the tag alone | prompt | `…function $f(x)={{a}}(x {{nh\|signed}})^2 {{k\|signed}}$ can be written as $f(x)={{a}}x^2+bx+c…` | `…function $f(x)={{a\|coef}}(x {{nh\|term}})^2 {{k\|term}}$ can be written as $f(x)={{a\|coef}}x^2+bx+c…` | explanation unclear |
|  |  | solutionReview › reasoning | `["Expand: $(x {{nh\|signed}})^2=x^2 {{nh2\|signed}}x+{{h2}}$.", "Multiply by {{a}}: the $x$-term becomes ${{a}}\\cdot {{nh2\|paren}}x={{b}}x$.", "S…` | `["Expand: $(x {{nh\|term}})^2=x^2{{nh2\|xterm}}{{h2\|term}}$.", "Multiply by {{a}}: the $x$-term becomes ${{a}}\\cdot {{nh2\|paren}}x={{b\|coef}}x$.", "S…` |  |
| `mm_sat_A_6B_vertex-form-leading-parameter_v21` | the tag alone | prompt | `The parabola $y=a(x {{nh\|signed}})^2 {{k\|signed}}$ passes through $({{x1}},{{y1}})$. What is the value of $a$?` | `The parabola $y=a(x {{nh\|term}})^2 {{k\|term}}$ passes through $({{x1}},{{y1}})$. What is the value of $a$?` | explanation wrong; explanation unclear |
|  |  | generator › constraints | `["nh!=0"]` | `["nh!=0", "dx>=2", "dx<=5"]` |  |
|  |  | solutionReview › reasoning | `…${{y1}}=a({{x1}} {{nh\|signed}})^2 {{k\|signed}}={{dx2\|c…` | `…${{y1}}=a({{x1}} {{nh\|term}})^2 {{k\|term}}={{dx2\|c…` |  |
|  |  | solutionReview › commonError | `Dividing {{y1}} by {{dx2}} before subtracting {{k}}, or forgetting to square $({{x1}} {{nh\|signed}})$.` | `Dividing {{y1}} by {{dx2}} before subtracting {{k}}, or forgetting to square $({{x1}} {{nh\|term}})$.` |  |
| `mm_sat_A_6C_challenge_challenge-y-intercept-from-roots_v21` | the tag alone | solutionReview › reasoning | `["The quadratic is ${{a}}(x-({{r1}}))(x-({{r2}}))$.", "At $x=0$ that is ${{a}}({{r1}})({{r2}})={{yint}}$."]` | `["The quadratic is ${{a}}{{r1\|xshift}}{{r2\|xshift}}$.", "At $x=0$ that is ${{a}}({{r1}})({{r2}})={{yint}}$."]` | explanation unclear |
| `mm_sat_A_6C_from-two-zeros_v21` | the tag alone | solutionReview › headline | `A zero $r$ gives the factor $x-r$: $f(x)=(x {{f1\|signed}})(x {{f2\|signed}})$.` | `A zero $r$ gives the factor $x-r$: $f(x)=(x {{f1\|term}})(x {{f2\|term}})$.` | explanation unclear |
|  |  | solutionReview › reasoning | `…$x-{{r1\|paren}}=x {{f1\|signed}}$; zero {{r2}} gives $x-{{r2\|paren}}=x {{f2\|signed}}$.", "Check: $({{r1}} {{f1\|signed}})({{r1}} {{f2\|signed}})=0$ and $({{r2}} {{f1\|signed}})({{r2}} {{f2\|signed}})=0$.", "With leading coefficient…` | `…$x-{{r1\|paren}}=x {{f1\|term}}$; zero {{r2}} gives $x-{{r2\|paren}}=x {{f2\|term}}$.", "Check: $({{r1}} {{f1\|term}})({{r1}} {{f2\|term}})=0$ and $({{r2}} {{f1\|term}})({{r2}} {{f2\|term}})=0$.", "With leading coefficient 1, $f(x)=(x…` |  |
|  |  | solutionReview › commonError | `Using $x+r$ for a zero $r$: $(x {{r1\|signed}})(x {{r2\|signed}})$ has zeros {{f1}} and {{f2}} instead.` | `Using $x+r$ for a zero $r$: $(x {{r1\|term}})(x {{r2\|term}})$ has zeros {{f1}} and {{f2}} instead.` |  |
|  |  | solutionReview › answerSummary | `$f(x)=(x {{f1\|signed}})(x {{f2\|signed}})$` | `$f(x)=(x {{f1\|term}})(x {{f2\|term}})$` |  |
|  |  | choices › choice-d › label | `$f(x)=(x {{f1\|signed}})(x {{f2\|signed}})$` | `$f(x)=(x {{f1\|term}})(x {{f2\|term}})$` |  |
|  |  | choices › choice-a › label | `$f(x)=(x {{r1\|signed}})(x {{r2\|signed}})$` | `$f(x)=(x {{r1\|term}})(x {{r2\|term}})$` |  |
| | | 2 more places | | | the same change |
| `mm_sat_A_6C_standard-linear-coefficient-from-zeros_v21` | the tag alone | prompt | `A monic quadratic has zeros…` | `A quadratic with leading coefficient 1 has zeros…` | explanation unclear; wording or numbers |
|  |  | solutionReview › reasoning | `…factors: $(x {{f1\|signed}})(x {{f2\|signed}})$.", "Expand: $(x {{f1\|signed}})(x {{f2\|signed}})=x^2 {{b\|xterm}} {{c\|signed}}$.", "Th…` | `…factors: $(x {{f1\|term}})(x {{f2\|term}})$.", "Expand: $(x {{f1\|term}})(x {{f2\|term}})=x^2 {{b\|xterm}} {{c\|term}}$.", "Th…` |  |
| `mm_sat_A_7A_challenge_challenge-vertex-from-zeros-value_v21` | the tag alone | prompt | `…function $f(x)=(x {{f1\|signed}})(x {{f2\|signed}})$ has z…` | `…function $f(x)=(x {{f1\|term}})(x {{f2\|term}})$ has z…` | explanation unclear |
| `mm_sat_A_7B_challenge_challenge-coefficient-from-roots_v21` | the tag alone | prompt | `The quadratic $x^2+bx {{P\|signed}}$ has zeros {{r1}} and {{r2}}. What is the value of $b$?` | `The quadratic $x^2+bx {{P\|term}}$ has zeros {{r1}} and {{r2}}. What is the value of $b$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…factors $x {{nr1\|signed}}$ and $x {{nr2\|signed}}$.", "Expand: $(x {{nr1\|signed}})(x {{nr2\|signed}})=x^2 {{b\|xterm}} {{P\|signed}}$, which…` | `…factors $x {{nr1\|term}}$ and $x {{nr2\|term}}$.", "Expand: $(x {{nr1\|term}})(x {{nr2\|term}})=x^2 {{b\|xterm}} {{P\|term}}$, which…` |  |
| `mm_sat_A_7B_zeros-to-factors_v21` | the tag alone | prompt | `A monic quadratic has zeros…` | `A quadratic with leading coefficient 1 has zeros…` | explanation unclear; wording or numbers |
|  |  | solutionReview › headline | `A zero $r$ gives the factor $x-r$: $(x {{f1\|signed}})(x {{f2\|signed}})$.` | `A zero $r$ gives the factor $x-r$: $(x {{f1\|term}})(x {{f2\|term}})$.` |  |
|  |  | solutionReview › reasoning | `…$x-{{r1\|paren}}=x {{f1\|signed}}$; zero {{r2}} gives $x-{{r2\|paren}}=x {{f2\|signed}}$.", "Check: $({{r1}} {{f1\|signed}})({{r1}} {{f2\|signed}})=0$ and $({{r2}} {{f1\|signed}})({{r2}} {{f2\|signed}})=0$.", "Monic means leading coef…` | `…$x-{{r1\|paren}}=x {{f1\|term}}$; zero {{r2}} gives $x-{{r2\|paren}}=x {{f2\|term}}$.", "Check: $({{r1}} {{f1\|term}})({{r1}} {{f2\|term}})=0$ and $({{r2}} {{f1\|term}})({{r2}} {{f2\|term}})=0$.", "The leading coefficient is 1, so the…` |  |
|  |  | solutionReview › commonError | `Using $x+r$ for a zero $r$: $(x {{r1\|signed}})(x {{r2\|signed}})$ has the zeros {{f1}} and {{f2}} instead.` | `Using $x+r$ for a zero $r$: $(x {{r1\|term}})(x {{r2\|term}})$ has the zeros {{f1}} and {{f2}} instead.` |  |
|  |  | solutionReview › answerSummary | `$(x {{f1\|signed}})(x {{f2\|signed}})$` | `$(x {{f1\|term}})(x {{f2\|term}})$` |  |
|  |  | choices › choice-c › label | `$(x {{f1\|signed}})(x {{f2\|signed}})$` | `$(x {{f1\|term}})(x {{f2\|term}})$` |  |
| | | 3 more places | | | the same change |
| `mm_sat_A_7C_challenge_challenge-compare-values_v21` | the tag alone | prompt | `For a nonzero number $t$, $f(t)={{a}}t^2$ and $g(t)={{b}}t^2$. Which quantity is equal to $g(t)-f(t)$?` | `The graphs of $f(x)={{a}}x^2$ and $g(x)={{b}}x^2$ are drawn on the same axes. Which statement about them is true for every $x$ except 0?` | teks tag; explanation unclear |
|  |  | solutionReview › headline | `Subtract like terms: $g(t)-f(t)={{gap}}t^2$.` | `A larger coefficient stretches the graph upward.` |  |
|  |  | solutionReview › reasoning | `["$g(t)-f(t)={{b}}t^2-{{a}}t^2$.", "These are like terms: ${{b}}t^2-{{a}}t^2=({{b}}-{{a}})t^2={{gap}}t^2$."]` | `["At any $x$ except 0, $g(x)-f(x)={{b}}x^2-{{a}}x^2={{gap}}x^2$, which is positive.", "The graphs share the vertex $(0,0)$, and $g$ rises faster. A larger number in front of $x^2$ makes a narrower parabola. The graph of $g$ is …` |  |
|  |  | solutionReview › answerSummary | `${{gap}}t^2$` | `The graph of $g$ is ${{gap}}x^2$ above the graph of $f$, so it is narrower.` |  |
|  |  | choices › choice-a › label | `${{gap}}t^2$` | `The graph of $g$ is ${{gap}}x^2$ above the graph of $f$, so it is narrower.` |  |
|  |  | choices › choice-b › label | `${{sum}}t^2$` | `The graph of $g$ is ${{gap}}x^2$ above the graph of $f$, so it is wider.` |  |
| | | 2 more places | | | the same change |
| `mm_sat_A_7C_challenge_challenge-vertex-after-two-shifts_v21` | the tag alone | prompt | `What is the vertex of $y={{a}}(x {{nh\|signed}})^2 {{k\|signed}}$?` | `What is the vertex of $y={{a\|coef}}(x {{nh\|term}})^2 {{k\|term}}$?` | explanation unclear |
|  |  | solutionReview › reasoning | `…$x-h$: $x {{nh\|signed}}=x-{{h\|paren}}$, so $h={{h}}$; the constant gives $k={{k}}$.", "Check: at $x={{h}}$ the square is 0, so $y={{a}}\\cdot 0 {{k\|signed}}={{k}}$ …` | `…$x-h$: $x {{nh\|term}}=x-{{h\|paren}}$, so $h={{h}}$; the constant gives $k={{k}}$.", "Check: at $x={{h}}$ the square is 0, so $y={{a}}\\cdot 0 {{k\|term}}={{k}}$ …` |  |
|  |  | solutionReview › commonError | `…coordinate: $x {{nh\|signed}}$ puts t…` | `…coordinate: $x {{nh\|term}}$ puts t…` |  |
| `mm_sat_A_8A_number-real-solutions-discriminant_v21` | the tag alone | generator › derived › disc | `(none)` | `twoh*twoh-4*c` | explanation unclear |
|  |  | solutionReview › reasoning | `["For $x^2-{{twoh}}x {{c\|signed}}=0$, $b^2-4ac=({{twoh}})^2-4({{c}})$.", "The sign of that discriminant gives the count: {{count}}."]` | `["Here $b^2-4ac=(-{{twoh}})^2-4(1)({{c}})={{disc}}$.", "A positive discriminant means 2 real solutions, 0 means 1, and a negative one means 0.", "So the equation has {{count}} real solution{{count\|plural}}."]` |  |
| `mm_sat_A_8B_2_predict-from-quadratic-model_v21` | the tag alone | generator › constraints | `…"dAdded!=dSwing"]` | `…"dAdded!=dSwing", "k+a*h*h>=0"]` | wording or numbers |
| `mm_sat_A_8B_ch1_symmetric-model-prediction_v21` |  | solutionReview › reasoning | `…${{a}}\\cdot 3^2+{{k}}={{answe…` | `…${{a}}\\cdot 3^2{{k\|term}}={{answe…` | the same change as its sister questions |
| `mm_sat_A_9C_doubling-interval-model_v21` | the tag alone | choices › choice-b › label | `$P(t)={{A}}(2)^{{d}}t$` | `$P(t)={{A}}(2)^{ {{d}}t}$` | explanation unclear; wording or numbers |
| `mm_sat_A_9C_factor-every-k-intervals_v21` | the tag alone | choices › choice-b › label | `$Q(t)={{A}}({{g}})^{{k}}t$` | `$Q(t)={{A}}({{g}})^{ {{k}}t}$` | explanation unclear; wording or numbers |
| `mm_sat_A_9D_equation-from-asymptote-point_v21` | the tag alone | solutionReview › headline | `The asymptote gives the constant, the point gives $a$: $f(x)={{A}}({{b}})^x {{k\|signed}}$.` | `The asymptote gives the constant, the point gives $a$: $f(x)={{A}}({{b}})^x {{k\|term}}$.` | explanation unclear |
|  |  | solutionReview › reasoning | `…$f(x)=a({{b}})^x {{k\|signed}}$.", "At $(0,{{y0}})$: ${{y0}}=a\\cdot 1 {{k\|signed}}$, so $a={{y0}}-{{k\|paren}}={{A}}$.", "So $f(x)={{A}}({{b}})^x {{k\|signed}}$."]` | `…$f(x)=a({{b}})^x {{k\|term}}$.", "At $(0,{{y0}})$: ${{y0}}=a\\cdot 1 {{k\|term}}$, so $a={{y0}}-{{k\|paren}}={{A}}$.", "So $f(x)={{A}}({{b}})^x {{k\|term}}$."]` |  |
|  |  | solutionReview › answerSummary | `$f(x)={{A}}({{b}})^x {{k\|signed}}$` | `$f(x)={{A}}({{b}})^x {{k\|term}}$` |  |
|  |  | choices › choice-b › label | `$f(x)={{A}}({{b}})^x {{k\|signed}}$` | `$f(x)={{A}}({{b}})^x {{k\|term}}$` |  |
|  |  | choices › choice-c › label | `$f(x)={{A}}({{b}})^x {{kn\|signed}}$` | `$f(x)={{A}}({{b}})^x {{kn\|term}}$` |  |
|  |  | choices › choice-d › label | `$f(x)={{An}}({{b}})^x {{k\|signed}}$` | `$f(x)={{An}}({{b}})^x {{k\|term}}$` |  |
| | | 1 more places | | | the same change |
| `mm_sat_A2_2A_cubic-interval-maximum_v21` |  | solutionReview › commonError | `Using the left endpoint because {{a}} is larger: $(-{{a}})^3={{na3}}$ is negative.` | `Using the left endpoint: $(-{{a}})^3={{na3}}$ is negative, so it is the minimum, not the maximum.` | the same change as its sister questions |
| `mm_sat_A2_2A_reciprocal-positive-interval-minimum_v21` | the tag alone | prompt | `…${{a}}\le x\le {{b}}$, where $a>0$. What is …` | `…${{a}}\le x\le {{b}}$. What is …` | wording or numbers |
| `mm_sat_A2_3A_break-even-linear-cost-quadratic-revenue_v21` | M167 | generator › constraints | `["aneg!=0", "aneg!=1", "aneg!=-1", "b1!=0", "p1!=0", "p1!=1", "p1!=-1"]` | `["aneg!=0", "aneg!=1", "aneg!=-1", "b1!=0", "p1!=0", "p1!=1", "p1!=-1", "p>m", "(p-m)*(p-m)>4*a*b"]` | wording or numbers |
| `mm_sat_A2_3A_line-points-parabola-vertex_v21` |  | solutionReview › reasoning | `…{{b}}, so $y={{m}}x+{{b}}$.", "Parabola: vertex $(0,{{c}})$ gives $y=ax^2+{{c}}$; through $(1,{{c1}})$, $a={{c1}}-{{c}}={{a}}$.", "So the system is $\\begin{cases}y={{m}}x+{{b}}\\\\y={{a}}x^2+{{c}…` | `…{{b}}, so $y={{m\|coef}}x{{b\|term}}$.", "Parabola: vertex $(0,{{c}})$ gives $y=ax^2{{c\|term}}$; through $(1,{{c1}})$, $a={{c1}}-{{c}}={{a}}$.", "So the system is $\\begin{cases}y={{m\|coef}}x+{{b}}\\\\y={{a\|coef}}x^2+{{c}…` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `$\begin{cases}y={{m}}x+{{b}}\\y={{a}}x^2+{{c}}\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y={{a\|coef}}x^2+{{c}}\end{cases}$` |  |
|  |  | choices › choice-d › label | `$\begin{cases}y={{m}}x+{{b}}\\y={{a}}x^2+{{c}}\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y={{a\|coef}}x^2+{{c}}\end{cases}$` |  |
|  |  | choices › choice-a › label | `$\begin{cases}y={{m1}}x+{{b}}\\y={{a}}x^2+{{c}}\end{cases}$` | `$\begin{cases}y={{m1\|coef}}x+{{b}}\\y={{a\|coef}}x^2+{{c}}\end{cases}$` |  |
|  |  | choices › choice-b › label | `$\begin{cases}y={{m}}x+{{b}}\\y={{a1}}x^2+{{c}}\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y={{a1\|coef}}x^2+{{c}}\end{cases}$` |  |
|  |  | choices › choice-c › label | `$\begin{cases}y={{m}}x+{{c}}\\y={{a}}x^2+{{b}}\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{c}}\\y={{a\|coef}}x^2+{{b}}\end{cases}$` |  |
| `mm_sat_A2_3A_line-two-points-quadratic-zeros_v21` |  | solutionReview › reasoning | `…{{b}}, so $y={{m}}x+{{b}}$.", "Monic quadratic with zeros {{r1}} and {{r2}}: $y=(x {{f1\|signed}})(x {{f2\|signed}})$. Check: $({{r1}} {{f1\|signed}})({{r1}} {{f2\|signed}})=0$.", "So the system is $\\begin{cases}y={{m}}x+{{b}}\\\…` | `…{{b}}, so $y={{m\|coef}}x{{b\|term}}$.", "Monic quadratic with zeros {{r1}} and {{r2}}: $y=(x {{f1\|term}})(x {{f2\|term}})$. Check: $({{r1}} {{f1\|term}})({{r1}} {{f2\|term}})=0$.", "So the system is $\\begin{cases}y={{m\|coef}}x+{{…` | the same change as its sister questions |
|  |  | solutionReview › commonError | `Writing the factors as $(x {{r1\|signed}})(x {{r2\|signed}})$: a zero $r$ gives the factor $x-r$.` | `Writing the factors as $(x {{r1\|term}})(x {{r2\|term}})$: a zero $r$ gives the factor $x-r$.` |  |
|  |  | solutionReview › answerSummary | `$\begin{cases}y={{m}}x+{{b}}\\y=(x {{f1\|signed}})(x {{f2\|signed}})\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y=(x {{f1\|term}})(x {{f2\|term}})\end{cases}$` |  |
|  |  | choices › choice-d › label | `$\begin{cases}y={{m}}x+{{b}}\\y=(x {{f1\|signed}})(x {{f2\|signed}})\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y=(x {{f1\|term}})(x {{f2\|term}})\end{cases}$` |  |
|  |  | choices › choice-a › label | `$\begin{cases}y={{m1}}x+{{b}}\\y=(x {{f1\|signed}})(x {{f2\|signed}})\end{cases}$` | `$\begin{cases}y={{m1\|coef}}x+{{b}}\\y=(x {{f1\|term}})(x {{f2\|term}})\end{cases}$` |  |
|  |  | choices › choice-b › label | `$\begin{cases}y={{m}}x+{{b}}\\y=(x {{r1\|signed}})(x {{r2\|signed}})\end{cases}$` | `$\begin{cases}y={{m\|coef}}x+{{b}}\\y=(x {{r1\|term}})(x {{r2\|term}})\end{cases}$` |  |
| | | 1 more places | | | the same change |
| `mm_sat_A2_3A_price-demand-break-even-context_v21` | M167 | generator › constraints | `["b1!=0", "m1!=0", "m1!=1", "m1!=-1"]` | `["b1!=0", "m1!=0", "m1!=1", "m1!=-1", "p0>m", "(p0-m)*(p0-m)>4*d*b"]` | wording or numbers |
| `mm_sat_A2_3D_challenge_classify-intersections-discriminant_v21` | the tag alone | solutionReview › headline | `Compare the line with the tangent line of the same slope.` | `Set the two expressions for $y$ equal, then use the discriminant.` | explanation unclear |
|  |  | solutionReview › reasoning | `["$x^2={{twoR}}x {{k\|signed}}$ gives $x^2-{{twoR}}x-({{k}})=0$, whose discriminant is $({{twoR}})^2+4({{k}})$.", "Its sign gives the count: {{count}}…` | `["Set them equal: $x^2-{{twoR}}x-({{k}})=0$.", "The discriminant is $({{twoR}})^2+4({{k}})={{disc}}$.", "Positive means 2 points, 0 means 1 point, negative means none. So there are {{count}}…` |  |
|  |  | prompt | `The line $y={{twoR}}x {{k\|signed}}$ and th…` | `The line $y={{twoR\|coef}}x {{k\|term}}$ and th…` |  |
|  |  | generator › derived › disc | `(none)` | `twoR*twoR+4*k` |  |
| `mm_sat_A2_3D_no-intersection-horizontal-below_v21` | the tag alone | solutionReview › reasoning | `["With $u=x-{{h}}$ the equation becomes $u^2-2u+{{c}}=0$, whose discriminant is $4-4({{c}})$.", "Its sign gives the count: {{count}}…` | `["Let $u=x-{{h}}$. Setting the two equal gives $u^2-2u+({{c}})=0$.", "The discriminant is $4-4({{c}})={{disc}}$.", "Positive means 2 points, 0 means 1 point, negative means none. So there are {{count}}…` | explanation unclear |
|  |  | generator › derived › disc | `(none)` | `4-4*c` |  |
| `mm_sat_A2_3D_one-intersection-horizontal-vertex_v21` | the tag alone | solutionReview › reasoning | `["Equating gives $2(x-{{h}})^2={{w}}-({{v}})$.", "A positive right side gives two solutions, zero gives one, a negative gives none: {{count}}…` | `["Setting them equal gives ${{h\|xshift}}^2={{w}}-({{v}})={{gw}}$.", "A positive number gives 2 solutions, 0 gives 1, and a negative number gives none. So there are {{count}}…` | teks tag; explanation unclear |
|  |  | prompt | `How many real solutions does the system $y=(x-{{h}})^2 {{v\|signed}}$ and $y=-(x-{{h}})^2 {{w\|signed}}$ have?` | `How many real solutions does the system $y={{h\|xshift}}^2 {{v\|term}}$ and $y={{w}}$ have?` |  |
|  |  | generator › derived › gw | `(none)` | `w-v` |  |
| `mm_sat_A2_3E_1_ticket-constraints_v21` | M168, None | generator › constraints | `["standard>student"]` | `["standard>student", "student*minimum<=revenue"]` | wording or numbers; explanation unclear |
| `mm_sat_A2_3E_5_three-constraints_v21` | M168, None | generator › constraints | `(none)` | `["small*countMin<=budget"]` | wording or numbers; explanation unclear |
| `mm_sat_A2_3E_challenge_1_challenge-rental-plan_v21` | M168, None | generator › constraints | `["spaceA!=spaceB", "hoursA!=hoursB"]` | `["spaceA!=spaceB", "hoursA!=hoursB", "spaceB*unitsMin<=spaceMax", "hoursB*unitsMin<=hoursMax"]` | wording or numbers; ambiguous; explanation unclear |
| `mm_sat_A2_3E_challenge_3_challenge-research-allocation_v21` | M168, None | generator › constraints | `(none)` | `["costF*(totalMin-labMin)+costL*labMin<=budget"]` | wording or numbers; explanation unclear |
| `mm_sat_A2_3F_3_boundary-intersection-x_v21` | the tag alone | prompt | `…system are $y={{m1}}x+{{b1}}$ and $y={{m2}}x+{{b2}}$. At wh…` | `…system are $y={{m1\|coef}}x{{b1\|term}}$ and $y={{m2\|coef}}x{{b2\|term}}$. At wh…` | explanation unclear |
|  |  | solutionReview › reasoning | `…same $y$: ${{m1}}x {{b1\|signed}}={{m2}}x {{b2\|signed}}$.", "Co…` | `…same $y$: ${{m1\|coef}}x {{b1\|term}}={{m2\|coef}}x {{b2\|term}}$.", "Co…` |  |
| `mm_sat_A2_3F_challenge_2_challenge-two-boundary-max_v21` | the tag alone | prompt | `…satisfies $y\le {{m1}}x+{{b1}}$ and $y\le {{m2}}x+{{b2}}$. What …` | `…satisfies $y\le {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. What …` | explanation unclear |
|  |  | solutionReview › reasoning | `…{{m1}}({{x\|paren}}) {{b1\|signed}}={{v1}}$.", "The second gives $y\\le {{m2}}({{x\|paren}}) {{b2\|signed}}={{v2}}$…` | `…{{m1}}({{x\|paren}}) {{b1\|term}}={{v1}}$.", "The second gives $y\\le {{m2}}({{x\|paren}}) {{b2\|term}}={{v2}}$…` |  |
| `mm_sat_A2_3G_1_possible-point_v21` | the tag alone | prompt | `…defined by $y\ge {{m1}}x+{{b1}}$ and $y\le {{m2}}x+{{b2}}$. Which…` | `…defined by $y\ge {{m1\|coef}}x{{b1\|term}}$ and $y\le {{m2\|coef}}x{{b2\|term}}$. Which…` | explanation unclear |
|  |  | solutionReview › reasoning | `…${{m1}}({{x\|paren}}) {{b1\|signed}}={{low}}$ and the second gives ${{m2}}({{x\|paren}}) {{b2\|signed}}={{high}…` | `…${{m1}}({{x\|paren}}) {{b1\|term}}={{low}}$ and the second gives ${{m2}}({{x\|paren}}) {{b2\|term}}={{high}…` |  |
| `mm_sat_A2_4A_challenge-context-three-point-prediction_v21` | the tag alone | solutionReview › reasoning | `…differences are ${{d2}}+{{sd\|paren}}={{d3}}$ and ${{d3}}+{{sd\|paren}}={{d4}}$, so $P(3)={{y2}}+{{d3\|paren}}={{y3}}$.", "Then $P(4)={{y3}}+{{d4\|paren}}={{y4}}$…` | `…differences are ${{d2}}{{sd\|term}}={{d3}}$ and ${{d3}}{{sd\|term}}={{d4}}$, so $P(3)={{y2}}{{d3\|term}}={{y3}}$.", "Then $P(4)={{y3}}{{d4\|term}}={{y4}}$…` | wording or numbers |
|  |  | prompt | `A company's daily net change $P(t)$ is modeled by a quadratic function. The mode…` | `A company's profit on day $t$, in thousands of dollars, is modeled by a quadratic function $P(t)$. The mode…` |  |
| `mm_sat_A2_4A_projectile-three-observations_v21` | the tag alone | prompt | `…level at $t=0$ and again at $t={{T}}$. At $t={{m}}$, its height is {{H}}. Which fu…` | `…level at $t=0$ seconds and again at $t={{T}}$ seconds. At $t={{m}}$ seconds, its height is {{H}} feet. Which fu…` | wording or numbers |
| `mm_sat_A2_4A_table-consecutive-inputs_v21` |  | solutionReview › reasoning | `…"$f(1)+f(-1)=2a+2c$: $2a={{y1}}+{{ym1\|paren}}-2\\cdot {{c\|paren}}={{sa}}$, so $a={{a}}$. So $f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$."]` | `…"$f(1)+f(-1)=2a+2c$: $2a={{y1}}{{ym1\|term}}-2\\cdot {{c\|paren}}={{sa}}$, so $a={{a}}$. So $f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$."]` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `$f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-a › label | `$f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-b › label | `$f(x)={{a}}x^2 {{nb\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{nb\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-c › label | `$f(x)={{a1}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a1\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-d › label | `$f(x)={{a}}x^2 {{b\|signed}}x {{c1\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c1\|term}}$` |  |
| `mm_sat_A2_4A_three-points-standard-form_v21` |  | solutionReview › reasoning | `…$b={{s1}}-{{a}}={{b}}$. So $f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$."]` | `…$b={{s1}}-{{a}}={{b}}$. So $f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$."]` | the same change as its sister questions |
|  |  | solutionReview › answerSummary | `$f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-d › label | `$f(x)={{a}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-a › label | `$f(x)={{a}}x^2 {{nb\|signed}}x {{c\|signed}}$` | `$f(x)={{a\|coef}}x^2{{nb\|xterm}} {{c\|term}}$` |  |
|  |  | choices › choice-b › label | `$f(x)={{a}}x^2 {{b\|signed}}x {{c1\|signed}}$` | `$f(x)={{a\|coef}}x^2{{b\|xterm}} {{c1\|term}}$` |  |
|  |  | choices › choice-c › label | `$f(x)={{a1}}x^2 {{b\|signed}}x {{c\|signed}}$` | `$f(x)={{a1\|coef}}x^2{{b\|xterm}} {{c\|term}}$` |  |
| `mm_sat_A2_4D_constant-parameter-from-vertex-form_v21` |  | solutionReview › reasoning | `["$(x-{{h}})^2 {{k\|signed}}=x^2-{{twoh}}x+{{h}}^2 {{k\|signed}}$.", "So $p={{h}}^2+({{k}})={{p}}$."]` | `["${{h\|xshift}}^2 {{k\|term}}=x^2-{{twoh\|coef}}x{{h\|term}}^2 {{k\|term}}$.", "So $p={{h}}^2{{k\|term}}={{p}}$."]` | the same change as its sister questions |
|  |  | prompt | `For what value of $p$ is $x^2-{{twoh}}x+p$ equivalent to $(x-{{h}})^2 {{k\|signed}}$?` | `For what value of $p$ is $x^2-{{twoh\|coef}}x+p$ equivalent to ${{h\|xshift}}^2 {{k\|term}}$?` |  |
| `mm_sat_A2_4D_minimum-from-standard-form_v21` | the tag alone | prompt | `…{{B\|signed}}x {{C\|signed}}$, where $a>0$, has a min…` | `…{{B\|signed}}x {{C\|signed}}$ has a min…` | wording or numbers |
| `mm_sat_A2_4F_linear-radicand-equation_v21` | the tag alone | solutionReview › reasoning | `["$\\sqrt{ {{m}}x {{a\|signed}} }={{b}}$ gives ${{m}}x {{a\|signed}}={{b}}^2$.", "Solving gives $x={{xsol}}$."]` | `["Square both sides: ${{m}}x{{a\|term}}={{b}}^2={{b2}}$.", "So ${{m}}x={{mx}}$ and $x={{xsol}}$.", "Check: $\\sqrt{ {{m}}({{xsol}}){{a\|term}} }=\\sqrt{ {{b2}} }={{b}}$."]` | explanation unclear |
|  |  | generator › derived › b2 | `(none)` | `b*b` |  |
|  |  | generator › derived › mx | `(none)` | `m*xsol` |  |
| `mm_sat_A2_5B_challenge-infer-growth-interval_v21` | the tag alone | generator › constraints | `(none)` | `["h>=2"]` | wording or numbers |
|  |  | choices › choice-b › label | `$Q(t)={{M}}(2)^{(t-{{t0}})/(3*{{h}})}$` | `$Q(t)={{M}}(2)^{(t-{{t0}})/{{th}}}$` |  |
| `mm_sat_A2_5D_linear-exponents-both-sides_v21` | the tag alone | solutionReview › reasoning | `…are equal: ${{p}}x {{c\|signed}}={{q}}x {{d\|signed}}$.", "Co…` | `…are equal: ${{p\|coef}}x {{c\|term}}={{q\|coef}}x {{d\|term}}$.", "Co…` | explanation unclear |
|  |  | prompt | `What is the solution to ${{b}}^{ {{p}}x {{c\|signed}} }={{b}}^{ {{q}}x {{d\|signed}} }$?` | `What is the solution to ${{b}}^{ {{p\|coef}}x {{c\|term}} }={{b}}^{ {{q\|coef}}x {{d\|term}} }$?` |  |
| `mm_sat_A2_5D_related-bases-equation_v21` | the tag alone | solutionReview › reasoning | `…{{twoX0}} }$.", "So $2x=2({{x0}})$ and $x={…` | `…{{twoX0}} }$.", "So $2x={{twoX0}}$ and $x={…` | explanation unclear |
| `mm_sat_A2_6B_2_linear-radicand_v21` | the tag alone | generator › derived › r3 | `(none)` | `r*r*r` | explanation unclear |
|  |  | generator › derived › mx | `(none)` | `m*xsol` |  |
|  |  | solutionReview › reasoning | `["$\\sqrt[3]{ {{m}}x {{a\|signed}} }={{r}}$ gives ${{m}}x {{a\|signed}}={{r}}^3$.", "Solving gives $x={{xsol}}$."]` | `["Cube both sides: ${{m}}x{{a\|term}}={{r}}^3={{r3}}$.", "So ${{m}}x={{mx}}$ and $x={{xsol}}$.", "Check: $\\sqrt[3]{ {{m}}({{xsol}}){{a\|term}} }=\\sqrt[3]{ {{r3}} }={{r}}$."]` |  |
| `mm_sat_A2_6E_challenge_midpoint_from_solutions_v21` | M166 | solutionReview › reasoning | `…"$k=\\frac{{{left}}+{{right\|paren}}}{2}=\\f…` | `…"$k=\\frac{{{left}}{{right\|term}}}{2}=\\f…` | wording or numbers |
|  |  | prompt | `The solutions to $\|x {{neg_k\|signed}}\|={{r}}$ are $x={{left}}$ and $x={{right}}$. What is the value of $k$?` | `The solutions to $\|x-k\|={{r}}$ are $x={{left}}$ and $x={{right}}$. What is the value of $k$?` |  |
| `mm_sat_A2_6E_solution_count_positive_distance_v21` | the tag alone | solutionReview › reasoning | `["$\|{{a}}x {{b\|signed}}\|={{c}}$ has two solutions when the right side is positive, one when it is zero, none when it is negative.", "Here the right side is {{c}}, so there are {{count}}…` | `["$\|ax+b\|=c$ has two solutions if $c>0$, one if $c=0$ and none if $c<0$.", "Here $c={{c}}$, so the number of solutions is {{count}}…` | explanation unclear |
| `mm_sat_A2_6F_integer_count_strict_v21` |  | solutionReview › reasoning | `["$\|x {{neg_h\|signed}}\|<{{r}}$…` | `["$\|x {{neg_h\|term}}\|<{{r}}$…` | the same change as its sister questions |
|  |  | prompt | `How many integer values of $x$ satisfy $\|x {{neg_h\|signed}}\|<{{r}}$?` | `How many integer values of $x$ satisfy $\|x {{neg_h\|term}}\|<{{r}}$?` |  |
| `mm_sat_A2_6G_equation-from-asymptotes-point_v21` | the tag alone | solutionReview › headline | `Asymptotes fix the form; the point fixes the numerator: $f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|signed}}$.` | `Asymptotes fix the form; the point fixes the numerator: $f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|term}}$.` | explanation unclear |
|  |  | solutionReview › reasoning | `…$f(x)=\\frac{a}{x-{{h}}} {{k\|signed}}$.", "At $({{hp1}},{{y1}})$: ${{y1}}=\\frac{a}{{{hp1}}-{{h}}} {{k\|signed}}$, so $a={{y1}}-{{k\|paren}}={{a}}$.", "So $f(x)=\\dfrac{{{a}}}{x-{{h}}} {{k\|signed}}$."]` | `…$f(x)=\\frac{a}{x-{{h}}} {{k\|term}}$.", "At $({{hp1}},{{y1}})$: ${{y1}}=\\frac{a}{{{hp1}}-{{h}}} {{k\|term}}$, so $a={{y1}}-{{k\|paren}}={{a}}$.", "So $f(x)=\\dfrac{{{a}}}{x-{{h}}} {{k\|term}}$."]` |  |
|  |  | solutionReview › commonError | `Writing $x+{{h}}$ in the…` | `Writing $x{{h\|term}}$ in the…` |  |
|  |  | solutionReview › answerSummary | `$f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|signed}}$` | `$f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|term}}$` |  |
|  |  | choices › choice-c › label | `$f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|signed}}$` | `$f(x)=\dfrac{{{a}}}{x-{{h}}} {{k\|term}}$` |  |
|  |  | choices › choice-d › label | `$f(x)=\dfrac{{{a}}}{x+{{h}}} {{k\|signed}}$` | `$f(x)=\dfrac{{{a}}}{x{{h\|term}}} {{k\|term}}$` |  |
| | | 2 more places | | | the same change |
| `mm_sat_A2_6G_recover-numerator-parameter_v21` | the tag alone | solutionReview › reasoning | `…$\\dfrac{a}{{{x0}} {{nh\|signed}}}={{y}}-…` | `…$\\dfrac{a}{{{x0}} {{nh\|term}}}={{y}}-…` | explanation unclear |
|  |  | prompt | `For $f(x)=\dfrac{a}{x {{nh\|signed}}} {{k\|signed}}$, $f({{x0}})={{y}}$. What is the value of $a$?` | `For $f(x)=\dfrac{a}{x {{nh\|term}}} {{k\|term}}$, $f({{x0}})={{y}}$. What is the value of $a$?` |  |
| `mm_sat_A2_6G_side-of-asymptote_v21` | the tag alone | prompt | `…{{k\|signed}}$, where $a>0$, which statem…` | `…{{k\|signed}}$, which statem…` | explanation unclear; wording or numbers |
| `mm_sat_A2_6I_3_reciprocal-sum_v21` | the tag alone | prompt | `What is the solution to $\dfrac{1}{x}+\dfrac{1}{{{twor}}}=\dfrac{1}{{{r}}}$?` | `What is the solution to $\dfrac{1}{x}+\dfrac{ {{sg}} }{{{ar2}}}=\dfrac{ {{sg}} }{{{ar}}}$?` | wording or numbers |
|  |  | generator › derived › ar | `(none)` | `abs(r)` |  |
|  |  | generator › derived › ar2 | `(none)` | `2*abs(r)` |  |
|  |  | generator › derived › sg | `(none)` | `r/abs(r)` |  |
|  |  | solutionReview › reasoning | `["$\\dfrac{1}{x}=\\dfrac{1}{{{r}}}-\\dfrac{1}{{{twor}}}=\\dfrac{1}{{{twor}}}$.", "S…` | `["$\\dfrac{1}{x}=\\dfrac{ {{sg}} }{{{ar}}}-\\dfrac{ {{sg}} }{{{ar2}}}=\\dfrac{ {{sg}} }{{{ar2}}}$.", "S…` |  |
| `mm_sat_A2_6I_4_ratio-structure_v21` | the tag alone | solutionReview › reasoning | `["$\\dfrac{x}{x+{{a}}}=\\dfrac{{{r}}}{{{den}}}$ scales the right ratio by {{t}}.", "So $x={{r}}\\cdot{{t}}={{xs…` | `["Bottom minus top is {{a}} on the left. On the right it is ${{den}}-{{r}}={{s}}$.", "So the scale is ${{a}}\\div {{s}}={{t}}$.", "Then $x={{r}}\\cdot {{t}}={{xs…` | explanation unclear |
| `mm_sat_A2_6I_challenge_1_two-reciprocal-sides_v21` |  | prompt | `What is the solution to $\dfrac{{{A}}}{x {{nh\|signed}}}=\dfrac{{{B}}}{x {{nk\|signed}}}$?` | `What is the solution to $\dfrac{{{A}}}{x {{nh\|term}}}=\dfrac{{{B}}}{x {{nk\|term}}}$?` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…${{A\|coef}}(x {{nk\|signed}})={{B\|coef}}(x {{nh\|signed}})$.", "E…` | `…${{A\|coef}}(x {{nk\|term}})={{B\|coef}}(x {{nh\|term}})$.", "E…` |  |
| `mm_sat_A2_6J_2_choose-valid-candidate_v21` | M162 | solutionReview › headline | `Cancelling a factor removes a value from the domain.` | `Canceling hides a restriction. A value that makes the original denominator 0 is still not allowed.` | explanation wrong |
| `mm_sat_A2_6J_challenge_1_hidden-hole_v21` | M162, None | solutionReview › headline | `Cancelling a factor removes a value from the domain.` | `Canceling hides a restriction. A value that makes the original denominator 0 is still not allowed.` | explanation wrong; ambiguous |
| `mm_sat_A2_7B_challenge_two_quadratics_x2_coefficient_v21` | the tag alone | prompt | `The product $(x^2 {{p\|signed}}x {{q\|signed}})(x^2 {{r\|signed}}x {{s\|signed}})$ has t…` | `The product $(x^2{{p\|xterm}} {{q\|term}})(x^2{{r\|xterm}} {{s\|term}})$ has t…` | explanation unclear |
|  |  | solutionReview › reasoning | `…x^2$, and $({{p}}x)({{r}}x)$.", "So $B=({{q}})+({{s}})+({{p}})({…` | `…x^2$, and $({{p\|coef}}x)({{r\|coef}}x)$.", "So $B=({{q}}){{s\|term}}+({{p}})({…` |  |
| `mm_sat_A2_7E_challenge_quartic_complete_factor_v21` | the tag alone | prompt | `$x^6-{{a6}}$ can be…` | `$x^4-{{a4}}$ can be…` | teks tag; explanation unclear |
|  |  | generator › derived › a6 | `a*a*a*a*a*a` | `(none)` |  |
|  |  | generator › derived › a3 | `a*a*a` | `(none)` |  |
|  |  | generator › derived › a4 | `(none)` | `a*a*a*a` |  |
|  |  | generator › constraints | `["a2!=0"]` | `["a2!=0", "a<=9"]` |  |
|  |  | solutionReview › headline | `Difference of squares, then a difference and a sum of cubes.` | `Factor a difference of squares twice.` |  |
| | | 6 more places | | | the same change |
| `mm_sat_A2_7F_challenge_3_numerator-coefficient-parameter_v21` | the tag alone | prompt | `…$x$, $\dfrac{{{a}}x {{b\|signed}}}{x+{{p}}}+\dfrac{{{c}}x {{d\|signed}}}{x+{{p}}}=\dfrac{kx {{B\|signed}}}{x+{{p}}}$. What…` | `…$x$, $\dfrac{{{a\|coef}}x {{b\|term}}}{x{{p\|term}}}+\dfrac{{{c\|coef}}x {{d\|term}}}{x{{p\|term}}}=\dfrac{kx {{B\|term}}}{x{{p\|term}}}$. What…` | explanation unclear |
| `mm_sat_A2_7G_3_radical-product-variable_v21` | the tag alone | attemptFeedback | `["Use the algebraic structure of the expression and preserve equivalence."]` | `["Multiply under one radical first. What is √x · √x?"]` | explanation unclear |
|  |  | supportHints | `["Combine like terms, distribute, factor, or simplify the radical structure as appropriate."]` | `["Put both under one radical. Then take out the perfect squares."]` |  |
| `mm_sat_native_1vd_1_mean-symmetric-data_v21` | the tag alone | solutionReview › reasoning | `["The five values total ${{m}}\\times5$.", "So the mean is {{m}}."]` | `["The five values add to ${{v1}}+{{v2}}+{{v3}}+{{v4}}+{{v5}}={{sum}}$.", "$\\frac{ {{sum}} }{5}={{m}}$."]` | explanation unclear |
|  |  | generator › derived › sum | `(none)` | `5*m` |  |
| `mm_sat_native_circles_4_center-from-equation_v21` |  | prompt | `…circle is $(x {{nh\|signed}})^2+(y {…` | `…circle is $(x {{nh\|term}})^2+(y {…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…$(h,k)$.", "Here $x {{nh\|signed}}=x-{{h\|p…` | `…$(h,k)$.", "Here $x {{nh\|term}}=x-{{h\|p…` |  |
|  |  | solutionReview › commonError | `Taking the numbers shown in the brackets: $x {{nh\|signed}}$ means $h={{h}}$, the opposite sign.` | `Taking the numbers shown in the brackets: $x {{nh\|term}}$ means $h={{h}}$, the opposite sign.` |  |
| `mm_sat_native_circles_ch1_central-inscribed-algebra_v21` |  | prompt | `…angle measures ${{a}}x {{b\|signed}}$ degrees, and the inscribed angle measures ${{c}}x {{d\|signed}}$ degree…` | `…angle measures ${{a\|coef}}x {{b\|term}}$ degrees, and the inscribed angle measures ${{c\|coef}}x {{d\|term}}$ degree…` | the same change as its sister questions |
|  |  | solutionReview › reasoning | `…the same arc: ${{a}}x {{b\|signed}}=2({{c}}x {{d\|signed}})$.", "So ${{a}}x {{b\|signed}}={{tc}}x {{td\|signed}}$. Subtract ${{tc}}x$: $x {{b\|signed}}={{td}}$…` | `…the same arc: ${{a\|coef}}x {{b\|term}}=2({{c\|coef}}x {{d\|term}})$.", "So ${{a\|coef}}x {{b\|term}}={{tc\|coef}}x {{td\|term}}$. Subtract ${{tc\|coef}}x$: $x {{b\|term}}={{td}}$…` |  |
| `mm_sat_native_prob_ch1_union-overlap_v21` | M89, None | prompt | `…the probability, as a fraction or a decimal, that the person is in set A or set B?` | `…the probability that the person is in set A or set B? Give a fraction, or a decimal rounded to four decimal places.` | key too narrow; wording or numbers |
| `mm_sat_native_prob_ch3_independence-two-way_v21` | the tag alone | generator › constraints | `(none)` | `["aK!=bK"]` | wording or numbers |

### `tsia2_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_tsia2_ar_leis_5_v21` |  | solutionReview › reasoning | `…equations cancels ${{b}}y$: ${{a2}}x={{c1}}…` | `…equations cancels ${{b\|coef}}y$: ${{a2\|coef}}x={{c1}}…` | the same change as its sister questions |
|  |  | prompt | `Consider ${{a}}x+{{b}}y={{c1}}$ and ${{a}}x-{{b}}y={{c2}}…` | `Consider ${{a\|coef}}x+{{b\|coef}}y={{c1}}$ and ${{a\|coef}}x-{{b\|coef}}y={{c2}}…` |  |
| `mm_tsia2_ar_nee_4_v21` |  | prompt | `What is the greater solution of $(x-{{r}})(x-{{s}})=0$?` | `What is the greater solution of ${{r\|xshift}}{{s\|xshift}}=0$?` | the same change as its sister questions |
| `mm_tsia2_ar_nef_1_v21` |  | prompt | `For $f(x)={{a\|coef}}(x-{{h}})^2 {{k\|term}}$, which equation gives the axis of symmetry?` | `For $f(x)={{a\|coef}}{{h\|xshift}}^2 {{k\|term}}$, which equation gives the axis of symmetry?` | the same change as its sister questions |
| `mm_tsia2_ar_nef_3_v21` |  | prompt | `For $p(x)=(x-{{r}})(x-{{s}})$, what is the greater zero of the function?` | `For $p(x)={{r\|xshift}}{{s\|xshift}}$, what is the greater zero of the function?` | the same change as its sister questions |
| `mm_tsia2_ar_nef_6_v21` |  | prompt | `…$f(x)={{a\|coef}}(x-{{h}})^2 {{k\|ter…` | `…$f(x)={{a\|coef}}{{h\|xshift}}^2 {{k\|ter…` | the same change as its sister questions |
| `mm_tsia2_ar_nef_7_v21` |  | prompt | `…function is $f(x)={{a}}(x-{{r}})(x-{{s}})$. What is…` | `…function is $f(x)={{a\|coef}}{{r\|xshift}}{{s\|xshift}}$. What is…` | the same change as its sister questions |
| `mm_tsia2_gsr_gac_2_v21` | the tag alone | generator › constraints | `["rise!=run", "rise!=1"]` | `["rise!=run", "rise!=1", "gcd(rise,run)==1"]` | wording or numbers |
| `mm_tsia2_gsr_gac_3_v21` |  | solutionReview › reasoning | `…${{y2}}-{{y1\|paren}}={{dy}}$.", "${{dx}}^2+{{dy}}^2={{sum…` | `…${{y2}}-{{y1\|paren}}={{dy}}$.", "${{dx}}^2{{dy\|term}}^2={{sum…` | the same change as its sister questions |
| `mm_tsia2_gsr_gac_6_v21` | the tag alone | generator › constraints | `["rise!=run", "rise!=1"]` | `["rise!=run", "rise!=1", "gcd(rise,run)==1"]` | wording or numbers |
| `mm_tsia2_gsr_tcss_7_v21` | M169 | generator › constraints | `…"originalLength!=sideC", "sideB!=sideC"]` | `…"originalLength!=sideC", "sideB!=sideC", "originalLength+sideB>sideC", "originalLength+sideC>sideB", "sideB+sideC>originalLength"]` | wording or numbers |
| `mm_tsia2_psr_analysis_5_v21` | the tag alone | generator › constraints | `(none)` | `["successB>=2"]` | wording or numbers |
| `mm_tsia2_psr_center_6_v21` | the tag alone | solutionReview › reasoning | `…{{targetMean}} must have a total of four times {{targetMean}}."]` | `…{{targetMean}} have a total of $4\\cdot {{targetMean}}={{tot}}$.", "${{tot}}-{{known1}}-{{known2}}-{{known3}}={{answer}}$."]` | explanation unclear |
|  |  | solutionReview › answerSummary | `Subtract the three known values from the required total.` | `The fourth value is {{answer}}.` |  |
|  |  | generator › derived › tot | `(none)` | `4*targetMean` |  |
| `mm_tsia2_psr_prob_1_v21` | the tag alone | solutionReview › answerSummary | `Use favorable outcomes over total outcomes.` | `{{favorable}}/{{total}}` | explanation unclear; wording or numbers |
|  |  | generator › constraints | `["favorable!=other", "other!=d3Numerator"]` | `["favorable!=other", "other!=d3Numerator", "favorable>=2"]` |  |
| `mm_tsia2_psr_prob_4_v21` | the tag alone | generator › constraints | `(none)` | `["threshold<=5"]` | explanation unclear |
| `mm_tsia2_psr_prob_6_v21` | the tag alone | generator › constraints | `…"d2Numerator!=d3Numerator"]` | `…"d2Numerator!=d3Numerator", "favorableA>=2", "favorableA<=5", "favorableB>=2", "favorableB<=5"]` | wording or numbers |
| `mm_tsia2_psr_prob_7_v21` | the tag alone | solutionReview › reasoning | `…multiplied by {{scale}}, so the numerator must be multiplied by the same factor."]` | `…multiplied by {{scale}}: ${{denominator}}\\cdot {{scale}}={{total}}$.", "Multiply the numerator by {{scale}} too: ${{numerator}}\\cdot {{scale}}={{answer}}$."]` | explanation unclear |
|  |  | solutionReview › answerSummary | `Use an equivalent probability fraction to recover the favorable count.` | `{{answer}} green tokens` |  |
| `mm_tsia2_qr_bno_1_v21` | the tag alone | solutionReview › reasoning | `…{{absA}} and {{b}}; the difference is ${{b}}-{{absA}}={{answer}}$.", "The r…` | `…{{absA}} and {{b}}. Larger minus smaller is {{gap}}.", "The r…` | explanation wrong |
|  |  | generator › derived › gap | `(none)` | `abs(a+b)` |  |
| `mm_tsia2_qr_bno_3_v21` | the tag alone | solutionReview › commonError | `Dropping the sign of a negative dividend.` | `Giving the quotient the wrong sign.` | explanation wrong |
| `mm_tsia2_qr_pc_5_v21` | the tag alone | prompt | `An item costs ${{price}} before a {{taxRate}}% sales tax is added. What is the total cost after tax?` | `An item costs ${{price}} before sales tax of {{taxRate}}% is added. What is the total cost after tax?` | explanation unclear; wording or numbers |
| `mm_tsia2_qr_rpp_5_v21` | the tag alone | generator › constraints | `["answer!=d1", "answer!=d2", "answer!=d3", "d1!=d2", "d1!=d3", "d2!=d3"]` | `["answer!=d1", "answer!=d2", "answer!=d3", "d1!=d2", "d1!=d3", "d2!=d3", "a!=b"]` | explanation unclear; wording or numbers |
| `mm_tsia2_qr_rpp_6_v21` | the tag alone | generator › constraints | `["gcd(ratioRed,ratioBlue)==1", "ratioRed!=ratioBlue", "redStart>0"]` | `["gcd(ratioRed,ratioBlue)==1", "ratioRed!=ratioBlue", "redStart>0", "addRed>=2", "addRed<=5", "redStart>1"]` | explanation unclear; wording or numbers |
| `mm_tsia2_qr_rpp_8_v21` | the tag alone | generator › constraints | `["answer!=d1", "answer!=d2", "answer!=d3", "d1!=d2", "d1!=d3", "d2!=d3"]` | `["answer!=d1", "answer!=d2", "answer!=d3", "d1!=d2", "d1!=d3", "d2!=d3", "addedWater>=2"]` | explanation unclear; wording or numbers |
| `mm_tsia2_qr_rpv_3_v21` | the tag alone | generator › constraints | `[]` | `["round(n100/10)%10>1", "round(n100/10)%10<9"]` | wording or numbers |
| `mm_tsia2_qr_rpv_4_v21` | the tag alone | generator › constraints | `[]` | `["round(n1000/10)%10>1", "round(n1000/10)%10<9"]` | wording or numbers |
| `mm_tsia2_qr_rpv_8_v21` | the tag alone | generator › constraints | `[]` | `["round(product*10)%10>1", "round(product*10)%10<9"]` | wording or numbers |
