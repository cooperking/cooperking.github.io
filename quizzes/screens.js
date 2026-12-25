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
  for(const [n,v] of [['fam',t.fam],['fs',t.fs],['base',t.base],['acc',t.acc],['on',t.on],['j1',t.join[0]],['j2',t.join[1]],['s1',t.sky[0]],['s2',t.sky[1]],['s3',t.sky[2]],['ground',t.ground],['skyink',t.ink||'#fff'],['cur1',t.cur[0]],['cur2',t.cur[1]],['cur3',t.cur[2]],['ra',t.rays[0]],['rb',t.rays[1]],['base2',mix(t.base,t.acc,.2)],['cur0',mix(t.cur[0],'#000000',.35)],['acc2',mix(t.acc,'#ffffff',.55)],['acc3',mix(t.acc,'#000000',.25)]])s.setProperty('--'+n,v);
  s.setProperty('--qfam',['christmas','party','pub','classic'].includes(k)?t.fam:'Gabarito');
  document.documentElement.dataset.theme=k;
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
const JOKES=[['What do you call a fish with no eyes?','A fsh.'],['Why did the scarecrow win a prize?','He was outstanding in his field.'],['What’s brown and sticky?','A stick.'],['Why can’t you trust the atoms?','They make up everything.'],['What do you call a sleeping bull?','A bulldozer.'],['How do you organise a party in space?','You planet.'],['What did the ocean say to the beach?','Nothing. It just waved.'],['Why did the biscuit go to the doctor?','It was feeling crumby.']];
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
// The two tones of a round's colour. Its lettering stays easy to read on both
const rgb=h=>{h=h.slice(1);if(h.length<5)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const lum=c=>rgb(c).reduce((s,v,i)=>{v/=255;return s+(v<=.03928?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]},0);
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
function tones(c,t){const to=contrast(c,t)>8.5?t:lum(t)>.4?'#000000':'#ffffff',k=to===t?[.08,.16]:[.13,.25];return`--c:${c};--t:${t};--c2:${mix(c,to,k[0])};--c3:${mix(c,to,k[1])}`}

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
const HOME='https://cooperking.github.io/quizzes/';
// The address of a picture, sound or clip
const src=(code,m)=>m.k==='film'?(/^\d\d$/.test(m.id)?FILM+m.id+'.mp4':''):/^[A-Z]{5}$/.test(code)&&/^[a-z0-9]{20}$/.test(m.id)?`${API}/m/${code}/${m.id}`:'';
// beside: sizes are measured against the space the screen has, not the whole window
const CQ=!!window.CSS?.supports?.('width','1cqw');
let beside=false,look='christmas';const fit=t=>beside&&CQ?t.replace(/(\d)v(w|h|min)\b/g,'$1cq$2'):t;
const size=(n,small)=>{const v=n<22?8:n<45?6.6:n<85?5.4:n<125?4.5:4;return fit(small?`clamp(22px,min(${(v*.62).toFixed(2)}vw,${(v*1.2).toFixed(2)}vh),84px)`:`clamp(24px,min(${v}vw,${(v*1.75).toFixed(2)}vh),130px)`)};
const flat=t=>String(t??'').trim().toLowerCase();
const scene=()=>`<svg class="scene" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENE[look]}</svg>`;
// Pieces that fly once from the middle of a box
const fly=n=>`<div class="fly" aria-hidden="true">${rep(n,i=>{const g=(i+.5)/n*Math.PI,far=.72+i*7%5*.11;return `<i style="--x:${(Math.cos(g)*far*100).toFixed(0)};--y:${(-Math.sin(g)*far*100).toFixed(0)};--r:${i*83%360-180}deg;--w:${i*37%90}ms"><svg viewBox="0 0 100 100" fill="currentColor">${BIT[look]}</svg></i>`})}</div>`;
const band=(a,land,slim)=>{const t=a&&!slim?String(a.a??''):'',n=a?.n;return `<div class="ans ${a&&(t||n)?'on':''} ${land?'land':''} ${slim?'slim':''}" style="--g:${fit(`clamp(28px,min(${t.length>60?2.9:t.length>34?3.7:t.length>24?4.6:6.4}vw,${n?8.5:11}vh),110px)`)}">${a&&(t||n)?`${edge(look)}${land?fly(12):''}${t?`<b>${esc(t)}</b>`:''}${n?`<span>${esc(n)}</span>`:''}`:''}</div>`};
const page=(top,h,o={})=>`<main id="play" class="${o.cls||''} ${h.includes('class="recap')?'dense':''}">${o.wipe||''}<div id="top"><span id="rn">${esc(top)}</span></div><div id="stage">${scene()}${h}</div></main>`;
const title=(top,h,a,o)=>page('',`<div class="title"><div><p class="r">${esc(top)}</p><h2 class="${String(h).length>26?'long':''}">${esc(h)}</h2></div><div class="disc">${badge(look,'back')}${art(a)}</div></div>`,o);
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
function joke(){const own=OWNJOKES[look]||[],all=JOKES.flatMap((j,i)=>own[i]?[own[i],j]:[j]),n=Math.floor(Date.now()/18000),[q,a]=all[n%all.length];return{q,a:Date.now()%18000>7000?a:'',n}}
function hold(f,code,o){
  const t=theme(f.theme),back=f.back,when=!back&&+f.when>0?+f.when:0,j=joke(),link=f.join&&/^[A-Z]{5}$/.test(code||''),c3=mix(t.sky[2],t.sky[0],.62);
  const bits=t.bits==='none'?0:t.bits==='stars'?30:t.bits==='bats'?0:14,toys=TOYS[look];
  return `<main id="hold" class="${t.bits} ${link?'scan':''} ${when?'timed':''} ${o.cls||''}" style="--c2:${mix(t.sky[2],t.sky[1],.45)};--c3:${c3}">${o.wipe||''}
<div class="snow" aria-hidden="true">${rep(bits,i=>`<i style="--x:${i*37%106-6}%;--y:${i*53%70}%;--s:${fit(`${.6+i*7%10/8}vmin`)};--d:${8+i*5%9}s;--w:-${i*11%17}s;--c:${t.pal[i%10][0]}"></i>`)}</div>
${t.lights.length?`<div class="lights" aria-hidden="true">${[0,1].map(k=>`<div>${rep(9,i=>`<i style="--c:${t.lights[(i*2+k)%t.lights.length]}"></i>`)}</div>`).join('')}</div>`:''}
${scene()}<div class="hill"></div>
<div class="toys" aria-hidden="true">${rep(6,i=>`<i style="--x:${[2,87,9,72,94,64][i]}%;--y:${[2,70,75,7,72,1][i]}%;--d:${17+i*5%11}s;--w:-${i*4+2}s"><svg viewBox="0 0 100 100">${toys[i%3]}</svg></i>`)}</div>
<div class="hello"><div class="say"><h1>${back?'Back soon':'You’re in!'}</h1><p class="sub">${back?'We’re having a short break.':when?esc(starts(when)):'We’ll start when everyone’s here.'}</p>${when?`<div class="until ${/^[\d:]+$/.test(left(when))?'':'wordy'}" role="timer" data-when="${when}">${left(when)||'Any moment now'}</div>`:''}<div class="joke"><p class="jq">${esc(j.q)}</p><p class="ja">${esc(j.a)}</p></div></div>
${link?`<aside class="scanme">${qr(HOME+'#'+code)}<p>Scan to join on a phone</p><b>${esc(code)}</b></aside>`:''}</div><p class="caught" aria-hidden="true">${caught?`${caught} popped`:''}</p></main>`;
}
// The leaderboard. Rows carry where they were, so they can move from there
function board(f,o){
  const l=(f.rows||[]).slice(0,60),m=Math.max(0,...l.map(x=>+x.s||0)),n=l.length;
  return `<main id="scores" class="${f.last?'last':''} ${o.cls||''}">${o.wipe||''}${scene()}<header><h1>${esc(f.h)}</h1></header><div id="lead" style="--rows:${Math.max(4,n)}">${m?l.map((x,i)=>{const top=+x.s===m,up=o.moves?(parseInt(x.wp)||0)-(parseInt(x.p)||0):0;return `<div class="${top?'top':''}" data-s="${+x.s}" ${x.was!==undefined&&x.was!==null?`data-was="${+x.was}" data-wp="${parseInt(x.wp)||0}"`:''}><span class="pl">${top?CROWN:''}<u>${esc(x.p)}</u></span><span>${esc(x.n)}</span><i style="width:${Math.max(0,Math.min(100,x.s/m*100))}%">${up>0&&x.s/m>.4?`<small class="up">Up ${up} ${up===1?'place':'places'}</small>`:''}</i><b>${+x.s}</b></div>`}).join(''):'<p>No points yet</p>'}</div></main>`;
}

// What was drawn last, so that drawing the same screen again moves nothing
let was={key:'',ans:'',items:0,css:'',look:''},after=null;
const wipe=c=>`<div class="wipe" style="--o:${c}" aria-hidden="true"><i></i><i></i><i></i>${edge(look)}</div>`;
// Turns one message from the quizmaster into a page: its HTML and its two colours
function render(f,code,by){
  beside=!!by;look=THEMES[f.theme]?f.theme:'christmas';
  const t=theme(f.theme),c=Array.isArray(f.c)?f.c.map(hue):[t.base,'#ffffff'],css=tones(c[0],c[1]||'#ffffff'),dark=tones(t.base,'#ffffff');
  const U=m=>m?src(code,m):'',items=Array.isArray(f.items)?f.items:[];
  const key=JSON.stringify([f.k,look,f.title,f.rid,f.top,f.p,f.h,f.k==='q'?[f.i,f.t,f.eg,f.m?.id]:0,f.k==='board'?f.rows:0,f.back,f.end]);
  const fresh=key!==was.key,old=was,ans=f.k==='q'&&f.ans?'y':'',land=!!ans&&(fresh||!old.ans),shown=f.k==='list'?items.filter(x=>x.a!==undefined).length:0;
  const o={cls:fresh?'in':''},ground=f.k==='interval'?t.cur[0]:['q','title','list','all'].includes(f.k)?c[0]:f.k==='hold'?t.sky[1]:t.base;
  if(fresh&&!calm.matches&&old.css&&old.css!==ground&&old.look===look)o.wipe=wipe(old.css);
  was={key,ans,items:shown,css:ground,look};after=null;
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
    case'title':return{h:title(f.p,f.h,+f.art,o),css};
    case'list':return{h:page(f.top,`<div class="recap qa ${items.length<5?'few':items.length<8?'mid':''}"><ol style="--n:${Math.ceil(items.length/2)}">${items.map((x,i)=>`<li class="${x.a!==undefined&&(fresh?0:old.items)<=i?'new':''}"><b>${i+1}</b><span>${esc(x.t)}${x.a!==undefined?`<br><strong>${esc(x.a)}</strong>${mine(f.rid,i)}`:'<br class="hush"><u class="hush">–</u>'}</span></li>`).join('')}</ol></div>`,o),css};
    case'all':{const p=items.some(x=>x.m);return{h:page(f.top,`<div class="recap ${p?'pics':items.length<5?'few':items.length<8?'mid':''}"><h2>All ${items.length===10?'ten ':''}questions</h2><ol style="--n:${Math.ceil(items.length/2)}">${items.map((x,i)=>{const c=choice(x.o);return `<li><b>${i+1}</b>${x.m?pic(U(x.m),'Picture '+(i+1)):`<span>${esc(x.t)}${c?`<small class="ch">${c.map((y,k)=>`<span><b>${'ABCDEF'[k]}</b> ${esc(y)}</span>`).join(' ')}</small>`:''}</span>`}</li>`}).join('')}</ol></div>`,o),css}}
    case'q':{
      const m=f.m,on=f.ans,show=on&&f.am?f.am:m,box=show&&show.k==='pic',clip=show&&!box,text=String(f.t||''),ch=choice(f.o),hit=!!ch&&!!on&&ch.some(x=>flat(x)===flat(on.a));
      const n=+f.i+1,head=f.eg?`<p class="n eg">${esc(f.eg)}</p>`:`<p class="n ${n>9?'two':''}">${badge(look)}<b>${n}</b></p>`;
      const opened=box&&(fresh||(land&&f.am));
      return{h:page(f.top,`<div class="q ${show?'pic':''} ${clip?'bonus':''} ${ch?'pick':''} ${land?'told':''}" style="--f:${size(text.length+(ch?12:0),!!show)};--fp:${show?26:ch?(text.length<60?32:26):text.length<30?46:text.length<90?36:text.length<150?30:25}px">${box?pic(U(show),'Picture '+n).replace('<figure>',`<figure class="${opened?'opens':''}">`):clip?spot(show):''}<div class="qt">${head}<div class="tx"><h2>${esc(text)}</h2>${ch?opts(ch,on,land):''}</div></div></div>${band(on,land,!!ch&&(!on||hit))}${on&&f.rid?mine(f.rid,f.i):''}`,o),css};
    }
  }
  return{h:'',css:''};
}

// ---- QR codes: bytes, error level M, versions 1 to 6
const QRV=[[26,10,1],[44,16,1],[70,26,1],[100,18,2],[134,24,2],[172,16,4]];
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
  const each=room/blocks,D=Array.from({length:blocks},(_,i)=>data.slice(i*each,(i+1)*each)),C=D.map(check),out=[];
  for(let i=0;i<each;i++)D.forEach(d=>out.push(d[i]));for(let i=0;i<ec;i++)C.forEach(d=>out.push(d[i]));
  // The fixed marks: corners, the small square, the dotted lines and the places for the format
  const m=Array.from({length:N},()=>Array(N).fill(0)),fixed=Array.from({length:N},()=>Array(N).fill(false)),set=(r,c,x)=>{if(r>=0&&c>=0&&r<N&&c<N){m[r][c]=x?1:0;fixed[r][c]=true}};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  for(const [r,c] of [[0,0],[0,N-7],[N-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const d=Math.max(Math.abs(y-3),Math.abs(x-3));set(r+y,c+x,d<2||d===3)}
  if(v){const p=N-7;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(p+y,p+x,Math.max(Math.abs(y),Math.abs(x))!==1)}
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
// Makes lettering smaller until over() is false
function shrink(e,over,min){
  e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);
  for(let k=0;k<14&&s>min&&over();k++){s=Math.max(min,s*.92);e.style.fontSize=s+'px'}
}
function fitting(){
  const main=$1('#root>main');if(!main||!main.clientWidth)return;
  const tv=document.body.classList.contains('tv'),low=tv?22:17,narrow=innerWidth<=700,H=document.body.classList.contains('gal')?main.clientHeight:0;
  main.querySelectorAll('figure img').forEach(shape);main.classList.add('fitting');
  const q=$1('.q',main);
  if(q){
    const h=$1('h2',q),tx=$1('.qt',q),o=$1('.opts',q),fig=$1('figure,#spot',q),stacked=fig&&getComputedStyle(q).gridTemplateColumns.trim().split(' ').length<2;
    const room=()=>q.clientHeight*(stacked&&!q.classList.contains('bonus')?.62:1),wide=()=>h.scrollWidth>h.clientWidth+1||(o&&[...o.querySelectorAll('span')].some(s=>s.scrollWidth>s.clientWidth+1));
    q.style.removeProperty('--k');const px=e=>e?parseFloat(getComputedStyle(e).fontSize):99,base=Math.min(px(h),px(o)),least=n=>Math.min(1,n/base);
    const run=(over,min)=>{q.style.removeProperty('--k');for(let k=1;k>min&&over();){k*=.93;q.style.setProperty('--k',k.toFixed(3))}};
    run(()=>tx.offsetHeight>room()||wide(),least(tv?18:17));
    // A word too long for any line is broken instead
    if(wide()){main.classList.remove('fitting');run(()=>tx.offsetHeight>room(),least(tv?18:16));main.classList.add('fitting')}
    q.classList.toggle('spill',tx.offsetHeight>room()+2);
  }
  const a=$1('.ans.on',main);if(a){const b=$1('b',a),s=$1(':scope>span',a),tall=e=>e?e.offsetHeight:0,over=()=>!narrow&&tall(b)+tall(s)+(s?8:0)>a.clientHeight||(b&&b.scrollWidth>b.clientWidth+1);if(b)shrink(b,over,low);if(s)shrink(s,over,16)}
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
  setTimeout(()=>{if(!box.isConnected)return;box.classList.remove('racing');box.classList.add('crowned')},end);
}
let watched=null,again=0;
const ro=window.ResizeObserver?new ResizeObserver(()=>{cancelAnimationFrame(again);again=requestAnimationFrame(fitting)}):null;
function settle(){
  const main=$1('#root>main');if(!main)return;
  if(main!==watched){ro?.disconnect();watched=main;ro?.observe(main);fitting()}
  const go=after;after=null;go?.();
}
document.fonts?.addEventListener?.('loadingdone',()=>{if(watched?.isConnected)fitting()});
// The holding page's clock and jokes
setInterval(()=>{
  const m=document.getElementById('hold');if(!m)return;
  const u=$1('.until',m);if(u){const t=left(+u.dataset.when)||'Any moment now';if(u.textContent!==t)u.textContent=t;u.classList.toggle('wordy',!/^[\d:]+$/.test(t))}
  const j=joke(),q=$1('.jq',m),a=$1('.ja',m);
  if(q&&q.textContent!==j.q){q.textContent=j.q;again_(q)}if(a&&a.textContent!==j.a){a.textContent=j.a;if(j.a)again_(a)}
},500);
const again_=e=>{e.classList.remove('new');e.offsetWidth;e.classList.add('new')};
// Things on the holding page pop when they're touched, and come round again
document.addEventListener('pointerdown',e=>{
  const i=e.target.closest?.('#hold .toys i');if(!i||i.classList.contains('pop'))return;
  i.classList.add('pop');caught++;const c=$1('#hold .caught');if(c)c.textContent=`${caught} popped`;
  setTimeout(()=>i.classList.add('gone'),calm.matches?0:320);setTimeout(()=>i.classList.remove('pop','gone'),6000);
});
document.addEventListener('animationend',e=>{const t=e.target;if(!t.matches)return;if(t.matches('.fly>i'))t.remove();else if(t.matches('.wipe,.wipe>i:last-of-type'))t.closest('.wipe').remove()});
// The styles for beside the pictures arrive after the screen is drawn
document.addEventListener('load',e=>{if(e.target.rel==='stylesheet'&&watched?.isConnected)fitting()},true);
window.QZ={THEMES,theme,wear,art,ART,ART_NAMES,esc,hue,id,blank,blankR,blankQ,media,filled,each,ready,src,render,API,PLATE,REACT,qr,tones,shrink,scene:k=>`<svg class="scene" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENE[k]||SCENE.christmas}</svg>`,badge:(k,c)=>badge(BADGE[k]?k:'christmas',c),toys:k=>TOYS[k]||TOYS.christmas};
}
