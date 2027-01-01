(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='4581b682fc'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('4581b682fc'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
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
  christmas:{n:'Christmas',font:'',fam:'Jost',q:1,fs:1,base:K,acc:'#f6b91c',on:K,join:['#cf3219',W],pal:[['#3b2f8c',W],['#cf3219',W],['#f6b91c',K],['#5a1c48',W],['#f49ab4',K],['#1261ad',W],['#08746c',W],['#e67d38',K],['#1d4a36',W],['#93cfea',K]],sky:['#0c1a3a','#1d3a6b','#46679c'],ground:'#f4f8ff',bits:'snow',lights:['#cf3219','#f6b91c','#93cfea','#f49ab4'],cur:['#7d0f1c','#c4182c','#e2354a'],rays:['#cf3219','#f6b91c']},
  party:{n:'Birthday',font:'',fam:'Jost',q:1,fs:1,base:'#17122b',acc:'#ffcb1f',on:'#17122b',join:['#ff5a3c','#17122b'],pal:[['#ffcb1f','#17122b'],['#2f5bff',W],['#ff5a3c','#17122b'],['#1fc98a','#17122b'],['#ff9ad5','#17122b'],['#5a2fd6',W],['#ffa52e','#17122b'],['#8fdcff','#17122b'],['#17122b',W],['#fff4d6','#17122b']],sky:['#540d6e','#a01a7d','#ee4266'],ground:'#ffd23f',bits:'confetti',lights:['#ffd23f','#3bceac','#ffb8d1','#fff'],cur:['#3b0a55','#6d1b8f','#9b3cc0'],rays:['#ee4266','#ffd23f']},
  pub:{n:'Pub night',font:'',fam:'Jost',q:1,fs:1,base:'#17211b',acc:'#e0a030',on:'#17211b',join:['#173d2e','#f3e6c8'],pal:[['#173d2e','#f3e6c8'],['#7b1e22','#f3e6c8'],['#e0a030','#17211b'],['#22355e','#f3e6c8'],['#f3e6c8','#17211b'],['#5b3a1e','#f3e6c8'],['#a63d1f','#fff4dc'],['#8fb08c','#17211b'],['#3e2340','#f3e6c8'],['#c9b48a','#17211b']],sky:['#1b130c','#3a2414','#6b4020'],ground:'#8a5426',bits:'bubbles',lights:['#e0a030','#f3e6c8','#e0a030','#a63d1f'],cur:['#0f2a20','#1d5140','#2f7560'],rays:['#7b1e22','#e0a030']},
  halloween:{n:'Halloween',font:'Grenze+Gotisch:wght@500;700;900',fam:'"Grenze Gotisch"',fs:1.12,base:'#140b1f',acc:'#ff8a1f',on:'#140b1f',join:['#140b1f','#ff8a1f'],pal:[['#ff8a1f','#140b1f'],['#4a1a6b',W],['#1f4d2c','#d9f7c8'],['#8f1220',W],['#d9f7c8','#140b1f'],['#2b2140','#ffb469'],['#b9a3e3','#140b1f'],['#5c3310','#ffe1bd'],['#0e3f46','#c9f3ef'],['#ece4d4','#140b1f']],sky:['#0b0614','#2a1145','#7a2f1a'],ground:'#0b0614',bits:'bats',lights:['#ff8a1f','#b9a3e3','#ff8a1f','#9be07a'],cur:['#1d0b2e','#3d1a5e','#5d2c8a'],rays:['#4a1a6b','#ff8a1f']},
  space:{n:'Space',font:'Unbounded:wght@500;700;800',fam:'Unbounded',fs:.74,base:'#0a0f2c',acc:'#7df9c5',on:'#0a0f2c',join:['#0a0f2c','#7df9c5'],pal:[['#2a2f7a',W],['#ff6b57','#0a0f2c'],['#7df9c5','#0a0f2c'],['#6a2c91',W],['#0f5c78',W],['#ffcf5c','#0a0f2c'],['#1b2350','#a9c4ff'],['#d6b3ff','#0a0f2c'],['#94234f',W],['#a9c4ff','#0a0f2c']],sky:['#05081c','#141a52','#4a2a7a'],ground:'#ff6b57',bits:'stars',lights:[],cur:['#0a0f2c','#232a72','#3d46a8'],rays:['#2a2f7a','#6a2c91']},
  summer:{n:'Summer',font:'Chango',fam:'Chango',fs:.78,base:'#0b3c49',acc:'#ffde59',on:'#0b3c49',join:['#18a7b5','#06262e'],pal:[['#ff6f59','#0b2a33'],['#ffde59','#0b3c49'],['#0b6e7f',W],['#ffc2a6','#0b3c49'],['#1b4f9c',W],['#9be3d4','#0b3c49'],['#c8324a',W],['#fff2d8','#0b3c49'],['#2f7d4f',W],['#ff9f43','#0b3c49']],sky:['#4fc3e8','#a6e4f2','#fdf0cf'],ink:'#0b3c49',strong:'#a3242f',glow:'#fff8',ground:'#f2cf8d',bits:'none',lights:['#ff6f59','#ffde59','#fff','#18a7b5'],cur:['#b52b3f','#ff6f59','#ffc2a6'],rays:['#18a7b5','#ffde59']},
  seventies:{n:'Seventies',font:'Righteous',fam:'Righteous',fs:.94,base:'#2e1a12',acc:'#f2a900',on:'#2e1a12',join:['#b9430f','#fff0d2'],pal:[['#b9430f','#fff7e6'],['#f2a900','#2e1a12'],['#6b2f1a','#ffe9c4'],['#14716a','#fff0d2'],['#fff0d2','#2e1a12'],['#a3232b','#fff0d2'],['#7a8b2a','#1b1209'],['#4c2a5a','#ffe9c4'],['#e88c5a','#2e1a12'],['#254b45','#ffe9c4']],sky:['#6b2f1a','#d9541e','#f2a900'],strong:'#fff0d2',ground:'#2e1a12',bits:'none',lights:['#fff0d2','#f2a900','#d9541e','#14716a'],cur:['#5a2410','#b5471a','#e07a35'],rays:['#d9541e','#f2a900']},
  classic:{n:'Plain and smart',font:'',fam:'Jost',q:1,fs:1,base:'#111827',acc:'#5ce0b8',on:'#111827',join:['#1d2b53',W],pal:[['#1d2b53',W],['#e8ecf4','#111827'],['#0f766e',W],['#f97b5c','#111827'],['#334155',W],['#c7d2fe','#111827'],['#831843',W],['#a7e8d1','#111827'],['#1e40af',W],['#fcd9a4','#111827']],sky:['#111827','#1d2b53','#2f4a7f'],ground:'#5ce0b8',bits:'none',lights:[],cur:['#0f172a','#1d2b53','#334a86'],rays:['#1d2b53','#0f766e']}
};
// A quiz's look is one of THEMES by its id, or one of its own: {name, base, accent, scenery, lettering}
const own=k=>!!k&&typeof k==='object';
const sceneOf=k=>own(k)?(THEMES[k.scenery]?k.scenery:'classic'):THEMES[k]?k:'party';
const theme=k=>own(k)?made(k):THEMES[k]||THEMES.party;
const hue=c=>/^#[0-9a-f]{3,6}$/i.test(c)?c:'#1c1420';
const art=i=>`<svg viewBox="0 0 100 100" aria-hidden="true">${ART[i]||ART[14]}</svg>`;
let worn='';
function wear(k){
  if(!own(k)&&!THEMES[k])k='party';
  const id=own(k)?JSON.stringify(k):k;if(worn===id)return;worn=id;const t=theme(k),s=document.documentElement.style;
  let l=document.getElementById('font');if(!l){l=document.createElement('link');l.id='font';l.rel='stylesheet';document.head.append(l)}
  if(t.font)l.href=`https://fonts.googleapis.com/css2?family=${t.font}&display=swap`;else l.removeAttribute('href');
  for(const [n,v] of [['fam',t.fam],['fs',t.fs],['base',t.base],['acc',t.acc],['on',t.on],['j1',t.join[0]],['j2',t.join[1]],['s1',t.sky[0]],['s2',t.sky[1]],['s3',t.sky[2]],['ground',t.ground],['skyink',t.ink||'#fff'],['strong',t.strong||t.acc],['glow',t.glow||t.sky[0]],['cur1',t.cur[0]],['cur2',t.cur[1]],['cur3',t.cur[2]],['ra',t.rays[0]],['rb',t.rays[1]],['base2',mix(t.base,t.acc,.2)],['cur0',mix(t.cur[0],'#000000',.35)],['acc2',mix(t.acc,'#ffffff',.55)],['acc3',mix(t.acc,'#000000',.25)]])s.setProperty('--'+n,v);
  s.setProperty('--qfam',t.q?t.fam:'var(--title)');s.setProperty('--ofam',t.q&&t.font?t.fam:'var(--ui)');t.bar?s.setProperty('--bar',t.bar):s.removeProperty('--bar');
  document.documentElement.dataset.theme=sceneOf(k);document.documentElement.classList.toggle('own',own(k));
}

// ---- What each look is made of, drawn in the round's own colours. a is a tone near the round's colour, b one further from it, i its lettering, o its ground
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const fir=(x,h,c)=>`<path class="${c}" d="M${x} ${300-h}l${h*.2} ${h*.32}h-${h*.09}l${h*.17} ${h*.3}h-${h*.1}l${h*.18} ${h*.3}h-${h*.72}l${h*.18}-${h*.3}h-${h*.1}l${h*.17}-${h*.3}h-${h*.09}z"/><path class="${c}" d="M${x-h*.04} ${300-h*.1}h${h*.08}v${h*.1}h-${h*.08}z"/>`;
const wave=(y,w,h,c)=>`<path class="${c}" d="M-${w} ${y}${rep(Math.ceil(1600/w)+2,()=>`q${w/4}-${h} ${w/2} 0t${w/2} 0`)}V300H-${w}z"/>`;
const SCENE={
  christmas:`<path class="a" d="M0 190q260-90 560-10t560-30 480 30v120H0z"/>${[[70,150],[165,205],[262,130],[1180,170],[1290,230],[1392,160],[1490,210],[1570,140]].map(([x,h])=>fir(x,h,'b')).join('')}${[[640,96],[1050,110]].map(([x,h])=>fir(x,h,'b')).join('')}<path class="b" d="M760 200h150v100H760zM745 206l90-66 90 66zM868 140h20v44h-20z"/><path class="g" d="M785 224h28v28h-28zM858 224h28v28h-28z"/><path class="b" d="M0 268q400-40 800-6t800-8v46H0z"/>`,
  party:`<path class="a" d="M0 236q200-30 400 0t400 0 400 0 400 0v64H0z"/><path class="b" d="M690 210h220v90H690zM730 140h140v70H730z"/><path class="a" d="M690 226q18 26 37 0t37 0 37 0 36 0 37 0 36 0v-16H690zM730 154q17 22 35 0t35 0 35 0 35 0v-14H730z"/><path class="b" d="M756 100h10v40h-10zM795 100h10v40h-10zM834 100h10v40h-10z"/><path class="g" d="M761 72q14 18 0 26-14-8 0-26zM800 72q14 18 0 26-14-8 0-26zM839 72q14 18 0 26-14-8 0-26z"/>${[[110,120,96],[250,84,64],[1240,104,84],[1390,150,110]].map(([x,w,h])=>`<path class="b" d="M${x} ${300-h}h${w}v${h}H${x}z"/><path class="a" d="M${x+w*.42} ${300-h}h${w*.16}v${h}h-${w*.16}zM${x+w/2} ${300-h}q-${w*.34}-38-${w*.3}-6t${w*.3} 6q${w*.34}-38 ${w*.3}-6t-${w*.3} 6z"/>`).join('')}`,
  pub:`<path class="a" d="M0 60h1600v10H0z"/>${rep(9,i=>`<path class="a" d="M${60+i*180} 80h108v200h-108z" opacity=".55"/>`)}<path class="b" d="M0 270h1600v30H0z"/>${[90,150,1330,1470].map((x,i)=>`<path class="b" d="M${x} 270v-104q0-22 12-34v-44h20v44q12 12 12 34v104z"/><path class="a" d="M${x+6} 190h32v40h-32z"/>`).join('')}${[230,1230,1400].map(x=>`<path class="b" d="M${x} 270l-9-116h84l-9 116z"/><path class="g" d="M${x-10} 156q-4-26 18-24 10-18 28-8 24-12 32 10 14 4 8 22z"/>`).join('')}<path class="b" d="M700 270v-76h200v76zM722 194v-26h156v26z"/><path class="a" d="M716 210h168v44H716z"/>`,
  halloween:`<circle class="a" cx="1330" cy="90" r="82"/><path class="b" d="M1210 74l24-16 12 10 8-12 8 12 12-10 24 16-18 4-10 14-16-8-16 8-10-14z"/><path class="a" d="M0 220q220-60 480-14t560-16 560 18v92H0z"/><path class="b" d="M1090 300q18-80-6-120l-56-46 62 28-4-62 18 66 44-70-22 84 74-38-72 66q-10 40 8 92z"/>${[[120,74,96],[250,60,72],[640,66,84],[860,80,104],[1440,72,92]].map(([x,w,h],i)=>`<path class="b" d="M${x} 290v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z"/><path class="a" d="M${x+w/2-4} ${290-h*.78}h8v12h12v8h-12v22h-8v-22h-12v-8h12z"/>`).join('')}<path class="b" d="M0 276q400-24 800-4t800-6v34H0z"/>${rep(12,i=>`<path class="b" d="M${360+i*20} 284v-58l5-9 5 9v58z"/>`)}<path class="b" d="M352 236h240v7H352zM352 262h240v7H352z"/>`,
  space:`${rep(26,i=>`<circle class="${i%3?'a':'b'}" cx="${i*263%1600}" cy="${i*71%190}" r="${2+i%3*1.500}"/>`)}<path class="a" d="M0 300q800-190 1600 0z"/><ellipse class="b" cx="560" cy="252" rx="46" ry="9"/><ellipse class="b" cx="860" cy="232" rx="66" ry="11"/><ellipse class="b" cx="1080" cy="268" rx="36" ry="7"/><circle class="b" cx="1370" cy="96" r="52"/><path class="l" stroke-width="10" d="M1290 124q-20 26 28 14 92-26 142-74 26-32-22-22"/><path class="b" d="M214 214q-8-88 38-136 46 48 38 136zM214 160l-32 40v36l34-22zM290 160l32 40v36l-34-22z"/><circle class="a" cx="252" cy="138" r="15"/><path class="g" d="M232 220h40l-20 62z"/>`,
  summer:`<circle class="a" cx="1290" cy="120" r="78"/>${wave(196,200,34,'a')}<path class="b" d="M330 206h150l-26 40h-98zM400 60v136h-84zM412 84l64 112h-64z"/>${wave(236,260,40,'b')}<path class="a" d="M900 300q90-70 260-66t440 24v42z"/><path class="a" d="M1400 262q6-120-34-176l12-8q52 66 48 184z"/><path class="b" d="M1374 86q-70-40-122 14 60-22 122-14zM1374 86q-34-66-104-50 66 12 104 50zM1374 86q10-70 82-66-54 18-82 66zM1374 86q70-34 116 24-52-30-116-24zM1374 86q-50 10-64 74 24-50 64-74z"/>`,
  seventies:`${[300,244,188,132].map((r,i)=>`<circle class="${i%2?'a':'b'}" cx="1360" cy="300" r="${r}"/>`).join('')}<circle class="b" cx="1360" cy="300" r="76"/>${[210,164,118].map((r,i)=>`<circle class="${i%2?'b':'a'}" cx="170" cy="300" r="${r}"/>`).join('')}<circle class="b" cx="170" cy="300" r="72"/><path class="a" d="M380 300v-26h680v26z"/><path class="b" d="M372 274v-18h700v18z"/>`,
  classic:`<path class="a" d="M900 300l300-300h400v300z"/><path class="b" d="M1180 300l300-300h120v300z"/><path class="l" stroke-width="3" d="M0 296h1600"/>`
};
const petals=(n,r,R)=>rep(n,i=>{const g=i*2*Math.PI/n;return `<circle cx="${(50+Math.cos(g)*R).toFixed(1)}" cy="${(50+Math.sin(g)*R).toFixed(1)}" r="${r}"/>`});
// What the question's number sits on
const BADGE={
  christmas:'<path d="M42 3h16v14H42z"/><circle cx="50" cy="55" r="42"/>',
  party:'<path d="M50 2c25 0 38 19 38 41S68 86 54 89l6 9H40l6-9C32 86 12 65 12 43S25 2 50 2z"/>',
  pub:`<circle cx="50" cy="50" r="43"/>${petals(18,7.500,41)}`,
  halloween:'<path d="M46 20q-2-14 8-18l7 6q-7 4-5 12z"/><ellipse cx="50" cy="56" rx="24" ry="40"/><ellipse cx="29" cy="57" rx="24" ry="36"/><ellipse cx="71" cy="57" rx="24" ry="36"/>',
  space:'<circle cx="50" cy="50" r="37"/><ellipse class="ring" cx="50" cy="50" rx="56" ry="14" transform="rotate(-20 50 50)"/><path d="M13 50a37 37 0 0 1 74 0z"/>',
  summer:`${rep(12,i=>`<path d="M42 14 50-3l8 17z" transform="rotate(${i*30} 50 50)"/>`)}<circle cx="50" cy="50" r="37"/>`,
  seventies:`<circle cx="50" cy="50" r="30"/>${petals(8,17,32)}`,
  classic:'<rect x="4" y="4" width="92" height="92" rx="14"/>'
};
const badge=(k,c='')=>`<svg class="${c}" viewBox="0 0 100 100" aria-hidden="true">${BADGE[k]}</svg>`;
// The upper edge of the answer and of the screen that moves away
const EDGE={
  christmas:`<path d="M0 20${rep(27,i=>`q${15}-${[26,34,22][i%3]} 60 0`)}z"/>`,
  party:`<path d="M0 20${rep(41,()=>'a20 20 0 0 1 40 0')}z"/>`,
  pub:'<path d="M0 4h1600v5H0zM0 13h1600v8H0z"/>',
  halloween:`<path d="M0 20${rep(33,i=>`q14-2 ${[22,28,18][i%3]}-${[20,12,16][i%3]}q4 12 ${[28,22,32][i%3]} ${[20,12,16][i%3]}`)}z"/>`,
  space:'<path d="M0 21V14h620l22-14h316l22 14h620v7z"/>',
  summer:`<path d="M0 21V10${rep(11,()=>'q40-18 80 0t80 0')}V21z"/>`,
  seventies:'',classic:''
};
const edge=k=>EDGE[k]?`<svg class="edge" viewBox="0 0 1600 20" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${EDGE[k]}</svg>`:'';
// What flies out when an answer lands
const BIT={
  christmas:'<path d="M50 5v90M11 27l78 46M89 27 11 73M50 25l-12-12M50 25l12-12M50 75l-12 12M50 75l12 12" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
  party:'<rect x="22" y="8" width="56" height="84" rx="8"/>',
  pub:'<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="12"/>',
  halloween:'<path d="M0 36 18 14l12 20 12-5 4-15 4 9 4-9 4 15 12 5 12-20 18 22-17 8-10 32-11-18-16 24-16-24-11 18-10-32z"/>',
  space:'<path d="M50 0 61 39l39 11-39 11-11 39-11-39L0 50l39-11z"/>',
  summer:'<path d="M50 6q36 40 28 62a29 29 0 0 1-56 0Q14 46 50 6z"/>',
  seventies:`${petals(6,19,29)}`,
  classic:'<rect x="20" y="20" width="60" height="60"/>'
};
// Things that float over the holding page and can be popped
const TOYS={
  christmas:[`<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M50 6v88M12 28l76 44M88 28 12 72M50 24 39 13M50 24l11-11M50 76 39 87M50 76l11 11M28 37l-15 3M72 37l15 3M28 63l-15-3M72 63l15-3"/></g>`,'<path fill="#c98a0c" d="M42 4h16v14H42z"/><circle cx="50" cy="56" r="38" fill="#cf3219"/><path fill="#fff" opacity=".85" d="M13 50q37 18 74 0v12q-37 18-74 0z"/>','<path fill="#08746c" d="M12 34h76v58H12z"/><path fill="#f6b91c" d="M42 34h16v58H42zM50 34Q18 6 22 26t28 8q32-28 28-8t-28 8z"/>'],
  party:['#ffd23f','#3bceac','#ffb8d1'].map(c=>`<path fill="none" stroke="#fff" stroke-width="2.500" d="M50 78q-9 10 0 20"/><path fill="${c}" d="M50 2c23 0 33 17 33 36S64 74 53 77l4 6H43l4-6C36 74 17 57 17 38S27 2 50 2z"/><path stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7" d="M30 34q1-14 11-19"/>`),
  pub:[`<g fill="#e0a030"><circle cx="50" cy="50" r="42"/>${petals(18,7.500,40)}</g><circle cx="50" cy="50" r="30" fill="#7b1e22"/><path fill="#f3e6c8" d="m50 30 6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z"/>`,'<circle cx="50" cy="50" r="36" fill="#fff2" stroke="#f3e6c8" stroke-width="5"/><path d="M30 42q4-12 14-15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>','<path fill="#e0a030" d="M22 30h44l-4 62H26z"/><path fill="none" stroke="#e0a030" stroke-width="8" d="M64 42q22-2 20 16t-22 18"/><path fill="#fff4dc" d="M18 34q-6-16 9-17 7-14 21-7 15-5 19 8 11 4 4 16z"/>'],
  halloween:['<path fill="#f7f3ff" d="M16 92V44a34 36 0 0 1 68 0v48l-12-10-11 10-11-10-11 10-11-10z"/><circle cx="38" cy="44" r="6" fill="#140b1f"/><circle cx="62" cy="44" r="6" fill="#140b1f"/><ellipse cx="50" cy="60" rx="7" ry="9" fill="#140b1f"/>','<path fill="#3f7a3a" d="M46 22q-2-14 8-18l7 6q-7 4-5 12z"/><g fill="#ff8a1f"><ellipse cx="50" cy="56" rx="24" ry="36"/><ellipse cx="29" cy="57" rx="23" ry="33"/><ellipse cx="71" cy="57" rx="23" ry="33"/></g><path fill="#140b1f" d="m24 48 14 0-7-12zM62 48h14l-7-12zM22 60h56q-8 22-28 22T22 60z"/>','<path fill="#8c5fc4" d="M0 40 18 18l12 18 12-4 3-14 5 8 5-8 3 14 12 4 12-18 18 22-17 6-10 28-11-15-12 21-12-21-11 15-10-28z"/>'],
  space:['<path fill="#f4f6ff" d="M34 70Q26 26 50 4q24 22 16 66z"/><path fill="#ff6b57" d="M34 48 16 66v18l20-14zM66 48l18 18v18L64 70z"/><circle cx="50" cy="38" r="9" fill="#0f5c78"/><path fill="#ffcf5c" d="M40 74h20L50 98z"/>','<circle cx="50" cy="50" r="30" fill="#d6b3ff"/><path fill="none" stroke="#7df9c5" stroke-width="7" d="M23 60q-20 14-8 17 24 3 58-26 24-22 12-24-6-1-14 4"/>','<path fill="#a9c4ff" d="M28 46a22 24 0 0 1 44 0z"/><ellipse cx="50" cy="54" rx="46" ry="15" fill="#7df9c5"/><g fill="#0a0f2c"><circle cx="24" cy="54" r="4"/><circle cx="50" cy="59" r="4"/><circle cx="76" cy="54" r="4"/></g>'],
  summer:['<circle cx="50" cy="50" r="42" fill="#fff"/><path fill="#ff6f59" d="M50 8a42 42 0 0 0-37 22q28 2 37 20zM92 50a42 42 0 0 0-22-37q-2 28-20 37zM50 92a42 42 0 0 0 37-22q-28-2-37-20zM8 50a42 42 0 0 0 22 37q2-28 20-37z"/><circle cx="50" cy="50" r="7" fill="#ffde59"/>','<path fill="#c98d4a" d="M45 68h10v28H45z"/><path fill="#ff6f59" d="M26 70V30a24 24 0 0 1 48 0v40z"/><path fill="#ffde59" d="M26 38h48v16H26z"/>','<path fill="#e0a45a" d="m30 48 20 48 20-48z"/><circle cx="50" cy="32" r="25" fill="#ffc2a6"/><path fill="#c8324a" d="M26 28Q28 6 50 7t24 21q-6 9-12 0-6 9-12 0-6 9-12 0-6 9-12 0z"/>'],
  seventies:[`<g fill="#f2a900">${petals(8,17,31)}</g><circle cx="50" cy="50" r="17" fill="#fff0d2"/>`,`<g fill="#14716a">${petals(6,20,28)}</g><circle cx="50" cy="50" r="15" fill="#f2a900"/>`,'<path fill="#fff0d2" d="M48 0h4v16h-4z"/><circle cx="50" cy="54" r="38" fill="#cfd6d8"/><path fill="none" stroke="#6b2f1a" stroke-width="2.500" d="M14 42h72M12 54h76M14 66h72M20 30h60M20 78h60M50 16v76M50 16q-26 38 0 76M50 16q26 38 0 76M50 16q-54 38 0 76M50 16q54 38 0 76"/>'],
  classic:['<circle cx="50" cy="50" r="42" fill="#5ce0b8"/><path fill="#111827" d="M34 40q0-18 16-18t16 16q0 9-8 14-4 3-4 10h-9q-1-13 7-18 5-3 5-7 0-6-7-6t-7 9z"/><circle cx="49" cy="74" r="6" fill="#111827"/>','<rect x="12" y="12" width="76" height="76" rx="12" fill="#f97b5c"/><path fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="m30 52 14 14 28-32"/>','<path fill="#c7d2fe" d="m50 6 13 29 31 3-24 21 7 31-27-17-27 17 7-31L6 38l31-3z"/>']
};
// Jokes for the wait: the question, then its answer
const JOKES=[['What do you call a fish with no eyes?','A fsh.'],['Why did the scarecrow win a prize?','He was outstanding in his field.'],['What’s brown and sticky?','A stick.'],['Why can’t you trust the atoms?','They make up everything.'],['What do you call a sleeping bull?','A bulldozer.'],['How do you organise a party in space?','You planet.'],['What did the ocean say to the beach?','Nothing. It just waved.'],['Why did the biscuit go to the doctor?','It was feeling crumby.'],['What do you call a bear with no teeth?','A gummy bear.'],['Why did the bicycle fall over?','It was two-tired.'],['What has hands but can’t clap?','A clock.'],['What do you call cheese that isn’t yours?','Nacho cheese.'],['Why did the golfer bring two pairs of trousers?','In case he got a hole in one.'],['What kind of tree fits in your hand?','A palm tree.'],['Why did the picture go to prison?','It was framed.'],['What do you call a boomerang that won’t come back?','A stick.'],['How do you make an octopus laugh?','Ten tickles.'],['What gets wetter the more it dries?','A towel.'],['Why was the broom late?','It overswept.'],['What did one wall say to the other?','I’ll meet you at the corner.']];
const OWNJOKES={
  christmas:[['What do snowmen eat for breakfast?','Snowflakes.'],['Why did the turkey join the band?','It had the drumsticks.'],['What do you get if you cross a snowman and a vampire?','Frostbite.'],['Who hides in the bakery at Christmas?','A mince spy.']],
  party:[['Why do candles always go on top of a cake?','It’s hard to light them from the bottom.'],['What goes up and never comes down?','Your age.'],['What did the balloon say to the pin?','Hi, buster.']],
  pub:[['Why did the crisp leave the party?','It saw a salsa dancer.'],['What’s a horse’s favourite bar game?','Stable tennis.'],['Why was the darts player so calm?','He could always see the point.']],
  halloween:[['Why didn’t the skeleton go to the ball?','He had no body to go with.'],['What’s a ghost’s favourite pudding?','Boo-berry pie.'],['Why are ghosts such bad liars?','You can see right through them.']],
  space:[['How does the Moon cut its hair?','Eclipse it.'],['Why did the Sun skip university?','It already had a million degrees.'],['What’s an astronaut’s favourite key?','The space bar.']],
  summer:[['Why did the crab never share?','He was shellfish.'],['What do you call a snowman in July?','A puddle.'],['Why did the ice cream van break down?','There was a rocky road.']],
  seventies:[['What do you call a disco for spiders?','A web ball.'],['Why did the lava lamp get the job?','It was very bright, and it went with the flow.'],['Why was the disco ball so tired?','It had been going round all night.']],
  classic:[['Why was the maths book sad?','It had too many problems.'],['What’s the best thing about Switzerland?','Not sure, but the flag is a big plus.'],['Why did the pencil go to bed?','It was feeling dull.']]
};
// Eight reactions, in the order they are sent
const FACE='<circle cx="50" cy="50" r="42" fill="#f6b91c"/><path fill="#1c1420" fill-opacity=".16" d="M80 20a42 42 0 0 1-59 60 46 46 0 0 0 59-60z"/>';
const REACT=[
  {n:'Applause',svg:'<path fill="none" stroke="#f6b91c" stroke-width="6" stroke-linecap="round" d="M50 6v11M27 12l6 10M73 12l-6 10"/><g stroke="#1c1420" stroke-width="3.500" stroke-linejoin="round"><path fill="#f49ab4" d="M88 60q2-8-5-10L64 34q-5-4-8 0-3 4 1 8l8 9-22-13q-5-3-8 1t2 8l14 14 3 24q10 12 25 5 13-7 9-30z"/><path fill="#ffd9a8" d="M12 60q-2-8 5-10l19-16q5-4 8 0 3 4-1 8l-6 8 20-12q5-3 8 1t-2 8L48 64l-1 22q-9 13-25 6-13-7-10-32z"/></g><path fill="none" stroke="#1c1420" stroke-width="3" stroke-linecap="round" d="m38 52 9-7M42 60l11-9"/>'},
  {n:'Laughing',svg:FACE+'<path fill="#1c1420" d="M24 52h52q-2 30-26 30T24 52z"/><path fill="#fff" d="M29 52h42l-2 8H31z"/><path fill="#cf3219" d="M36 76q14-12 28 0-6 6-14 6t-14-6z"/><path fill="none" stroke="#1c1420" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="m24 34 13 6-13 6M76 34l-13 6 13 6"/><path fill="#93cfea" d="M12 46q-10 12-3 18t11-3q1-5-8-15zM88 46q10 12 3 18t-11-3q-1-5 8-15z"/>'},
  {n:'Love',svg:'<path fill="#cf3219" d="M50 91C20 70 5 54 5 34a23 23 0 0 1 45-8 23 23 0 0 1 45 8c0 20-15 36-45 57z"/><path fill="#1c1420" fill-opacity=".18" d="M87 18a23 23 0 0 1 8 16c0 20-15 36-45 57l-8-6c32-20 46-40 45-67z"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85" d="M17 35q1-11 10-13"/><circle cx="37" cy="44" r="4.500" fill="#1c1420"/><circle cx="63" cy="44" r="4.500" fill="#1c1420"/><path fill="none" stroke="#1c1420" stroke-width="5" stroke-linecap="round" d="M39 57q11 10 22 0"/>'},
  {n:'Shock',svg:FACE+'<circle cx="34" cy="42" r="11" fill="#fff"/><circle cx="66" cy="42" r="11" fill="#fff"/><circle cx="34" cy="42" r="4.500" fill="#1c1420"/><circle cx="66" cy="42" r="4.500" fill="#1c1420"/><ellipse cx="50" cy="71" rx="10" ry="13" fill="#1c1420"/><path fill="none" stroke="#1c1420" stroke-width="4.500" stroke-linecap="round" d="M23 25q7-8 16-5M77 25q-7-8-16-5"/>'},
  {n:'Boo',svg:'<g stroke="#1c1420" stroke-width="3.500" stroke-linejoin="round"><path fill="#1261ad" d="M8 16h18v44H8z"/><path fill="#ffd9a8" d="M26 20q12-9 26-9h18q9 0 9 8 7 2 6 10 6 3 4 11 4 9-6 12H62q6 18 2 32-3 8-11 5-6-3-6-14-2-12-21-20z"/></g><path fill="none" stroke="#1c1420" stroke-width="3" stroke-linecap="round" d="M79 19H66M85 29H70M89 40H72"/>'},
  {n:'Cheers',svg:'<path fill="none" stroke="#f6b91c" stroke-width="6" stroke-linecap="round" d="M50 4v11M33 8l5 10M67 8l-5 10"/><g transform="rotate(16 28 60)"><path fill="#f4f8ff" d="M12 26h32l-5 62H17z"/><path fill="#f6b91c" d="M13.500 44h29l-3.700 41H17.200z"/><path fill="#fff" d="M10 40q-3-14 9-14 5-9 14-4 14-2 13 12-1 8-8 7-5 6-11 1-9 5-17-2z"/></g><g transform="rotate(-16 72 60)"><path fill="#f4f8ff" d="M56 26h32l-5 62H61z"/><path fill="#cf3219" d="M57.500 44h29l-3.700 41H61.200z"/><path fill="#fff" d="M54 40q-3-14 9-14 5-9 14-4 14-2 13 12-1 8-8 7-5 6-11 1-9 5-17-2z"/></g>'},
  {n:'Thinking',svg:FACE+'<circle cx="36" cy="42" r="5" fill="#1c1420"/><circle cx="66" cy="42" r="5" fill="#1c1420"/><path fill="none" stroke="#1c1420" stroke-width="5" stroke-linecap="round" d="M27 31q7-3 15 0M57 24q8-7 18 1M44 64q10-5 19 0"/><path fill="#ffd9a8" stroke="#1c1420" stroke-width="3.500" stroke-linejoin="round" d="M22 94q-8-14 2-22 6-5 13-3l17 2q6 1 5 6t-7 5h-7q6 8-1 14-10 6-22-2z"/>'},
  {n:'Party',svg:'<path fill="#f6b91c" d="M8 94 32 38l30 30z"/><path fill="#cf3219" d="m17 73 22-28 8 8-34 30zM10 90l45-29 7 7z"/><ellipse cx="47" cy="53" rx="8" ry="21" transform="rotate(-45 47 53)" fill="#1c1420"/><path fill="none" stroke="#1261ad" stroke-width="5.500" stroke-linecap="round" d="M52 44q-8-14 4-20t0-18"/><path fill="none" stroke="#f49ab4" stroke-width="5.500" stroke-linecap="round" d="M60 52q8-14 18-4t16-4"/><path fill="#08746c" d="m68 14 12 4-5 11-11-5z"/><path fill="#cf3219" d="m84 24 9 6-7 9-9-7z"/><circle cx="37" cy="17" r="5" fill="#f49ab4"/><circle cx="84" cy="70" r="5" fill="#f6b91c"/><circle cx="70" cy="37" r="4.500" fill="#f6b91c"/>'}
].map(r=>({...r,svg:`<svg viewBox="0 0 100 100" aria-hidden="true">${r.svg}</svg>`}));
// ---- More looks, each with its own scenery, number badge, edge, pieces and things to pop
const ring=(n,f)=>rep(n,i=>f(i*2*Math.PI/n,i)),at=(x,y,r,g)=>`${(x+Math.cos(g)*r).toFixed(1)} ${(y+Math.sin(g)*r).toFixed(1)}`;
const box=(c,x,y,w,h,r=0)=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"${r?` rx="${r}"`:''}/>`,dot=(c,x,y,r)=>`<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`,way=(c,d,w)=>`<path class="${c}"${w?` stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''} d="${d}"/>`;
const HEART='M50 91C20 70 5 54 5 34a23 23 0 0 1 45-8 23 23 0 0 1 45 8c0 20-15 36-45 57z',STAR='m50 5 13 29 32 4-24 21 7 32-28-16-28 16 7-32L5 38l32-4z';
const flower=(x,y,r,p,m)=>`<g fill="${p}">${ring(5,g=>{const [a,b]=at(x,y,r*.62,g-1.57).split(' ');return `<circle cx="${a}" cy="${b}" r="${(r*.46).toFixed(1)}"/>`})}</g><circle cx="${x}" cy="${y}" r="${(r*.34).toFixed(1)}" fill="${m}"/>`;
Object.assign(THEMES,{
  fair:{n:'Funfair',font:'',fam:'Jost',q:1,fs:1,base:'#1b2657',acc:'#ffd04a',on:'#1b2657',join:['#1b2657','#ffd04a'],pal:[['#d6303f',W],['#ffd04a','#1b2657'],['#1f5fae',W],['#ffe9c7','#1b2657'],['#0f766e',W],['#ff9f6b','#1b2657'],['#6b2f87',W],['#8fd9e8','#1b2657'],['#28367d',W],['#f7a8c0','#1b2657']],sky:['#1b2657','#4a3585','#b5446a'],ground:'#ffe9c7',bits:'confetti',lights:['#ffd04a','#ff6b6b','#8fd9e8','#ffe9c7'],cur:['#7a1424','#c22a3a','#ffe9c7'],rays:['#d6303f','#ffe9c7'],bar:'#8fd9e8'},
  garden:{n:'Garden party',font:'',fam:'Jost',q:1,fs:1,base:'#1d4030',acc:'#ffd166',on:'#1d4030',join:['#2c7a4b',W],pal:[['#2c7a4b',W],['#ffd166','#1d4030'],['#b8336a',W],['#cfe8b9','#1d4030'],['#3a5ba0',W],['#ffb59e','#1d4030'],['#75427f',W],['#fff3d6','#1d4030'],['#a44a1c',W],['#a5d8dd','#1d4030']],sky:['#9ed8ea','#cdeccb','#fff3d6'],ink:'#1d4030',hill:['#b4dcb4','#8ec793'],ground:'#7fbf6a',bits:'petals',lights:['#ffb59e','#ffd166','#fff','#b8336a'],cur:['#1d4030','#2c7a4b','#5da873'],rays:['#a5d8dd','#fff3d6'],strong:'#96234f',glow:'#fff8',bar:'#a5d8dd'},
  office:{n:'Office',font:'',fam:'Jost',q:1,fs:1,base:'#1f2c44',acc:'#ffe066',on:'#1f2c44',join:['#ffe066','#1f2c44'],pal:[['#2456a6',W],['#ffe066','#1f2c44'],['#0d6e6e',W],['#ffb3c1','#1f2c44'],['#3b4a68',W],['#a8e6cf','#1f2c44'],['#b23a48',W],['#bcd7ff','#1f2c44'],['#5b3f8c',W],['#ffc48c','#1f2c44']],sky:['#1f2c44','#33507e','#5e86b5'],ground:'#d9a066',bits:'none',lights:[],cur:['#1f2c44','#2f4570','#46639a'],rays:['#2456a6','#ffe066'],bar:'#a8e6cf'},
  school:{n:'Classroom',font:'',fam:'Jost',q:1,fs:1,base:'#24313a',acc:'#ffc94d',on:'#24313a',join:['#24313a','#ffc94d'],pal:[['#2f4550',W],['#ffc94d','#24313a'],['#a83232',W],['#bfe3f2','#24313a'],['#2d6a3e',W],['#ffd9c2','#24313a'],['#29549b',W],['#d8eab0','#24313a'],['#6d3f7f',W],['#f3efe2','#24313a']],sky:['#1d2830','#2b3b45','#3d525e'],ground:'#c08850',bits:'dust',lights:[],cur:['#1d2830','#2f4550','#46626f'],rays:['#2f4550','#a83232'],bar:'#bfe3f2'},
  wedding:{n:'Wedding',font:'',fam:'Jost',q:1,fs:1,base:'#3b2438',acc:'#f3c9a5',on:'#3b2438',join:['#7a3b5e',W],pal:[['#7a3b5e',W],['#f6e3d3','#3b2438'],['#4c5f4a',W],['#f2b8c0','#3b2438'],['#3b4a6b',W],['#e9d8a6','#3b2438'],['#8f3f4c',W],['#cfdcc4','#3b2438'],['#5a3a70',W],['#c9d4ea','#3b2438']],sky:['#4a2d46','#8a5270','#d99f9b'],ground:'#fbeee2',bits:'petals',lights:['#ffe7b3','#fff6e0','#ffe7b3','#fff6e0'],cur:['#4a2d46','#7a3b5e','#b0708f'],rays:['#7a3b5e','#f3c9a5'],bar:'#f2b8c0'},
  stadium:{n:'Match day',font:'Unbounded:wght@500;700;800',fam:'Unbounded',fs:.74,base:'#0d1f3c',acc:'#ffe14a',on:'#0d1f3c',join:['#0d1f3c','#ffe14a'],pal:[['#c1272d',W],['#ffe14a','#0d1f3c'],['#1a56b0',W],['#f2f4f8','#0d1f3c'],['#1d7a3a',W],['#ff9f43','#0d1f3c'],['#5b2a86',W],['#9fd8ff','#0d1f3c'],['#2a3550',W],['#b6f09c','#0d1f3c']],sky:['#081428','#12305c','#2b5f93'],ground:'#2f9e44',bits:'stars',lights:[],cur:['#0d1f3c','#1a3f7a','#2d62b5'],rays:['#1d7a3a','#2f9e44'],bar:'#9fd8ff'},
  late:{n:'Late night',font:'Righteous',fam:'Righteous',fs:.94,base:'#140f2a',acc:'#ff7ab0',on:'#140f2a',join:['#140f2a','#5ff0e0'],pal:[['#2b1f5c',W],['#ff7ab0','#140f2a'],['#0f4f63',W],['#5ff0e0','#140f2a'],['#6d1f63',W],['#ffc56b','#140f2a'],['#1c2350','#a9f5ec'],['#c9a7ff','#140f2a'],['#8a1f3d',W],['#b8ecff','#140f2a']],sky:['#090717','#1c1342','#53226b'],ground:'#0d0a1e',bits:'rain',lights:[],cur:['#140f2a','#33206b','#5a35a8'],rays:['#2b1f5c','#6d1f63'],strong:'#5ff0e0',bar:'#5ff0e0'},
  elegant:{n:'Black tie',font:'',fam:'Jost',q:1,fs:1,base:'#151515',acc:'#e0c074',on:'#151515',join:['#151515','#e0c074'],pal:[['#1c1c1c','#f5efe0'],['#f5efe0','#1c1c1c'],['#14343a','#f5efe0'],['#e0c074','#1c1c1c'],['#4a1722','#f5efe0'],['#cfd6d3','#1c1c1c'],['#1f2a4d','#f5efe0'],['#e8c9b5','#1c1c1c'],['#23402f','#f5efe0'],['#b9a98a','#1c1c1c']],sky:['#0e0e0e','#1b1a18','#3a3222'],ground:'#e0c074',bits:'none',lights:[],cur:['#151515','#2b2721','#4a4232'],rays:['#1c1c1c','#2e2a20'],bar:'#cfd6d3'}
});
Object.assign(SCENE,{
  fair:`${way('a','M0 262q200-34 420-8t420-14 420 6 340-6v60H0z')}${way('l',`M1290 24${''}a112 112 0 1 0 .1 0M1290 136m-92 0a92 92 0 1 0 184 0 92 92 0 1 0-184 0`,6)}${ring(8,g=>way('l',`M1290 136L${at(1290,136,112,g)}`,4))}${way('b','M1282 136h16l58 164h-24l-42-120-42 120h-24z')}${ring(8,(g,i)=>{const [x,y]=at(1290,136,112,g+.39).split(' ').map(Number);return way(i%2?'g':'b',`M${x-17} ${y}h34q0 22-17 22t-17-22zM${x-19} ${y-6}q19-20 38 0z`)})}
${way('b','M246 52h8v44h-8zM250 52l44 12-44 12zM250 92q30 62 160 84l-14 26H104l-14-26q130-22 160-84z')}${way('a','M250 92q8 62 44 84v26h-88v-26q36-22 44-84zM250 92q-26 60-116 84v26h30v-26q66-30 86-84zM250 92q26 60 116 84v26h-30v-26q-66-30-86-84z')}${way('b','M112 202h276l14 98H98z')}${way('a','M206 202h88l5 98h-98zM134 202h32l-8 98h-34zM366 202h-32l8 98h34z')}
${way('b','M676 82l28-56 28 56zM682 82h44l26 218H656z')}${way('l','M676 128q30 26 62 6M668 178q40 30 78 6M660 232q48 32 94 6',11)}${way('g','M700 26V6l22 8-20 8z')}${box('b',900,214,110,86)}${way('a','M890 214q10-34 20-34h90q10 0 20 34-11 14-22 0-10 14-22 0-10 14-21 0-11 14-22 0-10 14-21 0-11 14-22 0z')}${[[480,34],[560,26],[1090,30],[1500,36]].map(([x,r])=>dot('b',x,262-r,r)+way('b',`M${x-5} 250h10v50h-10z`)).join('')}`,
  garden:`${way('a','M0 214q230-74 520-22t520-16 560 10v114H0z')}${[[96,92,52],[196,122,40],[1500,86,56],[1392,128,38]].map(([x,y,r])=>way('b',`M${x-7} ${y}h14l5 190h-24z`)+dot('b',x,y,r)+dot('b',x-r*.7,y+r*.45,r*.68)+dot('b',x+r*.7,y+r*.45,r*.68)+dot('g',x-r*.4,y+r*.1,6)+dot('g',x+r*.45,y+r*.5,6)+dot('g',x+r*.1,y-r*.45,6)).join('')}
${way('b','M1010 126l110-62 110 62zM1114 44h12v26h-12zM1026 126h12v140h-12zM1202 126h12v140h-12zM1020 254h200v16h-200z')}${way('a','M1026 126q10 40 36 40-20-14-14-40zM1214 126q-10 40-36 40 20-14 14-40zM1030 206h180v8h-180z')}${rep(9,i=>box('a',1040+i*18,214,5,40))}
${way('b','M560 216h210l20 14H540zM560 230h12l-14 66h-12zM758 230h12l14 66h-12z')}${way('a','M546 230h238l-10 34q-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0-12-12-24 0z')}${way('b','M640 216v-26q0-14 24-14t24 14v26zM686 188q20 0 16 14t-18 8zM644 196l-22-14 6-6 20 12zM600 216h24l-4-18h-16z')}${way('g','M716 216v-14h34v14zM726 202h14v-12h-14z')}
${way('b','M0 280q400-20 800-4t800-6v30H0z')}${[[300,232],[352,250],[404,226],[470,246],[850,240],[905,226],[960,248],[1290,240],[40,246]].map(([x,y],i)=>way('b',`M${x-2} ${y}h4v52h-4zM${x} ${y+38}q16-14 24-6-8 10-24 14z`)+ring(6,g=>{const [a,b]=at(x,y,11,g).split(' ');return dot(i%2?'a':'b',a,b,8)})+dot('g',x,y,7)).join('')}`,
  office:`${[[0,120,90],[96,176,70],[172,92,84],[262,150,96],[364,60,78],[448,130,110],[566,100,70],[642,168,92],[740,80,88],[834,142,104],[944,110,72],[1022,164,96],[1124,70,84],[1214,136,90],[1310,100,100],[1416,160,80],[1502,84,98]].map(([x,y,w],k)=>box('a',x,y,w,200)+rep(3,j=>rep(Math.floor(w/26),i=>(i*3+j*5+k)%4?'':box('g',x+9+i*24,y+16+j*30,10,14)))).join('')}
${box('b',0,262,1600,38)}${[[330,1],[1010,0]].map(([x,f])=>box('b',x,150,150,92,8)+box('a',x+9,159,132,74,3)+way('b',`M${x+62} 242h26l8 22h-42z`)+(f?[26,44,34,58].map((h,i)=>box('g',x+24+i*28,225-h,18,h)).join(''):way('l',`M${x+22} 212l28-26 24 16 40-34`,7)+dot('g',x+114,168,8))).join('')}
${way('b','M150 262l-8-46h60l-8 46zM172 218q-46-14-56-62 44 6 56 46 0-58 12-84 22 34 4 84 16-40 58-44-10 48-60 60z')}${way('b','M560 262v-40h44v40zM604 228q22 0 20 14t-20 12v-7q12 1 12-6t-12-6z')}${way('l','M574 210q-7-10 1-18t0-16M590 210q-7-10 1-18t0-16',4)}${way('b','M1282 262v-8h20l-22-78 58-36 6 8-52 34 20 72h22v8zM1322 118l54 34q-30 24-58-2z')}${way('g','M1330 150q18 14 38 6l14 40h-74z')}
${box('b',720,236,120,12,2)}${box('a',728,224,108,12,2)}${box('b',716,248,124,14,2)}${box('g',1200,208,42,42,2)}${way('b','M1440 262l-10-70h70l-10 70z')}${way('a','M1446 192l-6-34h8l6 34zM1466 192v-46h8v46zM1484 192l8-38h8l-6 38z')}`,
  school:`${way('l','M60 60l40-34 40 34v50H60zM82 110V84h22v26M200 40q26-26 52 0t52 0 52 0M390 34v64M358 66h64M470 50h46M470 78h46M592 92l34-64 34 64zM760 30a34 34 0 1 0 .1 0M760 64l24-24M880 88V40l32 48V40M960 88h52M960 40h52M986 40v48M1090 90q44-88 88 0M1240 36l44 52M1284 36l-44 52M1370 88V38l22 26 22-26v50M1480 60a26 26 0 1 0 26-26M1506 34v26h26',5)}
${box('b',0,266,1600,34)}${[[70,30,96,'a'],[102,24,112,'b'],[128,34,86,'a'],[164,22,104,'b'],[188,30,92,'a']].map(([x,w,h,c])=>box(c,x,266-h,w,h,2)+box('g',x+5,266-h+14,w-10,6)).join('')}${way('b','M222 266l24-86 26 8-20 78z')}
${way('b','M430 266v-12h60q-4-10-4-18h26q0 8-4 18h60v12z')}${dot('a',498,168,62)}${way('b','M452 142q20-26 52-30l12 20-22 14 6 18-24 14-14-12-16-4zM514 178l34-10 10 14q-6 24-26 36l-14-6z')}${way('l','M544 118a72 72 0 0 1-26 124',8)}
${box('b',930,176,64,90,6)}${way('a','M942 176l-8-70 8-18 10 16 4 72zM962 176v-82l9-18 9 18v82zM984 176l12-66 14-12 2 18-14 60z')}${way('g','M936 98l6-10 6 9zM966 88l5-12 5 12zM1000 106l10-8 1 12z')}
${way('b','M1180 266l34-170h12l-22 170zM1380 266l-34-170h-12l22 170z')}${box('b',1168,80,224,126,6)}${box('a',1180,92,200,102,3)}${way('l','M1204 126h64M1204 150h96M1204 172h50',6)}${way('g','M1326 128l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z')}
${way('b','M700 266q-22-4-22-34 0-26 24-26 10 0 16 5 6-5 16-5 24 0 24 26 0 30-22 34-10 0-18-4-8 4-18 4zM716 208q-2-18 10-26l6 5q-8 8-8 21z')}${way('b','M1500 266v-60h12v60zM1482 172l24-18 24 18v36h-48z')}${way('a','M1490 180h32v18h-32z')}`,
  wedding:`${way('a','M0 226q260-70 560-20t540-20 500 10v104H0z')}${[70,170,1440,1540].map((x,i)=>way('b',`M${x-6} 150h12l4 150h-20z`)+way('b',`M${x} ${40+i%2*20}q58 62 34 118-34 24-68 0-24-56 34-118z`)).join('')}
${way('b','M1050 270V150q0-96 100-96t100 96v120h-18V152q0-78-82-78t-82 78v118z')}${rep(17,i=>{const g=Math.PI+i*Math.PI/16,[x,y]=at(1150,150,92,g).split(' ').map(Number);return dot(i%3===1?'g':i%2?'a':'b',x,y,13+i%3*3)})}${[[1050,180],[1056,212],[1048,244],[1250,184],[1244,216],[1252,246]].map(([x,y],i)=>dot(i%2?'g':'b',x,y,14)).join('')}
${[[868,0],[928,0],[1330,1],[1390,1]].map(([x,f])=>way('b',f?`M${x+34} 180h8v110h-8zM${x} 236h42v9H${x}zM${x} 245h7v45h-7zM${x+34} 180q-10 20 0 40z`:`M${x} 180h8v110h-8zM${x} 236h42v9H${x}zM${x+35} 245h7v45h-7z`)).join('')}
${way('b','M430 292q0-18 40-20v-8h100v8q40 2 40 20z')}${box('b',444,222,152,44,4)}${box('b',466,180,108,44,4)}${box('b',488,142,64,40,4)}${[[444,222,152],[466,180,108],[488,142,64]].map(([x,y,w])=>way('a',`M${x} ${y}h${w}v10${rep(Math.round(w/16),()=>{const k=w/Math.round(w/16);return `q-${k/2} 12-${k} 0`})}z`)).join('')}${way('g','M520 138q-26-18-26-32a12 12 0 0 1 26-5 12 12 0 0 1 26 5q0 14-26 32z')}
${way('l','M0 18q200 70 400 14t400 6 400-10 400 4',4)}${rep(20,i=>dot('g',30+i*80,38+Math.sin(i*.9)*16+(i<5?i*4:i%4*3),6))}${way('b','M0 284q400-18 800-2t800-6v26H0z')}`,
  stadium:`${[110,1490].map(x=>way('b',`M${x-7} 70h14l10 200h-34z`)+box('b',x-62,16,124,62,6)+rep(8,i=>dot('g',x-44+i%4*29.5,33+(i>>2)*28,10))).join('')}
${way('a','M190 118q610-52 1220 0v70H190z')}${way('b','M178 104q622-54 1244 0v16q-622-54-1244 0z')}${rep(42,i=>dot(i%5===2?'g':'b',212+i*28.7,142-Math.sin(i/41*Math.PI)*22+i%2*6,10))}${rep(44,i=>dot(i%7===3?'g':i%2?'b':'a',200+i*28,170-Math.sin(i/43*Math.PI)*14+i%3*4,12))}${rep(46,i=>way(i%6===1?'g':'b',`M${174+i*27.6} 212q0-20 13-20t13 20z`)+dot('b',187+i*27.6,184+i%2*4,9))}
${way('b','M0 206h1600v30H0z')}${rep(8,i=>box('a',40+i*200,212,120,18,3))}${way('a','M0 236h1600v64H0z')}${way('b','M0 236h160l-60 64H0zM360 236h190l-34 64H280zM760 236h150l20 64H746zM1130 236h180l60 64h-200zM1500 236h100v64h-20z')}${way('l','M640 262v-74h320v74M640 188l20 14h280l20-14M680 202v56M730 202v56M780 202v56M830 202v56M880 202v56M930 202v56M652 222h298M650 242h300',4)}${way('l','M0 280h1600',4)}`,
  late:`${dot('a',1330,84,58)}${[[0,96,120],[110,150,90],[190,70,96],[300,128,120],[430,168,80],[640,110,110],[744,160,80],[960,92,90],[1040,150,110],[1240,166,120],[1470,120,130]].map(([x,y,w])=>box('a',x,y,w,210)).join('')}
${[[40,142,104],[176,104,88],[366,60,96],[486,150,130],[704,96,92],[880,136,110],[1112,80,100],[1226,146,96],[1404,102,110]].map(([x,y,w],k)=>box('b',x,y,w,170)+rep(6,j=>rep(Math.floor((w-16)/20),i=>(i*7+j*3+k*5)%5<2?box('g',x+10+i*20,y+14+j*20,9,11):''))).join('')}${way('b','M408 60V22h8v38zM1158 80V44h8v36zM222 104l0-20h6v20zM940 136l12-26h26l12 26zM950 136h4v22h-4z')}
${way('l','M560 150v-40h64v40M570 124h44',5)}${way('g','M572 96q20-26 40 0-20 8-40 0z')}${way('l','M1290 210v-54h90v54z',5)}${way('g','M1306 170h58l-29 24zM1331 192h8v12h-8z')}
${box('b',0,268,1600,32)}${way('b','M640 268q0-24 30-26l22-24h70l26 24q34 2 34 26z')}${way('a','M698 242l16-18h20v18zM742 242v-18h18l18 18z')}${box('g',716,206,30,10,3)}${dot('a',684,270,13)}${dot('a',784,270,13)}${dot('g',818,254,5)}${[250,1030,1460].map(x=>way('b',`M${x-3} 178h6v92h-6zM${x} 178q0-22 30-22v6q-22 0-24 18z`)+way('g',`M${x+20} 160h22l8 14h-38z`)).join('')}`,
  elegant:`${[0,320,640,960,1280].map((x,k)=>{const c=x+160;return [160,128,96,64,32].map((r,i)=>way(i%2?'b':'a',`M${c-r} 300a${r} ${r} 0 0 1 ${2*r} 0z`)).join('')}).join('')}${[160,320,480,640,800,960,1120,1280,1440].filter((_,i)=>i%2).map(c=>rep(9,i=>{const g=Math.PI+(i+.5)*Math.PI/9;return way('l',`M${at(c,180,18,g)}L${at(c,180,i%2?64:84,g)}`,4)})+dot('g',c,180,9)).join('')}${way('l','M0 296h1600M0 286h1600',3)}`
});
Object.assign(BADGE,{
  fair:'<path d="M12 12h76v22a16 16 0 0 0 0 32v22H12V66a16 16 0 0 0 0-32z"/>',
  garden:`${ring(8,g=>`<ellipse cx="50" cy="19" rx="13" ry="19" transform="rotate(${(g*57.2958).toFixed(0)} 50 50)"/>`)}<circle cx="50" cy="50" r="31"/>`,
  office:'<path d="M8 8h84v62L70 92H8z"/><path class="fold" d="M92 70 70 92V70z"/>',
  school:'<path d="M50 24q10-9 24-7 20 4 20 34 0 38-30 45-7 1-14-3-7 4-14 3Q6 89 6 51q0-30 20-34 14-2 24 7z"/><path d="M48 19Q46 5 60 0l5 5q-10 4-11 14z"/>',
  wedding:'<path d="M50 96C16 72 0 55 0 33A25 25 0 0 1 50 21a25 25 0 0 1 50 12c0 22-16 39-50 63z"/>',
  stadium:'<path d="M50 2q18 10 40 9v44q0 28-40 43-40-15-40-43V11q22 1 40-9z"/>',
  late:'<circle cx="50" cy="50" r="46"/><circle class="line" cx="50" cy="50" r="38"/>',
  elegant:'<path d="M28 4h44l24 24v44L72 96H28L4 72V28z"/><path class="line" d="M31 11h38l20 20v38L69 89H31L11 69V31z"/>'
});
Object.assign(EDGE,{
  fair:`<path d="M0 21V17h1600v4z"/><path d="M0 18${rep(32,()=>'l25-17 25 17')}z"/>`,
  garden:`<path d="M0 21${rep(134,i=>`V${12+i%3}l${5+i%3}-${5+i*7%8} ${7-i%3} ${4+i%3}`)}V21z"/>`,
  office:`<path d="M0 21V8${rep(80,i=>`${i%2?'l20 0':'a10 8 0 0 0 20 0'}`)}V21z"/>`,
  school:`<path d="M0 21V9h1600v12z"/>${rep(81,i=>`<path d="M${i*20-1.5} ${i%5?5:0}h3v10h-3z"/>`)}`,
  wedding:`<path fill-rule="evenodd" d="M0 21${rep(40,()=>'V14q0-13 20-13t20 13')}V21z"/>`,
  stadium:`<path d="M0 21V14${rep(50,i=>`q0-${12+i%3*2} 16-${12+i%3*2}t16 ${12+i%3*2}`)}V21z"/>`,
  late:`<path d="M0 21${rep(20,i=>`V${[8,14,3,11,6][i%5]}h${[34,22,18,40,30][i%5]}V${[15,12,16,13,17][i%5]}h${[10,8,12,14,12][i%5]}`)}V${10}h700V21z"/>`,
  elegant:'<path d="M0 21v-6h640v-5h60v-5h60V0h80v5h60v5h60v5h640v6z"/>'
});
Object.assign(BIT,{
  fair:`<path d="${STAR}"/>`,garden:'<path d="M50 4C84 20 96 56 50 96 4 56 16 20 50 4z"/>',office:'<path d="M2 50 98 8 70 92 46 64z"/><path fill-opacity=".5" d="M46 64 98 8 40 88z"/>',school:'<path d="M20 78 66 14l18 13-46 64-23 7z"/>',
  wedding:`<path d="${HEART}"/>`,stadium:'<path d="M14 0h34L86 100H52z"/>',late:'<path d="M34 6l48-6v66a18 14 0 1 1-10-13V26l-28 4v50a18 14 0 1 1-10-13z"/>',elegant:'<path d="M50 0 82 50 50 100 18 50z"/>'
});
Object.assign(TOYS,{
  fair:['<path fill="#c98d4a" d="M47 56h6v42h-6z"/><circle cx="50" cy="34" r="32" fill="#ff9ec4"/><circle cx="34" cy="28" r="15" fill="#ffc4dc"/><circle cx="62" cy="44" r="13" fill="#ffc4dc"/>','<circle cx="50" cy="50" r="44" fill="#d6303f"/><circle cx="50" cy="50" r="32" fill="#fff"/><circle cx="50" cy="50" r="20" fill="#d6303f"/><circle cx="50" cy="50" r="8" fill="#ffd04a"/>','<g transform="rotate(-14 50 50)"><path fill="#ffd04a" d="M4 26h92v14a10 10 0 0 0 0 20v14H4V60a10 10 0 0 0 0-20z"/><path fill="none" stroke="#1b2657" stroke-width="4" stroke-dasharray="6 6" d="M30 30v40"/><path fill="#1b2657" d="m62 34 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/></g>'],
  garden:['<ellipse cx="38" cy="26" rx="14" ry="20" transform="rotate(-24 38 26)" fill="#fff" opacity=".9"/><ellipse cx="62" cy="26" rx="14" ry="20" transform="rotate(24 62 26)" fill="#fff" opacity=".9"/><ellipse cx="50" cy="58" rx="34" ry="26" fill="#ffd166"/><path fill="#2a2118" d="M38 34h9v48h-9zM56 34h9v48h-9z"/><circle cx="76" cy="54" r="4" fill="#2a2118"/>','<g fill="#b8336a"><path d="M46 48Q8 0 6 30t40 22zM46 54Q10 58 18 78t28-20z"/></g><g fill="#ffb59e"><path d="M54 48Q92 0 94 30T54 52zM54 54q36 4 28 24T54 58z"/></g><path fill="#1d4030" d="M46 28h8v54h-8z"/><path fill="none" stroke="#1d4030" stroke-width="3" d="M48 28 38 14M52 28l10-14"/>',flower(50,50,46,'#fff','#ffd166')],
  office:['<path fill="#fff" d="M2 46 98 8 72 90 46 62z"/><path fill="#bcd7ff" d="M46 62 98 8 38 84z"/>','<path fill="#ffe066" d="M12 10h76v58L66 90H12z"/><path fill="#d9b72e" d="M88 68 66 90V68z"/><path fill="none" stroke="#1f2c44" stroke-width="5" stroke-linecap="round" d="M26 30h46M26 46h38M26 62h26"/>','<path fill="#fff" d="M14 30h56v38a22 22 0 0 1-22 22H36a22 22 0 0 1-22-22z"/><path fill="none" stroke="#fff" stroke-width="9" d="M70 42q20-2 18 14T68 70"/><path fill="#7a4a2b" d="M20 34h44v8H20z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M34 22q-6-8 0-16M50 22q-6-8 0-16"/>'],
  school:['<path fill="#ffc94d" d="m22 66 44-54 20 16-44 54z"/><path fill="#ff9ec4" d="m66 12 6-7q4-3 8 0l12 10q3 3 0 7l-6 6z"/><path fill="#f3efe2" d="m22 66 20 16-28 14z"/><path fill="#24313a" d="m18 82 6 5-10 9z"/>','<path fill="#d64545" d="M50 26q10-9 24-7 18 4 18 32 0 36-28 43-7 1-14-3-7 4-14 3Q8 87 8 51q0-28 18-32 14-2 24 7z"/><path fill="none" stroke="#6b4423" stroke-width="6" stroke-linecap="round" d="M50 26q0-12 6-20"/><path fill="#5da34f" d="M58 16q12-16 28-8-10 16-28 8z"/>','<path fill="#bfe3f2" d="M50 12 98 34 50 56 2 34z"/><path fill="#7fb8cf" d="M24 48v22q26 18 52 0V48L50 60z"/><path fill="none" stroke="#ffc94d" stroke-width="5" d="M50 34 88 42v30"/><circle cx="88" cy="76" r="6" fill="#ffc94d"/>'],
  wedding:[`<path fill="#f2b8c0" d="${HEART}"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8" d="M17 35q1-11 10-13"/>`,flower(50,50,46,'#fff6ee','#e9b872'),'<circle cx="36" cy="58" r="26" fill="none" stroke="#e9c46a" stroke-width="9"/><circle cx="64" cy="58" r="26" fill="none" stroke="#fff0c9" stroke-width="9"/><path fill="#cfe9ff" d="m28 10 10-6 10 6-2 12-8 8-8-8z"/>'],
  stadium:['<circle cx="50" cy="50" r="44" fill="#fff"/><path fill="#0d1f3c" d="m50 32 17 12-6 20H39l-6-20zM50 6l12 9-12 9-12-9zM93 40l1 16-13-5 2-14zM7 40 6 56l13-5-2-14zM26 86l3-14 12 5-1 14zM74 86l-3-14-12 5 1 14z"/>','<path fill="#ffe14a" d="M44 28h30q22 4 22 24T74 76 50 60L4 44V32z"/><circle cx="74" cy="52" r="11" fill="#0d1f3c"/><path fill="none" stroke="#c1272d" stroke-width="6" d="M52 28q-6-18 8-22"/>','<g fill="#c1272d"><path d="M12 8h76v16H12zM12 40h76v16H12zM12 72h76v16H12z"/></g><g fill="#fff"><path d="M12 24h76v16H12zM12 56h76v16H12z"/></g><path fill="none" stroke="#c1272d" stroke-width="4" d="M20 88v10M35 88v10M50 88v10M65 88v10M80 88v10"/>'],
  late:['<circle cx="50" cy="50" r="46" fill="#0a0817" stroke="#5a35a8" stroke-width="3"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff3" stroke-width="2"/><circle cx="50" cy="50" r="27" fill="none" stroke="#fff3" stroke-width="2"/><circle cx="50" cy="50" r="17" fill="#ff7ab0"/><circle cx="50" cy="50" r="4" fill="#0a0817"/>','<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path stroke="#5ff0e0" d="M14 18h72L50 54zM50 54v34M32 90h36"/><path stroke="#ff7ab0" d="M70 6 54 34"/></g>','<path fill="#ffc56b" d="M62 6a44 44 0 1 0 32 60A38 38 0 0 1 62 6z"/><path fill="#fff" d="m80 14 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>'],
  elegant:['<path fill="#f5efe0" d="M50 50 6 24v52zM50 50l44-26v52z"/><circle cx="50" cy="50" r="10" fill="#e0c074"/>','<path fill="#f5efe0" d="M34 4h32l-4 38q-3 14-9 15v31h15v7H32v-7h15V57q-6-1-9-15z"/><path fill="#e0c074" d="m39 22-2 0 3 20q3 10 10 10t10-10l2-20z"/><g fill="#fff"><circle cx="46" cy="40" r="2.500"/><circle cx="54" cy="32" r="2.500"/><circle cx="50" cy="26" r="2"/></g>','<path fill="#e0c074" d="M50 2 92 50 50 98 8 50z"/><path fill="none" stroke="#151515" stroke-width="4" d="M50 18 78 50 50 82 22 50zM50 2v96M8 50h84"/>']
});
Object.assign(OWNJOKES,{
  fair:[['Why did the big wheel get the job?','It had been round before.'],['What did the coconut say to the wooden ball?','You missed me.'],['Why is candyfloss so cheerful?','It’s easily pulled.'],['Why did the clown leave the circus?','He wasn’t taken seriously.']],
  garden:[['What do you call a flower that runs on electricity?','A power plant.'],['Why do bees have sticky hair?','They use honeycombs.'],['What do you give a sick bird?','Tweetment.'],['Why did the tomato blush?','It saw the salad dressing.']],
  office:[['Why did the calendar feel so popular?','It had a lot of dates.'],['What’s a printer’s favourite music?','Paper jams.'],['Why did the stapler go to therapy?','It couldn’t hold things together.'],['Where do paper planes go on holiday?','Anywhere, as long as there’s a fold.']],
  school:[['Why was six afraid of seven?','Because seven eight nine.'],['What’s a snake’s favourite subject?','Hisstory.'],['Why did the teacher wear sunglasses?','The class was so bright.'],['What do you call a teacher who’s never on time?','Mister Bus.']],
  wedding:[['Why did the two aerials get married?','They had a good connection. The reception was excellent.'],['What did one candle say to the other?','Going out tonight?'],['How do bees get to a wedding?','On the buzz.'],['What do you call two spiders who’ve just married?','Newly webs.']],
  stadium:[['Why did the footballer bring string?','To tie the score.'],['Why is a stadium always cool?','It’s full of fans.'],['What tea do goalkeepers never drink?','Penaltea.'],['Why did the ball leave the match?','It was tired of being kicked around.']],
  late:[['Why don’t owls go out in the rain?','It’s too wet to woo.'],['Why did the Moon turn down pudding?','It was full.'],['What do you call a bear with no umbrella?','A drizzly bear.'],['Why did the taxi driver give up?','People kept talking behind his back.']],
  elegant:[['Why was the bow tie arrested?','It was a suspected knot.'],['What did the hat say to the scarf?','You hang around, I’ll go on ahead.'],['Why did the butler sit down?','He couldn’t stand the job.'],['What’s an oyster’s best quality?','It keeps its mouth shut.']]
});
// The two tones of a round's colour. Its lettering stays easy to read on both
// Bold shapes: circles, arches and stripes laid out on a grid
Object.assign(THEMES,{bright:{...THEMES.party,n:'Bold shapes',bits:'none',lights:[],sky:['#17122b','#2f5bff','#5a2fd6'],ground:'#ffcb1f',hill:['#5a2fd6','#17122b']}});
// Every look that comes with the site has the one font
for(const t of Object.values(THEMES))Object.assign(t,{font:'',fam:'Jost',q:1,fs:1});
{const T={q:(c,x,y)=>way(c,`M${x} ${y+100}V${y}a100 100 0 0 1 100 100z`),r:(c,x,y)=>way(c,`M${x+100} ${y+100}V${y}a100 100 0 0 0-100 100z`),s:(c,x,y)=>way(c,`M${x} ${y+100}V${y+50}a50 50 0 0 1 100 0v50z`),o:(c,x,y)=>dot(c,x+50,y+50,50)+dot(c==='a'?'b':'a',x+50,y+50,22),t:(c,x,y)=>way(c,`M${x} ${y+100}L${x+50} ${y}l50 100z`),b:(c,x,y)=>rep(4,i=>box(c,x+i*26,y+[60,30,0,45][i],18,100-[60,30,0,45][i],3)),h:(c,x,y)=>rep(4,i=>box(c,x,y+i*26,100,16)),m:(c,x,y)=>box(c,x,y,100,100)},lay=(t,c,y,x0)=>[...t].map((k,i)=>k===' '?'':T[k](c[i%c.length],x0+i*100,y)).join('');
SCENE.bright=lay('qsbmothrqsbtmohr','abbaabab',200,0)+lay('ho q         sr t','babaab',100,0)+[[350,250],[950,250],[1450,250],[150,150]].map(([x,y])=>dot('g',x,y,13)).join('');}
BADGE.bright='<path d="M4 4h46a46 46 0 1 1-46 46z"/>';
EDGE.bright=`<path d="M0 21${rep(20,()=>'V20a20 18 0 0 1 40 0V2h20v18l20-18v18')}V21z"/>`;
BIT.bright='<path d="M12 88V12a76 76 0 0 1 76 76z"/>';
TOYS.bright=['<circle cx="50" cy="50" r="44" fill="#ff7a59"/><circle cx="50" cy="50" r="20" fill="#101a3c"/>','<path fill="#ffc93c" d="M6 94V50a44 44 0 0 1 88 0v44z"/><path fill="#1f3fd0" d="M30 94V54a20 20 0 0 1 40 0v40z"/>','<path fill="#8fe3d0" d="M8 92V8a84 84 0 0 1 84 84z"/><circle cx="36" cy="64" r="13" fill="#101a3c"/>'];
OWNJOKES.bright=[['Why was the circle so good at parties?','It got on with everyone in the round.'],['What did the triangle say to the circle?','You’re pointless.'],['Why did the square leave early?','It couldn’t get round to anything.'],['Why was the angle so pleased with itself?','It was always right.']];
const rgb=h=>{h=h.slice(1);if(h.length<5)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const lum=c=>rgb(c).reduce((s,v,i)=>{v/=255;return s+(v<=.03928?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]},0);
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
// A colour moved towards white or black until it is easy to read against another
const clear=(c,on,n)=>{if(contrast(c,on)>=n)return c;const to=contrast('#ffffff',on)>contrast('#000000',on)?'#ffffff':'#000000';for(let k=.05;k<1;k+=.05){const m=mix(c,to,k);if(contrast(m,on)>=n)return m}return to};
const inkOn=c=>contrast('#ffffff',c)>=contrast('#120d18',c)?'#ffffff':'#120d18';
// The same colour with its hue turned
function turn(c,by){
  const [r,g,b]=rgb(c).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2,s=d?d/(1-Math.abs(2*l-1)):0,h=((d?M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4:0)*60+by+360)%360;
  const f=n=>{const k=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
}
// A whole look from two colours, a scenery and a lettering. Every pair of colours is corrected until it is easy to read
const LETTERS={
  grifflix:['Griffquiz’s own','','"Grifflix Display"',1,1],gabarito:['Round and friendly','Gabarito:wght@500;700;800','Gabarito',1,1],baloo:['Bouncy','Baloo+2:wght@500;700;800','"Baloo 2"',.98,1],archivo:['Plain','Archivo:wght@500;700;800','Archivo',.94,1],bitter:['Storybook','Bitter:wght@500;700;900','Bitter',.92,1],
  georgia:['Elegant','Gabarito:wght@500;700;800','Georgia,"Noto Serif","Times New Roman",serif',.92,1],chango:['Chunky','Chango','Chango',.78],righteous:['Retro','Righteous','Righteous',.94],unbounded:['Wide','Unbounded:wght@500;700;800','Unbounded',.74],grenze:['Spooky','Grenze+Gotisch:wght@500;700;900','"Grenze Gotisch"',1.12]
};
const madeUp=new Map();
function made(o){
  const id=JSON.stringify([o.base,o.accent,o.scenery,o.lettering]);if(madeUp.has(id))return{...madeUp.get(id),n:String(o.name||'Your own')};
  const six=h=>'#'+rgb(hue(h)).map(v=>v.toString(16).padStart(2,'0')).join(''),B=six(o.base),A=six(o.accent),world=THEMES[sceneOf(o)],[,font,fam,fs,q]=LETTERS[o.lettering]||LETTERS.grifflix;
  // A light main colour keeps its place on the rounds, and the dark parts come from the second colour, or from a warmer shade of the first
  const pale=lum(B)>.38,deep=clear(!pale?B:lum(A)<.3?A:turn(B,-26),'#ffffff',5),dark=clear(mix(deep,'#000000',.35),'#ffffff',10),acc=clear(A,dark,5),pair=c=>{const i=inkOn(c);return[clear(c,i,4.6),i]};
  const pal=[pale?B:deep,acc,mix(deep,'#000000',.4),mix(B,'#ffffff',.72),turn(deep,32),mix(acc,'#ffffff',.55),pale?deep:clear(turn(deep,-32),'#ffffff',5),turn(acc,28),clear(mix(A,'#000000',.45),'#ffffff',5),mix(turn(A,-28),'#ffffff',.45)].map(pair);
  const t={font,fam,fs,q,base:dark,acc,on:dark,join:pair(B),pal,sky:[mix(dark,'#000000',.35),dark,deep],ground:acc,bits:world.bits,lights:world.lights.length?[acc,'#ffffff',pal[3][0],pal[7][0]]:[],cur:[mix(deep,'#000000',.45),deep,mix(deep,'#ffffff',.18)],rays:[deep,acc],bar:pal[3][0]};
  if(madeUp.size>40)madeUp.clear();madeUp.set(id,t);return{...t,n:String(o.name||'Your own')};
}
function tones(c,t){const to=contrast(c,t)>8.5?t:lum(t)>.4?'#000000':'#ffffff',k=to===t?[.08,.16]:[.13,.25];return`--c:${c};--t:${t};--c2:${mix(c,to,k[0])};--c3:${mix(c,to,k[1])};--far:${lum(t)>.4?'#000':lum(c)>.8?'#808080':'#fff'}`}

// ---- A quiz's shape
const id=n=>[...crypto.getRandomValues(new Uint8Array(n||8))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
const blankQ=()=>({t:'',a:'',n:''});
const blankR=(i)=>({id:id(),name:'',c:i%10,art:[14,10,4,11,2,5,7,0,12,15][i%10],show:'theme',ask:'',eg:[],q:Array.from({length:10},blankQ),bonus:null});
function blank(title,look){
  return{v:1,title,theme:look,answers:'paper',after:2,how:true,
    intro:{on:true,quiet:[],names:[],late:'',top:title.replace(/\b(quiz|20\d\d)\b/ig,'').replace(/\s+/g,' ').trim(),word:'QUIZ',year:(title.match(/20\d\d/)||[''])[0],n:'0',what:'Googling',end:'Good luck!'},
    interval:{on:true,after:0,title:'Interval',mins:5,pic:'tea',lines:['Come on, where is everyone?','{Time} means {time}!','Is anyone looking up the answers?']},
    prank:{on:false,name:'everyone',want:'I need a biscuit too.'},win:{on:true},rounds:[blankR(0),blankR(1)]};
}
const media=q=>q&&q.m&&['pic','sound','video','film'].includes(q.m.k)?q.m:null;
const filled=q=>!!(q&&(q.hid||(q.t||'').trim()||(q.a||'').trim()||media(q)));
// Rounds with a picture, sound or clip always go one question at a time
const each=r=>r.show==='each'||r.q.some(media)||!!QZ.alone?.(r);
// The quiz without its empty questions and rounds
// The answer in words of a kind that keeps its answer elsewhere
const worded=q=>{if(!q?.y||q.a)return q;try{return{...q,a:QZ.kindOf(q).words(q)||''}}catch{return q}};
// A round with the rules of the whole quiz under its own. Out loud, each answer is given straight after its question. Rules that need each question on its own screen give it one
function ruled(z,r){
  // Where people answer on phones, a question with choices goes on the screen as it is asked. Quizzes from before `how` keep the way they were made
  if(z?.how!==undefined&&z.answers==='phones'&&r.show==='theme'&&(r.q||[]).some(q=>Array.isArray(q.o)&&q.o.length))r={...r,show:'each'};
  const loud=z?.answers==='aloud';if(!loud&&(!z?.rules||!Object.keys(z.rules).length))return r;const rules={...z.rules,...r.rules,...(loud?{now:true}:{})};for(const k in rules)if(!rules[k]||(k==='minus'&&rules.stake))delete rules[k];
  return{...r,rules:Object.keys(rules).length?rules:undefined,...(rules.secs||rules.speed||rules.stake||rules.out||rules.now?{show:'each'}:{})};
}
function ready(z){
  const rounds=(z.rounds||[]).map(r=>ruled(z,r)).map(r=>({...r,eg:(r.eg||[]).map(worded).filter(filled),q:(r.q||[]).map(worded).filter(filled),bonus:filled(r.bonus)?worded(r.bonus):null})).filter(r=>r.q.length||r.bonus);
  // A setting for the whole quiz goes to every round without one of its own
  if(z.open)for(const r of rounds)if(!r.open&&!r.late)r.open=z.open;
  // The pages that only have the round go by its own setting
  for(const r of rounds)if(!r.open&&!r.late&&QZ.alone?.(r)&&QZ.closes?.(r,z)==='answers')r.open='answers';
  return{...z,rounds};
}

// ---- Players' screens
const O='https://quiz-maker.cooperking.workers.dev';
const API=window.QUIZ_API||O;
const FILM='https://quiz-live.cooperking.workers.dev/c/';
const HOME='https://griffquiz.com/new/';
// The address that people are given, whichever one this page is at: QUIZ_HOME, where a page has it, or the page's own folder
const home=()=>window.QUIZ_HOME||new URL('./',document.baseURI||HOME).href.split(/[?#]/)[0].replace('/grifflix/quizzes/','/quizzes/');
// The address of a picture, sound or clip. The pictures of the ready-made questions are files of the pages (build.py), and have pic- in front of their names. pass: what the service gave this page to open those of a quiz with
const passes={},pass=(code,t)=>{if(t)passes[code]=t;return passes[code]};
const src=(code,m)=>m.k==='pic'&&/^pic-[a-z0-9]+$/.test(m.id)?`pictures/${m.id}.svg`:m.k==='film'?(/^\d\d$/.test(m.id)?FILM+m.id+'.mp4':''):/^[A-Z]{5}$/.test(code)&&/^[a-z0-9]{20}$/.test(m.id)?`${API}/m/${code}/${m.id}${passes[code]?'?t='+passes[code]:''}`:'';
// beside: sizes are measured against the space the screen has, not the whole window
const CQ=!!window.CSS?.supports?.('width','1cqw');
let beside=false,look='christmas';const fit=t=>beside&&CQ?t.replace(/(\d)v(w|h|min)\b/g,'$1cq$2'):t;
const size=(n,small)=>{const v=n<22?8:n<45?6.6:n<85?5.4:n<125?4.5:4;return fit(small?`clamp(22px,min(${(v*.62).toFixed(2)}vw,${(v*1.2).toFixed(2)}vh),84px)`:`clamp(24px,min(${v}vw,${(v*1.75).toFixed(2)}vh),130px)`)};
const flat=t=>String(t??'').trim().toLowerCase();
const scene=()=>`<svg class="scene" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENE[look]}</svg>`;
// Pieces that fly once from the middle of a box
const fly=n=>`<div class="fly" aria-hidden="true">${rep(n,i=>{const g=(i+.5)/n*Math.PI,far=.72+i*7%5*.11;return `<i style="--x:${(Math.cos(g)*far*100).toFixed(0)};--y:${(-Math.sin(g)*far*100).toFixed(0)};--r:${i*83%360-180}deg;--w:${i*37%90}ms"><svg viewBox="0 0 100 100" fill="currentColor">${BIT[look]}</svg></i>`})}</div>`;
const band=(a,land,slim,g='',burst=true)=>{const t=a&&!slim?String(a.a??''):'',n=a?.n;return `<div class="ans ${a&&(t||n||g)?'on':''} ${g?'tally':''} ${g&&!t&&!n?'alone':''} ${/<ul class="gots"/.test(g)?'named':''} ${land?'land':''} ${slim?'slim':''}" style="--g:${fit(`clamp(28px,min(${t.length>60?2.9:t.length>34?3.7:t.length>24?4.6:6.4}vw,${n?8.5:11}vh),110px)`)}">${a&&(t||n||g)?`${edge(look)}${land&&burst?fly(12):''}${t?`<b>${esc(t)}</b>`:''}${n?`<span>${esc(n)}</span>`:''}${g}`:''}</div>`};
const page=(top,h,o={})=>`<main id="play" class="${o.cls||''} ${h.includes('class="recap')?'dense':''} ${o.beat?'beat':''}" ${o.beat?`style="--beat:${o.beat}s"`:''}>${o.beat||/\bunfolds\b/.test(o.cls)?`<p class="drums" aria-hidden="true">${badge(look)}<b>${esc(o.drum||'The votes are in')}</b></p>`:''}${o.wipe||''}<div id="top"><span id="rn">${esc(top)}</span></div><div id="stage">${scene()}${h}</div></main>`;
const lines=l=>(Array.isArray(l)?l:[]).map(t=>String(t??'').trim()).filter(Boolean).slice(0,6);
const title=(top,h,a,o,l=[])=>page('',`<div class="title ${l.length?'ruled':''}"><div><p class="r">${esc(top)}</p><h2 class="${String(h).length>26?'long':''}">${esc(h)}</h2>${l.length?`<ul class="rules">${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div><div class="disc">${badge(look,'back')}${art(a)}</div></div>`,o);
const pic=(u,t)=>`<figure><img decoding="sync" src="${u}" alt="${esc(t)}"></figure>`;
const mine=(r,q)=>`<em class="mine" data-r="${esc(r)}" data-q="${+q}"></em>`;
const TICK='<svg class="tick" viewBox="0 0 100 100" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" d="m18 54 22 22 42-50"/></svg>';
// The choices, each with its letter. The right one is marked once the answer is given
const opts=(o,a,land)=>`<ul class="opts ${o.some(x=>x.length>22)?'wide':o.length%2===0&&o.every(x=>x.length<17&&x.split(' ').every(w=>w.length<11))?'short':''} ${a?'done':''}">${o.map((x,i)=>{const r=a&&flat(x)===flat(a.a);return `<li class="${a?r?'right':'wrong':''}"><b>${'ABCDEF'[i]}</b><span>${esc(x)}</span>${r?`${TICK}<em class="vh">, the answer</em>${land?fly(9):''}`:''}</li>`}).join('')}</ul>`;
const choice=x=>Array.isArray(x)&&x.length>1?x.slice(0,6).map(String):null;
const PLATE={
  cheese:`<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="122" cy="154" rx="112" ry="13" fill="#1c1420" opacity=".35"/><path d="M14 138h214l-14 16H28z" fill="#a8642c"/><path d="M14 138h214v5H14z" fill="#c98243"/><path d="M92 92 196 66q14 8 14 26v46H92z" fill="#f6b91c"/><path d="M92 92 196 66q14 8 14 26z" fill="#ffd968"/><path d="M92 92h118v7H92z" fill="#e09d0c"/><circle cx="118" cy="116" r="9" fill="#d18f08"/><circle cx="152" cy="126" r="7" fill="#d18f08"/><circle cx="178" cy="111" r="11" fill="#d18f08"/><circle cx="150" cy="84" r="4" fill="#e0a51c"/><path d="M30 22h46q5 46-23 50-28-4-23-50z" fill="#fff" opacity=".3"/><path d="M29.500 40h47q-2 29-23.500 32-21.500-3-23.500-32z" fill="#c4183c"/><path d="M50 71h6v55h-6z" fill="#fff" opacity=".6"/><ellipse cx="53" cy="131" rx="23" ry="6" fill="#fff" opacity=".6"/><path d="M36 28q-1 14 3 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>${[[213,124],[223,131],[203,131],[213,137],[228,120],[218,113]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.500" fill="#6d3a86"/><circle cx="${x-2}" cy="${y-3}" r="2" fill="#c49ad6"/>`).join('')}</svg>`,
  tea:'<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="86" cy="150" rx="78" ry="12" fill="#1c1420" opacity=".3"/><ellipse cx="86" cy="142" rx="76" ry="12" fill="#e8ecf4"/><ellipse cx="86" cy="139" rx="52" ry="7" fill="#c3cbdb"/><path d="M30 66h112q2 70-56 74-58-4-56-74z" fill="#fff"/><path d="M112 66h30q2 70-56 74 34-20 26-74z" fill="#d5dbe8"/><path d="M141 80q28-4 26 18-3 20-34 18" fill="none" stroke="#fff" stroke-width="10"/><ellipse cx="86" cy="66" rx="56" ry="9" fill="#d5dbe8"/><ellipse cx="86" cy="67" rx="49" ry="6.500" fill="#9a5a2b"/><path class="steam" d="M66 48q-10-14 2-24t0-20M98 48q-10-14 2-24t0-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><g transform="translate(196 116)"><circle r="33" fill="#c98243"/><circle r="33" fill="none" stroke="#a8642c" stroke-width="5" stroke-dasharray="6 7"/><g fill="#7a4519"><circle cx="-12" cy="-10" r="4.500"/><circle cx="10" cy="-14" r="4.500"/><circle cx="0" cy="4" r="4.500"/><circle cx="-14" cy="12" r="4.500"/><circle cx="14" cy="11" r="4.500"/></g></g></svg>',
  popcorn:'<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="120" cy="158" rx="70" ry="9" fill="#1c1420" opacity=".35"/><g fill="#fff3c9"><circle cx="74" cy="48" r="17"/><circle cx="98" cy="34" r="19"/><circle cx="126" cy="28" r="20"/><circle cx="152" cy="38" r="18"/><circle cx="168" cy="52" r="15"/><circle cx="112" cy="52" r="19"/><circle cx="140" cy="54" r="18"/></g><g fill="#f0c75a"><circle cx="82" cy="44" r="6"/><circle cx="104" cy="28" r="6"/><circle cx="131" cy="34" r="6"/><circle cx="156" cy="46" r="6"/><circle cx="118" cy="54" r="6"/></g><path d="M58 60h124l-16 98H74z" fill="#fff"/><path d="M58 60h25l7 98H74zM107 60h26l-3 98h-20zM157 60h25l-16 98h-16z" fill="#d3233a"/></svg>'
};
const SOUNDART='<svg class="eq" viewBox="0 0 120 70" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>`<rect x="${4+i*17}" y="6" width="10" height="58" rx="5" style="--i:${i}"/>`).join('')+'</svg>';
const spot=m=>`<div id="spot" class="${m.k}">${m.k==='sound'?SOUNDART:art(2)}</div>`;
const CROWN='<svg class="crown" viewBox="0 0 100 80" aria-hidden="true"><path fill="currentColor" d="M10 66 4 20l24 18L50 6l22 32 24-18-6 46z"/><path fill="currentColor" d="M10 70h80v8H10z"/></svg>';

// ---- Questions of the newer kinds. A kind draws its own part, and everything here says who does what
const attempt=(f,x='')=>{try{return f()??x}catch{return x}};
const kindAt=y=>{const k=y&&QZ.kindOf?QZ.kindOf({y}):null;return k?.id===y?k:null};
const many=(n,one,more)=>`${n} ${n===1?one:more}`;
// Everyone's answers on cards. v: the gallery, or its list of items. r: may have n, the votes of each, who, the team of each, and win, the places of the best
function cards(k,v,r,ctx,d){
  const l=(Array.isArray(v)?v:v?.items||v?.l||[]).slice(0,20);if(!l.length)return'';
  const said=x=>typeof x==='object'&&x?String(x.v??x.t??x.a??''):String(x??''),N=i=>{const n=r?.n?.[i]??r?.votes?.[i]??l[i]?.votes;return n===undefined||n===null||Number.isNaN(+n)?null:+n};
  const top=Math.max(0,...l.map((_,i)=>N(i)||0)),best=i=>r&&(Array.isArray(r.win)?r.win.includes(i):top>0&&N(i)===top);
  const all=l.map(x=>(typeof x==='object'&&x&&typeof x.h==='string'?x.h:'')||(k?.html&&k.seen?attempt(()=>k.seen(d,said(x),{...ctx,small:true})):'')||`<span>${esc(said(x))}</span>`),drawn=all.some(h=>/<(svg|img|canvas|figure)/.test(h));
  return `<ul class="cards ${drawn?'drawn':''} ${r?'told':''}" data-n="${l.length}">${all.map((h,i)=>{const n=r?N(i):null,w=r?r.who?.[i]??l[i]?.n:'';return `<li class="${best(i)?'best':''}" style="--i:${i}"><b class="no">${i+1}</b><div class="it">${h}</div>${w?`<em>${esc(w)}</em>`:''}${n===null?'':`<strong>${many(n,'vote','votes')}</strong>`}</li>`}).join('')}</ul>`;
}
// What the kind puts under the question. told: its picture shows the answer, so the words needn't
function insides(f,code){
  const k=kindAt(f.y);if(!k||k.buzz&&f.ctx&&f.buzz&&!f.ans)return{h:'',told:false};
  // A page with the controls says what to do beside them
  if(f.both&&!f.ans&&(f.phase||'ask')==='ask'&&QZ.guide&&['draw','line','show','bluff','likely','poll','rather','would'].includes(f.y))return{h:'',told:false};
  // f.ctx is what the page knows of its own team: whether its controls are on this screen, whether it is up, and the words it was sent
  const phase=f.phase||'ask',base={tv:document.body.classList.contains('tv'),small:innerWidth<=700,code,phase,open:+f.at||undefined,teams:f.teams||[],act:f.act,...(Array.isArray(f.back_)?{back:f.back_}:{}),buzzed:f.buzz?.who||'',typed:!!f.buzz?.typed,v:own(f.v)||Array.isArray(f.v)?f.v:undefined,seed:f.rid,...(own(f.ctx)?f.ctx:{}),...(f.both?{both:true}:{}),...(f.voting?{voting:true}:{})};const d=f.d??{},v=base.v,r=f.ans?f.r??{}:undefined;
  const draw=(r,x)=>attempt(()=>k.html?.(d,r,{...base,...x}));
  // What a team votes on is on its buttons, so the screen above them shows only what the buttons don't
  if(f.voting&&v&&!r){const less=draw(r,{v,small:true});if(!/<(svg|img|canvas)/.test(less))return{h:less,told:false}}
  if(v&&(phase!=='ask'||r)){const with_=draw(r,{v}),bare=draw(undefined,r?{v:undefined,phase:'ask'}:{v:undefined});return k.full||with_!==bare?{h:with_,told:!!r&&!!with_}:{h:cards(k,v,r,base,d)||with_,told:!!r}}
  const h=draw(r,{});return{h,told:!!r&&!!h&&(!!k.full||h!==draw(undefined,{}))};
}
const HAND='<svg class="hand" viewBox="0 0 100 100" aria-hidden="true"><path d="M8 80h84v12H8zM18 74a32 32 0 0 1 64 0z" fill="currentColor"/><path d="M44 30h12v14H44zM30 20h40v10H30z" fill="currentColor"/><path d="M12 34 4 26M88 34l8-8M50 12V2" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>';
// What somebody who buzzed first typed, when it was wrong or there was nothing
const NOPE=(x,bare)=>(bare?'':x.n+' ')+(x.pass?'didn’t know.':x.v?`said “${x.v}”. Not that.`:'ran out of time.');
// The strip where the answer goes also says who is to do something: who buzzed, whose turn it is, or that a stake is wanted
const VOTE={free:'Which is the best answer?',bluff:'Which one is true?',fib:'Which one is the fib?',sketch:''};
function calling(f,own){
  // A page with a buzzer or votes of its own says it there
  if(f.ans||f.voting||f.ctx&&f.buzz)return'';const b=f.buzz,a=f.act,say=(c,big,small,i='')=>`<div class="call ${c}" role="status">${i}<div><b>${esc(big)}</b>${small?`<span>${esc(small)}</span>`:''}</div></div>`;
  if(b?.who)return say('who',b.who,b.type?'is typing the answer':'buzzed first',HAND);
  if(f.stake)return say('stake','Choose your stake','Get it right and it’s worth 1, 2 or 3 times the points. Get it wrong at 2 or 3 and you lose some.');
  if(a?.n&&(f.y==='would'||a.s&&f.ctx))return'';if(a?.n&&!own)return say('act',`${a.n}, you’re up`,'The words are on your screens. Everyone else, guess.');
  if(b?.on&&(!own||b.out?.length))return say('ready','Buzz when you know',b.said?NOPE(b.said):b.out?.length?`${many(b.out.length,'team is','teams are')} out of this one`:'',HAND);
  // Nobody is left to buzz
  if(b?.said&&!b.on)return say('who',b.said.n,NOPE(b.said,true),HAND);
  // On a television the line at its foot says it, and what there is to choose from has the room
  return f.phase==='vote'&&!f.quiet&&VOTE[f.y]!==''&&!document.body.classList.contains('tv')?f.v?.two?say('vote','Give theirs a mark out of five',f.v.all?'You both score':'The higher mark wins'):say('vote',VOTE[f.y]||'Vote for your favourite',VOTE[f.y]?'':'Not your own'):'';
}
// How many had it right, and who was quickest. g.who: the names of all who had it right, the quickest first, which are only sent when few are playing
// topped: the kind's own part says who got it all. part: that part's markup. When everybody's name is in it already, they aren't named again
const names_=(part,l)=>{const t=part.replace(/<[^>]*>/g,'\n');return!!l.length&&l.every(n=>(` ${t} `).split(esc(n)).some((x,i,a)=>i&&!/[\p{L}\p{N}]$/u.test(a[i-1])&&!/^[\p{L}\p{N}]/u.test(x)))};
function tally(g,topped,part=''){
  if(!g||!(+g.of>0))return'';const n=Math.max(0,+g.n||0),of=+g.of,q=g.first||g.fast,s=+g.ms>0?` in ${(g.ms/1000).toFixed(g.ms<9950?1:0)} seconds`:'';
  if(topped)return q&&n?`<span class="got"><u>Quickest: ${esc(q)}${s}</u></span>`:'';
  const l=n&&Array.isArray(g.who)?g.who.map(x=>String(x??'').trim()).filter(Boolean).slice(0,6):[],w=names_(part,l)?[]:l,best=q?w.indexOf(String(q).trim()):-1;
  return `<span class="got"><u>${n>=of&&of>1?'Everyone got it':n?`${n} of ${of} got it`:'Nobody got it'}</u>${w.length&&(!q||best>=0)?`<ul class="gots">${w.map((x,i)=>`<li${i===best?' class="quick"':''}>${esc(x)}${i===best?`<small>quickest${s}</small>`:''}</li>`).join('')}</ul>`:q&&n?`<u>Quickest: ${esc(q)}${s}</u>`:''}</span>`;
}
// A title, message, picture or clip from the running order
function remark(f,U,o){
  const m=f.m&&U(f.m)?f.m:null,box=m?.k==='pic',clip=m&&!box,w=String(f.words||''),h=String(f.h||''),big=h||(!m?w:''),rest=h?w:m?w:'',n=big.length;
  return page('',`<div class="q note ${m?'pic':''} ${clip?'bonus':''} ${big||rest||f.p?'':'bare'}" style="--f:${size(Math.max(8,n*(rest?1.5:1)),!!m)};--fp:${n<30?40:n<90?32:25}px">${box?pic(U(m),h||'Picture').replace('<figure>',`<figure class="${o.cls?'opens':''}">`):clip?spot(m):''}<div class="qt"><div class="tx">${f.p?`<p class="r">${esc(f.p)}</p>`:''}${big?`<h2>${esc(big)}</h2>`:''}${rest?`<p class="w">${esc(rest)}</p>`:''}</div></div></div>`,o);
}

// The holding page: the start time, a joke, and the code to scan
let caught=0;
const clock=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(':','.').replace(/\s/,'');
const dayOf=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate())},days=t=>Math.round((dayOf(t)-dayOf(Date.now()))/864e5);
const starts=t=>`Starts ${days(t)===0?'':days(t)===1?'tomorrow ':`on ${new Date(t).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})} `}at ${clock(t)}`;
function left(t){
  const s=Math.ceil((t-Date.now())/1000),h=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');
  return s<=0?'':days(t)>1?`${days(t)} days to go`:h?`${h}:${p(Math.floor(s/60)%60)}:${p(s%60)}`:`${Math.floor(s/60)}:${p(s%60)}`;
}
// Everyone sees the same joke at the same time
let jokes=null;
const pairs=l=>(Array.isArray(l)?l:[]).map(j=>Array.isArray(j)?j:[j?.q,j?.a]).filter(([q,a])=>q&&a).map(j=>j.map(String));
function joke(){const all=jokes||JOKES.flatMap((j,i)=>OWNJOKES[look]?.[i]?[OWNJOKES[look][i],j]:[j]),n=Math.floor(Date.now()/18000),[q,a]=all[n%all.length];return{q,a:Date.now()%18000>7000?a:'',n}}
function hold(f,code,o){
  if(f.join==='big'&&QZ.join&&innerWidth>700&&/^[A-Z]{5}$/.test(code||''))return`<main id="hold" class="joining ${o.cls||''}">${o.wipe||''}${scene()}${f.tv?QZ.join.tv(code,{title:f.title,note:f.tv}):QZ.join.screen(code,{title:f.title,when:f.when,sides:f.sides})}</main>`;
  // A quiz with jokes of its own tells those
  {const l=pairs(f.jokes);jokes=l.length?l:null}
  const t=theme(f.theme),back=f.back,when=!back&&+f.when>0?+f.when:0,j=joke(),link=f.join&&/^[A-Z]{5}$/.test(code||''),c3=mix(t.sky[2],t.sky[0],.62);
  const bits=t.bits==='none'?0:t.bits==='stars'?30:t.bits==='bats'?0:14,toys=TOYS[look];
  return `<main id="hold" class="${t.bits} ${link?'scan':''} ${when?'timed':''} ${o.cls||''}" style="--c2:${t.hill?.[0]||mix(t.sky[2],t.sky[1],.45)};--c3:${t.hill?.[1]||c3}">${o.wipe||''}
<div class="snow" aria-hidden="true">${rep(bits,i=>`<i style="--x:${i*37%106-6}%;--y:${i*53%70}%;--s:${fit(`${.6+i*7%10/8}vmin`)};--d:${8+i*5%9}s;--w:-${i*11%17}s;--c:${t.pal[i%10][0]}"></i>`)}</div>
${t.lights.length?`<div class="lights" aria-hidden="true">${[0,1].map(k=>`<div>${rep(9,i=>`<i style="--c:${t.lights[(i*2+k)%t.lights.length]}"></i>`)}</div>`).join('')}</div>`:''}
${scene()}<div class="hill"></div>
<div class="toys" aria-hidden="true">${rep(6,i=>`<i style="--x:${[2,87,9,72,94,64][i]}%;--y:${[2,70,75,7,72,1][i]}%;--d:${17+i*5%11}s;--w:-${i*4+2}s"><svg viewBox="0 0 100 100">${toys[i%3]}</svg></i>`)}</div>
<div class="hello"><div class="say"><h1>${back?'Back soon':'You’re in!'}</h1><p class="sub">${back?'We’re having a short break.':when?esc(starts(when)):'We’ll start when everyone’s here.'}</p>${when?`<div class="until ${/^[\d:]+$/.test(left(when))?'':'wordy'}" role="timer" data-when="${when}">${left(when)||'Any moment now'}</div>`:''}<div class="joke"><p class="jq">${esc(j.q)}</p><p class="ja">${esc(j.a)}</p></div></div>
${link?`<aside class="scanme">${qr((window.QUIZ_HOME||HOME)+'#'+code)}<p>Scan to join on a phone</p><b>${esc(code)}</b></aside>`:''}</div><p class="caught" aria-hidden="true">${caught?`${caught} popped`:''}</p></main>`;
}
// The leaderboard. Rows carry where they were, so they can move from there
// A team's own colour, the one of the circle with its initial, bright enough for the dark ground of the scores
const dotted=(n,k)=>{const [c,i]=QZ.tint?.(n)||theme(k).pal[(String(n).length*7+(String(n).charCodeAt(0)||0))%10],d=lum(c)<.13;return`--p:${d?mix(c,'#ffffff',.38):c};--i:${d?'#1c1420':i}`};
function board(f,o){
  const l=(f.rows||[]).slice(0,60),m=Math.max(0,...l.map(x=>+x.s||0)),n=l.length;
  return `<main id="scores" class="${f.last?'last':''} ${o.cls||''}">${o.wipe||''}${scene()}<header><h1>${esc(f.h)}</h1></header><div id="lead" style="--rows:${Math.max(4,n)}">${m?l.map((x,i)=>{const top=parseInt(x.p)===1||x.p===undefined&&+x.s===m,up=o.moves?(parseInt(x.wp)||0)-(parseInt(x.p)||0):0;return `<div class="${top?'top':''}" data-s="${+x.s}" ${x.was!==undefined&&x.was!==null?`data-was="${+x.was}" data-wp="${parseInt(x.wp)||0}"`:''}><span class="pl">${top?CROWN:''}<u>${esc(x.p)}</u></span><span>${esc(x.n)}${x.x?`<small class="why">${esc(x.x)}</small>`:''}</span><i style="width:${Math.max(0,Math.min(100,x.s/m*100))}%;--w:${Math.max(0,Math.min(1,x.s/m)).toFixed(3)};${dotted(x.n,f.theme)}">${up>0&&x.s/m>.4?`<small class="up">Up ${up} ${up===1?'place':'places'}</small>`:''}</i><b>${+x.s}</b></div>`}).join(''):'<p>No points yet</p>'}</div>${f.all&&+f.all.of||+f.guess>0?`<div class="between">${f.all&&+f.all.of?`<p><b>Between you: ${+f.all.n} of ${+f.all.of} right</b></p>`:''}${(Array.isArray(f.all?.only)?f.all.only:[]).slice(0,1).map(x=>`<p>Only ${esc(x.n)} knew: ${esc(x.q)}</p>`).join('')}${+f.guess>0?`<p>${+f.guess===1?'One answer has':`${+f.guess} answers have`} the fairest guess for a mark, until ${f.judge?`you mark ${+f.guess===1?'it':'them'}`:'the quizmaster looks'}</p>`:''}</div>`:''}</main>`;
}

// ---- An answer that comes up a piece at a time. Its kind lists the pieces (unfold), and here each has its moment. un: the one on this screen, its pieces, and when it began.
// Someone who opens the page in the middle of it joins in where the others are. Every piece says so with 'quiz-unfold', for the page around the screen
let un=null,unT=[];
function unfolds(f,seen){
  const k=f.k==='q'&&f.y&&f.ans&&f.r?kindAt(f.y):null;if(!k?.unfold){un=null;return false}const id=[f.rid,f.i,f.rev||0].join('/');
  if(un?.id!==id){const past=seen?0:f.rev?Math.max(0,Date.now()+(QZ.skew||0)-f.rev):Infinity,l=attempt(()=>k.unfold(f.r),[]);un={id,l,at:Date.now()-past,end:l.length?l[l.length-1][0]:0}}
  return Date.now()-un.at<un.end;
}
function piece(main,[,what,i],live){
  const li=i===undefined?null:$1(`[data-u="${i}"]`,main);main.dataset.step=what;if(what==='lie'){for(const e of main.querySelectorAll('.now'))e.classList.remove('now');li?.classList.add('now')}else if(li)li.classList.add(what);
  if(what==='end'){main.classList.remove('unfolds');document.body.classList.remove('unfolding')}
  if(live)QZ.fx?.({votes:'drum',lie:'pop',fell:'swap',wait:'drum',end:'tada'}[what]||'');
  document.dispatchEvent(new CustomEvent('quiz-unfold',{detail:{what,live,t:what==='lie'?$1('b',li)?.textContent:what==='fell'?$1('em',li)?.textContent:what==='by'?$1('span',li)?.textContent:''}}));
  if(what==='end'||what==='lie')fitting();
}
function unfold(main){
  unT.forEach(clearTimeout);unT=[];const on=main.classList.contains('unfolds');document.body.classList.toggle('unfolding',on);if(!on||!un)return;const id=un.id,past=Date.now()-un.at;
  for(const s of un.l){if(s[0]<=past)piece(main,s,past-s[0]<250);else unT.push(setTimeout(()=>{if(un?.id===id&&main.isConnected)piece(main,s,true)},s[0]-past))}
}
// What was drawn last, so that drawing the same screen again moves nothing
const BEAT=1300;let was={key:'',ans:'',items:0,css:'',look:''},after=null,effect=null,noise='';
const wipe=c=>`<div class="wipe" style="--o:${c}" aria-hidden="true"><i></i><i></i><i></i>${edge(look)}</div>`;
// Turns one message from the quizmaster into a page: its HTML and its two colours
function render(f,code,by){
  beside=!!by;if(own(f.look)){f={...f,theme:f.look};wear(f.look)}look=sceneOf(f.theme);
  const t=theme(f.theme),c=Array.isArray(f.c)?f.c.map(hue):Number.isInteger(f.c)?t.pal[f.c%10]:[t.base,'#ffffff'],css=tones(c[0],c[1]||'#ffffff'),dark=tones(t.base,'#ffffff');
  const U=m=>m?src(code,m):'',items=Array.isArray(f.items)?f.items:[];
  const key=JSON.stringify([f.k,f.join==='big',f.theme,f.title,f.rid,f.top,f.p,f.h,f.k==='q'?[f.i,f.t,f.eg,f.m?.id]:0,f.k==='board'?f.rows:0,f.how?1:0,f.back,f.end,...(f.k==='note'?[f.words,f.m?.id]:[])]);
  const fresh=key!==was.key,old=was,ans=f.k==='q'&&f.ans?'y':'',land=!!ans&&(fresh||!old.ans),shown=f.k==='list'?items.filter(x=>x.a!==undefined).length:0;
  const o={cls:fresh?'in':''},ground=f.k==='interval'?t.cur[0]:['q','title','list','all'].includes(f.k)?c[0]:f.k==='hold'?t.sky[1]:f.k==='note'?(Array.isArray(f.c)?c[0]:t.join[0]):t.base;
  if(fresh&&!calm.matches&&old.css&&old.css!==ground&&old.look===look)o.wipe=wipe(old.css);
  was={key,ans,items:shown,css:ground,look};after=effect=null;
  // A new screen is a breath of air, an answer two bells, and one in a list a pop. The fanfare is kept for votes and winners
  noise=land?'open':shown>old.items&&!fresh?'pop':!fresh||f.k==='hold'?'':f.k==='board'?'drum':old.key?'swap':'';
  requestAnimationFrame(settle);
  switch(f.k){
    case'hold':return{h:hold(f,code,o),css:''};
    case'interval':return{h:`<main id="interval" class="${o.cls}">${o.wipe||''}${scene()}<div><h1>${esc(f.title)}</h1><p class="count" data-end="${+f.end}"></p><p class="over">Back when the clock runs out</p></div><p class="nag"></p>${PLATE[f.pic]||PLATE.tea}</main>`,css:tones(t.cur[0],'#ffffff')};
    case'board':{
      o.moves=(f.rows||[]).some(x=>x.was!==undefined&&x.was!==null&&+x.was>0);
      if(fresh&&!calm.matches)after=()=>race(o.moves);
      return{h:board(f,o),css:dark};
    }
    case'card':return{h:title(f.p,f.h,+f.art,o),css:dark};
    case'title':if(f.how&&QZ.how?.screen)return{h:QZ.how.screen(f,page,o),css};return{h:title(f.p,f.h,+f.art,o,lines(f.rules)),css};
    case'note':return{h:remark(f,U,o),css:Array.isArray(f.c)?css:tones(t.join[0],t.join[1])};
    case'list':return{h:page(f.top,`<div class="recap qa ${items.length<5?'few':items.length<8?'mid':''}"><ol style="--n:${Math.ceil(items.length/2)}">${items.map((x,i)=>`<li class="${x.a!==undefined&&(fresh?0:old.items)<=i?'new':''}"><b>${i+1}</b><span>${esc(x.t)}${x.a!==undefined?`<br><strong>${esc(x.a)}</strong>${mine(f.rid,i)}`:'<br class="hush"><u class="hush">–</u>'}</span></li>`).join('')}</ol></div>`,o),css};
    case'all':{const p=items.every(x=>x.m&&!x.y&&!choice(x.o));return{h:page(f.top,`<div class="recap ${p?'pics':items.length<5?'few':items.length<8?'mid':''}"><h2>All ${items.length===10?'ten ':''}questions</h2><ol style="--n:${Math.ceil(items.length/2)}">${items.map((x,i)=>{const c=choice(x.o);return `<li ${x.m&&!p?'class="wp"':''}><b>${i+1}</b>${x.t||c||!x.m?`<span>${esc(x.t)}${c?`<small class="ch">${c.map((y,k)=>`<span><b>${'ABCDEF'[k]}</b> ${esc(y)}</span>`).join(' ')}</small>`:''}</span>`:''}${x.m?pic(U(x.m),x.m.alt||'Picture '+(i+1)):''}</li>`}).join('')}</ol></div>`,o),css}}
    case'q':{
      const m=f.m,on=f.ans,show=on&&f.am?f.am:m,box=show&&show.k==='pic',clip=show&&!box,text=String(f.t||''),ch=choice(f.o),hit=!!ch&&!!on&&ch.some(x=>flat(x)===flat(on.a));
      const n=+f.i+1,head=f.eg?`<p class="n eg">${esc(f.eg)}</p>`:`<p class="n ${n>9?'two':''}">${badge(look)}<b>${n}</b></p>`;
      const opened=box&&(fresh||(land&&f.am)),kind=f.y?insides(f,code):null,kh=kind?.h||'',call=calling(f,!!kh),g=!on?'':f.buzz?.who?`<span class="got"><u>${esc(f.buzz.who)} got it</u></span>`:tally(f.got,/y-topped/.test(kh),kh);
      // A picture that comes clear is painted by effects.js until the answer
      const slow=box&&!on&&show===m&&m.fx?.k&&QZ.effects?.picture,shot=slow?`<figure class="slow" role="img" aria-label="Picture ${n}, coming clear"></figure>`:box?pic(U(show),show.alt||'Picture '+n).replace('<figure>',`<figure class="${opened||(land&&m?.fx?.k)?'opens':''}">`):'';
      if(slow)effect={u:U(show),fx:m.fx,at:+f.at||0,id:`${f.rid}/${f.i}/${m.id}`,hold:!!f.buzz?.who};
      const words=!!on&&(!ch||!hit)&&!kind?.told,stage=+f.stage||1,more=kh&&!fresh&&!land&&stage>(old.stage||1),turned=!fresh&&(f.phase||'')!==(old.phase||'');
      // Between the last vote and the answer there is a moment's drum roll
      const slow_=unfolds(f,land&&!fresh&&old.phase==='vote');if(slow_){o.cls+=' unfolds';noise=''}const until=slow_||!document.body.classList.contains('tv')&&!QZ.pieces?.plain()?0:land&&!fresh&&(old.phase==='vote'||f.beat)&&!un&&!calm.matches?Date.now()+BEAT:on&&!fresh?old.until||0:0,rest=until-Date.now();if(rest>60){o.beat=(rest/1000).toFixed(2);if(f.r?.two)o.drum='The marks are in';else if(f.y==='would'&&f.r?.n)o.drum=f.r.none?`Over to ${f.r.n}`:`${f.r.n} has chosen`;else if(f.beat&&old.phase!=='vote')o.drum=['likely','poll','rather'].includes(f.y)?'Most of you said…':'The\u00a0answer is…';if(land){noise='drum';setTimeout(()=>{if(was.until===until)QZ.fx?.('tada')},BEAT)}}
      Object.assign(was,{until,stage,phase:f.phase,who:f.buzz?.who,call});if(more)noise='pop';else if(turned)noise='swap';if(f.buzz?.who&&f.buzz.who!==old.who)noise='buzz';
      return{h:page(f.top,`<div class="q ${show?'pic':''} ${clip?'bonus':''} ${ch?'pick':''} ${land?'told':''} ${on?'given':''} ${kh?'kind':''} ${f.y==='sketch'&&f.act?.s===2&&!land?'live':''}" style="--f:${size(text.length+(ch?12:0),!!show||!!kh)};--fl:${size(text.length*1.15,false)};--fp:${kh?24:show?26:ch?(text.length<60?32:26):text.length<30?46:text.length<90?36:text.length<150?30:25}px">${box?shot:clip?spot(show):''}<div class="qt">${head}<div class="tx"><h2>${esc(text)}</h2>${ch?opts(ch,on,land):''}</div></div>${kh?`<div class="kpart"><div data-y="${esc(f.y)}" class="kf ${land?'land':fresh||turned?'come':more?'more':''}" data-stage="${stage}">${kh}</div>${land&&kind.told?fly(12):''}</div>`:''}</div>${call&&call===old.call&&!fresh?call.replace('class="call','class="call still'):call||band(on,land,on?!words:!!ch||!!kh,g,!kind?.told)}${on&&f.rid?mine(f.rid,f.i):''}`,o),css};
    }
  }
  return{h:'',css:''};
}

// ---- QR codes: bytes, error level M, versions 1 to 9
const QRV=[[26,10,1],[44,16,1],[70,26,1],[100,18,2],[134,24,2],[172,16,4],[196,18,4],[242,22,4],[292,22,5]];
function qr(text){
  const bytes=[...new TextEncoder().encode(String(text))],v=QRV.findIndex(([all,ec,n])=>all-ec*n-2>=bytes.length);if(v<0)return'';
  const [all,ec,blocks]=QRV[v],room=all-ec*blocks,N=21+v*4,bits=[],put=(x,n)=>{while(n--)bits.push(x>>n&1)};
  put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));put(0,Math.min(4,room*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;data.length<room;i++)data.push(i%2?17:236);
  // The checking bytes, worked out in the field of 256
  const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x>255)x^=285}
  const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;
  let gen=[1];for(let i=0;i<ec;i++){const g=[...gen,0];gen.forEach((c,j)=>{g[j+1]^=mul(c,E[i])});gen=g}
  const check=d=>{const r=[...d,...Array(ec).fill(0)];for(let i=0;i<d.length;i++){const f=r[i];if(f)gen.forEach((c,j)=>{r[i+j]^=mul(c,f)})}return r.slice(d.length)};
  const each=Math.floor(room/blocks),less=blocks-room%blocks;let from=0;const D=Array.from({length:blocks},(_,i)=>data.slice(from,from+=each+(i>=less?1:0))),C=D.map(check),out=[];
  for(let i=0;i<=each;i++)D.forEach(d=>{if(i<d.length)out.push(d[i])});for(let i=0;i<ec;i++)C.forEach(d=>out.push(d[i]));
  // The fixed marks: corners, the small square, the dotted lines and the places for the format
  const m=Array.from({length:N},()=>Array(N).fill(0)),fixed=Array.from({length:N},()=>Array(N).fill(false)),set=(r,c,x)=>{if(r>=0&&c>=0&&r<N&&c<N){m[r][c]=x?1:0;fixed[r][c]=true}};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  for(const [r,c] of [[0,0],[0,N-7],[N-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const d=Math.max(Math.abs(y-3),Math.abs(x-3));set(r+y,c+x,d<2||d===3)}
  const mids=v<1?[]:v<6?[N-7]:[6,(N-1)/2,N-7],square=(r,c)=>{for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(r+y,c+x,Math.max(Math.abs(y),Math.abs(x))!==1)};for(const r of mids)for(const c of mids)if(!(r===6&&c!==mids[1]||c===6&&r!==mids[1]))square(r,c);
  // The larger ones say which version they are
  if(v>5){let f=(v+1)<<12;for(let i=17;i>11;i--)if(f>>i&1)f^=7973<<(i-12);f|=(v+1)<<12;for(let i=0;i<18;i++){const b=f>>i&1;set(Math.floor(i/3),N-11+i%3,b);set(N-11+i%3,Math.floor(i/3),b)}}
  const format=k=>{
    let f=k,r=f<<10;for(let i=14;i>9;i--)if(r>>i&1)r^=1335<<(i-10);f=(f<<10|r)^21522;
    for(let i=0;i<15;i++){const b=f>>i&1;
      if(i<6)set(i,8,b);else if(i<8)set(i+1,8,b);else if(i===8)set(8,7,b);else set(8,14-i,b);
      if(i<8)set(8,N-1-i,b);else set(N-15+i,8,b)}
    set(N-8,8,1);
  };
  format(0);
  let n=0;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<N;i++){const r=(Math.floor((N-1-c)/2)%2?i:N-1-i);for(const x of [c,c-1])if(!fixed[r][x]){m[r][x]=out[n>>3]>>(7-n%8)&1;n++;if(n>=out.length*8){n=out.length*8;out.push(0)}}}}
  const MASKS=[(r,c)=>(r+c)%2,r=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>((r>>1)+Math.floor(c/3))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
  const base=m.map(r=>[...r]);
  const score=()=>{
    let s=0,dark=0;const lines=[...m,...m.map((_,i)=>m.map(r=>r[i]))];
    for(const l of lines){let run=1;for(let i=1;i<=N;i++){if(l[i]===l[i-1])run++;else{if(run>4)s+=run-2;run=1}}const t=l.join('');for(const p of ['10111010000','00001011101'])for(let i=t.indexOf(p);i>=0;i=t.indexOf(p,i+1))s+=40}
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){dark+=m[r][c];if(r&&c&&m[r][c]===m[r-1][c]&&m[r][c]===m[r][c-1]&&m[r][c]===m[r-1][c-1])s+=3}
    return s+Math.floor(Math.abs(dark*20/(N*N)-10))*10;
  };
  let best=null;
  MASKS.forEach((f,k)=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)m[r][c]=fixed[r][c]?base[r][c]:base[r][c]^(f(r,c)?0:1);format(k);const s=score();if(!best||s<best.s)best={s,m:m.map(r=>[...r])}});
  let d='';best.m.forEach((r,y)=>{for(let x=0;x<N;x++)if(r[x]){let w=1;while(r[x+w])w++;d+=`M${x+4} ${y+4}h${w}v1h-${w}z`;x+=w}});
  return`<svg viewBox="0 0 ${N+8} ${N+8}" shape-rendering="crispEdges" role="img" aria-label="Code to scan"><path fill="#fff" d="M0 0h${N+8}v${N+8}H0z"/><path fill="#000" d="${d}"/></svg>`;
}

// ---- After a screen is drawn: words are made to fit, pictures get their shape, and scores move
const calm=matchMedia('(prefers-reduced-motion:reduce)'),$1=(s,e=document)=>e.querySelector(s);
// Whether some words are wider than their box, by however little: a browser cuts a word that is a 64th of a pixel too long for its line. The browser's own figures are whole numbers
const wider=(words,box)=>{const r=document.createRange();r.selectNodeContents(words);return r.getBoundingClientRect().width>box.getBoundingClientRect().width+.01};
// Makes lettering smaller until over() is false
function shrink(e,over,min){
  e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);
  for(let k=0;k<14&&s>min&&over();k++){s=Math.max(min,s*.92);e.style.fontSize=s+'px'}
}
// A kind's own part of the screen. It is given the space there really is as --room, its height, and sizes for its lettering,
// which come down together until everything is in. What still doesn't fit is drawn smaller, or scrolls on a phone
// Where an answer doesn't fit on a phone, upright or on its side, the rows above it, the line about who got it and the note give it their room first (crowd)
// On a television the line that says who is up stands beside the question where there is no room under it (beside): without it nobody knows whom the question is about
function roomy(q,tv,crowd,beside){
  const h=$1('h2',q),qt=$1('.qt',q),kb=$1('.kpart',q),kf=$1('.kf',q),phone=!tv&&innerWidth<=700,set=(e,n,v)=>e.style.setProperty(n,v),wide=()=>h.scrollWidth>h.clientWidth+1;
  q.classList.remove('spill','rolls','light','near','aside');kf.classList.remove('scaled');kf.style.transform=kf.style.width=h.style.width='';set(q,'--k',1);
  const H=q.clientHeight,fig=$1('figure,#spot',q),aside=beside||!phone&&!fig&&H<340&&q.clientWidth>H*2.2&&!!$1('li,img,svg,.y-pass,.y-letters,.y-bones',kf)&&!$1('.y-wall.y-pics',kf);q.classList.toggle('aside',aside);const stacked=fig&&qt.offsetTop>fig.offsetTop+20,part=H*(stacked?.3:aside?1:$1('.y-lies',kf)&&!q.closest('.unfolds')?phone?.2:.27:.42),px=parseFloat(getComputedStyle(h).fontSize)||30,least=Math.min(1,(tv?24:18)/px);
  for(let k=1;k>least&&(qt.offsetHeight>part||wide());){k=Math.max(least,k*.93);set(q,'--k',k.toFixed(3))}
  const W=kb.clientWidth,R=kb.clientHeight;const moved=()=>tv&&!fig&&!aside&&!!$1('.y-up',kf);if(!W||R<20){if(W&&moved())return roomy(q,tv,crowd,true);q.classList.add('spill');return}
  const u=Math.min(W*(fig&&!stacked?.16:.1),R*.3,150),low=tv?22:16,over=()=>kf.scrollHeight>R+1||kf.scrollWidth>W+1;
  // Words that would have to be broken, or letters of one word on two lines
  const tight=()=>[...kf.querySelectorAll('li,li>span,p,b')].some(e=>e.clientWidth>9&&e.scrollWidth>e.clientWidth+1)||[...kf.querySelectorAll('li>span')].some(e=>e.firstChild?.nodeType===3&&e.clientWidth>9&&wider(e.firstChild,e))||[...kf.querySelectorAll('.y-word')].some(e=>e.firstElementChild&&e.offsetHeight>e.firstElementChild.offsetHeight*1.5);
  const sizes=k=>{set(kb,'--big',Math.max(low+4,u*k).toFixed(1)+'px');set(kb,'--mid',Math.max(low+2,u*.52*k).toFixed(1)+'px');set(kb,'--little',Math.max(low,u*.32*k).toFixed(1)+'px');set(kb,'--room',Math.floor(R*Math.min(1,.3+.7*k)*(k<1?1:.98))+'px')};
  const grid=$1('.cards',kf);let k=1;sizes(k);if(grid)dealt(grid,W,R,tv,phone);
  const fits=()=>!over()&&(!!grid||k<=.4||!tight());
  if(!fits()){let lo=.12,hi=1;for(let i=0;i<6;i++){k=(lo+hi)/2;sizes(k);fits()?lo=k:hi=k}k=lo;sizes(k)}
  // The question's box is as wide as its longest line, so that it stands in the middle
  const snug=()=>{if(fig||aside)return;const r=document.createRange();r.selectNodeContents(h);const w=r.getBoundingClientRect().width;if(w)h.style.width=Math.ceil(w+2)+'px'};
  // A narrow list grows into the height there is
  const list=!fig&&!aside&&$1('.y-ord,.y-pairs',kf);if(list&&k===1&&!over()&&!phone){let z=1;while(z<1.7){sizes(z+.1);if(over()||tight()||kf.scrollHeight>R*.96||list.offsetWidth>W*.9)break;z+=.1}sizes(z)}
  // In a game with friends friends-play.js finds the size of what people wrote
  if(document.body.matches('.friends:not(.unfolding)')&&$1('.y-lies',kf))return snug();
  if(!over()){
    // A line or two belongs with the question, and the two sit in the middle together
    if(!fig&&!grid&&!aside&&kf.offsetHeight<R*.86)q.classList.add('near');
    if(!fig&&!grid&&!aside&&kf.offsetHeight<R*.4){
      q.classList.add('light');set(q,'--k',1);const px=parseFloat(getComputedStyle(h).fontSize)||30,least=Math.min(1,(tv?24:18)/px);
      for(let k=1;k>least&&(qt.offsetHeight+kb.offsetHeight>H*.86||wide());){k=Math.max(least,k*.93);set(q,'--k',k.toFixed(3))}
    }
    return snug();
  }
  if((phone||!tv&&innerHeight<=480)&&!crowd&&q.classList.contains('given')){document.body.classList.add('crowd');return roomy(q,tv,true)}
  if(moved())return roomy(q,tv,crowd,true);
  snug();if(phone){q.classList.add('rolls');return}
  let z=1;kf.classList.add('scaled');do{z*=.95;kf.style.width=W/z+'px'}while(z>.4&&kf.scrollHeight*z>R);
  if(!tv&&z<.8){kf.classList.remove('scaled');kf.style.width='';q.classList.add('rolls');return}
  z=Math.min(z,R/kf.scrollHeight,W/Math.max(kf.scrollWidth,1));kf.style.transform=`translate(${Math.max(0,(W-kf.offsetWidth*z)/2).toFixed(1)}px,${Math.max(0,(R-kf.scrollHeight*z)/2).toFixed(1)}px) scale(${z.toFixed(3)})`;
}
// The number of columns that makes the cards largest, and one size of lettering for all of them
function dealt(g,W,R,tv,phone){
  const n=g.children.length,l=[...g.children].map(e=>$1('.it',e)),drawn=g.classList.contains('drawn'),gap=Math.min(16,R*.03),set=(k,v)=>g.style.setProperty(k,v);
  if(phone&&!drawn){g.style.cssText='';g.classList.add('list');return}
  const lay=(c,tall)=>{g.style.cssText=`--cols:${c*2};gap:${gap}px;height:${tall}px`;const rows=Math.ceil(n/c);l.forEach((e,i)=>{e.parentNode.style.gridColumn=i===c*(rows-1)&&c*rows>n?`${1+c*rows-n}/span 2`:'span 2'});const row=(tall-gap*(rows-1))/rows;set('--no',Math.max(16,Math.min(30,row*.2)).toFixed(0)+'px');return row};
  const sized=(shape,c)=>{const rows=Math.ceil(n/c),w=(W-gap*(c-1))/c,h=(R-gap*(rows-1))/rows;return Math.min(w,h*shape)-(c*rows-n)*w*.02},order=Array.from({length:Math.min(n,phone?2:7)},(_,i)=>i+1).sort((a,b)=>sized(drawn?1.3:2.6,b)-sized(drawn?1.3:2.6,a));
  if(drawn){const rows=Math.ceil(n/order[0]);return void lay(order[0],Math.max(R,rows*((phone?130:0)+gap)-gap))}
  const over=()=>l.some(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1),big=c=>{const row=lay(c,R);let f=Math.min(64,row*.42,W/c*.13);const at=n=>{f=n;set('--f',n+'px')};at(f);if(over()){let lo=13,hi=f;for(let i=0;i<5;i++){at((lo+hi)/2);over()?hi=f:lo=f}at(lo);if(lo===13&&over())return 4}return f};
  const tries=order.slice(0,2).map(c=>[big(c),c]).sort((a,b)=>b[0]-a[0]);if(big(tries[0][1])<13&&!tv){g.style.cssText='';g.classList.add('list')}
}
// How many got it, and who, gives way to the question, its answer and its picture: where they don't all fit, first every name but the quickest goes, then that one, and last the number as well. A game with friends has an order of its own, whole() in friends-play.js
const LESS=['only-best','only-count','no-tally'];
function fitting(){
  const a=$1('#root>main .ans.on.tally'),q=$1('#root>main .q');a?.classList.remove(...LESS);fitted();if(!a||!q||document.body.classList.contains('friends'))return;
  const seen=()=>{
    if(q.classList.contains('spill')||q.classList.contains('kind')&&(q.classList.contains('rolls')||$1('.kf.scaled',q)||document.body.classList.contains('crowd')))return false;
    const Q=q.getBoundingClientRect(),top=a.getBoundingClientRect().top,fig=$1('figure',q);if(fig&&$1('img',fig)&&fig.offsetHeight<(innerWidth<=700?130:Math.min(150,innerHeight*.28)))return false;
    return[$1('h2',q),$1('.opts',q)].every(e=>{const r=e?.getBoundingClientRect();return!r||!r.height||r.top>=Q.top-1&&r.bottom<=Math.min(Q.bottom,top)+1});
  };
  for(const k of LESS){if(seen())return;if(k==='only-best'&&!$1('.gots .quick',a)||k==='only-count'&&!$1('.gots,.got u+u',a))continue;a.classList.remove(...LESS);a.classList.add(k);fitted()}
}
function fitted(){
  const main=$1('#root>main');if(!main||!main.clientWidth)return;
  const tv=document.body.classList.contains('tv'),low=tv?22:17,narrow=innerWidth<=700,H=document.body.classList.contains('gal')?main.clientHeight:0;
  main.querySelectorAll('figure img').forEach(shape);main.classList.add('fitting');QZ.how?.fit?.(main);
  const q=$1('.q',main);document.body.classList.remove('crowd','tidy_');
  if(q?.classList.contains('kind'))roomy(q,tv);
  else if(q){
    const h=$1('h2',q),tx=$1('.qt',q),o=$1('.opts',q),fig=$1('figure,#spot',q),stacked=fig&&getComputedStyle(q).gridTemplateColumns.trim().split(' ').length<2;
    const room=()=>q.clientHeight*(stacked&&!q.classList.contains('bonus')?.62:1),long=()=>!!o&&[...o.querySelectorAll('span')].some(s=>wider(s,s)),wide=()=>!!h&&h.scrollWidth>h.clientWidth+1||long();
    q.style.removeProperty('--k');const px=e=>e?parseFloat(getComputedStyle(e).fontSize):99,base=Math.min(px(h),px(o)),least=n=>Math.min(1,n/base);
    // The badge with the number is never taller than there is room for
    const no_=$1('.n:not(.eg)',q);if(no_){no_.style.fontSize='';const r=room()*.86;if(no_.offsetHeight>r&&r>30)no_.style.fontSize=(parseFloat(getComputedStyle(no_).fontSize)*r/no_.offsetHeight).toFixed(1)+'px'}
    const run=(over,min)=>{q.style.removeProperty('--k');for(let k=1;k>min&&over();){k*=.93;q.style.setProperty('--k',k.toFixed(3))}};
    const size=()=>+q.style.getPropertyValue('--k')||1;q.classList.remove('byside');
    run(()=>tx.offsetHeight>room()||wide(),least(tv?18:17));
    // On a phone the line above and the number of the question give their room to a long question before any of it is out of sight
    if(narrow&&!tv&&tx.offsetHeight>room()+2){document.body.classList.add('tidy_');run(()=>tx.offsetHeight>room()||wide(),least(17))}
    // On an upright phone the number goes beside the words where they come out small under it, if they are larger so
    if(narrow&&size()<.8&&no_&&!document.body.matches('.cams,.friends')&&!q.matches('.pic,.pick,.bonus,.note')){const was=size(),tall=no_.style.fontSize;no_.style.fontSize='';q.classList.add('byside');run(()=>tx.offsetHeight>room()||wide(),least(17));if(size()<=was&&tx.offsetHeight>room()+2){q.classList.remove('byside');no_.style.fontSize=tall;run(()=>tx.offsetHeight>room()||wide(),least(17))}}
    // Where there is room to spare the words take it, up to the size they have on a screen of their own
    if(h&&!narrow&&!q.classList.contains('pick')&&!q.style.getPropertyValue('--k')){
      const most=innerHeight*(fig?.055:h.textContent.length<60?.115:h.textContent.length<130?.078:.062);let k=1;while(k<4&&px(h)*1.06<most){q.style.setProperty('--k',(k*1.06).toFixed(3));if(tx.offsetHeight>room()*.94||wide()){break}k*=1.06}
      k>1?q.style.setProperty('--k',k.toFixed(3)):q.style.removeProperty('--k');
    }
    // Short choices stand two by two on a phone, unless one of their words is too long for that
    const small=()=>run(()=>tx.offsetHeight>room()||wide(),least(17));
    if(narrow&&o?.classList.contains('short')&&long()){o.classList.remove('short');small();if(tx.offsetHeight>room()+2){o.classList.add('short');small()}}
    // Choices that leave a picture small on a phone go two by two where that gives it more room. Once the answer is up only the right one stays, if there isn't room for them all
    if(narrow&&o){
      const high=()=>fig?fig.clientHeight:999,full=()=>tx.offsetHeight>room()+2,is=o.classList;
      if(fig&&stacked&&!is.contains('short')&&!is.contains('two')&&o.querySelectorAll('button,li').length>2&&high()<190){const was=high(),k=q.style.getPropertyValue('--k');is.add('two');small();if(long()||full()||high()<was+24){is.remove('two');k?q.style.setProperty('--k',k):q.style.removeProperty('--k')}}
      if(is.contains('done')&&!is.contains('only')&&(full()||stacked&&high()<130)){is.add('only');small()}
    }
    // A word too long for any line is broken instead
    if(wide()){main.classList.remove('fitting');run(()=>tx.offsetHeight>room(),least(tv?18:16));main.classList.add('fitting')}
    q.classList.toggle('spill',tx.offsetHeight>room()+2);
    // The page may give the question more room when it hears how it came out: then it is fitted to that at once
    if(h){const w=main.clientWidth,t=main.clientHeight;dispatchEvent(new CustomEvent('fitted',{detail:px(h)}));if(main.clientWidth!==w||main.clientHeight!==t)return fitted()}
  }
  const a=$1('.ans.on',main);if(a){const b=$1('b',a),s=$1(':scope>span:not(.got)',a),tall=e=>e?e.offsetHeight:0,over=()=>!narrow&&tall(b)+tall(s)+(s?8:0)>a.clientHeight||(b&&b.scrollWidth>b.clientWidth+1);if(b)shrink(b,over,low);if(s)shrink(s,over,16)}
  const c=$1('.call b',main);if(c){const box=c.closest('.call');shrink(c,()=>c.scrollWidth>c.clientWidth+1||c.parentNode.offsetHeight>box.clientHeight-8,low)}
  const t=$1('.title h2',main);if(t)shrink(t,()=>t.scrollWidth>t.clientWidth+1||t.parentNode.offsetHeight>t.closest('.title').clientHeight*(narrow&&!H&&t.closest('.title').querySelector('.disc')?.offsetParent?.6:.96),20);
  const l=$1('.recap ol',main);if(l&&!narrow&&!l.querySelector('input')){const r=l.closest('.recap');shrink(l,()=>r.scrollHeight>r.clientHeight+1,tv?18:16)}
  const say=$1('.hello .say',main);if(say){const g=$1('h1',say);shrink(g,()=>g.scrollWidth>g.clientWidth+1||say.offsetHeight>say.parentNode.clientHeight+1,24)}
  main.querySelectorAll('#lead div').forEach(r=>{const n=r.children[1];shrink(n,()=>n.scrollHeight>r.clientHeight+2||n.scrollWidth>n.clientWidth+1,14)});
  main.classList.remove('fitting');
  main.querySelectorAll('#lead div').forEach(r=>{const n=r.children[1],over=()=>n.scrollHeight>r.clientHeight+2;if(over())shrink(n,over,14)});
}
// A picture's box is cut to the picture's own shape
function shape(i){
  const b=i.parentNode,w=i.naturalWidth,h=i.naturalHeight;
  if(!w||!h){if(!i.dataset.w){i.dataset.w=1;i.addEventListener('load',()=>{if(i.isConnected)fitting()},{once:true})}return}
  const q=b.closest('.q');if(q){q.classList.toggle('tall',w/h<.85);q.classList.toggle('broad',w/h>1.9)}
  const W=b.clientWidth,H=b.clientHeight;if(!W||!H)return;const s=Math.min(W/w,H/h);
  i.classList.add('cut');i.style.width=Math.floor(w*s)+'px';i.style.height=Math.floor(h*s)+'px';
}
// The leaderboard goes from the last scores to these: bars grow, then teams change places, then the leader is crowned
function race(moves){
  const box=$1('#lead');if(!box||!box.animate)return;
  const rows=[...box.children].filter(r=>r.dataset.s!==undefined),n=rows.length;if(!n)return;
  box.classList.add('racing');
  const max=Math.max(1,...rows.map(r=>+r.dataset.s)),oldMax=Math.max(1,...rows.map(r=>+(r.dataset.was??0))),ease='cubic-bezier(.3,.1,.2,1)',go=moves?450:0,grow=moves?900:700,swap=go+grow+120;
  const at=rows.map(r=>r.offsetTop),order=[...rows].sort((a,b)=>(+b.dataset.was||0)-(+a.dataset.was||0)||rows.indexOf(a)-rows.indexOf(b));
  // The old places stay beside the names until the teams move
  const places=rows.map(r=>$1('u',r)),now=places.map(u=>u.textContent);
  if(moves){rows.forEach((r,i)=>{places[i].textContent=+r.dataset.wp||'–'});setTimeout(()=>places.forEach((u,i)=>{u.textContent=now[i]}),swap+300)}
  rows.forEach((r,i)=>{
    const bar=$1('i',r),num=$1('b',r),s=+r.dataset.s,w=moves?+(r.dataset.was??0):0,late=moves?0:(n-1-i)*Math.min(130,900/n);
    if(moves){const d=at[order.indexOf(r)]-at[i];if(d)r.animate([{transform:`translateY(${d}px)`},{transform:`translateY(${d}px)`,offset:swap/(swap+650),easing:'cubic-bezier(.5,0,.2,1)'},{transform:'none'}],{duration:swap+650})}
    else r.animate([{transform:'translateY(40%)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:late,easing:'ease-out',fill:'backwards'});
    if(bar)bar.animate([{transform:`scaleX(${s?Math.min(1,w/oldMax*max/s||.02):1})`},{transform:'none'}],{duration:grow,delay:go+late,easing:ease,fill:'backwards'});
    if(w!==s){num.textContent=w;const t0=performance.now()+go+late,step=t=>{if(!num.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/grow)),e=1-(1-k)**3;num.textContent=k<1?Math.round((w+(s-w)*e)*2)/2:s;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
  });
  const end=moves?swap+(at.some((_,i)=>order[i]!==rows[i])?650:0):n*Math.min(130,900/n)+grow;
  setTimeout(()=>{if(!box.isConnected)return;box.classList.remove('racing');box.classList.add('crowned');if(box.closest('.last'))QZ.fx?.('tada')},end);
}
let watched=null;
// Fitted in the same frame as the change, before it is painted: a frame later, words that no longer fit have been seen cut off. The question's own place is watched as well, as what a team had comes under it after the answer and takes room from it alone. So are its words, whose size can change with what is under them
const ro=window.ResizeObserver?new ResizeObserver(()=>fitting()):null;
function settle(){
  const main=$1('#root>main');if(!main)return;
  if(main!==watched){ro?.disconnect();watched=main;const q=$1('.q',main),t=$1('.q:not(.kind)>.qt',main);ro?.observe(main);if(q)ro?.observe(q);if(t)ro?.observe(t);fitting()}
  unfold(main);const slow=$1('figure.slow',main);QZ.effects?.picture?.(slow,slow&&effect);
  // What an answer has below the edge of a small screen comes into view by itself, unless what matters is at the top
  const kb=$1('.q.kind.told.rolls>.kpart',main);if(kb&&!$1('.y-lies,.y-clues,.y-toss,.y-roll',kb)&&!kb.dataset.seen){kb.dataset.seen=1;setTimeout(()=>{if(kb.isConnected)kb.scrollTo({top:kb.scrollHeight,behavior:calm.matches?'auto':'smooth'})},(parseFloat(main.style.getPropertyValue('--beat'))||0)*1000+3500)}
  QZ.how?.play?.(main);
  const go=after,s=noise;after=null;noise='';go?.();if(s)QZ.fx?.(s);
}
document.fonts?.addEventListener?.('loadingdone',()=>{if(watched?.isConnected)fitting()});
// The holding page's clock and jokes, where there is a page
if(document.head)setInterval(()=>{
  const m=document.getElementById('hold');if(!m)return;
  const u=$1('.until',m);if(u){const t=left(+u.dataset.when)||'Any moment now';if(u.textContent!==t)u.textContent=t;u.classList.toggle('wordy',!/^[\d:]+$/.test(t))}
  const j=joke(),q=$1('.jq',m),a=$1('.ja',m);
  if(q&&q.textContent!==j.q){q.textContent=j.q;again_(q)}if(a&&a.textContent!==j.a){a.textContent=j.a;if(j.a)again_(a)}
},500);
const again_=e=>{e.classList.remove('new');e.offsetWidth;e.classList.add('new')};
// ---- A press. It counts for the button that it went down on, also where the words on that button are written again before it is let go: some browsers send no click then. Not where the page shows something else by then
// A button that is drawn again meanwhile is pressed too, on a page that says what it shows (QZ.where), if it is there once and the same in everything: its data, its words, what is beside it and what the page shows
if(document.createElement){
  const PRESSED='button,a[href],summary',own=e=>[e.id,Object.entries(e.dataset).filter(([k])=>k!=='h').sort()];
  const same=b=>{const l=[b.tagName,b.getAttribute('aria-label'),b.getAttribute('aria-pressed'),b.textContent,b.parentElement?.textContent,QZ.where()];for(let e=b;e&&e!==document.body;e=e.parentElement)l.push(own(e));return JSON.stringify(l)};
  const at=(b,x,y)=>b.contains(document.elementFromPoint(x,y)),middle=b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
  // down: the button that is held. sent: when this last made up for a press. A click that comes for the same press after all is dropped, whichever button it lands on
  let down=null,sent=null;
  const up=(d,x,y)=>{
    if(d.e.defaultPrevented||Math.hypot(x-d.x,y-d.y)>10)return;let b=d.b;
    if(b.isConnected){if(d.touch||d.where!==QZ.where?.()||!at(b,x,y))return}
    else{if(!d.same||Date.now()-d.at>1500)return;const l=[...document.querySelectorAll(PRESSED)].filter(e=>e.tagName===b.tagName&&same(e)===d.same);if(l.length!==1||!at(l[0],...middle(l[0])))return;b=l[0]}
    if(b.matches(':disabled'))return;sent={at:Date.now()};b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:x,clientY:y}));
  };
  addEventListener('pointerdown',e=>{
    sent=down=null;const b=e.target.closest?.(PRESSED);if(!b||!e.isPrimary||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||b.matches(':disabled'))return;
    down={b,e,x:e.clientX,y:e.clientY,at:Date.now(),touch:e.pointerType==='touch',where:QZ.where?.(),same:QZ.where?same(b):''};
  },true);
  for(const k of ['pointercancel','dragstart'])addEventListener(k,()=>{down=null},true);
  // The click, where there is one, comes straight after a mouse is let go. After a finger it can take a moment, and only a button that was drawn again is made up for
  addEventListener('mouseup',e=>{const d=down;if(d&&!d.touch&&!e.button)setTimeout(()=>{if(down===d){down=null;up(d,e.clientX,e.clientY)}})},true);
  addEventListener('pointerup',e=>{const d=down;if(d?.touch&&e.isPrimary)setTimeout(()=>{if(down===d){down=null;up(d,e.clientX,e.clientY)}},350)},true);
  addEventListener('click',e=>{
    if(e.isTrusted&&e.detail&&sent&&Date.now()-sent.at<700){sent=null;e.stopImmediatePropagation();e.preventDefault();return}
    if(e.isTrusted||down?.b.contains(e.target))down=null;
  },true);
}
// Things on the holding page pop when they're touched, and come round again
document.addEventListener('pointerdown',e=>{
  const i=e.target.closest?.('#hold .toys i');if(!i||i.classList.contains('pop'))return;
  i.classList.add('pop');caught++;QZ.fx?.('pop');const c=$1('#hold .caught');if(c)c.textContent=`${caught} popped`;
  setTimeout(()=>i.classList.add('gone'),calm.matches?0:320);setTimeout(()=>i.classList.remove('pop','gone'),6000);
});
document.addEventListener('animationend',e=>{const t=e.target;if(!t.matches)return;if(t.matches('.fly>i')){t.style.visibility='hidden';t.dataset.over=1;if([...t.parentNode.children].every(i=>i.dataset.over||!i.offsetWidth))t.parentNode.remove()}else if(t.matches('.wipe,.wipe>i:last-of-type'))t.closest('.wipe').remove()});
// A kind's picture has a size once it has arrived
document.addEventListener('load',e=>{if(e.target.matches?.('.kf img')&&watched?.isConnected)fitting()},true);
// The styles for beside the pictures arrive after the screen is drawn
document.addEventListener('load',e=>{if(e.target.rel==='stylesheet'&&watched?.isConnected)fitting()},true);
// ---- Looks: the ready-made ones, and the choices for making one
const LOOKCSS='.lked{display:grid;gap:16px}.lked .r{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end}.lked label,.lked legend{font-weight:700;font-size:16px}.lked label.f{display:grid;gap:5px}.lked input[type=color]{width:92px;height:52px;padding:3px;border:2px solid #1c142066;border-radius:0;background:#fff;cursor:pointer}.lked :is(input[type=text],select){min-height:48px;font:inherit;padding:0 12px;border-radius:0;border:2px solid #1c142066;background:#fff;color:#1c1420}.lked fieldset{border:0;margin:0;padding:0}.lked .sc{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin-top:6px}.lked .sc label{position:relative;display:block;border-radius:0;overflow:hidden;cursor:pointer;background:var(--c);color:var(--t);height:74px;padding:7px 9px;font-size:16px;line-height:1.05}.lked .sc svg{position:absolute;left:0;bottom:0;width:100%;height:46px}.lked .sc b{position:relative;z-index:1}.lked .sc input{position:absolute;opacity:0;width:100%;height:100%;left:0;top:0;margin:0;cursor:pointer}.lked .sc label:focus-within{outline:3px solid #1c1420;outline-offset:2px}.lked .sc label.on{box-shadow:inset 0 0 0 5px var(--k)}.lked .sc label.on::after{content:"\\2713";position:absolute;right:5px;bottom:5px;z-index:2;width:24px;height:24px;border-radius:50%;background:var(--k);color:var(--kt);display:grid;place-items:center;font-weight:800}.lked .see{display:grid;grid-template-columns:1.25fr 1fr;border-radius:0;overflow:hidden;min-height:190px}.lked .see>div{position:relative;overflow:hidden;padding:20px;display:flex;flex-direction:column;justify-content:center;gap:10px}.lked .see h3{margin:0;line-height:1.05}.lked .see p{margin:0;font-size:17px}.lked .see svg.scene{position:absolute;left:0;bottom:0;width:100%;height:80px;pointer-events:none}.lked .see>div>*:not(.scene){position:relative;z-index:1}.lked .see u{text-decoration:none;font-weight:800;align-self:start;padding:9px 16px;border-radius:0}.lked .sw{display:flex;gap:4px}.lked .sw i{width:26px;height:26px;border-radius:0;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:16px}.lked .scene .a{fill:var(--c2)}.lked .scene .b{fill:var(--c3)}.lked .scene .g{fill:var(--g);opacity:.6}.lked .scene .l{fill:none;stroke:var(--c3)}.lked button{min-height:46px;font:700 16px var(--ui);padding:0 16px;border-radius:0;border:2px solid #1c142066;background:#fff;color:#1c1420;cursor:pointer;justify-self:start}@media(max-width:560px){.lked .see{grid-template-columns:1fr}}';
const drawing=k=>`<svg class="scene" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENE[sceneOf(k)]}</svg>`;
const looks={
  // What a quiz wears: its own look when it has one, or the ready-made one it was given. This is what goes in a frame's theme
  of:z=>own(z?.look)?z.look:z?.theme,
  make:made,LETTERS,
  // Draws the choices for a look of a quiz's own in box. change() is called after each one. Taking it off leaves the ready-made look
  edit(box,z,change){
    if(!document.getElementById('lookcss')){const s=document.createElement('style');s.id='lookcss';s.textContent=LOOKCSS;document.head.append(s)}
    if(!own(z.look)){box.innerHTML='<div class="lked"><button type="button">Make a look of your own</button></div>';box.querySelector('button').onclick=()=>{const t=theme(z.theme);z.look={name:'',base:t.join[0],accent:t.acc,scenery:sceneOf(z.theme),lettering:Object.keys(LETTERS).find(k=>LETTERS[k][2]===t.fam)||'gabarito'};change?.();looks.edit(box,z,change);box.querySelector('input')?.focus()};return}
    const o=z.look;box.innerHTML=`<div class="lked"><div class="see" aria-hidden="true"></div><div class="r"><label class="f">Main colour<input type="color" data-l="base" value="${hue(o.base)}"></label><label class="f">Second colour<input type="color" data-l="accent" value="${hue(o.accent)}"></label><label class="f">Lettering<select data-l="lettering">${Object.entries(LETTERS).map(([k,l])=>`<option value="${k}" ${k===o.lettering?'selected':''}>${l[0]}</option>`).join('')}</select></label><label class="f">What to call it<input type="text" data-l="name" maxlength="24" autocomplete="off" value="${esc(o.name||'')}"></label></div><fieldset><legend>Scenery</legend><div class="sc">${Object.entries(THEMES).map(([k,t])=>`<label data-k="${k}"><input type="radio" name="look-scenery" data-l="scenery" value="${k}" ${k===sceneOf(o)?'checked':''}><b>${t.n}</b>${drawing(k)}</label>`).join('')}</div></fieldset><button type="button">Use a ready-made look instead</button></div>`;
    const w=box.firstElementChild,see=w.querySelector('.see');let font='';
    const draw=()=>{
      const t=made(o),c=t.pal[0],d=t.pal[1];if(t.font&&t.font!==font){font=t.font;let l=document.getElementById('lookfont');if(!l){l=document.createElement('link');l.id='lookfont';l.rel='stylesheet';document.head.append(l)}l.href=`https://fonts.googleapis.com/css2?family=${font}&display=swap`}
      see.innerHTML=`<div style="background:linear-gradient(${t.sky.join(',')});color:#fff;--c2:${mix(t.sky[2],t.sky[1],.45)};--c3:${mix(t.sky[2],t.sky[0],.62)};--g:${t.acc}">${drawing(o)}<h3 style='font:800 ${Math.round(38*t.fs)}px ${t.fam},var(--title)'>${esc(o.name||z.title||'Your quiz')}</h3><p>We’ll start when everyone’s here.</p><u style="background:${t.acc};color:${t.on}">Join the quiz</u></div><div style="${tones(c[0],c[1])};--g:${t.acc};background:var(--c);color:var(--t)">${drawing(o)}<h3 style='font:800 ${Math.round(24*(t.q?t.fs:1))}px ${t.q?t.fam:'Gabarito'},Gabarito,sans-serif'>How will your questions look?</h3><div class="sw">${t.pal.map((p,i)=>`<i style="background:${p[0]};color:${p[1]};box-shadow:0 0 0 1px #fff5">${i+1}</i>`).join('')}</div></div>`;
      w.querySelectorAll('.sc label').forEach(l=>{l.style.cssText=`${tones(c[0],c[1])};--g:${t.acc};--k:${d[0]};--kt:${d[1]}`;l.classList.toggle('on',l.dataset.k===sceneOf(o))});
    };
    w.oninput=e=>{const k=e.target.dataset.l;if(!k)return;o[k]=e.target.value;draw();change?.()};
    w.lastElementChild.onclick=()=>{delete z.look;change?.();looks.edit(box,z,change);box.querySelector('button')?.focus()};draw();
  }
};
window.QZ=Object.assign(window.QZ||{},{looks,nope:NOPE,THEMES,theme,wear,art,ART,ART_NAMES,esc,hue,id,blank,blankR,blankQ,media,filled,each,ruled,ready,src,pass,render,API,home,PLATE,REACT,qr,tones,shrink,contrast,mix,clear,cards,lookOf:sceneOf,LETTERS,scene:drawing,badge:(k,c)=>badge(sceneOf(k),c),toys:k=>TOYS[sceneOf(k)]});
// The opening show's clock, in seconds: PRE of quiet for words before the music, SHORT where the short one begins in it, END where the dancing does
// The other openings, by the name kept in intro.show, and the pretend restarts, by the one in prank.show. n: its name. d: what it does. end: when it has finished, in seconds
{const PRE=25.8,END=PRE+33.6,SHORT=17.6,SHOWS={launch:{n:'Lift-off',d:'Every round is checked, ten seconds are counted, and a rocket goes up.',end:42.5},film:{n:'Silent film',d:'A flickering film with a piano, and a card for every round.',end:38.5},news:{n:'The news',d:'Headlines about every round, then the weather.',end:41.4}},
 AGAIN={daisy:{n:'It sings Daisy',d:'The computer refuses to go on, sings Daisy Bell and breaks down.',end:45.4},update:{n:'It installs updates',d:'One of 4,206. Then come the windows.',end:42},cat:{n:'A cat gets in the way',d:'It pushes the words off the screen one letter at a time, and goes to sleep.',end:36},rewind:{n:'It goes back too far',d:'The quiz rewinds to the start, and then to the start of everything.',end:36}};
// How long the opening words last: each line has time to be read, up to the music's own quiet start
const brief=cfg=>!!cfg.short&&!SHOWS[cfg.show],lead=cfg=>{
  if(brief(cfg))return{w:[],q:0};
  const w=(cfg.quiet||[]).map(t=>String(t).trim()).filter(Boolean).slice(0,6);if(!w.length)return{w:[],q:0};
  const need=w.map(t=>Math.max(2.6,1.8+t.length*.075)),all=need.reduce((a,b)=>a+b,0),k=Math.min(1,(PRE-1)/all);
  return{w:w.map((t,i)=>({t,d:need[i]*k})),q:Math.min(PRE,all*k+1)};
};
// How many seconds the opening show lasts, with its opening words. The short one starts later in the same music
const length=cfg=>SHOWS[cfg.show]?SHOWS[cfg.show].end+lead(cfg).q:cfg.short?END-PRE-SHORT:END-PRE+lead(cfg).q;
QZ.opening={PRE,END,SHORT,SHOWS,AGAIN,CURTAIN:{n:'Curtain up',d:'Curtains, a drum roll and every round’s name.'},lead,length}}
QZ.edge=k=>edge(sceneOf(k));QZ.dotted=dotted;QZ.fly=(k,n)=>{look=sceneOf(k);return fly(n)};
}
