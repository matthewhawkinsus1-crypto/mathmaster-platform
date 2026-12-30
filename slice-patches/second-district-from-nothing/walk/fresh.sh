#!/usr/bin/env bash
# The rig from nothing, with the made-up district, its administrators, one teacher, one class, two students
S=/tmp/claude-0/s/899145762966/scratchpad; W=$S/walk; q(){ grep -vi 'metadata\|trace-w'; }
cd $S/rig/docs/handoffs/lanes/safari-firefox-walk/rig; RIG_TREE=$S/trial RIG_WORK=$S/work bash start.sh > $S/logs/rig3.log 2>&1; tail -1 $S/logs/rig3.log | grep -q proved || { tail -5 $S/logs/rig3.log; exit 1; }; echo proved
$S/go.sh node $W/setup.mjs root-in-current 2>&1 | q; $S/go.sh node $W/setup.mjs people 2>&1 | q; $S/go.sh bash $W/operator.sh $W $W/op-$(date +%s) 2>&1 | q | grep "record:"
sleep 61  # the server keeps its list of districts for a minute
$S/go.sh node $W/admins.mjs 2>&1 | q
