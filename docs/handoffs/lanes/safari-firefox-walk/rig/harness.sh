#!/bin/sh
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy
echo $$ > <scratch>/rig/harness.pid; cd <scratch>/tree
node_modules/.bin/vite --config <scratch>/rig/school.dev.config.mjs > <scratch>/logs/vite-school.log 2>&1 &
exec node_modules/.bin/vite --host 127.0.0.1 --port 5199 --strictPort --config <scratch>/rig/plain.vite.config.mjs
