import fcntl,os,socket,struct,sys
# loopback up inside this (new, empty) network namespace, then run the command
s=socket.socket(); fcntl.ioctl(s,0x8914,struct.pack('16sh',b'lo',0x49)); s.close()
os.execvp(sys.argv[1],sys.argv[1:])
