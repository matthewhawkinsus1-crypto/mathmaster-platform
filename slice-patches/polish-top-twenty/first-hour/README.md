# The coordinator's first hour: rows 10, 13 and 6

## Take these: the contact stack on main `bbd2fce5a9fd` (25 December)

**ONE SET: `on-main/ALL-contacts-and-follow-ups.patch`,** sha256 `d0a27522bdd854f14cb121d484615e593f8320abdd92202e50a3cf4e3f2f95e4`, on main `ec2d0ec5700a` alone, tree `24bcb9e654260209ca5d5c510057bfb04e98fd84`; ledger exit 0 from main in one step. It replaces `c3a7d2238201`, which audit two took: one line more, that audit's own. It is patches 1 to 5 below and row 10 (O62), line for line outside the ledger's records and one sentence in five notes. **The owner's yes to build: 25 December, 16:00 UTC, group 3 (O62, O63, O65, O76, O82),** in the lanes lead's chat. The yes to merge is asked by number.

**New in the set, for the audit:** patch 4. With O65 and O82 together, a contact refused after the teacher had left, put back and saved again, forgot the follow-up it answered, which then stayed owed. It is remembered now (`press.putBack`), for that student and one save only. And in `TeacherWorkspace.jsx`: a follow-up opened while an earlier contact is still being saved is no longer forgotten when that answer comes; it stayed owed after its contact was saved (audit two).

**What the owner's page did not say, and a teacher would see:** O76, with no connection the form is empty though nothing has reached the server, and a line with "Put it back in the form" when the form has gone on. O65, a teacher who leaves the screen without saving finds the form empty on return. O63, if the device goes offline before the list has come: "This device is offline. The list shows when it is back online."

The same, patch by patch, for reading. Folder `on-main/`, tree of the base `6af0a9685736`. **They replace every earlier cut of these patches below,** those in `firm-base/` too. The added and removed code lines are those the audits read; only the switch ledger's records are new, written for each set in one step.

| Order | Patch | sha256 | Tree | Owner |
| --- | --- | --- | --- | --- |
| 1 | `1-contact-stack.patch`: `mark-contacted-once`, `support-cards-one-press`, `save-contact-once`, `contact-form-keeps-the-next-words` in one | `1ba65e9eb8b92d9eff3c8b30fc491a828f48bc48d84330881157c2006aba46e5` | `5b991fc741a9bde8f2de9e81e28579c64d585fd4` | nothing of the owner's: no word changes |
| 2 | `2-O76-contact-form-empties-at-the-press.patch`, on 1 | `2e9b7ce17b69f0add6bed0127d1f90ce95107b081032e8a7108c62d5aee98482` | `f470f1b38980c786b275ac72bce6aeab5a4ff85b` | yes to build, O76 |
| 3 | `3-O82-contact-refused-elsewhere.patch`, on 2 | `7b15ef197e51c83202c2b106d817d173e03afa1746685133be9599b5868d775f` | `77eca6dc3591f12a45d8a29a74c73891be344436` | yes to build, O82 |

| 4 | `4-O65-contact-closes-its-follow-up.patch`, on 3 | `c81b1697cf136085ced1f01867b8beb5d01ad7cde1fa783a7e5a6785905dfafe` | `e0ea74a377a391b994824fed28cfec755813b0eb` | yes to build, O65 |
| 5 | `5-O63-take-off-the-follow-up-list.patch`, on 4 | `86d77bdbf96fb41fa2b43e5ddc7c1be134b54f53e3f21e3051c66b9b843d310f` | `87e439855c3386999c104aefc6b0f5398cd69310` | yes to build, O63 |

Each: ledger exit 0 from the one it stands on, `switchLedger.test.mjs` 14 of 14. **Each is a pull request of its own, the next after the one before is on main:** two in one turn the ledger red, and then a joined record must be cut. On 3, the 699 platform tests that read these files pass. Browser and bytes: see the status page.


Base: main `96734c77e0d3` (tree `445bad634391`, its own CI green). **All apply unchanged on main `45f9341d7e24`** (#954, its own CI green); trees there are in "On main `45f9341d7e24`". Rows are those of `docs/handoffs/lanes/coordinator-first-hour-walk/WALK.md`. Made-up people only. Browser results: rig `ea9fbd901`, proved sealed at each start, CI's fonts.

| Order | Patch | sha256 | Tree, alone on main | Waits for |
| --- | --- | --- | --- | --- |
| 1 | `mark-contacted-once.patch`, a fault on main | `3ca14b47114b42ec4c3ef4b4b85f926f5cf010a2d4dc2ae09ea2c77ed8d1e64a` | `213fff3239b338048afeb8382d7c76b25914a000` | nothing of the owner's |
| 2 | `take-off-the-follow-up-list.patch`, row 6, **on top of 1** | `fb8a449a61f5390d621fc7ea9b89cf56c07ea3f763ec98bc0f020e8381312605` | on 1: `de51f15f4d940d238def781858a6940f503b8e0a` | the owner's yes |
| 3 | `gradebook-keeps-its-lesson.patch`, row 10 | `26b0d27b17d47c66b26a3c71bf9330acd6468850f58acda539755b0f3388db53` | `8322d5dc890bfb302b88cc4c5dbbbb6f732f1b85` | the owner's yes |
| 4 | `contact-closes-its-follow-up.patch` | `d0a0b423989b312d3a0eda914bdf72918c53d4bf8fa3c4ee34a28f02c25d0c18` | `dfb3d9f78b33b98d29099ee1d947c8806311faeb` | the owner's yes |
| | all four, in this order | | `4101b591505e55bd836c7c0ac1e6fe892fad531a` | |
| | **Faults on main, no word changed:** | | | |
| 1a | `support-cards-one-press.patch`, **on top of 1** | `f280d896f38185b9cd26dbc2bd39b7a3d13daf79c395f7d2752d4922bce3cad9` | on 1: `2c4e72a989a23640148a92c120be74bfd8798ae9` | nothing of the owner's |
| 1b | `save-contact-once.patch` | `e0ddd0c62c34f58f935eb2b82d3374864cd3f426dc05b20eb42731f8af330a24` | `cfe4e892f3ca1a96760db206608eef2fbc794158` | nothing of the owner's |
| 1c | `contact-form-keeps-the-next-words.patch`, **on top of 1b** | `46450bfe11c04bb237daaa42d39f5ca17ead74197bc798737f39fb4b45cb2669` | on 1b, on `45f9341d7e24`: `ad5f0b3ba27c78294e08d575e13d07329482dcf0` | nothing of the owner's |
| | row 13 | | | **none needed: #928 mended it, and it is on main** |

Patches 3 and 4 were cut again for this main. Row 10: its ledger record only, the code line for line the same (it was `e97be90828d1`). The contact patch: also a change audit three asked for (it was `f7fbff3d1e21`: do not take it).

Server functions touched: none. New reads: none. Row 6 saves one more record when its button is pressed.

## Row 10: the Gradebook keeps the lesson a teacher chose

**Question for the owner:** *A teacher chooses a lesson in the Gradebook, looks at another screen and comes back. Today the Gradebook is on a different lesson and does not say so. May it stay on the lesson they were on? It also stays on a lesson the Gradebook picked itself or a link opened, so a lesson that opens later that day shows only when the teacher picks it or loads the page again. Yes or no.*

**Audits two and three, 24 December: TAKE once the owner says yes;** this cut CONFIRMED by audit three. The question's third sentence is theirs.

- Both views. No word, button or grade changes.
- Each class keeps its own lesson until the page is loaded again. The first time a class is opened, the Gradebook picks the lesson as today. A student who was open is closed, as today.
- Two things follow: pressing Grades while already on it, and choosing "Choose an assignment…", leave the lesson as it is. Today both go to the lesson the Gradebook picks.
- A page left open overnight still shows yesterday's lesson.
- Not covered: opening a student's Gradebook from their own page closes the lesson, as today; "Back to class list" then opens the lesson last shown.

## Row 6: a parent follow-up pressed by mistake can be taken back

**Question for the owner:** *One press on a student's tile puts them on the Parent Follow-Up list, with no question and no way back. May the list have a button, "Take off this list", for a student who is there only because of that press? And, if the device goes offline before the list has come: "This device is offline. The list shows when it is back online." If the student was pressed twice in the last two weeks, once on purpose, the button takes both off. Yes or no.*

**Every new word:** "Take off this list" (the button); "Teacher took the student off the Parent Follow-Up list." (the student's history); "This device is offline. The list shows when it is back online." (in place of the students, only if the device goes offline before the list's code has come).

| Today, beside the student | Proposed |
| --- | --- |
| Mark contacted | Mark contacted, Take off this list |

- Both views: classic Home under Live Class; in the new view, Grading, To review, "Productivity review and notes". It is the one shared card. No file of the new view is changed.
- Not offered for a day the teacher confirmed, a note, or an integrity incident. It answers that student's presses of the last 14 days, which is what the list counts, and nothing else.
- **How it sits on `mark-contacted-once`:** that patch comes first and can land alone. This one moves the card's rows, the guard with them, to a file of their own, and gives its new button the same guard. Its ledger was run against that patch, exit 0. **So they are two pull requests, the second after the first has merged.** Both at once turn the ledger red: record `d0361e322f4e421a` is gone and hunk `a67065f43a50cd5a` has no box (audit two). If the integrator wants them in one, a joining record must be cut and audited.
- The history keeps the press and adds "Teacher took the student off the Parent Follow-Up list." The notice after it is today's "Student support note recorded". The Action Center then counts the follow-up as completed.
- **What it saves:** one new document in `studentSupportEvents`, by the function that saves every support event today: `kind` `resolved`, `stage` `actionTaken`, `summary` as above, `evidence.resolvesEventId` (the follow-up it answers), `source` `supportDashboard`, the student and the class; the rest is what that function writes for every event. The patch's own note has the table. **No rule, index or server function changes.**
- **Fourth cut: take no other.** The second (`a313aa46e030`) could also close an older follow-up, still owed and not on the list (audits two and three), and a double click took the next student off too (audit three). The third (`cfeab1826ad4`) mended the first of these only. The first (`00dd47f07df9`) saved a kind the new view does not ask the server for. It looked right on the day, because the newest 750 events are read as well. About a week later the follow-up would have come back as owed in Families and on Home. A platform test now holds the kind; the browser check cannot see this fault.
- No dialog. The press itself and its notice are unchanged.
- **Why not an undo on the tile itself:** built and measured first; it adds 278 compressed bytes to teacher Home. This form adds none, and still works after the page is loaded again.
- The card's own sentence, "Requires repeated teacher-confirmed productivity concerns", is still untrue of a student added by one press. Its words are not changed here.

## A double click on "Mark contacted": a fault on main, mended

**Audit two, 24 December: TAKE,** once the platform suite and CI's browser jobs are in. Of row 6's fourth cut: CONFIRMED, on the owner's yes and the same runs.

Found by audit three; `mark-contacted-once.patch`, by the lead's order. The student's row goes as the button is pressed, and the next moves up under the pointer. The second press of a double click marked that family contacted too, and kept the student off the list for a week. Nothing said so. Now the second press does nothing; a single press and the keyboard are as before. No new word. One file, `StudentSupportDashboard.jsx`.

**The other buttons there, and "Save contact":** next section.

## The other double clicks: two faults on main, mended

`doubleClickOthers.mjs`, main `96734c77e0d3`: classic Home, and with `VIEW=new` the same cards on To review. Two presses a fifth of a second apart; the stand-in database answers after half a second, as a server does.

| Card | Button | A double click on main |
| --- | --- | --- |
| Integrity Review | **Close review** | **closes the next student's review too.** The card says that while a review is open, TEAMS Sync does not raise a lower grade typed into TEAMS |
| Integrity Review | **Dismiss** | dismisses the next student's pattern too |
| Productivity Review | **Dismiss / legitimate** | dismisses the next student's session too |
| Integrity Review | Log for review | the same review logged twice |
| Watch Practice | Check-in done; Observed, okay | the same record twice (classic; not tried in the new view, where the list was empty) |
| Productivity Review | Observed off-task | twice in the new view; once in classic, only because the page moved from under the pointer |
| Parent Contacts | **Save contact** | two contacts in the family's history |

Nothing on the page says so.

- **`support-cards-one-press.patch`:** one guard on the section that holds the cards takes the first of a run of quick clicks. One file, `StudentSupportDashboard.jsx`. So that the first load does not grow, the note form and "Save group" below say the same things shorter; tests hold what each saves, the same on main and here.
- **`save-contact-once.patch`, second cut:** while a contact is being saved, pressing Save for the same one does nothing; another contact is saved as on main; a failed save can be pressed again. Take not the first cut, `76b731996c83`: with no connection it threw another contact away without a word (audit two). One file, `ParentContactCenter.jsx`.
- **With both:** all eight buttons act once, both views; 0 wrong. Before: 7 wrong in classic, 5 of 5 tried in the new view.
- **Audit two, 24 December: `support-cards-one-press` TAKE.** `save-contact-once`: its changes are in, and this cut is CONFIRMED.
- Own tests: 5 and 4; on main 2 and 2 red; each break red. Ledger exit 0. First load 0, 0, 0 for each.
- **What it costs a teacher:** two quick single presses in one place, one for each of two students, count as one double click, so the second is not taken. They press again.
- **Landing order:** see the next section.

## Words for the next family, wiped by an earlier answer: a fault on main, mended

`slowContact.mjs`, main `45f9341d7e24`, both views, a server that answers after four seconds. A teacher saves one family's contact and begins the next. When the first is answered, the form empties itself, whatever it holds by then: the new words are gone, and nothing says so.

- **`contact-form-keeps-the-next-words.patch`:** each box (notes, outcome, follow-up date) empties only if it still holds what was saved. One file, `ParentContactCenter.jsx`. No new word.
- Main: 2 wrong, one in each view. The patch, and the four faults on main together: 0. In the same run a second family's contact, saved before the first was answered, is kept, and a normal save still empties the form.
- **Second cut.** The first, `cfaaa97a9e39`, kept all three boxes if any one had changed, so the first family's notes could go into the second family's record (audit two). Do not take it.
- Own tests 5 of 5; without the change 3 red; with the first cut's rule 3 red; each box never emptied, 3 red.  Ledger exit 0 against `save-contact-once`. First load 0, 0, 0.

**Still so on main and with this patch:** the next section.

## One family's notes in the next family's record: a wrong record on main. Held draft

`nextFamilysRecord.mjs`, main `8397800f19fe`, both views, a server that answers after four seconds. A teacher saves one family, chooses the next, writes only the outcome, and presses Save before the first answer. **What is stored for the second family:**

| Field | Written for the second family | Stored on main, both views |
| --- | --- | --- |
| Student | Greer Ashdown | Greer Ashdown |
| Outcome | Second family. | Second family. |
| Notes | nothing | **"First notes: a private matter."**, the first family's |
| Follow-up date | nothing | **2026-12-22**, the first family's |

The history shows both under the second student, and nothing says so. `contact-form-keeps-the-next-words` does not mend it: 4 wrong there, as on main. How often it has happened is not known; nothing from production was read.

**`contact-form-empties-at-the-press.patch`, second cut, HELD. Audit two, 24 December: CONFIRMED,** once the owner says yes and the platform suite and CI's browser jobs are in. sha256 `cbd7033ae5603ec012919f2c3f880738fc2fdecfb6b177a6af8c574e024f9d13`; on top of `contact-form-keeps-the-next-words`; tree on `8397800f19fe`: `ad8a8cf6c788d83eb18bb8e4a35de9f4887eb0c7`. One file, `ParentContactCenter.jsx`. No server function, rule or index. **Nothing stored is repaired.**

**Do not take the first cut, `f76277a103dc`.** While the question "Does this contact complete the follow-up?" stood open the form could be changed, and a failed save could still put one family's words in another's form (audit two). Both its changes are in.

**Question for the owner (O76):** *On a slow connection, one family's private notes can be saved in the next family's record. May the contact form empty as soon as Save is pressed, not when the server answers? The contact shows in the history at once, even with no connection, as it does today. If the save fails, the words come back; if the teacher has gone on to something else by then, a line says which contact was not saved, with a button to put it back. Yes or no.*

| Today | Proposed |
| --- | --- |
| The form empties when the server answers | It empties at the press |
| A failed save: the reason, the words still in the form | The same, if nothing in the form was changed |
| (nothing) | If the form has gone on: "The contact for (name) was not saved. (reason)" and the button "Put it back in the form", which can be pressed once the form is empty |

- Browser, rig `ea9fbd901`, both views: `nextFamilysRecord.mjs` main 4 wrong, `contact-form-keeps-the-next-words` 4 wrong, this 0. `slowContact.mjs`: main 2 wrong, this 0. `contactPictures.mjs`, 1366 and 390: main 2 wrong, this 0.
- Own tests 9 of 9. With the first cut's code three red, one for each fault audit two found; each of its changes taken out alone turns its own test red. Ledger exit 0. First load 0, 0, 0; budget exit 0.
- **With no connection at all** (`really-offline/check.mjs`: the app's form, save and live list on the real Firebase library with its local copy, a made-up project, a sealed network): the contact is in "History by student" within 300 ms, on main and with the patch, and still there after the page is loaded again. So no "Saving..." line is proposed. The form was on a page of its own, not in the signed-in app, and there was no connection from the start; one lost midway was not tried.
- **A connection that comes back** (`really-offline/returns.mjs`: the Firestore emulator with the repository's own rules behind a door the check shuts and opens; main `0949942742b6` and this patch): the contact is stored **once**, within about three seconds, whether the connection was lost while the page was open or missing from the start, and whether the page was left open or loaded again. **If the page was closed, nothing is sent until MathMaster is opened again in that browser;** then it is stored once.
- **Not mended, the same on main:** next section.
- Pictures: `pictures/contact-form-*`; `main` or `empties` at the end of the name says which. Taken on main `8397800f19fe`, before polish set A gave the form its new look.

## A contact the server refuses after the teacher has left the screen: lost without a word, on main

`failureElsewhere.mjs`, main `0949942742b6`, both views: a contact is saved, the teacher goes to Home, and the server refuses it. It was in the history at the press; after the refusal it is gone from the history, Home says nothing, and back in Parent Contacts the form is empty and nothing is said. 4 checks, 4 wrong; the same with `contact-form-empties-at-the-press`. **The contact is lost.**

A refusal is not a missing connection: that contact waits and is sent. One way it happens, seen on the emulator with the repository's own rules: the student moves to another teacher while the contact waits. 

**`firm-base/contact-refused-elsewhere.patch`, second cut, HELD. Audit two, 24 December: TAKE once the owner says yes,** and the platform suite and CI's browser jobs are in. sha256 `1a525ef7476e58c8da0d6fa8deb8b358c268506991cd35bb5815887a4eeac229`; on the firm base `0ebb70319175`, on top of `firm-base/contact-form-empties-at-the-press`; tree `c34c77d5966af9393c0c62b1a5028eb9b935765e`. `ParentContactCenter.jsx` and a new `src/platform/teacher/unsavedContacts.js`. No server function, rule or index; nothing new is stored.

**Do not take the first cut, `16b72069b880`.** It said "this page cannot save it", which is not so when a student moves between two classes of the same teacher, and it was silent when "Message a family" stood open over the form (both audit two). Its notice named the student, and a teacher's screen may be on the board (the lanes lead).

**Question for the owner (O82):**

*If the server refuses a parent contact after the teacher has gone to another screen, the contact is lost and nobody is told.*
*May a notice say so where the teacher is, naming no student, and may the contact form keep what they wrote until the page is closed?*
*Beside the form are the name and the reason; if the contact can be saved after all, a button puts it back.*
*Recommended: yes. Yes or no.*

| Where | Today | Proposed, word for word |
| --- | --- | --- |
| A notice, ten seconds, when the form is out of sight: any other teacher screen, or "Message a family" or "Failure notices" open over the form | Nothing | "A parent contact was not saved." and "What you wrote is beside the contact form until this page is closed or loaded again." |
| In the form, above Save; the server refused | Nothing; the words are gone | "The contact for (name) was not saved: the student may have moved to another class or teacher.", what was written, and "Remove this message" |
| The same place, when the live list has the student in another class of this teacher (seconds later) | Nothing; the words are gone | "The contact for (name) was not saved: the student is in another class now." and "Put it back in the form". Saving it then uses the new class |
| The same place, any other failure | Nothing; the words are gone | "The contact for (name) was not saved. (reason)" and "Put it back in the form" |
| The server refuses while the teacher is still on the form | The words stay, with "Missing or insufficient permissions." | The second row, or the third |

- **No longer the student's teacher:** the second row; it is not offered again. **Another class of the same teacher:** refused for the old class, put back on the same page, saved, stored once. Both seen on the emulator with the repository's own rules and a live list of students.
- Browser, rig `ea9fbd901`, both views: `failureElsewhere.mjs`, the firm base 12 wrong of 12, this 0 of 18. `nextFamilysRecord`, `slowContact`, `returns`: 0 wrong.
- Own tests 13 of 13; with the first cut's code 6 red; eleven breaks, each red. One test holds that the notice has no student name and no reason. 755 related tests pass. Ledger exit 0. First load 0, 0, 0; budget exit 0.
- **What it cannot do:** if the page is closed or loaded again before the server answers, nobody is told, as today.
- Not run: the full suite, CI's browser jobs.
- Pictures: `pictures/refused-elsewhere-*`; `main` or `patch` at the end of the name says which. In those with `message` in the name, the red lines about a "teacher harness" are the test page's own, not the app's. There is no picture of "the student is in another class now"; it was read on the emulator's page.

## Landing order, and what cannot share a pull request

**The four that need no owner's yes,** two pairs, each in order; the pairs do not depend on each other:

1. `mark-contacted-once`, then `support-cards-one-press` once it is on main.
2. `save-contact-once`, then `contact-form-keeps-the-next-words` once it is on main.

**The three that wait for the owner's yes:**

- `take-off-the-follow-up-list` (row 6): after `mark-contacted-once` is on main. If `support-cards-one-press` is there too, its ledger record must be cut again first.
- `contact-closes-its-follow-up`: stands on main. If `save-contact-once` is there, its ledger record must be cut again first.
- `gradebook-keeps-its-lesson` (row 10): free of all.

| In one pull request | |
| --- | --- |
| `mark-contacted-once` and `support-cards-one-press` | **ledger red** |
| `mark-contacted-once` and `take-off-the-follow-up-list` | **ledger red** |
| those three together | **do not go on together:** `StudentSupportDashboard.jsx.json` |
| `save-contact-once` and `contact-form-keeps-the-next-words` | **ledger red** |
| either of those two and `contact-closes-its-follow-up` | **do not go on together:** `ParentContactCenter.jsx.json` |
| one from the first pair with one from the second, each first in its pair; row 10 with any of them | ledger exit 0 |

It is always the record, never the code: with the records joined, all of them have been built, tested and seen together. If two of a red pair are wanted in one pull request, a joined record must be cut and audited.

Nothing stored is repaired or looked at by any of them.

## Row 13: mended by #928

Position of the student's name in the window, on main `df50a21a8c9c` and on `96734c77e0d3`: classic, 1366 / 390, from -667 / -1797 to 371 / 399; new view, from -392 / -1292 to 411 / 419.

## What ran

| Check | On | Result |
| --- | --- | --- |
| `firstHour.mjs`, both views | main `df50a21a8c9c`: rows 10, 6, 13 red. All four on `96734c77e0d3` | 0 wrong |
| `doubleClick.mjs`, both views | main `df50a21a8c9c`: 2 wrong. All four on `96734c77e0d3` | 0 wrong |
| `contactCloses.mjs`, both views | main `96734c77e0d3`: 5 wrong. The patch alone, and all four | 0 wrong |
| Own tests: once 3, row 6 8, row 10 4, contact 6 | each patch | green; every break red |
| Switch ledger, each against what it stands on; `switchLedger.test.mjs` | `96734c77e0d3` | exit 0 |
| First load by content, names still: sign-in, student home, teacher home | `96734c77e0d3` | once 0, 0, 0 (on `df50a21a8c9c`); row 6 on it 0, 0, -14; row 10 0, 0, 0; contact 0, 0, 0; all four 0, 0, -14 |
| **Full platform suite, four shards** | `df50a21a8c9c`, all four together, tree `a9a181a3c50d` | **22,917 tests, 22,915 pass, 0 fail, 2 skipped** (they need an emulator); `tests/tools` 2,035 of 2,035; plain checks, builds, lint, ledger exit 0 |

**The full suite again, on main `96734c77e0d3`, all six together, records joined, tree `2660b7125bd3`: 22,926 tests, 22,924 pass, 0 fail, 2 skipped;** `tests/tools` 2,035 of 2,035; the other 23 steps exit 0. It had `save-contact-once` in its first cut. The second cut has its own 4 tests and 52 of the contact form's, not the full suite. 

**And on main `45f9341d7e24`, the four that need no owner's yes, records joined, tree `2f867dc248d5d88529dd727751a8efad69091047`, all in the cuts above: 23,019 tests, 23,017 pass, 0 fail, 2 skipped** (they need an emulator); `tests/tools` 2,051 of 2,051; the other 23 steps exit 0.

**And on main `8397800f19fe`, those four and `contact-form-empties-at-the-press` `cbd7033ae560`, records joined, tree `f572de59252fe1252b23f2f2bef31ba6e1c5009e`: 23,061 tests, 23,059 pass, 0 fail, 2 skipped** (they need an emulator); `tests/tools` 2,051 of 2,051; the other 23 steps exit 0.

### On the firm base `0ebb70319175` (main `0949942742b6` with polish set A), tree `62ee00308b54`

Set A restyles the contact form, so its three patches are cut again there, in `firm-base/`. **The added and removed code lines are the same as in the cuts above, all three.** Take these on the firm base, and those above on the mains before it.

| Order | Patch | sha256 | Tree |
| --- | --- | --- | --- |
| 1 | `mark-contacted-once`, unchanged | `3ca14b47114b` | `1942fb04d390` |
| 2 | `support-cards-one-press`, unchanged, on 1 | `f280d896f381` | `70a879d05ae5` |
| 3 | `firm-base/save-contact-once` | `6eb84675e9657f0b2776bc83419cbeaf6c48b428194c570d8ca2465dc39c1bd7` | `f489bc0dc8649761a3ed4c66038263583b421a29` |
| 4 | `firm-base/contact-form-keeps-the-next-words`, on 3 | `220321e2bc945ab27f9ae069a6b5f3a6823cc36c2265cfa742ab072fd7613f2a` | `6c6357bbc05862edcaf22274c97c0606c831c42d` |
| 5 | `firm-base/contact-form-empties-at-the-press`, on 4, **HELD (O76)** | `0095829a2357b9b8f3ff8e3910748abda1b85b7c59ff5af425620ce97640adae` | `604ac3ef61ce75eda9c2e4a3c415e20d3e6f2e58` |

Each: ledger exit 0 against the one before it, order test and own tests green. All five code changes together: `b62cf9d048e1`. One line was joined by hand in 5: the Save button's row is this patch's, the "Message a family" link beside it is set A's. **Audit two, 24 December: the three CONFIRMED.** First load, names still: 3, 4 and 5 are 0, 0, 0 each; all five 0, 0, -1; budget exit 0. Browser, both views: the base alone 4 and 2 wrong (`nextFamilysRecord`, `slowContact`); the contact form's three, and all five, 0; `doubleClick` and `doubleClickOthers` on all five 0. The full suite and CI's browser jobs have not been run on this base.

### On main `45f9341d7e24`

| Patch | Tree | First load, names still |
| --- | --- | --- |
| `mark-contacted-once` | `1986f4d6c0b1` | 0, 0, -1 |
| `support-cards-one-press`, on it | `931ff802dce9` | 0, 0, -1 |
| `take-off-the-follow-up-list`, on it | `d4170e77bc4b` | 0, 0, -17 |
| `save-contact-once` | `ac3a0d3f615a` | 0, 0, 0 |
| `gradebook-keeps-its-lesson` | `2429971e7f74` | 0, 0, 0 |
| `contact-closes-its-follow-up` | `11a405f79fc4` | 0, 0, 0 |

Each: ledger exit 0, own tests and `switchLedger.test.mjs` green, budget exit 0. The code of all six together, rig `ea9fbd901`: `firstHour`, `doubleClick`, `contactCloses` and `doubleClickOthers` (both views), **0 wrong**. This main alone: `doubleClickOthers` 7 wrong in classic.

**Existing checks edited: none.** Not run: CI's browser jobs on these patches; the emulator suites.

**Overlap:** row 10 shares `gradebookTabView.jsx` with polish fixes' later set and recovery's cuts 2 and 4; the contact patch shares `TeacherWorkspace.jsx` and `ParentContactCenter.jsx` with polish fixes' sets; row 6 and patch 1 share `StudentSupportDashboard.jsx` with the teacher view lane's `teacher-home-truth`. Tried on main `df50a21a8c9c`: the code goes on each, only ledger records must be joined.

## A contact saved for a follow-up leaves the follow-up open

Reproduced on main, both views. A teacher opens the follow-up from the Action Center (new view: To review, Open Contact). The form comes filled in: the student, and "Parent contact completed." They press Save contact. The notice says "Student support note recorded". **The follow-up is still there, open and owed:** in the Action Center, in To review and in Families. Saving again does not close it. Pictures: `pictures/contact-saved-still-open-*`.

**Held draft, by the lead's order: `contact-closes-its-follow-up.patch`.** It changes two files of the app:

- `src/app/teacher/TeacherWorkspace.jsx`: the follow-up is named in `evidence`, the field the support log saves. Two other lines there say the same thing shorter, to pay for it in the first load.
- `src/components/teacher/ParentContactCenter.jsx`, the contact form: the follow-up is named only for the student the form was opened for, and forgotten when the teacher leaves the screen.

No rule, index or server function. **Nothing stored is repaired.**

**Question for the owner:** *A teacher opens a parent follow-up, records the contact, and the follow-up stays on the list as if nothing was done. May it be marked completed when the contact is saved? Follow-ups already answered stay as they are. A teacher who leaves the screen without saving and comes back finds the form empty, not filled in. Yes or no.*

- **A second fault in the same place, mended with it:** opened for one student and saved for another chosen in the form, today it writes "Parent follow-up completed by recorded parent contact." in the other student's history. With only the first mend, that would also have closed the first student's follow-up. Now it does neither.
- **Audit three, 24 December: TAKE once the owner says yes.**
- **Audit three's change is in:** a follow-up opened and walked away from is no longer closed by a later contact about something else, a "Positive contact" for one. It ends only what the form was opened for: a follow-up opened as the teacher leaves is kept.
- Its test runs the form's hand-over and the page's own save over the real support log, and draws the form: 6 of 6; on main 5 red; five breaks, each red.
- With row 6 on as well, a student whose contact is saved also leaves the Parent Follow-Up card.
- Pictures: `pictures/contact-*-after.png`.
