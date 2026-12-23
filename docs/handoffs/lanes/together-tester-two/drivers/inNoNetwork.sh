#!/bin/bash
# inNoNetwork.sh <command...>: runs it in a network of its own that holds only this machine's loopback, with no proxy named: there is no way out.
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy JAVA_TOOL_OPTIONS
export IN_NO_NETWORK=1
exec unshare --net --map-root-user python3 -I -c 'import fcntl,os,socket,struct,sys
s=socket.socket(); fcntl.ioctl(s,0x8914,struct.pack("16sh",b"lo",0x49)); s.close(); os.execvp(sys.argv[1],sys.argv[1:])' "$@"
