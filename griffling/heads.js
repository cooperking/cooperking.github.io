/* what a job has stuck to it in somebody's head. each one pulls off */
const CARRIES={
kitchen:['all of it,','including the oven,','before anybody sees it,','and keep it like that for ever'],
bathroom:['every inch,','including behind the loo,','before they get here'],
clothes:['every last sock,','and the ironing,','and catch up for good'],
clearout:['all of it,','in one go,','deciding about everything,','and buy storage boxes first'],
garden:['all of it,','while it’s dry,','and know what everything’s called'],
clean:['every room,','like nobody lives there,','before they get here'],
wardrobe:['in one afternoon,','trying everything on,','till it looks like a shop,','and never regret any of it'],
fridge:['every shelf,','including whatever that is,','without breathing in'],
car:['inside and out,','like a man who does it for a living,','before anybody needs a lift'],
repairs:['all of them,','with the right tools,','without making it worse,','or asking anybody'],
decorate:['dead straight,','first time,','with the right drill,','and no extra holes'],
cook:['from scratch,','that everybody likes,','without going to the shop,','or making a mess'],
papers:['all of it,','back to the beginning,','into a system,','with labels'],
admin:['in one sitting,','understanding every word,','without ringing to ask,','and get nothing wrong'],
taxreturn:['understand all of it,','find every receipt since April,','get nothing wrong,','tonight'],
will:['and get it exactly right,','without upsetting anybody,','or thinking about why you’d need one'],
switch:['to the best deal there is,','having read every word,','without being caught out'],
subs:['every single one,','work out how long it’s been,','and feel bad about the money'],
pension:['every one you’ve ever had,','in the right order,','and find out it isn’t enough'],
inbox:['down to nothing,','answering every one,','and saying sorry in each'],
parcel:['in the right box,','with proper tape,','and explain why it didn’t fit'],
exercise:['three times a week,','in the right shoes,','from now on,','where nobody can see you'],
learn:['from the very beginning,','in the right order,','before you’re allowed to enjoy it'],
fix:['on your own,','before anybody notices,','understanding why it happened,','without breaking anything else'],
talk:['ready for every question,','with slides,','and not go red'],
day:['hour by hour,','with nothing left out,','and then stick to it'],
event:['that everybody can come to,','and everybody enjoys,','and it doesn’t rain'],
funeral:['and say the right thing to everybody,','without crying,','or crying too little'],
breakup:['without hurting anybody,','and have an answer for everything'],
gentle:['all of it,','on your own,','and be all right about it'],
oven:['till it looks new,','without the smell,','and the glass as well'],
paint:['both coats,','all the way round,','without a drip'],
pay:['all of it,','and explain why it’s late,','to somebody cross'],
sheet:['and check every number,','twice,','before anybody opens it'],
newjob:['a better one,','that you’re completely right for,','without anybody finding out'],
revise:['all of it,','from the first page,','and remember everything'],
practise:['for an hour,','every day,','without the neighbours hearing'],
run:['the whole way,','without stopping,','or being seen'],
gym:['knowing how the machines work,','and looking as if you’ve been before'],
bake:['like the picture,','without a crack in it,','for people who can bake'],
dishes:['and the pans,','and dry them,','and put them all away'],
mend:['on your own,','without making it worse,','or buying the wrong part'],
vague:['all of it,','this weekend,','on your own'],
read:['every page,','and remember it,','and have something to say'],
money:['all of it,','in one go,','and explain yourself'],
decide:['and be certain,','and never wonder about the other one'],
language:['fluently,','before you say a word to anybody'],
hoover:['under everything,','and behind the sofa'],
sheets:['and turn the mattress,','and iron the pillowcases'],
sell:['for what you paid,','to somebody nice,','by tonight'],
send:['in a proper box,','today,','without queueing'],
little:['and everything else while you’re up'],
buy:['the best one there is,','having read all the reviews,','cheaper than anybody’s ever got it'],
shift:['all of it,','in one trip,','without asking for help'],
pack:['for every kind of weather,','and forget nothing']};
/* for a job it doesn't know: h hands, d desk, p people */
const CARRY_ANY={h:['all of it,','in one go,','before anybody sees it,','without asking for help'],d:['all of it,','understanding every word,','on your own,','and get nothing wrong'],p:['and say exactly the right thing,','and know what they’ll say back,','and be fine about it'],o:['all of it,','on your own,','without having to ask anybody,','and get it right first time']};
/* one more, by mood */
const CARRY_MOOD={fedup:['for people who won’t notice,','again,','because nobody else will,','with a smile,'],playful:['in a hat,','while being filmed,','blindfold,','to applause,'],restless:['sitting still,','once you’ve made a plan,','after reading up on it,'],curious:['which you already know all about,','the way everybody does it,','which takes all day,']};
/* the sorry version, for anything that's mostly words. {pulls off} and [gets filled in] */
const SCRIPTS={
callorg:'Hello. {Sorry to bother you,} {I’m sure you’re really busy,} {I should have rung about this weeks ago,} I’m ringing about [what it’s about]. {It’s probably my fault,} {if this is a bad time I can ring back}',
dentist:'Hello. {Sorry, I know it’s been ages,} {I’m really, really sorry,} {I’m probably not even on your books any more,} I’d like to book a check-up. {If that’s all right,} {sorry to be such a pain}',
doctor:'Hello. {It’s probably nothing,} {I don’t want to waste anybody’s time,} {I’m sure other people are much worse,} I’d like an appointment, please. It’s about [where, and how long]. {It can wait, honestly, it’s fine}',
booking:'Hello. I’d like to book [what, and roughly when], please. {Any time, I can move everything,} {I know it’s short notice,} {don’t worry if not}',
stop:'Hello. I’d like to cancel. {Sorry.} {It isn’t you.} {I’ve hardly used it,} {I suppose I could give it another month}',
person:'Hello, it’s me. {I can’t talk long,} {I know I should have rung,} {I’m not after anything,} {go on, tell me how awful I am,} How are you?',
friend:'Hello [name]. {Sorry,} {I’m so sorry,} {I know it’s been for ever,} {I’m the worst friend in the world,} I thought of you because [what made you think of them]. {You don’t have to answer this,} {I’ll explain everything one day}',
reply:'{Hi! So sorry for the delay,} {I’ve been meaning to get back to you,} {it’s been mad here,} [your answer, in one line] {Does that make sense?} {Happy to jump on a call,} {no worries at all if not,} {sorry again}',
sorry:'I’m sorry that I [what you did]. {But you have to understand,} {I was under a lot of pressure,} {and you did say,} {if you were offended,} {I’ve barely slept}',
tell:'{This is probably nothing,} {don’t be angry,} {I’ve been meaning to say for a while,} [the thing, in one line] {I might be wrong,} {forget I said anything}',
cards:'Dear [who], Happy birthday. {To someone special!} {Hope you have a lovely day!} {You’ve always been there for me.} [one thing only you know about them] {Don’t do anything I wouldn’t do!}',
essay:'{Since the dawn of time,} {in this essay I will discuss} {many important aspects of} [what you think, as you’d say it in the pub] {from a variety of perspectives,} {drawing on a range of sources}',
cv:'{Hard-working team player} {with a passion for excellence} {and a proven track record,} [one thing you did, with a number in it] {who thrives under pressure} {and also works well alone}',
write:'{It was only much later that they would understand,} {in a very real sense,} [the bit you already know] {or so it seemed,} {but more of that later}',
toast:'{For those of you who don’t know me,} {unaccustomed as I am,} [one story only you could tell] {I won’t embarrass them,} {anyway, that’s enough from me}'};
const CALLS=/^(callorg|dentist|doctor|booking|stop|person)$/;
/* these have something of their own to sort through first, so the pile comes straight up */
const PILE_FIRST=/^(taxreturn|will|switch|subs|pension|inbox|exercise|learn|talk|day|event|newjob|revise|practise|run|gym|vague|read|money|decide|language|buy|funeral|breakup|gentle|pay|sheet|bake|fix|send|little|hoover|toast)$/;
/* things that might be leaving. nothing in these gets eyes */
const LEAVING=/^(wardrobe|clothes|clearout|fridge|papers|sell|shift|subs)$/,LEAVING_T=/\b(clear(ing)? out|declutter\w*|get rid|throw (out|away)|sort (out )?(the |my |our )?(loft|attic|garage|shed|cupboards?|drawers?|books|toys|wardrobe|junk|boxes))\b/i;
const PILES={taxreturn:[['Your sign-in','and check it works today',5],['A job','the P60 has both the numbers',5],['Working for yourself','what came in, then what went out',20],['Being in a partnership','your share of it',10],['Renting somewhere out','the rent, then what it cost you',15],['Money from abroad','in pounds',10],['Money from a trust','from the form they sent you',5],['Selling something big','a second home, shares, a business',15],['Interest and dividends','the bank and the shares can tell you',5],['A pension coming in','before tax',5],['What you gave to charity','with Gift Aid',4],['Checking it and sending it','then what you owe, and by when',10]]};
/* what a piece says about itself. first dry, then garbled. never about the person */
const LINES={
photo:[['This much. The rest isn’t me.','You cut round me quite badly. I like it.','I came away easier than you’d think.'],['I am this much. Rest is not me.','You cut me wobbly. Good. Is my shape.','I was in big thing. Now I am small thing.','Now I have edge. I like edge.']],
gap:[['There was something here. Now there’s me.','I’m the space. I was under there all along.'],['I am gap. I like it here.','Thing was here. Now is me.','I am space. You make more of me?']],
sheet:[['I’m only one of them.','The others can wait. They’re paper.','You could have picked any of us.'],['I am one of them. You only need one.','Others are paper also. They wait.','You pick me. I was hoping.']],
num:[['You press me. You can hang up.','I’m only a number. Somebody’s on the other end.'],['I am number. You press me. You can hang up.','Somebody is on other end. They do this all day.']],
words:[['That’s what you meant.','It was under all that.','Shorter than you thought.'],['You take off all the sorry. Look. Is short.','I was long. Now I am true.','This is what you mean all along.']],
typed:[['I’m the first thing you’d touch. Go on, then.','Is that me? All right.'],['I am first thing. You touch me first.','Is that me? I am that.']],
half:[['Smaller. Fine by me.','I can go smaller than this.'],['I am half of me. Is still me.','Smaller. Good. I fit in hand.']],
anon:[['I don’t need to know. One minute of it, then look at me.'],['I do not need to know. You do one minute. I look away.']],
stuck:[['Stuck. I’m staying there.','That’s up. Nobody can take it down but you.','The day started at nothing, so all of it’s extra.'],['I am on page now. I live here.','Is done. I hold still.','Day was empty. Now there is me.']],
later:[['I’ll be on the first page. I won’t shout.'],['I wait on first page. I do not shout.']],
nap:[['I was resting my eyes.','Still here. Flatter.'],['I was not asleep. I was flat.','I dream of nothing. Was very good.']],
time:[['That’s the time. You seem to be in the middle of something.','Time’s up, if you believe in that.'],['Time is finish. Job is finish? These are different.','Number went to nothing. You did not.']],
two:[['There’s two of us now. One trip.'],['We are two. You go one time.']]};
const HELLO=[['What is it?','Put it on me.','Go on. I’m only paper.'],['I am blank. You tell me what I am.','Is there something? You can say. Or not say.','I am nothing yet. Put job on me.']];
/* three sizes smaller than any piece of writing */
const SMALLER=['Only the first minute of it','Only go and stand next to it','Only stand up'];
