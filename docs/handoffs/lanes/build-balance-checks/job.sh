#!/usr/bin/env bash
# job.sh <state> <id> : one CI job, in its own mount, pid and sealed network namespace (the rig's network.py, sealed.sh, clean.sh, engine.mjs)
S=/tmp/claude-0/s/915640444664/scratchpad; state=$1 id=$2; out=$S/run/out/$state/$id; mkdir -p "$out" "$out/tmp/claude-0"
export S state id out RIG=$S/rig RIG_WORK=$out RIG_TREE=$S/$state; mkdir -p $out/logs
rm -rf "$S/$state"/node_modules/.vite* # each job prepares its own packages, as on CI; one job at a time runs in a tree
unshare -n -m -p --fork --kill-child bash -c '
  mount --make-rprivate /; mount --rbind /tmp/claude-0 $out/tmp/claude-0; mount --rbind $out/tmp /tmp; mount -t proc proc /proc
  . $RIG/clean.sh; export TZ=UTC
  exec python3 $RIG/network.py bash $RIG/sealed.sh python3 $S/run/steps.py'
rc=$?; [ $rc -eq 0 ] || echo "job shell exit $rc" >> $out/shell.txt
git -C $S/$state checkout -q -- tests docs 2>/dev/null; rm -rf $out/tmp
