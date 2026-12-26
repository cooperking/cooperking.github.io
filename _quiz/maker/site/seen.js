// The ready-made questions that this device has had, however they came: on its own, in the family's daily quiz, in a quiz, or in a game with friends. It is kept on the device, as quiz-solo-seen: {question's id: when, in ms}.
// QZ.seen.add(ids) puts them in, QZ.seen.all() gives them, and QZ.seen.pack() gives them in a few characters, for a game with friends to choose what nobody there has had
{
const KEY='quiz-solo-seen',MOST=4000,DAY=864e5;
const all=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}};
function add(ids,at=Date.now()){
  const l=[ids].flat().filter(i=>Number.isInteger(+i)&&+i>=0&&+i<1048576);if(!l.length)return;const s=all();for(const i of l)s[i]=at;const k=Object.keys(s);
  if(k.length>MOST)for(const x of k.sort((a,b)=>s[a]-s[b]).slice(0,500))delete s[x];try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}
}
// The latest first, as groups with a full stop between them: the day, counted from 1970, then four characters for each question. most: characters in all
function pack(most=6500){
  const s=all(),days=new Map();let n=0;for(const i of Object.keys(s).sort((a,b)=>s[b]-s[a])){const d=Math.floor(s[i]/DAY);if((n+=days.has(d)?4:10)>most)break;if(!days.has(d))days.set(d,[]);days.get(d).push((+i).toString(36).padStart(4,'0'))}
  return[...days].map(([d,l])=>d.toString(36)+':'+l.join('')).join('.');
}
QZ.seen={all,add,pack};
}
