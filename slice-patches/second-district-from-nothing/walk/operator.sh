# The operator's part, with the real tools, on the emulators only. Runs inside the sealed network. Removes nothing:
# each run writes to the new folder it is given.   operator.sh <walk folder> <new output folder>
set -u
cd "$RIG_TREE"
W=$1; O=$2; P=demo-browser-walk
mkdir "$O" || exit 1
A=$(node -e "import('./functions/shared/districtProfileData.mjs').then(m=>console.log(m.CURRENT_DISTRICT_ID))")
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8382 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9399 GCLOUD_PROJECT=$P GOOGLE_CLOUD_PROJECT=$P
T=scripts/write-district-record.mjs
fp() { grep -oE -- '--plan [0-9a-f]+' "$1" | tail -1 | cut -d' ' -f2; }
yes=(--execute --project $P --confirm-project $P --operator "Rig Operator")
node $T --district "$A" --project $P > "$O/current-dry.txt" 2>&1
node $T --district "$A" "${yes[@]}" --plan "$(fp "$O/current-dry.txt")" --out "$O/current-record" > "$O/current.txt" 2>&1; echo "current district's record: $?"
node scripts/backfill-district.mjs --count-all --project $P --district "$A" --out "$O/count.json" > "$O/count.txt" 2>&1; echo "count: $?"; tail -3 "$O/count.txt"
node $T --profile "$W/district.json" --project $P > "$O/dry.txt" 2>&1; echo "dry: $?"
node $T --profile "$W/district.json" "${yes[@]}" --plan "$(fp "$O/dry.txt")" --completeness "$O/count.json" --out "$O/record" > "$O/write.txt" 2>&1; echo "new district's record: $?"; tail -9 "$O/write.txt"
node scripts/district-readiness.mjs --district fernmoor --project $P > "$O/ready.txt" 2>&1; echo "readiness: $?"
grep -E '^NOT READY|^READY +(1|2|8)\.' "$O/ready.txt" | cut -c1-420
