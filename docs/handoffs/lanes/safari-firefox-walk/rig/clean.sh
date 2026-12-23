# sourced: no way out by proxy, no cloud or GitHub credentials, the school's time zone, and the refusing proxy for what honours one
unset ALL_PROXY all_proxy GOOGLE_APPLICATION_CREDENTIALS CLOUDSDK_AUTH_ACCESS_TOKEN GH_TOKEN GITHUB_TOKEN JAVA_TOOL_OPTIONS NODE_OPTIONS
export HTTP_PROXY=http://127.0.0.1:8899 HTTPS_PROXY=http://127.0.0.1:8899 http_proxy=http://127.0.0.1:8899 https_proxy=http://127.0.0.1:8899 NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost
export RIG_NODE_LOG=$RIG_WORK/logs/node.jsonl RIG_PROXY_LOG=$RIG_WORK/logs/proxy.jsonl TZ=America/Chicago
export JAVA_TOOL_OPTIONS="-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=8899 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=8899 -Dhttp.nonProxyHosts=localhost|127.*"
export NODE_OPTIONS="--require $RIG/nodeGuard.cjs --max-old-space-size=4096"
