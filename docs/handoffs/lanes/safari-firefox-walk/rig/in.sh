#!/usr/bin/env bash
# in.sh <command...>: runs it inside the rig's sealed network, with the same guards. The saved process number only says
# where to look: after a restart it may be anyone's. sealed.sh asks the network itself, every time, before anything runs.
RIG=$(cd "$(dirname "$0")" && pwd); export RIG_TREE=${RIG_TREE:-$(cd "$RIG/../../../../.." && pwd)} RIG_WORK=${RIG_WORK:-/tmp/mathmaster-rig}
[ $# -gt 0 ] || { echo "in.sh: no command given" >&2; exit 97; }
P=$(head -1 "$RIG_WORK/pids" 2>/dev/null); [[ "$P" =~ ^[0-9]+$ ]] && kill -0 "$P" 2>/dev/null || { echo "REFUSED: the rig is not running: bash $RIG/start.sh" >&2; exit 97; }
. "$RIG/clean.sh"
# The clock. The repository's own drivers run on UTC, as on CI: the browser takes the machine's zone unless a driver names
# one. Your own script, and the walk, get the school's zone, as a visitor's browser has it. RIG_TZ=<zone> overrides both.
case " $* " in *tests/browser/*|*scripts/certify-interactive*|*" npm "*) ;; *) TZ=America/Chicago;; esac; export TZ=${RIG_TZ:-$TZ}
# And in CI's fonts (this container's own are narrower), if the folder you stand in, or the rig's checkout, has the file for them.
case " $* " in *tests/browser/*|*" npm "*) for at in "$PWD" "$RIG_TREE"; do f=$at/tests/browser/support/ciFonts.conf; [ -z "${FONTCONFIG_FILE:-}" ] && [ -f "$f" ] && export FONTCONFIG_FILE=$f; done;; esac
case " $* " in *tests/browser/*) echo "[rig] CI starts particular servers for its drivers: ci.mjs starts the same. Here, 5199 is the plain server; the accessibility drivers (secure exam pages) need AUDIT_ORIGIN=http://127.0.0.1:5197" >&2;; esac
# A driver finds its server warm (warm.mjs): on a busy machine a cold one is slower than some tests' first-page limit.
case " $* " in *" node "*tests/browser/*.mjs*) nsenter -t "$P" -n env -u NODE_OPTIONS bash "$RIG/sealed.sh" env NODE_OPTIONS="$NODE_OPTIONS" node "$RIG/warm.mjs" "$*" >&2 || { [ $? = 97 ] && exit 97; };; esac
exec nsenter -t "$P" -n env -u NODE_OPTIONS bash "$RIG/sealed.sh" env NODE_OPTIONS="$NODE_OPTIONS" "$@"
