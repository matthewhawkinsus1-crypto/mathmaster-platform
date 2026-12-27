# Live Challenge: the boxes of LIVE-CHALLENGE-LEVEL-NOT-ASKED

**Waits for the owner's yes, by number.** The decisions page has none for this patch. The integrator asked for the cut; that approves nothing.

## What was wrong

A question family holds several versions, from easier to harder. Live Challenge asks for a question without naming a level, and the generator read "no level" as level 0. So every round issued the easiest version, in all 141 Algebra families that have versions. The intended behaviour was already written in the generator: "No adaptive target means legacy deterministic-random variant selection."

## What changes, and its box

| File | Change | Box |
| --- | --- | --- |
| `functions/shared/pathQuestionGeneration.mjs` | No level now means no level: the round's seed chooses the version | **(a)**, for the owner's yes by number |
| `functions/shared/liveChallengeDraw.mjs` (new), `functions/liveChallengeFunctions.js` | A version that a round cannot present is left out before the seed chooses. Opening a round, progress, grading and the dry run share one draw. A Second Chance round keeps the version of the round it replays | **(d)**, a fix |
| `functions/testCycleFunctions.js` | The exam simulation names the lowest level, so it issues what it always has | **(c)** |

## For the owner: what people will see

- Rounds now vary. The same question family can give an easier or a harder version from one game to the next.
- **52 families that were always a DOK 1 or 2 question can now give a DOK 3 one.** No family gives DOK 4.
- **A teacher who picks short rounds can now meet DOK 3 questions and longer rounds. Today they do not.** Today a DOK 3 family is kept out of a game whose rounds are too short for it. That check looks at the family, before any version is drawn. With this patch a DOK 1 or 2 family that turns up a DOK 3 version is not kept out: its round is lengthened to at least 90 seconds.
- **Second Chance still asks the question the class missed.** It comes back as the same version, with new numbers, as it does today.
- My Math Path, course Tests, Corrections and the exam simulation do not change.

## Second Chance rounds

A Second Chance round is the same question with a new round number, and the round number is part of the seed. On main that gave new numbers in the same version, because the version was always the easiest. When the seed chooses the version too, the replay could change version: the audit found 3,010 of 5,640 replays did, 1,474 of them to a harder one.

So a replay takes its **version** from its original round's seed and its **numbers** from its own, as on main. `secondChanceOf` already records the original round; nothing new is stored. The rule is in `drawLiveChallengeQuestion`, so opening, progress and submission all follow it.

- **Tests:** `tests/integration/liveChallengeVersionDraw.test.mjs` plays 42 replays through the real calls: the round opens on the original's version and marks that version's answer right. `tests/platform/liveChallengeVersionDraw.test.mjs` covers every family in the bank that has versions.
- **A replay can come back unchanged.** In 5,640 replays, 40 for each of the 141 families, 738 had the same wording as their original round, because some versions have one fixed wording. In 276 of those the whole question was the same: every part of the drawn question, the order of its options included. The audit compared the wording only, with other seeds, and counted 732.
- **Emulator tests: 232, all pass.** 184 in the 20 files named `liveChallenge*.test.mjs`; 23 in `challengeDryRun` (15) and `challengeSampling` (8); 24 in the three `graphFeatureRush*` files; 1 in `solverRaceStoredPlan`. The audit's 207 is the first two groups, the 22 files with "challenge" in the name.
- **Mutations, all red:** the opening forgets the original round; the submission forgets it; both use their own seed; the replay repeats the original's numbers.

## How this meets the Live Challenge game design

Read: `docs/plans/2026-12-22-live-challenge-game-design.md` on `claude/lane-live-challenge-game-design`, at `52cbbb24f`. That branch held documents only; the clock and guessing repairs were not there to read.

| This patch | What the design does to it |
| --- | --- |
| A DOK 3 round runs at least 90 seconds | **It replaces the reason.** Today that floor is what lengthens a round. With LC-2 the clock is twice an item's careful seconds, so a harder version gets its time from its own length. Until that repair is switched on, the 90 seconds stand |
| The seed chooses the version | Nothing changes it |
| The four draws share `drawLiveChallengeQuestion` | Nothing changes it. A repair that needs the drawn question should call it too, never draw by itself |

**What the clock repair must know because of this patch: the clock has to be read from the version drawn, not from the family.** On main the two agree more often, because the easiest version is always the one drawn. With this patch, in 57 of the 141 families that have versions the DOK of the version drawn can differ from the family's own: harder than a DOK 1 or 2 family in 52, easier than a DOK 3 family in 5.

- **When a round opens** (`prepareLiveChallengeRoundOpening`), the drawn question is there to read.
- **When a game is created** (`loadChallengeCandidates`), only the family is there: no version is drawn until the round opens. A rule that leaves a family out for its length should ask it of the versions that can be drawn.

**The lines do not overlap.** In `functions/liveChallengeFunctions.js` this patch adds `drawLiveChallengeQuestion` just before `buildLiveChallengePublicQuestion` and changes one line in each of the four places that draw. The clock is worked out in `loadChallengeCandidates` and `prepareLiveChallengeRoundOpening`, and in `functions/shared/liveChallenge.mjs` and `liveChallengeDifficulty.mjs`. This patch touches none of those.

## Two questions left out of rounds, for the lesson rulings

These versions have proper choices, but their wording makes the readiness rule look for choices it does not find. A student would have read "This question cannot be answered safely in Live Challenge". They are left out of rounds. Neither the wording nor the rule is changed here.

- `mm_A_9B_v2_recover-start`, 3rd of 4 versions: "…and select the correct interpretation."
- `mm_A2_4H_v2_downward-opening-strict-between`, 2nd of 2 versions: "…to choose the correct sign interval…"

## One existing test is edited: `tests/platform/pathBankSeed.test.mjs`

"The correct option is not always in the same place" draws each bank question with no level. On main that was always the easiest version. Now the seed picks, and for 2 of the 2,276 choice questions (`mm_A_4B_v2_headline-error`, `mm_A_4B_v2_improve-evidence`) it picks a version where **each box has its own options**.

Old lines:

```js
const expected = String(question.responseFields?.[0]?.expected ?? '');
const position = (question.choices || []).findIndex((choice) => String(choice?.id) === expected);
```

New lines:

```js
const field = question.responseFields?.[0];
const expected = String(field?.expected ?? '');
// A version may give each box its own options; those are the ones it shows.
const options = field?.choices?.length ? field.choices : question.choices || [];
const position = options.findIndex((choice) => String(choice?.id) === expected);
```

- **Why the old lines read the wrong list.** Such a version still inherits the family's shared options, which its boxes do not use. The key belongs to the box's own options, so the old lines did not find it. The question is right.
- **What stays.** Every assertion: the question can be drawn, the key is among the options, and no position holds more than 40% of the keys. The 2,274 questions with shared options are read exactly as before.
- **Two mutations, both red:** the key removed from a box's own options ("expected answer is not one of its generated options"), and the shared options no longer shuffled, key first ("100% of choice items share one answer position").
- **What this test does not check.** Where the right option stands in a box with its own list of options. The server mixes that order (`functions/shared/boxOptionOrder.mjs`), and this patch does not change it.

## Release step: no round or dry run open at the deploy

A room does not store which version it drew. The server draws again from the seed when it grades. **A round shown before the deploy and answered after it could be graded against a different version.** So deploy only when nothing is open. A game still in its lobby is safe: it has shown no question.

The operator runs this just before the deploy. It only reads. Run it in the `functions` folder, signed in to Google Cloud as for a deploy, with the project's id in place of `PROJECT_ID`:

```sh
node -e '
const admin = require("firebase-admin");
admin.initializeApp({ projectId: process.argv[1] });
const millis = (value) => (value && value.toMillis ? value.toMillis() : 0);
(async () => {
  const db = admin.firestore();
  const recent = Date.now() - 3 * 60 * 60 * 1000;
  const rooms = await db.collection("liveChallengeRooms").where("status", "==", "running").select("teacherEmail", "currentRound", "updatedAt").get();
  const dryRuns = await db.collection("liveChallengeDryRuns").where("updatedAt", ">=", admin.firestore.Timestamp.fromMillis(recent)).select("teacherEmail", "updatedAt").get();
  rooms.forEach((doc) => console.log("ROUND OPEN", doc.id, doc.get("teacherEmail"), "round", Number(doc.get("currentRound")) + 1, "last change", new Date(millis(doc.get("updatedAt"))).toISOString()));
  dryRuns.forEach((doc) => console.log("DRY RUN", doc.id, doc.get("teacherEmail"), "last change", new Date(millis(doc.get("updatedAt"))).toISOString()));
  console.log(rooms.size + dryRuns.size === 0 ? "CLEAR: nothing open, deploy now" : "WAIT: " + rooms.size + " running game(s), " + dryRuns.size + " dry run(s) changed in the last 3 hours");
})();
' PROJECT_ID
```

**It prints teachers' email addresses on the operator's screen,** so the operator knows whom to ask. Do not paste its output into a chat, a ticket or a pull request.

`CLEAR` means go. A dry run leaves the list when the teacher closes it, or three hours after its last change. A running game whose last change is days old was abandoned, and no one can still answer it; the operator decides.

Storing the drawn version in the room would remove this step. That is a later change, for the integrator to schedule.
