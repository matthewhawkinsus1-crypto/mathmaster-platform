# 13. Real names on the classroom game screen

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Code names by default, with the teacher able to show names, is a defensible design. Confidence: medium-high.** A name in a class a student attends is specially treated by the federal rule. A name **next to a score** taken from our records is a different matter: no source I read squarely allows it. So the notice should say plainly that this can happen, the teacher's screen should steer toward code names, and a family should be able to say no.

## The question

What should the agreement and family notice say about a teacher showing students' real names in class games?

## The platform facts

Re-read on this branch (`src/components/liveChallenge/LiveChallengeTeacher.jsx:1366-1376`): four choices, namely Code Names (the default), First Name + Last Initial, First Name, and Full Name. The screen tells the teacher "Only the selected display name is sent to the public leaderboard." The projector shows "Top 5 only (recommended)" or full standings. The leaderboard shows places and points. A setting shows names to invited players and to anyone who can see the projected screen.

## The authorities

**What counts as disclosing:** letting someone have personal information from a school record

> "by any means, including oral, written, or electronic means, to any party except the party identified as the party that provided or created the record" [S30, VERIFIED]

**The classroom rule about names.** Even a parent who has opted out of directory information cannot use that to stop a school

> "from disclosing or requiring a student to disclose the student's name, identifier, or institutional email address in a class in which the student is enrolled" [S30, VERIFIED]

**The Supreme Court on classmates and scores.** Students marking each other's papers and calling out marks did not break the law, because at that moment the marks were not yet kept records:

> "The teacher does not maintain the grade while students correct their peers' assignments or call out their own marks." [S66, VERIFIED]

The Court left open whether a teacher's own grade book is a school record:

> "Even assuming the teacher's grade book is an education record – a point the parties contest and one we do not decide here" [S66, VERIFIED]

**Texas:** a district officer may get records only for a legitimate reason (question 5), and an operator may disclose student information for a school purpose at the school's request (S04). A parent has a right to "full information regarding the school activities of a parent's child" [S03, VERIFIED].

**No private lawsuit** can be brought under the federal school-records law [S67, VERIFIED], but a complaint can be made to the Department of Education.

## The reasoning

**1. The name alone.** *Rule:* names in class are expressly accepted. *Application:* "First name" on a class game screen is what a classroom sounds like already. No real issue, **as long as only that class can see it.**

**2. The name beside a score.** *Issue:* is that a disclosure of a school record to classmates? *For us:* the Falvo reasoning. A live game score, shown as it happens, is like a mark called out in class; it is not a grade; and showing it is part of teaching. *Against us:* in *Falvo* nothing was stored. In our game the server **keeps** results, so the "not maintained" reasoning is weaker. And classmates are not school officials. *Weighing:* I think a running game score is closer to a class activity than to a record, but it is **unsettled**, and it gets worse the more it looks like a grade or a ranking of weak students. "Top 5 only" helps a great deal: it shows success and hides failure.

**3. Who may see the screen?** The classroom rule speaks of a class "in which the student is enrolled". A game across two classes, an open house, a photo posted online or a visitor in the room is outside it. *Application:* the wording should say anyone who can see the screen, because that is the truth.

**4. A student who must not be named.** Some families have a protective order or another serious reason. The teacher or school knows; we do not. So the notice must tell the family to speak to the school, and the product should make a per-student "always use a code name" possible. *Counter-argument:* it is one more setting for a rare case. The rare case is the one that matters most.

**5. Whose decision?** The district's and teacher's. We supply the safe default and an honest notice.

## Conclusion

Keep the default. Say what can be seen and by whom. Offer a way out. **Confidence: medium-high.**

## What to write

**Family page (replaces the sentence at line 38):**

> In class games students appear under made-up game names unless the teacher chooses to show names. If names are shown, classmates in the game and anyone who can see the classroom screen can read them, next to the score. If you do not want your child's name shown, tell the teacher.

- *"unless the teacher chooses"*: true of all four settings without listing them.
- *"next to the score"*: the part that matters. Leaving it out would be a half-truth.
- *"anyone who can see the classroom screen"*: covers visitors.
- *"tell the teacher"*: the person who can act at once.

**Agreement, one line:**

> The District decides whether teachers may show students' names in class games. The product's default is made-up names.

**On the teacher's choice, beside the name options:** "Show names only to students in this class. Do not photograph or share a screen with names. Keep code names for any student whose family has asked."

## What the platform should do, and not do

- Keep code names and "Top 5 only" as defaults, and do not remember a "Full Name" choice from one game to the next.
- Add a per-student "always use a code name".
- Consider a district switch that removes the real-name options.
- Never show a grade, a level or a support beside a name on a shared screen.
- Games between classes: code names only.

## What would change this answer

- A Department of Education letter or a case on classroom leaderboards. I found none, and did not search widely.
- Using game points as a grade.
- Making a leaderboard reachable from outside the class.

## Open points

- The phrase "public leaderboard" in the teacher's screen is alarming and not quite accurate. "Shared screen" would be better. This is a code change, so it is only noted here.
