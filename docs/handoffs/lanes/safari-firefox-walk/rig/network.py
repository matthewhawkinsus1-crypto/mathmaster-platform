"""Inside a new, empty network namespace: loopback up, and one bridge card with an address and NO route out.
The card is there because with none a browser calls itself offline (navigator.onLine false), and the app then holds
screens back: a clean log would only mean the page never tried. Idea and interface type: the question-screen lane."""
import fcntl, os, socket, struct, sys
def attribute(kind, data):
    size = 4 + len(data)
    return struct.pack('HH', size, kind) + data + b'\0' * (-size % 4)
inet = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
def up(name): fcntl.ioctl(inet, 0x8914, struct.pack('16sh14x', name, 0x41))
def address(request, value): fcntl.ioctl(inet, request, struct.pack('16sHH4s8x', b'rig0', socket.AF_INET, 0, socket.inet_aton(value)))
def netlink(kind, flags, body):
    link = socket.socket(socket.AF_NETLINK, socket.SOCK_RAW, 0); link.bind((0, 0))
    link.send(struct.pack('IHHII', 16 + len(body), kind, flags, 1, 0) + body)
    answer = struct.unpack('i', link.recv(4096)[16:20])[0]
    if answer: sys.exit(f'network.py: could not make the card: {os.strerror(-answer)}')
before = open('/proc/net/route').read().strip().split('\n')[1:]
if before: sys.exit('network.py: this is not an empty network namespace; run it under unshare -n')
up(b'lo')
netlink(16, 0x0605, struct.pack('BxHiII', 0, 0, 0, 0, 0) + attribute(3, b'rig0\0') + attribute(18, attribute(1, b'bridge')))
address(0x8916, '10.99.0.1'); address(0x891c, '255.255.255.252'); up(b'rig0')
os.execvp(sys.argv[1], sys.argv[1:])
