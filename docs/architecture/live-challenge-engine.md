# Live Challenge engine and rewards foundation

One engine runs every Live Challenge game mode, and one rewards system turns a
finished match into Class Points and item rewards. This document is the map:
what each piece owns, the contracts between them, where idempotency is
enforced, how to add a game mode, and what later work must not change.

Code lives in `functions/shared/*.mjs` (pure modules shared by Cloud Functions,
the teacher projector and the student device) and in the Live Challenge block
of `functions/index.js` (the callables that apply them inside Firestore
transactions).

```
GAME PERFORMANCE ──► ROUND RESULT ──► MATCH RESULT ──► REWARD RULES ──► LEDGER / GRANTS
 (receipts, per       (ranked once      (written once     (pure: who        (delivered once
  attempt)             at round close)   at finish)        earned what)      per award id)
```

Game score is not a reward and is not a grade. The scoreboard never reads the
rewards ledger, and reward rules never read the scoreboard: they read the
durable match result.

---

## 1. Module map

| Module | Owns | Pure? |
| --- | --- | --- |
| `liveChallengeLifecycle.mjs` | session status, round state, derived match state, the command planner | yes |
| `liveChallengeTimer.mjs` | the round clock as data: build, read back, phase, remaining/elapsed, compress, pause/resume, close readiness, arrival window | yes |
| `liveChallengeRanking.mjs` | deterministic ranking with shared ranks for ties; placement points | yes |
| `liveChallengeResponses.mjs` | question specs, attempts vs completion, round progress summaries | yes |
| `liveChallengeScoring.mjs` | scoring strategies and their registry | yes |
| `liveChallengeModes.mjs` | game modes, round structures, and their registry | yes |
| `liveChallengeResults.mjs` | round results, match results, standings | yes |
| `liveChallengeRewardRules.mjs` | reward policies, criteria, award identity | yes |
| `rewardGrants.mjs` | reward definitions; grant documents and their lifecycle transitions | yes |
| `rewardGrantStore.mjs` | applying a grant transition atomically; lazy expiry (`persistExpiredGrants`) | server |
| `liveChallengeClassPoints.mjs` | staging and delivering awards (ledger credits, grants) | server |
| `liveChallenge.mjs` | the mature per-response scorer, receipts, leaderboard, tallies (pre-engine; still authoritative for Accuracy First arithmetic) | yes |
| `liveChallengeParity.mjs` | client clock calibration, round phases, snapshot acceptance | yes |
| `graphFeature*.mjs` | Graph Feature Rush: exact graph math, the generator, hit testing, attempt rules (see `graph-feature-rush.md`) | yes |
| `inequality*.mjs` | Inequality Graphing Rush: generated inequalities with exact answers, settings, hints and the round's guide; played on Graph Feature Rush's attempts and screens (see `inequality-rush.md`) | yes |
| `systems*.mjs` | Systems of Equations Rush: two lines on every graph — settings, words and the round's guide (`systemsRush.mjs`, `systemsReading.mjs`, shared) and the exact generator (`systemsGenerator.mjs`, server only); played on Graph Feature Rush's attempts and screens (see `systems-rush.md`) | yes |
| `numberLineSets.mjs` | sets on a number line and the tap model that draws them: Graph Feature Rush's domains and ranges, every inequality's answer | yes |
| `seededRandom.mjs` | the integer-only seeded random source generated questions are rebuilt from (Graph Feature Rush, Inequality Graphing Rush, Systems of Equations Rush and Graph the Line) | yes |
| `lineGraph*.mjs` | Graph the Line — three modes (Classic, Sprint, Rush), offered to every teacher since its class-scale certification: exact lines, how equations are written and read, the generator, auto-check grading and hints, the attempt pipeline (see `graph-the-line.md`) | yes |
| `liveChallengePresence.mjs` | the heartbeat a game screen's clock calibration writes: quality, recent sessions (devices), reconnects | yes |

`functions/index.js` loads the pure modules once through `liveChallengeEngine()`.

The screens around a game — the host console, the projector and a student's
device, for every mode — are the **shell**, with its own client-side models:
see `live-challenge-shell.md`.

---

## 2. Lifecycle

### Persisted state

A room is described by **two persisted fields and one clock**:

| Field | Values | Meaning |
| --- | --- | --- |
| `status` | `lobby` → `running` → `finished` \| `cancelled` | the session |
| `roundState` | `open` → `closed` (only while running) | the current round |
| `startsAt` / `endsAt` | timestamps | the round clock (section 4) |

Plus the round identity: `currentRound` (index), `roundVersion` (increments on
every round opening) and `roundToken` (random per opening). A submission or a
round command names the identity it acted on.

Rooms created before `roundState` existed read as: running with
`currentRound >= 0` means the round is open (`roomRoundState`).

### Derived state

Screens render from `deriveMatchState(room, now)`, never from a stored flag
that could disagree with the fields above:

```
lobby ──start──► countdown ──(clock)──► roundActive ──(deadline)──► roundLocked
                     ▲                      │  ▲                         │
                     │                  pause  resume                closeRound
                     │                      ▼  │                         ▼
                     │                   roundPaused               roundResults
                     └────────────────────advance (next round)───────────┘
roundResults/any open state ──finish──► completed        any non-terminal ──cancel──► cancelled
```

`countdown`, `roundActive` and `roundLocked` are the same persisted state
(`running` + `open`) at different instants: the clock moves the room between
them with no write.

### Commands

`planLifecycleCommand({ command, room, expected, joinedCount, completedCount, nowMs, force })`
is pure. It answers one of:

- **apply** — do it (with details: `nextRoundIndex`, `closeCurrentRound`, …)
- **alreadyApplied** — the effect the caller asked for is already true. This is
  a **success**, not an error. A double click, a retried request or a second
  teacher tab gets this answer.
- **reject** — with a code from `LIFECYCLE_REJECTION` and a message for the
  teacher.

Every callable runs the plan **inside the Firestore transaction that read the
room**, then applies it in the same transaction:

| Callable | Command | Notes |
| --- | --- | --- |
| `startLiveChallenge` | `start` | needs ≥ 1 joined player; opens round 0 atomically |
| `closeLiveChallengeRound` | `closeRound` | ranks and persists the round; `force` is a host override |
| `advanceLiveChallenge` | `advance` | closes an open round if ready, then opens the next round or finalizes |
| `finishLiveChallenge` | `finish` | closes an open round, finalizes |
| `cancelLiveChallenge` | `cancel` | finalizes as cancelled |
| `joinLiveChallenge` | `join` | rejected once terminal |
| `submitLiveChallengeResponse` | `submit` | stale round, version or token → rejected |

The legal transitions are data (`LIFECYCLE_TRANSITIONS`); tests check the
planner against the table so the two cannot drift.

**Terminal states are terminal.** No command moves a room out of `finished` or
`cancelled`. (A finished match used to be relabelled `cancelled` after its
rewards and credit had been issued.)

**Round commands carry the round they are about.** `advance` and `closeRound`
accept `expectedRoundIndex` / `expectedRoundVersion`. An expectation for an
earlier round or version means the command already happened →
`alreadyApplied`. The teacher console always sends the round on screen, so two
presses of Next Round open one round, never two.

**The room answers first.** A round command plans from the room before it
requires the private state. A Next Round press that raced Finish is told the
match is finished (`alreadyApplied`) even after the finished match's effects
deleted its private state.

**Joining mid-match** records `joinedAtRound` once (`joinRoundFor`): the round
still open, or the next one when the current round has already closed. A
rejoin keeps the recorded round. Warm-Up credit and the Finisher reward measure
a student against the rounds from there on.

**A round ended in its 3-2-1 was never played.** `finish` closes an open
round only if it has started (`openRoundStartedAt`); ended during its
countdown, the round is neither ranked nor counted, and the match result's
`playedRoundCount` (`playedRoundCountAt`) leaves it out — so Warm-Up credit
and the Finisher reward are never measured against a round nobody could
answer.

**One lobby per teacher, even from two tabs.** `createLiveChallenge` claims
the teacher's active-room pointer in a transaction before it writes players
or invites. The tab that loses the race retires its own room (cancelled,
private state deleted) and is told which room is live; a players or invites
write that fails releases the pointer and retires the room the same way.

**Readiness** — a round may close when every joined player has completed it,
or its authoritative deadline has passed (`roundReadyToClose`). Zero of zero is
not "everyone finished"; a paused clock does not expire; an open-ended Pace Race
round never closes merely because it has no deadline.

---

## 3. Game modes

A mode is a **declaration** the engine reads, registered in
`liveChallengeModes.mjs`:

```js
defineChallengeMode({
  id: 'standard',                         // permanent; stored on rooms
  label: 'Standard Challenge',
  projectorLabel: 'Live Challenge',
  roundStructure: ROUND_STRUCTURE.SYNCHRONIZED_QUESTION,
  questionSource: QUESTION_SOURCE.SECURE_BANK,  // which planner draws questions
  questionSpec: { completionRule: 'singleResponse', targetCount: 1 },
  defaultScoringStrategy: 'accuracyFirst',
  scoringStrategies: ['accuracyFirst', 'grandPrix', 'correctCount'],
  capabilities: { secondChance, progressMilestones, paceTiming, closingThreshold, dryRun, warmupLink },
  normalizeConfig: (raw) => ({ questionStyle, ... }),   // the mode's teacher settings
  // Optional:
  questionIssue: QUESTION_ISSUE.SHARED,   // or PER_PLAYER: each player has their own questions
  roundLimits: { minRounds, maxRounds, defaultRounds, minSeconds, maxSeconds, defaultSeconds },
  scoringDefaults: { grandPrix: { placementCurve: 'field' } },
})
```

| Part | What it decides |
| --- | --- |
| `roundStructure` | how many questions a round holds, how a player's round is measured (`performance`) and ranked (`ranking`) |
| `questionSource` | which question planner draws the round's questions (`LIVE_CHALLENGE_QUESTION_PLANNERS` in `functions/index.js`: `plan` for a room or dry run, `swap` for a dry-run swap) |
| `questionSpec` | completion rule and target count per question (section 5) |
| `scoringStrategies` | the strategies a room of this mode may use; anything else resolves to the default |
| `capabilities` | engine features the mode opts into, read where they apply (e.g. `progressMilestones` gates the Solver Race progress callable; `warmupLink` whether a room may be an assignment's Warm-Up; `extraTimeAfterBuzzer` whether a question-set race gives a student with extended time their extra time after the buzzer, §16) |
| `normalizeConfig` | validates the mode's own create settings |
| `questionIssue` | `shared` (everyone answers the round's question) or `perPlayer` (each player's questions are their own; a round's question specs are read from that player's receipts, `questionSpecsFromReceipts`) |
| `roundLimits` | the round count and seconds a room of the mode may be created with (`normalizeModeRoundCount/Seconds`); the classic defaults otherwise |
| `scoringDefaults` | per-strategy config defaults applied before the request's own (`modeScoringConfig`) |

Round structures:

- **synchronizedQuestion** — everyone answers the same single question; one
  graded response each. Ranked by score fraction, then (correct answers only)
  completion time. Standard and Solver Race.
- **questionSet** — several questions per round against the round clock; a
  player may not finish them all. Ranked by completed work (targets found count
  fractionally), then accuracy. Equal on both is a tie: time never breaks one.
  Built for multi-target modes such as Graph Feature Rush.

`getChallengeMode(id)` resolves an unknown or missing id to Standard, so rooms
created before modes existed keep working.

### Adding a game mode

1. If a new question source is needed, add a planner to
   `LIVE_CHALLENGE_QUESTION_PLANNERS` (`plan` returning
   `{ candidateCount, selected, roundQuestions, seed }`, and `swap`). A planner
   may also return `roomFields` (public room settings) and `privateFields`
   (server-only state, such as a seed), and may define `openRound` to build a
   round's opening itself instead of drawing a bank question.
2. Declare the mode with `defineChallengeMode` and register it in the mode
   registry. Start with `teacherSelectable: false` until it ships.
3. Pick a round structure and question spec. A multi-target question is
   `{ completionRule: 'allTargets', targetCount: n }`; the server records each
   target attempt as a receipt with `receiptKind: 'targetAttempt'` and a
   `targetId`, and `planAttempt` rejects a duplicate target.
4. List the scoring strategies it supports.
5. Add the mode to the teacher create panel (and its labels to the projector
   model if the registry's `projectorLabel` is not enough).
6. Tests: a pure test that ranks a round of the new structure, and an
   integration test that plays one round through the callables.

`tests/platform/liveChallengeEngineModes.test.mjs` declares a Feature-Rush-
shaped mode exactly this way, and Graph Feature Rush (`graph-feature-rush.md`)
is the first registered mode built on the question-set structure.

---

## 4. The round timer

The clock is **data the server owns**: `startsAt` and `endsAt`. Every screen
derives what it shows from those timestamps and its calibrated view of server
time, so a refresh, a sleeping Chromebook or a reconnect catches up to the real
deadline. There is no countdown to restart.

- `buildRoundTimer({ nowMs, syncLeadMs, durationMs })` — a round starts in the
  future so every device can synchronize: `ROUND_SYNC_LEAD_MS` by default, and
  `ROUND_COUNTDOWN_LEAD_MS` (3.5 s) for every round the lifecycle opens, so
  each screen shows the same 3-2-1 off `startsAt` before anyone can answer.
  Everything counts from `startsAt`, so the lead never shortens a round.
  `durationMs: null` is an open-ended Pace Race round.
- `timerFromRoom(room)` — reads it back; only `timingMode: 'pace'` is
  open-ended by design.
- `compressTimer` — the closing threshold; only ever brings a deadline closer.
  It is applied once per round by a single conditional write (a precondition
  on the room's update time), checked only while it can still apply
  (`roundCompressionMayApply`: threshold on, not already closing and, for a
  timed round, the deadline more than 5 s away); a class answering at once
  used to queue every answer behind a room transaction.
- `pauseTimer` / `resumeTimer` — modelled, not yet wired to a control. Resuming
  shifts **both** timestamps by the paused duration, so everything that computes
  elapsed time as `now − startsAt` (speed scoring included) excludes the pause
  without knowing pauses exist.
- `timerAcceptsArrival(timer, arrivedAtMs)` — whether a response belongs to the
  round: after the start, before the deadline plus the bounded transport grace
  (`SUBMISSION_ARRIVAL_GRACE_MS`). A paused round accepts nothing; a timed round
  with no deadline is a broken timeline and accepts nothing.

---

## 5. Questions, attempts and completion

`liveChallengeResponses.mjs` separates four things that the first Live
Challenge treated as one:

| Concept | Is | Stored as |
| --- | --- | --- |
| question spec | what a round asks: questions, targets per question, completion rule | the mode |
| attempt | one graded interaction | a receipt in `submissionReceipts`, keyed by its id |
| completion | whether a question is done | **derived** from its attempts by the rule |
| score | points | decided by the scoring strategy |

Completion rules: `singleResponse` (the first graded response completes it,
right or wrong — the classic round), `correctResponse` (keep answering until
correct), `allTargets` (every target must be found; wrong attempts count but do
not complete it).

**The receipt log is the source of truth.** The attempt id (the client's
`submissionId`) is the receipt key, written in the same transaction that scores
it, so a retried submission is a **replay** of its receipt, never a second
attempt. An id is `[A-Za-z0-9_-]{1,100}` (a UUID's alphabet), so it can never
be a server receipt's key. Score-only receipts (Solver Race productive-speed
milestones, `receiptKind: 'productiveSpeedMilestone'`, keyed
`milestone:{version}:{depth}`) carry points but are never attempts, and a
milestone never overwrites a receipt already there. Progress reports
(`reportLiveChallengeProgress`) are not recorded until the round has started.

A **forfeit** receipt (`forfeit: true`) gives a question up: it completes the
question, not correctly, keeping any targets already found. Each attempt on a
multi-target question records its `targetCount`, so a per-player round's
question specs are rebuilt from the log alone. An attempt may also record
`roundQuestionCount` — the round's own length when a room chooses it (a
Graph the Line Sprint of 5–20, in a mode that declares only the longest) —
and the round's specs are then that long, so a student who has worked
through it is finished. Round score totals are kept in
**exact score units** (`SCORE_UNIT`, the least common multiple of 1–20 target
counts), so equal work compares equal whatever order fractions were added in.
A round holds at most `MAX_QUESTIONS_PER_ROUND` (150) questions. A
question-set round's **work score** is completed work less 1/20 of a question
per wrong attempt, never below zero (`questionSetWorkScore`).

---

## 6. Scoring strategies

A strategy (`liveChallengeScoring.mjs`) owns exactly three decisions:

```js
defineScoringStrategy({
  id, label, description,
  accumulation: 'perResponse' | 'perRound',
  normalizeConfig(raw) → config,
  scoreResponse(input) → { basePoints, speedBonus, legacySpeedBonus, speedTier, streakBonus,
                           comebackBonus, recoveryPoints, pointsAwarded, newStreak,
                           secondChance, matchPointsDelta },
  matchPointsForPlacement({ rank, participated, performance }, config) → integer,
  matchRanking: { metrics: [{ key, direction }] },
})
```

| Strategy | Accumulation | Match total |
| --- | --- | --- |
| `accuracyFirst` (default) | per response | the sum of response points: 1,000 for correctness, bounded speed, streak and comeback bonuses, second-chance recovery shares. Unchanged arithmetic. |
| `grandPrix` | per round | round performance → round rank → placement points → championship total. `placementCurve: 'table'` (default): `[15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]`, 1 beyond the table. `'field'` (Graph Feature Rush): sized to the class — a straight line from 11 at the top down to 3 for last, plus a one-point winner's bonus that makes 1st worth 12 (`fieldPlacementPoints`). Either way 0 for no credit, and ties share a place's points. No streak/comeback carry-over between rounds. Ranked by match points, then round wins, then raw score. |
| `correctCount` | per response | one point per fully correct response (or completed multi-target question, via the `scoreTargetAttempt` hook); ties by match accuracy, then rounds answered |

**Speed influence is native.** The teacher's speed setting (0–50%) is applied by
the strategy at submit time with the exact arithmetic the retired post-hoc
wrapper used (`scaleLegacySpeedPoints`), including Solver Race milestone speed —
so "Off" pays no speed anywhere. The legacy experience trigger
(`adjustLiveChallengeExperienceScore`) is retired from `functions/entry.js`
(LC23; the deploy note is in section 14). Every submission still marks its
round (`experienceSpeedAdjustedRound`), which the trigger, if it is still
deployed, reads to return before touching it.

A **per-round** strategy changes the match total only when a round closes:
`playerTotalsAfterRound` records the placement under `roundPlacements[round]`,
so a retried close cannot pay a round twice, and the displayed `score` becomes
the championship total. A **round win** is first place *with credit*
(`roundWon`): when nobody earns anything every player ties for first, and that
round is no one's win and no one's placement (`lastRoundRank: null`). Leaderboards use `leaderboardOptionsFor(strategy)`:
in-progress provisional points appear only on per-response boards.

---

## 7. Ranking

One implementation (`rankEntries`) ranks the live board, a round, the final
standings, and any reward rule that asks "who finished first":

- A ranking is a list of metrics with directions; the first metric that differs
  decides.
- Players equal on **every** metric are tied and **share a rank** (1, 2, 2, 4).
  A tie is never broken by name, device, arrival order or chance.
- Tied players are *displayed* in a stable order — display name
  (case-insensitive, then exact), then participant id — compared by code point,
  never `localeCompare`. That affects `position`, never `rank`.
- A missing or non-numeric metric is the worst value for its direction.
- The output is identical for any input order.

Placement points for a tie are the points of the shared rank: two players tied
for second both earn second's points; the next player earns fourth's.

---

## 8. Results

### Round result

Written once, in the transaction that closes the round:

- `liveChallengePrivate/{roomId}/rounds/{round}` — named standings with each
  player's round metrics, rank, round points and the match points the strategy
  awarded.
- `liveChallengeRooms/{roomId}/hostRounds/{round}` — the **anonymous** whole
  table (`publicRoundSummary`: player key, alias, rank, points — no student
  id; for a question-set round also `completed` and `accuracyPercent`), read
  by the room's teacher only (the console and the projector it drives).
- `liveChallengeRooms/{roomId}/rounds/{round}` — the **class's** copy
  (`classRoundSummary`, `visibility: 'class'`), read by the room's audience:
  only the rows the public rule shows everyone
  (`liveChallengePrivacy.classStandingsRows`) of the round's table — ranked
  for display (`roundTableRows`) — and of the standings after it, with how
  many played and where each list's last group starts (`tableLastRank`,
  `standingsLastRank`). Nobody else's place.
- `liveChallengeRooms/{roomId}/playerSummaries/{studentId}` — each joined
  student's **own** entry for the round (`liveChallengePlayerSummary.mjs`):
  their place on the table, what they did, and their standing in the match
  after it; at the finish, their final place. Read by that student and the
  room's teacher.

The whole copy also carries `standingsAfterRound`
  (`matchStandingsAfterRound`): the match standings ranked from the totals the
  same transaction wrote — the final result's own ranking — so a results
  screen reads the round and the standings it left from one document, and
  movement compares two standings the engine wrote. The last round's are the
  final standings.
- For a question-set round, each joined player's public row gets `lastRound`
  (their rank in the round's field, `fieldSize`, completed work, accuracy and
  the points it earned) in the same transaction — what their round-results
  screen shows, also after a refresh.

### Match result

`liveChallengeMatchResults/{roomId}`, written once, in the same transaction
that makes the room terminal (`buildMatchResult`). It carries everything every
downstream consumer needs — mode and strategy, class and assignment, scheduled
and **played** round counts, question ids and standards, second-chance map,
eligible/played counts, and ranked standings (absent players last with
`rank: null`) with each student's answered/missed rounds and per-round outcomes —
plus `studentIds`, the room's reward policy, and the finalization bookkeeping.

Server-only: no client may read or write it (`firestore.rules`).

### Finalization effects

After the terminal transaction commits, `runLiveChallengeFinalizationEffects`
runs each effect **from the match result**, never from private game state:

| Effect | Writes |
| --- | --- |
| `report` | `liveChallengeReports/{roomId}` |
| `classMemory` | `liveChallengeClassMemory/{classId}__{game}` — a finished game's record for its class's next setup (below): the two rushes, Graph the Line and Solver Race; finished matches only, and a no-op for Standard Challenge |
| `invites` | invite status — only invites that still point at this room |
| `warmupCredit` | the assignment's participation/accuracy credit, measured against rounds actually played |
| `evidence` | mastery evidence (weight 0.7, replays excluded); a line game's by its own rules — each line's first try, per item type, from each standing's `lineGraphEvidence` (`lineGraphEvidence.mjs`, `graph-the-line.md` §11) — only while the owner's switch `platformFlags/liveChallengeEvidence` has `lineGraph: true` (off) |
| `rewards` | reward delivery (section 9); finished matches only |
| `privateCleanup` | deletes `liveChallengePrivate/{roomId}` — last, once every other effect has settled, or on the last attempt |

**Class memory** (`liveChallengeClassMemory.mjs`). A finished Graph Feature
Rush, Inequality Graphing Rush, Systems of Equations Rush, Graph the Line or
Solver Race game leaves its
class one record per game: when it was played, the settings it was created
with (read from the room), and how the class did — accuracy, completed per
student, the weakest feature, kind or form (the report's hardest row). No
student is named. Each is read from the game's own report, built from the
match result as the teacher's is: a rush's, Graph the Line's (its forms
hardest first) or the classic one (Solver Race: the class's accuracy over
every answer, and rounds solved; its rounds record no standard, so it has no
weakest row). The next setup of that game for that class opens with a card —
"Period 5 last played this on Oct 28 at Standard, 3 × 60 s, 86% accuracy →
try Challenge." — and two buttons, **Use last settings** and **Use
suggestion**. The suggestion is worked out when the card is shown: 85% or
higher steps up a difficulty (at the top, a shorter clock); 65% to 85%
repeats; below 65% steps down (at the bottom, or where the easier difficulty
cannot play the settings, it drops the weakest feature; failing that, a longer
clock). Every suggestion passes the game's own settings rule. Graph the Line
keeps one memory for its three formats and remembers the format ("at
Standard, Sprint, 2 × 180 s"); its clock moves among the format's own
choices, and it drops its weakest form. Solver Race steps along its bands
(Ramp Up climbs from Foundation to Challenge, so a step up from it is
Challenge and a step down Foundation), keeps the teacher's focus, and has no
clock to change in a Pace Race; its card restores the focus, band, rounds,
clock, timing and scoring, and leaves speed, Second Chance and the closing
threshold as the console has them. **Standard Challenge has none** (N80): it
has no easier or harder setting to step to, its clock is no ladder (the
server fits each round's length to its question, and only a round of 90 s or
more lets a DOK 3 question in, `liveChallengeDifficulty.mjs`, so a longer
clock can bring harder questions), and its weakest standard on a mixed review
rests on one or two questions. A late or repeated run for an older game never
replaces a newer memory.

Each effect is idempotent. Outcomes are merged into `effects` in a transaction
where `done` always wins. A failure is logged and left for the scheduled sweep
(`retryLiveChallengeAchievementJobs`, every 15 minutes), which re-runs pending
effects for results more than two minutes old. A crash between the terminal
transaction and the effects therefore loses nothing.

The sweep gives up after `LIVE_CHALLENGE_EFFECT_MAX_ATTEMPTS` (10) runs
(`finalizationEffectsState`): whatever is still unsettled, the private-state
cleanup included, is recorded as `effectsAbandoned` and logged, so one broken
match cannot hold one of the sweep's slots forever.

---

## 9. Rewards

### Definitions and instances

- **Currency** — Class Points. An immutable ledger transaction per change plus
  an account projection (`classPoints.mjs`). Unchanged.
- **Items** — a Practice Pass, a badge. Each held item is its own **grant**
  document, `rewardGrants/{grantId}`, with a lifecycle:

```
available ──redeem──► redeemed      (used against a named target; terminal)
available ──revoke──► revoked       (teacher/admin reversal, with a reason; terminal)
available ──expire──► expired       (past expiresAt; terminal)
```

Terminal states never change. A transition never deletes anything: it sets the
new status, records who/when/why/against-what, and appends to `history`. A
retried transition with the same intent is `alreadyApplied`, not a second use.
An available grant past `expiresAt` already reads as expired
(`effectiveGrantStatus`); recording that is housekeeping the server paths that
hold a student's grants do lazily (`grantsDueToExpire`,
`persistExpiredGrants`; `rewards.md` section 2).
`transitionRewardGrant(db, grantId, transition)` (`rewardGrantStore.mjs`)
applies a transition atomically; a teacher's "take back" and a student's use
apply theirs inside their own transactions (`rewardActionStore.mjs`).

### Rules

A room's **reward policy** (validated at create, stored privately, copied onto
the match result) is a list of rules:

```js
{ ruleId: 'topFinish', ruleVersion: 1,
  criterion: { kind: 'placement', maxRank: 1, minRoundsAnswered: 1 },
  reward: { kind: 'grant', rewardCode: 'practicePass', expiresInDays: 14 } }
```

Criteria: `participation`, `accuracy`, `comeback`, `placement`. Rewards:
`classPoints` (1–10 per rule) or `grant` (a grantable item). Limits: 8 rules, 3
item rules, 20 Class Points per student per match, 365-day expiry. A missing
policy is the **default policy**, which is exactly the original achievements:
Finisher +2, Strong Accuracy +3, Comeback +2, under their original rule ids.

Rules read **standings from the match result** — never score, speed bonus,
streak or the live board. Placement is decided by rank, so tied winners both
finish first. Participation (Finisher) measures a student against the rounds
the match actually played (`rewardContextFor`: the smaller of scheduled and
played), so a game the teacher ends after five of ten rounds still rewards
the students who answered all five; the reward diagnostics use the same
facts (`participationFacts`).

### Delivery and identity

Every award has a deterministic identity: `liveChallenge ␀ roomId ␀ studentId ␀ ruleId`.

- A Class Points award is the ledger transaction
  `lca_<sha256(roomId␀studentId␀ruleId)[0:32]>` — the id the achievements have
  always used, so an award staged by earlier code and the same award now are
  one transaction.
- An item award is the grant `lcg_<sha256(identity)[0:40]>`.

Delivery (`processLiveChallengeMatchRewards`):

1. **Stage** — evaluate the policy and merge the planned awards into
   `liveChallengeAchievementJobs/{roomId}` inside a transaction. Re-staging
   never resets a delivered, skipped or failed award.
2. **Execute** — deliver each undelivered award in its **own** transaction that
   returns early if the award's document exists, re-checks the roster (class of
   record, not archived, the student still in it), and writes the credit or the
   grant. Any number of concurrent executors deliver each award once.
3. A failed roster check is recorded as `skipped` (a business outcome), never
   retried. A transient error is retried up to `MAX_AWARD_ATTEMPTS`, then
   recorded `failed`.

A job is `pending` while any award is undelivered, and only pending jobs are
retried (`RETRYABLE_JOB_STATUSES`). Once every award is processed the job is
`completed`, or `completed_with_failures` when one failed for good, and it
leaves the sweep's query. `partially_failed`, which the earlier implementation
wrote for a job with undelivered awards, is still retried and is relabelled on
its first run. An executor never writes back a job that was deleted while it
ran (permanent student deletion removes a job whose every award was that
student's).

---

## 10. Idempotency, in one table

| Hazard | Guard |
| --- | --- |
| two Start / Next Round / Finish presses | lifecycle plan inside the transaction; `alreadyApplied` |
| a late or repeated round command | `expectedRoundIndex` / `expectedRoundVersion` |
| a retried submission | receipt keyed by `submissionId` → replay |
| a submission id shaped like a server receipt key | ids are `[A-Za-z0-9_-]{1,100}`; a milestone never overwrites a receipt |
| two lobby creates at once (two tabs) | pointer claimed in a transaction before players and invites; the losing room is retired |
| a class answering at once past the closing threshold | one conditional write per round; the rest find it closing and skip |
| a second answer to a classic round | `planAttempt` → completed question rejects |
| a submission into a stale round | lifecycle `submit` checks round index, version and token |
| a retried round close | `roundState: closed`; per-round totals keyed by round |
| a retried or concurrent finalization | terminal status + one match result per room; `finalizationId` |
| an effect run twice | each effect idempotent; `done` wins the merge |
| a reward delivered twice | deterministic award id; existence check in the delivering transaction |
| re-staging rewards | merge keeps processed awards processed |
| a grant used twice | `transitionRewardGrant` plans and writes in one transaction |
| a reconnect | `joinLiveChallenge` merges into the existing player: same key, score and join round |
| several host screens closing the same round on time | the close is round-scoped and idempotent: the first closes it, the rest get `alreadyApplied` |
| Play Again | always a new room id: new receipts, rounds, tokens, match result and award identities |

---

## 11. Clients

The host console, the projector and the student screens are described in
`live-challenge-shell.md`: the derived stages, the countdown, round pacing,
score presentation, the results moment, the roster and presence, reconnects,
late join and Play Again. The rules below are the engine-facing ones.

- **One mount per room.** The student screen is keyed by room id (dashboard and
  Warm-Up), and resets its room, standings and error when the room changes.
  `acceptChallengeSnapshot` accepts a snapshot of a *different* room
  unconditionally and orders snapshots of the same room by round, version and
  phase. A student's second and third match of a period start clean.
- **Listener ownership.** The room listener depends on the room id only; clock
  calibration (every 30 s, live games only) is read through a ref and never
  re-subscribes it.
- **Refresh after answering.** The student's own public player row (its one
  row listener) carries `answeredRound`, which locks the round even when no
  local result survived; the server's result is kept for the
  current round (live rooms only) and restored on reload; a refused second
  answer (`already-exists`) is shown as "recorded", not as an error.
- **One command at a time.** The teacher console sends lifecycle commands
  through one lock; every lifecycle control is disabled while any command is in
  flight, and round commands carry the round on screen.
- **The host closes rounds** for every mode (shell doc §4) with the same
  idempotent close the teacher can press; Next Round is the teacher's, from a
  closed round.
- **Boards** rank with the room's strategy (`leaderboardOptionsFor`) and show
  working points only while the round takes answers; results read the round's
  result document; the podium fills steps in standing order and labels each
  step with its player's (possibly shared) rank.
- **Standings reach a student as one snapshot** (§12a), never as the class's
  rows: a screen listens to the room, the standings snapshot, its own public
  row, its own summary (its own place) and its invite — five listeners
  whatever the class size.
- **The host console paces live standings** (`useStandingsPublisher`): it
  already ranks every row, and when its board changes it asks
  `publishLiveChallengeStandings` for a fresh snapshot, at most once a second.
  A console that is closed or asleep leaves the live board stale and nothing
  else.
- **Host audio** forgets the previous game's state when the room changes, and
  makes no sound it cannot play (unprimed or muted).
- **Graph Feature Rush** (`graph-feature-rush.md`): the student plays on a
  lazily loaded full-screen surface; both standings listeners (the snapshot
  and the student's own row) pause while a rush round is open. Inequality
  Graphing Rush (`inequality-rush.md`) and Systems of Equations Rush
  (`systems-rush.md`) play on the same surface.

---

## 12. Data model and access

| Path | Holds | Client access |
| --- | --- | --- |
| `liveChallengeRooms/{roomId}` | status, round identity and state, clock, current question, mode/strategy ids, speed setting, `rewardSummary` (what placements earn; no student) | room audience reads |
| `…/players/{playerKey}` | alias, seat (`slot`), scores, answeredRound; for a rush also `matchAccuracy`, `rushRound`, `rushRoundCompleted`, `rushActiveAt`, `lastRound` — no student id | room's teacher reads every row; a student reads only the row their invite names (a score is a place once you can read everyone's) |
| `…/standings/current` | the class's standings snapshot (§12a): the public rule's rows, how many play, where the last group starts, the moment it is from — no student id, nobody else's place | room audience reads; no client writes |
| `…/rounds/{round}` | the class's copy of a closed round (`classRoundSummary`): the public rule's rows of its table and of `standingsAfterRound` | room audience reads |
| `…/hostRounds/{round}` | the whole anonymous round result, with `standingsAfterRound` | room's teacher reads |
| `…/playerSummaries/{studentId}` | the student's own place: per closed round (`rounds.{n}`), and `final` | that student gets; room's teacher gets and lists; no client writes |
| `…/diagnostics/{playerKey}` | device health: connection quality, recent `sessions` (per-tab ids → last heard), `reconnectedAt` | room owner reads |
| `liveChallengePrivate/{roomId}` (+ `players`, `rounds`) | question ids, roster, receipts, reward policy, scoring config | none |
| `liveChallengeInvites/{studentId}` | which room a student is in | own student |
| `liveChallengeTeacherActive/{email}` | the teacher's active room pointer | own teacher |
| `liveChallengeMatchResults/{roomId}` | durable final result + effects bookkeeping | none |
| `liveChallengeReports/{roomId}` | teacher report | room's teacher |
| `liveChallengeClassMemory/{classId}__{game}` | what a class did the last time it played a game that has one (the rushes, Graph the Line, Solver Race), with which settings — class totals only | the teacher who ran that game (a class with none reads as nothing); no client writes |
| `liveChallengeAchievementJobs/{roomId}` | staged awards and outcomes | none |
| `classPointTransactions`, `classPointAccounts` | the Class Points ledger | student own; authorized teachers |
| `rewardGrants/{grantId}` | item rewards | student own; authorized teachers; no client writes |

Permanent student deletion (`permanentlyDeleteStudent`) first takes the
student out of the match their invite names, still running or not: their
private roster row, anonymous public row, device diagnostics and own summary,
and the invite itself, in one transaction that reads the invite and roster row it deletes. Without the roster row the match never
writes them again: no summary, no place in the final result or report, no
reward. It then removes their grants and award-job references, deletes their
own summary in every match they played (found through the match results that
list them), and scrubs their rows from match results and reports (by the
`studentIds` key both carry). It also takes their rows out of the private
round results (`liveChallengePrivate/{roomId}/rounds/{round}`) of the room
their invite names, which a room retired without finishing keeps, and of each
match they played whose private cleanup has not run (SI13). A report's
question-set rows (`lineGraph.players`, `graphFeatureRush.players`,
`inequalityRush.players`, `systemsRush.players`) go too
(`reportRowsWithout`, SI07).

A match that finishes while the deletion runs never pays or reports the
student (SI07). The deletion's first write marks their roster row
(`permanentDeletionStartedAt`, `functions/shared/studentDeletionMark.mjs`),
and every finalization effect that writes about a student reads the roster
rows in the transaction that writes: the report, Warm-Up credit and evidence
leave out a student whose row is marked or gone, reward staging does not
stage them, and award delivery's roster re-check skips them
(`student_being_deleted`). A transaction that read a row just before the mark
runs again and sees it; whatever committed before the mark is erased by the
deletion's later steps. Known gaps: reports written before the `studentIds`
key existed are not reachable by query, and a retired room the invite no
longer names (the teacher has started another match since) keeps its private
round results until the pre-production reset, which clears every collection
above.

### 12a. The standings snapshot

Students used to listen to every classmate's public row; every answer (and
every progress report, and every round close under a placement strategy) was
delivered to every screen — N × N per round, 4,096 at 64 students, each one
re-ranking the class on a Chromebook. Now one small document,
`liveChallengeRooms/{roomId}/standings/current`
(`functions/shared/liveChallengeStandingsProjection.mjs`), carries what a
student's screen shows of the class: the rows the public rule shows everyone
(`classStandingsRows`: at most five, never a row tied with the last, never one
or two players unshown — so two and three players project none, four only
first place and five the top two; LC22), how many play (`count`) and where the last group starts
(`lastRank`, which the screen hands back to `publicStandingsRows` with its own
row). It is replaced whole, never patched, so a screen that missed one loses
nothing.

Every student in the room can read it, so it carries **nobody else's place**
(schema 2; schema 1 also listed every seat's rank and score, which let any
student read the whole class's ranking). A student's own place comes from
their own summary (`playerSummaries/{studentId}`), written in the commit that
closes a round or finishes the match; there is no own live place, because a
student never sees a rank under the question. `ensureLiveChallengeFinalStandings`
rewrites a schema-1 final snapshot, and writes the own final places of a room
finished before summaries existed.

| Kind | Written by | From |
| --- | --- | --- |
| `live` | `publishLiveChallengeStandings`, when the host's pacer asks (≤ 1 request/s while the board changes; the server writes at most one per 750 ms, room for the publish's own duration) | one read-only transaction over the room and every public row, ranked by `publicLeaderboard` with the room's strategy |
| `roundClosed` | the transaction that closes a round (Close Round, Next Round) | that round's `standingsAfterRound`, from the private records |
| `final` | the transaction that finishes the match (or `ensureLiveChallengeFinalStandings`, once, for a finished room that has none) | the match result's standings: the podium IS the match result |

Ordering (`projectionMayReplace`): a final is never replaced; an earlier
moment of the match (round version, then lobby < open < closed < final) never
replaces a later one; at the same moment an exact snapshot beats a live one;
live against live, the later read wins. An answer never reads or writes the
snapshot, and nothing reads it to score: points, placements, rewards and the
match result come from the private records only. Its contents are what every
student is already shown (game alias, rank, shared rank, score, how many are
playing) — never a student id, email, answer, per-player time, diagnostic or
support. Rules: the room's audience reads it; no client writes it.

---

## 13. Performance notes

- **Per submission**: one transaction reading the room and the private player,
  writing the private and public player — as before. Speed influence is read
  from the room (rooms created before the field read the experience document
  once). The closing-threshold check (two count aggregations) runs only while
  compression can still apply, and compresses with one precondition write: 20
  answers arriving together waited 3.4 s (p50) for "Correct!" behind a room
  transaction each; they now take about 0.3 s.
- **Per round close / advance**: one transaction reading the room, private state
  and the room's private players (the roster), writing the room, private state,
  two round-result documents, the standings snapshot (§12a), and — for a
  per-round strategy only — each player's private and public record. A 35-student Grand Prix round is about 76
  writes, well inside the 500-write transaction limit. Readiness is decided from
  the same read, so it cannot disagree with what the close writes.
- **Contention**: submissions arriving during a close wait on the close's
  read locks for its duration (tens of milliseconds); the close only happens
  once the round is ready, when late traffic is limited to the bounded grace.
- **Finalization**: one transaction (room, private state, match result,
  pointer), then the effects. Award delivery is one small transaction per award.
- **Client listeners**: student — room (with metadata, for an honest
  "Reconnecting…"), the standings snapshot and their own public row (§12a),
  plus the current round's result while its results are on screen — constant
  in the class size; teacher — room, players, diagnostics, active pointer,
  plus the round result during results; the roster callable once per room.
- **Standings delivery** (§12a): a student's screen receives at most about one
  snapshot a second while the board changes, plus the exact snapshot at each
  close and at the finish, and its own row when it changes — about 14
  standings documents per screen over a three-round game at any class size
  (the launch certification bounds it). Before, each screen received every
  classmate's row change: about N per round, N² across the class. The live
  snapshot costs the server one read-only transaction over the room's public
  rows and one write, at most once a second, only while the board changes.
  Each calibration is now one transaction on the student's diagnostics row
  (it was a merge write).
- **Client rendering**: screens re-derive at clock boundaries instead of
  re-rendering every 250 ms; clock digits tick in their own component; the
  question engine is memoized against the round around it (shell doc §2).
- **Graph Feature Rush**: one transaction per batch of a student's taps (see
  `graph-feature-rush.md` §10).
- **Client bundle**: the lazily loaded student game chunk carries the ranking,
  timer-readiness and strategy registries it now ranks with — about 12 kB more
  than before the engine (≈4 kB gzip). The engine modules deliberately have no
  `export default` aggregate object: one would reference every function and
  defeat tree-shaking, which is what an early draft of this work did (+23 kB).
  Keep it that way when adding modules the browser imports. The shell (stage,
  standings, presence and replay models, the shared parts and cards) added
  about 32 kB to the lazily loaded student chunk (≈10 kB gzip) and 16 kB to the
  teacher console (≈5 kB gzip).

---

## 14. What future work must not change

- **Lifecycle semantics**: the status values, terminal immutability, and
  `alreadyApplied` as success. New states are derived, not stored beside these.
- **Ids that are stored**: mode ids, scoring strategy ids, reward rule ids
  (`challengeFinisher`, `strongAccuracy`, `comeback`), `RECEIPT_KIND` values.
  Registries refuse to replace a registered id.
- **Award identity and document ids**: `lca_` ledger ids and `lcg_` grant ids.
  Changing either re-awards everything already awarded. Change a rule's meaning
  with a new `ruleVersion` or a new `ruleId`, never by editing in place.
- **Receipts as the source of truth**, keyed by attempt id; completion is
  derived, never stored.
- **Effects read the match result**, never private state, and stay idempotent.
  Private state is deleted last.
- **Public documents carry no student id** (players, rounds).
- **The experience trigger marker** (`experienceSpeedAdjustedRound`, written by
  `submitLiveChallengeResponse`) until `adjustLiveChallengeExperienceScore` is
  confirmed gone from production. The trigger is out of the source (LC23), but
  the function stays deployed until someone deletes it: an exact-name release
  (`scripts/release-firebase.mjs`) never names it, a whole-fleet
  `firebase deploy --only functions` offers to delete it (and does with
  `--force`), and `firebase functions:delete adjustLiveChallengeExperienceScore
  --region us-central1 --project mathmaster-aleks` does it on purpose. While it
  is deployed it reads the marker, and a player write without one would be
  rescaled. Once it is gone, the marker write and `experienceScoreAdjustment`
  (kept as the oracle `tests/platform/liveChallengeEngineScoring.test.mjs`
  checks the native arithmetic against) can go in a later change.
- **Accuracy First arithmetic**: existing classes' scores must not shift.

---

## 15. Deferred, deliberately

- Host pause/resume controls (the timer model supports them). ~~An automatic
  round close from the host screen for the classic modes~~ — built: every mode
  (`live-challenge-shell.md` §4).
- ~~Teacher UI for choosing a scoring strategy for the classic modes~~ — built
  (LC16): Standard Challenge and Solver Race offer the strategies their mode
  allows (`live-challenge-shell.md` §7); Graph Feature Rush's setup offers its
  two. The reward-policy choice exists as a small preset picker
  (`ChallengeRewardSettings`, used by every mode); a free-form rule editor is
  still deferred.
- ~~A student rewards wallet and teacher revoke~~ — built: see
  `docs/architecture/rewards.md` (wallet, Practice Pass redemption from a
  held pass, teacher give / take back / undo, Challenge reward choice and
  diagnostics). Expiry is read everywhere (`effectiveGrantStatus`) and
  recorded lazily by the server paths that already hold a student's grants
  (LC23, `rewards.md` section 2); a scheduled sweep was not built.
- ~~Deleting the legacy experience trigger~~ — out of the source (LC23); deleting
  the deployed function is a separate, explicit step (section 14).
- Reports written before `studentIds` existed are not reachable by permanent
  student deletion.

---

## 16. Teaching and including (student push E, 2026-10)

| Piece | Module | Rule |
| --- | --- | --- |
| Worked solution between rounds | `liveChallengeSolutionReveal.mjs` | Captured privately when a round opens (`liveChallengePrivate.roundSolutions`), published to `liveChallengeRooms/{room}/solutions/{round}` only after the round closes; while Second Chance may replay a question its solution is held until the replay plan is known and, for a replayed question, until the replay closes. A finished match publishes everything; a cancelled one nothing. `room.revealedSolutionRounds` lists what is public. A Graph Feature Rush round (no shared question) publishes a reading guide to the game's features instead (`graphFeatureReading.mjs`, `guide: true`, LC07), at the round's close with nothing to hold it back; the recap leaves it out. An Inequality Graphing Rush round publishes its guide to graphing inequalities the same way, titled by its own `guideTitle` (`inequalityReading.mjs`), and a Systems of Equations Rush round its guide to reading a system (`systemsReading.mjs`). |
| Extended time | `liveChallengeAccommodations.mjs` | `joinLiveChallenge` reads the student's support profile; the multiplier (≤ 2) is private (player record, own invite); the room carries only `maxTimeMultiplier`. Submissions are judged against the student's own deadline, stretched from the round's full length (`activeRoundSeconds`) so a closing threshold never takes it away; a round past the class deadline is not ready to close while an unfinished student is inside theirs (`extendedPendingCount`, readiness `extended_time`). By mode (`extendedTimeRuleFor`): a synchronized question round counts their answer like anyone's; a question-set race with a set to finish (capability `extraTimeAfterBuzzer`: Graph the Line's Classic and Sprint) is decided at the class's buzzer and the extra time comes after it — attempts then are kept in `extraTimeReceipts`, apart from the race's `submissionReceipts`, so nothing that ranks, scores or rewards reads them, and the public row never moves (`graph-the-line.md` §7); an "as many as you can" race (Graph Feature Rush, Graph the Line's Rush) is not extended. |
| Difficulty targeting | `liveChallengeDifficulty.mjs` | No DOK 3 under 90 s, no DOK 4 in a timed round; Pace Race takes anything. A pool it empties is refused at create with the reason. |
| Public top few | `liveChallengePrivacy.mjs` | `room.standingsDisplay` (`topFew` default, `full` opt-in). |
| Recognitions | `liveChallengeRecognitions.mjs` | Most improved, steadiest, best comeback, first to answer, team effort — from the match result, written to `room.recognitions` (aliases and player keys only) in the finishing transaction; rewarded under reserved rule ids `recognition.*` (3 Class Points + badge; team effort 2). Policy flag `recognitions: false` turns them off. |
| Personal bests | `liveChallengePersonalBests.mjs` | Most correct, best accuracy, longest streak, fastest correct, against the student's earlier finished matches in the class; private; rule `personalBest` pays 3 Class Points once per match. |
| Recap | `functions/lib/liveChallengeRecap.js` | `getLiveChallengeMatchRecap`: a student's own rounds with worked solutions, personal bests and recognitions, from the match result. |

Every match still credits at most `MAX_CLASS_POINTS_PER_MATCH` (20) Class Points
to one student; recognition and personal-best points beyond it are dropped in a
fixed order (badges are kept). Existing rule ids and award identities are
unchanged.

