# Patches of the whole-bank checker lane

Bases: `main` is `c9734b4b6` for the checker and `e9327740c` for the ASVAB files, unless a row says otherwise. Hashes are sha256. Nothing here is ready to merge until it is audited.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `WHOLE-BANK-CHECKER.patch` | main, then SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (`e191eccd2695`) | `1dc3770afa9b` | `d3d76b7b7b8c03fe3289e6470241b02f83731f9024b5dc5ed32936bab425a63f` | **Cut again on `c9734b4b6`**, for the grade 6 question that has landed: one line out of the known faults, one answer recorded again. No code changed since `236c7528e8dd…`. audit two read it twice: TAKE WITH CHANGES, two each time. All four are made here. Nothing visible changes. **It adds five names to a safety test's list, so it needs a yes that is not this lane's** |
| `ASVAB-1-ACROSS-A-BRACKET.patch` | main (`d66b9a01062e`) | `dd2569aee814` | `cd2942f8bb35a7c41f63bcab22dbb9850d99c06aa35b81d8e987be163332eee7` | audit two: TAKE, on the owner's yes |
| `ASVAB-2-SECOND-DRUM.patch` | on ASVAB-1 | `3bed4319d67c` | `66ace9a426a9c30a2eb3eeeec105082e3a9c6ae297aac2bee077f4f4075bc4a0` | audit two: TAKE, on the owner's yes |
| `ASVAB-3-FRACTION-QUOTIENT.patch` | on ASVAB-2 | `04ffd1ffa446` | `c03350d075084adc9f3929596e322090fe7fde31f3aa7fc14a35b485a933540a` | audit two: TAKE, on the owner's yes |
| `ASVAB-5-LEAST-NEGATIVE.patch` | on ASVAB-3 | `739e482c0cf9` | `306e088be88e2f9bb8f3bf8a14ab4e6bd7f10f04c9edefde7488a1e75238117f` | audit two: TAKE, on the owner's yes |
| `ASVAB-6-ANGLE-BESIDE.patch` | on ASVAB-5 | `28db99d470b6` | `8ff0a56f818b7a87aa9c84d1da226e6cf91d7a8aae208985ea500a3aaefec9b5` | audit two: TAKE, on the owner's yes |
| `ASVAB-FIVE-ON-MAIN.patch` | main `2e9ff54b9` (`0a1d00e22b8e`) | `5c26f28ca42c` | `3bcfc241797f29cbc499351d6de7bd21ec7f2eb3385157fa311fc3ef643669e9` | the same five in one file. **Use it when they land in one pull request**: the five separate files then leave 4 switch-ledger entries unmatched, and CI goes red. Only the ledger record and its notes differ. **Cut again on 23 December:** each of its five notes now says that My Math Path keeps the old ASVAB questions until "Refresh ASVAB release" is pressed. Nothing else moved since `4bef3a5c…`, which audit two confirmed. Applies on `main` `c9734b4b6` too. The switch ledger and writing checks exit 0. Waits for the owner's yes |
| `ASVAB-FIVE-OVER-CONTENT-FIXES.patch` | content-fixes 1 to 13, cut of 01:50 (`cc8be8faccdf`) | `986a3054afb9` | `606283a70be3a60877aa7a828935f5f26da53156ad61f0498e740d33266a7064` | **instead of** the five above, when those patches are on. Waits for the owner's yes |
| `DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS.patch` | CONTENT-FIXES-3-WORDING (`f03cd40c369f`) | `7fef553dced1` | `bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4` | a draft for the content-fixes lane, not a delivery |

### On the new `main`, `c9734b4b6`

| Patch | Applies as it is? | Tree on `c9734b4b6` |
|---|---|---|
| WHOLE-BANK-CHECKER, old cut | yes, but it would list a fault that has been fixed. **Cut again**, above | `1dc3770afa9b` |
| ASVAB-1, 2, 3, 5, 6, in that order | yes | `4f96743898b0`, `e432ee8ee237`, `4a4afcb6a3e7`, `3ae9509bc6c0`, `2af2f495d054` |
| ASVAB-FIVE-ON-MAIN | yes | `6d4c3bbda774` |
| ASVAB-FIVE-OVER-CONTENT-FIXES | **no.** On that lane's eight PR files the questions and tests go on and pass, but the ledger record does not. That lane's own ledger is red there too, so this is cut again once theirs settles | |
| DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS | **no, and not needed.** 759 of its 765 question lines are now in that lane's PR files | |

**`PATH-OPEN-SKILLS-START-TEST.patch`** is new: sha256 `1bb7d56cb1fe5ccbb7fd018fb5194fc95492c0d6c083f0284be3e9879ea2fcb8`, base `main` `c9734b4b6`, tree after `e9b8e9d8d5a0`. One test file, no product code. **It is red on `main`, 7 of 9, on purpose,** so it lands only with the cure in [the design](../docs/plans/path-practice-refused.md). CI's own step for My Math Path picks it up. With the trial cure that whole step passes, 21 of 21, in under 5 minutes.

`WHOLE-BANK-CHECKER.since-audit.diff` is only what changed since the audit read it. It is for reading, not for applying. It is the difference from the cut `26d70388881e…`.

There is no ASVAB-4: those questions belong to the content-fixes lane.

**Landing order.** SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (both on `claude/lane-answer-checker-survey`), then WHOLE-BANK-CHECKER. Without the first two the checker's own test is red. The ASVAB patches can go before or after all three.

- **Server functions touched:** none by name. The ASVAB patches change the seed file that the functions deploy carries. **After the deploy, a root administrator must press "Refresh ASVAB release"**, or My Math Path keeps the old ASVAB questions. The checker reads and calls the server's grader and changes none of it.
- **What each does, before and after:** [the five ASVAB questions](../docs/plans/whole-bank-asvab-fixes.md), [the checker](../docs/platform/WHOLE_BANK_CHECK.md), [the draft](../docs/plans/content-fixes-4-replacement.md).
- **After an ASVAB patch lands beside the checker,** run `node scripts/check-whole-bank.mjs --accept-keys`, read what it prints (two answers it cannot work out, two it can), and commit the record. Until then the platform suite is red. Take the fixed lines out of `scripts/whole-bank-known-faults.json`.

## Every changed question on a screen

Done on 23 December in the sealed rig with made-up students, at 1366 and 390 wide. The counts are in [the status file](../docs/handoffs/lanes/whole-bank-checker.md).

## CI's browser checks, on `main` alone and with every patch here

`main` `2e9ff54b9`, then the two SECURE-TEST patches, WHOLE-BANK-CHECKER and the five ASVAB patches (tree `4d1201bd5117`). All ran in the sealed rig, one at a time. CI's own planner picks the first nine for these files. The last four are extra: they load code that reads the question banks.

| Check | `main` | With the patches |
|---|---:|---:|
| `classRewardsQa` | 0 | 0 |
| `liveChallengeTeachingQa` | 0 | 0 |
| `liveChallengeProjectorPrivacyQa` | 0 | 0 |
| `testCycleRichToolQa` * | 0 | 0 |
| `testCycleLifecycleQa` | 0 | 0 |
| `liveChallengeShellQa` | 0 | 0 |
| `graphFeatureRushGame` | **1** | **1** |
| `systemsRushScreens` | 0 | 0 |
| `lineGraphGame` | 0 | 0 |
| `mathEntryContract` | 0 | 0 |
| `honorsCcmrJourneys` * | 0 | 0 |
| `dol2ReviewHonorsJourneys` * | 0 | 0 |
| the accommodation review pair | 0 | 0 |

- **`graphFeatureRushGame` is red here on `main` too**, with the same one finding both times (`inequality-phones`, `rush-qa-phones-s02`: no prompt of one line and one of two). It is in the shared rig's KNOWN-LOCAL-RESULTS.md, and CI passed it on this commit.
- **What a pass here does not show.** On `main`, only the three marked * opened a file these patches change, and it was the ASVAB bank. None opened the changed secure Test file, and none names a changed question. No browser check shows a student any of them.
- About 20 accessibility, contrast and theme checks take a sample question from the banks. They stop at the first bank or two, pick the same question with and without the patches, and never open a changed file. CI's planner does not run them for these files, and I did not either.
- **CI checks with no browser that read the banks,** both ways: `release:path:verify`, the CCMR, ASVAB and Algebra seed checks, `audit:answer-acceptance` and the `familyVersion` check exit 0. CI's emulator certifications were not run.
- **The switch ledger was red for the five ASVAB files taken together** (4 entries unmatched), though each passes alone. ASVAB-FIVE-ON-MAIN fixes that: with it, the whole set exits 0.

## What ran on `c9734b4b6`

On `main` `c9734b4b6` with the two SECURE-TEST patches, the checker and ASVAB-FIVE-ON-MAIN, with the key record written again (tree `5884bf2ee38e`).

| Gate | Exit |
|---|---:|
| `node --test tests/tools/*.test.mjs` | 0 |
| `release:path:verify`; the Algebra parity, authority, DOK, difficulty and quality checks | 0 |
| The SAT, ACT, TSIA2 and CCMR release and seed checks | 0 |
| `validate:authoring-v5`, the authoring boundary, retired source, theme colour and answer acceptance audits | 0 |
| The switch ledger, the writing check, lint, build, the first-load budget | 0 |
| The checker over the new bank | 0 new faults, 0 changed answers |
| Full platform suite, four shards | shard 1 is 0; the rest are running |

## What ran

The final tree is `main` `e9327740c`, the two SECURE-TEST patches, WHOLE-BANK-CHECKER, the five ASVAB patches and the key record written again (tree `074b0b7ae0d7`). Everything below ran on it, in one go.

| Gate | Result |
|---|---|
| Full platform suite, all four shards | **22,213 tests, 22,211 pass, 0 fail, 2 skipped** |
| Lint and build | exit 0 |
| First load, names held still, against `main` | sign-in, student home and teacher home: 0 bytes, no file changed. Within the baseline |
| Switch ledger | exit 0 for the checker on its base; exit 0 for each ASVAB patch when it was cut, on `06dfdc163` |

- **Each patch's own test was run without its fix, and was red.** So were the checker's new tests.
- **A changed secure Test question** turns the check and its test red, and neither log names the Test or the question. I tried it.
- **ASVAB-FIVE-OVER-CONTENT-FIXES** was run through the full suite on that lane's stack before one sentence was shortened: 22,466 tests, 5 fail. One was my long sentence's file, which also fails without it, and one was this clone's short history. After the change I ran the four affected files and the ASVAB tests: four tests fail, and the same four fail on that stack without my patch. They are on [the status page](../docs/handoffs/lanes/whole-bank-checker.md).
- **Not done:** nobody has looked at the changed questions on a screen, and nothing was read from production. The draft for content-fixes has had its own test and the lesson tests, not the full suite.
