#!/usr/bin/env bash
# sealed.sh <command...>: runs the command only if THIS network is the rig's sealed one. Asked afresh every time.
# 1. What cards and routes are there? Only loopback and rig0, one route, no gateway. (No call is made to find out.)
cards=$(tail -n +3 /proc/net/dev | sed 's/:.*//; s/ //g' | sort | tr '\n' ' ')
routes=$(tail -n +2 /proc/net/route | awk '{print $1, $3}')
if [ "$cards" != "lo rig0 " ] || [ "$routes" != "rig0 00000000" ]; then echo "REFUSED: this is not the rig's sealed network (cards: ${cards:-none}). Nothing was run. Start the rig again: start.sh" >&2; exit 97; fi
# 2. Only then: a call to an outside address must fail.
if timeout 3 bash -c 'exec 3<>/dev/tcp/142.250.72.10/443' 2>/dev/null; then echo "REFUSED: an outside address answered. Nothing was run." >&2; exit 97; fi
[ $# -eq 0 ] && exit 0
exec "$@"
