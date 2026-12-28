(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='b1585cc382'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('b1585cc382'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The live link between a page and its quiz. QuizLink(api,code) is used like a WebSocket: onopen, onmessage, onclose, send, close, readyState.
// It is one wherever a WebSocket opens. Where none does, the same messages go by ordinary requests to /link/CODE, whose answers are left open or, where something on the way holds them back, end with each message.
// While it goes by requests it tries a WebSocket now and then, and moves over without the page knowing. way: 'web', 'stream' or 'poll'. only: just that one, for the page that checks connections. QUIZ_ALSO, where a page has it, is the service’s own address, which is tried first, and every second time from there on
{
const KEPT='quiz-link',HOUR=36e5,now=()=>Date.now(),nap=ms=>new Promise(r=>setTimeout(r,ms));
// What worked on this device, for six hours
const last=()=>{try{const x=JSON.parse(localStorage.getItem(KEPT));return x&&now()-x.at<6*HOUR&&['stream','poll'].includes(x.w)?x.w:''}catch{return''}};
const learn=w=>{try{if(w==='web')localStorage.removeItem(KEPT);else localStorage.setItem(KEPT,JSON.stringify({w,at:now()}))}catch{}};
let brief=0,turns=window.QUIZ_ALSO?1:0,naps=0;const looks=()=>now()-(QuizLink.again||0)<30000;
function QuizLink(api,code,only=''){
  const ws_=u=>u.replace(/^http/,'ws'),base=ws_(api),url=`${api}/link/${code}`,L={readyState:0,way:'',onopen:null,onmessage:null,onclose:null,send,close};
  // web: the WebSocket in use. ses: what is known of the way by requests. tries: WebSockets being opened, movers: ones to take over from requests
  let web=null,ses=null,over=false,why=[1006,''],dialled=false,asked=false,heard=now(),opened=0,grace=0,pinged=0,resting=false,ticked=now();const tries=new Set(),movers=new Set(),timers=new Set();
  const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(!over)f()},ms);timers.add(t);return t};
  const post=(o,signal,more)=>fetch(url,{method:'POST',body:JSON.stringify(o),signal,cache:'no-store',...more});
  // An error in the page is the page's own, and doesn't stop the link
  const safe=f=>{try{f()}catch(e){setTimeout(()=>{throw e})}},hear=t=>{if(over||L.readyState!==1)return;if(t==='{"there":1}')return hid(true);safe(()=>L.onmessage?.({data:t}));if(t.includes('"paused":{"alone":1'))hid(true)};
  // Whether this page can be seen: a quiz that runs itself stands still while nobody sees it. there: only said when it can
  const hid=there=>{if(there!==true||!document.hidden)send(`{"hid":${document.hidden?1:0}}`)};
  const begin=way=>{L.way=way;heard=now();if(L.readyState)return;L.readyState=1;opened=now();safe(()=>L.onopen?.({}));hid()};
  function finish(){over=true;document.removeEventListener('visibilitychange',hid);timers.forEach(clearTimeout);clearInterval(clock);removeEventListener('pagehide',leave);removeEventListener('pageshow',back);removeEventListener('online',look);navigator.connection?.removeEventListener?.('change',look);unrest();for(const w of [...tries,...movers])shut(w);tries.clear();movers.clear()}
  // The link has gone. The page is told once
  function lost(code_=1006,reason=''){
    if(over)return;if(web&&code_===1006&&opened&&now()-opened<20000){if(++brief>1){learn('stream');brief=0}}else if(web)brief=0;
    finish();if(web)shut(web);if(ses)drop();L.readyState=3;L.why=`${code_} ${reason}`;L.onclose?.({code:+code_,reason});
  }
  const shut=w=>{w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}};
  const drop=(say=true)=>{const s=ses;ses=null;if(!s)return;s.stop?.abort();if(say&&s.s&&!s.gone)post({s:s.s,bye:1},undefined,{keepalive:true}).catch(()=>{})};
  // A page that takes a new link by itself while it rests only looks as well
  function close(){if(over)return;if(resting)QuizLink.again=now();finish();if(web)shut(web);drop();L.readyState=3}
  // After one way in has failed: the other, and when there is none left, the end of this link
  function next(){if(over||resting||L.readyState)return;if(!asked&&only!=='web')return ask();if(!dialled&&(!only||only==='web'))return dial();if(!tries.size&&!ses)lost(...why)}

  // ---- By WebSocket
  const open=q=>new WebSocket(turns%2?`${ws_(window.QUIZ_ALSO||api)}/?live=${code}&${q}`:`${base}/live/${code}?${q}`);
  function dial(){
    dialled=true;let w;try{w=open('v=1'+(looks()?'&again=1':''))}catch{setTimeout(next,0);return}
    tries.add(w);
    const failed=()=>{clearTimeout(slow);tries.delete(w);turns++;if(ses&&L.readyState===1)learn(ses.way);next()},slow=later(()=>{shut(w);failed()},15000);
    w.onclose=e=>{
      if(over)return;
      // The service answered, and said no
      if(e.code===4009){tries.delete(w);clearTimeout(slow);return rest()}if(e.code>=4000&&!L.readyState)return lost(e.code,e.reason);
      if(!L.readyState)why=[e.code,e.reason];failed();
    };
    // A WebSocket counts as open once something has come through it
    w.onmessage=e=>{
      if(over)return;clearTimeout(slow);tries.delete(w);if(L.readyState===1){movers.add(w);return move(w)}
      drop();take(w);begin('web');learn('web');hear(e.data);
    };
  }
  function take(w){
    web=w;w.onopen=null;w.onmessage=e=>{heard=now();pinged=0;if(L.readyState===1)hear(e.data)};
    w.onclose=e=>{if(e.code!==4009)return lost(e.code,e.reason);web=null;rest()};w.onerror=null;
  }
  // From requests to a WebSocket that has opened: what has been sent is finished first, and the service passes on what hasn't been fetched
  async function move(w){
    if(w.moving)return;w.moving=true;const s=ses,stay=()=>{shut(w);movers.delete(w);if(ses===s&&s){s.held=false;push()}};
    if(!s||s.held||!s.s){shut(w);movers.delete(w);return}s.held=true;for(let i=0;s.busy&&i<200&&!over;i++)await nap(50);
    if(over||ses!==s||s.busy||w.readyState!==1)return stay();
    const t=later(stay,6000);w.onclose=()=>{clearTimeout(t);stay()};
    w.onmessage=e=>{
      if(!e.data.startsWith('{"moved"'))return;clearTimeout(t);const l=JSON.parse(e.data).moved;if(!l||ses!==s)return stay();
      movers.delete(w);s.gone=true;take(w);ses=null;s.stop?.abort();begin('web');learn('web');opened=now();
      for(const x of s.out)w.send(x[1]);
      for(const [n,t]of l)if(n>s.got){s.got=n;hear(t)}
    };
    try{w.send(JSON.stringify({move:s.s,got:s.got}))}catch{stay()}
  }

  // ---- By requests
  async function ask(){
    if(ses||over||web||resting)return;asked=true;const s=ses={s:'',got:0,n:0,out:[],busy:0,held:false,way:only||last()||'stream'},stop=s.stop=new AbortController(),t=setTimeout(()=>stop.abort(),20000),again=looks();
    try{
      const from=now(),r=await post({open:again?'again':1,v:1},stop.signal),text=await r.text();
      if(!r.ok){
        let o;try{o=JSON.parse(text)}catch{}if(over||ses!==s)return;
        if(o?.error){why=[4000,`${r.status} ${o.error}`];if(r.status===404)return lost(...why)}throw 0;
      }
      const l=text.split('\n').filter(Boolean).map(x=>JSON.parse(x));s.s=l.shift().s;
      if(over||ses!==s){post({s:s.s,bye:1},undefined,{keepalive:true}).catch(()=>{});return}
      s.trip=now()-from;s.got=l.length?l[l.length-1][0]:0;fetchOn(s);begin(s.way);for(const x of l)hear(x[1]);
      if(dialled&&!tries.size)learn(s.way);let i=0;const retry=()=>{if(ses!==s||only)return;if(!movers.size&&!tries.size&&navigator.onLine!==false)climb();later(retry,QuizLink.after[Math.min(++i,QuizLink.after.length-1)])};later(retry,QuizLink.after[0]);
    }catch{if(ses===s){ses=null;next()}}finally{clearTimeout(t)}
  }
  // Tries a WebSocket while everything goes by requests
  function climb(){let w;try{w=open('later=1&v=1')}catch{return}movers.add(w);const no=()=>{shut(w);movers.delete(w);turns++},t=later(no,15000);w.onclose=()=>{clearTimeout(t);no()};w.onopen=()=>{clearTimeout(t);move(w)}}
  // Fetches what is new, one request after another
  async function fetchOn(s){
    let bad=0,cuts=0;const live=()=>!over&&ses===s,line=x=>{
      if(!x)return;const o=JSON.parse(x);heard=now();
      if(Array.isArray(o)){if(o[0]>s.got){s.got=o[0];hear(o[1])}}
      else if(o.shut){s.gone=true;if(o.shut[0]===4009)rest();else lost(...o.shut)}
    };
    while(live()&&!resting){
      const open=s.way==='stream',stop=s.stop=new AbortController(),from=now();let t,first=false;const still=ms=>{clearTimeout(t);t=setTimeout(()=>stop.abort(),ms)};
      try{
        still(open?Math.min(6000,Math.max(2000,s.trip*4)):23000);
        const r=await post({s:s.s,got:s.got,w:s.way},stop.signal);if(!live())return;
        if(r.status===410||r.status===404){s.gone=true;return lost(1006,'the quiz service restarted')}if(!r.ok)throw 0;
        if(open&&r.body?.getReader&&window.TextDecoder){
          const rd=r.body.getReader(),d=new TextDecoder();let rest='';
          for(;;){const x=await rd.read();if(!live())return;if(x.done)break;first=true;still(14000);rest+=d.decode(x.value,{stream:true});const l=rest.split('\n');rest=l.pop();for(const y of l){line(y);if(!live())return}}
        }else{if(open){s.way=L.way='poll';stop.abort();clearTimeout(t);continue}still(60000);for(const y of (await r.text()).split('\n')){line(y);if(!live())return}}
        bad=0;heard=now();clearTimeout(t);if(open&&now()-from<5000&&++cuts>4)s.way='poll';
      }catch{
        clearTimeout(t);if(!live())return;
        // Nothing came through the open answer on a connection that was working, or it was cut short again: from now on each answer ends
        if(now()-from>60000)cuts=0;if(open&&!s.woke&&((!first&&from-heard<3000)||++cuts>2)){s.way='poll';if(last())learn('poll')}
        if(s.woke){s.woke=false;continue}
        if(now()-heard>25000)return lost(1006,'no answer');await nap(Math.min(4000,250*2**bad++));
      }
      L.way=s.way;
    }
  }
  // Sends what is waiting, in order, one request at a time. One that isn't answered is sent again as it was, and the service leaves out what it has
  async function push(){
    const s=ses;if(!s||!s.s||s.busy||s.held||!s.out.length||over)return;
    let k=0,n=0;while(k<s.out.length&&k<200&&(!k||n+s.out[k][1].length<1e6))n+=s.out[k++][1].length;const l=s.out.slice(0,k);s.busy=now();const from=now();let bad=0;
    while(!over&&ses===s){
      const stop=new AbortController(),t=setTimeout(()=>stop.abort(),12000+n/6);
      try{const r=await post({s:s.s,got:s.got,n:l[0][0],m:l.map(x=>x[1])},stop.signal);if(r.status===410||r.status===404){s.gone=true;return lost(1006,'the quiz service restarted')}if(r.status===413){s.out.splice(0,k);break}if(!r.ok)throw 0;await r.text();s.out.splice(0,k);heard=now();break}
      catch{if(now()-from>25000+n/6)return lost(1006,'no answer');await nap(Math.min(3000,250*2**bad++))}finally{clearTimeout(t)}
    }
    s.busy=0;if(ses===s)push();
  }
  // The service has let this page go, as nobody needs the quiz now. The page says so, and comes back when it is touched. By itself it looks again every five minutes for two hours, and then after twice as long each time, up to an hour
  const EV=['pointerdown','keydown','visibilitychange'];let note=null;
  const wake=e=>{if(!resting||e?.type==='visibilitychange'&&document.hidden)return;naps=0;lost(4009,'quiet')};
  const unrest=()=>{EV.forEach(k=>document.removeEventListener(k,wake,true));note?.remove();note=null};
  function rest(){
    if(resting||over)return;resting=true;for(const w of [...tries,...movers])shut(w);tries.clear();movers.clear();asked=dialled=true;for(const k of EV)document.addEventListener(k,wake,true);later(()=>{QuizLink.again=now();resting=false;lost(4009,'quiet')},Math.min(HOUR,3e5*2**Math.max(0,naps++-23)));
    if(!document.body)return;const e=note=document.createElement('div');e.id='resting';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);background:#fff;color:#1c1420;border-radius:8px;padding:10px 16px;font-weight:700;font-size:18px;font-size:max(16px,1.6vw);line-height:1.3;font-family:inherit;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;text-align:center;z-index:60;box-shadow:0 4px 18px #0006';
    e.textContent=`This page is resting. ${document.body.classList.contains('tv')?'Press any button on the remote':matchMedia('(pointer:coarse)').matches?'Touch it anywhere':'Click anywhere, or press any key,'} to bring it back.`;document.body.append(e);
  }

  function send(t){
    // What a page says by itself doesn't wake it
    if(L.readyState!==1)return;if(resting){if(t==='ping')setTimeout(()=>hear('pong'),0);return}
    if(t!=='ping'&&t.length>20000)grace=Math.max(now(),grace)+t.length/25;
    if(web){if(web.readyState!==1)return;web.send(t);if(t==='ping'&&!pinged)pinged=now();return}
    const s=ses;if(!s)return;
    if(t==='ping'){if(now()-heard<25000&&(!s.busy||now()-s.busy<4000||now()<grace))setTimeout(()=>hear('pong'),0);return}
    // A press waits for nothing in front of it
    if(t.startsWith('{"buzz":')){const go=n=>post({s:s.s,now:t}).catch(()=>{if(n&&ses===s&&!over)setTimeout(()=>go(n-1),200)});go(3);return}
    s.out.push([++s.n,t]);if(s.out.length===1)Promise.resolve().then(push);
  }

  // ---- Noticing that a link has died: a ping that isn't answered, a computer that has been asleep, a change of network
  let quick=0;
  function look(){if(over)return;if(web){quick=now();try{web.send('ping')}catch{}}else if(ses?.s&&!resting){ses.woke=true;ses.stop?.abort()}}
  const clock=setInterval(()=>{
    const t=now(),slept=t-ticked>10000;ticked=t;if(L.readyState!==1)return;if(slept){look();return}
    // Something large on its way up leaves no room for an answer
    if(t<grace){if(t-heard>2500)hear('pong');pinged=quick=0;return}
    if(!web)return;if(quick&&heard>=quick)quick=0;if(quick&&t-quick>4000)return lost(1006,'no answer');if(pinged&&t-pinged>7000&&heard<pinged)return lost(1006,'no answer');
  },1000);
  // A page that goes leaves at once. One that the browser brings back starts again
  const leave=()=>{if(ses?.s){const b=JSON.stringify({s:ses.s,bye:1});ses.gone=true;try{if(!navigator.sendBeacon?.(url,b))throw 0}catch{post({s:ses.s,bye:1},undefined,{keepalive:true}).catch(()=>{})}}};
  const back=e=>{if(e.persisted)lost(1006,'')};
  addEventListener('pagehide',leave);document.addEventListener('visibilitychange',hid);addEventListener('pageshow',back);addEventListener('online',look);navigator.connection?.addEventListener?.('change',look);

  // The way that worked last time goes first. The other follows if it fails or is slow
  if(only==='web')dial();else if(only||last()){ask();if(!only)later(()=>{if(!L.readyState&&!dialled)dial()},5000)}
  else{dial();later(()=>{if(!L.readyState&&!asked)ask()},2500)}
  return L;
}
// How long to wait before each try to move from requests to a WebSocket
QuizLink.after=[4e4,18e4,6e5,18e5];
// A request that is made again, a few times, when it doesn't get through
QuizLink.fetch=async(u,o,tries=3)=>{for(let i=1;;i++)try{return await fetch(u,o)}catch(e){if(i>=tries||o?.signal?.aborted)throw e;await nap(700*i)}};
window.QuizLink=QuizLink;
}
