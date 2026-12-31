(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// When answering closes: the choice for one round and for the whole quiz, why some rounds can't stay open, and the nearest thing they can do
{
const {esc}=QZ;
const WAYS=[['q','Straight after each question','Going on closes it.'],['answers','When you give its answers','Until then, players can go back and finish.'],['end','At the end of the quiz','Players come back to it whenever they like. Its answers come last.']];
const kindOf=q=>QZ.kindOf?.(q)||{},hot=q=>!!q.y&&(k=>k.buzz||k.secret||(p=>p.includes('vote'))(QZ.phases(q)||[]))(kindOf(q));
const count=(n,t)=>`${n===1?'One question':`${n} questions`} here ${n===1?t[0]:t[1]}`;
// What is in the way, in a sentence, and the button that takes it away
function why(r){
  const w=QZ.whyShut(r);if(!w)return null;const some=w.n<w.of,name=esc(w.name||'');
  const t={out:['One wrong answer and you’re out, so each answer is given at once.','Let everyone play on'],now:['Each answer is given straight after its question, so there’s nothing to come back to.','Give the answers later'],secs:['Answering closes with the countdown on each question.','Take off the countdown']}[w.k];if(t)return{k:w.k,t:t[0],b:t[1]};
  const does={buzz:'answered out loud, there and then',secret:'acted out while the others guess',show:'voted on straight after they’re asked'}[w.k];
  return some?{k:'split',t:`${count(w.n,['is','are'])} “${name}”, ${does}.`,b:w.n===1?'Move it to a round of its own':'Move them to a round of their own'}:{k:'',t:`“${name}” questions are ${does}. If you’d like more time, ask one again while you run the quiz.`};
}
const pick=(k,v,off)=>`<div class="pick">${WAYS.map(([w,b,s])=>`<label><input type="radio" name="cl-${k}" data-cl="${k}" value="${w}" ${v===w?'checked':''} ${off&&w!=='q'?'disabled':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>`;
function ofRound(r,z){const w=why(r);const v=QZ.closes(r,z);return`<details class="sec" id="rclose" ${QZ.closing.shown?'open':''}><summary><h2>When answering closes</h2><span class="hint">${WAYS.find(x=>x[0]===v)?.[1]||WAYS[1][1]}.</span></summary>${pick('round',v,!!w)}${w?`<p class="hint warn" style="margin-top:10px">${w.t}</p>${w.b?`<div class="row"><button data-clfix="${w.k}">${w.b}</button></div>`:''}`:''}</details>`}
function ofQuiz(z,own){
  const l=z.rounds.filter(own).map(r=>[r,QZ.closes(r,z)]),free=l.filter(([r])=>!QZ.whyShut(r)),all=new Set(free.map(x=>x[1])),v=all.size===1?[...all][0]:all.size?'':z.open||'answers',stuck=l.filter(([r])=>QZ.whyShut(r)&&(r.q||[]).some(QZ.filled)).map(([r])=>r.name||`Round ${z.rounds.indexOf(r)+1}`);
  return`<fieldset id="qclose"><legend>When answering closes</legend>${pick('quiz',v)}<p class="hint" style="margin-top:10px">${v?'':'It’s different from round to round. Choosing one here changes them all. '}Each round has the same choice on its own page.${stuck.length&&v!=='q'?` ${esc(stuck.length>1?stuck.slice(0,-1).join(', ')+' and '+stuck[stuck.length-1]:stuck[0])} ${stuck.length>1?'close':'closes'} after each question. ${stuck.length>1?'Their pages say':'Its page says'} why.`:''}</p></fieldset>`;
}
// In an order its maker arranged, a round's answers go to the end or come back to the round. A bonus question's answer stays where it was
function move(r,z,was){
  if(!Array.isArray(z.order))return;const now=QZ.staysOpen(r,z);if(now===was)return;let l=z.order;
  if(now){
    l=l.map(e=>e.k==='answers'&&!r.bonus?{...e,ids:(e.ids||[]).filter(i=>i!==r.id)}:e).filter(e=>e.k!=='answers'||e.ids.length);
    let p=l.map(e=>e.k).lastIndexOf('scores');if(p<0||l.slice(p).some(e=>e.k==='round'))p=l.length;const e=l[p-1],late=e?.k==='answers'&&e.ids.every(id=>QZ.staysOpen(z.rounds.find(x=>x.id===id)||{},z));
    if(late)l=l.map(x=>x===e?{...e,ids:[...e.ids,r.id]}:x);else l=[...l.slice(0,p),{k:'answers',ids:[r.id]},...l.slice(p)];
  }else{const at=l.map(e=>e.k==='answers'&&e.ids.includes(r.id)).lastIndexOf(true);if(at>=0){l=l.map((e,i)=>i===at?{...e,ids:e.ids.filter(i=>i!==r.id)}:e).filter(e=>e.k!=='answers'||e.ids.length);const i=l.findIndex(e=>e.k==='round'&&e.id===r.id);if(i>=0)l.splice(i+1,0,{k:'answers',ids:[r.id]})}}
  z.order=l;
}
function put(r,v,z){const was=QZ.staysOpen(r,z);if(v)r.open=v;else delete r.open;r.late=v==='end';if((v||z.open)==='q'&&!QZ.each(r))r.show='each';move(r,z,was)}
function setAll(z,v,own){const was=new Map(z.rounds.map(r=>[r,QZ.staysOpen(r,z)]));z.open=v;for(const r of z.rounds)if(own(r)){delete r.open;r.late=v==='end'&&!QZ.whyShut(r);if(v==='q'&&!QZ.each(r))r.show='each'}for(const r of z.rounds)move(r,z,was.get(r))}
// The nearest thing. Gives the round that was made, if one was
function fix(r,k,z){
  const u={...(r.rules||{})};let made=null;
  if(k==='out')delete u.out;if(k==='now')delete u.now;if(k==='secs'){delete u.secs;delete u.speed}
  if(k==='split'){made={...QZ.blankR(z.rounds.length),by:r.by,c:((r.c|0)+3)%10,name:`${r.name||'Round'}, part two`,show:'each',ask:r.ask||'',q:r.q.filter(hot)};if(!made.by)delete made.by;if(r.rules)made.rules={...r.rules};r.q=r.q.filter(q=>!hot(q));z.rounds.splice(z.rounds.indexOf(r)+1,0,made);if(Array.isArray(z.order)){const i=z.order.findIndex(e=>e.k==='round'&&e.id===r.id);if(i>=0)z.order=[...z.order.slice(0,i+1),{k:'round',id:made.id},...z.order.slice(i+1)]}}
  if(Object.keys(u).length)r.rules=u;else delete r.rules;if(!QZ.whyShut(r)&&!r.open)put(r,z.open&&z.open!=='q'?z.open:'answers',z);return made;
}
QZ.closing={shown:false,ofRound,ofQuiz,put,setAll,fix,why};
}
