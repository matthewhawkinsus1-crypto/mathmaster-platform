# The question banks are in a public repository: your options

**Date:** 2026-12-22. **For:** the owner. **Status:** options and a recommendation. Nothing is changed.
**Read from:** `main` at `3c11bfce`. No question or answer is copied here.

## The short answer

1. **Our questions and their answers can be read by anyone on the internet**, the secure Tests included.
2. **Nothing can un-publish them.** Making the repository private stops new readers. It does not reach copies already made. Treat every item published so far as seen.
3. **So the fix for anything that counts is new questions, kept somewhere private from the first day.** I recommend option E below: new secure items go straight into the platform's own closed database and never into the repository.
4. **This week, at no cost: do not give either published secure Test again** until it has new numbers.
5. **Do not simply make the repository private yet.** At last week's pace our automatic checks would cost about **$2,400 a month**. They are free only because the repository is public.

**To say yes to everything recommended here: "Yes to questions 1 to 4" (at the end).**

## 1. What is exposed

| What | How many | Does a grade depend on it? |
| --- | ---: | --- |
| **Secure Tests** | 2 Tests: 45 question designs, **3,741 ready-made versions**, each stored with its answer | **Yes. The most serious** |
| **Lesson files** | 57 lessons, 1,729 questions, 1,654 with a stored answer | **Yes**, for lessons made from these files. 136 are Exit Ticket questions |
| **My Math Path banks** | 3,337 question designs that make new numbers each time | Sometimes. See below |
| Older drafts, sample lessons and the scripts that build the banks | 444 files in all, counting the rows above | They repeat the same content |

**The two secure Tests:**

| Test | Designs | Versions | Where its students' questions come from |
| --- | ---: | ---: | --- |
| Algebra I, District DOL 2 retest | 13 | 832 | Only this file |
| Algebra II Honors, Polynomials and Radicals: Test, Corrections and Retest | 32 | 2,909 | Only this file: all 32 designs its plan names |

A student who searched the file for their own question would find it, with its answer beside it.

**When My Math Path counts:** when the weekly grade is sent to Google Classroom, when a Live Challenge stands in for the Warm-Up, and when a teacher builds a secure Test from Path questions. Practice tests (SAT, ACT, TSIA2, ASVAB: 2,176 of the designs) use these banks too, but are not graded. Path questions are harder to look up, because the numbers change each time.

**How long:** the Path banks since August 2026, the secure Tests since 5 October 2026.

**Has anyone looked?** I cannot tell. In the last two weeks GitHub counted 9 visitors to the pages. It also counted 41,879 downloads from 2,402 sources. Nearly all are probably our own checks and lanes, which download it on every run, but GitHub does not say who. There are no forks today. That does not prove there are no copies.

## 2. The options

| | Stops new readers? | Protects what counts? | Build | Running cost |
| --- | --- | --- | --- | --- |
| **A.** A second, private repository for the banks | For the banks, yes | Only with new items | 3 to 4 days; about 3 more for lessons | About nothing |
| **B.** Private storage, or a locked file opened during checks | For the banks, yes | Only with new items | 3 to 4 days | About nothing, plus a key to look after |
| **C.** Leave it, write new items | No | **No**, if the new ones go in the same place | New items only | None |
| **D.** Make the whole repository private | **Yes, all of it** | Only with new items | Minutes, then fixing the checks | **About $2,400 a month** at last week's pace |
| **E.** New secure items live only in the platform's closed database | For new secure items | **Yes** | **1 to 2 days**, plus the new items | About nothing |

"Days" are working days for a lane, with tests and review. None of this has been tried in code, so they are estimates.

### A. A private repository for the banks

- **Protects:** later changes to the banks. **Does not protect:** anything already published. The old files also stay in this repository's history, which our rules forbid rewriting.
- **What breaks:** 128 test files read the banks, and 238 read the lesson files. The checks would need a private key to fetch them. So would every lane, on every branch. A deploy packages the bank files, so it would need them too.
- **Release checks:** the course release records a fingerprint of each bank file. The check still works, but only where the private files are present.
- **Contributors:** there are none outside today. An outsider's pull request could not run the bank tests.
- **Preview branches:** none are affected. The old preview host is retired.
- **Good for later:** this is the right home for the banks and lessons in the long run.

### B. Private storage or a locked file

- **Protects and leaves the same as A.**
- **What breaks:** the same tests, in the same way.
- **Worse than A:** nobody can review a change to a locked file, two lanes cannot combine their changes, and a lost or leaked key means starting again. A storage bucket has no review history at all.
- **I do not recommend it.** A does the same job better.

### C. Leave it and write new items

- On its own this fails: new items put in the same repository are public the same day. It works only together with A, D or E.

### D. Make the whole repository private

- **Protects:** everything from today on, including the code and these design pages. **Does not protect:** copies already made. GitHub's documentation says a public fork stays public when the original goes private.
- **The cost is the checks.** I sampled 25 of last week's 200 runs. They averaged 470 minutes each, so about 94,000 minutes that week. A private repository gets 2,000 or 3,000 free minutes a **month**, depending on the plan. At the $0.006 a minute in GitHub's documentation, that is about $560 a week. Other sources give different prices, so confirm it on GitHub's pricing page first.
- **It could cost more.** I believe the free computers for private repositories are also smaller, so each run would take longer. I did not confirm that.
- **The merge guard may stop.** "CI gate must pass" is a repository rule. On some plans GitHub does not enforce rules on private repositories. Check before switching.
- **Lanes:** they keep working if their GitHub access covers private repositories. Try it with one lane first.
- **Ways to make it affordable:** run the checks on our own computer, or run far fewer of them. Either is its own project.

### E. New secure items go straight into the closed database (recommended)

The secure Test already looks in the database first, and uses the repository file only for what it does not find there. So a new item never needs to be in the repository.

- **Where:** a collection named `examQuestionBank` already exists in our security rules, closed to every browser, teachers included. Nothing uses it. **No rule changes.** I would not use the Path bank, because every teacher can read it.
- **To build:** the server also looks there, and a loading script (dry run by default) checks each item the way the present tests do. The master copy sits in a small private repository, for backup and review. It runs few checks, so it costs about nothing.
- **Protects:** every secure Test written this way, from its first day.
- **Does not protect:** the Path banks and lesson files, which stay public until A or D.
- **What breaks:** nothing today. The present files, tests and release checks stay as they are.
- **The catch:** the public tests cannot see the new items. The loading script must therefore run the full set of checks itself, and refuse an item that fails.

## 3. What must be replaced afterwards

| What | What to do | When |
| --- | --- | --- |
| The 2 secure Tests | **New numbers for the 45 designs**, chosen privately. Knowing the method does not give a student the answer, so the designs can stay | Before either is given again. My guess is 2 to 4 days, plus a teacher reading them |
| Any secure Test a teacher built from Path questions | List them, then decide | I cannot see these from here |
| Exit Ticket questions in lesson files | Nothing until the lesson files are private and the answer keys are off the browser | Later |
| My Math Path | Nothing now. The numbers change each time | Later, if ever |

New numbers in old designs stop a student looking the answer up. They do not stop one from practicing that kind of question, and that is fine.

## 4. What I recommend, in order

1. **This week:** stop using the 2 published Tests, and agree that no new secure item goes into this repository. A small check can enforce that by refusing any change to the two files. It takes about half a day.
2. **Next:** build E, then give the 2 Tests new numbers through it.
3. **Then:** A, moving the lesson files and Path banks to the private repository. This matters most once the answer keys are off the browser (partner page: `docs/plans/2026-12-22-answer-keys-off-the-browser-design.md`). Until then a student has two ways to the same answers.
4. **D only** if you also want the code itself private, and after the cost of the checks is settled.

**What to tell another district:** *"Secure Test answers never reach a student's device."* That is true today. Do not say the questions are private until step 2 is done.

## 5. Questions for you

1. **Hold the 2 published secure Tests until they have new numbers?** I recommend yes. It costs nothing.
2. **Build option E for secure Tests?** I recommend yes.
3. **Move the lesson files and Path banks to a private repository after that?** I recommend yes, as its own project.
4. **Leave the repository public for now?** I recommend yes, because of the monthly cost. If you would rather pay it, D is the quickest way to stop new readers.

## 6. How I counted, and what I could not check

- Counts come from the files on `main`, read by script. Lesson files went through the real import.
- Visitor, download and fork numbers are GitHub's own, read today. The check minutes add up each job's time from start to finish, rounded up to whole minutes. Two of my requests for job lists failed, so the average may be a little low.
- **Not checked:** which Tests have been given to students, what is in the production database, your GitHub plan and its bill.
- GitHub's pages: [how Actions is billed](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [changing a repository's visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility). I read these through search results, not in full.
