#!/bin/bash
# inside.sh <command...>: run with loopback only and no proxy settings
S=<scratch>
for v in $(env | grep -iE '^[A-Z_a-z]*proxy[A-Z_a-z]*=' | cut -d= -f1); do unset $v; done; unset JAVA_TOOL_OPTIONS NODE_OPTIONS
exec unshare -rn python3 $S/netns2.py "$@"
