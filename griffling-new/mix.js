/* what sort of thing each kind of job is: h done with hands, d done at a desk, p done with people, o done out of the house */
const SORT={h:'wardrobe repairs kitchen bathroom clothes clearout garden cook clean dishes oven fridge paint decorate little bake car pack mend hoover cards sheets',d:'will switch subs papers taxreturn inbox pension essay gentle fix reply admin write trip learn buy stop newjob revise practise language vague read money decide cv pay sheet sell event any',p:'friend dentist doctor breakup talk callorg booking person sorry tell toast call',o:'send shift run gym funeral exercise parcel'};
/* things to blend a job with: [picture, name, what the job is now, something to try, sorts, minutes] */
const BLEND=[
['🎥','a film camera','It’s a nature documentary, and you’re the animal.','Narrate the next five minutes in a whisper','hdo',5],
['💎','a diamond','It’s a heist. The guard’s back in six minutes.','Take the most valuable bit first and get out','hdo',6],
['🎲','a dice','It’s a board game, and it’s your turn.','Pick a number up to six without thinking. Do that many bits of it','hdo',6],
['📻','a radio','It’s going out live, with commentary.','Commentate on yourself for three minutes','hdo',3],
['🔦','a torch','There’s been a power cut.','Do the next bit by torchlight','h',5],
['🎩','a top hat','It’s a magic trick.','Make one bit of it disappear and see who notices','hdpo',3],
['👻','a ghost','It’s haunted by whoever did it last.','Find one thing they left behind','hd',3],
['🐌','a snail','A snail’s doing it.','Do one bit at a quarter of the speed. What turns up?','hdo',4],
['🏆','a trophy','There’s a world record for this.','Guess what it is, then set your own','hdo',5],
['🔨','a hammer','It’s being auctioned, a bit at a time.','Work out which bit you’d pay to get rid of','hdp',2],
['🧸','a teddy bear','A five-year-old wants to know why.','Answer “why?” five times, out loud','hdp',2],
['👽','an alien','Somebody from another planet is taking notes.','Write down what they’d think it was for','hdpo',2],
['🗺️','a map','It’s a treasure map, with the X missing.','Draw it as a map and put the X on','hd',4],
['🎸','a guitar','It’s got a rhythm.','Find a song that goes at its speed and keep up','hdo',4],
['🧪','a test tube','It’s an experiment, so it’s allowed to fail.','Say what’ll go wrong, then see if you’re right','hdpo',5],
['🔍','a magnifying glass','Something in it doesn’t belong.','Find the odd one out','hd',3],
['🎭','a mask','Somebody very calm is playing the part of you.','Do the next bit as them','hdpo',4],
['📸','a camera','It’s for a magazine, and only the photo matters.','Make one corner of it fit to print','h',5],
['🍼','a baby’s bottle','There’s a baby asleep in the next room.','Do it without making a sound','h',5],
['🧳','a suitcase','You’re off for a year in the morning.','Do the one bit you’d want done before you went','hdp',5],
['🧩','a jigsaw piece','It’s a jigsaw with no picture on the box.','Do the edges first. Work out what the edges are','hd',5],
['🎯','a dartboard','You only get three goes.','Choose your three, and don’t take a fourth','hdpo',5],
['🐕','a dog','A dog would do this in another order.','Do it in the order a dog would','ho',5],
['🏺','an old pot','It’s the year 2127 and this is in a museum.','Write the label for it','hdp',2],
['🧵','some thread','One thread is holding the whole thing together.','Find it and give it a pull','hd',3],
['🕰️','a clock','It’s 1974.','Do it with nothing that plugs in','hd',5],
['👑','a crown','You’re two people, and one of you’s in charge.','Give yourself an order out loud and see if you agree','hdpo',2],
['🧭','a compass','Nobody’s ever been in from this side.','Start from the side you never start from','hdo',4],
['🎤','a microphone','There’s an interview afterwards.','Work out the one question you hope they don’t ask','dp',2],
['📦','a box','It came flat-packed, with one piece missing.','Work out which piece','hd',3],
['🦜','a parrot','A parrot’s been listening.','Say the main part of it in five words it could learn','dp',2],
['💌','a postcard','It’s got to fit on a postcard.','Write the whole thing on one','dp',4],
['🎁','a present','It’s a present for somebody.','Decide who, and change one thing about it for them','hdp',4],
['🧗','a climber','There’s a hard way up, and some people do it for fun.','Do one bit the hard way','hdo',5],
['🤹','a juggler','One of your hands is busy.','Do the next bit with the other one','ho',4],
['🎬','a clapperboard','They’re filming the last scene first.','Do the ending, then work out how you got there','hdp',5],
['🦉','an owl','It’s three in the morning and you’re wide awake.','Do the quietest bit of it','hd',5],
['🚂','a train','The train goes in nine minutes.','See how much of it fits into nine','hdo',9],
['🧂','some salt','It’s nearly right. It wants one thing more.','Add something nobody asked for','hdp',3],
['🪞','a mirror','Your twin’s doing it too, and wants to win.','Work out what they’d do first, and do something else','hdpo',3],
['🎈','a balloon','It weighs nothing at all.','Do it as though it’s already gone well','dpo',4],
['🃏','a playing card','One card in the pack is the joker.','Swap one bit of it for something silly that still works','hdp',4],
['🐝','a bee','There are forty of you, and you each do one thing.','Be one bee. Do your one thing, very fast','hdo',2],
['☔','an umbrella','It’s coming down in sheets outside, and you’re stuck with it.','Look out of the window for a minute, then do the nearest bit','hd',3]];
/* what comes away when the job is torn: [what it's done without, sorts] */
const WITHOUT=[['finishing it','hdo'],['doing it properly','hdo'],['looking anything up','hdp'],['your phone','hdo'],['making a sound','h'],['your best hand','h'],['the big light','h'],['sitting down','hdp'],['telling anybody','hdo'],['the bit everybody starts with','hdpo'],['the letter E','d'],['saying sorry','p'],['the first thing you were going to say','p'],['planning it','hdpo'],['looking at the time','hdo'],['the things you’d normally use','h'],['an ending','d'],['small talk','p'],['going the usual way','o'],['being any good at it','hdo'],['the boring bit','hdo'],['a reason','hdo'],['any adjectives','dp'],['the explanation','p'],['putting anything down','h'],['going back over it','hd']];
/* how long it lasts when it's folded small: [the time it takes, minutes] */
const TIMES=[['one song lasts',4],['a kettle takes to boil',3],['an egg takes to boil',6],['toast takes',3],['it takes to hum the national anthem',1],['the adverts last',4],['a bath takes to run',10],['tea takes to go cold',12],['the headlines last',3],['somebody takes to park',2],['a lift takes to come',1],['it takes to eat a biscuit, slowly',2]];
/* what comes of shaking it, and of turning it over: [what's happened, something to try, minutes] */
const SHAKEN=[['The labels have all come off.','Call it something else, and do what that would need',3],['The middle’s come loose.','Start in the middle and work out',5],['Something in it’s rattling.','Find the loose bit and do only that',4],['The easy part was hidden under the hard part.','Do thirty seconds of the hard part and see what’s under it',1],['The beginning’s fallen off.','Carry on as if somebody else had already started it',5],['Today and tomorrow have swapped.','Do tomorrow’s bit now',5],['A piece has come off in your hand.','Do the smallest piece you can see',2],['The rules have dropped out.','Break the one you always keep',4],['It only comes in sevens now.','Seven things, or seven minutes. You choose',7],['The names have got mixed up.','Do it as whoever does this best',4]];
const TURNED=[['It starts with the clearing up.','Do the clearing up first',4],['Nobody’s ever looked at the bottom of it.','Look underneath, whatever that is here',2],['The end’s at the front now.','Do the last bit first and see what it needs',5],['The dull part’s on top.','Do the dullest part as if it’s what everybody came for',4],['It’s the wrong way up and it still works, mostly.','Do it in the wrong order on purpose',5],['From this side it’s somebody else’s job.','Work out whose, and what they’d want from you',3],['The back was never meant to be seen.','Go and look at the back',2],['You can see how it was put together.','Undo one bit of it and do it again better',5]];
/* what the character says when something's done to it: dry, then garbled */
const REACT={
cut:[['Two halves. They don’t agree about anything. Pick one.','That went straight through. Which half do you want?','There’s two of it now. You only need one.','Clean cut. One side’s always easier.'],['Now is two of me. You pick.','Left half and right half do not talk. Choose.','Snip. Which one is still me?','I am in two minds. Take one.']],
tear:[['That bit’s come off. Do it without.','Half of it’s gone. It’ll have to manage.','That was holding something up. Not any more.','Gone. See if it still works.'],['Hey. I was using that.','Piece is gone. We do it without.','You rip it. Now it must live so.','Is less of me. Still works?']],
fold:[['Folded small. It only lasts that long now.','That’s the whole thing, in half the room.','It fits in a pocket now. So does the time.','Crease it well. That’s all the time it gets.'],['I am folded. Is only short now.','Small me. Small time.','You fold me, I get quick.','No room in here. Go fast.']],
many:[['Four of them. They’ve each noticed something.','They’ve started multiplying. Ask one.','Any of these would do. They’re very keen.','It’s a crowd. Each one’s looking at something else.'],['Is four of me. All see different thing.','Too many me. Pick one who looks clever.','We do not agree. You choose.','Me, me, me, and him.']],
down:[['You’re very close. There’s only one bit from here.','I can see what you’ve been walking past.','That’s far enough in. It’s all detail.','Up close it’s mostly one thing.'],['Too close. What is that spot?','Now you see only one bit. Good bit.','Hello. Is big eye.','From here is no job. Is only crumb.']],
up:[['It’s a long way off now. It looks smaller.','Good throw. You can see all of it from here.','From up here it’s one thing, not twenty.','It’s gone over the fence. Look at the size of it.'],['I am far. Is small, this job.','Wheee. Now you see whole of it.','From here I look easy.','You throw me. I see my house.']],
turn:[['It’s upside down. So’s the order.','Other way up. Start from what was the end.','The bottom’s on top. Nobody’s dusted it.','That’s how it looks to everybody else.'],['Is wrong way up. Start at end.','All my things fall out. Good things.','Now my feet are first.','World is upside down. Or me.']],
shake:[['It’s all landed somewhere else.','Something’s come loose in there.','That’s mixed it up. Some of it’s improved.','It was in order. It wasn’t a good order.'],['All is in wrong order. Good.','My insides are now outside.','I am dizzy. Is new idea.','Stop. No, again. No, stop.']],
blend:[['They’ve got stuck together. They suit each other.','That’s two things in one. Neither was asked.','It’s half that now. It changes things.','They’ve never met. Look at them.'],['We are one thing now.','I have new bottom half.','Who am I? Is better.','He is in me. I am in him.']],
bring:[['You left it alone, and somebody’s turned up.','There’s somebody here. They’ve got views.','It’s got company. That changes things.','Nobody invited them. They’ve come anyway.'],['You wait, and somebody comes. Who is this?','He just walked in. We be polite.','Now somebody is looking.','I do not know him. He knows me.']]};
/* the tricks, for the page that shows them: [way, name, how, what it does to a job] */
const TRICKS=[['cut','Cut','Draw a line right through it','Two halves, such as the part you know and the part you don’t.'],['tear','Tear','Take hold and pull','Something comes off, and you see what it was for.'],['fold','Fold','Push one edge over','Two parts of it touch, so you can compare them.'],['many','Copy','Tap it four times','Four things to find out. Pick the one you’d like to know.'],['down','Go close','Press and hold','One detail, and what’s true about it.'],['up','Throw','Flick it away','What it’s part of, and who it’s for.'],['turn','Turn over','Drag round it in a circle','How it looks from the other side.'],['shake','Shake','Rub it back and forth, fast','What you expected falls out.'],['blend','Blend','Drag something onto it','Another way of asking about it.'],['bring','Leave it','Don’t touch it','Somebody who knows about it turns up.']];
/* what's true about each kind of job, and how to see it for yourself: [the fact, what to do, minutes] */
const FACTS={
funeral:[['Queen Victoria wore black for forty years after Albert died.','Work out what they’d have wanted people to wear',2],['Somebody chose every word and every song.','Listen for the bit that’s most like them',5],['Everybody there knew a different version of them.','Find out one thing about them you didn’t know',5]],
breakup:[['There’s one sentence in it. The rest is explaining.','Find the sentence and say it out loud, once',2],['You’ve probably already told somebody else.','Write down the words you used with them',3]],
gentle:[['Most of it was written for everybody at once.','Find the one line that’s about yours',3],['Somebody deals with this every day.','Ask them what people usually forget',5]],
kitchen:[['The film on top of the cupboards is cooking oil that’s set, the way varnish does.','Touch some, then see if hot soapy water lifts it or only moves it about',3],['Limescale is chalk. The water dissolved it out of rock on its way to you.','Put a drop of vinegar on some and watch',2]],
bathroom:[['Soap scum isn’t soap. It’s what soap turns into when it meets the chalk in hard water.','Find where it’s thickest and work out which way the water runs',3],['The pink stuff round a plughole is usually bacteria, not mould.','See if you’ve got any, and where it likes to live',2]],
clothes:[['Fluff is your clothes, wearing out.','Look in the filter and see which colour’s losing',2],['Jeans fade wherever you bend.','Look at your oldest pair and see what they say about how you sit',2]],
clearout:[['People put a higher price on a thing as soon as it’s theirs. It’s been tested, with mugs.','Pick one thing and ask what you’d pay for it today',2],['It’s in layers, like soil. The newest is usually on top.','Go straight down in one place and see how far back you get',5]],
garden:[['Daisies and dandelions grow flat in a lawn, so the mower goes over them.','Compare one in the grass with one in a border',3],['A handful of soil has more living things in it than there are people.','Lift one spadeful and see how many you can find',4]],
fix:[['A rocket blew up in 1996 because a number was too big for the space it was put in.','Find the place where yours is handed something it didn’t expect',5],['It does what it says. What it says and what you think it says aren’t the same.','Write down what you think one part does, then read what it does',5]],
talk:[['People remember the beginning and the end best.','Look at what’s first and last in yours',2],['The Gettysburg Address took about two minutes. The man before Lincoln spoke for two hours.','Find the two minutes in yours',5]],
reply:[['People think their tone comes across in an email far more often than it does. It’s been tested.','Read theirs again as if it’s friendly. Does it still say the same thing?',1],['What they’ve asked and what they need to know may not be the same.','Write down what they’ll do with your answer',2]],
tax:[['The tax year starts on 6 April because of eleven days that were dropped from the calendar in 1752.','Find one more thing on it that’s only there because of history',4]],
admin:[['There’s a reason behind each box, and some of the reasons are old.','Find the strangest box and look up why it’s there',4]],
write:[['Forty-seven endings survive for A Farewell to Arms.','Write a second ending and see which is truer',5],['There’s a word in it you’ve used far more than you think.','Guess which, then search and count',3]],
event:[['Talk tends to split in two once there are more than four people in it.','Work out who’ll end up talking to whom',4],['People judge a day mostly by its best moment and how it ended.','Look at how yours ends',3]],
trip:[['Old street names say what used to be there.','Look at the map and find one you can explain',4],['A lot of the pleasure of a holiday is beforehand.','Find one thing there to look forward to that costs nothing',5]],
learn:[['Being tested on it teaches you more than reading it again.','Write down everything you know about it, then see what’s missing',5],['Coming back to it tomorrow beats another hour today.','Find the bit you’ve already half forgotten',3]],
cook:[['An onion makes you cry to stop things eating it.','Leave the root on till last and see if it’s any kinder',4],['Browning isn’t burning. It’s hundreds of new flavours being made.','Let one thing go a little browner than usual and taste the difference',8]],
callorg:[['Whoever answers can usually see what was written down last time.','Ask them what your notes say',5],['The menu was written to get rid of you before you reach anybody.','Find out which choice gets to a person quickest',5]],
clean:[['House dust is mostly bits of cloth, soil and skin.','Hold a light low along a shelf and see where it settles',2],['It gets untidy in the same places every time.','Find one of them and work out why there',3]],
dishes:[['One end of the soap holds on to grease and the other holds on to water.','Put one drop in a greasy pan of water and watch',2],['Egg and porridge set harder in hot water.','Try one in cold and see',3]],
oven:[['It isn’t dirt. It’s fat and sugar that’s been cooked into something like varnish.','Push at one bit with an old card and see how it comes away',3]],
fridge:[['“Use by” is about safety. “Best before” is only about how nice it is.','See which one’s on the things you were going to throw out',4],['The door’s the warmest part of it.','See what’s living there that shouldn’t be',2]],
paint:[['Paint goes on hardening for weeks after it’s dry.','Find a chip and see how many colours there have been',2]],
decorate:[['Hardly any wall is straight. Skirting board hides it.','Hold something flat against one and see how bent yours is',3]],
sell:[['What you call it and what people search for may be different.','Try three names and see which has the most for sale',4],['What things sell for isn’t what people ask for them.','Look at what some actually sold for. How far apart are they?',3]],
send:[['A postcode gets it to about fifteen doors.','Look up which ones share yours',2]],
booking:[['They know which days are always empty.','Ask them when it’s quietest, and why',3]],
person:[['People are nearly always more pleased to hear from you than you expect. It’s been tested.','Guess what you’ll end up talking about, then see',5],['They know something about you that you’ve forgotten.','Ask them for it',5]],
little:[['People are bad at guessing how long things take, even things they do every week.','Write down your guess, then time it',3]],
buy:[['The three-star reviews are by people who’ve thought about it.','Read only those and see what keeps coming up',5]],
shift:[['A lot of what won’t go through a door goes through stood on end and turned.','Measure the door and the thing',3]],
stop:[['It’s often harder to leave than to join, and that’s on purpose.','Count the pages it takes to get out',5]],
newjob:[['An advert mixes up what they need with what they’d like.','Underline only the needs and see how many you’ve got',4]],
revise:[['Getting it wrong and then being put right makes it stick.','Answer one you don’t know, then look',3]],
practise:[['Your hands go on learning it overnight.','Play the hard bit now, and again tomorrow, and compare',5],['The slip’s always in the same place because you’ve practised the slip.','Find the note just before it goes wrong',4]],
language:[['More than half of English came from French and Latin.','Find three words in it you already know in disguise',4]],
run:[['The start feels hard because your body’s still changing over.','Notice which minute it gets easier',12],['Breathing tends to fall into step with your feet.','Count how many steps you take to a breath',10]],
gym:[['Most of what you gain in the first few weeks is in your nerves, not your muscles.','Do one thing slowly and feel which part’s doing the work',10]],
bake:[['Most baking powder works twice: once when it’s wet, and again when it’s hot.','Watch through the oven door for the second time',5]],
car:[['The fine scratches in the paint mostly come from washing it.','Hold a light low over the bonnet and see the circles',2]],
pack:[['There was something last time that you never took out of the bag.','Work out what it was, and leave it',2]],
mend:[['The screws are often under a sticker or a rubber foot.','See if you can find how it opens',4]],
vague:[['Something unfinished nags less once you’ve written down what comes next.','Do that for one of them and see if it goes quiet',3]],
read:[['Somebody chose every word in it over another one.','Read until you find one you’d have changed',10]],
money:[['People tend to spend more by card than in cash.','Find the payments you don’t remember making',5]],
decide:[['In the long run people mostly regret what they didn’t do.','Write down which one you’d wonder about',3]],
hoover:[['Most of the dirt comes in on shoes.','See how much comes up by the door compared with the middle',4]],
cv:[['One study timed the first look at a CV at about seven seconds.','Look at yours for seven, look away, and write down what you saw',2]],
cards:[['People notice that you wrote far more than how well you wrote it.','Write down one particular thing, badly',4]],
pay:[['The reference is how it finds you.','Put this bill next to last year’s and see what’s changed',4]],
sheet:[['Most big spreadsheets have a mistake in them. It’s been studied.','See if you can find the one in yours',5]]};
/* ready-made looks that are about the job itself, and not a game */
const PLAIN_='kitchen.cut bathroom.down bathroom.many clothes.down clearout.down clearout.tear clearout.up clearout.cut garden.up garden.fold garden.cut fix.cut fix.fold fix.tear talk.up talk.fold reply.down admin.cut write.down write.tear write.up event.up event.tear trip.down learn.cut learn.tear learn.fold callorg.cut clean.many clean.fold dishes.down dishes.cut oven.fold fridge.down fridge.tear paint.cut decorate.fold decorate.down sell.bring buy.tear buy.many shift.down shift.cut stop.down stop.fold sorry.cut sorry.down sorry.bring tell.cut tell.fold tell.bring newjob.tear newjob.down revise.cut revise.tear practise.fold run.bring run.tear gym.tear car.cut pack.tear mend.down mend.fold vague.up read.tear money.down money.many money.cut decide.fold decide.tear cv.tear cv.bring cv.down cards.many pay.down pay.fold sheet.down sheet.cut sheet.bring toast.down toast.tear toast.fold'.split(' ');
/* ways of asking about any job: [picture, name, what there is to find, how to find it, sorts, minutes] */
const WONDER=[
['🕰️','a clock','Part of it’s much older than the rest.','Find the oldest part and work out its age','d',3,'How old it is'],
['📏','a ruler','Nobody’s ever counted it.','Guess how many, or how long, then check','hdpo',4,'How many'],
['⚙️','a cog','There’s one part of it you couldn’t explain to anybody.','Pick a part you couldn’t explain and find out how it works','hd',5,'How it works'],
['👤','somebody','Somebody decided it should be like this.','Work out who decided it, and what they were after','hdp',3,'Who decided'],
['🔍','a magnifying glass','You’ve stopped seeing some of it.','Look at one bit for a whole minute before you touch it','hd',1,'A closer look'],
['♻️','some arrows','It’s been like this before.','Work out what always happens just before','hdp',3,'What came before'],
['🧪','a test tube','You think you know how it’ll go.','Write down what’ll happen, then see','hdpo',5,'What’ll happen'],
['🧗','a climber','One part’s harder than all the rest.','Find out exactly what makes it hard','hdpo',4,'The hardest part'],
['⭐','a star','Somebody does this really well.','Find one thing they do that you don’t','hdpo',5,'Who’s good at it'],
['🧭','a compass','It came from somewhere.','Follow one piece of it back to where it started','d',4,'Where it came from'],
['📬','a letterbox','Somebody gets this after you.','Work out the first thing they’ll look at','dpo',3,'Who gets it'],
['🎯','a target','Only part of it makes any difference.','Find the part that would be missed','hdp',3,'What counts'],
['💡','a light bulb','Something’s different since last time.','Find out what, before you start','hdpo',2,'What’s changed'],
['🧩','a jigsaw piece','There’s something it doesn’t tell you.','Write down the question, then spend five minutes on the answer','dp',6,'The question'],
['🧵','some thread','One thing’s holding the rest up.','Find what everything else is waiting for','hdp',3,'What’s in the way'],
['🗺️','a map','You’ve never seen all of it at once.','Draw it, roughly, and see what you left off','d',4,'All of it']];
/* cut: two real halves. [the halves, one side, the other] */
const HALVES=[['There’s the half you know how to do, and the half you’d have to find out about.','Do a bit of the half you know','Find out one thing about the other half','hdpo'],['There’s the part that’s the same every time, and the part that isn’t.','Do the part that’s always the same','Look at what’s different this time','hdpo'],['There’s the part people see, and the part only you know about.','Do the part people see','Look at the part only you know about','hdp'],['There’s what you’ve got, and what you’re waiting for.','Use what you’ve got','Chase one thing you’re waiting for','hdp'],['There’s the thinking, and there’s the doing.','Do something that needs no thought','Settle one question','hdp']];
const FOLDS=[['The first bit and the last bit, side by side.','Compare the first bit with the last bit','hd',3],['The oldest part’s next to the newest part.','Compare the oldest part with the newest. What’s got better?','hd',3],['How you do it, next to how somebody else does it.','Find the one thing you do differently','hdpo',4],['What you meant to do, next to what you did.','Find where what you did stopped being what you meant','dp',4],['What it’s for, next to what you’ve been doing.','Compare what it’s for with what you’ve been doing','hdp',3],['How long it takes, next to how long you think it takes.','Guess, then time five minutes’ worth','hdo',5]];
const SIDES=[['Somebody’s on the other end of this.','Look at it as the person who gets it. What do they see first?','dpo',3],['The back’s where you can see how it’s made.','Look at the back of one part of it','h',2],['The end’s at the front now.','Start from what finished looks like, and work back one step','hdpo',3],['From here you’re the person who made it.','Work out which part they were proudest of','hd',2],['Underneath is the part nobody bothered with.','See what they didn’t think you’d look at','hd',2]];
const LOOSE=[['What you expected has fallen out.','Say what you think you’ll find, then look','hd',3],['The usual order’s gone.','Do two bits the other way round and see what depended on what','hdo',5],['Something’s come loose in there.','Find the bit that’s been bothering you, and look at why','hdp',3],['The reasons have come away from the habits.','Find one thing you always do and ask if it’s needed','hdpo',3]];
const AFAR=[['From here you can see what it’s part of.','Work out what would stop if nobody ever did this','hdpo',2],['A lot of people have done this before you.','Find out how it was done fifty years ago','hd',5],['From out here you can see its edge.','Decide exactly where it stops','dp',2]];
const WHO=[['Somebody does this for a living, and still likes it.','Find out what they look at first','hdo',5],['Somebody who’s never done it is watching.','Explain the one bit they’d get wrong','hdpo',2],['Whoever did it last is here.','Work out what they did differently','hd',3],['The one person who’ll notice has come in.','Work out what they’ll notice','hdpo',2]];
/* torn: part of it has come off. what you see, what to do, which sorts of job, minutes */
const TORN=[['The bit that came off is the bit you only do because you always have.','Do it once without that, and see who notices','hdo',5],['Half of this was never asked for.','Find the bit nobody asked for and drop it','dp',3],['It’s come apart where two jobs were stuck together.','Work out which one you actually need today','hdpo',2],['What’s left is the part that matters.','Say what the smallest finished version looks like','hdpo',2],['Torn off: getting it right first time.','Do a rough one on purpose and look at what’s wrong with it','hd',5],['The reason’s come away.','Say what goes wrong if this never happens','hdpo',2],['The opening’s gone. There’s only the point left.','Say the point first and see what you still need','dp',2],['Torn off: the bit that depends on somebody else.','Do only what’s yours','hdpo',5],['Torn off: the nice-to-have.','Name the one thing it can’t do without','hdo',2]];
/* what's done to something that's already been done to: added on to what you were going to do. which sorts of job, minutes more. cut is in pairs */
const ONTO={
cut:[['Do only enough to see what’s there','Do all of it, and say first what you expect','hdpo'],['Stop at the first surprise','Keep on until there’s nothing new in it','hdpo'],['Do the quick half','Do the awkward half','hdpo'],['Do the part you can do from memory','Do the part you’d have to check','hdpo']],
tear:[['Do it without looking anything up','hdpo',0],['Do it without planning it','hdpo',0],['Leave out the part you’re surest of','hdpo',0],['Don’t finish it. Stop in the middle and see what you want to know','hdo',0],['Do it without writing anything down','hp',0],['Do it without explaining yourself','dp',0],['Do it without what you’d normally use','h',0]],
fold:[['Do it twice, and see what you do differently','hdo',3],['Then do the same to the part next to it, and compare them','hdo',3],['Do it in half the time, and see what you leave out','hdpo',0],['Put what you expected next to what you found','hdpo',1],['Do the first bit and the last bit, and leave the middle','hd',0]],
many:[['Say the answer first, then check','hdpo',1],['Start from the end of it','hdpo',0],['Do it slowly enough to notice something','hdo',2],['Write down one thing that surprises you','hdpo',1],['Do the strangest part of it first','hdo',0],['Keep count of something as you go','hdo',0],['Find the word for it','hdp',1],['Do it the way somebody else would','hdpo',0]],
down:[['Do only the first minute of it. What did you notice?','hdpo',0],['Pick one small part of that, and do only that part','hdpo',0],['Get closer than you normally would','hd',0],['Find the exact point where it changes','hd',1]],
up:[['Then say what it tells you about the rest','hdpo',1],['Work out where else the same thing’s true','hdpo',2],['Say why anybody would want to know that','dpo',1],['Then say what you’d do if there were a hundred of them','hd',1]],
turn:[['Start from the answer. Say what you think it’ll be, then try to prove yourself wrong','hdpo',1],['Begin at the end and work back','hdo',0],['Look for where it isn’t true','hdpo',1],['Find out the opposite as well','hdpo',2]],
shake:[['Do the last part of it first','hdo',0],['Swap one thing in it for something you’ve not tried','hdpo',1],['Start somewhere in the middle','hdo',0],['Change one thing and see what else changes','hd',2]],
bring:[['Then tell somebody in one sentence','hdpo',1],['Ask somebody to guess the answer before you look','hdpo',1],['Do it as if you’ll be asked about it','hdpo',0],['Find out who already knows, and ask them one thing','dpo',3]]};
