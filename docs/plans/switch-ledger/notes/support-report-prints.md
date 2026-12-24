# The support evidence report prints (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** "Print / Save PDF" gave white pages, in the usual teacher view and the new one. Two print rules, both `!important`: the one that hides the page weighed more than the one that shows the report, so the report was hidden too.

**What changes:** the report's rule now weighs more, so the report prints. The screens beside it also leave the page's layout, so a long class list no longer adds white pages after the report.

**What does not:** nothing on the screen, no other page's print, and no data.

Held by `tests/browser/teacherWorkflow/supportReportPrintJourneys.mjs`, which reads the PDF, and by the rule weights in `tests/platform/supportEvidenceReportWiring.test.mjs`.
