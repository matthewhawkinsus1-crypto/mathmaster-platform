# Secure unit test: the boxes of SECURE-TEST-FACTOR-BOX-KEY

Data only: no grader or other product code changes. Every hunk under `functions/` is in `functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json`, written by its author scripts, and is box **(d), a fix**.

**What was wrong.** `a2h_pr_synthetic_quartic`, "Is x + 3 a factor of P(x)?", Yes or No. The key was stored as the option's label, `No`. The server compares the option's id, `no`. So both options were marked wrong in all 96 versions, and a student with the quotient, the remainder and this box all right scored two thirds.

**What changes.** `choiceField` in the author script stores the option's id. The key of this box changes in the 96 versions (Yes is right in 25 of them, No in 71). The family moves to `familyVersion` 2. No prompt, option, hint or solution changes.

**What it costs a student today.** In the words of the lanes lead's audit: the test has 15 questions of equal weight; a student who draws this family loses a third of one question, about 2.2 points of 100, and in Corrections it can never be marked right, so all three tries are lost.

**Only this family changes.** Of the seed's 32 families, the other 31 are the same as before.

**The owner's decision (Q204, 22 December 2026):** yes to this fix. The product regrades nothing. He wants to know which students drew the box: the search is under "Which students drew the box", for him to run. Any change to a mark is the teacher's, by the existing form.

## An existing test held the fault in place

`tests/platform/algebra2HonorsPolynomialsRadicalsTest.test.mjs`, line 117. Old line, which asked for the label:

```js
else assert.equal(field(version, 'factor'), R === 0 ? 'Yes' : 'No');
```

New line, which asks for the option's id:

```js
else assert.equal(field(version, 'factor'), R === 0 ? 'yes' : 'no', 'keyed by the option\'s id');
```

The remainder still decides the answer, by the Factor Theorem. In the same file, "the secure grader accepts every key" sent each key back as it is stored, and the stored label equals itself. It now answers a choice box with the id the server sends for that option, as a student does. No assertion is removed.

`tests/platform/secureTestFactoredQuotient.test.mjs` pins which families are at version 2. It now leaves this one to its own test.

**The test that would have caught it:** `tests/platform/choiceBoxKeysAreOptions.test.mjs` presses every option of every choice box in the banks and secure tests, by the id the server sent, and asks for exactly one right option. On main it is red for this family only.

**Mutations, both red in both files:** the key stored as the label again, and a key that names an id no option has.

**No other box has the fault.** Of the 3,258 choice boxes in the secure tests and the banks, these 96 were the only ones without exactly one right option.

**The count after #959.** `tests/platform/choiceBoxKeysAreOptions.test.mjs` pins how many choice boxes each bank holds. #959 gave three grade 8 questions a choice box (`mm_gen_8_8_2B_reverse-radicand`, `mm_gen_8_8_10A_reverse-translation`, `mm_gen_8_8_11A_trend-predict`), so grade 8 goes from 96 to 99. It also took away the one choice box that nothing marked, beside a tool in `mm_A_3C_v2_multi-feature-intercepts`, so the test's list of unmarked boxes is now empty.

**Seen on the way, not changed.** `mm_A_3C_v2_multi-feature-intercepts`, 2nd version, is marked by its graph tool, so its 6 answer boxes are never marked. It is the only one of 164 tool-marked versions that has any.

## Release

Deploy the functions. **An item already issued keeps its old key,** so its Yes/No box still cannot be marked right. Marks already given do not change.

**If the live database has its own copy of this family, the server uses that copy before the seed, and it needs the same fix.** Nobody here has read live data. The owner can check. This only reads, and it reads this one question. Run it in the `functions` folder, signed in to Google Cloud as for a deploy, with the project's id in place of `PROJECT_ID`:

```sh
node -e '
const admin = require("firebase-admin");
admin.initializeApp({ projectId: process.argv[1] });
(async () => {
  const doc = await admin.firestore().collection("pathQuestionBank").doc("a2h_pr_synthetic_quartic").get();
  if (!doc.exists) return console.log("NO LIVE COPY: the deployed seed is used. Nothing to do.");
  const box = ((doc.get("variants") || [doc.data()])[0].responseFields || []).find((field) => field.id === "factor") || {};
  const good = (box.choices || []).some((choice) => choice.id === box.expected);
  console.log("LIVE COPY, version", doc.get("familyVersion"), "- key", JSON.stringify(box.expected), good ? "- GOOD" : "- OLD KEY: this copy needs the fix too");
})();
' PROJECT_ID
```

## Which students drew the box

**For the owner to run himself. It only reads: nothing in it writes, and nobody here has run it on live data.** Run it in the `functions` folder, signed in to Google Cloud as for a deploy, with the project's id in place of `PROJECT_ID`:

```sh
node -e '
const admin = require("firebase-admin");
admin.initializeApp({ projectId: process.argv[1] });
const FAMILY = "a2h_pr_synthetic_quartic";
const factor = (fields) => (fields || []).find((field) => field.id === "factor") || {};
const label = (choices, id) => ((choices || []).find((choice) => choice.id === id) || {}).label;
(async () => {
  const db = admin.firestore();
  const students = new Map();
  const student = async (id) => {
    if (!students.has(id)) {
      const data = (await db.collection("grades").doc(id).get()).data() || {};
      const room = data.classId ? (await db.collection("classes").doc(data.classId).get()).data() || {} : {};
      students.set(id, [id, data.displayName || data.name || "(no name)", room.name || data.classId || "(no class)"].join(" | "));
    }
    return students.get(id);
  };
  let drew = 0;
  let hurt = 0;
  const sessions = await db.collection("examSessions").where("usedQuestionIds", "array-contains", FAMILY).get();
  for (const doc of sessions.docs) {
    const session = doc.data();
    const order = (session.navigation || {}).itemOrder || Object.keys(session.responses || {});
    for (const [index, id] of order.entries()) {
      const answer = (session.responses || {})[id];
      const stored = (await doc.ref.collection("items").doc(id).get()).data() || {};
      const item = stored.item || {};
      if (((answer || {}).bankQuestionId || item.bankQuestionId) !== FAMILY) continue;
      drew += 1;
      const box = factor((item.privateGrading || {}).fields);
      const old = box.expected === "Yes" || box.expected === "No";
      const question = (answer || {}).questionSnapshot || {};
      const choices = factor(question.responseFields).choices;
      const picked = answer ? label(choices, ((answer.responsePayload || {}).responses || {}).factor) || "left blank" : "not submitted yet";
      const lost = old && picked === box.expected;
      if (lost) hurt += 1;
      const test = session.courseTest || {};
      console.log([await student(session.studentId), test.cycleStage || "practice test", "assignment " + (test.assignmentId || "none"), "question " + (index + 1), "chose " + picked, old ? "right answer " + box.expected : "corrected key", lost ? "MARKED WRONG BUT RIGHT" : old && !answer ? "WILL BE MARKED WRONG" : "no loss on this box", "session " + doc.id].join(" | "));
    }
  }
  const plans = await db.collection("testCycleCorrectionPlans").select("studentId", "assignmentId", "activeQuestions").get();
  for (const doc of plans.docs) {
    for (const open of Object.values(doc.get("activeQuestions") || {})) {
      const box = factor((open.privateGrading || {}).fields);
      if (open.bankQuestionId === FAMILY && (box.expected === "Yes" || box.expected === "No")) console.log([await student(doc.get("studentId")), "OPEN IN CORRECTIONS with the old key", "assignment " + doc.get("assignmentId"), "tries used " + (open.attemptsUsed || 0)].join(" | "));
    }
  }
  console.log(drew + " time(s) drawn; " + hurt + " marked wrong on this box with the right answer chosen.");
})();
' PROJECT_ID
```

- **One line for each time a student drew the question,** in a Test or a Retest: who, their class, which box they chose, and whether they lost the box with the right answer. A lost box costs a third of one question.
- **"WILL BE MARKED WRONG"** means the student has the question open with the old key and has not submitted. Whatever they choose in that box will not count.
- **It also lists Corrections questions still open with the old key.** A closed Corrections question is not stored, so the search cannot find those. Corrections give no marks.
- **It prints students' names and answers.** Keep the output to yourself; do not paste it into a chat, a ticket or a pull request.
- **Tested on the emulator** with a real Test taken through the real calls, on main's seed and on this patch's. The database was the same before and after.
