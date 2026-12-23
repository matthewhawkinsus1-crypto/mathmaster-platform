import fcntl,os,socket,struct,sys
# Inside this new, empty network namespace: loopback up, then one dead-end interface, then run the command.
# Without the second one Chromium reports navigator.onLine false for good and never fires 'online', so a page that saves "when back
# online" never does. The interface (a tap whose other end nobody reads) has an address and no route or gateway: nothing can leave by it.
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
def up(name): fcntl.ioctl(s,0x8914,struct.pack('16sh',name,0x1|0x40))
up(b'lo')
tap=os.open('/dev/net/tun',os.O_RDWR); fcntl.ioctl(tap,0x400454ca,struct.pack('16sH',b'eth0',0x0002|0x1000))
addr=lambda ip: struct.pack('16sH2s4s8s',b'eth0',socket.AF_INET,b'\0\0',socket.inet_aton(ip),b'\0'*8)
fcntl.ioctl(s,0x8916,addr('192.0.2.2')); fcntl.ioctl(s,0x891c,addr('255.255.255.252')); up(b'eth0')
os.set_inheritable(tap,True); s.close()
os.execvp(sys.argv[1],sys.argv[1:])
