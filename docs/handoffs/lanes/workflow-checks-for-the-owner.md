# Seven changes to the automatic checks, in plain words

Written 02:58 UTC on 2 January 2027 for the lanes lead. Words only: no workflow file was changed and no check was run.

"Automatic checks" are the tests GitHub runs by itself before a change is accepted. "GitHub" figures are real runs of 31 December to 2 January. "Lane" figures were measured on a lane's own machine, which is slower. None of the seven changes what a student or teacher sees.

| Label | In short | Time | Would have caught |
| --- | --- | --- | --- |
| WORKFLOW-01 | A student's Learning Profile fits a phone | under 2 minutes | a fault on the site |
| WORKFLOW-02 | The Gate Rider tool works by mouse and by keyboard | about 9 to 10 minutes | a fault in a lane, never on the site |
| WORKFLOW-03 | The long group that holds 02 becomes two, side by side | no more checking, one more machine | none known |
| WORKFLOW-04 | A guard that keeps 03's two halves complete | almost none (not timed) | none known |
| WORKFLOW-06 | A second long group becomes two, side by side | no more checking, one more machine | none known |
| WORKFLOW-07 | The teacher's phone pages | about 26 machine minutes, about 9 of waiting | a fault in a lane, passed by its audit |
| WORKFLOW-08 | The Live room at a phone's size | about a minute and a half | faults in a lane's first version |

**WORKFLOW-01.** (a) It opens a student's Learning Profile at a phone's size and fails if anything runs off the side. (b) Under 2 minutes (the lane's figure), in the group that checks the new teacher view; that group takes 8 to 10 minutes on GitHub and may take 40. (c) Yes, a real one: on the live site, a student who had done work had a profile that ran off the side of a phone, and in the new view off a tablet too. No automatic check looked. By my reading of the page's code, the cure is not on main yet. Also, this check's own practice data went out of date without anyone noticing, because nothing ran it regularly; that has been mended.

**WORKFLOW-02.** (a) It plays the Gate Rider tool from start to finish, once by mouse and once by keyboard, with the tool switched on for the test only. (b) About 9 to 10 minutes (the step took 601 and 608 seconds on lanes' machines; not yet timed on GitHub), in a group of student checks that already takes 24 to 27 minutes there and may take 35. That could bring it to the limit or past it, so 02 should come only with 03 and 04. (c) Nothing that reached the site: the tool is not on main. In the lane, yes: after "Start over" was pressed by keyboard, the student lost their place on the page. An auditor found it by hand, and the lane was told to add it to this check.

**WORKFLOW-03.** (a) It runs nothing new. It divides that long group into two that run at the same time, with every check kept, and adds the new half to the list of checks that must pass. (b) No more checking time; one more machine, with its minute or so of setting up. With Gate Rider in, the undivided group took 39 to 44 minutes on lanes' machines; divided, the halves took about 19 and 17 and a half. (c) None known: it is for room, not for finding faults. In the GitHub runs I read, the group passed inside its limit.

**WORKFLOW-04.** (a) A small guard for 03: it fails if a check is dropped, is listed in both halves, or if the time limit is quietly raised. (b) Almost nothing, in the ordinary tests; nobody timed it by itself. (c) None known from real work. The lane tried each of those mistakes on purpose and the guard stopped every one. 03 and 04 go in together, because 03 alone turns an existing test red.

**WORKFLOW-06.** (a) It runs nothing new. It moves the longest check in another group of student checks, the one that looks at the question page, to a second machine at the same time, and adds it to the list of checks that must pass. (b) No more checking time; one more machine. The group takes 19 to 23 minutes on GitHub now. With four more checks that are on their way, the lane works out about 29 and a half of 35 at GitHub's slowest (an estimate); divided, about 16 and a half and 14 and a half (also estimates). On the lane's machine the halves took about 16 to 20 and 18 minutes. (c) None known: it is for room. While it was being timed, an existing check showed that the "MathMaster is closed" screen, switched off today, could come up to a minute late. The division did not cause that. The mend is ready and must go in before this or with it.

**WORKFLOW-07.** (a) It opens the teacher's phone pages (class page, files, assigning, attendance, setup and others) at phone size, 20 checks in four groups side by side, with the phone layout switched on for the test only. (b) About 26 machine minutes each time that part of the app changes (the lane's machine: 7.5, 4.7, 7.4 and 6.6), plus about a minute of setting up for each group; about 9 minutes of waiting, because they run together. GitHub's own machines have not been tried. (c) Nothing known to have reached the site, because these layouts are not on main. In a lane, yes: on a small phone, one equation of a system lost its right-hand side in the teacher's preview. The lane and its audit had both passed that piece; the fault was found only when a phone check with mathematics was written, and that check is one of these 20. To be fair: today's phone pages also have faults, such as the export bar hidden at the foot of Files, but these checks look at the new layout and would not report today's.

**WORKFLOW-08.** (a) It adds the Live room to those phone checks. (b) About a minute and a half (the lane measured 68 and 86 seconds), in one of 07's four groups, which then takes about 7.5 minutes of the 20 allowed. It needs 07 first and goes in together with the Live room's phone layout. (c) Nothing known to have reached the site from this layout, which is not on main. In the lane, yes: the first version had a "Home" button too small for a finger. An auditor found it by hand, and it is in this check now. Today's Live room is cut off at the right edge on a small phone; that is a real fault on the site, but it has its own separate cure (LC5), and this check looks at the new layout.

## What I would tell the owner in one line

Yes to all seven. 01, 02, 07 and 08 look for faults; 03, 04 and 06 only make room, and 02 should not go in without 03 and 04.

## Where the figures come from

The lanes lead's board as of 02:54 UTC on 2 January, the pages of the two phone lanes and the Gate Rider lane, and four runs read on GitHub (31 December to 2 January). Not checked by running anything: the lanes' own figures, and what each new check would do on GitHub's machines.
