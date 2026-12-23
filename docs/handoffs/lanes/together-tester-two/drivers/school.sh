#!/bin/bash
# inside the namespace: the built demo school (all on) and one of my drivers
# BUILD=<built demo school> TREE=<checkout> GUARD_LOG=<file> ./inNoNetwork.sh ./school.sh node <driver>
cd "$(dirname "$0")"; node serve.mjs "$BUILD" 5400 > /dev/null 2>&1 & W=$!; sleep 1; export ORIGIN=http://127.0.0.1:5400; "$@"; echo "exit $?"; kill $W
