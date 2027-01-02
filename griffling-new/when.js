/* when a line makes sense. a line that isn't here can come up for any job of its sort.
   k: the kinds of job it suits. yes, no: what the job has to say, or mustn't. from, to: the hours it suits. on: what it has to be added to */
const WHEN=(()=>{
const TIDY='clearout clean clothes kitchen bathroom little pack garden car',LOTS='clearout clothes dishes inbox papers clean garden kitchen cards subs pack hoover',WRITING='essay write cv event sell',FINDS=/^(find out|work out|guess|compare|look up|ask|see (whether|if|how|what|which)|check (whether|if))\b/i,OUT=/\b(lawn|garden|hedge|car|garage|shed|fence|patio|gutters?|bins?|bulb)\b/i,TRIP=/\b(holiday|trip|flights?|hotel|essay|dissertation|thesis|coursework|report)\b/i,ACARD=/\b(a|the|his|her|their|\w+[’']s)( \w+)? card\b/i,RISKY=/\b(knife|knives|glass|saw|drill|screws?|ladder|bulb|plug|socket|wir(e|ing)|iron|oven|hob|hedge|chop|cut|sign|signature|medicine|tablets?)\b/i,AWAY=/\b(to|in|for) [A-Z][a-z]+/;
return {
/* blends */
'Do it in the order a dog would':{k:'clearout clean garden kitchen hoover pack car little',no:RISKY},
'Write the label for it':{k:'clearout sell wardrobe'},
'Do it with nothing that plugs in':{k:'cook bake garden cards write clean dishes mend pack',no:/\b(hoover|vacuum|oven|laptop|online|email|print)\b/i},
'Give yourself an order out loud and see if you agree':{k:'little clean dishes hoover run exercise gym clothes car',no:RISKY},
'Work out what they’d do first, and do something else':{k:'clean clearout dishes revise practise garden hoover pack decorate'},
'Swap one bit of it for something silly that still works':{k:'cook bake cards event toast write',no:TRIP},
'Be one bee. Do your one thing, very fast':{k:'clearout clean garden inbox papers kitchen pack hoover'},
'Add something nobody asked for':{k:'cook bake cards event toast write decorate',no:TRIP},
'Do the quietest bit of it':{k:TIDY+' papers inbox write essay',no:OUT,from:21,to:6},
'Do it without making a sound':{k:TIDY+' dishes papers',no:/\b(hoover|vacuum|drill|mow|strim|bulb)\w*/i,from:20,to:9},
'Make one bit of it disappear and see who notices':{k:'clearout clean clothes papers inbox subs kitchen'},
'Look out of the window for a minute, then do the nearest bit':{k:'essay revise write papers inbox read cv taxreturn',from:8,to:16},
'Say the main part of it in five words it could learn':{k:'essay cv write toast talk newjob'},
'Work out which piece':{k:'repairs mend essay papers event sheet taxreturn'},
'Find it and give it a pull':{k:'essay event inbox papers vague clearout newjob'},
'Do one bit the hard way':{k:'exercise run gym practise revise language cook bake'},
'Do the next bit with the other one':{k:'dishes clean hoover little clothes kitchen bathroom',no:RISKY},
'Decide who, and change one thing about it for them':{k:'cards cook bake write toast buy event decorate sheet',no:TRIP},
/* torn off */
'the letter E':{k:'write essay'},
'any adjectives':{k:WRITING+' reply',no:/\b(holiday|trip|flights?|hotel)\b/i},
'saying sorry':{k:'reply callorg booking dentist doctor tell talk',no:/\b(sorry|apolog|funeral|condolence)/i},
'an ending':{k:'write essay'},
'looking at the time':{k:'garden clearout practise write essay decorate read',no:/\b(deadline|due|by (mon|tue|wed|thu|fri|sat|sun|tomorrow|tonight)|before)\b/i},
'putting anything down':{k:'clearout clean clothes kitchen pack little',no:RISKY},
'going the usual way':{k:'run exercise parcel send gym'},
'the big light':{k:TIDY+' dishes',no:OUT,from:17,to:7},
/* shaken and turned over */
'Call it something else, and do what that would need':{k:'clearout vague clean papers'},
'Seven things, or seven minutes. You choose':{k:LOTS,no:ACARD},
'Do it as whoever does this best':{k:'cook bake paint decorate garden practise toast essay clean write gym run'},
'Do tomorrow’s bit now':{k:'essay revise newjob decorate paint pack event cv garden practise language learn',no:/\b(lawn|mow)\b/i},
'Break the one you always keep':{k:'cook essay garden clean dishes hoover run write',no:RISKY},
'Do it in the wrong order on purpose':{k:'clean clearout inbox hoover dishes kitchen bathroom papers garden'},
/* added on */
'Find the word for it':{k:'language write garden essay',on:/^(look at|listen|watch|find|say)\b/i},
'Say why anybody would want to know that':{k:'essay write revise learn read talk toast newjob',on:FINDS},
'Work out where else the same thing’s true':{k:'essay revise learn read language practise money',on:FINDS},
'Find out the opposite as well':{on:/^(find|guess|work out|ask|say)\b.*\b(most|least|oldest|newest|best|worst|biggest|smallest|easiest|hardest|longest|shortest|dearest|cheapest)\b/i},
'Then say what you’d do if there were a hundred of them':{k:'inbox clothes clearout dishes papers subs cards reply sell repairs mend',on:/^(?!.*(each|the|next to) one).*\bone\b(?! (minute|song|breath|sentence|place|time|go|line|decision|thing you))/i},
'Keep count of something as you go':{k:LOTS+' run exercise gym',no:ACARD},
/* looks */
'Sort it by smell instead of by sight':{yes:/\b(wash|washing|laundry|dirty|smell)/i,no:/\b(iron|fold|put (it |the )?.*away|up)\b/i},
'Write a word in the carpet, then hoover it out':{no:/\b(tiles?|lino|wood(en)?|hard|laminate|car)\b/i},
'Paint a word on it, then paint over the word':{yes:/\b(wall|room|fence|shed|ceiling|hall|bedroom|kitchen|bathroom|landing|lounge)/i},
'Open the diary with your eyes shut and point':{no:/\b(mot|urgent|by|before|this week|today|tomorrow)\b/i},
'Ring, and give the music a mark out of ten':{from:9,to:17,week:1},
'Ring and find out who’s at the other end':{from:9,to:17,week:1},
'Do it with your other hand':{no:RISKY},
'Hold it, guess the weight, then weigh it':{yes:/\b(parcel|package|box|return)/i},
'Write its advert as if it’s a rescue dog':{yes:/\b(sell|give away|sofa|table|chair|bed|wardrobe|desk|bike|cot|piano|advert)\b/i,no:/\b(paint|rubbish|batter|chemical)/i},
'Read one for a job you’d never do, and steal a line':{no:/\b(interview|start|first day)\b/i},
'Find a station you’d never choose and wash until it annoys you':{from:7,to:22},
'Shut your eyes and pick a tab. How disappointed are you?':{no:AWAY}
}})();
