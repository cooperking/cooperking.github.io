(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='15e88304a7'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('15e88304a7'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The small games of Play with friends: what there is to choose from. The page shows them, and the service (worker/friends.js) makes each one from the ready-made questions named here.
// packs: [library-ID.json, the hardest level taken, or the easiest and the hardest]. rules are as in a round. least: how many people it needs to be any fun. set: it has one level of its own, so nobody is asked how hard. age: questions marked for people older than that are left out. needs: it can't be played with fewer. turns: so many minutes for each question, and each of the players has a turn, or two
QZ.GAMES={
  quizzes:[
    {id:'bluff',name:'Strange but true',line:'Make up a lie, find the truth',art:14,theme:'late',least:3,most:10,mins:[5,11],set:1,packs:[['bluff',3]]},
    {id:'mix',name:'A bit of everything',line:'All sorts of questions',art:16,theme:'bright',packs:[['warm',3],['tf',3],['first',3],['odd',2],['hownum',2],['film',2],['sport',2],['food',2],['animals',2],['places',2],['wyr',3],['order',1],['vowels',1],['pictures',2]]},
    {id:'fast',name:'Fingers on phones',line:'Quicker answers earn more',art:19,theme:'stadium',rules:{speed:true},mins:[2,4,7],packs:[['warm',3],['tf',3],['first',3],['hello',3]]},
    {id:'crowd',name:'What will everyone say?',line:'No right answers. Say what most people say',art:3,theme:'seventies',least:3,mins:[2,4,8],set:1,packs:[['wyr',3],['likely',3],['poll',3]]},
    {id:'would',name:'What would they say?',line:'Write each other’s answers',art:12,theme:'party',least:3,needs:3,turns:.8,most:10,set:1,packs:[['would',1]]},
    {id:'family',name:'The quiz for all ages',line:'For everybody from ten years old',art:18,theme:'summer',mins:[2,4,8],set:1,age:12,packs:[['school',[2,2]],['warm',2],['tf',2],['riddles',2],['animals',1],['hownum',2],['clues',1],['likely',3],['wyr',1],['pictures',2]]},
    {id:'hard',name:'Hard but fair',line:'Harder questions, for people who like quizzes',art:7,theme:'elegant',mins:[3,6,11],set:1,packs:[['brainy',3],['history',3],['science',3],['books',3],['clues',3]]}
  ],
  subjects:[
    {id:'general',name:'General knowledge',art:15,theme:'bright',packs:[['mixed',3],['warm',3],['tf',3]]},
    {id:'film',name:'Film and television',art:2,theme:'elegant',mins:[2,5,9],packs:[['film',3]]},
    {id:'sport',name:'Sport',art:11,theme:'stadium',packs:[['sport',3]]},
    {id:'world',name:'Around the world',art:9,theme:'summer',packs:[['capitals',3],['places',3],['hello',3]]},
    {id:'nature',name:'Animals',art:13,theme:'garden',packs:[['animals',3]]},
    {id:'food',name:'Food and drink',art:0,theme:'pub',packs:[['food',3]]},
    {id:'science',name:'Science',art:5,theme:'space',packs:[['science',3]]},
    {id:'history',name:'History',art:6,theme:'classic',mins:[2,5,9],packs:[['history',3]]},
    {id:'words',name:'Books and words',art:7,theme:'school',packs:[['books',3],['words',3]]},
    {id:'music',name:'Music',art:10,theme:'late',packs:[['music',3]]},
    {id:'puzzles',name:'Word puzzles',art:14,theme:'bright',mins:[2,5,10],packs:[['vowels',3],['initials',3],['jumble',3]]},
    {id:'sorting',name:'Sorting and matching',art:18,theme:'office',packs:[['order',3],['match',3],['sort',3],['odd',3]]},
    {id:'numbers',name:'Numbers and guesses',art:19,theme:'bright',mins:[2,5,9],packs:[['hownum',3],['order',3]]},
    {id:'pictures',name:'Pictures',art:14,theme:'party',packs:[['pictures',3]]},
    {id:'kids',name:'Children under 8',art:1,theme:'fair',set:1,packs:[['zoo',1],['school',1],['riddles',1]]},
    {id:'kids8',name:'Children 8 to 12',art:17,theme:'fair',set:1,packs:[['warm',1],['animals',1],['tf',1],['odd',1],['order',1],['jumble',1],['riddles',2],['school',[2,3]]]}
  ],
  // How many questions, and about how many minutes that takes, where a game doesn't say otherwise in mins. slow: with plenty of time to answer. friends.mjs plays them all with five people and checks these
  lengths:[[5,2],[10,4],[20,9]],
  minutes(g,n,slow){const l=this.lengths,k=l.findIndex(x=>x[0]===n),m=g?.turns?n*g.turns:k<0?n*(g?.mins?.[1]||l[1][1])/10:g?.mins?.[k]||l[k][1];return Math.max(1,Math.round(slow?m*1.3:m))},
  levels:[['easy','Easier'],['mix','A mixture'],['hard','Harder']]
};
