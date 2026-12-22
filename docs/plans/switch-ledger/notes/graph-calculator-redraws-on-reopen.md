# Lane review of a student's Chromebook day (finding 20, GRAPH-CALCULATOR-REDRAWS-ON-REOPEN): why the box

One line of code (and why it is there) in `src/components/assessment/GraphingCalculatorPanel.jsx`. Box d: a fix to live
behaviour, not behind a switch; whether it opens is the integrator's decision.

Closing the panel frees its board but left the graph's state at 'ready'. On reopening, its library is already loaded, so
'loading' and 'ready' came together, the state never changed, and the step that draws the lines did not run: axes, gray
points and a description naming every line, and no line until a row was edited. Closing now puts the state back to 'idle'.

No grading code; `SecureExamContainer.jsx` is not touched (it mounts the same panel and gains the same fix).

Proof: a section added to `tests/browser/assignmentGraphingCalculator.mjs`, which `student-runtime-browser-gates.yml`
already runs: a line, a vertical line and a shaded inequality, closed and reopened by the button and by Escape, at 1366 by
768 and 390 by 844; each is drawn where it was, and the description names exactly what is drawn. Red on main (0 of 3 lines
drawn). Mutations, each red: the state left 'ready'; one line of three not drawn; the reopened line drawn one unit
too high. (Reopening in another window is not a mutation it can see: the panel sets its own window again.)
