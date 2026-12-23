#!/bin/sh
# runs inside the namespace; no proxy settings, so nothing here even knows a way out
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy JAVA_TOOL_OPTIONS NODE_OPTIONS
export GOOGLE_CLOUD_PROJECT=demo-browser-walk FIREBASE_CLI_DISABLE_UPDATE_CHECK=1 TZ=America/Chicago
echo $$ > <scratch>/rig/ns.pid
python3 <scratch>/rig/dummycard.py > /dev/null 2>&1 &
node <scratch>/rig/serve.mjs <scratch>/rig/dist 5410 > <scratch>/logs/serve.log 2>&1 &
cd <scratch>/tree && exec node_modules/.bin/firebase emulators:start --only auth,firestore,functions --project demo-browser-walk --config walk.firebase.json
