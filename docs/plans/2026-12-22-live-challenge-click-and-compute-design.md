# Three games you click: Geometry, Precalculus, Calculus

Status: 2026-12-22. **Design only.** Nothing is built and nothing changes for any class. Read from main `3c11bfcef`.

## Your words, and what they settle

> "Also for the lanes working Geometry and calc and pre calc they need to be thinking about live challenge game modes where students can compute but there is not much keyboard just clicks but not multiple choice. We might need another lane to help balance out game types with points and how long some of the questions are. And timer lengthens not being long enough"

(You, 22 December 2026; the rest of the message is about organizing games and built-in AI.)

> "I don't know the model of their chromebooks but our classes do not have touch screens."

(You, 22 December.)

> "The game music is supposed to play from the teacher computer and the announcer at the end of the round sound effects from student computers."

(You, 22 December.)

> "I accept recommendations 181-187 189-191 and LLC 1-20"

(You, 22 December.) That last one accepted the [game design page](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-live-challenge-game-design/docs/plans/2026-12-22-live-challenge-game-design.md), LC-1 to LC-20. This page takes three games from its list and works them out in full. These parts of it bind this page:

| Accepted | So here |
|---|---|
| LC-2 | The clock comes from the item: twice what a careful student needs |
| LC-4 | Two tries, the second worth half. Points are never taken away |
| LC-6 | The board holds still while a round is open. Only the top three hear a place |
| LC-7 (b) | A set to finish keeps a student's extra time. A rush has none |
| LC-8 | Move It is the first new game. One Check for the whole answer |

Your yes to Q211 also accepted questions with many right answers, instead of one key.

## The short version

1. **Move It** (Geometry): click where each corner of a moved triangle lands.
2. **Turn To It** (Precalculus): solve, then mark every solution on the unit circle.
3. **Slide the Tangent** (AP Calculus AB): set a tangent's slope, or find where the slope matches.
4. In all three the student **works it out, clicks, then presses Check**. No answers are listed and nothing is typed. The server marks it, and the browser is never sent the answer.
5. **Build Move It first,** behind a switch that is off. Its question maker is already written on another branch.
6. **No question bank has to be written.** The platform makes the items. A person still has to check a sample.

| | Move It | Turn To It | Slide the Tangent |
|---|---|---|---|
| Course | Geometry | Precalculus | AP Calculus AB |
| Standards | G.3A, G.3B | P.4C, P.2P, P.5N, P.4D | AP topics 2.2, 2.5, 2.6, 5.1, 5.2 |
| Also serves | Grade 8 (8.10C) | Geometry (G.12D, radians); a Calculus warm-up | Precalculus (P.2I): "mark every high point" |
| The student clicks | 3 grid points | 1 to 4 places on a circle | a slope, or points on a curve |
| A set | 4 items | 6 items | 4 items |
| Careful time, whole set | 125 s | 110 s | 105 s |
| The clock | 4 min 10 s | 3 min 40 s | 3 min 30 s |

Texas wrote no calculus standards of its own. Its rule (19 TAC §111.54) points to the College Board, so topic numbers are cited and described in our words. The Texas wording is on the new-courses lane's page.

---

# 1. The three games

## Rules all three share

**A round is a set.** Everyone gets the same number of items at the same levels, and each student's items are their own. A copied screen is no help. The round ends when everyone finishes, or at the clock.

**Why a set, and not "as many as you can":**
- Pressing fast gains nothing, because there is no extra item to reach.
- A student with extra time keeps it. After the class's clock they finish their own set. As in Graph the Line today, that work is kept for practice and does not move the race.

**The clock.** Twice the careful time. Careful time is reading (3 words a second), 5 seconds for each step of work, and 1.5 seconds for each click, rounded up. Move It's times come from its question maker. These are **estimates; no student has been timed.** The LC-17 reading of real times would replace them.

**The points.** 2 for a right first try and 1 for a right second try, the same as the guessing repair. When points follow careful time (LC-1), these games follow that rule. They have no speed bonus.

**One gap to know about.** Today's round ranking breaks a tie by who finished first. LC-6 says time never breaks a tie. That is not built yet, so until it is, these games would break ties by time.

**After a miss,** the student sees one sentence naming the slip. After a second miss, the answer is drawn and the next item comes.

**The screen never shows a measurement the question asks for.** Otherwise a student could move until the number looks right. So Turn To It never says "you are at 5π/6", and Slide the Tangent never shows the slope at a point the student is searching for.

**No calculator is needed.** Every number works by hand or on paper.

**Nothing needs a drag.** Click the thing, then click where it goes.

**Second Chance is not offered.** Today it works only when the whole class shares one question. Two tries takes its place.

**Sound: this design changes nothing.** You decided (Q157 to Q160, and Q182 to merge it): music and the announcer play on the teacher's computer, effects play only on students' own computers, students start with sound **on**, and there is no switch to mute the whole class for now. The "Sound: on" in the pictures is only a label: today the student's sound button is covered during full-screen rounds.

## Move It (Geometry)

> **G.3B** "determine the image or pre-image of a given two-dimensional figure under a composition of rigid transformations, a composition of non-rigid transformations, and a composition of both, including dilations where the center can be any point in the plane."

**The student** reads the move, works out where each corner goes, and clicks three grid points. The next corner lights up by itself.

**A worked round.** I made item 2 with the real question maker, and its real marking code marked it.

| # | Level | The question | The work | Careful time |
|---|---|---|---|---|
| 1 | Easy | Slide 4 right and 1 up | Add 4, add 1 | 20 s |
| 2 | Standard | A(3, 2), B(5, 3), C(3, 6). Rotate 90° counterclockwise about (0, 0) | (x, y) goes to (−y, x): **A′(−2, 3), B′(−3, 5), C′(−6, 3)** | 30 s |
| 3 | Standard | Reflect over y = x | Swap the two numbers | 30 s |
| 4 | Challenge | Reflect over the y-axis, then slide 3 right and 4 up | Two moves, in order | 45 s |

![Move It, two corners placed](assets/2026-12-22-live-challenge-click-and-compute/1-student-move-it.png)

**What counts as right.** All three corners, exactly. The grid snaps to whole numbers, so there is no "almost" and no tolerance. A lucky corner is 1 in 289.

**A miss is explained.** Clicking A′(2, −3), B′(3, −5), C′(6, −3) is a clockwise turn. The real marking code refuses it. Naming the slip is new work.

![Move It after a first miss](assets/2026-12-22-live-challenge-click-and-compute/2-student-move-it-first-miss.png)

**Slips it can name:** turned the wrong way; reflected over the other axis; swapped the two moves; matched the corners in the wrong order.

**A later version has many right answers:** "Click two points on the mirror line that takes blue to green" (G.3C). Any two different points on that line are right.

## Turn To It (Precalculus)

> **P.5N** "generate and solve trigonometric equations in mathematical and real-world problems."
> **P.4C** "represent angles in radians or degrees based on the concept of rotation and find the measure of reference angles and angles in standard position."

**The student** sees a circle with 24 places, 15° apart. Only 0, π/2, π and 3π/2 are labeled. If every place had its angle on it, this would be a 24-choice question.

**A worked round**

| # | Level | The question | The work | Marks | Careful time |
|---|---|---|---|---|---|
| 1 | Easy | Turn to 5π/6 | Just short of a half turn | 5π/6 | 10 s |
| 2 | Easy | Turn to 225° | A half turn and 45° more | 5π/4 | 10 s |
| 3 | Standard | cos θ = √2/2 | Reference angle π/4, right side | π/4 and 7π/4 | 20 s |
| 4 | Standard | 2 sin θ + 1 = 0 | sin θ = −½, lower half | **7π/6 and 11π/6** | 20 s |
| 5 | Challenge | A wheel starts at 0 and turns π/6 radians each second. Where is it after 10 seconds? | 10π/6 = 5π/3 | 5π/3 | 25 s |
| 6 | Challenge | 4 sin²θ = 3 | sin θ = ±√3/2 | π/3, 2π/3, 4π/3, 5π/3 | 25 s |

Item 5 is the angular speed part of P.4D. Equations use 0 ≤ θ < 2π, and the screen says so.

![Turn To It, one of two solutions marked](assets/2026-12-22-live-challenge-click-and-compute/3-student-turn-to-it.png)

**What counts as right.** The whole set of places, exactly: none missing, none extra, in any order. A click takes the nearest place, and places are 55 pixels apart. The server compares step numbers from 0 to 23, never decimals. So −π/6 and 11π/6 are the same place, and both are right.

**The screen does not say how many answers there are.** After a first miss it can say "Those are right. There is another." or "Check the sign."

**A change from LC-8, for you to approve.** That page had the student turn to an angle and then mark its height. With the point drawn, the height can be read straight across, so nothing is computed. Solving an equation replaces it, and the height is shown in the replay.

## Slide the Tangent (AP Calculus AB)

AP topics 2.2, 2.5 and 2.6: what a derivative is, the power rule, and sums of terms. Topics 5.1 and 5.2: the Mean Value Theorem, and where the slope is zero.

**There are two actions:** set the slope of a line at a given point, or mark the points on the curve where the slope is what the question asks.

**A worked round**

| # | Level | The question | The work | Answer | Careful time |
|---|---|---|---|---|---|
| 1 | Easy | f(x) = ½x² − 2x. Draw the tangent at x = 3 | f′(x) = x − 2 | slope **1** | 20 s |
| 2 | Standard | f(x) = ¼x³ − 3x, from −4 to 4. Mark every point where the tangent is flat | ¾x² − 3 = 0 | x = −2 and x = 2 | 25 s |
| 3 | Standard | The same curve. Mark every point where the slope is 3¾ | ¾x² = 6¾ | x = −3 and x = 3 | 25 s |
| 4 | Challenge | f(x) = ⅛x³ − ½x − 2, from −2 to 4. Mark every point inside where the tangent has the slope of the dashed line | Dashed slope (4 + 2) ÷ 6 = 1, then ⅜x² − ½ = 1 gives x = ±2 | **x = 2 only.** −2 is an end | 35 s |

![Set the slope of the tangent](assets/2026-12-22-live-challenge-click-and-compute/4-student-set-the-slope.png)

In the picture the line is at ¾ and looks close. The right slope is 1. **The eye gets you near, and the rule gets you there.**

![Find where the tangent matches the dashed line](assets/2026-12-22-live-challenge-click-and-compute/5-student-slide-the-tangent.png)

**What counts as right.** Slopes move in quarters, and points in half units, 26 pixels apart. The question maker keeps only items whose true answers land exactly on those stops, so there is no tolerance. The server works in exact fractions. For marked points, the whole set must match.

**One weak spot.** On the easy item a student with a good eye may set the slope without computing. Estimating a slope from a graph is an AP skill (2.3), so that is allowed at Easy only. Standard and Challenge items ask for points instead. How well a good eye does there is **not known**, and a class trial should check it.

## How fair is a guess?

The first number is the chance of one lucky answer. The last column is the share of all points a pure guesser would average, with two tries. A careful student who slips one time in ten and fixes it earns about 95%.

| Item | One guess | Guesser's share |
|---|---|---|
| Move It, any | under 1 in a million | 0% |
| Turn To It, one angle | 1 in 24 | 6% |
| Turn To It, an equation, by a guesser who knows the 20 usual pairs | 1 in 20 | 8% |
| Slide the Tangent, set the slope | 1 in 41 | 4% |
| Slide the Tangent, one point | 1 in 11 to 1 in 17, by curve | 9 to 14% |
| Slide the Tangent, two points | 1 in 55 or worse | 3% or less |

All are far below your limit of half a careful student's points. This is arithmetic, not a test. The build must hold it with a test that plays a guesser and a student with a good eye through the real marking code.

## With no mouse

Every game is played whole from the keyboard, with the same tries and clock.

| | Move It | Turn To It | Slide the Tangent |
|---|---|---|---|
| Arrows | move one square; Shift: five | move one place; Shift: a quarter turn | slide half a unit; or slope by ¼, Shift: by 1 |
| Enter | place the corner | Check | Check |
| Space | also places | mark or unmark | mark or unmark |
| Backspace | undo | take off the last mark | take off the last mark |
| Tab | corner buttons, Undo, Check | Clear, Check | ▼ ▲, Clear, Check |

- **What a screen reader says.** Move It: "Triangle ABC. A at 3, 2. B at 5, 3. C at 3, 6", then the crosshair's place. Turn To It: "place 14 of 24, lower left". Slide the Tangent: "x = 1.5, height −2.3". That is what a sighted student can read off the picture. It never adds the answer.
- **The Geometry screen lacks this today.** Its audit found a screen reader hears the letters but not where they are. Move It must fix that for itself.
- **Color is never the only sign.** Placed corners carry letters, marks carry a dot, and right and wrong carry ✓ and ✗.
- **No motion during a round.** The replay is still when a computer asks for less motion.

---

# 2. The teacher's screens

Drawn at 1366 by 768. The student pictures above keep 111 pixels for the browser's bar and the Chromebook's shelf, so 657 are left for the page. That is the height the research lane worked to. Everything needed is on screen without scrolling. These are drawings, not screenshots.

**Setting up.** Game, what to practice, level, rounds. There is no box for seconds, because the set decides the clock. "At most" times assume every round runs out its clock.

![Teacher setup](assets/2026-12-22-live-challenge-click-and-compute/6-teacher-setup.png)

**While the round is open.** The projector shows how the class is doing together. No question, answer or place is shown.

![Projector, round open](assets/2026-12-22-live-challenge-click-and-compute/7-projector-round-open.png)

**When the round ends.** The kind most students missed, on a fresh example that no student was given. Here the point goes round and its height draws the wave. In Move It the triangle swings to its place. In Slide the Tangent the line slides along the curve.

![Projector, round closed](assets/2026-12-22-live-challenge-click-and-compute/8-projector-round-closed.png)

The slip under it ("11 students marked only one of two answers") shows only when at least two students made it, as Graph the Line does now. It is a count, never a name.

**After the game,** the report lists right on the first try, by kind and by student, hardest kind first.

---

# 3. Where it plugs in

This part is for the integrator and the builder.

## How a round runs

1. **Create.** The server draws a secret seed and stores it in the room's private record.
2. **Open.** The room's public record gets a card: game, number of items, seconds. Never an item.
3. **Items.** The student's browser asks for its set. The server makes each item from the seed, and sends only the picture and the words.
4. **Check.** The browser sends what was clicked: three grid points, a list of places, a slope, or a list of points. The server makes the item again, marks it, and answers right or wrong with the name of the slip.
5. **The answer is sent only** when that student's item is over.

**This differs from today's click games.** Graph the Line and the rushes also mark on the student's computer, so feedback is instant, and the browser holds what it needs to do that. Here the browser waits for the server. The cost is a short "Checking…" after each Check. **How long is not measured.** Two things keep it short: items arrive ahead of time, and an empty call during 3-2-1 wakes the server. If the connection drops, the answer is kept and sent again, and it counts once.

**What this does not stop.** The question itself is readable, so a program outside the platform could still solve it. No browser game can prevent that.

## New files

| File | What it holds |
|---|---|
| `functions/shared/clickGames/clickGameRules.mjs` | game names, tries, points, set sizes, seconds, teacher settings |
| `functions/shared/clickGames/clickGameAttempts.mjs` | marking a try once, progress, the report |
| `functions/shared/clickGames/moveItItems.mjs` | wraps the Geometry lane's question maker; names slips |
| `functions/shared/clickGames/turnToItItems.mjs` | makes, sends and marks circle items |
| `functions/shared/clickGames/slideTangentItems.mjs` | makes, sends and marks tangent items |
| `functions/liveChallengeClickGames.js` | the three server functions below |
| `src/components/liveChallenge/ClickGameRound.jsx` | the student's round: bar, clock, Check, messages |
| `src/components/liveChallenge/MoveItBoard.jsx`, `TurnToItBoard.jsx`, `SlideTangentBoard.jsx` | one picture each |
| `src/components/liveChallenge/ClickGameSetup.jsx`, `ClickGameHost.jsx`, `ClickGameReplay.jsx` | setup, projector, replay |
| `src/platform/liveChallenge/clickGameService.js`, `clickGameSession.js` | calls to the server; the round on the student's computer |

**New server functions:** `getClickGameRound`, `submitClickGameAttempts`, `previewClickGame` (for "Try it yourself first").

## Existing files touched

| File | Change |
|---|---|
| `functions/shared/liveChallengeModes.mjs` | register three modes, only with the switch on |
| `functions/liveChallengeFunctions.js` | one row in the table of question makers; the report; the course a room may have |
| `functions/index.js` | load the new functions file |
| `functions/shared/liveChallengeSwitches.mjs` | the new switch. **Not on main yet:** the careful clock patch adds this file |
| `vite.config.js` | the switch's value for the build |
| `src/platform/liveChallenge/challengeShellModel.js`, `challengeReplayModel.js` | the games' names and words |
| `src/components/liveChallenge/LiveChallengeStudent.jsx`, `ChallengeStudentShell.jsx` | open the new round when needed |
| `src/components/liveChallenge/LiveChallengeTeacher.jsx` | offer the games, and **list Geometry, Precalculus and Calculus classes** (class list: integrator's go-ahead) |
| `src/components/liveChallenge/LiveChallengeArenaProjector.jsx` | show the new open and closed views |
| `functions/shared/liveChallengeClassMemory.mjs` | "Last time" for these games. Can wait |
| Test lists of server functions: `tests/integration/callableIsolation/`, `tests/platform/districtRequestCoverage.test.mjs`, `tests/platform/tenancy/tenancyInventory.mjs`, `tests/browser/emulator/liveChallengeBridgeService.js` | add the three functions |

- **Firestore rules and indexes:** I expect no change, because these games use the room records that exist. I read the rules but did not run them.
- **Class course:** the console lists only Algebra I and II, and the server treats any other course as Algebra I (`challengeCourseId`). LC-9 covers opening it.
- **Calculus is not a course the platform knows.** Geometry and Precalculus are listed as planned. Calculus must be added before a Calculus class can exist.

## Beside the other work

| Work in flight | Does it collide? |
|---|---|
| **LIVE-CHALLENGE-LEVEL-NOT-ASKED** | No. It changes how a *bank* question's version is drawn, and `liveChallengeDraw.mjs` is its new file. These games never draw from the bank. Both touch `liveChallengeFunctions.js`, in different places |
| **Careful clock** (`LIVE_CHALLENGE_CAREFUL_CLOCK`) | No. It times bank questions. These games time their own sets by the same "twice careful" rule, whether it is on or off. The switch file is shared, so this builds after it |
| **Fair guessing** (step 2) | Same rule, two tries and half. These games always play by it. Build after it, to share its code for points |
| **Shapes on the plane** (`GEOMETRY-A` and `A2`) | Move It uses its question maker. In a scratch copy that maker ran with the `NEW_COURSES` switch off, so Move It can have its own switch |
| **Tools think tank** | Its concepts 8, 9 and 11 are longer lesson tools with the same mathematics. They can share the drawing and the item makers. Neither waits for the other |
| **Chromebook research** | Each picture has under 100 marks, so plain SVG, no library and no 3D |

## The questions: made, not written

**The banks do not hold them.** The new-courses lane found no Geometry or Precalculus questions, and there is no Calculus bank. None is needed:

| Game | Different items the maker can give | State |
|---|---|---|
| Move It | 2,994 or more different items in 3,000 tries, at each level | Written, on the new-courses branch. Its audit was not finished when I read it |
| Turn To It | 24 places with many names each; 27 different answer sets for equations | To write. I listed every answer set in scratch, and all land on the 24 places |
| Slide the Tangent | about 11,000 slope items, 6,500 find-the-point items, 700 average-slope items | To write. Counted in scratch from 2,186 curves that fit the grid |

**What people do:** a Geometry, a Precalculus and a Calculus teacher each play 20 items a level (60 a game) and mark any they would not give. The 15 or so slip sentences need a teacher's eye too.

## Cost to the first page

**It must be zero, and three things decide it.**

1. **The calls to the server go in a new file.** Every student's first page already loads `liveChallengeService.js` (`src/App.jsx:338`, through `useLiveChallengeInvite.js:9`). Adding to it would add to every student's first page.
2. **The list of modes** is loaded only by Live Challenge screens today, which open on demand. It must stay so.
3. **Each picture loads only for its own game.**

With the switch off, the site must be main's byte for byte. This is read from the code. **I did not build or measure it.** The builder measures by content, with the lanes' `compare.mjs`.

---

# 4. What to build, in order

One switch: `LIVE_CHALLENGE_CLICK_GAMES`, off. "Days" are a build lane's working days. I base them on 22 December, when lanes wrote and tested the clock and guessing repairs, and the two Shapes on the plane patches, within a day each. Audits, your yes and class trials are on top.

| Step | What | Days | Waits on |
|---|---|---|---|
| **1** | **Smallest first slice:** Move It, one level at a time, one round. The student's screen, server marking, today's results page | 2 | Clock and guessing repairs, and `GEOMETRY-A2`, on main |
| 2 | Move It whole: mixed set, slips named, setup, projector, replay, report | 1.5 | Step 1 |
| 3 | Turn To It | 1.5 | Step 2 |
| 4 | Slide the Tangent | 1.5 | Step 2; Calculus as a course |
| 5 | A class of 30 played by robots against a local server; guesser test; keyboard-only runs at 1366 by 768 | 1 | Each game, before its switch |
| 6 | Move It's mirror line | 0.5 | Step 2 |

About 8 days in all. **Step 1 is enough to learn whether waiting for the server feels quick on a real Chromebook.** If it does not, we should know before building the other two.

For a visitor from another district, steps 1 and 2 are the ones that matter. LC-20 already names Move It as the third thing to show.

---

# 5. What I would not build

| Idea | Why not |
|---|---|
| Sweeping an angle or a slope by dragging | Hard on a trackpad, and it rewards steady hands. A click does the same |
| Shading a region | It suits Algebra (LC-8's Shade It). For area under a curve, a shaded picture shows no computing |
| Typing f′(x), or typing an angle | It needs the keyboard, and a reader for typed trig |
| Labeling all 24 places | It turns the game into multiple choice |
| "Close enough" marking for clicks | Two students a pixel apart could get different marks. Snapping is fair |
| A tick or cross on each click | Students would click until it turns green |
| A live race on the projector | You decided the board holds still while a round is open. "Live race" is a later setting |
| A rush version now | It has no extra time (LC-7), and it rewards speed. Add it later if teachers ask |
| 3D shapes, or proofs | 3D is slow to read in a race. Proof Order needs a bank a teacher has checked |
| Mastery evidence from these games | A set with retries is not one clean answer. Graph the Line's evidence is also off |

## Questions for you

| # | Question | I recommend |
|---|---|---|
| CC-1 | Are these the three: Move It, Turn To It, Slide the Tangent? | **Yes** |
| CC-2 | In Turn To It, may solving an equation replace "mark the height" from LC-8? | **Yes.** The height can be read off the picture |
| CC-3 | Should a round be a set to finish, not "as many as you can"? | **Yes.** It is fair to extra time, and guessing fast gains nothing |
| CC-4 | If a student marks one of two solutions, is that a miss? | **Yes,** but the message says "There is another", and the second try earns half |
| CC-5 | May Geometry classes be listed in Live Challenge when Move It is ready, even if grades 6 to 8 are not open yet? | **Yes, for Move It only.** LC-9 put grades 6 to 8 first |
| CC-6 | Who checks the mathematics: 60 items a game, and the slip sentences? | **One teacher for each course,** before its switch goes on |

None of these is a yes to build, merge or turn anything on.

## How sure I am

- **Sure:** how rounds, tries, extra time and marking work today, read in main's code. Every answer in the worked rounds was worked out, and the harder ones checked with exact fractions in scratch.
- **Fairly sure:** the file list. A builder may find one or two more test lists.
- **Estimates:** careful times, clocks and days.
- **Not done:** no build, no browser run of the product, no test on a real Chromebook, and no student or teacher has seen this.
