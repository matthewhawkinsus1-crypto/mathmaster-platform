#!/bin/bash
# wtests.sh <worktree> <tag>: the worksheet tests on a tag
S=/tmp/claude-0/s/849138938132/scratchpad; cd "$S/$1" && git checkout -q -f --detach "$2" || exit 97; shopt -s nullglob
L=(tests/platform/{worksheet,answer,assignmentWorksheet,teacherAssignmentWorksheet,printLoads,printedOn}*.test.mjs); for l in assignmentV5LifecycleSmoke currentContentExport reducedWorkloadTeacherSurfaces questionEditorPreflightFindings assignmentToolFidelity assignmentGraphAnalysisV5Repair openSortStudentClarity switchLedger; do L+=("tests/platform/$l.test.mjs"); done
bash $S/runtests.sh . "$S/ev/wt.$2" "${L[@]}"; echo "$2 worksheet tests exit $? $(grep -E '^# (tests|pass|fail)' $S/ev/wt.$2 | tr '\n' ' ') $(grep '^not ok' $S/ev/wt.$2 | head -5)" >> $S/ev/wt.log
