#!/bin/sh
# in.sh <pid file> command...: run inside that namespace, with no proxy settings
P=$(cat <scratch>/rig/$1); shift; exec nsenter -t $P -n env -u HTTPS_PROXY -u https_proxy -u HTTP_PROXY -u http_proxy "$@"
