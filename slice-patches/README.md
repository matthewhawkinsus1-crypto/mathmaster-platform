# Built-in AI: the patches

From `claude/lane-built-in-ai-design`, cut on `main` `d542afea7b2f`. No provider was called and no production project was read. Where a file here says "the owner said", the integrator passed it on.

| Patch | Applies on | Switch | Does anyone see a change when it merges and is released? |
| --- | --- | --- | --- |
| HONORS-BUILDER-OFF | `main` | `platformSettings/honorsAiBuilder` and `HONORS_AI_BUILDER_ON`, both off | **Yes. It needs the owner's own yes to merge, and another to release.** Off is the change: in Pre-Flight, words stand where the button "Build Honors Depth with MathMaster AI" was |
| PROVIDER-MOVE | the patch above | `platformSettings/aiProvider` and `ANTHROPIC_KEY_BOUND`, both off | No |
| LESSON-LINKS | HONORS-BUILDER-OFF, with or without PROVIDER-MOVE | `LESSON_LINK_CHECK`, off | No |
| INSTRUCTION-ALARMS | `main`, alone or after the others | none: tests only | No. But see "For other lanes" |

Each has a note saying what it does and what its test covers: `docs/plans/switch-ledger/notes/` `honors-builder-off.md`, `provider-move.md`, `lesson-links.md`. The owner's steps for the key: `docs/handoffs/lanes/anthropic-key-steps.md`, inside PROVIDER-MOVE.

## What the owner is asked

1. **Merge HONORS-BUILDER-OFF?** Then, **release it?** It stops the one builder that sends a lesson to Google's AI.
2. **Put the Anthropic key in Secret Manager,** by the steps on the key page. Until then PROVIDER-MOVE cannot be turned on.
3. **Which model?** The one Anthropic says to start with keeps what is sent for 30 days. The one before it costs the same and, by default, keeps nothing. Only teachers' lesson requests are sent.
4. **Turn Anthropic on?** Only after the key test, which also shows the real cost of a lesson and whether it is fast enough.
5. **Remove the other two companies?** Only after 4 has run for a while.
6. **Turn on the web-link check?** A teacher then has to keep or remove each web address before creating a lesson that holds one. That includes a teacher's own pasted lesson.

## For other lanes

INSTRUCTION-ALARMS fails the build when the product gains something the AI's instructions do not mention: an action, a question field the compiler carries, a tool, a section role, a course with no calculator. It also fails when the instructions use a name the product has dropped. The failure says what to do: say it in `authoringContract.js`, or add it to `tests/platform/fixtures/authoringSheetGaps.mjs` with a reason. A lane that closes a gap must take it off that list.

Today's list: 62 actions named with no field or example; 8 actions the AI is not told of; 10 question fields; the old name "Guided Notes"; 2 section roles; and grades 6 and 7 not told that there is no calculator. Slices A3 and A4 close them.

## Gates

| | HONORS-BUILDER-OFF | PROVIDER-MOVE | LESSON-LINKS | INSTRUCTION-ALARMS |
| --- | --- | --- | --- | --- |
| Tree after applying | `e2ea58bd20e1` | `e6d7cfd85b45` | `7d2c0d54e11c`; after PROVIDER-MOVE `2fdf493fec8a` | `ebfc310082c6`; after all three `f80d5de6d6fe` |
| Switch ledger | 0 | 0 | 0 | 0 |
| Lint | 0 | 0 | 0 | 0 |
| Build | 0 | 0 | 0 | no product file changed |
| First load | within the baseline, no bytes added | the same | the same | the same |
| Its own faults, planted one at a time | 8 of 8 fail a test | 16 of 16 | 10 of 10 | 11 of 11 |
| `npm run test:platform` | not finished | not finished | not finished | not finished |

sha256:

```
45ff731ac6a28f3640b5445fced6418c0b3c2f74c91ab09d967ea8ead59683e0  HONORS-BUILDER-OFF.patch
3cb53d5aba292b1348d477a0a8e825dc7fe7048d3f3db8b47256e9c54ef1fd8b  INSTRUCTION-ALARMS.patch
8164a218e8219921dc6417c28d1b7644d160a5611b745eaf7ee8837164a4ece4  LESSON-LINKS.patch
5e55dfa449be3c1a8b13688c801f1b8d145a65789df16889d6c647ebf0378f5b  PROVIDER-MOVE.patch
```

**The build, compared by file size (783 files).**

- HONORS-BUILDER-OFF against `main`: three files differ, none in the first load. `LessonPreflightModal` 169,214 to 169,626; `assignmentAiService` 3,531 to 3,546; `honorsExtensionRecipes` 104,765 to 104,787.
- PROVIDER-MOVE against HONORS-BUILDER-OFF: the same, file for file. It changes the server only.
- LESSON-LINKS against HONORS-BUILDER-OFF: one file, `LessonPreflightModal`, 169,626 to 173,198. The screen's code is in the file and is not drawn. That file loads when a teacher opens Pre-Flight.

**Looked at in a browser,** with a made-up lesson, at 1366 x 768 and 390 x 844. HONORS-BUILDER-OFF: the words show, no button is left, nothing is cut off. LESSON-LINKS with its switch on: the lesson cannot be created until the link is answered. On the laptop, Remove was pressed and Create came back; on the phone the panel was looked at and not pressed.

## Not done, not known

- **No Anthropic request has been made.** The tests use the real library and a stand-in for the network. The first real request is the owner's key test.
- What a lesson costs is an estimate until that test counts the tokens.
- Whether a whole lesson is written within the 280 seconds MathMaster waits.
- **One slip in a test, put right.** A first version of the lesson-draft test did not stand in for today's provider, so it tried to open a connection to it, with a made-up key and a made-up lesson. This machine cannot look that address up, so nothing left it. The test now stands in for both.
- The database and browser suites that need an emulator were not run here.
