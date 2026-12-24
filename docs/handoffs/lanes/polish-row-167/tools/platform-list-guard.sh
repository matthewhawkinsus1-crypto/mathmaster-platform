# guard.sh <checkout> <out>: writes the platform list, or stops: empty, not a file, or not a plain platform test
cd "$1" || exit 1; shopt -s nullglob; F=(tests/platform/*.test.mjs)
[ ${#F[@]} -gt 0 ] || { echo "STOP: empty list"; exit 1; }
for f in "${F[@]}"; do [ -f "$f" ] || { echo "STOP: not a file: $f"; exit 1; }; case "$f" in tests/platform/*/*|tests/integration/*|tests/rules/*|*firestore-rules*) echo "STOP: emulator suite or nested: $f"; exit 1;; esac; done
# a file any emulator command in package.json or the workflows names is an emulator suite
E=$(grep -hE "emulators:exec" package.json .github/workflows/*.yml | grep -oE "tests/platform/[A-Za-z0-9_.-]+\.test\.mjs" | sort -u)
for f in "${F[@]}"; do [ -n "$E" ] && grep -qxF "$f" <<<"$E" && { echo "STOP: emulator suite: $f"; exit 1; }; done
[ ${#F[@]} -eq "$(git ls-files 'tests/platform/*.test.mjs' | grep -vc '^tests/platform/.*/')" ] || { echo "STOP: the list is not what git holds"; exit 1; }
printf '%s\n' "${F[@]}" > "$2"; echo "guard: ${#F[@]} files, none empty, missing or an emulator suite"
