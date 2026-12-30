#!/usr/bin/env bash
# DOES THE REAL AI UNDERSTAND A TEACHER? One run, for the OWNER alone, in the owner's own terminal (Cloud Shell).
# The owner's yes: Q774. What it proves and what it costs: A-REAL-ANSWER.md, beside this file.
#
#   1. builds a copy of MathMaster from commits named here, and stops unless it is exactly the copy that was audited;
#   2. shows the 40 made-up sentences' cost, then asks for the key, which does not show, and for the word SEND;
#   3. sends the sentences, marks the answers, and stops before $5;
#   4. saves what it printed in one file on this computer, with no key in it, and removes the copy.
#
# The key is held in memory, given to that one program, and forgotten. It is never on a command line or in a file.
# Nothing typed or pasted while this runs shows on the screen, and what was not asked for is thrown away.
# No Google Cloud or Firebase project is opened. No switch is changed. Nothing is released.
set -euo pipefail
set +x
umask 077

REPO=https://github.com/matthewhawkinsus1-crypto/mathmaster-platform
LINE=745464a64f62f61e6c43ad48f1f00310966a8c75     # the launch line, which holds this lane's first patches as 53g to 53i
SETTINGS=f6c89b6338e1daee9bbcaa551ac862e74ee08d69 # this lane: patches 04 and 06
NOTES=408cf21b1c1db91d248d773ac32e71b40e3cef16    # the notes lane: its three settings
AUDITED=c4de9e2b990a5ebc8a5b39db24952227f351f91e
REPORT="$HOME/mathmaster-ai-proof-$(date -u +%Y%m%d-%H%M%S).txt"

stop() { printf '\nSTOP: %s\nNothing was sent.\n' "$1"; exit 2; }
[ $# -eq 0 ] || stop 'this takes no words after it. Never type a key there.'
[ -t 0 ] || stop 'this needs a person at the terminal.'
# From here to the end nothing typed shows, so a key pasted too early, or twice, is not on the screen; and what is left
# over is thrown away before each question and before every end, so that it never reaches the shell.
SCREEN="$(stty -g)"
COPY=''
forget() { while IFS= read -rs -t 0.4 -n 1 _; do :; done; }
finish() { trap '' INT TERM HUP; forget; [ -z "$COPY" ] || rm -rf "$COPY"; stty "$SCREEN" 2>/dev/null || true; }
trap finish EXIT
trap 'printf "\nStopped.\n"; exit 130' INT TERM HUP
stty -echo
for tool in git node npm; do command -v "$tool" >/dev/null || stop "$tool is not on this computer."; done
node -e 'process.exit(typeof require("node:module").registerHooks === "function" ? 0 : 1)' || stop "Node $(node -v) is too old. It needs 22.15 or later. In Cloud Shell: nvm install 22"

COPY="$(mktemp -d "${TMPDIR:-/tmp}/mathmaster-proof.XXXXXX")"
cd "$COPY"

echo 'Making the copy. This takes a minute or two.'
git init -q .
git fetch -q --depth 1 "$REPO" "$LINE" "$SETTINGS" "$NOTES" || stop 'GitHub did not answer.'
git -c advice.detachedHead=false checkout -q "$LINE"
put() { git show "$1:$2" | git apply --index --whitespace=nowarn - || stop "a part did not fit: $2"; }
LIST=slice-patches/launch-trial-other-side
parts() { git ls-tree --name-only "$LINE" "$LIST/" | LC_ALL=C sort | while read -r part; do n="${part#"$LIST"/}"; case "$n" in [0-9][0-9]*.patch) n="${n:0:2}"; if [ "$n" -ge "$1" ] && [ "$n" -le "$2" ]; then echo "$part"; fi ;; esac; done; }
for part in $(parts 34 53); do put "$LINE" "$part"; done
for part in 04-THE-PROOF-AND-ONEIL 06-THE-PROOF-MENDED; do put "$SETTINGS" "slice-patches/teacher-settings-ai/$part.patch"; done
for part in $(parts 54 61); do put "$LINE" "$part"; done
for part in 05-FOUR-SIMPLER-LINES after-release-list/05b-LIST-OF-LONG-TEXTS after-release-list/06-MOVING-EXAMPLES-AND-NOTES-ON after-release-list/07-WATCH-IT-ON after-release-list/08-GRADED-NOTES-1-THE-RECORD; do put "$NOTES" "slice-patches/moving-notes-launch/$part.patch"; done
[ "$(git write-tree)" = "$AUDITED" ] || stop "this is not the copy that was audited ($(git write-tree))."
(cd functions && npm ci --ignore-scripts --no-audit --no-fund --silent </dev/null) || stop 'the parts it needs could not be installed.'

LOOK="$(node scripts/teaching-settings-ai-proof.mjs)" || stop 'the look without sending did not work.'
printf '%s\n' "$LOOK" | head -n 2
case "$LOOK" in *' 40 made-up sentences.'*) ;; *) stop 'it does not have all 40 sentences.' ;; esac

forget
printf '\nPaste the Anthropic key ONCE and press Enter. It does not show. To stop, press Enter alone.\n'
KEY=''
IFS= read -rs KEY || true
KEY="${KEY//[[:space:]]/}"
forget
[ -n "$KEY" ] || stop 'no key was given.'
[[ "$KEY" =~ ^sk-ant-[A-Za-z0-9_-]+$ && "${KEY#sk-ant-}" != *sk-ant-* ]] || { KEY=''; stop 'that is not one Anthropic key. It starts with sk-ant- and is pasted once.'; }
printf 'Got it. The next question asks for the word SEND. That does not show either.\n'

status=0
ANTHROPIC_API_KEY="$KEY" node scripts/teaching-settings-ai-proof.mjs --send | tee "$REPORT" || status=$?
# A guard, not expected: a report that holds the key is not kept.
if [[ "$(cat "$REPORT")" == *"$KEY"* ]]; then rm -f "$REPORT"; KEY=''; unset KEY; printf '\nSTOP: the report held the key, so it was deleted. Tell the integrator, and make a new key.\n'; exit 1; fi
KEY=''
unset KEY
printf '\nThe report is in %s. Send the integrator what is in it. The key is not in it.\n' "$REPORT"
exit "$status"
