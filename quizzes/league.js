(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='1d060b465c'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('1d060b465c'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Leagues: people who play today's quiz each day, wherever they are, and see how the others did. QZ.league keeps what this device knows of them, asks the service about them, and draws them.
// The home page, a television's first page and playing on your own use it. While leagues are off or their part of the day is used up, everything here gives nothing and the quiz goes on without it
{
const {esc}=QZ,{get,put,dayId,dateOf,num,some}=QZ.been,API=QZ.API||'',MIN=60000,ASK=5*MIN,cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
// ---- What is kept on the device, for whoever is playing on it now: 'leagues' [{id, j, v as the service last gave it, at, hid: the news that this person was taken out has been read}], 'key' their own, 'calls' {league: {k what the children here call people, g what everybody else does: {person: name}}}, 'week-seen' {league: the last week whose end was shown}, 'nudged' {person: when}, 'results' {a day, or a day/a child: {day, m, set, ms, a what was answered, late, kid, sent, had: it has been counted}}
const all=()=>get('leagues',[]),keep=l=>put('leagues',l.length?l.slice(0,6):null);
// The ones this person is in, or plays in for a child; the ones this device is a screen of, where everybody plays; the ones that haven't said yes yet; and the ones this person has left or been taken out of
const list=()=>all().filter(l=>!l.v?.screen&&!l.v?.wait&&(!l.v?.out||l.v.me)),screens=()=>all().filter(l=>l.v?.screen),asked=()=>all().filter(l=>l.v?.wait),left=()=>all().filter(l=>l.v?.out&&!l.v.me);
const key=()=>{let k=get('key','');if(!k){k=[...crypto.getRandomValues(new Uint32Array(24))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');put('key',k)}return k};
const add=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10),place=d=>(new Date(d+'T00:00Z').getUTCDay()+6)%7,monday=d=>add(d,-place(d));
// Whether a day's quiz still counts: this week's days do until it ends. Whether its result is still taken: also on the Monday after, for one that hadn't got through
const counts=(d,now=dayId())=>d<=now&&d>=monday(now),taken=d=>d<=dayId()&&d>=monday(add(dayId(),-1));
const weekday=d=>dateOf(d).toLocaleDateString('en-GB',{weekday:'long'}),its=d=>d===dayId()?'today’s':d===add(dayId(),-1)?'yesterday’s':`${weekday(d)}’s`,until=()=>place(dayId())===6?'until midnight tonight':'until Sunday night';

// ---- Whether there are leagues: the same switch as Play with friends, asked at most every ten minutes
const known=()=>{try{const k=JSON.parse(localStorage.getItem('quiz-friends'));return k&&typeof k.on==='boolean'?k:null}catch{return null}},off=until=>put('league-off',until);
const on=()=>!!known()?.on&&!(get('league-off',0)>Date.now());
let asking=null;
function door(){
  const k=known();if(k&&Date.now()-k.at<10*MIN)return Promise.resolve(on());
  return asking||=fetch(API+'/api/friends/door').then(r=>r.json()).then(o=>{if(typeof o.on==='boolean')localStorage.setItem('quiz-friends',JSON.stringify({on:o.on,at:Date.now()}));return on()}).catch(()=>on()).finally(()=>{asking=null});
}
// Does something as somebody who plays on this device, whoever is playing now. Nothing, if they aren't here any more
const within=(w,f)=>{const B=QZ.been,now=B.who();if(now===w)return f();if(w&&!B.people().some(p=>p.id===w))return;B.be(w);try{return f()}finally{B.be(now)}};
// Asks the service something, and keeps what it says. {no}: why it couldn't be done, 'net' when it didn't get through
async function ask(op,o={},last=false){
  let r;const as=QZ.been.who();try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000),x=await fetch(API+'/api/league',{method:'POST',body:JSON.stringify({op,me:key(),day:dayId(),...(['result','start','join'].includes(op)?{z:-new Date().getTimezoneOffset()/60}:{}),...o}),signal:c.signal,keepalive:last});clearTimeout(t);r=await x.json()}catch{return{no:'net'}}
  if(r.error)return{no:r.error==='league'?'bad':'net'};if(r.no==='off'){try{localStorage.setItem('quiz-friends',JSON.stringify({on:false,at:Date.now()}))}catch{}}else if(r.no==='today'&&op!=='see')off(Date.now()+30*MIN);else if(!known()?.on)try{localStorage.setItem('quiz-friends',JSON.stringify({on:true,at:Date.now()}))}catch{}
  // What comes back belongs to whoever asked, even if somebody else is playing here by now
  within(as,()=>{
  if(r.leagues){const l=all();let let_in=0;for(const v of r.leagues){const i=l.findIndex(x=>x.id===v.id);if(l[i]?.v?.wait&&v.me)let_in=1;if(v.gone){if(i>=0)l.splice(i,1)}else{const x={id:v.id,j:v.j||l[i]?.j,v,at:Date.now(),...(v.out&&l[i]?.hid?{hid:1}:{})};if(i>=0)l[i]=x;else if(l.length<6)l.push(x)}}keep(l);adopt();if(let_in){const o=results();for(const k in o)if(o[k].sent)o[k]={...o[k],sent:0,had:1};put('results',o);setTimeout(()=>deliver().then(changed))}}
  if(r.all)put('league-all',{day:o.rs?.some(r=>r.day===dayId())?dayId():o.rs?.at(-1)?.day||dayId(),...r.all});
  });return r;
}
// What was played on this device, and hasn't been over for more than a week. Before the week could be caught up there was one result, 'result'
function results(){const o=get('results',{}),was=get('result',null),from=add(dayId(),-8);if(was?.day){o[was.day]||={...was};put('result',null)}for(const k in o)if(o[k].day<from)delete o[k];return o}
const store=(k,r)=>{const o=results();o[k]=r;put('results',o)},wire=({day,m,set,ms,a,late,had,x})=>({day,m,set,ms,...(x?{x:1}:{}),...(a?{a}:{}),...(late?{late:1}:{}),...(had?{had:1}:{})}),ids=()=>list().map(l=>l.id),back=()=>left().filter(l=>l.v.out.by&&l.v.out.d>=add(dayId(),-14)).map(l=>l.id);
// The person this device plays for: c is 1 or 2 for a child, whose five questions these are, and 0 for everybody else
const self=()=>{const l=list().map(x=>x.v).filter(Boolean),c=l.map(v=>v.p.find(p=>p[0]===v.me)?.[2]||0);return{c:c.length&&c.every(Boolean)?c[0]:0}};
// The children who play on this device, this person among them when they are one: {id, n, c, y which of four steps their questions are on, t how many days they have played, in: [[league, person]]}. The same name in two leagues is one child
const short=n=>[...n.toLowerCase()].reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261).toString(36);
function children(ls=list()){const l=[];for(const {id,v} of ls)for(const [i,n,c,mine,y] of v?.p||[])if(mine){let k=l.find(k=>k.id===short(n));if(!k)l.push(k={id:short(n),n,c,y:c===2?4:y||2,t:0,in:[]});k.in.push([id,i]);k.t=Math.max(k.t,v.n?.[i]||0)}return l}
// The page is drawn again when something here has changed by itself
const changed=()=>document.dispatchEvent(new CustomEvent('league'));
// What hasn't gone yet goes first. Otherwise the leagues are asked about, once in five minutes at most
async function refresh(now){
  if(!await door())return false;if(waiting().length)return deliver();
  const l=[...ids(),...back(),...[...screens(),...asked()].map(l=>l.id)],at=get('league-at',0),t=results()[dayId()];if(!l.length||!now&&Date.now()-at<(list().some(x=>x.v?.p.length>1)?ASK:MIN/2)&&[...list(),...screens()].every(x=>x.v?.day===dayId()))return false;
  put('league-at',Date.now());const o=await ask('see',{ids:l,...(t?{all:1,set:t.set,s:half(t.m)}:{})});return!o.no;
}
const half=m=>[...m].reduce((s,x)=>s+(x==='3'?0:+x),0),waiting=()=>Object.entries(results()).filter(([,r])=>!r.sent&&taken(r.day)&&(r.kid?children().some(k=>k.id===r.kid):r.x?!self().c&&results()[r.day]?.sent:r.m.length===(self().c?5:10)));
let sending=null;
function deliver(){
  return sending||=(async()=>{
    const as=QZ.been.who(),l=waiting();if(!l.length||!await door()||QZ.been.who()!==as)return false;put('league-at',Date.now());let went=true;
    // One request for this device's person, and one for each child
    for(const kid of new Set(l.map(([,r])=>r.kid||''))){
      const mine=l.filter(([,r])=>(r.kid||'')===kid),k=kid&&children().find(k=>k.id===kid),o=await ask('result',{...(k?{ids:k.in.map(x=>x[0]),as:k.in.map(x=>x[1])}:{ids:ids()}),rs:mine.map(([,r])=>wire(r))});
      if(o.no&&!['day','bad'].includes(o.no))return false;within(as,()=>{for(const [n,r] of mine)store(n,{...r,sent:1,had:1})});if(QZ.been.who()!==as)return went;went=went&&!o.no;
    }return went;
  })().finally(()=>{sending=null});
}
// A day's quiz is finished: its marks go once, to every league this device is in, and today's into how everyone did
// A quiz that is left part of the way goes to this person's other devices. m: a mark for each question, and - for the ones to come
let gone_='';
function leaveOff(day,set,m){const l=list().filter(x=>x.v?.two&&x.v.p.find(p=>p[0]===x.v.me&&!p[2])).map(x=>x.id),k=day+m;if(!l.length||gone_===k||!on()||!counts(day)||!/[0-3]/.test(m)||!m.includes('-'))return;gone_=k;ask('half',{ids:l,h:{d:day,q:set,m}},true)}
// What was left on another device: the marks so far, for the same questions
const pickUp=(day,set)=>list().map(x=>x.v?.h).find(h=>h?.d===day&&h.q===set)?.m||'';
function played(r){if(!taken(r.day))return Promise.resolve(false);const k=r.x?r.day+'/x':r.kid?`${r.day}/${r.kid}`:r.m.length===5?r.day+'/5':r.day,was=results()[k];if(was?.sent)return Promise.resolve(false);if(!was)store(k,r);return deliver()}
// Beginning one or joining one takes along whatever has been played this week. A child who has a device of their own takes the five
async function enter(op,o){const as=QZ.been.who(),n=o.c?5:10,l=Object.entries(results()).filter(([,r])=>!r.kid&&!r.x&&r.m.length===n&&taken(r.day)),x=await ask(op,{...o,...(op==='join'?{w:1}:{}),...(l.length?{rs:l.map(([,r])=>wire(r))}:{})});if(!x.no&&!x.waits)within(as,()=>{for(const [k,r] of l)store(k,{...r,had:1,sent:1})});return x}
const HERE=()=>QZ.home()+'solo.html',link=(l,v='')=>`${HERE()}#l=${l.id}${l.j}${v}`,site=()=>HERE().replace(/solo\.html$/,'');
// How a day went, as far as this person may know: {person: {s, m, q, a, r, w, b, l}}
const dayIn=(v,d)=>v&&(d===v.day?v.got:v.days?.[d])||null;
// This person's result of a day as it was counted, wherever they played it: the first go stands
function counted(d){for(const {v} of list()){const x=dayIn(v,d)?.[v?.me];if(x?.m?.length===10)return x}return null}
// The scores that count go with this device's own, so that it knows what was played on another
function adopt(){
  if(self().c)return;const me=get('me',{days:{},best:{},games:0});let any=0;me.days||={};for(const {v} of list()){const w=v.week.find(r=>r.i===v.me)?.d||[],from=monday(v.day),l=w.map((s,i)=>[add(from,i),s]);for(const [d,x] of Object.entries({...v.days,...(v.got?{[v.day]:v.got}:{})}))l.push([d,x[v.me]?.s]);for(const [d,s] of l)if(s!==null&&s!==undefined&&me.days[d]!==s/2){me.days[d]=s/2;any=1}}if(any)put('me',me);
}

// ---- Who is in one, and how they stand
// What people are called on this device: the name they gave, or another that was chosen here for the children or for everybody else. eyes: whose names they are, 'k' or 'g'
let eyes='';const seenBy=(k,f)=>{const was=eyes;eyes=k;try{return f()}finally{eyes=was}},own_=()=>self().c?'k':'g',name=(v,i)=>{const c=get('calls',null)?.[v.id],k=eyes||own_();return !(i===v.me&&k===own_())&&c?.[k]?.[i]||v.p.find(p=>p[0]===i)?.[1]||''},call=(v,k,i,n)=>{const o=get('calls',{}),l=(o[v.id]||={})[k]||={};if(n&&n!==v.p.find(p=>p[0]===i)?.[1])l[i]=n;else delete l[i];put('calls',o)},kid=(v,i)=>v.p.find(p=>p[0]===i)?.[2]||0,others=v=>v.p.filter(p=>p[0]!==v.me).map(p=>name(v,p[0])),and=l=>l.length>1?`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`:l[0]||'',few=(l,n=3)=>l.length>n?`${l.slice(0,n-1).join(', ')} and ${some(l.length-n+1)} more`:and(l);
// Whether more than one plays here, so that nobody in particular is "you"
const shared=()=>QZ.been.people().length>1||!!self().c&&children().length>1,resting=(v,i)=>v.off?.find(x=>x[0]===i)?.[1]||'';
const title=(v,n=4)=>!others(v).length?'Just you so far':shared()?few([...v.p.filter(p=>p[0]===v.me||p[3]),...v.p.filter(p=>p[0]!==v.me&&!p[3])].map(p=>name(v,p[0])),n+1):`You${others(v).length>1?', ':' and '}${few(others(v),n)}`,pts=n=>num(n/2),by=n=>n===1?'half a point':n===2?'a point':`${pts(n)} points`;
const fresh=v=>v&&v.day===dayId(),has=v=>fresh(v)&&!!v.got;
// Children stand apart when there are two grown-ups or more to compare
const apart=v=>v.p.filter(p=>!p[2]).length>1,rivals=v=>{const k=apart(v)&&!kid(v,v.me);return i=>!k||!kid(v,i)};
// A name for a narrow column: its first word, where that is enough to tell people apart
const brief=(v,n)=>{const w=n.split(' ')[0];return n.length>11&&w.length>1&&!v.p.some(p=>name(v,p[0])!==n&&name(v,p[0]).split(' ')[0]===w)?w:n},lengthy=n=>n.split(/[\s-]/).some(w=>w.length>9)?'l-long':'';
// Everyone's score on a day, best first and children last, with their places: {i, s, m, r, at}
const board=(v,d=dayId())=>{const ok=rivals(v),l=Object.entries(dayIn(v,d)||{}).map(([i,x])=>({i,...x,k:ok(i)?0:1})).filter(x=>name(v,x.i)).sort((a,b)=>a.k-b.k||b.s-a.s||(a.i===v.me?-1:b.i===v.me?1:0));for(const x of l)x.at=l.findIndex(y=>y.k===x.k&&y.s===x.s)+1;return l};
const NTH=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
// How a day stands for whoever is looking, in a few words. For somebody who isn't in front it is the best that can be said of their own day, and leads() says who is
function headline(v,d=dayId()){
  const l=board(v,d).filter(x=>!x.k),me=l.find(x=>x.i===v.me),rest=l.filter(x=>x.i!==v.me),past=d<dayId();if(!me)return'';if(!rest.length)return!others(v).length?'':past?`Nobody else has played ${its(d)}`:'You’re the first to play';
  const top=rest[0],level=rest.filter(x=>x.s===me.s).map(x=>name(v,x.i)),n=few(rest.filter(x=>x.s===top.s).map(x=>name(v,x.i)));
  if(me.s>top.s)return rest.length>1?`${past?'You won':'You’re ahead'} by ${by(me.s-top.s)}`:`You beat ${n} by ${by(me.s-top.s)}`;if(me.s===top.s)return past?`You drew with ${few(level)}`:`You’re level with ${few(level)}`;return proud(v,d,me,rest);
}
const behind=(v,d=dayId())=>{const l=board(v,d).filter(x=>!x.k),me=l.find(x=>x.i===v.me),top=l[0];return!!me&&!!top&&top.s>me.s},leads=(v,d=dayId())=>{if(!behind(v,d))return'';const l=board(v,d).filter(x=>!x.k),t=l.filter(x=>x.s===l[0].s).map(x=>name(v,x.i));return d<dayId()?`${few(t)} won, with ${pts(l[0].s)}.`:`${few(t)} ${t.length>1?'have':'has'} ${pts(l[0].s)} today.`};
function proud(v,d,me,rest){
  const same=rest.filter(x=>x.m&&x.q===me.q),only=me.m&&same.length?[...me.m].filter((c,q)=>c==='2'&&same.every(x=>x.m[q]==='0')).length:0;if(only)return`You knew ${some(only)} that ${same.length>1?'nobody else did':`${name(v,same[0].i)} didn’t`}`;
  const beat=rest.filter(x=>x.s<me.s).map(x=>name(v,x.i));if(beat.length)return`You beat ${few(beat)}`;const days=get('me',{}).days||{},was=Object.keys(days).filter(k=>k<d).sort().pop();if(was&&me.s/2>days[was])return`${me.s/2-days[was]===.5?'Half a point':cap(pts(me.s-days[was]*2))} better than ${QZ.been.when(was).replace(/^on /,'')}`;
  let run=0,best=0;for(const c of me.m||''){run=c==='2'?run+1:0;best=Math.max(best,run)}return best>2?`${cap(some(best))} right in a row`:`${pts(me.s)} more for all of you`;
}
// The same for a device that more than one plays on: who won, and nobody in particular is "you"
function plainly(v,d=dayId()){const l=board(v,d).filter(x=>!x.k);if(l.length<2)return'';const top=l.filter(x=>x.s===l[0].s).map(x=>name(v,x.i));return d<dayId()?top.length>1?`${few(top)} drew, with ${pts(l[0].s)}`:`${top[0]} won, with ${pts(l[0].s)}`:`${few(top)} ${top.length>1?'lead':'leads'}, with ${pts(l[0].s)}`}
// A child who had full marks on a day, and stands apart from the grown-ups: that is said first
const star=(v,d)=>{const l=board(v,d).filter(x=>x.k&&x.s===20).map(x=>name(v,x.i));return l.length?`${and(l)} had ten out of ten.`:''};
// How many days of this week had gone before this one began
const since=v=>v.at>monday(dayId())?Math.min(place(dayId()),place(v.at)):0;
const daysOf=r=>r.d.filter(x=>x!==null).length;
// How the week stands for whoever is looking: '' when nobody has played in it. It says when somebody has days in hand, and that today's scores aren't in it yet
function week(v){
  if(!fresh(v))return'';
  const ok=rivals(v),l=v.week.filter(r=>daysOf(r)&&ok(r.i)),me=v.week.find(r=>r.i===v.me),lead=l[0],D=dayId();if(!lead||!me||v.p.filter(p=>ok(p[0])).length<2||v.week.every(r=>r.i===v.me||!daysOf(r)))return'';
  const upto=!has(v)&&v.on.some(i=>i!==v.me&&ok(i))?'Up to yesterday, ':'',say=t=>upto?upto+(/^You/.test(t)?'y'+t.slice(1):t):t,most=has(v)?place(D)+1-since(v):place(D)-since(v),hand=r=>Math.max(0,most-daysOf(r)),days=n=>n===1?'a day':`${some(n)} days`,mine=hand(me),end=place(D)===6?' The week ends tonight.':'';
  // Whoever has more days to play than this person
  const more=v.week.filter(r=>r.i!==v.me&&ok(r.i)&&!resting(v,r.i)&&hand(r)>mine).sort((a,b)=>b.s-a.s),ahead=l.filter(r=>r.s===lead.s).map(r=>name(v,r.i)),chase=more.length?more.length===1?` ${name(v,more[0].i)} has ${days(hand(more[0]))} still to play.`:` ${few(more.map(r=>name(v,r.i)))} have days still to play.`:'';
  if(!daysOf(me))return`${say(`${few(ahead)} ${ahead.length>1?'lead':'leads'} this week.`)}${most>0?` You have ${days(most)} to catch up on.`:''}${end}`;
  if(lead.s===me.s){const w=l.filter(r=>r.s===me.s&&r.i!==v.me).map(r=>name(v,r.i)),next=l.find(r=>r.i!==v.me);return`${say(w.length?`You’re level with ${few(w)} this week.`:next?`You lead this week, by ${by(me.s-next.s)}.`:'You lead this week.')}${chase}${end}`}
  return`${say(`You’re ${by(lead.s-me.s)} behind ${few(ahead)} this week${mine>hand(lead)?`, with ${days(mine)} still to play`:''}.`)}${mine>hand(lead)?'':chase}${end}`;
}
const lastWeek=v=>{
  if(!v.last||!fresh(v))return'';const w=v.last.who,one=shared()?'':v.me,n=w.map(i=>i===one?'You':name(v,i)).filter(Boolean).sort((a,b)=>b==='You'?1:a==='You'?-1:0);if(!n.length)return'';
  if(v.last.open)return`Last week isn’t over for everybody yet. ${and(n)} ${n.length>1||n[0]==='You'?'are':'is'} ahead, with ${pts(v.last.s)}.`;
  const k=w.length===1&&v.wins[w[0]]>1?`, for the ${NTH[v.wins[w[0]]]||v.wins[w[0]]+'th'} time`:'',me=v.last.me;return`${and(n)} won last week with ${pts(v.last.s)}${k}.${one&&me&&!w.includes(v.me)?` You had ${pts(me)}.`:''}`;
};
// Whether last week is over and this device hasn't shown how it ended. It is offered from Monday to Wednesday, but not to somebody who has only just come, and after that it is behind a line on the page of today's quiz
const ended=v=>fresh(v)&&!!v.last&&!v.last.open&&(!!v.last.me||!v.me||v.at<add(monday(v.day),-7))&&get('week-seen',{})[v.id]!==monday(v.day)&&place(dayId())<3,endSeen=v=>put('week-seen',{...get('week-seen',{}),[v.id]:monday(v.day)});
// What there is to say of somebody's week: [person, a few words for it, a number and what it is]. k, n: as the service gives them
const SHINE={
  won:n=>['Won the week',`${pts(n)} points in the best five days`],up:n=>['Most improved',`${n===1?'Half a point':n===2?'A point':`${pts(n)} points`} a day better than the week before`],only:n=>['Knew what nobody else did',n===1?'One question that caught everybody else':`${cap(some(n))} questions that caught everybody else`],
  full:n=>['Ten out of ten',n===1?'Every one right, on one day':n===2?'Twice':`${cap(some(n))} times`],days:()=>['There every day','Seven days out of seven'],beat:(n,w)=>[`Beat ${w}`,`By ${by(Math.floor(n/10))}, on ${weekday(add('2026-12-28',n%10))}`],late:n=>['Never too late',n===1?'Caught up on a day that was missed':`Caught up on ${some(n)} days that were missed`],five:n=>['The hard ones',`${pts(n)} from five harder questions`],top:n=>['Best day',`${pts(Math.floor(n/10))} on ${weekday(add('2026-12-28',n%10))}`]
},shine=v=>(v.last?.x||[]).filter(x=>SHINE[x[1]]&&name(v,x[0])).map(([i,k,n])=>({i,k,n:name(v,i),...(([t,s])=>({t,s}))(SHINE[k](n,v.last.who[0]===v.me&&!shared()?'you':name(v,v.last.who[0])||'the winner'))}));
// more_: half points of today that this page shows and the service hasn't put in, because the grown-up here hasn't played yet
// What everybody has made together this week, against the best week there has been, and the run of days on which two or more played
function together(v,short,more_=0){
  const [s_,best,run]=v.sum||[0,0,0],s=s_+more_,n=v.p.length;if(!others(v).length||!s&&!best&&run<2)return'';if(!s)return best?`<div class="l-us"><p>A new week together. <b>${pts(best)}</b> is the one to beat.</p></div>`:'';const more=best-s,all=n===2?'between the two of you':`between all ${some(n)} of you`;
  return`<div class="l-us"><p><b>${pts(s)}</b> <span>${esc(s===2?'point':'points')} ${short?'together':esc(shared()?'together':all)} this week${best&&more<0?', the best week yet':''}</span></p>${best?`<i class="l-bar" aria-hidden="true"><i style="--w:${Math.min(1,s/best).toFixed(3)}"></i></i>`:''}${best&&more>=0?`<p class="l-goal">${esc(!more?'Level with your best week.':s&&more<=40?`${pts(more)} more to match your best week.`:`Your best week is ${pts(best)}.`)}</p>`:''}${run>2?`<p class="l-run"><b>${run}</b> <span>days running with two or more of you</span></p>`:''}${short?'':hard(v)}</div>`;
}
// Somebody who has gone quiet: a grown-up who plays elsewhere, isn't having a break, and hasn't played today or yesterday. One at a time, and not again for three days
function quiet(v){
  if(!has(v)||kid(v,v.me))return null;const D=dayId(),at=place(D),Y=add(D,-1),was=get('nudged',{}),here=QZ.been.people().map(p=>p.n);
  if(v.at>add(D,-2))return null;const l=v.p.filter(([i,n,c])=>!c&&i!==v.me&&!resting(v,i)&&!v.on.includes(i)&&!here.includes(n)&&!(Date.now()-(was[i]||0)<3*864e5)).map(p=>({i:p[0],n:name(v,p[0]),d:v.week.find(r=>r.i===p[0])?.d||[]})).filter(p=>at?p.d[at-1]===null:!(v.days?.[Y]?.[p.i])).map(p=>({...p,days:p.d.filter(x=>x!==null).length}));
  return l.sort((a,b)=>a.days-b.days)[0]||null;
}
const nudged=i=>put('nudged',{...get('nudged',{}),[i]:Date.now()});
// Who has come and gone, for three days: breaks that have begun, and people who have left or been taken out
function news(v){
  const from=add(dayId(),-3),l=[],they=i=>i===v.me?'You':name(v,i),gone=(v.left||[]).filter(x=>x[2]>=from),went=gone.filter(x=>!x[3]&&!(v.out&&x[1]===get('me',{}).name)),out=[...new Set(gone.filter(x=>x[3]).map(x=>x[3]))],rest=(v.off||[]).filter(x=>x[0]!==v.me&&name(v,x[0])).map(x=>name(v,x[0]));
  for(const [,n,d] of went)l.push(`${n} left ${d===dayId()?'today':QZ.been.when(d)}. The scores are kept, for whenever they come back.`);
  for(const n of out)l.push(`${n===v.p.find(p=>p[0]===v.me)?.[1]&&!shared()?'You':n} took ${and(gone.filter(x=>x[3]===n).map(x=>x[1]))} out.`);
  if(rest.length)l.push(`${and(rest)} ${rest.length>1?'are':'is'} having a break.`);return l;
}
// The days of this week that this person hasn't played, oldest first
const missed=v=>{if(!fresh(v))return[];const D=dayId(),from=monday(D),d=v.week.find(r=>r.i===v.me)?.d||[],mine=results();return Array.from({length:place(D)},(_,i)=>add(from,i)).filter((x,i)=>i>=since(v)&&d[i]===null&&!(mine[x]&&!self().c))};
// Who has played today, or how long it has been when nobody has
function who(v){
  if(!fresh(v))return'';const l=v.on.filter(i=>i!==v.me).map(i=>name(v,i)).filter(Boolean);if(l.length)return l.length>3?`${cap(some(l.length))} have played today.`:`${and(l)} ${l.length>1?'have':'has'} played today.`;if(has(v))return'';
  const gap=Math.round((Date.parse(dayId())-Date.parse(v.seen||dayId()))/864e5);return gap>6?`Quiet since ${dateOf(v.seen).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}. Somebody has to go first.`:gap>1?`Quiet since ${weekday(v.seen)}. Whoever goes first sets the score to beat.`:'You’d be the first today.';
}

// ---- What people can say of a result, by number. Nothing can be typed. 1 is told as what somebody did
const SAY=['','Clap','There, there','Show-off','I want a recount','Lucky guesses, all of them','Teach me your ways','Unlucky','There’s always tomorrow','I’ll go easy on you next time','Snap','Thank you','I know','Just you wait','It was nothing','Pure talent','Well done','Brilliant','How did you know that?','You started it'];
const choices=(mine,x,child)=>child?[1,16,17,8]:x>mine?[1,3,4,5,18,6]:x===mine?[1,10,18,13]:[2,7,8,9,1],answers=[11,12,13,14,15,19];
const quote=k=>k===1?'clapped':`“${SAY[k]||'Well, well'}”`,line=(n,k)=>k===1?`${n} clapped.`:`${n} said ${quote(k)}.`;
// What has been said to this person since yesterday, about any day but `not`
function heard(v,not=''){
  const Y=add(dayId(),-1),l=[];for(const [d,x] of Object.entries({...v.days,...(v.got?{[v.day]:v.got}:{})}).sort()){
    if(d===not)continue;for(const [i,k] of Object.entries(x[v.me]?.r||{}))if((x[v.me].w?.[i]||d)>=Y&&name(v,i))l.push([name(v,i),k,d<Y?` That was about ${its(d)}.`:'']);
    if(d>=Y)for(const [i,y] of Object.entries(x))if(y.b?.[v.me]&&name(v,i))l.push([name(v,i),y.b[v.me],'']);
  }
  const clap=l.filter(x=>x[1]===1&&!x[2]).map(x=>x[0]),rest=l.filter(x=>x[1]!==1||x[2]);return[clap.length?`${few(clap)} clapped.`:'',...rest.slice(0,3).map(([n,k,t])=>line(n,k)+t)].filter(Boolean);
}
// Who has caught up on a day since yesterday
const caughtUp=v=>(v.late||[]).filter(([d,i,on])=>i!==v.me&&on>=add(dayId(),-1)&&name(v,i)&&!(d===add(dayId(),-1)&&!has(v)&&dayIn(v,d)?.[v.me])).slice(-2).map(([d,i])=>{const s=dayIn(v,d)?.[i]?.s??(monday(d)===monday(v.day)?v.week.find(r=>r.i===i)?.d[place(d)]:null);return`${name(v,i)} has caught up on ${its(d)}${s===null||s===undefined?'':`, with ${pts(s)}`}.`});

// ---- Drawing one. at: 'home' the home page and a television's first page, 'first' the first page of playing on your own, 'end' under the score of a day's quiz, 'week' under its buttons
const DOT={0:['wrong','wrong'],1:['part','partly right'],2:['right','right'],3:['off','not asked']},DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],TICK='<svg class="s-i" viewBox="0 0 24 24" role="img" aria-label="has played"><path d="M4 13l5 5L20 6"/></svg>';
const dots=m=>`<span class="l-dots" role="img" aria-label="${[...m].map((x,i)=>`${i+1} ${DOT[x][1]}`).join(', ')}">${[...m].map(x=>`<i class="${DOT[x][0]}"></i>`).join('')}</span>`;
// Everyone's result of a day, with what was said of each and a button to say something
function dayList(l,d){
  const v=l.v,me=v.me,all=dayIn(v,d)||{},mine=all[me],who_=i=>i===me?'You':name(v,i),btn=(x,back)=>`<button type="button" data-l="${back?'back':'say'}" data-id="${l.id}" data-to="${x}" data-day="${d}" aria-label="${back?`Answer ${esc(name(v,x))}`:`Say something to ${esc(name(v,x))}`}">${back?'Answer':'Say something'}</button>`;
  return`<ol class="l-day">${board(v,d).map(x=>{
    const n=who_(x.i),said=Object.entries(x.r||{}).filter(([i])=>i===me||name(v,i)),tell=x.i!==me&&!x.r?.[me];
    return`<li class="${lengthy(n)} ${x.i===me?'me':''}"><b>${esc(n)}</b><strong>${pts(x.s)}</strong>${x.m?dots(x.m):'<span></span>'}${tell&&x.m&&mine?.m?btn(x.i):''}${x.l?`<small>Caught up ${x.l===d?'':esc(x.l===dayId()?'today':`on ${weekday(x.l)}`)}</small>`:''}${said.map(([i,k])=>`<small class="l-said"><span>${esc(line(who_(i),k))}${x.b?.[i]?` <span>${esc(line(x.i===me?'You':n,x.b[i]))}</span>`:''}</span>${x.i===me&&!x.b?.[i]?btn(i,1):''}</small>`).join('')}</li>`}).join('')}</ol>${board(v,d).some(x=>x.m?.length===5)&&!self().c?`<p class="l-note">Children have five questions of their own, worth two points each.</p>`:''}`;
}
// A day's scores in one row, for a page where they are only read
const chips=(v,d)=>`<ol class="l-chips">${board(v,d).slice(0,6).map(x=>`<li class="${x.i===v.me&&!shared()?'me':''}"><b>${esc(x.i===v.me&&!shared()?'You':brief(v,name(v,x.i)))}</b><strong>${pts(x.s)}</strong></li>`).join('')}</ol>`;
// The table has a day's figures for each person, and the ones that don't count are crossed through
function table(v){
  const D=dayId(),at=place(D),got=has(v),on_=fresh(v)?v.on:[],late=new Set((v.late||[]).filter(x=>monday(x[0])===monday(D)).map(([d,i])=>`${i}/${place(d)}`)),rows=v.week.filter(r=>v.p.some(p=>p[0]===r.i));if(!fresh(v)||!rows.some(r=>daysOf(r)))return'';
  const cell=(r,s,i,used)=>i===at&&!got&&on_.includes(r.i)?`<td class="l-now">${TICK}</td>`:`<td class="${i===at?'l-now':''}">${s===null?'':`<span class="${used?'':'l-out'}">${pts(s)}</span>${late.has(`${r.i}/${i}`)?'<sup aria-label="caught up later">*</sup>':''}`}</td>`;
  return`<table class="l-week"><caption>This week <span>The best five days count</span></caption><thead><tr><th scope="col"><span class="s-sr">Name</span></th>${DAYS.map((d,i)=>`<th scope="col" class="${i===at?'l-now':''}" aria-label="${d}">${d[0]}</th>`).join('')}<th scope="col"><span class="s-sr">Points</span></th></tr></thead><tbody>${rows.map(r=>{const order=r.d.map((s,i)=>[s,i]).filter(x=>x[0]!==null).sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1]);return`<tr class="${r.i===v.me&&!shared()?'me':''}"><th scope="row" class="${lengthy(brief(v,name(v,r.i)))}">${esc(r.i===v.me&&!shared()?'You':brief(v,name(v,r.i)))}</th>${r.d.map((s,i)=>cell(r,s,i,order.includes(i))).join('')}<td><b>${daysOf(r)?pts(r.s):''}</b></td></tr>`}).join('')}</tbody></table>${late.size?'<p class="l-note">* caught up later</p>':''}`;
}
// Where each button goes. b: what this device has played, from been()
const go=(h,t,cls='')=>`<a class="${cls}" href="solo.html#${h}" data-go="${h}">${esc(t)}</a>`;
function next(v,b){
  const c=self().c,D=dayId(),Y=add(D,-1),there=v.h&&!c&&v.h.d<=D?{day:v.h.d,n:[...v.h.m].filter(x=>x!=='-').length}:null,half_=c?null:b.halves?.[0]||(there&&there.day<D&&counts(there.day)&&!dayIn(v,there.day)?.[v.me]?there:null),kid_=c?`kid-${short(v.p.find(p=>p[0]===v.me)[1])}`:'',kids=c?get(`now-${kid_}-${D}`,null):null,done=c?!!kids?.counted||has(v):b.today.got!==undefined||has(v),at=c?Object.keys(kids?.s?.done||{}).length:b.today.at||(there?.day===D?there.n:0),today=c?'play='+kid_:'play=today';
  const main=half_?[`day=${half_.day}`,`Finish ${its(half_.day)}`]:!done?[today,at?'Carry on':c?'Play today’s five':'Play today’s quiz']:[today,others(v).length?'See how you compare':'See it again'],m=c?[]:missed(v).filter(d=>d!==half_?.day);
  return{done,at,main,half:half_,missed:m,less:half_&&!done?[today,'Play today’s quiz']:!done&&!c&&dayIn(v,Y)?.[v.me]?[`day=${Y}`,'Yesterday’s answers']:done&&m.length?[`day=${m.at(-1)}`,`Play ${its(m.at(-1))}`]:null};
}
// Everybody who plays on this device, each with a button for their own quiz and how it went when they have played: [{id, n, done, t, go}], nobody when only one plays here
function here(v,b){
  const D=dayId(),B=QZ.been,now=B.who(),grown=!self().c,l=[],young=[];if(!children().length&&B.people().length<2)return l;
  for(const p of B.people()){
    const me=p.id===now,ls=me?list():B.of(p.id,'leagues',[]).filter(x=>x.v?.me),child=ls.some(x=>x.v.p.find(q=>q[0]===x.v.me)?.[2]),to=me?'':`as=${p.id}`;
    if(me&&grown){const n=next(v,b);l.push({n:name(v,v.me),done:n.done,t:n.done?has(v)?`${pts(v.got[v.me].s)} out of 10`:'Played':n.at?'Carry on':'Today’s quiz',go:'play=today'})}
    else if(!me&&p.n&&!child){const got=B.of(p.id,'me',{})?.days?.[D],i=v.p.find(q=>q[1]===p.n)?.[0],on=v.on?.includes(i);l.push({n:i?name(v,i):p.n,done:got!==undefined||on,t:got!==undefined?`${num(got)} out of 10`:on?'Played':Object.keys(B.of(p.id,'now-day-'+D,null)?.s?.done||{}).length?'Carry on':'Today’s quiz',go:to})}
    for(const k of children(ls)){
      if(young.some(x=>x.id===k.id))continue;const x=B.of(p.id,`now-kid-${k.id}-${D}`,null),n=Object.keys(x?.s?.done||{}).length,is=k.in.map(x=>x[1]),on=ls.some(({v})=>fresh(v)&&is.some(i=>v.on.includes(i)))||is.some(i=>v.on?.includes(i)),s=ls.map(({v})=>is.map(i=>v.day===D?v.k?.[i]?.[i]:undefined).find(s=>s!==undefined)).find(s=>s!==undefined),from=ls.find(x=>x.id===k.in[0][0]).v;
      young.push({id:k.id,n:seenBy(grown?'g':'k',()=>name(from,k.in[0][1])),done:!!x?.counted||on,t:x?.counted||on&&s!==undefined?`${num(x?.counted?x.end?.got??0:s/4)} out of 5`:on?'Played':n?'Carry on':'Today’s five',go:to?`${to}&kid=${k.id}`:`play=kid-${k.id}`});
    }
  }
  return l.length+young.length>1?[...l,...young]:[];
}
const hereList=(l,h='Who’s playing?')=>`<div class="l-here"><h3>${esc(h)}</h3><ul>${l.map(p=>`<li><a class="${p.done?'l-had':'solid'}" href="solo.html#${p.go}" data-go="${p.go}"><b>${esc(p.n)}</b><span>${p.done?TICK:''}${esc(p.t)}</span></a></li>`).join('')}</ul></div>`;
// Somebody would like to join, and any grown-up in it says yes or no. It is the same on every page that has the family's place
const asks=l=>(l.v.ask||[]).slice(0,3).map(([i,n,c,d,twin])=>`<div class="l-ask"><p>${twin?`Somebody called <b>${esc(n)}</b> would like to play here on another device. Is it one of yours?`:`<b>${esc(n)}</b> would like to join${c?', as a child':''}. Do you know them?`}</p><div><button type="button" class="solid" data-allow="${i}" data-id="${l.id}">${twin?'Yes, it’s ours':'Yes, let them in'}</button><button type="button" data-refuse="${i}" data-id="${l.id}">No</button></div></div>`).join('');
document.addEventListener('click',async e=>{const b=e.target.closest?.('.l-ask button');if(!b)return;const box=b.closest('.l-ask'),on=b.dataset.allow!==undefined;if(box._busy)return;box._busy=1;const o=await ask('allow',{id:b.dataset.id,to:b.dataset.allow||b.dataset.refuse,...(on?{on:true}:{})});if(o.no){box._busy=0;box.querySelector('p').textContent=o.no==='full'?'There’s no room for another.':'That didn’t get through. Try again.'}else changed()});
// Whoever comes back to a page that has been left open sees who has asked meanwhile
document.addEventListener('visibilitychange',async()=>{const now=()=>JSON.stringify(all().map(l=>l.v)),was=now();if(!document.hidden&&await refresh()&&now()!==was)changed()});
// What somebody who has asked reads while they wait, and after a no
const waitsHere=()=>asked().map(l=>`<section class="l-fam l-wait-yes"><p>${l.v.wait.no?'<b>They said no.</b> If you know who sent you the link, ask them for an invitation of your own.':'<b>You’ve asked to join.</b> One of them has to say yes. '+(l.v.wait.c?'Your own five questions are here as soon as they do.':QZ.been().today.got===undefined?'Play today’s quiz meanwhile, and it counts as soon as they do.':'What you’ve played today counts as soon as they do.')}</p>${l.v.wait.no?go('bye='+l.id,'All right'):''}</section>`).join('');
// A screen that everybody plays on: who has played, and a button for each of them. Nothing here says how today went
function drawScreen(l,{at='first'}={}){
  const v=l.v,B=QZ.been,mine=B.people().filter(p=>p.id),played_=i=>!!v.on?.includes(i),ps=v.p.map(([i,n,c])=>{const p=mine.find(p=>p.n===n);return{i,n,go:p?`as=${p.id}`:`new=${i}`,done:played_(i),was:!!p,t:played_(i)?'Played':c?'Today’s five':'Today’s quiz'}}).sort((a,b)=>b.was-a.was||a.done-b.done),few_=at==='home'?ps.filter(p=>!p.done).slice(0,4):ps,on=(v.on||[]).map(i=>v.p.find(p=>p[0]===i)?.[1]).filter(Boolean),over=ended(v);
  const say=fresh(v)?on.length?`${on.length>3?cap(some(on.length)):and(on)} ${on.length>1?'have':'has'} played today.`:'Nobody has played today yet.':'';
  return`<section class="l-fam l-many l-screen l-at-${at}" data-league="${l.id}"><header><div><h2>${at==='home'&&few_.length?'Who’s playing?':esc(few(v.p.map(p=>p[1]),6))}</h2></div>${at==='home'?'':`<button type="button" data-l="unlink" data-id="${l.id}">Take it off here</button>`}</header><p>${esc(say)}</p>${few_.length?hereList(few_):''}${over?`<div class="l-go">${go('play=week','See how last week went','l-less')}</div>`:''}${at==='home'?'':`<p class="l-note">Whoever plays here plays as themselves, and it counts. Somebody who has played already sees how they did.</p>${together(v)}${table(v)}`}</section>`;
}
// On a screen that everybody plays on, the pages that are for everybody belong to nobody in particular. Once it isn't one any more, nobody who was chosen on it is there
const atHome=()=>{const B=QZ.been,wall=B.of('','leagues',[]).some(l=>l.v?.screen);if(B.who()&&wall)B.be('');else if(!wall)for(const p of B.people())if(p.s)B.drop(p.id)};
// The five harder ones of this week, for everybody together
const hard=v=>(v.hard||[]).length?`<p class="l-hard"><b>${pts(v.hard.reduce((n,x)=>n+x[2],0))}</b> of those are from five harder ones: ${esc(and(v.hard.map(([i,n,s])=>`${i===v.me&&!shared()?'you':name(v,i)} ${pts(s)}${n>1?` in ${some(n)} goes`:''}`)))}.</p>`:'';
function draw(l,o={}){
  const v=l.v,at=o.at||'first',D=dayId(),d=o.day||D,Y=add(D,-1),alone_=!others(v).length,people=at==='home'?'':`<button type="button" data-l="people" data-id="${l.id}" aria-label="The people in this league">People</button>`,p=t=>t.length?`<p>${esc(t.join(' '))}</p>`:'',head=(h,s='')=>`<header><div><h2>${esc(h)}</h2>${s?`<p>${esc(s)}</p>`:''}</div>${people}</header>`;
  if(at==='end'){
    if(alone_)return`<section class="l-fam" data-league="${l.id}">${asks(l)}${head('Just you so far')}<p>Invite whoever you’d like to play with. They play the same ten questions as you every day, when it suits them, and you see how each other did.</p><button type="button" class="solid" data-l="send" data-id="${l.id}">Invite someone</button></section>`;
    const got=dayIn(v,d);if(!got)return'';const wait=v.p.filter(p=>p[0]!==v.me&&!p[2]&&!got[p[0]]&&!resting(v,p[0])).map(p=>name(v,p[0])),q=d===D?quiet(v):null,open_=d===D||counts(d);
    return`<section class="l-fam" data-league="${l.id}">${asks(l)}${head(headline(v,d)||title(v),[leads(v,d),star(v,d),list().length>1?title(v,3):''].filter(Boolean).join(' '))}${dayList(l,d)}${wait.length&&open_?`<p>${esc(d===D?`Still to come: ${few(wait,4)}.`:`${few(wait,4)} can still play it, ${until()}.`)}</p>`:''}${d===D?together(v):''}${q?`<button type="button" class="l-nudge" data-l="nudge" data-id="${l.id}" data-to="${q.i}">Nudge ${esc(q.n)}</button>`:''}</section>`;
  }
  // The week, under the buttons at the end of a day's quiz
  if(at==='week'){if(alone_||!dayIn(v,d))return'';const t=table(v),w=[week(v),...startsOf(v),lastWeek(v)].filter(Boolean),m=missed(v).filter(x=>x!==d);return t||w.length?`<section class="l-fam">${list().length>1?`<h3>${esc(title(v,3))}</h3>`:''}${p(w)}${t}${openDays(m)}</section>`:''}
  // Five harder ones, just finished: what they are worth to everybody together
  if(at==='five')return alone_?'':`<section class="l-fam" data-league="${l.id}"><h2>${esc(o.n?`That’s ${num(o.n)} more for all of you.`:'Nothing lost. They only ever add.')}</h2><p>They count for everybody together, and against nobody.</p>${together(v)}</section>`;
  // A child's five, just finished: how they did beside everybody who has played, and no word of who is behind
  if(at==='kid')return seenBy('k',()=>{const sc=v.k?.[o.kid];return!sc||alone_?'':`<section class="l-fam l-young" data-league="${l.id}"><h2>${esc(kidSay(v,o.kid,sc)||`That’s ${pts(sc[o.kid])} for all of you.`)}</h2>${kidChips(v,o.kid,sc)}${v.ym?.[o.kid]===1?'<p><b>You’ve gone up a step.</b> A bit harder tomorrow.</p>':''}${together(v,false,has(v)?0:Object.entries(sc).reduce((n,[i,s])=>n+(v.p.find(p=>p[0]===i)?.[3]?0:s),0))}</section>`});
  const b=o.b||QZ.been(),n=next(v,b),y=dayIn(v,Y),mine=y?.[v.me],many=shared(),rest=y?Object.keys(y).filter(i=>i!==v.me&&!kid(v,i)):[],miss=paused_(v)||child_()?[]:missed(v),how=many||miss.length?'':week(v),monday_=place(D)===0,row=i=>v.week.find(r=>r.i===i)?.d[place(Y)]??null,blocks=[],after=[],child=self().c,since_=d=>d===D?'today':QZ.been.when(d),mine_=many?name(v,v.me):'',told=many?'':heard(v);
  if(v.out)blocks.push(`<p>${esc(v.out.by?`${v.out.by} took you out of it ${since_(v.out.d)}. Your scores are kept, and ${v.out.by} can put you back.`:`You left ${since_(v.out.d)}. The children are still in it, and your scores are kept.`)} ${v.out.by?'':go('back='+l.id,'Come back','l-link')}</p>`);
  const paused=paused_(v),over=!alone_&&ended(v);
  if(paused)blocks.push(`<p>${esc(many?`${mine_} is having a break.`:`You’re having a break${paused===D?'':`, since ${when_(paused)}`}. Your place and your scores are kept, and nobody is waiting for you.`)}</p>`);if(paused&&!many)after.push(together(v,at==='home'),startsOf(v).length?p(startsOf(v)):'');
  if(!alone_&&(!paused||many)){
    const come=news(v);if(come.length)blocks.push(p(come));
    if(!paused&&n.half)blocks.push(`<p>${esc(many?`${mine_} has`:'You’ve')} answered ${some(n.half.n)} of ${esc(its(n.half.day))} ten. Finish it and it counts, ${until()}.</p>`);
    else if(!many&&n.at&&!n.done)blocks.push(`<p>You’ve answered ${some(n.at)} of today’s ${child?'five':'ten'}.</p>`);
    if(!many&&n.done&&!has(v))blocks.push(`<p>${b.today.got===undefined?'':`You got ${num(b.today.got)} out of 10 today. `}The others’ scores haven’t come through yet.</p>`);
    else if(n.done&&has(v)){
      const h=child?kidLines(v,D):many?plainly(v):headline(v),t=[h&&(/\.$/.test(h)?h:h+'.')].filter(Boolean).join(' ');blocks.push(at==='home'||child?`${t?`<p><b>${esc(t)}</b>${many||child?'':` ${esc([leads(v),star(v,D)].filter(Boolean).join(' '))}`}</p>`:''}${chips(v,D)}`:`<h3>Today</h3>${dayList(l,D)}`);
      if(at==='home'&&told.length)after.push(p(told));
    }else{
      const t=many?'':who(v),now=v.on?.some(i=>i!==v.me);if(t)blocks.push(`<p class="${now?'l-hot':''}">${esc(t)}</p>`);
      // How yesterday ended, for whoever played it; and for whoever didn't, that it is still there
      if(mine&&(rest.length||child||Object.keys(y).length>1)){
        const wait=v.p.filter(q=>q[0]!==v.me&&!q[2]&&!y[q[0]]&&!resting(v,q[0])).map(q=>name(v,q[0])),h=child?kidLines(v,Y):!rest.length?'':`${many?plainly(v,Y):headline(v,Y)}.`;
        blocks.push(`<div class="l-then"><h3>Yesterday</h3>${chips(v,Y)}${p([h.length>1?h:'',child||many?'':leads(v,Y),child?'':star(v,Y),child||!wait.length?'':!counts(Y)?`${few(wait)} didn’t play.`:/still to play/.test(how)?'':`${few(wait)} can still play it.`].filter(Boolean))}</div>`);if(told.length)after.push(p(told));
      }else if(mine&&!many)blocks.push(`<p>You got ${pts(mine.s)} yesterday. Nobody else has played it${counts(Y)?` yet, and they have ${until()}`:''}.</p>`);
      else if(!monday_&&!n.half&&!many&&!miss.length&&fresh(v)){const l=v.week.filter(r=>r.i!==v.me&&!kid(v,r.i)&&row(r.i)!==null).map(r=>name(v,r.i));if(l.length)blocks.push(`<p>${esc(few(l))} played yesterday’s. Yours is still there, and counts ${until()}.</p>`)}
    }
    const c=caughtUp(v);if(c.length)after.push(p(c));after.push(together(v,at==='home'));const w=[n.half&&at==='home'?'':how,...startsOf(v)].filter(Boolean);if(w.length)after.push(p(w));
    if(v.last&&!over&&(at==='first'||monday_)){const t=lastWeek(v);if(t)after.push(`<p>${esc(t)} ${v.last.open?'':go('play=week','How it went','l-link')}</p>`)}if(at==='first')after.push(table(v));
  }else if(alone_)blocks.push(`<p>${v.p.length<2&&v.left?.length?`${esc(news(v).join(' '))} `:''}Invite whoever you’d like to play with. They play the same ten questions as you every day, when it suits them.</p>`);
  const people_=here(v,b),less=paused?null:n.half&&people_.length?[n.main[0],`${mine_||name(v,v.me)}: ${n.main[1][0].toLowerCase()+n.main[1].slice(1)}`]:n.less,acts=people_.length?`${hereList(people_)}${less?`<div class="l-go">${go(less[0],less[1],'l-less')}</div>`:''}`:`<div class="l-go">${alone_&&at==='first'?`<button type="button" class="solid" data-l="send" data-id="${l.id}">Invite someone</button>${go(n.main[0],n.main[1],'l-less')}`:paused?go('play=today','I’m back: play today’s quiz','l-less'):`${over?'':go(n.main[0],n.main[1],'solid')}${over?go(n.main[0],n.main[1],'l-less'):less?go(less[0],less[1],'l-less'):''}`}</div>`;
  const end=over?`<div class="l-over"><p><b>Last week is over.</b></p>${go('play=week','See how it went','solid')}</div>`:'';
  return`<section class="l-fam l-at-${at} ${people_.length?'l-many':''} ${over?'l-ended':''} ${asks(l)?'l-asked':''}" data-league="${l.id}">${asks(l)}${head(alone_?'Just you so far':title(v))}${end}${blocks.join('')}${o.short?'':acts}${o.short||paused||alone_?'':openDays(n.missed.filter(d=>less?.[0]!==`day=${d}`))}${after.join('')}</section>`;
}
const paused_=v=>others(v).length&&!v.out?resting(v,v.me):'',child_=()=>!!self().c;
// Head starts this week, which everybody sees
const startsOf=v=>(v.up||[]).filter(x=>name(v,x[0])).map(([i,n])=>`${i===v.me&&!shared()?'You have':`${name(v,i)} has`} a head start of ${by(n)} a day this week.`),when_=d=>dateOf(d).toLocaleDateString('en-GB',(Date.parse(dayId())-Date.parse(d))/864e5<7?{weekday:'long'}:{day:'numeric',month:'long'});
// What a child is told of a day: who they did as well as or better than, and nothing of anybody who did better. sc: {person: half points}
function kidSay(v,i,sc,n='You'){
  const s=sc[i],l=Object.entries(sc).filter(([x])=>x!==i&&name(v,x)),beat=l.filter(x=>x[1]<s).sort((a,b)=>b[1]-a[1]).map(x=>name(v,x[0])),same=l.filter(x=>x[1]===s).map(x=>name(v,x[0]));if(s===undefined)return'';
  if(s===20)return`Ten out of ten.${same.length?` So did ${few(same)}.`:beat.length?` ${n} beat ${few(beat)}.`:''}`.replace(/^/,n==='You'?'':n+': ').replace(/: Ten/,' had ten');return beat.length?`${n} beat ${few(beat)}${same.length?`, and got the same as ${few(same)}`:''}.`:same.length?`${n} got the same as ${few(same)}.`:'';
}
const kidLines=(v,d)=>{const x=dayIn(v,d)||{},sc=Object.fromEntries(Object.entries(x).map(([i,y])=>[i,y.s])),l=v.p.filter(p=>p[3]&&sc[p[0]]!==undefined);return l.map(p=>kidSay(v,p[0],sc,l.length>1||shared()?name(v,p[0]):'You')).filter(Boolean).join(' ')};
const kidChips=(v,i,sc)=>`<ol class="l-chips">${Object.entries(sc).filter(([x])=>name(v,x)).sort((a,b)=>b[1]-a[1]||(a[0]===i?-1:1)).slice(0,8).map(([x,s])=>`<li class="${x===i?'me':''}"><b>${esc(x===i?'You':brief(v,name(v,x)))}</b><strong>${pts(s)}</strong></li>`).join('')}</ol>`;
// The days that are still open to this person, with a button for each, and until when they count
const openDays=m=>m.length?`<div class="l-open"><p>${m.length>1?'You haven’t played these.':'You haven’t played this one.'} ${m.length>1?'They count':'It counts'} ${until()}.</p><div>${m.map(d=>go(`day=${d}`,weekday(d))).join('')}</div></div>`:'';
// The ones where most people have played today first
const byPlay=(l=list())=>{const n=x=>fresh(x.v)?x.v.on.length:0;return l.filter(x=>x.v).sort((a,b)=>n(b)-n(a))};
// How one stands, in a line
const stands=v=>has(v)&&!shared()?`${headline(v)}. ${leads(v)}`:who(v);
// What the home page and a television's first page have of them: the first one, and a line for each of the others
function family(b){
  if(!on())return'';const l=byPlay(),out=left().filter(x=>x.v.out.by&&!x.hid)[0],told=waitsHere()+(out?outOf(out):''),wall=screens()[0];if(!l.length)return told+(wall?drawScreen(wall,{at:'home'}):'');const rest=l.slice(1).filter(x=>others(x.v).length);
  return told+draw(l[0],{at:'home',b})+(rest.length?`<ul class="l-also">${rest.map(({v})=>`<li>${go('',title(v,3))}<span>${esc(stands(v))}</span></li>`).join('')}</ul>`:'');
}
// What somebody who isn't in one any more reads: who took them out, or that they left, and the way back
function outOf(l){const o=l.v.out,n=few(o.p||[],4),d=o.d===dayId()?'today':QZ.been.when(o.d);return`<section class="l-fam l-gone"><p>${esc(o.by?`${o.by} took you out of the daily quiz ${d}. Your scores are kept, and ${o.by} can put you back.`:`You left the daily quiz with ${n} ${d}. Your scores are kept.`)}</p>${o.by?go('bye='+l.id,'All right'):go('back='+l.id,'Come back')}</section>`}
const goneHere=()=>left().filter(l=>l.v.out.by?!l.hid:l.v.out.d>=add(dayId(),-14)).map(outOf).join(''),bye=id=>keep(all().filter(l=>!(l.id===id&&l.v?.wait)).map(l=>l.id===id?{...l,hid:1}:l));
// Who else was caught by a question or knew it, for the list of questions at the end, and what they answered when it caught this person as well. q: its place, set: which ten they were, mine: what this person answered, word(what was sent) gives it in words
function caught(q,set,right,day=dayId(),mine='',word=()=>''){
  const seen=new Set(),no=[],yes=[],said=[];for(const {v} of list())for(const [i,x] of Object.entries(dayIn(v,day)||{})){const n=name(v,i);if(i===v.me||!n||!x.m||x.q!==set||seen.has(n))continue;seen.add(n);const c=x.m[q];(c==='0'?no:c==='2'?yes:[]).push(n);if(!right&&c==='0'&&x.a?.[q])said.push(mine&&x.a[q]===mine?[n,'the same']:[n,word(x.a[q])])}
  if(!seen.size)return'';const same=said.filter(x=>x[1]==='the same').map(x=>x[0]),told=[same.length?`${few(same)} said ${word(mine)||'the same as you'}${word(mine)?' too':''}.`:'',...said.filter(x=>x[1]&&x[1]!=='the same').slice(0,4).map(([n,t])=>`${n} said ${t}.`)].filter(Boolean).join(' '),as=no.length?`It caught ${few(no,4)} as well.`:'';
  if(!right)return[yes.length?`${few(yes,4)} knew it.`:'',yes.length&&!told?'':yes.length||!told||no.length>said.filter(x=>x[1]).length?as:'',told].filter(Boolean).join(' ');return!no.length?'':no.length>1&&no.length===seen.size?'Nobody else got this one.':`It caught ${few(no,4)}.`;
}
// How everyone did today, once enough people have played for it to be true: a bar for each whole point, and the question that caught the most
function everyone(s,texts=[],day=dayId()){
  const a=get('league-all',null);if(!on()||!a||a.day!==day||!(a.n>=20))return'';const bars=Array.from({length:11},(_,i)=>(a.h[i*2]||0)+(a.h[i*2+1]||0)),most=Math.max(...bars),me=Math.min(10,Math.floor(s/2)),rest=a.n-1,quart=k=>{let c=0;for(let i=0;i<21;i++){c+=a.h[i];if(c>=a.n*k)return i}return 20},under=a.under;
  const t=under>=rest*.25?under>=rest?`You did better than all of the other ${rest}.`:`You did better than ${under} of the other ${rest}.`:quart(.25)===quart(.75)?`Half of them or more got ${pts(quart(.25))}.`:`Half of them got between ${pts(quart(.25))} and ${pts(quart(.75))}.`;
  return`<section class="l-all"><h2>Everyone today</h2><p>${a.n} people have played. ${t}</p><ol aria-hidden="true">${bars.map((n,i)=>`<li class="${i===me?'me':''}" style="--h:${(n/most).toFixed(3)}"><i></i><b>${i}</b></li>`).join('')}</ol>${a.wrong&&texts[a.hard]?`<p>Question ${a.hard+1} caught the most people, ${a.wrong} of the ${a.n}: ${esc(texts[a.hard])}</p>`:''}</section>`;
}
// What this device calls people is about the others. One for whoever plays on it, from before, would stand for good before their own name, so it goes
const myself=v=>{const c=get('calls',null),k=own_();if(!c?.[v.id]?.[k]?.[v.me])return;delete c[v.id][k][v.me];put('calls',c)};
for(const l of list())if(l.v)myself(l.v);
QZ.league={myself,list,screens,asked,soon:()=>put('league-at',0),waitsHere,drawScreen,atHome,asks,behind,leads,site,key,changed,short,on,friends:()=>known()?.on,door,ask,refresh,played,enter,link,title,others,headline,stands,draw,caught,everyone,has,fresh,name,call,seenBy,few,and,by,pts,half,results,counts,counted,dayIn,children,self,family,byPlay,missed,its,until,choices,answers,SAY,quote,kid,add,monday,place,weekday,shared,resting,here,shine,ended,endSeen,together,quiet,nudged,goneHere,bye,leaveOff,pickUp,when:when_};
}
