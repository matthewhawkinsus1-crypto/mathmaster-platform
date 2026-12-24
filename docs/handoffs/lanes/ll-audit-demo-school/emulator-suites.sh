# emu.sh <list> : each emulator suite in f27, alone, in a network that has loopback only
S=/tmp/claude-0/s/444967035864/scratchpad; mkdir -p $S/emulogs; cd $S/f27
for t in $(cat $1); do s=$(date +%s); f=$S/emulogs/${t//:/_}.log
 timeout 2700 unshare -n python3 /tmp/claude-0/s/444967035864/scratchpad/rig5/docs/handoffs/lanes/safari-firefox-walk/rig/network.py bash -c "env -u HTTPS_PROXY -u HTTP_PROXY -u https_proxy -u http_proxy CI=1 npm run -s $t" > $f 2>&1; c=$?
 echo "$(date -u +%T) exit $c $(( $(date +%s)-s ))s $t $(grep -E '^# (pass|fail) ' $f | tr '\n' ' ')" >> $S/emu27.log; done
