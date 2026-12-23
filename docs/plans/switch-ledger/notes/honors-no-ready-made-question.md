# Honors review, when MathMaster has no ready-made question (polish walk row 518)

Box **a**, visible words with no switch. It waits for the owner's own yes to merge.

**What was wrong:** under "Fastest option — no AI required" a teacher read "not yet available for this concept (tool:multiAnswer)", then a button that could not be pressed, then "Building Honors depth with MathMaster AI is turned off."

**What changes:** the box is headed "No ready-made Honors question" and says "MathMaster has no ready-made Honors question for this lesson yet. Your lesson was left unchanged." The button shows only when there is a question to add. The line below says "You can write the Honors questions yourself. Or copy the request below into an AI tool you use, then paste or upload what it gives you." The question editor's card for an old Honors question no longer prints a family name.

**What does not:** which lessons have a ready-made question, the box and button when there is one, and the routes that work. The audit's own reason stays in the result (`reason`), for programmers.

Held by `tests/platform/honorsRecipeSelection.test.mjs`, `honorsExtensionRecipes.test.mjs`, `honorsAiBuilderOff.test.mjs` and `tests/browser/teacherWorkflow/honorsCcmrJourneys.mjs` (ready).
