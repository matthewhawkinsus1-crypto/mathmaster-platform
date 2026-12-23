# loopback up, plus one bridge that leads nowhere, so the browser does not call itself offline
import fcntl,os,socket,struct,sys
s=socket.socket(); fcntl.ioctl(s,0x8914,struct.pack('16sh',b'lo',0x49))
def attr(t,d): l=4+len(d); return struct.pack('HH',l,t)+d+b'\0'*((4-l%4)%4)
def nl(kind,flags,body):
    n=socket.socket(socket.AF_NETLINK,socket.SOCK_RAW,0); n.bind((0,0))
    n.send(struct.pack('IHHII',16+len(body),kind,flags,1,0)+body); r=n.recv(4096); return struct.unpack('i',r[16:20])[0]
info=attr(1,b'bridge\0')
e=nl(16,0x605,struct.pack('BxHiII',0,0,0,0,0)+attr(3,b'nowhere0\0')+attr(18,info))
if e: print('dummy interface refused:',os.strerror(-e),file=sys.stderr)
else:
    ix=socket.if_nametoindex('nowhere0')
    a=socket.inet_aton('192.0.2.77'); nl(20,0x605,struct.pack('BBBBi',2,32,0,0,ix)+attr(1,a)+attr(2,a))
    fcntl.ioctl(s,0x8914,struct.pack('16sh',b'nowhere0',0x41))
s.close(); os.execvp(sys.argv[1],sys.argv[1:])
