set -u
S=/tmp/claude-0/s/650142307006/scratchpad; cd $S/y1 || exit 1
git merge --abort 2>/dev/null; git reset -q --hard; git checkout -q --detach origin/main
die(){ echo "HALT: $*"; exit 1; }
t(){ git rev-parse --short=12 HEAD^{tree}; }
# name, join diff (or -); a clash without a join halts, unless every clash is a ledger list
mg(){ if git merge --no-commit --no-ff refs/lane/pr$1 >/dev/null 2>&1; then h=clean
 else U=$(git diff --name-only --diff-filter=U); [ -n "$U" ] || die "$1 merge failed"
  for u in $U; do case $u in docs/plans/switch-ledger/*.json) ;; *) [ "$2" != - ] || die "$1 clashes in $u";; esac; done
  if [ "$2" != - ]; then git checkout --ours -- $U && git add -- $U && git apply --index $2 || die "$1 join does not apply"; h="join ($(echo $U|wc -w) files)"
  else python3 $S/joinledger.py || die "$1"; h="ledger lists: $U"; fi; fi
 git commit -qm "trial #$1" || die "$1 commit"; echo "#$1 $h $(t)"; }
chk(){ [ "$(t)" = "$1" ] && echo "  = the published tree" || die "expected $1"; }
mg 928 -; mg 954 -; chk 91a552ff0ea1; mg 988 -; chk 1429c922c794
git apply --index $S/base/990.a988.patch || die 990; git commit -qm "trial #990"; echo "#990 by its after-988 cut $(t)"; chk e22434cfb1c2
mg 955 -; mg 960 -; mg 962 $S/base/962.91a5.diff; mg 961 -
[ -z "$(git status --porcelain)" ] || die dirty
B=$(git rev-parse HEAD); echo $B > $S/base/trialbase2; echo "BASE $(t)"
for p in $(cat $S/order); do f=$(ls /home/user/mathmaster-platform/slice-patches/{,test-questions-apart/}$p.patch 2>/dev/null)
 if git apply --index $f 2>/dev/null; then h=clean; else git apply --index --3way $f >/dev/null 2>&1; U=$(git diff --name-only --diff-filter=U)
  if [ -z "$U" ]; then git diff --cached --quiet && die "$p does not apply"; h=3way; else G=; case " $(echo $U) " in *" docs/commercial/data-map.md "*) git checkout --ours -- docs/commercial/data-map.md && git add docs/commercial/data-map.md; G=1;; esac
   python3 $S/joinledger.py || die "$p clashes in $U"; [ -z "$G" ] || { node scripts/generate-district-data-map.mjs >/dev/null || die "data map"; git add docs/commercial/data-map.md; }; h="joined: $(echo $U | sed 's|docs/plans/switch-ledger/||g')"; fi; fi
 git commit -qm "$p" || die "$p"; node scripts/switch-ledger.mjs --base $B >$S/l2 2>&1; r=$?; echo "$p $h ledger $r $(t)"; [ $r = 0 ] || { grep -E "NO BOX" $S/l2 | head -5; die "ledger"; }; done
