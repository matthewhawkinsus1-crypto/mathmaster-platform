# Content fixes 2, test prep: one right answer, and one way to read the question

**What reaches students:** nothing when this is merged. Practice questions for the SAT, ACT and TSIA2 change only when the owner says yes to `npm run deploy:path-admin` and then the publish step in the admin screen; ASVAB questions when the owner says yes to a default functions deploy and then "Refresh ASVAB release"; and a one-try exam simulation takes the new questions **with the functions deploy alone**. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-2-EXAM.patch`, on top of `CONTENT-FIXES-5-TAGS.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

`contentFixesOneAnswerExams` grades every changed question with the server's own grader. A separate check of all 86, on 4 draws each, marked the right answer right 344 times and refused 1,032 wrong options.

**Land it with `CONTENT-FIXES-3-TO-5-EXAM`.** Two ASVAB questions in this patch still have a second right answer: `mm_asvab_mk_8_5F_is_this_situation_proportional` and `mm_asvab_mk_8_6B_thirding_the_radius`. The next patch replaces those options.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 86 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

## What a future attempt marks differently

No choice that stays on the page changes from right to wrong, or from wrong to right. No typed box changes its key.

What changes is the other choices. Some questions counted a choice wrong that was also right, or could be read as right. That choice is replaced by one that is clearly wrong, so a student who reasoned well no longer loses the point. The table below gives each old choice and its new one.

A test already given is left alone: no stored attempt, score or review is marked again.

## Tests that changed with a question

`ccmrContentFixes.test.mjs`, `ccmrContentFixPins.json`, `ccmrSolutionReviewPins.json`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened. New: `contentFixesOneAnswerExams.test.mjs`.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 8747e2944 --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `act_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_act_ies_rnps_ch3_fraction-decimal-chain_v21` | the tag alone | prompt | `…{{whole}} miles in the morning and $\dfrac{{{n}}}{4}$ mile in the afternoon, then walks {{back}} mile{{back\|plural}} back towa…` | `…{{whole}} miles along a straight trail in the morning and $\dfrac{{{n}}}{4}$ mile farther in the afternoon, then walks {{back}} mile{{back\|plural}} straight back towa…` | ambiguous; explanation unclear |
| `mm_act_ies_simpleequationsinequalities_4_capacity-inequality_v21` | the tag alone | choices › act-d3 › label | `${{L}}+{{w}}b<{{C}}$` | `${{L}}+{{w}}+b\le {{C}}$` | ambiguous; explanation unclear |

### `asvab_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_asvab_ar_6_4G_decimal_price_to_total` | M176 | generator › constraints | `["answer!=d_…` | `["count==round(count)", "answer!=d_…` | ambiguous |
| `mm_asvab_ar_6_5C_which_two_match` | the tag alone | prompt | `Three clerks recorded the same share of one shipment. Which record does not match the others?` | `Three clerks each recorded the share of one shipment that arrived. Which record does not match the other two?` | ambiguous |
|  |  | choices › choice-b › label | `$\frac{{{p}}}{100}$` | `They all match.` |  |
|  |  | ccmrFidelity › sourcePrompt | `Three clerks recorded the same share of one shipment. Which record does not match the others?` | `Three clerks each recorded the share of one shipment that arrived. Which record does not match the other two?` |  |
| `mm_asvab_ar_6_3B_identify_the_factor` | M170 | prompt | `…changed to {{after}}. How many of every {{den}} were kept?` | `…changed to {{after}}. For every {{den}} in the old order, how many are in the new one?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…changed to {{after}}. How many of every {{den}} were kept?` | `…changed to {{after}}. For every {{den}} in the old order, how many are in the new one?` |  |
| `mm_asvab_ar_8_12A_rate_difference_on_one_loan` | M171, None | prompt | `…{{years}} years. At {{r1}}% simple interest instead of {{r2}}%, how much more interest is paid?` | `…{{years}} years. One bank charges {{r1}}% simple interest and another {{r2}}%. How much more interest does the costlier loan cost?` | ambiguous; wording or numbers |
|  |  | generator › derived › d_unitConversion | `abs(hundreds*10*r1/100*years-hundreds*10*r2/100*years)` | `round(abs(hundreds*r1*years-hundreds*r2*years)/10)` |  |
|  |  | ccmrFidelity › sourcePrompt | `…{{years}} years. At {{r1}}% simple interest instead of {{r2}}%, how much more interest is paid?` | `…{{years}} years. One bank charges {{r1}}% simple interest and another {{r2}}%. How much more interest does the costlier loan cost?` |  |
| `mm_asvab_ar_8_12A_term_difference_on_one_loan` | M172, None | prompt | `…simple interest runs {{y1}} years instead of {{y2}}. How much more interest is paid?` | `…simple interest can run {{y1}} years or {{y2}} years. How much more interest does the longer term cost?` | ambiguous; explanation unclear |
|  |  | ccmrFidelity › sourcePrompt | `…simple interest runs {{y1}} years instead of {{y2}}. How much more interest is paid?` | `…simple interest can run {{y1}} years or {{y2}} years. How much more interest does the longer term cost?` |  |
| `mm_asvab_ar_8_8B_which_equation_balances` | M175, M196 | generator › constraints | `…"rateA*feeB!=rateB*feeA"]` | `…"rateA*feeB!=rateB*feeA", "(rateA-rateB)*(feeA-feeB)<0"]` | ambiguous; explanation wrong |
| `mm_asvab_ar_8_12D_compound_against_a_simple_deposit` | M173 | prompt | `Over three years at {{r}}%, how much more does $\${{principal}}$ compounded yearly hold than $\${{other}}$ at simple interest?` | `At {{r}}% for three years, one account compounds $\${{principal}}$ yearly and another pays simple interest on $\${{other}}$. How far apart are the two balances?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `Over three years at {{r}}%, how much more does $\${{principal}}$ compounded yearly hold than $\${{other}}$ at simple interest?` | `At {{r}}% for three years, one account compounds $\${{principal}}$ yearly and another pays simple interest on $\${{other}}$. How far apart are the two balances?` |  |
| `mm_asvab_mk_6_8B_rearranging_does_not_change_area` | M178 | prompt | `A student says cutting a parallelogram into a re…` | `A parallelogram has base ${{b}}$ and height ${{h}}$, and a student says cutting it into a re…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A student says cutting a parallelogram into a re…` | `A parallelogram has base ${{b}}$ and height ${{h}}$, and a student says cutting it into a re…` |  |
| `mm_asvab_mk_6_7C_which_pair_is_equivalent` | the tag alone | representation | `table` | `symbolic` | ambiguous |
|  |  | stimulus | `{"kind": "expressions", "title": "Values in play", "note": "$a = {{a}}$, $b = {{b}}$"}` | `(none)` |  |
| `mm_asvab_mk_7_3A_balance_after_weekly_falls` | M174 | prompt | `A tank holds ${{b}}$ litres and loses ${{fall}}$ litres a week for ${{w}}$ weeks. How much is left?` | `A water level is ${{b}}$ cm above a mark and falls ${{fall}}$ cm a week for ${{w}}$ weeks. Where is it now, in cm from the mark?` | ambiguous |
|  |  | attemptFeedback | `["The amount lost is not the amount left."]` | `["The distance it fell is not where it ends."]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A tank holds ${{b}}$ litres and loses ${{fall}}$ litres a week for ${{w}}$ weeks. How much is left?` | `A water level is ${{b}}$ cm above a mark and falls ${{fall}}$ cm a week for ${{w}}$ weeks. Where is it now, in cm from the mark?` |  |
| `mm_asvab_mk_7_4A_doubling_the_speed` | M178 | prompt | `A student says doubling the speed doubles the time for a fixed distance. What is…` | `A drive takes ${{t}}$ hours at ${{r}}$ km an hour, and a student says doubling the speed doubles the time. What is…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A student says doubling the speed doubles the time for a fixed distance. What is…` | `A drive takes ${{t}}$ hours at ${{r}}$ km an hour, and a student says doubling the speed doubles the time. What is…` |  |
| `mm_asvab_mk_7_5C_doubling_lengths_and_area` | M178 | prompt | `…every length of a shape doubles i…` | `…every length of a rectangle measuring ${{a}}$ by ${{b}}$ doubles i…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…every length of a shape doubles i…` | `…every length of a rectangle measuring ${{a}}$ by ${{b}}$ doubles i…` |  |
| `mm_asvab_mk_7_8A_halving_instead_of_thirding` | M178 | prompt | `A student says a pyramid holds half of the prism around it. What is …` | `A prism holds ${{prism}}$ cubic units, and a student says the pyramid with the same base and height holds half. What is …` | ambiguous |
|  |  | choices › choice-c › label | `It holds a third: ${{right}}$ of the prism total of ${{prism}}$, not ${{claimed}}$.` | `It holds a third: ${{right}}$ of the ${{prism}}$, not ${{claimed}}$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student says a pyramid holds half of the prism around it. What is …` | `A prism holds ${{prism}}$ cubic units, and a student says the pyramid with the same base and height holds half. What is …` |  |
| `mm_asvab_mk_7_8B_forgetting_the_triangle` | M178 | prompt | `For a triangular prism a student multiplies base by height by length and stops. What is …` | `A prism of length ${{L}}$ has a triangular end of base ${{b}}$ and height ${{ht}}$, and a student gives the volume as ${{b}} \times {{ht}} \times {{L}}$. What is …` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `For a triangular prism a student multiplies base by height by length and stops. What is …` | `A prism of length ${{L}}$ has a triangular end of base ${{b}}$ and height ${{ht}}$, and a student gives the volume as ${{b}} \times {{ht}} \times {{L}}$. What is …` |  |
| `mm_asvab_mk_7_8C_area_from_the_near_rectangle` | M177, M197 | prompt | `That near-rectangle has sides $\p…` | `A circle cut into thin wedges and rearranged makes a near-rectangle with sides $\p…` | ambiguous; explanation wrong |
|  |  | ccmrFidelity › sourcePrompt | `That near-rectangle has sides $\p…` | `A circle cut into thin wedges and rearranged makes a near-rectangle with sides $\p…` |  |
| `mm_asvab_mk_7_9A_doubling_every_edge` | M178 | prompt | `…edge of a crate and says t…` | `…edge of a crate measuring ${{l}}$ by ${{w}}$ by ${{h}}$ cm and says t…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…edge of a crate and says t…` | `…edge of a crate measuring ${{l}}$ by ${{w}}$ by ${{h}}$ cm and says t…` |  |
| `mm_asvab_mk_7_9D_what_the_net_of_a_box_holds` | M178 | prompt | `A net of a rectangular prism is laid flat. What does it show?` | `A box measures ${{l}}$ by ${{w}}$ by ${{h}}$ cm, and its net is laid flat. What does it show?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A net of a rectangular prism is laid flat. What does it show?` | `A box measures ${{l}}$ by ${{w}}$ by ${{h}}$ cm, and its net is laid flat. What does it show?` |  |
| `mm_asvab_mk_7_9D_doubling_the_lateral_surface` | M178 | prompt | `A student finds the lateral surface of a box as the base perimeter times the height, then doubles it. What is …` | `For a box ${{h}}$ cm tall with a base ${{l}}$ cm by ${{w}}$ cm, a student finds base perimeter times height, then doubles it for the lateral surface. What is …` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A student finds the lateral surface of a box as the base perimeter times the height, then doubles it. What is …` | `For a box ${{h}}$ cm tall with a base ${{l}}$ cm by ${{w}}$ cm, a student finds base perimeter times height, then doubles it for the lateral surface. What is …` |  |
| `mm_asvab_mk_8_2B_halving_instead_of_rooting` | the tag alone | generator › constraints | `[]` | `["off<=a"]` | ambiguous |
| `mm_asvab_mk_8_3B_every_point_moves_the_same_distance` | M178 | prompt | `A student says a dilation about the origin moves every point the same distance. What is wrong?` | `A student says a dilation by ${{k}}$ about the origin moves every point the same distance. What is wrong?` | ambiguous |
|  |  | choices › choice-a › label | `A point at ${{near}}$ moves ${{nearMove}}$, while one at ${{far}}$ moves ${{farMove}}$.` | `A point ${{near}}$ units out moves ${{nearMove}}$, while one ${{far}}$ units out moves ${{farMove}}$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student says a dilation about the origin moves every point the same distance. What is wrong?` | `A student says a dilation by ${{k}}$ about the origin moves every point the same distance. What is wrong?` |  |
| `mm_asvab_mk_8_4A_steeper_looking_stretch` | the tag alone | prompt | `A student says a longer stretch of a line has a lar…` | `A line rises ${{rise1}}$ over a run of ${{g1}}$, and a student says a longer stretch of it has a lar…` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `A student says a longer stretch of a line has a lar…` | `A line rises ${{rise1}}$ over a run of ${{g1}}$, and a student says a longer stretch of it has a lar…` |  |
| `mm_asvab_mk_8_4B_which_set_of_pairs_is_proportional` | M92 | choices › choice-b › label | `$({{y1}}, {{x1}}) \text{ and } ({{y2}}, {{x2}})$` | `$({{x1}}, {{y1}}) \text{ and } ({{y2}}, {{x2}})$` | ambiguous |
| `mm_asvab_mk_8_4B_straight_does_not_mean_proportional` | the tag alone | prompt | `A student says every straight-line graph is proportional. What is wrong?` | `A student says $y = {{k}}x + {{b}}$ is proportional because its graph is straight. What is wrong?` | ambiguous |
|  |  | choices › choice-d › label | `A line missing the origin fails: doubling $x$ gives ${{twiceX}}$, not ${{doubled}}$.` | `It misses the origin: from $x = {{x}}$, doubling $x$ gives ${{twiceX}}$, not ${{doubled}}$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student says every straight-line graph is proportional. What is wrong?` | `A student says $y = {{k}}x + {{b}}$ is proportional because its graph is straight. What is wrong?` |  |
| `mm_asvab_mk_8_4C_first_row_read_as_the_intercept` | M181 | prompt | `A student reads the starting value as the first $y$ in a table beginning at $x = {{x1}}$. What is wrong?` | `A student says this line has starting value ${{y1}}$, the first $y$ in the table. What is wrong?` | ambiguous |
|  |  | generator › derived › x2 | `(none)` | `x1+1` |  |
|  |  | generator › derived › y2 | `(none)` | `m*x1+m+b` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student reads the starting value as the first $y$ in a table beginning at $x = {{x1}}$. What is wrong?` | `A student says this line has starting value ${{y1}}$, the first $y$ in the table. What is wrong?` |  |
|  |  | stimulus | `(none)` | `{"kind": "table", "title": "Recorded values", "table": {"headers": ["x", "y"], "rows": [["{{x1}}", "{{y1}}"], ["{{x2}}", "{{y2}}"]]}}` |  |
| `mm_asvab_mk_8_5A_which_pairs_share_one_constant` | M93 | choices › choice-d › label | `$({{y1}}, {{x1}}) \text{ and } ({{y2}}, {{x2}})$` | `$({{x1}}, {{y1}}) \text{ and } ({{y2}}, {{x2}})$` | ambiguous |
| `mm_asvab_mk_8_5E_tripling_adds_three` | the tag alone | prompt | `In a direct variation a student says tripling $x$ adds $3$ to $y$. What is wrong?` | `In $y = {{k}}x$ a student says tripling $x$ from ${{x}}$ adds $3$ to $y$. What is wrong?` | ambiguous |
|  |  | choices › choice-d › label | `It adds $3$ only when the constant is $3$.` | `It adds $3$ only when $x$ starts at $3$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `In a direct variation a student says tripling $x$ adds $3$ to $y$. What is wrong?` | `In $y = {{k}}x$ a student says tripling $x$ from ${{x}}$ adds $3$ to $y$. What is wrong?` |  |
| `mm_asvab_mk_8_5F_is_this_situation_proportional` | the tag alone | choices › choice-a › label | `No: doubling the copies gives $\${{atTwoX}}$, not double $\${{atX}}$.` | `No: ${{x}}$ copies cost $\${{atX}}$, but twice as many cost $\${{atTwoX}}$.` | ambiguous |
| `mm_asvab_mk_8_5F_steady_increase_read_as_proportional` | M181 | representation | `verbal` | `table` | ambiguous |
|  |  | prompt | `A student says a table is proportional because $y$ rises steadily. What is wrong?` | `A student says the table is proportional because $y$ rises steadily. What is wrong?` |  |
|  |  | generator › derived › x3 | `(none)` | `x1+2` |  |
|  |  | generator › derived › y3 | `(none)` | `m*x1+2*m+b` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student says a table is proportional because $y$ rises steadily. What is wrong?` | `A student says the table is proportional because $y$ rises steadily. What is wrong?` |  |
|  |  | stimulus | `(none)` | `{"kind": "table", "title": "Recorded values", "table": {"headers": ["x", "y"], "rows": [["{{x1}}", "{{y1}}"], ["{{x2}}", "{{y2}}"], ["{{x3}}", "{{y3}}"]]}}` |  |
| `mm_asvab_mk_8_5H_doubling_the_amount` | the tag alone | choices › choice-b › label | `Doubling the hours takes the bill to $\${{atTwoH}}$, not to double $\${{atH}}$.` | `${{h}}$ hours cost $\${{atH}}$, but twice as many cost $\${{atTwoH}}$, not double.` | ambiguous; wording or numbers |
| `mm_asvab_mk_8_6A_circumference_used_as_the_base` | the tag alone | prompt | `A student pu…` | `A cylinder has radius ${{r}}$ and height ${{h}}$, and a student pu…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A student pu…` | `A cylinder has radius ${{r}}$ and height ${{h}}$, and a student pu…` |  |
| `mm_asvab_mk_8_6B_thirding_the_radius` | the tag alone | prompt | `For a cone a student divides the radius by three and then uses…` | `For a cone of radius ${{r}}$ and height ${{h}}$ a student divides the radius by three, then uses…` | ambiguous |
|  |  | choices › choice-b › label | `The thirding applies to the volume, not the radius: that gives ${{wrong}}\pi$ instead of ${{right}}\pi$.` | `Divide the volume by three, not the radius: this gives ${{wrong}}\pi$ instead of ${{right}}\pi$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `For a cone a student divides the radius by three and then uses…` | `For a cone of radius ${{r}}$ and height ${{h}}$ a student divides the radius by three, then uses…` |  |
| `mm_asvab_mk_8_7B_curved_surface_unrolled` | M179 | prompt | `…surface of a cylinder is unrolle…` | `…surface of a cylinder of radius ${{r}}$ and height ${{h}}$ is unrolle…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…surface of a cylinder is unrolle…` | `…surface of a cylinder of radius ${{r}}$ and height ${{h}}$ is unrolle…` |  |
| `mm_asvab_mk_8_7B_ends_left_out_of_the_total` | the tag alone | prompt | `A student gives the total surface of a tin as $2\pi …` | `For a closed tin of radius ${{r}}$ and height ${{h}}$ a student gives the total surface as $2\pi …` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A student gives the total surface of a tin as $2\pi …` | `For a closed tin of radius ${{r}}$ and height ${{h}}$ a student gives the total surface as $2\pi …` |  |
| `mm_asvab_mk_8_7D_adding_the_two_moves` | the tag alone | prompt | `A student finds the distance by adding the horizontal and vertical moves. What is …` | `Two points are ${{run}}$ across and ${{rise}}$ up from each other, and a student adds the two moves to find the distance. What is …` | ambiguous |
|  |  | choices › choice-a › label | `The moves should be subtracted, giving the difference of ${{run}}$ and ${{rise}}$.` | `The moves should be subtracted instead of added.` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student finds the distance by adding the horizontal and vertical moves. What is …` | `Two points are ${{run}}$ across and ${{rise}}$ up from each other, and a student adds the two moves to find the distance. What is …` |  |
| `mm_asvab_mk_8_8A_inequality_from_a_balance` | the tag alone | prompt | `The left pan tips down. Which inequality says so?` | `Every box has mass $x$ kg and the left pan tips down. Which inequality says so?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `The left pan tips down. Which inequality says so?` | `Every box has mass $x$ kg and the left pan tips down. Which inequality says so?` |  |
| `mm_asvab_mk_8_8A_unknown_collected_too_early` | M180, None | prompt | `For two plans a student writes ${{m1}}x = {{m2}}x$ and drops the fees. What is …` | `To match $\${{b1}}$ plus $\${{m1}}$ a month with $\${{b2}}$ plus $\${{m2}}$ a month, a student writes ${{m1}}x = {{m2}}x$. What is …` | ambiguous; wording or numbers |
|  |  | choices › choice-b › label | `The equation is right but has no solution.` | `The equation is right, and the plans match at the start.` |  |
|  |  | ccmrFidelity › sourcePrompt | `For two plans a student writes ${{m1}}x = {{m2}}x$ and drops the fees. What is …` | `To match $\${{b1}}$ plus $\${{m1}}$ a month with $\${{b2}}$ plus $\${{m2}}$ a month, a student writes ${{m1}}x = {{m2}}x$. What is …` |  |
| `mm_asvab_mk_8_8C_total_mass_on_a_pan` | M220, None | prompt | `…two pans balance, and a third holds ${{…` | `…two pans balance, every box has the same mass, and a third pan holds ${{…` | explanation unclear; ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…two pans balance, and a third holds ${{…` | `…two pans balance, every box has the same mass, and a third pan holds ${{…` |  |
| `mm_asvab_mk_8_8D_why_the_angles_total_180` | the tag alone | choices › choice-b › label | `The two base angles are equal, so the third is ${{third}}^\circ$.` | `The two base angles are always equal.` | ambiguous |
| `mm_asvab_mk_8_9_what_the_crossing_point_means` | the tag alone | generator › constraints | `[]` | `["b2!=0"]` | ambiguous; wording or numbers |
| `mm_asvab_mk_8_9_checked_in_one_equation_only` | the tag alone | prompt | `A student checks a candidate point in …` | `For $y = {{m1}}x + {{b1}}$ and $y = {{m2}}x {{b2\|signed}}$ a student checks a point in …` | ambiguous |
|  |  | generator › constraints | `[]` | `["b2!=0"]` |  |
|  |  | ccmrFidelity › sourcePrompt | `A student checks a candidate point in …` | `For $y = {{m1}}x + {{b1}}$ and $y = {{m2}}x {{b2\|signed}}$ a student checks a point in …` |  |
| `mm_asvab_mk_A_2C_standard_form_from_a_description` | M96, None | prompt | `…$\${{a}}$ and programmes $\${{b}}$, and a group spends $\${{c}}$ altogether. Which eq…` | `…$\${{a}}$ and programs $\${{b}}$, and a group spends $\${{c}}$ on $x$ tickets and $y$ programs. Which eq…` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{a}}$ and programmes $\${{b}}$, and a group spends $\${{c}}$ altogether. Which eq…` | `…$\${{a}}$ and programs $\${{b}}$, and a group spends $\${{c}}$ on $x$ tickets and $y$ programs. Which eq…` |  |
| `mm_asvab_mk_A_2I_system_from_a_count_and_a_total` | M96, None | prompt | `…${{n}}$ items in all, sandwiches at $\${{a}}$ and soups at …` | `…${{n}}$ items in all, $x$ sandwiches at $\${{a}}$ and $y$ soups at …` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `…${{n}}$ items in all, sandwiches at $\${{a}}$ and soups at …` | `…${{n}}$ items in all, $x$ sandwiches at $\${{a}}$ and $y$ soups at …` |  |
| `mm_asvab_mk_A_3F_between_which_rows_the_lines_cross` | M95 | prompt | `Between which two values of $x$ do the two lines cross?` | `Between which two neighboring values of $x$ do the two lines cross?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `Between which two values of $x$ do the two lines cross?` | `Between which two neighboring values of $x$ do the two lines cross?` |  |
| `mm_asvab_mk_A_5C_what_to_multiply_to_eliminate` | M94 | prompt | `…be multiplied by?` | `…be multiplied by before the two are added?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…be multiplied by?` | `…be multiplied by before the two are added?` |  |
| `mm_asvab_mk_A2_6L_inverse_treated_as_direct` | the tag alone | prompt | `For an inverse variation a student says doubling $x$ doubles $y$. What is wrong?` | `In the inverse variation $xy = {{k}}$ a student says doubling $x$ doubles $y$. What is wrong?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `For an inverse variation a student says doubling $x$ doubles $y$. What is wrong?` | `In the inverse variation $xy = {{k}}$ a student says doubling $x$ doubles $y$. What is wrong?` |  |
| `mm_asvab_ar_6_4C_total_crew_from_one_side` | M182 | prompt | `…arrive, how many are there?` | `…arrive, how many people are there in all?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…arrive, how many are there?` | `…arrive, how many people are there in all?` |  |
| `mm_asvab_ar_6_5A_drawn_length_from_a_budget` | the tag alone | prompt | `…many more inches can be fen…` | `…many more inches on the plan can be fen…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…many more inches can be fen…` | `…many more inches on the plan can be fen…` |  |
| `mm_asvab_ar_6_4G_bill_with_tip_and_split` | M183, None | prompt | `…adding a {{p}}% tip. What does e…` | `…adding a {{p}}% tip. To the nearest dollar, what does e…` | ambiguous; teks tag |
|  |  | generator › constraints | `…"withTip>people", "answer!=d_…` | `…"withTip>people", "withTip==round(withTip)", "answer!=d_…` |  |
|  |  | ccmrFidelity › sourcePrompt | `…adding a {{p}}% tip. What does e…` | `…adding a {{p}}% tip. To the nearest dollar, what does e…` |  |
| `mm_asvab_ar_6_4H_material_in_two_units` | the tag alone | prompt | `…each. How many whole feet of material is that?` | `…each. How many full feet is that, leaving out any extra inches?` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `…each. How many whole feet of material is that?` | `…each. How many full feet is that, leaving out any extra inches?` |  |
| `mm_asvab_ar_6_5B_which_shift_cleared_the_larger_share` | M184 | prompt | `…{{item}} did the larger shift really cl…` | `…{{item}} did the shift that cleared more really cl…` | ambiguous |
|  |  | generator › constraints | `…"abs(cA-cB)>19", "pA!=pB", "answer!=d_…` | `…"abs(cA-cB)>19", "pA!=pB", "hA!=hB", "answer!=d_…` |  |
|  |  | ccmrFidelity › sourcePrompt | `…{{item}} did the larger shift really cl…` | `…{{item}} did the shift that cleared more really cl…` |  |
| `mm_asvab_ar_7_13F_list_price_behind_a_till_receipt` | M187 | prompt | `…to $\${{paid}}$. The ticket read $\${{ticket}}$. What was the list price?` | `…to $\${{paid}}$. A newer model lists at $\${{ticket}}$. What was the list price of this one?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…to $\${{paid}}$. The ticket read $\${{ticket}}$. What was the list price?` | `…to $\${{paid}}$. A newer model lists at $\${{ticket}}$. What was the list price of this one?` |  |
| `mm_asvab_ar_8_12A_monthly_payment_on_a_loan` | M189 | prompt | `A loan is set out below. What is the monthly payment?` | `A loan is set out below. What is the monthly payment, to the nearest dollar?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A loan is set out below. What is the monthly payment?` | `A loan is set out below. What is the monthly payment, to the nearest dollar?` |  |
| `mm_asvab_ar_A2_6L_hours_after_the_crew_changes` | M188, None | generator › constraints | `…"round(leftWork/(w2+extra))!=round(leftWork/w2)", "answer!=d_…` | `…"round(leftWork/(w2+extra))!=round(leftWork/w2)", "leftWork%w2==0", "answer!=d_…` | ambiguous; wording or numbers |
| `mm_asvab_ar_6_9C_space_left_on_a_shelf` | the tag alone | prompt | `…described below and stock arrives in boxes of {{per}}. How many…` | `…described below. Stock arrives in boxes of {{per}} but goes on the shelf one at a time. How many…` | ambiguous; teks tag |
|  |  | ccmrFidelity › sourcePrompt | `…described below and stock arrives in boxes of {{per}}. How many…` | `…described below. Stock arrives in boxes of {{per}} but goes on the shelf one at a time. How many…` |  |
| `mm_asvab_mk_6_3D_diagnosing_a_double_negative` | the tag alone | choices › choice-a › label | `The two values were added when they should have been subtracted.` | `The first minus sign was dropped.` | ambiguous |
| `mm_asvab_mk_6_8C_trapezoid_formula_without_the_halving` | M98 | attemptFeedback | `["Halving the height instead would give the same number here, but not the right reason."]` | `["Try two equal edges: the formula should then give the area of a rectangle."]` | ambiguous |
|  |  | choices › choice-b › label | `The height should be halved rather than used whole.` | `The height should be squared rather than used once.` |  |
| `mm_asvab_mk_7_11A_dividing_an_inequality_by_a_negative` | the tag alone | prompt | `To solve $-{{m}}x + {{b}} > {{t}}$ a student divides b…` | `A student correctly gets $-{{m}}x > -{{gap}}$, then divides b…` | ambiguous |
|  |  | attemptFeedback | `["${{b}}$ is moved before the division here, so it never needed dividing."]` | `["Both sides are divided. Try $-2 < 6$: divide each side by $-2$ and compare."]` |  |
|  |  | generator › derived | `(none)` | `{"gap": "b-t"}` |  |
|  |  | choices › choice-a › label | `The constant ${{b}}$ should have been divided as well.` | `Only the left side should have been divided.` |  |
|  |  | choices › choice-c › label | `The sign of ${{b}}$ changes when it moves across.` | `The sign of $x$ should have changed instead.` |  |
|  |  | ccmrFidelity › sourcePrompt | `To solve $-{{m}}x + {{b}} > {{t}}$ a student divides b…` | `A student correctly gets $-{{m}}x > -{{gap}}$, then divides b…` |  |
| `mm_asvab_mk_8_7D_saving_from_cutting_the_corner` | M190 | generator › derived › d_signError | `k*(m*m+n*n)-k*(m*m-n*n)-k*2*m*n` | `(none)` | ambiguous |
|  |  | choices › choice-b › label | `Longer by ${{d_signError}}$.` | `Longer by ${{answer}}$.` |  |
| `mm_asvab_mk_A_2A_claim_about_a_range_on_a_closed_domain` | the tag alone | choices › choice-c › label | `The range runs from $f({{lo}})$ up to $f({{hi}})$ whatever sign ${{m}}$ has.` | `If the slope were $-{{m}}$, the range would still run from $f({{lo}})$ up to $f({{hi}})$.` | ambiguous |
| `mm_asvab_mk_A_2C_standard_form_with_a_discount` | M100, None | prompt | `…$\${{a}}$ and programmes $\${{b}}$, and a group pays $\${{c}}$ after a $…` | `…$\${{a}}$ and programs $\${{b}}$, and a group pays $\${{c}}$ for $x$ tickets and $y$ programs after a $…` | ambiguous; wording or numbers |
|  |  | ccmrFidelity › sourcePrompt | `…$\${{a}}$ and programmes $\${{b}}$, and a group pays $\${{c}}$ after a $…` | `…$\${{a}}$ and programs $\${{b}}$, and a group pays $\${{c}}$ for $x$ tickets and $y$ programs after a $…` |  |
| `mm_asvab_mk_A_2I_system_with_a_refund` | M101 | prompt | `…${{n}}$ items, sandwiches at $\${{a}}$ and soups at …` | `…${{n}}$ items, $x$ sandwiches at $\${{a}}$ and $y$ soups at …` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…${{n}}$ items, sandwiches at $\${{a}}$ and soups at …` | `…${{n}}$ items, $x$ sandwiches at $\${{a}}$ and $y$ soups at …` |  |
| `mm_asvab_mk_A_5A_sound_first_step_on_two_brackets` | M99 | choices › choice-c › label | `Subtract ${{p}}$ from both sides.` | `Subtract ${{p}}$ from the left side only.` | ambiguous |
| `mm_asvab_mk_A_8A_claim_about_two_distinct_solutions` | M185 | choices › choice-b › label | `It factors into two different linear factors.` | `Its discriminant is greater than zero.` | ambiguous |
| `mm_asvab_mk_A_10E_perimeter_from_a_factored_area` | M186 | prompt | `A rectangle covers ${{a}}x^2 + {{mid}}x + {{last}}$. What is its perimeter?` | `A rectangle covers ${{a}}x^2 + {{mid}}x + {{last}}$ and one side is ${{b}}x + {{p}}$. What is its perimeter?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `A rectangle covers ${{a}}x^2 + {{mid}}x + {{last}}$. What is its perimeter?` | `A rectangle covers ${{a}}x^2 + {{mid}}x + {{last}}$ and one side is ${{b}}x + {{p}}$. What is its perimeter?` |  |
| `mm_asvab_mk_A2_4F_first_step_on_a_scaled_root` | M102 | prompt | `Which first step solves ${{k}}\sqrt{x} = {{p}}$ correctly?` | `Which steps solve ${{k}}\sqrt{x} = {{p}}$ correctly?` | ambiguous |
|  |  | choices › choice-a › label | `Square both sides straight away.` | `Square only the root, then divide by ${{k}}$.` |  |
|  |  | ccmrFidelity › sourcePrompt | `Which first step solves ${{k}}\sqrt{x} = {{p}}$ correctly?` | `Which steps solve ${{k}}\sqrt{x} = {{p}}$ correctly?` |  |
| `mm_asvab_mk_A2_6E_other_solution_of_an_absolute_value_equation` | M97 | prompt | `The equation $\left\|x - p\right\| = {{d}}$ has ${{high}}$ as one solution. What is the other?` | `The equation $\left\|x - p\right\| = {{d}}$ has ${{high}}$ as its larger solution. What is the other?` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `The equation $\left\|x - p\right\| = {{d}}$ has ${{high}}$ as one solution. What is the other?` | `The equation $\left\|x - p\right\| = {{d}}$ has ${{high}}$ as its larger solution. What is the other?` |  |
| `mm_asvab_mk_A2_7D_claim_about_testing_a_factor` | the tag alone | prompt | `…and nowhere else. Which st…` | `…and nowhere else, and that root is not repeated. Which st…` | ambiguous |
|  |  | ccmrFidelity › sourcePrompt | `…and nowhere else. Which st…` | `…and nowhere else, and that root is not repeated. Which st…` |  |

### `digitalSAT_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_sat_A_12E_adv_3_shifted-quadratic-formula_v21` | the tag alone | prompt | `The formula $y={{a}}(x {{nh\|signed}})^2 {{k\|signed}}$ has $a>0$. If $y={{yval}}$, what is the…` | `In the formula $y={{a}}(x {{nh\|signed}})^2 {{k\|signed}}$, $y={{yval}}$. What is the…` | ambiguous |
| `mm_sat_A_12E_challenge_2_solve-parameter-generated_v21` | the tag alone | prompt | `The equation ${{a}}x+{{b}}y={{c}}$ has $b\ne0$. If $x={{x}}$, what is $y$?` | `In the equation ${{a}}x+{{b}}y={{c}}$, $x={{x}}$. What is $y$?` | ambiguous; explanation wrong; explanation unclear |
| `mm_sat_A_2I_4_table_to_system_v21` | M88, None | generator › constraints | `["m1!=m2", "b1!=b2", "b1!=m1", "b2!=m2"]` | `["m1!=m2", "b1!=b2", "b1!=m1", "b2!=m2", "abs(m1-b2)+abs(m2-b1)!=0"]` | wrong key; explanation unclear; wording or numbers |
|  |  | choices › choice-c › label | `$\begin{cases}y={{m1}}x {{b2\|signed}}\\y={{m2}}x {{b1\|signed}}\end{cases}$` | `$\begin{cases}y={{m1}}x {{b1\|signed}}\\y={{m2}}x {{b1\|signed}}\end{cases}$` |  |
| `mm_sat_A_2I_6_irregular_two_tables_v21` | M88, None | generator › constraints | `["m1!=m2", "b1!=b2", "b1!=m1", "b2!=m2"]` | `["m1!=m2", "b1!=b2", "b1!=m1", "b2!=m2", "abs(m1-b2)+abs(m2-b1)!=0"]` | wrong key; explanation unclear; wording or numbers |
|  |  | choices › choice-d › label | `$\begin{cases}y={{m1}}x {{b2\|signed}}\\y={{m2}}x {{b1\|signed}}\end{cases}$` | `$\begin{cases}y={{m1}}x {{b1\|signed}}\\y={{m2}}x {{b1\|signed}}\end{cases}$` |  |
| `mm_sat_A_3A_challenge_3_coordinate-parameter-slope_v21` | M161 | prompt | `A line passes through $(2,{{y1}})$ and $({{k}},{{y2}})$ and has slope {{m}}. What is the value of $k$?` | `A line passes through $(2,{{y1}})$ and $(k,{{y2}})$ and has slope {{m}}. What is the value of $k$?` | ambiguous |
| `mm_sat_A_5C_4_substitution_v21` | M87, None | generator › constraints | `(none)` | `["a+m!=0"]` | wrong key; explanation unclear |
| `mm_sat_A2_3E_challenge_1_challenge-rental-plan_v21` | M168, None | prompt | `…system represents all possible nonnegative values of $x$ and $y$?` | `…system represents renting $x$ units of type $A$ and $y$ units of type $B$?` | wording or numbers; ambiguous; explanation unclear |
| `mm_sat_A2_3G_3_context-possible-combination_v21` | the tag alone | prompt | `…could represent a possible number of items sold?` | `…could represent selling $x$ of item $A$ and $y$ of item $B$?` | ambiguous; explanation unclear |
| `mm_sat_A2_6J_challenge_1_hidden-hole_v21` | M162, None | prompt | `After simplifying $\dfrac{(x {{nh\|signed}})(x {{np\|signed}})}{x {{nh\|signed}}}=0$, a student reports $…` | `To solve $\dfrac{(x {{nh\|signed}})(x {{np\|signed}})}{x {{nh\|signed}}}=0$, a student sets the numerator equal to 0 and reports $…` | explanation wrong; ambiguous |
| `mm_sat_A2_7G_1_variable-radical-square-factor_v21` | the tag alone | generator › constraints | `["m!=4", "m!=9", "k2!=0", "k2!=1", "k2!=-1", "radCoef!=0", "radCoef!=1", "radCoef!=-1"]` | `["m!=4", "m!=9", "k2!=0", "k2!=1", "k2!=-1", "radCoef!=0", "radCoef!=1", "radCoef!=-1", "m!=8"]` | explanation unclear |
|  |  | choices › choice-b › label | `$x\sqrt{{{radCoef}}}$` | `${{k}}x\sqrt{{{radCoef}}}$` |  |
| `mm_sat_A2_8C_2_quadratic-maximum-decision_v21` | the tag alone | prompt | `…$R(x)=-{{a\|coef}}(x-{{h}})^2+{{k}}$. Which sales level does the model predict will produce the great…` | `…$R(x)=-{{a\|coef}}(x-{{h}})^2+{{k}}$, where $x$ is the number of units sold, in hundreds. For which value of $x$ does the model predict the great…` | ambiguous; explanation unclear |
| `mm_sat_native_areaVolume_ch3_composite-prism-volume_v21` | the tag alone | prompt | `…rectangular solid measuring {{L}} by {{W}} by {{H}} units has a rec…` | `…rectangular solid has length {{L}}, width {{W}}, and height {{H}} units. It has a rec…` | ambiguous |
| `mm_sat_native_prob_ch1_union-overlap_v21` | M89, None | prompt | `…the probability that the …` | `…the probability, as a fraction or a decimal, that the …` | key too narrow; wording or numbers |
