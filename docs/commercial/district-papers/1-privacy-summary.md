# MathMaster: privacy summary for a district

> **DRAFT for the owner, 29 December 2026. Not approved.** A lawyer should read it before it is sent. Places marked **[OWNER]** are open.

**In short:** the district's records are used to teach mathematics and for nothing else. MathMaster does not sell student information and shows no advertising. Teachers see the students they teach now.

## What we keep

- **About a student:** name, student ID, class and teacher; answers, steps, scratch work, attempts and time; scores and mastery; points and rewards; questions typed to the teacher. A school email address, if one is used to sign in or the class is linked to Google Classroom.
- **Only if staff enter it or a feature is on:** learning supports, including those from an IEP or 504 plan; absence dates; conduct notes; contacts and messages with a family.
- **About a teacher:** name, work email, classes, settings and some actions taken.

MathMaster does not ask for a home address, a photograph, a location or payment details. It does not record a student's voice or camera. A person could still type such a detail into a note.

## Who can see it

| Who | What |
| --- | --- |
| A student | Their own records |
| A teacher | Students they teach now. **When a student changes teacher, the records move to the new teacher and the former teacher can no longer open them.** This can take a few minutes. A file already downloaded is not affected. **[OWNER: decision 3]** |
| The MathMaster administrator account | Every student's records. There is one such account. Opening a record is not logged |
| Another student | Not a student's grades. In a class game, classmates see a score beside a name; made-up names are the default and the teacher can choose real ones. When a teacher announces Class Points, classmates see a first name, last initial, the points and the reason. A teacher can also show a student's work to the class. **[OWNER: decision 2]** |
| A parent | No sign-in of their own. They ask the school |

Assignments, answer keys and the list of classes are shared among teachers. They hold no student's records.

## Where it goes

- **Google** stores the records and runs the service. The server code runs in Google's `us-central1` region. **[OWNER: the database's region, decision 7]**
- **Systems the district already uses,** only when a feature is on: Google Classroom, the gradebook, the family messaging system and the district's own conduct form. Some of these send on a schedule once a teacher has set them up.
- **An AI company,** only when the district has AI help on: **[OWNER: name it, decision 4]**. It helps teachers write and repair questions. The program sends the lesson and what the teacher typed. It adds no student's name, work or grades, but it cannot stop a teacher from typing a name. Students do not chat with it and it does not grade them.

Every one of these is **off for a new district** in its starting settings. **Planned:** a second district's own settings being used everywhere. Some screens still offer a feature that is off, and the server then refuses it.

## Keeping, correcting and deleting

- Records are kept while the district uses MathMaster. School staff can correct them.
- One student's records can be deleted when the district asks. Contacts and messages with the family, conduct records and the administrator's log are kept unless the district asks for those too.
- A whole district can be exported, then deleted, no sooner than 30 days after its contract is recorded as ended. **These two tools have been tested only on made-up data.**
- Backups and server logs last longer than the live records. **[OWNER: how long, decision 7]**

**Questions, or something that looks wrong:** **[OWNER: contact, decision 1]**
