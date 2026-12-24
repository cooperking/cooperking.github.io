// Themes, pictures and the players' screens. Screens are drawn here from plain data, with every word escaped
{
const l='fill="#fff" fill-opacity=".9"',d='fill="#1c1420"',s='fill="#1c1420" fill-opacity=".28"',k='fill="none" stroke="#1c1420" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ART=[
`<path ${l} d="M14 18h72L50 58z"/><path fill="#f6b91c" d="M26 31h48L50 58z"/><path ${s} d="M50 58 74 31h-9z"/><path ${l} d="M47 55h6v30h-6zM30 85h40v6H30z"/><circle cx="66" cy="19" r="10" ${d}/><circle cx="69" cy="17" r="3" fill="#cf3219"/><path ${k} d="M84 4 58 38"/>`,
`<circle cx="25" cy="27" r="13" ${d}/><circle cx="75" cy="27" r="13" ${d}/><circle cx="50" cy="52" r="36" ${d}/><ellipse cx="50" cy="66" rx="18" ry="14" fill="#fff"/><ellipse cx="50" cy="59" rx="7" ry="5" ${d}/><path ${k} stroke-width="3" d="M50 63v6m-7 3q7 5 14 0"/><circle cx="36" cy="45" r="4" fill="#f6b91c"/><circle cx="64" cy="45" r="4" fill="#f6b91c"/>`,
`<circle cx="30" cy="24" r="17" ${l}/><circle cx="64" cy="22" r="19" ${l}/><circle cx="30" cy="24" r="5" ${d}/><circle cx="64" cy="22" r="6" ${d}/><rect x="14" y="42" width="58" height="40" rx="5" fill="#f49ab4"/><path ${s} d="M14 68h58v9a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z"/><path ${l} d="m74 56 20-12v36L74 68z"/>`,
`<path ${d} d="M44 20C22 26 10 42 10 62a17 17 0 1 0 17-17c1-8 8-14 17-17zM90 20C68 26 56 42 56 62a17 17 0 1 0 17-17c1-8 8-14 17-17z"/>`,
`<circle cx="50" cy="50" r="40" ${l}/><path fill="#08746c" d="M22 26q16-14 30-15l5 11-13 8 4 11-16 10-6-9-15 3q1-10 11-19zM58 42l20-6 10 8q3 16-7 28l-14 5-3-16-12-6zM30 62l14 6-3 18q-14-4-20-15z"/><path ${s} d="M78 22a40 40 0 0 1-56 57 44 44 0 0 0 56-57z"/>`,
`<path ${l} d="M38 10h24v5h-4v22l25 43a8 8 0 0 1-7 12H24a8 8 0 0 1-7-12l25-43V15h-4z"/><path fill="#f6b91c" d="M31 58h38l13 23a7 7 0 0 1-6 10H24a7 7 0 0 1-6-10z"/><path ${s} d="M62 58h7l13 23a7 7 0 0 1-6 10h-8q8-8 1-19z"/><circle cx="42" cy="74" r="5" fill="#fff"/><circle cx="56" cy="67" r="3" fill="#fff"/>`,
`<path ${d} d="M50 10 92 34H8zM12 38h76v7H12zM10 84h80v8H10z"/><path ${d} d="M18 48h11v33H18zM36 48h11v33H36zM54 48h11v33H54zM72 48h11v33H72z"/><circle cx="50" cy="26" r="4" fill="#e67d38"/>`,
`<path ${l} d="M50 26Q30 14 8 20v58q22-6 42 6z"/><path ${l} d="M50 26q20-12 42-6v58q-22-6-42 6z"/><path ${s} d="M50 26q8-5 15-6v58q-8 1-15 6z"/><path fill="#cf3219" d="M72 17h10v34l-5-6-5 6z"/><path ${k} stroke-width="2.5" d="M17 34q12-1 24 5M17 46q12-1 24 5M17 58q12-1 24 5"/>`,
`<path fill="#cf3219" d="M28 4h18l14 38H46z"/><path ${l} d="M72 4H54L40 42h14z"/><circle cx="50" cy="65" r="27" fill="#f6b91c"/><path ${s} d="M69 46a27 27 0 0 1-38 38 30 30 0 0 0 38-38z"/><path ${d} d="M46 50h9v30h-9V60l-6 3v-8z"/>`,
`<path ${l} d="M48 6h4v12h-4zM24 50a26 30 0 0 1 52 0zM18 53h64v7H18zM12 86h76v7H12z"/><path ${l} d="M22 63h10v20H22zM40 63h20v20H40zM68 63h10v20H68z"/><path ${d} d="M50 66a5 5 0 0 1 3 9l2 8H45l2-8a5 5 0 0 1 3-9z"/><path ${s} d="M52 20a26 30 0 0 1 24 30H62q2-18-10-30z"/>`,
`<path ${l} d="M38 14 84 6v14L38 28z"/><path ${d} d="M38 14h7v58h-7zM77 6h7v58h-7z"/><ellipse cx="30" cy="74" rx="16" ry="12" ${d}/><ellipse cx="69" cy="66" rx="16" ry="12" ${d}/><path ${l} d="M38 32 84 24v7l-46 8z"/>`,
`<circle cx="50" cy="50" r="42" ${l}/><path ${d} d="m50 32 17 12-6 20H39l-6-20zM50 8l12 9-12 9-12-9zM90 40l1 16-11-5 1-14zM10 40 9 56l11-5-1-14zM27 84l3-14 12 5-1 15zM73 84l-3-14-12 5 1 15z"/><path ${s} d="M78 18a42 42 0 0 1-56 63 46 46 0 0 0 56-63z"/>`,
`<path ${k} d="M34 6l16 18L68 8"/><rect x="8" y="24" width="84" height="62" rx="9" ${d}/><rect x="16" y="32" width="54" height="46" rx="6" fill="#93cfea"/><path fill="#fff" opacity=".6" d="M22 36h18L24 62z"/><circle cx="81" cy="42" r="5" fill="#f6b91c"/><circle cx="81" cy="57" r="5" ${l}/><path ${d} d="M22 86h10l-3 8h-9zM68 86h10l2 8h-9z"/>`,
`<ellipse cx="50" cy="66" rx="25" ry="21" ${d}/><ellipse cx="17" cy="47" rx="10" ry="14" transform="rotate(-24 17 47)" ${d}/><ellipse cx="37" cy="25" rx="11" ry="16" transform="rotate(-8 37 25)" ${d}/><ellipse cx="63" cy="25" rx="11" ry="16" transform="rotate(8 63 25)" ${d}/><ellipse cx="83" cy="47" rx="10" ry="14" transform="rotate(24 83 47)" ${d}/>`,
`<path ${d} d="M28 34q0-28 24-28 26 0 26 24 0 14-13 22-9 5-9 16H42q-1-20 12-28 8-5 8-11 0-9-10-9-9 0-10 14z"/><circle cx="49" cy="84" r="10" fill="#f6b91c"/>`,
`<path fill="#f6b91c" d="m50 5 13 29 32 4-24 21 7 32-28-16-28 16 7-32L5 38l32-4z"/><path ${s} d="m50 5 13 29 32 4-24 21 7 32-28-16z"/>`,
`<path ${l} d="M46 8q4-6 8 0l3 30 35 18v9L57 54l-3 26 11 8v7l-15-4-15 4v-7l11-8-3-26L8 65v-9l35-18z"/><path ${s} d="M50 5q3 0 4 3l3 30 35 18v9L57 54l-3 26 11 8v7l-15-4z"/>`,
`<path ${d} d="M46 62h9v32h-9z"/><path fill="#2f8f5b" d="M50 4 76 36H64l19 24H17l19-24H24z"/><path ${s} d="M50 4 76 36H64l19 24H50z"/><circle cx="40" cy="48" r="4" fill="#f6b91c"/><circle cx="58" cy="32" r="4" fill="#cf3219"/>`,
`<circle cx="50" cy="30" r="20" ${l}/><path ${d} d="M12 94q2-38 38-38t38 38z"/><path fill="#cf3219" d="m42 58 8 8 8-8 4 6-12 8-12-8z"/><circle cx="43" cy="29" r="3" ${d}/><circle cx="57" cy="29" r="3" ${d}/><path ${k} stroke-width="3" d="M42 38q8 6 16 0"/>`,
`<circle cx="50" cy="52" r="40" ${l}/><path ${k} stroke-width="6" d="M50 26v27l18 11"/><path ${d} d="M44 4h12v8H44z"/><path ${s} d="M78 24a40 40 0 0 1-56 56 44 44 0 0 0 56-56z"/>`
];
const ART_NAMES=['Drink', 'Animal', 'Film', 'Quotes', 'World', 'Science', 'Temple', 'Book', 'Medal', 'Capitals', 'Music', 'Sport', 'Television', 'Paw print', 'Question mark', 'Star', 'Travel', 'Tree', 'People', 'Time'];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const W='#fff',K='#1c1420';
// pal: ten round colours, each with its lettering. sky: the holding page, top to bottom. bits: what falls or floats on it
const THEMES={
  christmas:{n:'Christmas',font:'Gabarito:wght@500;700;800',fam:'Gabarito',fs:1,base:K,acc:'#f6b91c',on:K,join:['#cf3219',W],pal:[['#3b2f8c',W],['#cf3219',W],['#f6b91c',K],['#5a1c48',W],['#f49ab4',K],['#1261ad',W],['#08746c',W],['#e67d38',K],['#1d4a36',W],['#93cfea',K]],sky:['#0c1a3a','#1d3a6b','#46679c'],ground:'#f4f8ff',bits:'snow',lights:['#cf3219','#f6b91c','#93cfea','#f49ab4'],cur:['#7d0f1c','#c4182c','#e2354a'],rays:['#cf3219','#f6b91c']},
  party:{n:'Birthday',font:'Baloo+2:wght@500;700;800',fam:'"Baloo 2"',fs:.98,base:'#2b1055',acc:'#ffd23f',on:'#2b1055',join:['#d3254f',W],pal:[['#d3254f',W],['#ffd23f','#2b1055'],['#540d6e',W],['#0ead69','#0b1f17'],['#3bceac','#2b1055'],['#ff8c42','#2b1055'],['#2667ff',W],['#ffb8d1','#2b1055'],['#8f2dbf',W],['#c9f25c','#2b1055']],sky:['#540d6e','#a01a7d','#ee4266'],ground:'#ffd23f',bits:'confetti',lights:['#ffd23f','#3bceac','#ffb8d1','#fff'],cur:['#3b0a55','#6d1b8f','#9b3cc0'],rays:['#ee4266','#ffd23f']},
  pub:{n:'Pub night',font:'Bitter:wght@500;700;900',fam:'Bitter',fs:.92,base:'#17211b',acc:'#e0a030',on:'#17211b',join:['#173d2e','#f3e6c8'],pal:[['#173d2e','#f3e6c8'],['#7b1e22','#f3e6c8'],['#e0a030','#17211b'],['#22355e','#f3e6c8'],['#f3e6c8','#17211b'],['#5b3a1e','#f3e6c8'],['#a63d1f','#fff4dc'],['#8fb08c','#17211b'],['#3e2340','#f3e6c8'],['#c9b48a','#17211b']],sky:['#1b130c','#3a2414','#6b4020'],ground:'#8a5426',bits:'bubbles',lights:['#e0a030','#f3e6c8','#e0a030','#a63d1f'],cur:['#0f2a20','#1d5140','#2f7560'],rays:['#7b1e22','#e0a030']},
  halloween:{n:'Halloween',font:'Grenze+Gotisch:wght@500;700;900',fam:'"Grenze Gotisch"',fs:1.12,base:'#140b1f',acc:'#ff8a1f',on:'#140b1f',join:['#140b1f','#ff8a1f'],pal:[['#ff8a1f','#140b1f'],['#4a1a6b',W],['#1f4d2c','#d9f7c8'],['#8f1220',W],['#d9f7c8','#140b1f'],['#2b2140','#ffb469'],['#b9a3e3','#140b1f'],['#5c3310','#ffe1bd'],['#0e3f46','#c9f3ef'],['#ece4d4','#140b1f']],sky:['#0b0614','#2a1145','#7a2f1a'],ground:'#0b0614',bits:'bats',lights:['#ff8a1f','#b9a3e3','#ff8a1f','#9be07a'],cur:['#1d0b2e','#3d1a5e','#5d2c8a'],rays:['#4a1a6b','#ff8a1f']},
  space:{n:'Space',font:'Unbounded:wght@500;700;800',fam:'Unbounded',fs:.74,base:'#0a0f2c',acc:'#7df9c5',on:'#0a0f2c',join:['#0a0f2c','#7df9c5'],pal:[['#2a2f7a',W],['#ff6b57','#0a0f2c'],['#7df9c5','#0a0f2c'],['#6a2c91',W],['#0f5c78',W],['#ffcf5c','#0a0f2c'],['#1b2350','#a9c4ff'],['#d6b3ff','#0a0f2c'],['#94234f',W],['#a9c4ff','#0a0f2c']],sky:['#05081c','#141a52','#4a2a7a'],ground:'#ff6b57',bits:'stars',lights:[],cur:['#0a0f2c','#232a72','#3d46a8'],rays:['#2a2f7a','#6a2c91']},
  summer:{n:'Summer',font:'Chango',fam:'Chango',fs:.78,base:'#0b3c49',acc:'#ffde59',on:'#0b3c49',join:['#18a7b5','#06262e'],pal:[['#ff6f59','#0b2a33'],['#ffde59','#0b3c49'],['#0b6e7f',W],['#ffc2a6','#0b3c49'],['#1b4f9c',W],['#9be3d4','#0b3c49'],['#c8324a',W],['#fff2d8','#0b3c49'],['#2f7d4f',W],['#ff9f43','#0b3c49']],sky:['#4fc3e8','#a6e4f2','#fdf0cf'],ink:'#0b3c49',ground:'#f2cf8d',bits:'none',lights:['#ff6f59','#ffde59','#fff','#18a7b5'],cur:['#b52b3f','#ff6f59','#ffc2a6'],rays:['#18a7b5','#ffde59']},
  seventies:{n:'Seventies',font:'Righteous',fam:'Righteous',fs:.94,base:'#2e1a12',acc:'#f2a900',on:'#2e1a12',join:['#b9430f','#fff0d2'],pal:[['#b9430f','#fff7e6'],['#f2a900','#2e1a12'],['#6b2f1a','#ffe9c4'],['#14716a','#fff0d2'],['#fff0d2','#2e1a12'],['#a3232b','#fff0d2'],['#7a8b2a','#1b1209'],['#4c2a5a','#ffe9c4'],['#e88c5a','#2e1a12'],['#254b45','#ffe9c4']],sky:['#6b2f1a','#d9541e','#f2a900'],ground:'#2e1a12',bits:'none',lights:['#fff0d2','#f2a900','#d9541e','#14716a'],cur:['#5a2410','#b5471a','#e07a35'],rays:['#d9541e','#f2a900']},
  classic:{n:'Plain and smart',font:'Archivo:wght@500;700;800',fam:'Archivo',fs:.94,base:'#111827',acc:'#5ce0b8',on:'#111827',join:['#1d2b53',W],pal:[['#1d2b53',W],['#e8ecf4','#111827'],['#0f766e',W],['#f97b5c','#111827'],['#334155',W],['#c7d2fe','#111827'],['#831843',W],['#a7e8d1','#111827'],['#1e40af',W],['#fcd9a4','#111827']],sky:['#111827','#1d2b53','#2f4a7f'],ground:'#5ce0b8',bits:'none',lights:[],cur:['#0f172a','#1d2b53','#334a86'],rays:['#1d2b53','#0f766e']}
};
const theme=k=>THEMES[k]||THEMES.christmas;
const hue=c=>/^#[0-9a-f]{3,6}$/i.test(c)?c:'#1c1420';
const art=i=>`<svg viewBox="0 0 100 100" aria-hidden="true">${ART[i]||ART[14]}</svg>`;
let worn='';
function wear(k){
  if(!THEMES[k])k='christmas';
  if(worn===k)return;worn=k;const t=THEMES[k],s=document.documentElement.style;
  let l=document.getElementById('font');if(!l){l=document.createElement('link');l.id='font';l.rel='stylesheet';document.head.append(l)}
  l.href=`https://fonts.googleapis.com/css2?family=${t.font}&display=swap`;
  for(const [n,v] of [['fam',t.fam],['fs',t.fs],['base',t.base],['acc',t.acc],['on',t.on],['j1',t.join[0]],['j2',t.join[1]],['s1',t.sky[0]],['s2',t.sky[1]],['s3',t.sky[2]],['ground',t.ground],['skyink',t.ink||'#fff'],['cur1',t.cur[0]],['cur2',t.cur[1]],['cur3',t.cur[2]],['ra',t.rays[0]],['rb',t.rays[1]]])s.setProperty('--'+n,v);
  s.setProperty('--qfam',['christmas','party','pub','classic'].includes(k)?t.fam:'Gabarito');
  document.documentElement.dataset.theme=k;
}

// ---- A quiz's shape
const id=n=>[...crypto.getRandomValues(new Uint8Array(n||8))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
const blankQ=()=>({t:'',a:'',n:''});
const blankR=(i)=>({id:id(),name:'',c:i%10,art:[14,10,4,11,2,5,7,0,12,15][i%10],show:'theme',ask:'',eg:[],q:Array.from({length:10},blankQ),bonus:null});
function blank(title,look){
  return{v:1,title,theme:look,answers:'paper',after:2,
    intro:{on:true,quiet:[],names:['Ladies','and gentlemen,'],late:'And whoever is still on mute',top:title.replace(/\b(quiz|20\d\d)\b/ig,'').replace(/\s+/g,' ').trim(),word:'QUIZ',year:(title.match(/20\d\d/)||[''])[0],n:'0',what:'Googling',end:'Good luck!'},
    interval:{on:true,after:0,title:'Interval',mins:5,pic:'tea',lines:['Come on, where is everyone?','{Time} means {time}!','Is anyone looking up the answers?']},
    prank:{on:false,name:'everyone',want:'I need a biscuit too.'},win:{on:true},rounds:[blankR(0),blankR(1)]};
}
const media=q=>q&&q.m&&['pic','sound','video','film'].includes(q.m.k)?q.m:null;
const filled=q=>!!(q&&(q.hid||(q.t||'').trim()||(q.a||'').trim()||media(q)));
// Rounds with a picture, sound or clip always go one question at a time
const each=r=>r.show==='each'||r.q.some(media);
// The quiz without its empty questions and rounds
function ready(z){
  const rounds=(z.rounds||[]).map(r=>({...r,eg:(r.eg||[]).filter(filled),q:(r.q||[]).filter(filled),bonus:filled(r.bonus)?r.bonus:null})).filter(r=>r.q.length||r.bonus);
  return{...z,rounds};
}

// ---- Players' screens
const O='https://quiz-maker.cooperking.workers.dev';
const API=window.QUIZ_API||O;
const FILM='https://quiz-live.cooperking.workers.dev/c/';
// The address of a picture, sound or clip
const src=(code,m)=>m.k==='film'?(/^\d\d$/.test(m.id)?FILM+m.id+'.mp4':''):/^[A-Z]{5}$/.test(code)&&/^[a-z0-9]{20}$/.test(m.id)?`${API}/m/${code}/${m.id}`:'';
// beside: sizes are measured against the space the screen has, not the whole window
let beside=false;const fit=t=>beside?t.replace(/(\d)v(w|h|min)\b/g,'$1cq$2'):t;
const size=(n,small)=>{const v=n<45?6:n<85?4.7:n<125?3.8:3.3;return fit(small?`clamp(24px,min(${v*.68}vw,${v*1.25}vh),90px)`:`clamp(26px,min(${v}vw,${v*1.75}vh),130px)`)};
const band=a=>{const t=a?String(a.a||''):'';return `<div class="ans ${a?'on':''}" style="--g:${fit(`clamp(28px,min(${t.length>34?3.7:t.length>24?4.4:6}vw,${a?.n?8:10}vh),110px)`)}">${a?`<b>${esc(t)}</b>${a.n?`<span>${esc(a.n)}</span>`:''}`:''}</div>`};
const page=(top,h)=>`<main id="play"><div id="top"><span id="rn">${esc(top)}</span></div><div id="stage">${h}</div></main>`;
const title=(top,h,a)=>page('',`<div class="title"><div><p class="r">${esc(top)}</p><h2 class="${h.length>26?'long':''}">${esc(h)}</h2></div>${art(a)}</div>`);
const pic=(u,t)=>`<figure><img decoding="sync" src="${u}" alt="${esc(t)}"></figure>`;
const mine=(r,q)=>`<em class="mine" data-r="${esc(r)}" data-q="${+q}"></em>`;
const PLATE={
  cheese:`<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="122" cy="154" rx="112" ry="13" fill="#1c1420" opacity=".35"/><path d="M14 138h214l-14 16H28z" fill="#a8642c"/><path d="M14 138h214v5H14z" fill="#c98243"/><path d="M92 92 196 66q14 8 14 26v46H92z" fill="#f6b91c"/><path d="M92 92 196 66q14 8 14 26z" fill="#ffd968"/><path d="M92 92h118v7H92z" fill="#e09d0c"/><circle cx="118" cy="116" r="9" fill="#d18f08"/><circle cx="152" cy="126" r="7" fill="#d18f08"/><circle cx="178" cy="111" r="11" fill="#d18f08"/><circle cx="150" cy="84" r="4" fill="#e0a51c"/><path d="M30 22h46q5 46-23 50-28-4-23-50z" fill="#fff" opacity=".3"/><path d="M29.500 40h47q-2 29-23.500 32-21.500-3-23.500-32z" fill="#c4183c"/><path d="M50 71h6v55h-6z" fill="#fff" opacity=".6"/><ellipse cx="53" cy="131" rx="23" ry="6" fill="#fff" opacity=".6"/><path d="M36 28q-1 14 3 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>${[[213,124],[223,131],[203,131],[213,137],[228,120],[218,113]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.500" fill="#6d3a86"/><circle cx="${x-2}" cy="${y-3}" r="2" fill="#c49ad6"/>`).join('')}</svg>`,
  tea:'<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="86" cy="150" rx="78" ry="12" fill="#1c1420" opacity=".3"/><ellipse cx="86" cy="142" rx="76" ry="12" fill="#e8ecf4"/><ellipse cx="86" cy="139" rx="52" ry="7" fill="#c3cbdb"/><path d="M30 66h112q2 70-56 74-58-4-56-74z" fill="#fff"/><path d="M112 66h30q2 70-56 74 34-20 26-74z" fill="#d5dbe8"/><path d="M141 80q28-4 26 18-3 20-34 18" fill="none" stroke="#fff" stroke-width="10"/><ellipse cx="86" cy="66" rx="56" ry="9" fill="#d5dbe8"/><ellipse cx="86" cy="67" rx="49" ry="6.500" fill="#9a5a2b"/><path d="M66 48q-10-14 2-24t0-20M98 48q-10-14 2-24t0-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><g transform="translate(196 116)"><circle r="33" fill="#c98243"/><circle r="33" fill="none" stroke="#a8642c" stroke-width="5" stroke-dasharray="6 7"/><g fill="#7a4519"><circle cx="-12" cy="-10" r="4.500"/><circle cx="10" cy="-14" r="4.500"/><circle cx="0" cy="4" r="4.500"/><circle cx="-14" cy="12" r="4.500"/><circle cx="14" cy="11" r="4.500"/></g></g></svg>',
  popcorn:'<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="120" cy="158" rx="70" ry="9" fill="#1c1420" opacity=".35"/><g fill="#fff3c9"><circle cx="74" cy="48" r="17"/><circle cx="98" cy="34" r="19"/><circle cx="126" cy="28" r="20"/><circle cx="152" cy="38" r="18"/><circle cx="168" cy="52" r="15"/><circle cx="112" cy="52" r="19"/><circle cx="140" cy="54" r="18"/></g><g fill="#f0c75a"><circle cx="82" cy="44" r="6"/><circle cx="104" cy="28" r="6"/><circle cx="131" cy="34" r="6"/><circle cx="156" cy="46" r="6"/><circle cx="118" cy="54" r="6"/></g><path d="M58 60h124l-16 98H74z" fill="#fff"/><path d="M58 60h25l7 98H74zM107 60h26l-3 98h-20zM157 60h25l-16 98h-16z" fill="#d3233a"/></svg>'
};
const SOUNDART='<svg class="eq" viewBox="0 0 120 70" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>`<rect x="${4+i*17}" y="6" width="10" height="58" rx="5" style="--i:${i}"/>`).join('')+'</svg>';
const spot=m=>`<div id="spot" class="${m.k}">${m.k==='sound'?SOUNDART:art(2)}</div>`;

function hold(f){
  const t=theme(f.theme),n=t.bits==='none'?0:t.bits==='stars'?70:t.bits==='bats'?12:34,back=f.back;
  return `<main id="hold" class="${t.bits}"><div class="snow">${Array.from({length:n},(_,i)=>`<i style="--x:${i*37%106-6}%;--y:${i*53%70}%;--s:${fit(`${.6+i*7%10/8}vmin`)};--d:${8+i*5%9}s;--w:-${i*11%17}s;--c:${t.pal[i%10][0]}"></i>`).join('')}</div>${t.lights.length?`<div class="lights">${Array.from({length:18},(_,i)=>`<i style="--c:${t.lights[i%t.lights.length]}"></i>`).join('')}</div>`:''}<h1>${back?'Back soon':'You’re in!'}</h1><p>${back?'We’re having a short break.':'We’ll start when everyone’s here.'}</p><div class="hill"></div></main>`;
}
// Turns one message from the quizmaster into a page: its HTML and its two colours
function render(f,code,by){
  beside=!!by;
  const t=theme(f.theme),r=f.r||{},c=Array.isArray(f.c)?f.c:[t.base,'#fff'],css=`--c:${hue(c[0])};--t:${hue(c[1])}`,dark=`--c:${t.base};--t:#fff`;
  const U=m=>m?src(code,m):'';
  switch(f.k){
    case'hold':return{h:hold(f),css:''};
    case'interval':return{h:`<main id="interval"><div><h1>${esc(f.title)}</h1><p class="count" data-end="${+f.end}"></p><p class="over">Back when the clock runs out</p></div><p class="nag"></p>${PLATE[f.pic]||PLATE.tea}</main>`,css:`--c:${t.cur[0]};--t:#fff`};
    case'board':{const l=f.rows||[],m=l[0]?.s||0;return{h:`<main id="scores"><header><h1>${esc(f.h)}</h1></header><div id="lead">${m?l.map(x=>`<div class="${x.s===m?'top':''}"><span>${esc(x.p)}</span><span>${esc(x.n)}</span><i style="width:${Math.max(0,Math.min(100,x.s/m*100))}%"></i><b>${+x.s}</b></div>`).join(''):'<p>No points yet</p>'}</div></main>`,css:dark}}
    case'card':return{h:title(f.p,f.h,+f.art),css:dark};
    case'title':return{h:title(f.p,f.h,+f.art),css};
    case'list':return{h:page(f.top,`<div class="recap qa"><ol style="--n:${Math.ceil(f.items.length/2)}">${f.items.map((x,i)=>`<li><b>${i+1}</b><span>${esc(x.t)}${x.a!==undefined?`<strong>${esc(x.a)}</strong>${mine(f.rid,i)}`:''}</span></li>`).join('')}</ol></div>`),css};
    case'all':{const p=f.items.some(x=>x.m);return{h:page(f.top,`<div class="recap ${p?'pics':''}"><h2>All ${f.items.length===10?'ten ':''}questions</h2><ol style="--n:${Math.ceil(f.items.length/2)}">${f.items.map((x,i)=>`<li><b>${i+1}</b>${x.m?pic(U(x.m),'Picture '+(i+1)):`<span>${esc(x.t)}</span>`}</li>`).join('')}</ol></div>`),css}}
    case'q':{
      const m=f.m,on=f.ans,show=on&&f.am?f.am:m,box=show&&show.k==='pic',clip=show&&!box,text=String(f.t||'');
      const head=f.eg?`<p class="n eg">${esc(f.eg)}</p>`:`<p class="n">${+f.i+1}</p>`;
      return{h:page(f.top,`<div class="q ${show?'pic':''} ${clip?'bonus':''}" style="--f:${size(text.length,!!show)}">${box?pic(U(show),'Picture '+(+f.i+1)):clip?spot(show):''}<div>${head}<h2>${esc(text)}</h2></div></div>${band(on)}${on&&f.rid?mine(f.rid,f.i):''}`),css};
    }
  }
  return{h:'',css:''};
}
window.QZ={THEMES,theme,wear,art,ART,ART_NAMES,esc,hue,id,blank,blankR,blankQ,media,filled,each,ready,src,render,API,PLATE,WORDS:null};
}
