# First sign-in day: the projected screen (design, decision 73)

**Status:** design only, for the lead, then the owner. Nothing is built until the owner has approved the wording in section 4.

**The decision (73):** "First sign-in day: nothing on paper; a screen the teacher projects to the board. It shows which students have created a PIN and signed in, so students can see it and the teacher can spot who is having trouble creating a PIN. Its instructions tell teachers and students that easy PINs like 1234 or 0000 are not allowed and will be rejected."

## What is true today (checked in the code)

- **Easy PINs are already refused**, at the moment a PIN is chosen (`functions/lib/auth.js`).
  - A PIN must be 4 to 8 digits.
  - Refused: 27 listed PINs (0000 to 9999 repeated, 1234, 4321, 1212, 2468, 6969 and others) and any single repeated digit. The message is "That PIN is too easy to guess. Pick a different one."
- **A first PIN** is set through `studentSignIn` with three things: the student ID, the class code and a new PIN (`functions/accountsFunctions.js`, around line 448).
  - The class code must be the one for the class the roster puts that ID in.
  - Only a salted hash is stored, in `studentCredentials/{ID}`, which no browser can read (`firestore.rules`).
  - A teacher's reset sets `resetRequired`. The student then goes through the same three steps again.
- **Student IDs:** the roster's district student ID ("Ask your teacher to add your district student ID"). It is 2 to 64 letters, digits, dots, dashes or underscores, and in practice the number students already use at school.
- **Teachers can already see PIN status:**
  - **Partly wrong in the brief:** `pinSet` is not the only place. `listSignInAccess` (the Sign-in Access screen) already gives a teacher `hasPasscode` and `resetRequired` for each of their students.
  - It shows them next to the IDs, with a one-tap "Reset PIN" (`resetStudentPasscode`, the student's own teacher only).
  - It is filtered to the caller's roster rows, by `assignedTeacherEmail`.
- **What does not exist:**
  - **No record of a student signing in.** `studentSignIn` writes no time on any student record; only teachers get `lastSignInAt`. So "signed in today" cannot be shown from anything stored.
  - **No way to close a class code.** Issuing a new code deactivates the class's old ones (`issueClassJoinCode`), but nothing ends a code without issuing another.
- **`listClassJoinCodes`** gives the teacher's active codes, filtered to their classes.

## 1. What the projected screen shows

- **Top, large:** the class code (six letters and digits, from an alphabet without look-alikes), the class name and period.
- **Below:** the instructions (section 4).
- **A grid of students by name only.** First name and last initial, or the full name if the teacher chooses. Each name has one of three states, in words and colour:
  - **Not started** (grey);
  - **PIN created** (amber): a PIN exists, but no sign-in today has followed;
  - **Signed in** (green): signed in today.
- **Never on the projected screen:** a student ID, anywhere. The ID plus the class code is what sets a first PIN, so the two together on a board would let a classmate set someone else's PIN.
- **How a student learns their ID:** the ID is the district student ID they already use at school, so most know it.
  - For the rest, the teacher reads it to that student quietly from **their own laptop or phone**, on the existing Sign-in Access screen, which already lists names, IDs and PIN state.
  - The projected screen offers no way to reveal IDs.
- **Live:** it refreshes every 10 seconds while it is open, and stops when it is closed or hidden. Names turn green during the period without the teacher touching anything.

## 2. The data it needs, and from where

- **No existing callable is enough.** `listSignInAccess` has the PIN state, but:
  - it has no sign-in time (none is stored);
  - it returns IDs, which the projector must never be sent;
  - it reads whole collections (every roster row, credential, alias and directory entry) and is too heavy to call every 10 seconds.
- **Two small changes, both for the owner to name and approve:**
  1. **`studentSignIn` records the time of each student sign-in:** `lastSignInAt` on the student's own `studentCredentials` document, which no browser can read.
     - It is written whether or not the screen is on, because it is the only way "signed in today" can be known.
     - It is invisible to students and teachers until the screen reads it.
     - Box (c) in the ledger: no behaviour change for today's district.
  2. **A new callable, proposed name `listFirstSignInStatus({ classId })`**, which returns, for one class:
     - the class's code;
     - for each student, a name and one of the three states.
     - **No IDs.** Each row carries an opaque row number, used only for the teacher's own reset on their own screen.
     - **Who can call it:** the class's teacher of record, or the root administrator, as `requireStudentsTeacherForAccount` already decides for resets. A student cannot: it starts with `requireTeacher` (a teacher claim), and a student's token carries `role: "student"`.
     - **Cost:** it reads that class's roster rows and their credential documents by key (`getAll`), not whole collections, so polling a class of 35 is about 70 reads every 10 seconds.
     - **Off switch:** it answers "not available" while the district's switch (section 5) is off.

## 3. The first-PIN takeover risk on sign-in day (A1)

**The risk.** Anyone with the class code and a classmate's ID can set that classmate's first PIN before they do. The class code is on the board for the period. IDs are often known to classmates (lunch lines, printed schedules).

**What the screen does about it:**
- **The screen itself shows it.** A student who sees their name turn amber or green before they have typed anything says so, and the teacher can see an absent student's name change.
- **Recommended: a short window for first PINs, opened by the teacher.** On the projected screen, "Start sign-in" issues a fresh class code (the old one stops working: today's `issueClassJoinCode`). "End sign-in" closes it, and needs a new small callable to deactivate a code without issuing another; proposed name `closeClassJoinCode`.
  - The code then exists only for that period, in that room.
  - A code that leaked earlier is dead.
  - Absent students set their PIN on another day, with a new window.
- **One-tap reset on the teacher's own screen** (not the projector), for a student who says "that wasn't me". The student's name goes back to "Not started" and they choose again inside the window.
- **Not recommended:** hiding the names (the point is that students see them), or requiring a teacher approval per PIN (too slow for 30 students).

**Recommendation:** the window ("Start sign-in" / "End sign-in"), plus watching for amber or green on names that should not have it, plus the existing reset. Together they shrink A1 from "any time anyone has the code" to "this period, in this room, while the class is watching the names".

## 4. The instructions, for the owner's approval

Shown under the class code, large enough to read from the back of the room:

> **Sign in to MathMaster**
> 1. Go to **app.mathmasterlearning.org** and choose **Student ID**.
> 2. Type your **student ID** and the **class code** above.
> 3. Make a **PIN** of 4 to 8 numbers. Easy PINs like **1234** or **0000** are not allowed and will be rejected.
> 4. Your name turns **green** when you are in.
>
> Don't know your student ID? Raise your hand. Is your name green, but you haven't signed in? Tell your teacher now.

A line on the teacher's own screen only, not projected:

> **Starting sign-in issues a new class code; the old one stops working. End sign-in when everyone is green or the period ends. Reset a PIN from Sign-in Access if a student says it wasn't them.**

## 5. Where it lives

- **Laptop:** a "Project sign-in" button on the existing Sign-in Access screen, beside each class. It opens the projected view full-screen, with no sidebar and no IDs.
- **Phone:** the same button opens the same view. A phone is rarely projected, but a teacher can keep the screen open on it to watch the names turn green and use the reset.
- **Lazy:** the projected view is a screen of its own, fetched only when opened, so it adds nothing to the first load. Its switch, `firstSignInDay`, is listed in `src/platform/district/districtLaterScreens.js`, which is itself kept out of the first load.
- **Off for the current district.** Turning it on is the owner's decision, as for the pilot report.

## 6. After day one

- **The same screen, without the window,** shows who still has no PIN ("Not started") and who has a PIN but has not signed in today.
- **The teacher's own view** can also sort by state, to catch up the students who were absent.
- **What it never becomes:** a record of attendance. It shows sign-in today only, and only to the class's teacher.

## Asks of the owner

1. Approve or change the wording in section 4.
2. Allow `studentSignIn` to store each student's last sign-in time. It is required for "signed in today".
3. Choose whether first PINs need the window (recommended) or the screen alone.
4. Approve the names `listFirstSignInStatus`, `closeClassJoinCode` and `firstSignInDay`.
