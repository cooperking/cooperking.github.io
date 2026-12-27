# Puts screens of a test in houses of their own. The service tells one house from another by the address a screen comes from, and on this machine they all come from one.
# house(port of the service, 'smiths') gives the address of a door of its own to the service. at(page or context, door) makes a page use it
# square(page) reads the square on a page from a picture of it, held at several angles and distances as a phone is
import asyncio,threading,zlib
_doors={}
def house(port,name):
    if (port,name) in _doors:return _doors[port,name]
    n=zlib.crc32(name.encode());ip=f'10.{n>>16&255}.{n>>8&255}.{1+n%250}';ready=threading.Event();o={}
    async def pipe(r,w):
        try:
            while True:
                b=await r.read(65536)
                if not b:break
                w.write(b);await w.drain()
        except Exception:pass
        finally:
            try:w.close()
            except Exception:pass
    async def door(r,w):
        try:first=await r.readuntil(b'\r\n\r\n');a,b=await asyncio.open_connection('localhost',port)
        except Exception:w.close();return
        l=[x for x in first.split(b'\r\n')[:-2] if not x.lower().startswith(b'cf-connecting-ip:')];live=any(x.lower().startswith(b'upgrade:') for x in l)
        if not live:l=[x for x in l if not x.lower().startswith(b'connection:')]+[b'Connection: close']
        b.write(b'\r\n'.join([*l,b'CF-Connecting-IP: '+ip.encode()])+b'\r\n\r\n');await asyncio.gather(pipe(r,b),pipe(a,w))
    async def main():
        s=await asyncio.start_server(door,'localhost',0);o['at']=f'http://localhost:{s.sockets[0].getsockname()[1]}';ready.set()
        async with s:await s.serve_forever()
    threading.Thread(target=lambda:asyncio.run(main()),daemon=True).start();ready.wait(10);_doors[port,name]=o['at'];return o['at']
def at(x,door):x.add_init_script("Object.defineProperty(window,'QUIZ_API',{get:()=>%r,set(){}})"%door);return x
def square(x,tries=12):
    import cv2,numpy
    d=cv2.QRCodeDetector()
    for _ in range(tries):
        im=cv2.imdecode(numpy.frombuffer(x.screenshot(),'uint8'),1);h,w=im.shape[:2]
        for part in(im,im[:,:w//2],im[:,w//2:]):
            for k,turn in((2,0),(1.5,0),(1.5,12),(1,12),(1,45),(2,20)):
                a=cv2.resize(cv2.copyMakeBorder(part,40,40,40,40,cv2.BORDER_REPLICATE),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);H,W=a.shape[:2]
                if turn:a=cv2.warpAffine(a,cv2.getRotationMatrix2D((W/2,H/2),turn,1),(W,H),flags=cv2.INTER_CUBIC)
                t=d.detectAndDecode(a)[0]
                if t:return t
        x.wait_for_timeout(400)
    return ''
