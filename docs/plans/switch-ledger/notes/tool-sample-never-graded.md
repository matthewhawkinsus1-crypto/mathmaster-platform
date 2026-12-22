# TOOL-SAMPLE-NEVER-GRADED: why each hunk is in its box

Lane page: `docs/handoffs/lanes/tool-sample-never-graded.md`. Base: `d542afea7`.

## Box (b): behind a switch that is off

`settings/serverGrading.refuseToolSamples`, a stored setting the server reads as exactly `true`. No document carries it, so it is off as shipped. Only the root administrator can write it.

- **The server.** `gradeServerResponse` takes `refuseToolSamples`, false unless a caller passes it. Ingestion, the deadline finalizer and section Recovery pass the setting. Off, each returns what it returned before (deep-equal in the test).
- **The student's screen.** Only a question that lacks its numbers asks for the setting. Off, or when it cannot be read within 4 seconds, the tool opens as before.
- One cost is there with the switch off: a section Recovery action reads the settings document once more.

## Box (d): a fix, always on

- **The author is refused or warned** at import, in Pre-Flight and in the Path bank. A lesson already stored is not changed or withdrawn by it. No committed lesson is refused.
- **A teacher's preview** says "Example only" above a tool that shows its own example.
- **The list** of what each tool reads (`toolQuestionData.mjs`) serves both boxes. It is a list and changes nothing alone.
