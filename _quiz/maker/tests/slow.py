# A network between a page and the service, for tests: its port, the service's port, then what it is like. hold: every answer is held back until it is whole. noweb: no WebSockets. rate N: thousands of bits a second. lag N: ms each way
import sys,time,threading,socket
port=int(sys.argv[1]);a=sys.argv[3:];hold='hold' in a;noweb='noweb' in a
num=lambda k:int(a[a.index(k)+1]) if k in a else 0
rate,lag=num('rate')*125,num('lag')/1000;UP=('127.0.0.1',int(sys.argv[2]))
def pipe(s,d,first=b''):
    # Bytes leave no faster than the rate, each after the delay
    from collections import deque
    q=deque();done=[False];cv=threading.Condition()
    def out():
        free=time.time()
        while True:
            with cv:
                while not q and not done[0]:cv.wait()
                if not q:break
                t,b=q.popleft();cv.notify_all()
            free=max(free,t)+(len(b)/rate if rate else 0)
            w=free+lag-time.time()
            if w>0:time.sleep(w)
            try:d.sendall(b)
            except OSError:break
        try:d.shutdown(socket.SHUT_WR)
        except OSError:pass
    if first:q.append((time.time(),first))
    threading.Thread(target=out,daemon=True).start()
    try:
        while True:
            b=s.recv(4096 if rate else 65536)
            if not b:break
            with cv:
                while len(q)>16 and rate:cv.wait()
                q.append((time.time(),b));cv.notify_all()
    except OSError:pass
    with cv:done[0]=True;cv.notify_all()
def head(s,b=b''):
    while b'\r\n\r\n' not in b:
        x=s.recv(65536)
        if not x:return None,b
        b+=x
    h,r=b.split(b'\r\n\r\n',1);return h,r
def serve(c):
    try:
        rest=b''
        while True:
            h,rest=head(c,rest)
            if h is None:return
            l=h.lower();up=b'upgrade: websocket' in l
            if up and noweb:c.sendall(b'HTTP/1.1 403 Forbidden\r\ncontent-length: 0\r\nconnection: close\r\n\r\n');return
            u=socket.create_connection(UP)
            if not hold or up:
                c.setsockopt(socket.IPPROTO_TCP,socket.TCP_NODELAY,1);t=threading.Thread(target=pipe,args=(u,c),daemon=True);t.start();h2=h if up else b'\r\n'.join([x for x in h.split(b'\r\n') if not x.lower().startswith(b'connection:')]+[b'connection: close'])
                pipe(c,u,h2+b'\r\n\r\n'+rest);t.join();return
            n=next((int(x.split(b':')[1]) for x in l.split(b'\r\n') if x.startswith(b'content-length:')),0)
            while len(rest)<n:rest+=c.recv(65536)
            body,rest=rest[:n],rest[n:]
            u.sendall(b'\r\n'.join(x for x in h.split(b'\r\n') if not x.lower().startswith(b'connection:'))+b'\r\nconnection: close\r\n\r\n'+body);whole=b''
            while True:
                x=u.recv(65536)
                if not x:break
                whole+=x
            c.sendall(whole);return
    except OSError:pass
    finally:
        try:c.close()
        except OSError:pass
s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(('127.0.0.1',port));s.listen(200)
while True:threading.Thread(target=serve,args=(s.accept()[0],),daemon=True).start()
