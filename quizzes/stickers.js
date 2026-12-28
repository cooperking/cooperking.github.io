(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='b1585cc382'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('b1585cc382'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Stickers for the children, one for each day they have played. QZ.sticker(n) draws the n-th of them, from 0. When they have all been had they come round again on a gold ground
{
const W='#fff',K='#1c1420',eye=(x,y,r=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`,ci=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,pa=(d,f,s='')=>`<path d="${d}" fill="${f}" ${s}/>`,li=(d,c=K,w=2.6)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,re=(x,y,w,h,f,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,el=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const star=(x,y,r,f)=>pa('M'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;return`${(x+q*Math.cos(a)).toFixed(1)} ${(y+q*Math.sin(a)).toFixed(1)}`}).join('L')+'z',f,`stroke="${f}" stroke-width="4" stroke-linejoin="round"`),smile=(x,y,w=5)=>li(`M${x-w} ${y}q${w} ${w} ${w*2} 0`);
// [the ground, the picture] on a square of 64
const ALL=[
  ['#2b6cb0',star(32,33,18,'#ffd23f')+eye(27,31)+eye(37,31)+smile(32,37)],
  ['#1f9e8a',pa('M12 32q14-16 30 0q-16 16-30 0z','#ff8a3d')+pa('M40 32l13-10v20z','#ff8a3d')+eye(21,29)+li('M30 26q4 6 0 12',W)],
  ['#6b3fa0',pa('M18 26l2-13 9 7h6l9-7 2 13z','#f4a742')+ci(32,33,16,'#f4a742')+eye(26,31)+eye(38,31)+pa('M30 36h4l-2 3z',K)+li('M32 39q-4 4-7 1M32 39q4 4 7 1M14 33l7 2M50 33l-7 2',K,2)],
  ['#152a5c',pa('M32 9q12 12 9 32H23Q20 21 32 9z',W)+pa('M23 32l-8 13 9-3zM41 32l8 13-9-3z','#ff5a4f')+ci(32,26,5,'#38b6e8')+pa('M27 43h10l-5 13z','#ffc21a')],
  ['#38a3e0',pa('M11 41h42l-7 12H18z','#d9382c')+re(31,12,3,28,K,1)+pa('M29 15v22H14z',W)+pa('M37 19v18h13z','#ffd23f')],
  ['#ffd23f',pa('M32 22q-19-9-19 11 1 18 14 20 5-2 10 0 13-2 14-20 0-20-19-11z','#d9382c')+li('M32 22q-1-7 3-11',K,3)+pa('M35 15q8-6 13 0-7 6-13 0z','#2f8f4e')],
  ['#7cc36b',pa('M10 48q0-6 8-6h20q8 0 9-11 1-5 5-5t4 6q-1 18-14 18H14q-4 0-4-2z','#f7d9a8')+ci(28,33,14,'#b5533c')+li('M28 33m-3 0a3 3 0 1 1 5 3 7 7 0 1 1 5-6',W,2.6)+li('M50 26l-3-7M55 26l2-7')+eye(53,31,2)],
  ['#ff9ab0',pa('M32 9q15 0 15 17 0 13-15 19Q17 39 17 26 17 9 32 9z','#d9382c')+pa('M28 47h8l-4-4z','#d9382c')+li('M32 47q-6 4 0 9',K,2.2)+li('M24 20q2-5 6-6',W,3)],
  ['#1b2550',pa('M38 10A23 23 0 1 0 54 40 20 20 0 0 1 38 10z','#ffe58a')+star(50,18,4,W)+ci(24,30,2.6,'#e0bd4f')+ci(30,44,3.4,'#e0bd4f')],
  ['#8bd17c',ci(32,20,9,K)+el(32,37,17,17,'#d9382c')+li('M32 21v33',K,2.6)+[[23,32],[41,32],[25,44],[39,44]].map(([x,y])=>ci(x,y,3.4,K)).join('')+eye(28,18,1.8).replaceAll(K,W)+eye(36,18,1.8).replaceAll(K,W)],
  ['#f6b26b',re(14,26,36,28,'#8c94a8')+pa('M14 26v-9h6v5h6v-5h6v5h6v-5h6v5h6v9z','#8c94a8')+pa('M27 54V42a5 5 0 0 1 10 0v12z',K)+re(19,32,5,7,K)+re(40,32,5,7,K)+li('M32 17V8',K,2)+pa('M33 8l9 3-9 3z','#d9382c')],
  ['#0f7fb8',pa('M9 34q0-16 19-16 18 0 19 14 7 0 6-9 5 0 4 6 5-1 4 3-2 5-9 6-2 14-20 14Q9 52 9 34z','#9fd8ef')+eye(21,32)+smile(20,40,4)+li('M28 15q-1-6-6-6M28 15q1-6 6-6',W,2.6)],
  ['#ffb3c7',pa('M20 30h24L32 57z','#e0a04c')+ci(24,25,9,'#8a4b2a')+ci(40,25,9,W)+ci(32,17,9,'#ff6f91')+ci(32,8,3.4,'#d9382c')+li('M26 35l10 10M38 35l-8 8','#b57a30',1.8)],
  ['#90caf0',pa('M9 34a23 23 0 0 1 46 0q-6-5-11.5 0-5.500-5-11.500 0-6-5-11.500 0-5.500-5-11.500 0z','#7b3fb0')+li('M32 11v36q0 6 6 6 5 0 5-5',K,3)+pa('M32 11q-7 9-11.500 23 6-5 11.500 0 6-5 11.500 0Q39 20 32 11z','#a86fd8')],
  ['#2d3a6e',pa('M15 16l8 5h18l8-5v22q0 17-17 17T15 38z','#a9713d')+ci(24,30,8,W)+ci(40,30,8,W)+eye(25,30,3.6)+eye(39,30,3.6)+pa('M29 36h6l-3 6z','#ffb42a')+li('M25 47q3 3 6 0 3 3 7 0',W,2)],
  ['#ffcf4d',re(10,28,30,16,'#d9382c',3)+re(34,17,17,27,'#2b6cb0',3)+re(39,21,8,9,W)+re(14,17,7,12,K)+[[17,47],[30,47],[44,47]].map(([x,y])=>ci(x,y,6,K)+ci(x,y,2.4,W)).join('')+pa('M8 44h5v5H7z',K)],
  ['#9bd18b',pa('M11 32q2-20 21-20t21 20q-21 6-42 0z','#d9382c')+pa('M26 34h12q-1 12 3 20H23q4-8 3-20z',W)+ci(24,23,3.600,W)+ci(37,19,3.600,W)+ci(43,28,3,W)+eye(29,42,1.800)+eye(35,42,1.800)],
  ['#7ec8f2',pa('M34 7l16 17-16 21-13-21z','#ffd23f')+pa('M34 7l16 17H34z','#d9382c')+pa('M34 45V24H21z','#2f8f4e')+li('M34 45q-12 2-9 8 5 6-6 6',K,2.2)],
  ['#bfe6f5',el(32,34,16,21,K)+el(32,38,10.500,15,W)+eye(27,23,2)+ci(27,24,3.200,W)+ci(37,24,3.200,W)+eye(27,24,1.700)+eye(37,24,1.700)+pa('M28 28h8l-4 5z','#ffa21a')+pa('M20 55h10l-3-4zM34 55h10l-7-4z','#ffa21a')],
  ['#ffe0ec',re(13,34,38,20,'#a65a32',4)+pa('M13 38v-4q0-4 4-4h30q4 0 4 4v4q-5 7-9.500 0-5 7-9.500 0-5 7-9.500 0-5 7-9.500 0z','#ff6f91')+re(30,17,4,13,W,1)+pa('M32 8q5 5 0 9-5-4 0-9z','#ffb42a')],
  ['#ffe88a',pa('M31 31Q10 8 10 24t19 13zM33 31Q54 8 54 24T35 37z','#6b3fa0')+pa('M31 34q-17 3-13 14t13-9zM33 34q17 3 13 14T33 39z','#ff6f91')+el(32,34,2.800,14,K)+li('M32 21q-2-8-7-9M32 21q2-8 7-9',K,2)+ci(18,23,3,W)+ci(46,23,3,W)],
  ['#ff8f6b',re(17,18,30,22,'#9aa7bd',5)+re(22,43,20,12,'#9aa7bd',3)+ci(26,28,4.500,W)+ci(38,28,4.500,W)+eye(26,28)+eye(38,28)+li('M27 35h10',K,2.600)+li('M32 18v-7M17 47h-6M47 47h6','#5b6780',3.600)+ci(32,9,3,'#d9382c')],
  ['#f9d26d',pa('M8 50q6-6 10-5 1-16 14-17l2-13q3-6 11-5 9 1 8 9l-10 2q0 8 2 16-1 8-7 9l1 9h-6l-2-8h-6l-1 8h-6l-1-7q-5 3-9 2z','#3f9e54')+eye(45,15,2)+li('M46 21h6',K,2)+li('M20 34l3-5 3 4 3-6 3 4','#246b36',2.600)],
  ['#a5d9f0',re(28,40,8,16,'#8a5a34')+ci(32,26,15,'#3f9e54')+ci(20,33,9,'#3f9e54')+ci(44,33,9,'#3f9e54')+[[26,22],[38,20],[32,31],[20,34],[44,34]].map(([x,y])=>ci(x,y,2.600,'#d9382c')).join('')],
  ['#3a7d6b',re(14,24,36,26,'#d9382c',3)+el(32,24,18,6,W)+li('M14 30l9 17 9-17 9 17 9-17','#ffd23f',2.600)+li('M22 21L10 8M42 21L54 8','#f0c999',3.400)+ci(10,8,3,W)+ci(54,8,3,W)],
  ['#7fd0c7',el(24,20,8,11,'#ffffffcc')+el(38,19,8,11,'#ffffffcc')+el(32,36,18,12,'#ffc21a')+pa('M25 25q-3 11 0 22M33 24q-2 12 0 24',"none",`stroke="${K}" stroke-width="5"`)+eye(43,33)+li('M50 34q5-1 5-5',K,2.200)+pa('M14 36l-7-2 7 6z',K)],
  ['#7a1f3d',pa('M10 46L7 17l13 11L32 11l12 17 13-11-3 29z','#ffc21a')+re(10,46,44,7,'#e09f12')+ci(32,40,4,'#d9382c')+ci(20,41,3,'#38b6e8')+ci(44,41,3,'#38b6e8')],
  ['#8fd3f5',pa('M32 6q19 0 19 18 0 11-13 21H26Q13 35 13 24 13 6 32 6z','#d9382c')+pa('M32 6q8 5 8 18 0 11-5 21h-6q-5-10-5-21 0-13 8-18z','#ffd23f')+li('M27 45v5M37 45v5',K,2)+re(25,49,14,9,'#8a5a34')],
  ['#14506b',pa('M16 32q0-20 16-20t16 20v8H16z','#ff7a59')+li('M18 40q-1 12-8 11M26 41q1 12-4 14M38 41q-1 12 4 14M46 40q1 12 8 11','#ff7a59',6)+eye(26,28)+eye(38,28)+smile(32,34)],
  ['#6fb7e6',ci(32,43,14,W)+ci(32,22,10,W)+eye(28,20,1.800)+eye(36,20,1.800)+pa('M32 23l9 3-9 1z','#ff8a3d')+re(22,9,20,4,K,1)+re(26,2,12,8,K,1)+li('M23 31q9 5 18 0','#d9382c',4)+ci(32,40,1.800,K)+ci(32,47,1.800,K)],
  ['#ffd98a',pa('M8 42q0-10 8-10l5-11h20l8 11q8 1 8 10v5H8z','#2b8fd0')+pa('M24 25h7v8H20zM35 25h4l6 8H35z',W)+ci(19,47,6.500,K)+ci(45,47,6.500,K)+ci(19,47,2.600,W)+ci(45,47,2.600,W)],
  ['#ffe56b',el(32,38,20,15,'#4aa84f')+ci(21,21,7.500,'#4aa84f')+ci(43,21,7.500,'#4aa84f')+ci(21,20,5,W)+ci(43,20,5,W)+eye(21,20)+eye(43,20)+li('M20 38q12 9 24 0',K,2.800)],
  ['#2a1f55',ci(32,32,14,'#ffa552')+li('M20 26q12 5 24 1M19 35q13 5 26 0','#e0732b',2.600)+li('M12 41Q3 49 10 47 32 42 53 22q6-8-5-3','#cfe3ff',3.400)+star(14,16,2.600,W)+star(50,49,2.600,W)],
  ['#2f8f4e',pa('M20 11h24v14q0 13-12 13T20 25z','#ffc21a')+li('M20 15h-8q0 12 9 13M44 15h8q0 12-9 13','#ffc21a',3.600)+re(29,37,6,9,'#e09f12')+re(21,46,22,7,'#8a5a34')+star(32,23,5,W)],
  ['#c7b3ee',el(32,40,17,14,'#c98b55')+ci(32,25,12,'#c98b55')+ci(22,15,5,'#c98b55')+ci(42,15,5,'#c98b55')+el(32,29,6,4.600,'#f4dcbd')+eye(27,23,2)+eye(37,23,2)+ci(32,27,2,K)+el(32,42,9,8,'#f4dcbd')],
  ['#ffb05c',re(14,27,36,26,'#7a3fb0',2)+pa('M8 30L32 9l24 21z','#d9382c')+re(27,37,10,16,'#ffe58a')+ci(34.500,45,1.500,K)+re(17,34,7,7,'#ffe58a')+re(40,34,7,7,'#ffe58a')]
];
QZ.sticker=n=>{const i=(n%ALL.length+ALL.length)%ALL.length,[c,h]=ALL[i],gold=Math.floor(n/ALL.length)%2;return`<svg viewBox="-4 -4 72 72" aria-hidden="true"><rect x="-3" y="-3" width="70" height="70" rx="20" fill="#fff"/><rect x="1" y="1" width="62" height="62" rx="16" fill="${gold?'#ffc93c':c}"/>${h}</svg>`};QZ.stickers=ALL.length;
}
