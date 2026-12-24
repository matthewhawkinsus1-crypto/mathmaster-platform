# First load of student Home and teacher Home: what is waiting

**For main after #988, read `slice-patches/after-988/README.md`: it has the newer sizes.** The table here is for main `df50a21a8`.

## The queue now

Measured 24 December, 06:20 UTC, with the measure CI uses (gzip 9). Main is `df50a21a8`. #954, #934 and #961 are still open and are not in it. Each line is really built, with every line above it. Bytes as downloaded. **Neither page goes over.**

| After | Student Home | Left | Teacher Home | Left |
| --- | --- | --- | --- | --- |
| Main `df50a21a8` | 707,027 | 2,600 | 821,721 | 6,955 |
| #955, #960 and #962 | 707,184 | 2,443 | 822,202 | 6,474 |
| Row 405 (Q327) | 707,196 | 2,431 | 822,199 | 6,477 |
| Standards' wording (Q339), baseline lowered | 699,948 | 6,699 | 815,076 | 5,931 |
| Rows 236 and 233 (Q342, Q348) | 699,965 | 6,682 | 815,071 | 5,936 |
| Row 480 (Q347, Q348, Q361) | 699,938 | 6,709 | 815,032 | 5,975 |
| Question bench (Q397) | 699,958 | 6,689 | 815,079 | 5,928 |
| Skill cards (Q405) | 699,962 | 6,685 | 815,065 | 5,942 |
| "Your school", its switch off (Q406) | 699,962 | 6,685 | 815,065 | 5,942 |
| Row 459 (Q455: yes to the size; the merge goes back to the owner) | 699,953 | 6,694 | 815,347 | 5,660 |
| Test tiles (Q456: yes to build; the merge goes back to the owner) | 699,963 | 6,684 | 815,659 | 5,348 |

- The limit is the baseline in `scripts/first-load-baseline.json` plus 8,192: 709,627 for student Home and 828,676 for teacher Home. The standards' patch lowers the baseline, so from its line on the limits are 706,647 and 821,007. Going over the baseline is allowed; CI fails only above the limit.
- The last three patches add nothing as written. The downloaded size still moves by a few bytes, because the names of the built files change.

The tables below were made on 23 December, on earlier mains.

## 23 December: main

On `5083a3cd6aac`, which has #901, #949 and #951.

| | Main now | Baseline | Limit | Left |
| --- | --- | --- | --- | --- |
| **Student Home** | 706,398 | 701,435 | 709,627 | **3,229** |
| **Teacher Home** | 821,011 | 820,484 | 828,676 | **7,665** |

## Added up, in the order the integrator gave

Built at 17:30 UTC from main `6cfea1a5890e`, before #901, #949 and #951 landed; they are still in the list, so the last line still says where all 17 end. Each line is main with every line above it merged too, really built. Bytes as downloaded.

| After | Student Home | Left | Teacher Home, added up | Left |
| --- | --- | --- | --- | --- |
| Main | 705,686 | 3,941 | 819,937 | 8,739 |
| #954 typed-answer marking | 705,795 | 3,832 | 820,065 | 8,611 |
| #959 content fixes 2 to 7 | 705,792 | 3,835 | 820,054 | 8,622 |
| #901 a teacher sees only their own classes | 706,507 | 3,120 | 821,136 | 7,540 |
| #925 fourteen polish fixes | 706,647 | 2,980 | 821,334 | 7,342 |
| #926 teacher view | 706,651 | 2,976 | 821,253 | 7,423 |
| #958 answers after solutions, late arrivals | 707,053 | 2,574 | 821,768 | 6,908 |
| #957 Test questions apart | 707,127 | 2,500 | 821,843 | 6,833 |
| #956 Live Challenge landing 1 | 707,102 | 2,525 | 821,826 | 6,850 |
| #960 five screen fixes | 707,104 | 2,523 | 821,836 | 6,840 |
| #961 the step box keeps the cursor | 707,085 | 2,542 | 821,805 | 6,871 |
| #947 accessibility report gaps | 707,071 | 2,556 | 821,839 | 6,837 |
| #934 a question opens on its work | 707,137 | 2,490 | 821,891 | 6,785 |
| #945 quiz marks from the server | 707,137 | 2,490 | 821,889 | 6,787 |
| #949 odd roots | 707,157 | 2,470 | 821,927 | 6,749 |
| #951 step credit | 707,194 | 2,433 | 821,957 | 6,719 |
| #955 row 232 | 707,311 | 2,316 | 822,071 | 6,605 |
| #953 CI repair | 707,311 | 2,316 | 822,071 | 6,605 |

**Neither page goes over.** Student Home is the tight one: 2,316 left at the end, against 6,605 on teacher Home.

- Two pull requests met another in source: #926 in `LessonPreflightModal.jsx` and #958 in `teacher/next/ToReview.jsx`. The pull request's side was taken, for measuring only.
- Not in it: the wording pull request and content fixes 8, which could not be found; and everything in the next table.

## Waiting, and not in that order

Each alone on main `c31cb695c453`, which has the same browser code. A change of 0 as written can still move the downloaded size by up to about 40 bytes, because the names of the built files change.

| Waiting change | Student Home, downloaded | As written | Teacher Home, downloaded |
| --- | --- | --- | --- |
| Exit ticket timing | +75 | +98 | +368 |
| Row 494 | +15 | 0 | +15 |
| Row 405 | +11 | +22 | +13 |
| Rows 236 and 233 | +56 | +45 | +72 |
| Row 459, without its join | +27 | 0 | +224 |
| Row 480 | +15 | 0 | +11 |
| #873 district claims (holds #869 to #872) | +835 | +1,902 | +906 |
| #928 accessibility group 1, measured on the older main it came from | +162 | +454 | +460 |
| #885 pasted list | +2 | 0 | +6 |
| #950 student view, group 2 | 0 | 0 | 0 |
| **Added up** | **+1,198** | | **+2,075** |

With these too, about 1,100 would be left on student Home and about 4,500 on teacher Home. Other lanes' patches with no pull request yet, such as accessibility groups 2 and 3, are not counted.

## The standards' wording, now built

`slice-patches/STANDARDS-TEXT-AFTER-FIRST-PAINT.patch`, approved (Q339). Alone on main `5083a3cd6aac` it takes 7,281 off student Home and 7,176 off teacher Home. After the 17 above, with the baseline it lowers:

| | Total | New limit | Left | Left without the patch |
| --- | --- | --- | --- | --- |
| Student Home | 700,019 | 706,647 | 6,628 | 2,316 |
| Teacher Home | 814,893 | 821,007 | 6,114 | 6,605 |

Teacher Home ends with a little less room than without the patch, because the limit drops with the baseline by slightly more than the page shrinks.

## What could load later on teacher Home

The most each could save, downloaded. Only the second has been built, and it really saves about 7,100.

| | Bytes | |
| --- | --- | --- |
| The teacher kit (`src/app/teacher/teacherKit.js`) | 20,542 | Mostly for presses, not for drawing. Home waits for it on purpose, so part must stay |
| The Texas standards' text (`functions/shared/texasStandards.mjs`, `texasMiddleSchoolStandards.mjs`) | 12,006 | Also in student Home's first load |
| The live class tiles (`LiveClassMonitor.jsx`) | 11,009 | Could come just after Home draws, with their space held |
