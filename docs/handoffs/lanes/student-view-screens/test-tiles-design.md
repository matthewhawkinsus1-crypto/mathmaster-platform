# Home while a class sits a Test: design, not built

24 December 2026. Waits for the owner. Nothing here is in any patch.

## What is wrong, on main today

A student in a Test sends Home no live record. So while a class sits a Test, Home shows every student who is testing in red: "Not started", counted under "need a look" ("need you" in the new view). The usual view also says "No assignment open" and "Check the device and the sign-in". Seen in the browser, in both views.

## What a teacher would see

- **Each tile:** "Not in a lesson". Plain, no red, no advice, not counted.
- **Once, above the tiles:** "Unit 3 Test is open. Home cannot see who is testing. Open the Test to see each student." The Test's own page already shows "Testing now" for each student.
- A raised hand still counts, and a student in a lesson still shows their lesson.

## When

Only during the Test's own class time: the period of the day the teacher set (with any extra time they gave the class), or the times they typed. It makes no difference if a lesson is open too. On Review, Corrections and Retest days, Home is as it is today.

## How

Home already has the class, the bell schedule and the Test's day. One small function answers "is this the Test's class time?" from those. It needs no new read, no server change and no other file.

It says again, in short, what the server's `testCycleAvailability.mjs` decides, because bringing that file in costs over 1 KB on both Homes. A test would hold the two equal, as the Question bench's rule is held.

## Cost, from a throwaway build on top of row 459

| | Downloaded |
| --- | --- |
| Teacher Home | +242 bytes |
| Student Home | none (-1) |
| Sign-in | none |

The short function gave the same answer as the server's in 60,000 made-up cases (5,825 of them open).

## What it does not do

- **A Test with no class time set, or set to "always open":** Home cannot tell when the class is sitting it, so the tiles stay as they are today.
- It cannot tell a student who is testing from one who has not started the Test. Home would have to ask the server for that, each time.
- One student's own make-up time is private to the server, so Home does not know of it.

## Not checked yet

The tiles in the browser; a class day the teacher counted afterwards; a device set to another time zone. It uses row 459's code, so it would land after it.
