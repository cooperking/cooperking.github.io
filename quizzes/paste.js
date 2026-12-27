(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='a9db70ee4b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('a9db70ee4b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Questions as text: reading a list pasted from anywhere or saved from a spreadsheet, and writing one out again
{
const M=QZ.make,{media,filled}=QZ,LET='abcdef';
const plainText=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const OPT=/^[*✓✔]?\s*[([]?([a-f])[)\].:]\s*(\S.*)$/i,RIGHT=/\s*(?:\*+|[✓✔]|\((?:correct|right|answer)\))\s*$/i;
// Options written one after another on a line, with whatever comes before them
function inline(l){
  const m=[...l.matchAll(/(^|\s)([*✓✔]?)[([]?([a-f])[)\].:]\s*(?=\S)/gi)],k=m.findIndex((x,i)=>x[3].toLowerCase()==='a'&&m[i+1]?.[3].toLowerCase()==='b');if(k<0)return null;
  const s=[m[k]];for(const x of m.slice(k+1))if(x[3].toLowerCase()===LET[s.length])s.push(x);
  return{before:l.slice(0,s[0].index).trim(),l:s.map((x,i)=>x[2]+l.slice(x.index+x[0].length,s[i+1]?.index??l.length).trim())};
}

// ---- A table: rows of cells, from a file with commas or semicolons or from what a spreadsheet copies
function cells(text){
  const t=String(text).replace(/^\ufeff/,'').replace(/\r\n?/g,'\n'),first=t.split('\n').find(l=>l.trim())||'',n=c=>first.split(c).length,sep=['\t',';',','].reduce((a,c)=>n(c)>n(a)?c:a,'\t');if(n(sep)<2)return null;
  // A quote mark put before a sign, so that a spreadsheet doesn't work it out, isn't part of the words
  const rows=[],done=c=>c.trim().replace(/^'(?=\s*[=+\-@])/,'');let row=[],c='',q=false;
  for(let i=0;i<t.length;i++){
    const x=t[i];
    if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
    else if(x==='"'&&!c.trim())q=true,c='';else if(x===sep){row.push(done(c));c=''}else if(x==='\n'){row.push(done(c));if(row.some(Boolean))rows.push(row);row=[];c=''}else c+=x;
  }
  row.push(done(c));if(row.some(Boolean))rows.push(row);return rows;
}
// What each column of a table is, by its heading
const HEAD=[['round',/^(round|category|topic|section|subject)\b/i],['t',/^(question|clue|prompt|term|word)s?\b(?!.*\b(type|number|no)\b)/i],['secs',/^time\b|^seconds|time limit/i],['right',/^(correct|right)\b/i],['p',/^(points?|marks?|score|worth)\b/i],['n',/^(notes?|explanation|fact|comment|feedback)\b/i],['o',/^(option|choice|wrong|incorrect|distractor)s?\b|^answers? *(option)? *[1-6a-f]\b|^[a-f]$/i],['a',/^(answers?|definition|solution|response)\b/i]];
function heading(row){const l=row.map(c=>HEAD.find(([,r])=>r.test(c))?.[0]||'');return l.includes('t')&&(l.includes('a')||l.includes('right')||l.includes('o'))?l:null}
// The rounds in a table that has headings, or null for one that hasn't
function table(rows){
  const k=rows?.slice(0,12).findIndex(r=>heading(r))??-1;if(k<0)return null;const H=heading(rows[k]),out=[],of=(r,w)=>H.map((h,i)=>h===w?r[i]||'':null).filter(x=>x!==null);
  for(const r of rows.slice(k+1)){
    const [t='']=of(r,'t');if(!t)continue;const o=of(r,'o').filter(Boolean),a=of(r,'a')[0]||'',c=of(r,'right')[0]||'',q={t:t.slice(0,400),a:'',n:(of(r,'n')[0]||'').slice(0,160)};
    if(o.length>1||(o.length&&a)){
      const l=[...o];if(a&&!l.some(x=>plainText(x)===plainText(a))&&!/^[1-6a-f]$/i.test(a))l.unshift(a);const w=c||a,same=l.findIndex(x=>plainText(x)===plainText(w)),d=/^[1-6]/.test(w)?+w[0]-1:/^[a-f]$/i.test(w)?LET.indexOf(w.toLowerCase()):-1;
      M.choose(q,l.slice(0,6).map(x=>x.slice(0,60)),same>=0?same:d<l.length?d:-1);
    }else if(/^(t|true|f|false)$/i.test(c||a))M.choose(q,['True','False'],/^t/i.test(c||a)?0:1);else q.a=(c||a||o[0]||'').slice(0,160);
    const p=parseFloat(of(r,'p')[0]),s=parseInt(of(r,'secs')[0]);if([.5,2,3,4,5,10].includes(p))q.p=p;if(s>=5&&s<=300)q.secs=s;
    const n=of(r,'round')[0]||'';let g=out.find(x=>x.name===n);if(!g)out.push(g={name:n.slice(0,60),q:[]});g.q.push(q);
  }
  return out.length?out:null;
}

// ---- A list: a question on each line or two, in most of the ways people write them
function parse(text,kind){
  const out=[],num=/^(?:q(?:uestion)?\s*)?(\d{1,3})\s*[.):\t-]\s*/i,L=text.replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(Boolean),head=/^answers?\s*:?$/i;
  // Numbers at the start are taken off only when they count up from one
  const ns=L.slice(0,(L.findIndex(l=>head.test(l))+1||L.length+1)-1).map(l=>num.exec(l)).filter(Boolean).map(m=>+m[1]),counted=ns.length>0&&ns.every((n,i)=>n===i+1);
  if(/^(?:no\.?|number|#)?\s*\|?\s*questions?\s*(?:[\t|,]\s*(?:correct |right )?answers?|[\t|].*[\t|])/i.test(L[0]||''))L.shift();
  // A list of answers underneath, in the same order
  const cut=L.findIndex((l,i)=>i&&head.test(l)),tail=cut>0?L.splice(cut).slice(1):[];
  let open=false;
  const add=(q,x)=>{q.o||=[];if(RIGHT.test(x)||/^[*✓✔]/.test(x))q.right=q.o.length;q.o.push(x.replace(RIGHT,'').replace(/^[*✓✔]\s*/,'').trim())};
  const pickOf=(q,a)=>{const t=String(a||'').trim(),m=/^[([]?([a-f])(?:[)\].:](.*))?$/i.exec(t),same=x=>plainText(x)&&plainText(x)===plainText(t),i=q.o.findIndex(same);if(i>=0)return i;const k=m?LET.indexOf(m[1].toLowerCase()):-1;return k<q.o.length?k:-1};
  L.forEach((l,at)=>{
    const was=out.at(-1),o1=OPT.exec(l),next=was?LET[was.o?.length||0]:'';
    const nt=/^(?:note|fact)\s*:\s*(.+)$/i.exec(l);if(nt&&was){was.n=nt[1].trim();return}
    const row=inline(l);
    if(row){const q=row.before?{t:row.before.replace(counted?num:/^$/,'').replace(/^q\s*[:.)]\s*/i,''),a:'',n:''}:was;if(q){if(row.before)out.push(q);if(!q.o){row.l.forEach(x=>add(q,x));open=true;return}}}
    if(o1&&was&&!was.a&&o1[1].toLowerCase()===next&&(was.o||/^b$/i.test(OPT.exec(L[at+1]||'')?.[1]||''))){add(was,(/^[*✓✔]/.exec(l)?.[0]||'')+o1[2]);open=true;return}
    const an=/^(?:(?:the )?(?:correct|right) answer|answer|ans|a)(?: is)?\s*[:.)-]\s*(.+)$/i.exec(l);if(an&&was&&!was.a){was.a=an[1].trim();open=false;return}
    const numbered=counted&&num.test(l);
    if(open&&was.o){if(!numbered&&pickOf(was,l)>=0){was.a=l;open=false;return}}
    else if(open&&!numbered&&!l.includes('?')&&!/\t|\|/.test(l)){was.a=l;open=false;return}
    if(numbered)l=l.replace(num,'');l=l.replace(/^q\s*[:.)]\s*/i,'');
    let p=l.split(/\t+|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
    // Columns: the question, its options, and the right one either again or by its letter
    if(p.length>3){
      const [t,...c]=p,q={t,a:'',n:''},z=c.at(-1),same=(a,b)=>plainText(a)===plainText(b);let o=null;
      if(c.length>2&&c.slice(0,-1).some(x=>same(x,z)))[o,q.a]=[c.slice(0,-1),z];
      else if(c.length>2&&/^[a-f]$/i.test(z)&&LET.indexOf(z.toLowerCase())<c.length-1)[o,q.a]=[c.slice(0,-1),z];
      else if(c.slice(1).some(x=>same(x,c[0])))[o,q.a]=[c.slice(1),c[0]];
      else if(c.length>3)o=c;
      if(o){o.slice(0,6).forEach(x=>add(q,x));out.push(q);open=false;return}
    }
    if(p.length===1){const m=/^(.*\?["”’)]?)\s*(?:[-–—:=>]+\s*)?(\S.*)$/.exec(l)||(!l.includes('?')&&/^(.+?)\s(?:[-–—=]+|=>|->)\s+(\S.*)$/.exec(l));if(m)p=[m[1],m[2].replace(/^(?:answer|ans|a)\s*:\s*(?=\S)/i,'')]}
    out.push({t:p[0]||'',a:p[1]||'',n:p[2]||''});open=!p[1]&&(numbered||/\?["”’)]?$/.test(l));
  });
  tail.forEach((l,i)=>{const m=num.exec(l),q=out[m?m[1]-1:i];if(q&&!q.a)q.a=m?l.replace(num,''):l});
  for(const q of out){
    // True or False written at the end of the statement
    const tf=!q.a&&!q.o&&/^(.{6,}[.:;?!–—-])\s*\(?(true|false)\)?\.?$/i.exec(q.t);if(tf)[,q.t,q.a]=[0,tf[1].trim(),tf[2]];
    q.a=q.a.replace(/^[,;:]\s*/,'').replace(/^\((.*)\)$/,'$1').trim();
    if(q.o){
      const o=q.o.filter(Boolean).slice(0,6).map(x=>x.slice(0,60));let i=q.right??(q.a?pickOf(q,q.a):-1);
      // An answer that isn't among the options goes in as one of them
      if(i<0&&q.a&&o.length<6){i=o.length;o.push(q.a.slice(0,60))}
      delete q.o;delete q.right;M.choose(q,o,i);
    }else if((kind==='tf'||tf||/^true or false/i.test(q.t))&&/^(t|true|f|false)$/i.test(q.a))M.choose(q,['True','False'],/^t/i.test(q.a)?0:1);
  }
  return out;
}

// ---- Whole rounds. A line such as "Round 2: Food" or "## Food" starts one
const NUM='one two three four five six seven eight nine ten eleven twelve'.split(' ');
const title=l=>{
  const m=/^(?:#{1,4}\s*)?round\s+(\d{1,2}|[a-z]+)\s*(?:[:.)–—-]+\s*|\s+|$)(.*)$/i.exec(l);if(m&&(/^\d/.test(m[1])||NUM.includes(m[1].toLowerCase()))&&!/\?/.test(m[2]))return m[2].replace(/[*_#:]+$/,'').trim();
  const h=/^#{1,4}\s+(\S.*)$/.exec(l);return h&&!h[1].includes('?')?h[1].trim():null;
};
// Everything in some text, as rounds: [{name, q}]. One without a heading has no name
function rounds(text,kind){
  const t=table(cells(text));if(t)return t;const parts=[{name:'',l:[]}];
  for(const l of String(text).replace(/\r/g,'').split('\n')){const n=title(l.trim().replace(/^\*+|\*+$/g,''));if(n===null)parts.at(-1).l.push(l);else parts.push({name:n.slice(0,60),l:[]})}
  // A heading above a numbered list is the round's name
  for(const p of parts){const l=p.l.map(x=>x.trim()).filter(Boolean),h=l[0]||'';if(!p.name&&/^(?:q(?:uestion)?\s*)?1\s*[.):-]\s*\S/i.test(l[1]||'')&&!/[?\t|=]|^\d|\s[-–—]\s/.test(h)&&h.length<61){p.name=h.replace(/[*_#:]+$|^[*_#]+/g,'').trim();p.l=l.slice(1)}}
  // Commas between the columns of a file with no headings
  const rows=parts.length===1&&!/\t|\|/.test(text)?cells(text):null,sheet=rows?.length>1&&rows.every(r=>r.length===rows[0].length&&r.length>1&&r[0]&&r[1])?rows.map(r=>r.join('\t')).join('\n'):null;
  return parts.map(p=>({name:p.name,q:parse(sheet&&!p.name?sheet:p.l.join('\n'),kind)})).filter(p=>p.q.length);
}
// A quiz's round out of one that has been read
function made(p,i){const r={...QZ.blankR(i),name:p.name,q:p.q,kind:'screen',show:'each'};if(p.q.every(q=>M.choices(q)))Object.assign(r,{kind:'mc',show:'each'});return r}

// ---- Writing it out. own(round) says whether it is this person's to give
const answer=q=>q.y?(()=>{try{return QZ.kindOf(q).words(q)||''}catch{return q.a||''}})():q.a||'',said=(q,r)=>(q.t||r.ask||(media(q)?`(${{pic:'Picture',sound:'Sound',video:'Clip',film:'Film clip'}[q.m.k]})`:'')).replace(/\s+/g,' ').trim(),parts=(z,own)=>z.rounds.map((r,i)=>[r,i]).filter(([r])=>own(r)&&!r.hid);
function text(z,own=()=>true){
  return parts(z,own).map(([r,i])=>`Round ${i+1}: ${r.name||'Untitled'}\n\n${[...r.q.filter(filled),...(filled(r.bonus)?[r.bonus]:[])].map((q,k)=>`${k+1}. ${said(q,r)}\n${q.o?q.o.map((x,j)=>`${LET[j]}) ${x}${x===q.a?' *':''}`).join('\n'):`Answer: ${answer(q)}`}${q.n?`\nNote: ${q.n}`:''}`).join('\n\n')}`).join('\n\n\n')+'\n';
}
function csv(z,own=()=>true){
  const cell=t=>{t=String(t??'');if(/^\s*[=+\-@]/.test(t)&&Number.isNaN(+t))t="'"+t;return/[",\r\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t},rows=[['Round','Question','Answer','Option A','Option B','Option C','Option D','Option E','Option F','Points','Note']];
  for(const [r,i] of parts(z,own))for(const q of [...r.q.filter(filled),...(filled(r.bonus)?[r.bonus]:[])])rows.push([r.name||`Round ${i+1}`,said(q,r),answer(q),...Array.from({length:6},(_,j)=>q.o?.[j]||''),+q.p||1,q.n||'']);
  return'\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';
}
QZ.paste={OPT,rounds,parse,made,text,csv};
}
