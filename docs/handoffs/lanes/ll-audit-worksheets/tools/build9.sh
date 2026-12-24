#!/bin/bash
S=/tmp/claude-0/s/849138938132/scratchpad; P=$S/laneO/slice-patches; B=$1; X=$2; cd $S/$3; git checkout -q -f --detach $B
G="git -c user.name=audit -c user.email=audit@example.invalid commit -qm"
st(){ if git apply --index "$1" 2>/tmp/err.$X; then $G $2; git tag -f $X-$2 >/dev/null; t=$(git rev-parse HEAD^{tree}|cut -c1-12); r=$(sha256sum "$1"|cut -c1-64); echo "$2 $t $(grep -q "$t" $P/README.md && echo tree-in-README || echo tree-not-in-README) $(grep -q $r $P/README.md && echo sha-ok || echo SHA-NOT-IN-README) $(git diff --shortstat HEAD~1 HEAD)"; else echo "$2 DOES NOT APPLY $(head -2 /tmp/err.$X|tr '\n' ' ')"; fi; }
f(){ ls $P/WORKSHEET-$1 | head -1; }
for n in 1-N 2-A 2B- 3-P 4-P 6-F 4T- 4E- P-P PT- 5-R 5B- 7-C 7G- 8-S 9-K 10- 11- 12- 14- 15- 16-F 18- 19- 20- 21- 17- 13-; do st "$(f "$n*")" ${n%%-*}; done
st $S/INT3.patch INT; st "$(f '4D-*')" 4D; st $S/sh1n.patch E1; st $S/scn.patch E2; st "$(f '4B-*')" 4B; st "$(f '4C-*')" 4C; st "$(f '22-*')" 22
j(){ git checkout -q --detach $X-$1; st "$(f "$2*")" $3; }
j 2B JOIN-1-TO-2B J2B; j 3 JOIN-1-TO-3 J3; j 4E JOIN-1-TO-4E J4; j 15 JOIN-1-TO-15 J15; j 16 JOIN-1-TO-16 J16; j 21 JOIN-1-TO-21 J21; j 13 JOIN-1-TO-13 J13
