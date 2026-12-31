# Held for step 1: the date of My Math Path's course-level rule

`MY-MATH-PATH-RULE-STARTS-17-JANUARY.patch`, sha256 `d56bf805c3a6da7421ecb03ba88745c58f48e93f843d80434daca7b89ecc584b`. **Held.** Audit eight: TAKE, 31 December. It goes on only if step 1 is released on 10 January or later; on 17 January or later the date must move again.

- **What it does:** the rule starts with the week of Sunday 17 January 2027, not 10 January. One line of code, its test's dates, and the date in the ledger's words.
- **Tree:** on `7c4226509691` it gives `c3a85e769a19`; ledger 0.
- **The test's own week moved to 27 January.** Algebra I has its Module 4 test from the 20th to the 22nd. A student who first opens the week of the 17th on Wednesday the 20th or later
  gets no new skill, with the rule or without it; opened on Monday the 18th, the week still has its two. The comment in the test says this of the whole week: put it right when the patch goes on.
- **If step 1 is late and the date is not moved, nobody meets anything on 10 January:** the rule is not in the live site. The release tool and the site's build then refuse to put step 1 up until the date is a later Sunday.
- **What a week's delay costs:** students who answer many course-level questions wrong keep getting Challenge and college test sessions, and harder new work and review, for one more week. No grade, past week or number of sessions changes.
