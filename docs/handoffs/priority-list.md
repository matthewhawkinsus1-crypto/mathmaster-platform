# Priority list

Kept by the integrator lead. One list, in order. A lane's work must serve a line here; if it serves none, the lane says so to the lead before it spends a full run on it. Updated at each merge burst.

The owner's words that set the order: "We are focused on having ready what instructional coordinators and teachers from other districts will see and experience first." and "Early release then purge."

Last updated: 24 December 2026, 14:40 UTC. Main is 6bb850097.

## 1. The release, then the purge

| Step | State |
|---|---|
| Former-teacher fix (#988) | Merged |
| Faster student deletion (#990) | Merged |
| Late answers wait for the teacher, and Home says so (#991) | Merged |
| Two guard tests back (#992) | Merged |
| Guard test for a Test never given to a student (#993) | Open, tests only, checks running |
| Results page while a late answer waits (#994) | Open, audited, waits for the owner's yes |
| Release of the above | Not asked yet; two database indexes go first; the owner's terminal runs it |
| Fresh scratch copy | Prompt written; the owner's terminal runs it |
| Second practice purge on the scratch copy | After the release and the fresh copy |
| The real purge | After a clean practice purge, on the owner's yes |
| District separation: the last switches | After the purge, each on the owner's yes |

## 1b. Privacy and safety faults

These rank with line 1 and go in as each is audited.

| Work | State |
|---|---|
| A former teacher keeps access to some of a student's records: the parts still to build | Lane building |
| Administrator address (#974) and administrator files 2 and 3 | Join ready; lands after set A and #961 |
| The deletion leaves some Live Challenge and sync records behind | With its lane |

## 2. What a visiting teacher or coordinator sees first: the new teacher view and the new student view

| Work | State |
|---|---|
| New student view screens (#955, #960, #962) | Open, tested, land after #994 |
| Polish set A, then files 5 to 11 | Audited; A lands after the screens |
| Step box (#961) and its tests | Join ready, lands after set A |
| Teacher Home 1 to 8, My Math Path words, joining date | Audited, cut for after set A |
| Accessibility groups 2 and 3, class choice | Audited, cut for after set A |
| Demo school and the demo video | Made-up school only |
| Live Challenge: clocks, winners' names, one room count | Audited or in audit |

## 3. Marking that a demo would expose

Graders (new courses lane), small decimals in tools, empty answers, the server-marked audit.

## 4. Built, switched off, waiting

Held Quiz and Test results and the skill record; what counts as a harder question for Mastered; the Mastered word; lab records.

## 5. Longer work

Built-in AI patches, new courses, our own lessons, legal research, Texas adoption, public pages.

## Rules against wasted work

1. Polish goes to the new teacher view and the new student view. A fault that shows only on a screen the new views replace is written down and left, unless it is wrong marking, lost work or a privacy fault.
2. One owner per row. Before a lane builds, it checks the polish walk page and the open pull requests for the same fault, and names what it checked.
3. One lane builds the next base tree and states it; the others check that their cuts apply and do not rebuild it or rerun full suites for a base that differs only in tests.
4. A lane does not cut for a base the lead has not called firm.
5. No full run for work that is not on this list.
