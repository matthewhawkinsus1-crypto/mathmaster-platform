#!/usr/bin/env bash
# One CI job's own machine: called by ci.mjs under `unshare -n -m -p -f --mount-proc --kill-child`. Everything here is
# private to the job and gone with it: network, /tmp, the build tool's cache, and every program it started.
set -eu; RIG=$1 WORK=$2 JOB=$3 COPY=$4 MODULES=$5 FMODULES=$6 GITDIR=$7
mount --make-rprivate /; mount -t tmpfs tmpfs /mnt; mkdir /mnt/{rig,work,job,copy,tmp,git}
mount --bind "$RIG" /mnt/rig; mount --bind "$WORK" /mnt/work; mount --bind "$JOB" /mnt/job; mount --bind "$COPY" /mnt/copy; mount --bind "$GITDIR" /mnt/git
# The packages are mounted, not linked: through a link the dev server refuses the fonts (they lie outside the checkout). Each job
# has them under a layer of its own, so what it writes there stays with it: the harnesses keep their build caches in
# node_modules/.vite-*, and a cache rebuilt by one job was missing files the other still asked for. Every cache starts empty, as on CI.
L=/mnt/job/layer; rm -rf "$L"; mkdir -p "$L"/{mu,mw,fu,fw} /mnt/copy/node_modules /mnt/copy/functions/node_modules
mount -t overlay overlay -o "lowerdir=$MODULES,upperdir=$L/mu,workdir=$L/mw" /mnt/copy/node_modules; mount -t overlay overlay -o "lowerdir=$FMODULES,upperdir=$L/fu,workdir=$L/fw" /mnt/copy/functions/node_modules
rm -rf /mnt/copy/node_modules/.vite*; mkdir -p /mnt/job/tmp; mount --bind /mnt/job/tmp /tmp; chmod 1777 /tmp
cd /mnt/copy; exec python3 /mnt/rig/network.py bash /mnt/rig/sealed.sh env RIG_WORK=/mnt/job RIG=/mnt/rig RIG_TREE=/mnt/copy bash -c '. "$RIG/clean.sh"; node "$RIG/proxy.cjs" & exec node "$RIG/ci-job.mjs"'
