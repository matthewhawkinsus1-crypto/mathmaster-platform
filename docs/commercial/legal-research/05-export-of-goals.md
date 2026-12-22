# 5. May a district's export contain goals administrators may not see?

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Yes, and it should. Confidence: high.** The records belong to the district. A promise that a school administrator does not see goals **on a screen** is a design choice we may keep. A promise that the **district** cannot have them would conflict with the agreement and with parents' rights. So keep the screen rule, include goals in the export, and say so plainly beforehand.

## The question

When a district is given a copy of its data, may or must it include students' goals, when the product promises that administrators do not see them unless a teacher shares them?

## The platform facts

- The export copies every record type marked as a district's (`scripts/lib/districtExport.mjs:116`), re-read on this branch.
- The goal records are not on this branch, so I could not re-check that they are marked that way. The packet says they are.
- Decisions: administrators do not see goals unless the teacher shares them (Q125); the export question is to be settled in the agreement (Q140, point 4).

## The authorities

> "are declared to be public property and are subject to the provisions of this subtitle" [S13, VERIFIED]

(local government records; a public school district is a local government, question 3).

> "for a request by the agency or the school district for a school purpose" [S04, VERIFIED]

(a listed reason for which an operator may disclose student information).

> "Is under the direct control of the agency or institution with respect to the use and maintenance of education records" [S30, VERIFIED]

> "Operator shall make Data in the possession of the Operator available to the LEA within five (5) business days of a request by the LEA." [S80, VERIFIED]

**The other side: inside the school, access is limited.**

> "An educational agency or institution must use reasonable methods to ensure that school officials obtain access to only those education records in which they have legitimate educational interests." [S30, VERIFIED]

**Parents:**

> "A parent is entitled to access to all written records of a school district concerning the parent's child" [S03, VERIFIED]

> "An attempt by any school district employee to encourage or coerce a child to withhold information from the child's parent is grounds for discipline" [S03, VERIFIED]

**The public cannot simply ask for them:**

> "Information is confidential and excepted from the requirements of Section 552.021 if it is information in a student record at an educational institution funded wholly or partly by state revenue." [S16, VERIFIED]

**Teacher evaluation papers** have their own confidentiality:

> "A document evaluating the performance of a teacher or administrator is confidential and is not subject to disclosure under Chapter 552, Government Code." [S10, VERIFIED]

## The reasoning

**1. May we include them?** Yes. The statute lists a district's request for a school purpose as a permitted disclosure, and giving a district its own records is not a disclosure to an outsider.

**2. Must we?** Under version 2.0, "Data in the possession of the Operator" has no exception for awkward data. A copy that quietly left out goals would be incomplete, and the tool's promise of "every record" would be false. *Counter-argument:* the district could agree in writing to an export without goals. It could, but then who hands them over if a parent asks after the contract ends? We would have deleted them. Leaving them out harms the family.

**3. Does including them break the promise about administrators?** It depends on the words. The owner's rule is about the product: goals are for students and teachers, not a management tool. *Rule on access inside a school:* FERPA itself says each official should see only what they need. *Application:* the export goes to the district as an institution, to a person it names. Who opens which file next is the district's duty, not ours. So the promise is kept if it says "MathMaster does not show" and broken if it says "administrators cannot see".

*Counter-argument:* a teacher who was told administrators do not see goals may feel misled if the principal later opens an export. That is a fair worry, and the cure is honesty at the start: tell teachers and students that the district owns the records and can obtain them.

**4. Could we mark or separate the goal files?** Yes, and it helps. Putting goals in clearly named files with a note about their purpose lets the district respect the purpose, without withholding anything.

**5. The teacher's own evidence page.** A page a teacher prints is the teacher's. If the *district* uses it to evaluate, the evaluation is confidential under §21.355. Whether an unprinted goal record is an evaluation document: no, in my reading, because it is about a student. **Not settled** by anything I read.

## Conclusion

Include, label and disclose. **Confidence: high.**

## What to write

**Agreement, "Return of data":**

> The copy includes records that the product shows only to students and their teachers, such as learning goals and check-ins. MathMaster does not show those records to school administrators on its screens. The District owns them and may obtain them, and decides who within the District may see them.

- *"does not show ... on its screens"*: exact, and within our control.
- *"owns them and may obtain them"*: no surprise later.
- *"decides who within the District may see them"*: puts FERPA's inside-access duty where the law puts it.

**Line in the export folder's read-me file:**

> The files named "goals" and "check-ins" hold students' own learning goals. In MathMaster they are visible to the student and the teacher only. They were not made to evaluate teachers or students. Please limit who opens them.

**To teachers and students:** "MathMaster does not show goals to administrators. Goals are school records, so your district or your parent can ask for them."

**Do not write:** "administrators cannot see goals", "private", "confidential between you and your teacher".

## What the platform should do, and not do

- Keep goals in the export. Do not add a hidden exception.
- Add the read-me line and name the files clearly.
- Send exports only to the person the district names in writing.
- Never tell a teacher that a goal can be kept from a parent.

## What would change this answer

- A district that asks in writing for goals to be left out. Then do it, record it, and list the omission in the manifest.
- A law making student reflections privileged. I found none.

## Open points

- None that blocks the wording. Re-check that the goal record types are marked for export once they are on the main copy.
