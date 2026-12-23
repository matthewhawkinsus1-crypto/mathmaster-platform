#!/usr/bin/env bash
# One CI job's own machine: called by ci.mjs under `unshare -n -m -p -f --mount-proc --kill-child`. Everything here is
# private to the job and gone with it: network, /tmp, the build tool's cache, and every program it started.
set -eu; RIG=$1 WORK=$2 JOB=$3 COPY=$4 MODULES=$5 FMODULES=$6 GITDIR=$7
mount --make-rprivate /; mount -t tmpfs tmpfs /mnt; mkdir /mnt/{rig,work,job,copy,tmp,git}
mount --bind "$RIG" /mnt/rig; mount --bind "$WORK" /mnt/work; mount --bind "$JOB" /mnt/job; mount --bind "$COPY" /mnt/copy; mount --bind "$GITDIR" /mnt/git
# The packages are bound, not linked: through a link the dev server refuses the fonts (they lie outside the checkout).
mkdir -p /mnt/copy/node_modules /mnt/copy/functions/node_modules "$MODULES/.vite"; mount --bind "$MODULES" /mnt/copy/node_modules; mount --bind "$FMODULES" /mnt/copy/functions/node_modules
mkdir -p /mnt/job/tmp /mnt/job/vite; mount --bind /mnt/job/vite /mnt/copy/node_modules/.vite; mount --bind /mnt/job/tmp /tmp; chmod 1777 /tmp
cd /mnt/copy; exec python3 /mnt/rig/network.py bash /mnt/rig/sealed.sh env RIG_WORK=/mnt/job RIG=/mnt/rig RIG_TREE=/mnt/copy bash -c '. "$RIG/clean.sh"; node "$RIG/proxy.cjs" & exec node "$RIG/ci-job.mjs"'
