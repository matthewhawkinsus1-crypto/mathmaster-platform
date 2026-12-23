run() { out=$1; shot=$2; shift 2; EQ=${EQ:-2x + 5 = 13}; args=(); for s in "$@"; do args+=("${s//_/ }"); done; OUT=$out timeout 280 node hand.mjs "$EQ" $shot "${args[@]}" | grep "|\|STUCK" ; }
