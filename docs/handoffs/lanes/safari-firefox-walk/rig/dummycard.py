# A network card that leads nowhere, held open by this process: up, with an address, no gateway, and whatever is
# sent to it is dropped. Without one a browser in this namespace calls itself offline (navigator.onLine false).
import fcntl,os,socket,struct,sys
t=os.open('/dev/net/tun',os.O_RDWR); fcntl.ioctl(t,0x400454ca,struct.pack('16sH14x',b'dead0',0x1001))
c=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); a=lambda ip: struct.pack('16sHH4s8x',b'dead0',2,0,socket.inet_aton(ip))
fcntl.ioctl(c,0x8916,a('10.99.0.1')); fcntl.ioctl(c,0x891c,a('255.255.255.252')); fcntl.ioctl(c,0x8914,struct.pack('16sh',b'dead0',0x41))
print(open('/proc/net/route').read(),flush=True)
while os.read(t,65535): pass
