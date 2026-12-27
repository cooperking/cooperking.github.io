# Stand-in for Cloudflare Realtime: the same requests and answers, for tests on this computer. One command: python3 maker/tests/video.py [port, or 8790 [FILE]]
# FILE: it ends when nobody has had this file locked for ten seconds
# The local service finds it at REALTIME_BASE in the .dev.vars beside its wrangler.toml
import asyncio,uuid,json,sys,os,fcntl
from aiohttp import web
from aiortc import RTCPeerConnection,RTCSessionDescription,RTCConfiguration
from aiortc.contrib.media import MediaRelay
import av,fractions
import aiortc.rtcrtpreceiver as RR
real=RR.get_decoder
# Sound is passed on as it came, without being taken apart and put together again
class Through:
    def decode(self,e):
        p=av.Packet(e.data);p.pts=e.timestamp;p.time_base=fractions.Fraction(1,48000);return[p]
RR.get_decoder=lambda c:Through() if c.mimeType.lower()=='audio/opus' else real(c)
S={};relay=MediaRelay();LOG=[]
async def new(q):
    i=uuid.uuid4().hex;pc=RTCPeerConnection(RTCConfiguration(iceServers=[]));S[i]={'pc':pc,'tracks':{},'names':{}}
    # A connection that has ended is closed, and its tracks are let go
    @pc.on('connectionstatechange')
    async def over():
        if pc.connectionState in('failed','closed'):
            for t in S.get(i,{'tracks':{}})['tracks'].values():t.stop()
            await pc.close()
    return web.json_response({'sessionId':i})
# Takes every frame of a track as it comes, so that none pile up while nobody is watching
async def drain(t):
    try:
        while True:await t.recv()
    except Exception:pass
async def wait(pc):
    while pc.iceGatheringState!='complete':await asyncio.sleep(.02)
async def tracks(q):
    s=S.get(q.match_info['s']);b=await q.json();pc=s['pc'];LOG.append(b['tracks'][0]['location'])
    if b['tracks'][0]['location']=='local':
        got={}
        @pc.on('track')
        def t(tr):
            for x in pc.getTransceivers():
                if x.receiver.track is tr:got[x.mid]=tr
        await pc.setRemoteDescription(RTCSessionDescription(**b['sessionDescription']));await pc.setLocalDescription(await pc.createAnswer());await wait(pc)
        for t in b['tracks']:s['tracks'][t['trackName']]=got[t['mid']];asyncio.ensure_future(drain(relay.subscribe(got[t['mid']],buffered=False)))
        return web.json_response({'sessionDescription':{'type':'answer','sdp':pc.localDescription.sdp},'tracks':b['tracks']})
    if pc.signalingState!='stable':return web.json_response({'errorCode':'session_error'},status=409)
    if pc.remoteDescription and pc.connectionState!='connected':return web.json_response({'errorCode':'session_error'},status=425)
    trs=[]
    for t in b['tracks']:
        o=S[t['sessionId']]['tracks'][t['trackName']];trs.append(pc.addTransceiver(relay.subscribe(o,buffered=False),direction='sendonly'))
    await pc.setLocalDescription(await pc.createOffer());await wait(pc)
    return web.json_response({'requiresImmediateRenegotiation':True,'sessionDescription':{'type':'offer','sdp':pc.localDescription.sdp},'tracks':[{**t,'mid':x.mid} for t,x in zip(b['tracks'],trs)]})
async def reneg(q):
    s=S[q.match_info['s']];b=await q.json();await s['pc'].setRemoteDescription(RTCSessionDescription(**b['sessionDescription']));return web.json_response({})
async def close(q):
    s=S[q.match_info['s']];b=await q.json();assert b['force']
    for t in b['tracks']:
        for x in s['pc'].getTransceivers():
            if x.mid!=t['mid']:continue
            x.sender.replaceTrack(None)
            # One that was being sent here goes no further
            for n in [n for n,k in s['tracks'].items() if k is x.receiver.track]:s['tracks'].pop(n).stop()
    LOG.append('close');return web.json_response({'tracks':b['tracks']})
# Which tracks a connection has
async def state(q):
    s=S.get(q.match_info['s']);return web.json_response({'tracks':[{'mid':x.mid,'location':'local' if x.receiver.track in s['tracks'].values() else 'remote','status':'active'} for x in s['pc'].getTransceivers() if x.mid is not None]}) if s else web.json_response({'errorCode':'session_error'},status=404)
app=web.Application(client_max_size=10**7)
app.router.add_get('/apps/{a}/sessions/{s}',state);app.router.add_post('/apps/{a}/sessions/new',new);app.router.add_post('/apps/{a}/sessions/{s}/tracks/new',tracks);app.router.add_put('/apps/{a}/sessions/{s}/renegotiate',reneg);app.router.add_put('/apps/{a}/sessions/{s}/tracks/close',close)
async def log(q):return web.json_response(LOG)
app.router.add_get('/log',log)
async def needed(f):
    n=0
    while n<10:
        await asyncio.sleep(1);h=open(f,'a')
        try:fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB);n+=1
        except OSError:n=0
        # The last time the lock is kept, so that whoever comes now waits until this has ended
        if n<10:h.close()
    os._exit(0)
async def begun(a):
    if len(sys.argv)>2:asyncio.ensure_future(needed(sys.argv[2]))
app.on_startup.append(begun)
web.run_app(app,port=int(sys.argv[1]) if len(sys.argv)>1 else 8790,print=None)
