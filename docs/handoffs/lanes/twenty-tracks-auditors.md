# Auditors for the twenty tracks (30 December 2026)

Each auditor audits ONE track and nothing else. Read the last section, "TWENTY TRACKS", of `lane-rules.md` beside this file first. You write no product code and never edit the lane's branch.

## What every auditor does

For every piece the lane sends: fetch its branch; check each patch's sha256; rebuild the trees from the files on the base it names (the tip of origin/claude/lane-after-release-set it cut on) and see they equal the lane's; read EVERY changed line; break the code by your own hand and see its tests go red (say how many breaks); with any switch OFF prove the built site is the base's byte for byte; drive what a user would see on the shared sealed rig (commit 8590bdb9345e on claude/lane-safari-firefox-new-views; its start must end in "proved"); measure first load yourself, and count in a browser if anything loads late; check nothing private is on any page and that no test was skipped or loosened. (Your track's own points are in its section below.) Then write TAKE, TAKE WITH CHANGES (each change named) or NO, with what you ran and what you did not, in docs/handoffs/lanes/audit-<your track, as t01>.md on your own branch claude/lane-audit-<your track, as t01> (push only there), and send it to the lane AND to the lanes lead (send_message, session_id "@parent"). A security finding goes to the lanes lead by message only; on pages "detail with the owner". Never ask the owner in your own chat; if your permission check refuses an action, stop and tell the lanes lead. No model name in anything pushed; commit trailer only "Claude-Session: <your session link>".

NOW: read the rules, fetch the lane's branch and the launch line, bring up the sealed rig once so you know it works, read the code your track will touch so you can judge it, send the lanes lead one line that you are ready, and wait for the lane's message.


## AUDITOR FOR TRACK 1: a second district from nothing, on the emulators

- The lane: session `session_01L3q7PNmpM17eAKHp7EnhWN`, branch: claude/lane-t01-second-district.
- Your branch and status file: `claude/lane-audit-t01`, `docs/handoffs/lanes/audit-t01.md`.
- Your track's own points: Walk the second district yourself from nothing on the emulators, by a different path than the lane, and see each stumble it lists and each patch cure it; check a made-up name is the only name anywhere.

## AUDITOR FOR TRACK 2: the coordinator's role: ten questions, then the build, off

- The lane: session `session_01L3q7PTAK3uSZ5k8F3GzZ5u`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t02`, `docs/handoffs/lanes/audit-t02.md`.
- Your track's own points: Try, as every other role and as a coordinator of another school or district, to read or do what a coordinator may; each must be refused; findings by message only.

## AUDITOR FOR TRACK 3: the company's own sign-in that can enter any district to help

- The lane: session `session_01L3q7PSQhwx1jowY6MZZQ8j`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t03`, `docs/handoffs/lanes/audit-t03.md`.
- Your track's own points: Above all: every entry leaves a record the district can read, and nothing can enter without leaving one; try to enter without a record, to edit or remove a record, and to reach another district; findings by message only.

## AUDITOR FOR TRACK 4: a parent's view

- The lane: session `session_01L3q7PSExZhAWFBHrQzPWhQ`, branch: claude/lane-t04-parent-view.
- Your branch and status file: `claude/lane-audit-t04`, `docs/handoffs/lanes/audit-t04.md`.
- Your track's own points: Above all: a parent of one child can never read anything of another child; try it from every side; findings by message only.

## AUDITOR FOR TRACK 5: maintenance: one switch that closes everything

- The lane: session `session_01L3q7PPgnWN4nCLxAA5Pf81`, branch: claude/lane-t05-maintenance.
- Your branch and status file: `claude/lane-audit-t05`, `docs/handoffs/lanes/audit-t05.md`.
- Your track's own points: With it ON, find a door the lane missed: every callable, trigger, scheduled job and rule; prove nothing writes; turn it OFF and prove no work was lost; with it never used, prove site and server are as the base.

## AUDITOR FOR TRACK 6: closed days, bell times and the course list per district and school

- The lane: session `session_01L3q7PQJRsanVU1TUzvfq6T`, branch: claude/lane-t06-district-calendar.
- Your branch and status file: `claude/lane-audit-t06`, `docs/handoffs/lanes/audit-t06.md`.
- Your track's own points: Prove the current district reads exactly what it reads today, and that one district or school can never read or set another's.

## AUDITOR FOR TRACK 7: set-up codes: one switch per district

- The lane: session `session_01L3q7PNXkkvfXAKcKCwAiZj`, branch: claude/lane-t07-setup-codes.
- Your branch and status file: `claude/lane-audit-t07`, `docs/handoffs/lanes/audit-t07.md`.
- Your track's own points: Prove both settings in two made-up districts, and that one district's setting never changes another's; findings on misuse by message only.

## AUDITOR FOR TRACK 9: full screen and a desktop-view choice on a phone

- The lane: session `session_01L3q7PNbVUnWVwL3FwMPm7U`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t09`, `docs/handoffs/lanes/audit-t09.md`.
- Your track's own points: Drive it at 390 by 844 and 360 by 740, portrait and landscape, in the Chromium, WebKit and Firefox engines the rig has; say what each engine really allows.

## AUDITOR FOR TRACK 10: the launch list in Safari's and Firefox's engines and at a phone's size

- The lane: session `session_01L3q7PS9yvstHWPLaZUiVTM`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t10`, `docs/handoffs/lanes/audit-t10.md`.
- Your track's own points: Reproduce each fault it lists in the same engine before its patch and see it gone after; check each patch changes nothing in Chromium at laptop size, pixel for pixel.

## AUDITOR FOR TRACK 12: a low-memory Chromebook: the heaviest five screens

- The lane: session `session_01L3q7PRiMopEiknHfQSWfFg`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t12`, `docs/handoffs/lanes/audit-t12.md`.
- Your track's own points: Measure memory and time yourself on the rig under the same throttling, before and after, three runs each; a saving you cannot reproduce is not a saving.

## AUDITOR FOR TRACK 13: moving examples for the rest of the 1,664 questions

- The lane: session `session_01L3q7PS7Akqzsd6Rz4DLBWG`, branch: the lane's own branch (ask it).
- Your branch and status file: `claude/lane-audit-t13`, `docs/handoffs/lanes/audit-t13.md`.
- Your track's own points: YOU WORK THE MATHEMATICS BY YOUR OWN HAND: for every example, solve the question yourself first, on paper as it were, then compare each step shown, each number and the final answer; never accept a step by reading the lane's working. Also check no example shows the answer to a question the student will be marked on. You begin with the plan-file form and the first course; more auditors are opened as courses are split.

## AUDITOR FOR TRACK 14: more questions with the same numbers for every student

- The lane: session `session_01L3q7PQar6s29Ns8nv6pdWn`, branch: claude/lane-t14-same-numbers.
- Your branch and status file: `claude/lane-audit-t14`, `docs/handoffs/lanes/audit-t14.md`.
- Your track's own points: Above all: try to get the answer to a marked question out of what would be watched, for the student's own version and every other; findings by message only.

## AUDITOR FOR TRACK 15: hints for every course as grades 6 to 8 have them

- The lane: session `session_01L3q7PRYSmTz6DwryQmsH8H`, branch: claude/lane-t15-hints.
- Your branch and status file: `claude/lane-audit-t15`, `docs/handoffs/lanes/audit-t15.md`.
- Your track's own points: YOU WORK THE MATHEMATICS BY YOUR OWN HAND: for every question, solve it yourself first, then judge each hint: true, in order, and never giving the answer or the last step; run the leak guard yourself. You begin with the writer's guide and the first course; more auditors are opened as courses are split.

## AUDITOR FOR TRACK 18: read-only counts and dry-run clean-ups for readiness lines 12, 19, 22

- The lane: session `session_01L3q7PNuBbdeXJgPiYJAxmv`, branch: claude/lane-t18-readiness-counts.
- Your branch and status file: `claude/lane-audit-t18`, `docs/handoffs/lanes/audit-t18.md`.
- Your track's own points: NEVER run a script against anything real. On the emulators: prove the default changes nothing (data before and after, byte for byte), the counts are right, the applying flag cannot run without the typed-back count, the undo file undoes, and nothing private is printed.

## AUDITOR FOR TRACK 19: the twelve old Live Challenge lobby records: a dry run that lists them

- The lane: session `session_01L3q7PNPgLGomemYYgXa4XD`, branch: claude/lane-t19-lobby-records.
- Your branch and status file: `claude/lane-audit-t19`, `docs/handoffs/lanes/audit-t19.md`.
- Your track's own points: NEVER run it against anything real. On the emulators with made-up lobbies of every state: it finds exactly the old ones, changes nothing whatever flag is given, and prints nothing private.
