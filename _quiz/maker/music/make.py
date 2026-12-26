# Makes the music of the openings and the pretend restarts in shows.js, from nothing: python3 maker/music/make.py FOLDER [name…]
# Every time in here is a time in shows.js as well. Needs numpy and ffmpeg
import numpy as np,subprocess,sys,os
SR=44100;rng=np.random.default_rng(7)
NOTE={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def hz(n):
    "c4, f#3, bb5"
    k=NOTE[n[0]];r=n[1:]
    if r[0]=='#':k+=1;r=r[1:]
    elif r[0]=='b' and len(r)>1:k-=1;r=r[1:]
    return 440*2**((k+12*(int(r)+1)-69)/12)
class Tape:
    def __init__(s,secs):s.x=np.zeros((int(SR*secs),2))
    def put(s,at,y,g=1.,pan=0.):
        i=int(at*SR)
        if i>=len(s.x):return
        y=y[:len(s.x)-i]
        if y.ndim==1:y=np.stack([y*np.cos((pan+1)*np.pi/4)*1.414,y*np.sin((pan+1)*np.pi/4)*1.414],1)
        s.x[i:i+len(y)]+=y*g
    def room(s,secs=.9,wet=.16):
        "A small hall round everything"
        n=int(SR*secs);k=rng.standard_normal((n,2))*np.exp(-np.linspace(0,7,n))[:,None];k[:int(.012*SR)]=0;m=len(s.x)+n;f=np.fft.rfft(s.x,m,axis=0)*np.fft.rfft(k,m,axis=0);w=np.fft.irfft(f,m,axis=0)[:len(s.x)];w/=max(1e-9,np.abs(w).max());s.x+=w*wet*np.abs(s.x).max()
    def save(s,name,folder,rate=112,lufs=-20):
        x=s.x/np.abs(s.x).max()*.9;n=int(.03*SR);x[-n:]*=np.linspace(1,0,n)[:,None];p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'loudnorm=I={lufs}:TP=-2:LRA=14:linear=true','-ar','44100','-b:a',f'{rate}k',f'{folder}/music-{name}.mp3'],input=x.astype('<f4').tobytes());print(name,p.returncode,round(len(x)/SR,1),'s')
t_=lambda d:np.arange(int(SR*d))/SR
def env(n,a,r,s=1.):
    "Attack and release in seconds"
    e=np.full(n,s);A=min(n,max(1,int(a*SR)));e[:A]=np.linspace(0,s,A);Rr=min(n,max(1,int(r*SR)));e[-Rr:]*=np.linspace(1,0,Rr);return e
def low(x,f,order=2):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/f)**(2*order))**.5,len(x))
def high(x,f,order=2):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);q[0]=1e-9;return np.fft.irfft(X/(1+(f/q)**(2*order))**.5,len(x))
def saw(f,d,det=(0,),cut=3000):
    t=t_(d);y=np.zeros(len(t))
    for c in det:
        g=f*2**(c/1200);n=int(min(28,14000/g))
        for k in range(1,n+1):y+=np.sin(2*np.pi*g*k*t+k*c)/k/(1+(g*k/cut)**2)
    return y/len(det)
def brass(n,d,g=1.):
    f=hz(n);y=saw(f,d,(-6,5,0),1500+f*2);return y*env(len(y),.03,.09)*g*.55
def strings(n,d,g=1.):
    y=saw(hz(n),d,(-9,8,3,-2),2200);return y*env(len(y),.02 if d<.3 else .12,.05 if d<.3 else .3)*g*.45
def pad(n,d,g=1.):
    y=saw(hz(n),d,(-11,9,0),900);return y*env(len(y),.5,.7)*g*.4
def piano(n,d=1.2,g=1.,old=True):
    "An upright that wants tuning"
    f=hz(n);t=t_(max(d,.35)+.25);y=np.zeros(len(t))
    for c in ((-7,6) if old else (-1,1)):
        b=f*2**(c/1200)
        for k in range(1,11):
            q=b*k*(1+.0004*k*k)
            if q<15000:y+=np.sin(2*np.pi*q*t+k)*np.exp(-t*(1.6+k*.9+f/500))/k**(.95 if old else 1.35)
    h=rng.standard_normal(len(t))*np.exp(-t*90)*.12;return (y*.5+low(h,2500))*env(len(t),.002,.2)*g*.6
def pluck(n,d=.35,g=1.):
    "Fingers on a string"
    f=hz(n);t=t_(d+.2);y=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+k*5))/k for k in range(1,7));return (y+low(rng.standard_normal(len(t)),1500)*np.exp(-t*120)*.3)*env(len(t),.002,.05)*g*.7
def bell(n,d=1.2,g=1.):
    f=hz(n);t=t_(d);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*r) for k,a,r in((1,1,3),(2.76,.5,5),(5.4,.25,8),(8.9,.12,12)))*env(len(t),.001,.05)*g*.5
def marimba(n,d=.5,g=1.):
    f=hz(n);t=t_(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*8)+.3*np.sin(2*np.pi*f*4*t)*np.exp(-t*22))*env(len(t),.002,.04)*g*.7
def kick(g=1.):t=t_(.35);return np.sin(2*np.pi*(48*t+ 14*(1-np.exp(-t*26))/2.2))*np.exp(-t*9)*g
def snare(g=1.):t=t_(.22);return (high(rng.standard_normal(len(t)),1400)*np.exp(-t*22)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.5)*g
def hat(g=1.,d=.06):t=t_(d);return high(rng.standard_normal(len(t)),7000)*np.exp(-t*60)*.35*g
def crash(g=1.,d=2.2):t=t_(d);return high(rng.standard_normal(len(t)),4200)*np.exp(-t*2.1)*.4*g
def timp(n,g=1.,d=1.4):f=hz(n);t=t_(d);return (np.sin(2*np.pi*f*t*(1+.02*np.exp(-t*20)))*np.exp(-t*3.2)+.4*np.sin(2*np.pi*f*1.5*t)*np.exp(-t*5)+low(rng.standard_normal(len(t)),300)*np.exp(-t*25)*1.4)*g
def beep(f,d=.2,g=1.):t=t_(d);return np.sin(2*np.pi*f*t)*env(len(t),.004,.02)*g*.5
def noise(d,lo,hi,g=1.):y=rng.standard_normal(int(SR*d));return low(high(y,lo),hi)*g
def sweep(f0,f1,d,g=1.,shape=1.):t=t_(d);f=f0*(f1/f0)**((t/d)**shape);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),.005,.03)*g*.5
def chord(T,at,ns,d,f,g=1.,pan=.35):
    for i,n in enumerate(ns):T.put(at,f(n,d,g/len(ns)**.6),1,pan*(2*i/max(1,len(ns)-1)-1))

# ---- Lift-off: a check of every round, a wait, ten seconds counted, and up
def launch():
    T=Tape(46.5);B=.5
    for a,f in((.25,2475),(2.1,2525)):T.put(a,beep(f,.25,.22),1,.3)
    T.put(0,noise(2.4,900,2600,.012));T.put(0,np.concatenate([pad('d2',13,1.)]),.7);T.put(0,pad('a2',13,.6),.6,-.3)
    # 3 to 13: the pulse under the check
    for i in range(80):
        at=3+i*B/4;n=['d2','d2','d3','d2','d2','c3','d2','a2'][i%8];T.put(at,saw(hz(n),.11,(-5,5),500+i*22)*env(int(SR*.11),.004,.03)*(.34+i*.002),.8,-.1)
        if i%2:T.put(at,hat(.35+i*.004),1,.4)
        if i%8==0:T.put(at,kick(.75))
        if i>39 and i%8==4:T.put(at,snare(.28),1,-.1)
    for k,(a,n) in enumerate(((5,'a3'),(7,'c4'),(9,'d4'),(11,'e4'))):T.put(a,strings(n,2.2,.5+k*.12),1,(-1)**k*.3)
    # 13: one of them doesn't answer. 15: it does
    T.put(13,timp('d2',.8));T.put(13.7,pluck('a4',.2,.3));T.put(14.2,pluck('a4',.2,.3));T.put(15,brass('d4',.5,.8));T.put(15,brass('a4',.5,.8),1,.3);T.put(15,kick(1))
    # 15.6 to 25.6: ten seconds, a tone each, and everything climbing under them
    for s in range(10):
        at=15.6+s;T.put(at,beep(587.33,.12,.34));T.put(at,kick(.8));T.put(at+.5,hat(.5),1,.3)
        for j in range(8):T.put(at+j/8,saw(hz(['d3','f3','a3','d4'][j%4]),.1,(-6,6),700+s*260)*env(int(SR*.1),.004,.03)*(.2+s*.03),1,(-.5,.5)[j%2])
    r=noise(10,40,170,1.);T.put(15.6,r*np.linspace(0,1,len(r))**2*.55);T.put(15.6,sweep(110,440,10,.16,1.6))
    for j in range(64):T.put(21.6+j/16,snare(.05+.3*(j/64)**2),1,.1)
    # 25.6: up
    r=noise(9,30,420,1.);T.put(25.6,r*np.exp(-np.linspace(0,4.2,len(r)))*1.1);T.put(25.6,crash(1.,3));T.put(25.6,timp('d2',1.4))
    prog=[('d3','a3','d4','f#4'),('bb2','bb3','d4','f4'),('g2','b3','d4','g4'),('a2','a3','c#4','e4')]*2;mel=[[('a4',0,1.5),('d5',1.5,.5),('f#5',2,2)],[('f5',0,1.5),('d5',1.5,.5),('bb4',2,2)],[('g4',0,1),('b4',1,1),('d5',2,1),('g5',3,1)],[('e5',0,1.5),('c#5',1.5,.5),('a4',2,2)],[('a4',0,.75),('d5',.75,.75),('f#5',1.5,.5),('a5',2,2)],[('bb5',0,1.5),('a5',1.5,.5),('f5',2,2)],[('g5',0,1),('f#5',1,1),('e5',2,1),('d5',3,1)],[('e5',0,1),('f#5',1,1),('g5',2,1),('a5',3,1)]]
    for b in range(8):
        at=26.1+b*4*.46;q=.46;c=prog[b];chord(T,at,c,4*q,strings,1.1);T.put(at,brass(c[0],4*q,.55),1,-.2)
        for n,s,d in mel[b]:T.put(at+s*q,brass(n,d*q*.98,.9),1,.15);T.put(at+s*q,strings(n,d*q,.4),1,-.3)
        for j in range(4):
            T.put(at+j*q,kick(.8) if j%2==0 else snare(.6));T.put(at+j*q+q/2,hat(.7),1,.35);T.put(at+j*q,saw(hz(c[0])/1,.2,(-5,5),600)*env(int(SR*.2),.004,.05)*.4)
        for j in range(16):T.put(at+j*q/4,bell(str(c[1+j%3])[:-1]+str(int(c[1+j%3][-1])+2),.4,.07),1,(-.7,.7)[j%2])
    at=26.1+32*.46;chord(T,at,('d3','a3','d4','f#4','a4','d5'),4.2,strings,1.5);chord(T,at,('d3','a3','d5','f#5'),2.6,brass,1.2);T.put(at,crash(1.,3.5));T.put(at,timp('d2',1.3,2.5));T.put(at,kick(1))
    T.room(1.6,.2);return T

# ---- The silent film: a leader that counts, then a piano in the corner of the hall
def film():
    T=Tape(41.5)
    clat=np.zeros(int(SR*41.5))
    for i in range(int(41*18)):
        k=int((i/18+rng.normal(0,.0015)+.01)*SR);c=noise(.018,900,5200,1.)*np.exp(-np.linspace(0,6,int(.018*SR)));clat[k:k+len(c)]+=c*(.10 if i<72 else .035)
    T.put(0,clat,1,.2);T.put(3,beep(1000,.09,.35))
    B=.25;at0=4.5
    ch={'C':('c3','g2',('e4','g4','c5')),'C7':('c3','g2',('e4','g4','bb4')),'G7':('g2','d3',('f4','g4','b4')),'F':('f2','c3',('f4','a4','c5')),'Fm':('f2','c3',('f4','ab4','c5')),'A7':('a2','e3',('e4','g4','c#5')),'D7':('d3','a2',('f#4','a4','c5')),'Am':('a2','e3',('e4','a4','c5')),'F#':('f#2','c3',('eb4','a4','c5'))}
    # Two beats to a chord. The left hand strides: a low note, then the chord
    left=['C','C','G7','G7','C','C','D7','G7','C','C7','F','F#','C','A7','D7','G7','C','C','G7','G7','C','C7','F','Fm','C','A7','D7','G7','F','F#','C','A7']
    for i,c in enumerate(left):
        a,b,h=ch[c];s=at0+i*4*B
        for k in (0,2):
            T.put(s+k*B,piano((a,b)[k//2],.3,.75),1,-.25);T.put(s+k*B,piano((a,b)[k//2][:-1]+str(int((a,b)[k//2][-1])-1),.3,.45),1,-.3)
            for n in h:T.put(s+(k+1)*B,piano(n,.12,.25),1,-.05)
    # The right hand comes in early. Each bar is eight half beats: (note, where, how long)
    bars=['e5 0 1;g5 1 2;e5 3 1;c5 4 2;d5 6 1;e5 7 1','c5 0 1;e5 1 2;c5 3 1;a4 4 2;g4 6 2','b4 0 1;d5 1 2;b4 3 1;g4 4 2;a4 6 1;b4 7 1','d5 0 1;f5 1 2;d5 3 1;b4 4 3','e5 0 1;g5 1 2;e5 3 1;c6 4 2;b5 6 1;a5 7 1','g5 0 1;e5 1 2;c5 3 1;e5 4 2;g5 6 2','a5 0 1;f#5 1 2;d5 3 1;a5 4 1;f#5 5 2;d5 7 1','g5 0 1;a5 1 1;b5 2 1;d6 3 2;b5 5 1;g5 6 2',
          'c6 0 1;g5 1 2;e5 3 1;c5 4 1;e5 5 2;g5 7 1','bb5 0 1;g5 1 2;e5 3 1;c5 4 1;e5 5 2;g5 7 1','a5 0 2;c6 2 1;a5 3 2;f5 5 1;a5 6 2','a5 0 1;c6 1 2;a5 3 1;eb5 4 2;f#5 6 2','g5 0 1;c6 1 2;g5 3 1;e5 4 2;g5 6 2','g5 0 1;e5 1 1;c#5 2 1;e5 3 2;g5 5 1;a5 6 2','f#5 0 1;a5 1 2;c6 3 1;a5 4 1;f#5 5 1;d5 6 2','f5 0 1;d5 1 1;b4 2 1;d5 3 2;f5 5 1;g5 6 2']
    seq=bars+['c6 0 1;e6 1 2;c6 3 1;g5 4 1;a5 5 1;g5 6 1;e5 7 1',*bars[1:4],bars[4],bars[9],bars[10],'ab5 0 1;c6 1 2;ab5 3 1;f5 4 2;ab5 6 2',bars[12],bars[13],bars[14],bars[15],bars[10],bars[11],bars[12],bars[13]]
    for i,l in enumerate(seq):
        # A bar of the tune goes with one chord, twice as quick as the left hand's
        for w in l.split(';'):
            n,s,d=w.split();at=at0+(i*8+int(s))*B/2;T.put(at,piano(n,int(d)*B/2+.05,1.),1,.25);T.put(at,piano(n[:-1]+str(int(n[-1])-1),int(d)*B/2,.42),1,.15)
    e=at0+32*4*B
    for k,(c,ns) in enumerate((('D7',('f#5','a5','d6')),('G7',('f5','b5','d6')))):
        T.put(e+k*2*B,piano(ch[c][0],.3,.8));[T.put(e+(k*2+1)*B,piano(n,.2,.5),1,.2) for n in ns]
    for k,ns in ((4,('c2','c3','e4','g4','c5','e5','c6')),):
        for i,n in enumerate(ns):T.put(e+k*B+i*.014,piano(n,1.6,.7),1,-.3+i*.1)
    T.put(e+7*B,piano('c2',1.,.9));T.put(e+7*B,piano('c1',1.,.7))
    T.x=np.stack([low(high(T.x[:,k],110),5200,1) for k in (0,1)],1);T.room(.7,.12);return T

# ---- The news: urgent, then the weather, then the quiz
def news():
    T=Tape(43);B=.25
    def theme(at,g=1.):
        for i,(n,s,d) in enumerate((('d4',0,1),('d4',1.5,.5),('f4',2,1),('a4',3,1),('g4',4,1.5),('f4',5.5,.5),('e4',6,2),('d4',8,1),('d4',9.5,.5),('f4',10,1),('c5',11,1),('bb4',12,1.5),('a4',13.5,.5),('a4',14,2))):
            T.put(at+s*B,brass(n,d*B,g),1,.15);T.put(at+s*B,brass(n[:-1]+str(int(n[-1])+1),d*B,g*.55),1,-.25)
        for i,(n,s) in enumerate((('d2',0),('d2',1.5),('a2',4),('d2',8),('bb2',12),('a2',14))):T.put(at+s*B,timp(n,g*.8));T.put(at+s*B,brass(n,.4,g*.6),1,-.1)
    def run_(a,z,ns,g):
        "Strings that never stop"
        i=0;at=a
        while at<z-.01:
            n=ns[int((at-a)//2)%len(ns)];T.put(at,strings(n[i%len(n)],.11,g*(1.25 if i%4==0 else .85)),1,(-.45,.45)[i%2]);i+=1;at+=.125
    run_(0,4,[('d4','d4','a4','d4','f4','d4','a4','d4'),('bb3','d4','g4','d4','a3','c#4','g4','c#4')],.8);theme(0,1.);T.put(0,crash(.8));T.put(4,crash(.5));T.put(4,timp('d2',1.1))
    # 4 to 24: a headline every so often over it, quietly
    run_(4,24,[('d4','a3','d4','f4'),('c4','g3','c4','e4'),('bb3','f3','bb3','d4'),('a3','e3','a3','c#4')],.3)
    for i in range(20):
        at=4+i;T.put(at,kick(.42));T.put(at+.5,hat(.4),1,.3)
        if i%2==0:T.put(at,pad(['d3','c3','bb2','a2'][(i//2)%4],2.2,.5))
        for k in (0,.5):T.put(at+k,saw(hz(['d2','c2','bb1','a1'][(i//2)%4]),.16,(0,),420)*env(int(SR*.16),.004,.04)*.4)
    for i in range(170):T.put(4+i*.117+rng.normal(0,.01),noise(.012,1800,6500,.05*rng.uniform(.4,1)),1,.6)
    # 24 to 30: the weather
    for i,n in enumerate('g4 b4 d5 g5 d5 b4 e4 g4 c5 e5 c5 g4 a4 c5 f#5 a5 f#5 c5 g4 b4 d5 g5 b5 g5'.split()):T.put(24+i*.25,marimba(n,.6,.7),1,-.3+.6*(i%2))
    for i,n in enumerate(('g2','c3','d3','g2')):T.put(24+i*1.5,pluck(n,.6,.9));T.put(24.75+i*1.5,pluck(n,.4,.6))
    # 30: and now
    for j in range(16):T.put(29+j/16,snare(.05+.25*j/16))
    for r_ in (30,34):run_(r_,r_+4,[('d4','a4','d5','a4'),('bb3','g4','a3','c#5')],.6);theme(r_,1.1);T.put(r_,crash(.9))
    for i in range(16):T.put(30+i*.5,kick(.7) if i%2==0 else snare(.5));T.put(30.25+i*.5,hat(.6),1,.3)
    chord(T,38,('d3','a3','d4','f#4','a4','d5'),3.4,strings,1.4);chord(T,38,('d3','d4','f#4','a4'),2.2,brass,1.2);T.put(38,timp('d2',1.3,2.4));T.put(38,crash(1.,3));T.room(1.3,.17);return T

# ---- Updates: music for waiting to, and a window for every note
def update():
    T=Tape(46);T.put(2.3,noise(.03,1500,7000,.5));T.put(2.38,noise(.03,900,5000,.3))
    # 4 to 22.5: a bossa nobody asked for
    q=.44;prog=[('f2','c3',('a3','c4','e4')),('d2','a2',('f3','c4','e4')),('g2','d3',('f3','bb3','d4')),('c2','g2',('e3','bb3','d4'))]
    tune=[('a4',0,1.5),('c5',1.5,.5),('e5',2,1.5),('d5',3.5,.5),('c5',4,1.5),('a4',5.5,.5),('f4',6,2),('bb4',8,1.5),('d5',9.5,.5),('f5',10,1.5),('e5',11.5,.5),('d5',12,1),('c5',13,1),('bb4',14,1),('g4',15,1)]
    def bossa(a,z,wrong=0.):
        i=0;at=a
        while at<z:
            c=prog[(i//4)%4];k=i%4
            T.put(at,pluck(c[0] if k<2 else c[1],.4,.8));T.put(at+q*.75,pluck(c[1] if k%2 else c[0],.25,.4))
            for s in ((0,1.5) if k%2==0 else (.5,1.)):
                for n in c[2]:
                    if at+s*q<z:T.put(at+s*q,marimba(n,.4,.3),1,-.35)
            T.put(at,hat(.35),1,.4);T.put(at+q/2,hat(.22),1,.4);i+=1;at+=q
        for r in range(3):
            for n,s,d in tune:
                at=a+(r*16+s)*q
                if at<z-.1:y=sum(np.sin(2*np.pi*hz(n)*h*t_(d*q))/h**2 for h in (1,2,3));T.put(at,y*env(len(y),.03,.08)*(1+.25*np.sin(2*np.pi*5.5*t_(d*q)))*.2,1,.25)
    bossa(4.2,19.3)
    T.put(19.4,bell('c6',.8,.5));T.put(19.55,bell('f6',1.2,.5))
    bossa(21.2,23.2)
    # 23.4 to 31: windows, quicker and quicker, each a step up
    scale='c4 d4 e4 f4 g4 a4 bb4 c5 d5 e5 f5 g5 a5 bb5 c6 d6 e6 f6 g6 a6 bb6 c7'.split()
    for i,at in enumerate(windows()):T.put(at,marimba(scale[min(i,21)],.35,.8),1,(-.5,.5)[i%2]);T.put(at,noise(.012,2000,7000,.18))
    T.put(31.6,timp('c2',1.));T.put(31.6,beep(130.8,.7,.5));T.put(31.6,beep(138.6,.7,.4))
    for k in range(6):T.put(33.2+k*.42,pluck('g4' if k%2 else 'ab4',.15,.3))
    T.put(36,noise(.03,1500,7000,.5))
    # 36.4: they all fall down
    for i in range(22):T.put(36.5+i*.055,marimba(scale[21-i],.4,.8),1,(-.5,.5)[i%2])
    T.put(37.8,kick(1.2));T.put(37.8,crash(.35,1.2));T.put(39,bell('f5',1.,.5));T.put(39.16,bell('a5',1.,.5));T.put(39.32,bell('c6',1.8,.5));T.room(.6,.1);return T
def windows():
    "When each window opens"
    l=[];t=23.4;d=.95
    while t<31 and len(l)<22:l.append(round(t,3));t+=d;d=max(.17,d*.84)
    return l

# ---- The cat: on tiptoe
DROPS=[11.6,14.9,16.9,18.2,18.62,19.0,19.36,19.7,20.02,20.32,20.6]
def cat():
    T=Tape(38);q=.42
    line='d3 . f3 . g#3 a3 . d3 . c3 . c#3 d3 . . .'.split();top='. . . d5 . . c#5 . . . a4 . g#4 a4 . .'.split()
    def creep(a,z):
        i=0
        while a+i*q/1<z:
            n=line[i%16];m=top[i%16];at=a+i*q
            if n!='.':T.put(at,pluck(n,.3,.95),1,-.15)
            if m!='.':T.put(at,pluck(m,.18,.45),1,.35)
            if i%2:T.put(at,hat(.18),1,.3)
            i+=1
    creep(2.6,8.9);T.put(9.4,pluck('d3',.5,.7))
    for i,at in enumerate(DROPS):
        T.put(at-.55,sweep(900+i*20,300,.5,.12));T.put(at,bell(['e6','c6','g6','d6','a6','f6','b5','e6','c6','a5','g5'][i],1.,.55),1,rng.uniform(-.5,.5));T.put(at,noise(.05,800,5000,.4));T.put(at+.16,bell(['b6','g6','d7','a6','e7','c7','f6','b6','g6','e6','d6'][i],.5,.22),1,rng.uniform(-.5,.5))
    T.put(12.9,pluck('a4',.2,.35));T.put(13.3,pluck('g#4',.2,.35))
    creep(21.6,26.)
    for i in range(17):T.put(22.3+i*.13,noise(.02,1200,5200,.22*rng.uniform(.6,1)),1,.2)
    # Miaow
    def miaow(at,f=520,d=.85,g=1.):
        t=t_(d);c=f*(1+.38*np.sin(np.pi*(t/d)**.7))*(1+.012*np.sin(2*np.pi*6*t));ph=2*np.pi*np.cumsum(c)/SR;w=t/d;y=np.zeros(len(t))
        for k in range(1,16):
            fk=k*f*1.2;v=900+1500*np.sin(np.pi*np.minimum(1,w*1.15))**1.5;y+=np.sin(ph*k)/k**.5*np.exp(-((fk-v)/650)**2)
        T.put(at,y*env(len(t),.09,.35)*g*.6)
    miaow(27.6);miaow(32.2,470,.6,.7)
    # Purring until the end
    n=int(SR*10.4);t=np.arange(n)/SR;br=.6+.4*np.sin(2*np.pi*t/2.3);y=low(high(rng.standard_normal(n),35),190)*(.55+.45*np.sign(np.sin(2*np.pi*25*t)))*br;T.put(27.4,y*env(n,1.2,2.2)*1.1)
    T.room(.6,.11);return T

# ---- The tape: too far back, and then much too far
ERAS=[9.6,13.2,16.8,20.4,24.]
def rewind():
    T=Tape(38.5)
    for i,n in enumerate(('c4','e4','g4','c5')):T.put(.4+i*.13,bell(n,1.2,.4))
    def tape(at,d,up=True,g=1.):
        t=t_(d);y=np.zeros(len(t));k=0
        while k<len(t):
            m=int(SR*rng.uniform(.03,.075));f=rng.uniform(900,3300)*(1.25 if up else .9);e=min(len(t),k+m);u=np.arange(e-k)/SR;y[k:e]+=np.sin(2*np.pi*(f*u+rng.uniform(-6000,6000)*u*u))*np.hanning(e-k+2)[1:-1];k+=int(m*.8)
        y+=high(rng.standard_normal(len(t)),2500)*.10+np.sin(2*np.pi*np.cumsum(np.linspace(180,420,len(t)) if up else np.linspace(420,180,len(t)))/SR)*.12;T.put(at,y*env(len(t),.12,.08)*g*.42)
    def clunk(at):T.put(at,kick(.9));T.put(at,noise(.05,500,3500,.6));T.put(at+.07,noise(.03,900,4500,.3))
    clunk(2.5);tape(2.6,4.3);clunk(6.95)
    for i,n in enumerate(('g4','c5','e5')):T.put(7.1+i*.12,bell(n,1.,.4))
    clunk(8.5);tape(8.55,1.05)
    for k,at in enumerate(ERAS):
        clunk(at-.03)
        if k<4:clunk(at+2.5);tape(at+2.55,1.05)
    a=ERAS[0]
    for i,n in enumerate('a2 a2 c3 d3 a2 g2 a2 e2 a2 a2'.split()):T.put(a+.1+i*.235,saw(hz(n),.17,(0,),900)*env(int(SR*.17),.004,.04)*.6);T.put(a+.1+i*.235,hat(.7));
    for i in range(5):T.put(a+.1+i*.47,kick(.8));T.put(a+.335+i*.47,snare(.35))
    a=ERAS[1]
    for i,n in enumerate('g3 b4 d5 d3 a4 f#5 g3 b4 g5'.split()):T.put(a+.12+i*.26,piano(n,.22,.55,False)+0);T.put(a+.12+i*.26,pluck(n,.2,.5))
    a=ERAS[2]
    for i,(s,g) in enumerate(((0,1),(.5,.6),(.75,.6),(1.,1),(1.5,.6),(1.75,.6),(2.,1.))):T.put(a+.1+s,timp('a1' if g==1 else 'e2',g*.9,.6))
    a=ERAS[3];t=t_(2.);y=low(rng.standard_normal(len(t)),500)*(.6+.4*np.sin(2*np.pi*31*t));y+=np.sin(2*np.pi*np.cumsum(95*(1+.5*np.sin(np.pi*t/2)))/SR)*(.7+.3*np.sign(np.sin(2*np.pi*31*t)));T.put(a+.15,y*env(len(t),.25,.8)*.7)
    # Before anything: quiet, one low note, and a bang
    a=ERAS[4];T.put(a+.2,pad('c1',3.,1.3));T.put(a+.2,pad('g1',3.,.8));T.put(a+3.2,timp('c1',1.8,3));T.put(a+3.2,crash(1.4,3.));r=noise(3,30,700,1.);T.put(a+3.2,r*np.exp(-np.linspace(0,5,len(r)))*1.3)
    tape(28.6,3.6,False,.9);clunk(32.25)
    for i,n in enumerate(('c4','e4','g4','bb4','d5')):T.put(32.7+i*.1,bell(n,2.,.4),1,-.4+i*.2)
    T.room(.6,.09);return T
ALL={'launch':launch,'film':film,'news':news,'update':update,'cat':cat,'rewind':rewind}
if __name__=='__main__':
    for n in sys.argv[2:] or ALL:ALL[n]().save(n,sys.argv[1])
    if 'update' in (sys.argv[2:] or ALL):print('windows',windows())
