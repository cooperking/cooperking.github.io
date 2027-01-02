/* moods: how somebody is, and the colours of it. the disc gives a mixture */
const MOODS=[
{n:'Middling',id:'middle',talk:2,step:1,odd:1,breaths:1,show:3,less:0,rate:1,c:['#c8ff3d','#5b21d9','#ff7a1a','#9fe3ff','#ffffff','#ff5aa5'],say:'Is there something? You can say. Or not say.'},
{n:'Playful',id:'playful',talk:2,step:1,odd:2,breaths:1,show:3,less:0,rate:1.03,c:['#ff5ab8','#d6006f','#ff8a1f','#7dffcf','#ffffff','#ffe600'],say:'Something is hiding. We go and poke it?'},
{n:'Curious',id:'curious',talk:1,step:1,odd:2,breaths:0,show:3,less:0,rate:1.01,angle:'bring',c:['#ffe45c','#0a6f7a','#ffb35c','#b6f5ec','#ffffff','#5fe0d0'],say:'Show me. I’ve never seen one of those.'},
{n:'Restless',id:'restless',talk:1,step:2,odd:1,breaths:0,show:3,less:0,rate:1.03,c:['#ffd21f','#a31f0a','#ff6a00','#ffe08a','#ffffff','#ff7b2e'],say:'You’ve got legs. I’ve got ideas.'},
{n:'Serious',id:'serious',talk:0,step:1,odd:0,breaths:1,show:3,less:0,rate:1,c:['#5b21d9','#3f12a6','#5b21d9','#5b21d9','#ffffff','#5b21d9'],f:'wwwwkw',acc:'#d5c6ff',say:'What needs doing?'},
{n:'Fed up',id:'fedup',talk:1,step:1,odd:1,breaths:1,show:2,less:0,rate:.96,c:['#ffb000','#6d0a10','#ff8f6b','#ffc9bd','#ffffff','#c81e1e'],f:'kwkkkw',acc:'#ffb000',say:'I don’t want to do it either.',hard:'It’s a stupid job. We could get rid of some of it.'},
{n:'Tired',id:'tired',talk:1,step:0,odd:.5,breaths:2,show:2,less:1,rate:.94,c:['#8fa2ff','#131a42','#3c4ea8','#a9b6ff','#1d2760','#222e70'],f:'kwwkww',acc:'#ffe08a',say:'It can be very small.',hard:'You’re tired. That’s all right. One small thing.'}];
let mood=[0,0];try{const m=JSON.parse(localStorage.getItem('griffmoods'));if(Array.isArray(m)&&m.every(Number.isFinite))mood=m.slice(0,2)}catch(e){}
const M=()=>Math.hypot(...mood)<.3?MOODS[0]:MOODS[1+(Math.round(Math.atan2(mood[1],mood[0])/(Math.PI/3))+6)%6];
/* the spot on the disc is a mixture: the two moods either side of it, and the middle the nearer it is to that. [mood, share], biggest first */
function blend(){const r=Math.min(1,Math.hypot(...mood)),mid=Math.max(0,1-r/.72),a=((Math.atan2(mood[1],mood[0])/(Math.PI/3))+6)%6,i=Math.floor(a),t=a-i,l=[[MOODS[0],mid],[MOODS[1+i%6],(1-mid)*(1-t)],[MOODS[1+(i+1)%6],(1-mid)*t]].filter(x=>x[1]>.07),n=l.reduce((k,x)=>k+x[1],0);return l.map(([m,w])=>[m,w/n]).sort((x,y)=>y[1]-x[1])}
const share=id=>(blend().find(x=>x[0].id===id)||[0,0])[1];
const oneMood=(u,l=blend())=>{for(const [m,w] of l){if(u<w)return m;u-=w}return l[0][0]};
function moodSay(){const l=blend().filter(x=>x[0]!==MOODS[0]),n=l.reduce((k,x)=>k+x[1],0),r=Math.hypot(...mood);if(n<.15)return 'Middling';const [a,b]=l.map(x=>x[0].n.toLowerCase()),k=b?l[1][1]/n:0,mild=n<.6,t=k<.15?(mild?'a bit ':r>.92?'very ':'')+a:k<.38?(mild?'a bit ':r>.92?'very ':'')+a+(mild?', a touch ':', a bit ')+b:(mild?'a bit ':r>.92?'very ':'')+a+' and '+b;return t[0].toUpperCase()+t.slice(1)}
/* no characters if it's mostly serious. otherwise dry or garbled, from page to page, by how much of each there is */
let pageNo=0;
const tone=()=>{if(!M().talk)return 0;const n=pageNo;const l=blend().filter(x=>x[0].talk),k=l.reduce((a,x)=>a+x[1],0);return l.length?oneMood(n*.618034%1,l.map(([m,w])=>[m,w/k])).talk:M().talk};
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const toLab=h=>{const [r,g,b]=lin(h),l=Math.cbrt(.4122*r+.5363*g+.0515*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return [.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
const fromLab=([L,a,b])=>{const l=(L+.3963*a+.2158*b)**3,m=(L-.1056*a-.0639*b)**3,s=(L-.0895*a-1.2915*b)**3;return '#'+[4.0767*l-3.3077*m+.231*s,-1.2685*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s].map(v=>{v=Math.max(0,Math.min(1,v));v=v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;return Math.round(v*255).toString(16).padStart(2,'0')}).join('')};
/* colours mixed by share. the colourfulness is mixed too, so two bright ones don't meet in a grey */
const mixed=l=>{if(l.length===1)return l[0][0];const q=l.map(([h,w])=>[toLab(h),w]),v=[0,1,2].map(i=>q.reduce((k,[x,w])=>k+x[i]*w,0)),c=q.reduce((k,[x,w])=>k+Math.hypot(x[1],x[2])*w,0),n=Math.hypot(v[1],v[2]),f=n>.02?Math.min(2.2,c*.85/n>1?c*.85/n:1):1;return fromLab([v[0],v[1]*f,v[2]*f])};
const light=h=>{const [r,g,b]=lin(h);return .2126*r+.7152*g+.0722*b},inkOn=h=>{const k=light(h);return 1.05/(k+.05)>(k+.05)/.056?'#fff':'#160a24'};
function tint(){const m=M(),l=blend(),r=document.documentElement;for(let i=0;i<6;i++){const h=mixed(l.map(([x,w])=>[x.c[i],w]));r.style.setProperty('--c'+i,h);r.style.setProperty('--f'+i,l.length===1?(m.f?m.f[i]==='w':i===1)?'#fff':'#160a24':inkOn(h))}r.style.setProperty('--acc',mixed(l.map(([x,w])=>[x.acc||x.c[0],w])));r.classList.toggle('plain',!m.talk);for(const x of MOODS)r.classList.toggle('m-'+x.id,x===m);const t=document.querySelector('meta[name=theme-color]');if(t)t.content=getComputedStyle(r).getPropertyValue('--c5').trim()}
tint();
