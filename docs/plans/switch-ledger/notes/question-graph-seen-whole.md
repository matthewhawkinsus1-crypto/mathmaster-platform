# A question's graph can be seen whole on a Chromebook (lane: polish fixes, question screen)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** with a Chromebook's own bars showing (inner height 633), a question's graph was taller than the room between the pinned task card and the work bar. At the best place of the scroll a student saw 85% of a Graphing Lines graph and 71% of an Interpret a Point graph.

**Why:** `GraphDisplay.jsx` set `max-height: 100%` inline since the first import (2026-08-08). The app's own limit came later (2026-09-05) and the inline style switches it off.

**What changes:** on a laptop the graph is as tall as the measured room, never under 220px. At 768 one graph of four is 7px shorter; the others are the same.

**What does not:** phones, tablets, Work View and enlarged figures. Taking the inline style away would have drawn the graph 150px tall on a phone held sideways, too small to read.

Held by `graphFits` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, at 1366 by 768 and at an inner height of 633.
