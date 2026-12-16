(()=>{
'use strict';
const $=id=>document.getElementById(id);
const SITE='https://funclass.games';
/* the browser keeps the board look and your words; where it can't (a private window), they live until the page closes */
const MEM={};const ls={get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}return k in MEM?MEM[k]:null},set(k,v){MEM[k]=v;try{localStorage.setItem(k,v)}catch(e){}}};
const IC={
 clock:h=>'<svg viewBox="0 0 30 26"><circle cx="15" cy="13" r="10"/><path class="a" d="M15 13V6"/><path class="a" d="'+h+'"/></svg>',
 move:'<svg viewBox="0 0 30 26"><circle cx="15" cy="4.5" r="3"/><path d="M15 8v8M15 11l-6-4M15 11l6-4M15 16l-5 8M15 16l5 8"/></svg>',
 review:'<svg viewBox="0 0 30 26"><path d="M3 5h11v17H3zM16 5h11v17H16z"/><path class="a" d="M6 10h5M19 10h5M6 14h5"/></svg>',
 meet:'<svg viewBox="0 0 30 26"><circle cx="9" cy="9" r="4"/><circle cx="21" cy="9" r="4"/><path d="M2 23c1-5 4-7 7-7s6 2 7 7M14 23c1-5 4-7 7-7s6 2 7 7"/></svg>',
 fun:'<svg viewBox="0 0 30 26"><path class="a" d="M15 2l3.4 7 7.6.9-5.6 5.2 1.5 7.6L15 19l-6.9 3.7 1.5-7.6L4 9.9 11.6 9z"/></svg>'
};
/* the top of the chart: your class. v3: three rows; Move and Calm are one «Break» (author 25.11: «так-то вообще-то это про одно»);
   Material became the ✎ on a game card */
/* v4.2 (26.11, author «Да, меняй»): the rows by the data of the home's own query (dizajn/2026-11-26-glavnaya-osnovaniya.md, Semrush «classroom
   games», 422 keys): grades K–2 · 3–5 · 6–12 (the older ones are small, and the game pages already use 6–12); two new rows — the holidays
   (Christmas 2 440 · Halloween 1 310 · Valentine’s 1 180 · Thanksgiving 420) and the subjects (math 4 840 · words 1 000) */
const ROWS={
 grade:[['k2','K–2'],['35','3–5'],['612','6–12']],
 min:[['5','5',IC.clock('M15 13h5')],['10','10',IC.clock('M15 13l5 4')],['20','15–20',IC.clock('M15 13v7')],['35','30+',IC.clock('M15 13l-7 2')]],
 goal:[['break','Break',IC.move],['review','Review',IC.review],['know','Meet',IC.meet],['fun','Fun',IC.fun]],
 hol:[['xmas','Christmas'],['halloween','Halloween'],['val','Valentine’s'],['thanks','Thanks\u00adgiving']],
 sub:[['math','Math'],['words','Words']]
};
const ANY={grade:'Any grade',min:'Any time',goal:'Anything',hol:'Any day',sub:'Any subject'};
/* the games. l — one line about the game; k — How to play, for the class (next to the scheme); s — how to run it, for the teacher (on hover over
   the teacher's line); go — what the main button does next (v4) */
const G=[
 {id:'four-corners',sub:['math','words'],sh:'Four corners',n:'Four corners',sch:'corners',l:'Everyone picks a corner. The board rolls one — that corner sits down.',s:['Number the corners of the room 1, 2, 3, 4','Count down: everyone walks to a corner','The board rolls a corner — those students sit down. Last one standing wins'],
  k:['Walk to a corner','The board rolls a corner','That corner sits down'],
  g:['k2','35','68'],mn:5,mx:15,goal:['break','fun','review'],who:'Whole class',mine:1,play:'corners',
  review:{l:'Every corner is an answer. Everyone walks to the corner they think is right.',s:['Label the corners of the room A, B, C, D','Read your question with four answers','Everyone walks to a corner — click the right one on the board'],k:['Listen to the question','Walk to the corner of your answer','The board shows the right one']}},
 {id:'would-you-rather',sh:'Would you rather',n:'Would you rather',sch:'wyr',l:'Two choices on the board. Walk to your side of the room — then say why.',s:['Read the question on the board aloud','Everyone walks to the side of their choice','Ask one student from each side: why?'],
  k:['Read the two choices','Walk to your side of the room','Say why you chose it'],
  g:['k2','35','68','912'],mn:5,mx:15,goal:['know','fun','break'],who:'Whole class',play:'wyr'},
 {id:'gtky-bingo',our:1,sh:'Get to know bingo',n:'Get to Know You Bingo',sch:'bingo',meet:1,l:'A different card for every student. They walk around and find a classmate for each square.',s:['Print a card for every student','Find a classmate for each square — one name per square','The first full line wins'],
  k:['Walk around with your card','Find a classmate for a square','A full line — Bingo!'],
  g:['35','68','912'],mn:15,mx:30,goal:['know','fun'],who:'Whole class',paper:1,url:'../../../../funclass-games/site/get-to-know-you-bingo/',go:'Make the cards →'},
 {id:'hot-seat',sub:['words'],sh:'Hot seat',n:'Hot seat',sch:'hotseat',l:'One student sits with their back to the board. The class explains the word — without saying it.',s:['A student sits in the hot seat, back to the board','The board shows a word; the class explains it, no saying the word','Guessed — next word. How many before the clock runs out?'],
  k:['One of you sits, back to the board','The class explains the word','Guessed? Next word!'],
  g:['35','68','912'],mn:5,mx:20,goal:['review','fun'],who:'Whole class or two teams',mine:1,play:'hotseat'},
 {id:'charades',sub:['words'],sh:'Charades',n:'Charades',sch:'charades',l:'Act it out without a sound. The team guesses before the clock runs out.',s:['Split the class into two teams','The actor looks at the word while the class closes their eyes','Act it out, no sounds. Guessed in time — +1 for the team'],
  k:['Eyes closed — only the actor sees the word','Act it out, no sounds','Guessed in time — +1 for the team'],
  g:['k2','35','68','912'],mn:10,mx:30,goal:['break','fun','review'],who:'Two teams',mine:1,play:'secret'},
 {id:'pictionary',sub:['words'],sh:'Pictionary',n:'Pictionary',sch:'pictionary',l:'One student draws on the whiteboard, the team guesses before the clock runs out.',s:['Split the class into two teams','The drawer looks at the word while the class closes their eyes','Draw it — no letters, no words. Guessed in time — +1 for the team'],
  k:['Eyes closed — only the drawer sees the word','Draw it: no letters, no words','Guessed in time — +1 for the team'],
  g:['k2','35','68','912'],mn:15,mx:30,goal:['fun','review'],who:'Two teams',mine:1,play:'secret'},
 {id:'trash',sub:['math','words'],our:1,sh:'Trashketball',n:'Trashketball',sch:'trash',l:'Teams answer your questions. A right answer earns a shot at the trash can.',s:['Split the class into teams; tape three lines on the floor in front of a trash can — 1, 2 and 3 points','The team answers the question on the board; a right answer is 1 point','Then one player throws a paper ball from a line of their choice. The most points wins'],
  k:['Answer with your team','Right answer — take a shot','The screen keeps the score'],
  g:['68','912'],mn:15,mx:45,goal:['review','fun'],who:'Teams',mine:1,need:'a trash can and a paper ball',url:'/review-games/?g=trash',go:'Set up the game →'},
 {id:'grudge',sub:['math','words'],our:1,sh:'Grudgeball',n:'Grudgeball',sch:'grudge',l:'Every team starts with 10 X’s. A right answer wipes X’s off the other teams.',s:['Split the class into 4–6 teams; each starts with 10 X’s','A right answer wipes 2 X’s off other teams — never its own','A made shot wipes 4 or 5 instead. The most X’s at the end wins'],
  k:['Answer with your team','Right answer — take a shot','Wipe X’s off another team'],
  g:['68','912'],mn:15,mx:45,goal:['review','fun'],who:'4–6 teams',mine:1,need:'a trash can and a paper ball',url:'/review-games/?g=grudge',go:'Set up the game →'},
 {id:'zap',sub:['math','words'],our:1,sh:'Zap',n:'Zap',sch:'zap',l:'Every team answers. A right team turns a card: points — or ZAP, back to zero.',s:['Split the class into teams; each writes its answer while the clock runs','Every right team gets 10 points','One right team calls a card: it adds points, takes some, doubles — or ZAPs a score to zero'],
  k:['Every team writes an answer','Right answer — 10 points','Turn a card: points — or ZAP!'],
  g:['68','912'],mn:15,mx:45,goal:['review','fun'],who:'Teams',mine:1,need:'mini whiteboards or paper',url:'/review-games/?g=zap',go:'Set up the game →'},
 {id:'feet',sub:['math','words'],our:1,sh:'Stinky Feet',n:'Stinky Feet',sch:'feet',l:'Every right team picks a sock on the board. Most hide points — some stink.',s:['Split the class into teams; each writes its answer while the clock runs','Tap every team that got it right','Each right team picks a sock: points, or a stinky one that takes points away'],
  k:['Every team writes an answer','Right answer — pick a sock','A sock hides points — or it stinks'],
  g:['68','912'],mn:15,mx:45,goal:['review','fun'],who:'Teams',mine:1,need:'mini whiteboards or paper',url:'/review-games/?g=feet',go:'Set up the game →'},
 {id:'qqt',sub:['math','words'],our:1,sh:'Quiz Quiz Trade',n:'Quiz Quiz Trade',sch:'qqt',l:'Everyone has a question card. Ask a partner, answer theirs, trade, find someone new.',s:['Print a card for every student: question on the front, answer on the back','Everyone stands up and pairs up; A asks, B answers, then they switch','They trade cards and find a new partner'],
  k:['Ask your partner your card','Answer their card','Trade cards, find someone new'],
  g:['68','912'],mn:10,mx:30,goal:['review','break'],who:'Whole class, in pairs',mine:1,paper:1,need:'printed cards',url:'/review-games/?g=qqt',go:'Print the cards →'},
 {id:'jeopardy',sub:['math','words'],our:1,sh:'Jeopardy-style',n:'Jeopardy-style Game Maker',sch:'quiz',l:'A quiz board from your own questions. Every team answers every question.',s:['Write your questions into the board, or start from a ready one','Teams pick a category and points','Every team answers; the scores add up by themselves'],
  k:['Pick a category and points','Every team answers','The points add up'],
  g:['35','68','912'],mn:20,mx:45,goal:['review'],who:'Teams',mine:1,url:'../../../../funclass-games/site/review-game-maker/',go:'Make the board →'},
 {id:'escape-room',sub:['math','words'],our:1,sh:'Escape room',n:'Digital Escape Room',sch:'escape',l:'A padlock for every puzzle and a clock on the board. Ready puzzles for every age.',s:['Pick a room for your grade — or write your own puzzles','Teams solve each puzzle to open its padlock','Open every lock before the clock runs out'],
  k:['Solve a puzzle with your team','Each answer opens a padlock','Open every lock before time runs out'],
  g:['k2','35','68','912'],mn:20,mx:45,goal:['review','fun'],who:'Teams or whole class',mine:1,url:'../../../../funclass-games/site/digital-escape-room/',go:'Pick a room →'},
 {id:'scattergories',sub:['words'],sh:'Scattergories',n:'Scattergories',sch:'letter',l:'One letter, six categories, one minute. Find a word for each.',s:['Everyone writes 1 to 6 on paper','The board shows a letter and six categories; the clock runs','Read the answers: a word nobody else has scores a point'],
  k:['Look at the letter','Write a word for each line','A word nobody else has — 1 point'],
  g:['35','68','912'],mn:10,mx:20,goal:['fun','review'],who:'Alone, pairs or teams',paper:1,play:'letter'},
 {id:'classroom-bingo',sub:['math','words'],hol:['halloween','val','thanks'],our:1,sh:'Class bingo',n:'Classroom Bingo Games',sch:'bingo',l:'Ready bingo for every grade, or your own words. You call on the projector; the board checks a winning card.',s:['Pick a ready game for your grade or type your words','Print the cards — or the class writes its own','Call on the projector; the board checks a winning card by its number'],
  k:['The board calls a word','Find it on your card and mark it','A full line — Bingo!'],
  g:['k2','35','68','912'],mn:10,mx:25,goal:['review','fun'],who:'Whole class',paper:1,mine:1,url:'../../../../funclass-games/site/classroom-bingo-games/',go:'Make the cards →'}
];
/* the brain breaks — each one its own card (author 25.11: «Brain Breaks — это… большая коллекция игр»). The 45 year-round breaks of the
   Brain Breaks page (its data, 25.11); the 30 for the holidays stay on that page */
const BB=[["rock-paper-scissors-tournament","Rock, paper, scissors tournament","move",["68","912"],"Play in pairs. Lose — become the winner’s fan and cheer their name. In the end: two champions and a stadium."],["1-2-3-clap-snap-stomp","1-2-3: clap, snap, stomp","move",["68","912"],"Count to three with a partner, taking turns. Then 1 becomes a clap, 2 a snap, 3 a stomp. Messed up? High five and start again."],["train-your-brain","Train your brain","move",["68","912"],"One hand on your nose, the other on the opposite ear — switch on the beat, faster and faster."],["invisible-pictures","Invisible pictures","move",["68","912"],"In pairs: one draws a word in the air, the other guesses. Then change."],["bop-or-flop","Bop or flop","move",["68","912"],"Five beats in a row. Like it — stand up and dance. Not your thing — sit, thumbs down."],["scavenger-call","Scavenger call","move",["68","912"],"The screen calls a thing — find it in the room and hold it up."],["popcorn-count","Popcorn count","calm",["68","912"],"Count to 20 as a class, one number per person, no order. Two voices at once — back to 1."],["story-chain","Story chain","calm",["68","912"],"The screen gives the first line; everyone adds one sentence; the last one ends the story."],["word-scramble","Word scramble","calm",["68","912"],"In pairs: make as many words as you can from the letters of one long word."],["rose-and-thorn","Rose and thorn","calm",["68","912"],"In pairs: one good thing and one hard thing from your day."],["freeze-dance","Freeze dance","move",["k2","35","68"],"Dance while the music plays. When it stops — freeze, with the feeling on the screen."],["musical-statues","Musical statues","move",["k2","35"],"Dance to the music. When it stops, freeze as the statue on the screen."],["shake-it-out","Shake it out","move",["k2","35","68","912"],"Shake each arm and leg 8 times, then 4, 2 and 1 — count out loud. Then again, faster."],["exercise-mix","Exercise mix","move",["35","68","912"],"Ten of each move, counted out loud with the screen."],["count-and-jump","Count and jump","move",["k2","35"],"Count out loud together — one move on each number."],["simon-says","Simon says","move",["k2","35"],"Do it only when you see “Simon says”. No “Simon says” — don’t move!"],["opposites","Opposites","move",["k2","35","68"],"Do the opposite of what the screen says."],["river-and-bank","River and bank","move",["k2","35"],"“In the river!” — jump forward over the line. “On the bank!” — jump back. Any other word — don’t move!"],["this-or-that","This or that","move",["k2","35","68","912"],"Choose one — and go to that side of the room."],["would-you-rather","Would you rather","move",["35","68","912"],"Stand up for the first answer. Stay sitting for the second."],["stand-up-if","Stand up if…","move",["k2","35","68","912"],"Stand up if it’s true for you. Then sit down for the next one."],["even-or-odd","Even or odd","move",["35","68"],"Even number — jump. Odd number — squat. Then the screen shows the answer."],["balance-test","Balance test","move",["35","68","912"],"Stand on one foot for 8 seconds, then make it harder."],["cross-the-middle","Cross the middle","move",["k2","35","68","912"],"Right hand to left knee, left hand to right knee — on the beat, faster and faster."],["air-writing","Air writing","move",["k2","35","68"],"Write in the air with your finger, your elbow, your knee — even your foot."],["animal-walk","Animal walk","move",["k2"],"Move like the animal on the screen, next to your desk."],["weather-report","Weather report","move",["35","68","912"],"Act out the weather — the whole class is the storm."],["desk-drum","Desk drum","move",["k2","35","68"],"The screen plays a rhythm on the desk — you play it back."],["copy-the-clap","Copy the clap","move",["k2","35","68"],"Listen to the clap pattern, then clap it back. Then stomps and pats join in."],["mirror-me","Mirror me","move",["k2","35","68","912"],"In pairs: one leads with slow moves, the other copies like a mirror. Then change."],["evolution-rock-paper-scissors","Evolution (rock, paper, scissors)","move",["35","68","912"],"Everyone starts as an egg. Win a round — go up a level. Lose — go down. Play someone at your level."],["silent-line-up","Silent line-up","move",["35","68","912"],"Line up in order without a word — use your hands. Then check out loud."],["slow-motion-race","Slow-motion race","move",["k2","35","68"],"Race in place — super slowly. Freeze when the music stops."],["head-shoulders-knees-and-toes","Head, shoulders, knees and toes","move",["k2"],"Touch each part on the beat. Every round is faster — then a silent round: touch, don’t say."],["box-breathing","Box breathing","calm",["35","68","912"],"In, hold, out, hold — 4 seconds each. The screen counts."],["balloon-breath","Balloon breath","calm",["k2","35"],"Fill your balloon slowly, then let the air out."],["finger-breathing","Finger breathing","calm",["k2","35"],"Trace your hand: up a finger — breathe in; down — breathe out. Five fingers, five breaths."],["5-4-3-2-1","5-4-3-2-1","calm",["35","68","912"],"Notice what is around you, one sense at a time. No talking."],["slow-stretch","Slow stretch","calm",["k2","35","68","912"],"Slow, quiet stretches — hold each one while the screen counts down."],["listening-minute","Listening minute","calm",["35","68","912"],"Total silence — count the sounds you hear."],["desk-yoga","Desk yoga","calm",["35","68","912"],"Easy stretches you can do in your chair."],["squeeze-and-let-go","Squeeze and let go","calm",["k2","35","68","912"],"Squeeze one part of your body for 5 seconds, then let it go soft."],["three-good-things","Three good things","calm",["35","68","912"],"Think of three good things. No talking."],["melting-ice","Melting ice","calm",["k2","35"],"Stand stiff like ice, then slowly melt into your chair."],["shoulders-and-eyes","Shoulders and eyes","calm",["68","912"],"A short rest for tired shoulders and eyes."]];
/* the holiday breaks of the Brain Breaks page (its data, 26.11): they stand up only on their holiday */
const BBH=[["paper-snowball-toss", "Paper snowball toss", "move", ["68", "912"], "Write a question for the class, crumple it, throw it. Pick one up and answer it.", ["xmas"]], ["turkey-trot", "Turkey trot", "move", ["k2", "35"], "March and flap like a turkey. When the music stops — “Gobble!” — freeze.", ["thanks"]], ["turkey-says", "Turkey says", "move", ["k2", "35"], "Simon says, Thanksgiving style: do it only when you see “Turkey says”.", ["thanks"]], ["thanksgiving-dinner", "Thanksgiving dinner", "move", ["k2", "35"], "Act out the big dinner, one job at a time.", ["thanks"]], ["thankful-breath", "Thankful breath", "calm", ["35", "68", "912"], "Breathe in and think of something you’re thankful for. Breathe out and smile.", ["thanks"]], ["falling-leaves", "Falling leaves", "calm", ["k2", "35"], "Float down like a leaf, slowly, all the way to your chair.", ["thanks"]], ["snowman-melt", "Snowman melt", "calm", ["k2", "35"], "Build a snowman with your body, then melt slowly.", ["xmas"]], ["santa-says", "Santa says", "move", ["k2", "35"], "Simon says, Christmas style: do it only when you see “Santa says”.", ["xmas"]], ["reindeer-games", "Reindeer games", "move", ["k2", "35"], "Prance, jump and fly like a reindeer — then land and freeze.", ["xmas"]], ["pretend-snowball-fight", "Pretend snowball fight", "move", ["k2", "35"], "Scoop, roll, throw — duck! On the beat, faster every round.", ["xmas"]], ["cookies-and-candles", "Cookies and candles", "calm", ["k2", "35"], "Smell the cookies, blow out the candle — slowly.", ["xmas"]], ["ice-statue-dance", "Ice statue dance", "move", ["35", "68", "912"], "Dance. When the music stops, freeze like an ice statue.", ["xmas"]], ["heartbeat-check", "Heartbeat check", "move", ["35", "68", "912"], "Twenty fast jumping jacks, then feel your heartbeat slow down.", ["val"]], ["cupid-says", "Cupid says", "move", ["k2", "35"], "Simon says, Valentine’s style: do it only when you see “Cupid says”.", ["val"]], ["kind-words", "Kind words", "calm", ["k2", "35", "68", "912"], "In pairs, say one kind thing to each other.", ["val"]], ["heart-breath", "Heart breath", "calm", ["k2", "35"], "Draw a heart in the air as you breathe.", ["val"]]];
const BBG=BB.map(a=>a.concat([null])).concat(BBH).map(([slug,n,e,g,l,hol])=>({id:'bb-'+slug,slug,bb:1,our:1,e,sh:n,n,sch:e==='calm'?'calm':'jump',l,hol:hol||undefined,only:!!hol,
  s:['The class stands by their desks — or sits still for a calm one','The board shows each move with a little figure, with music and a clock','The clock ends the break — back to work'],
  k:e==='calm'?['Sit still, feet on the floor','Follow the board — slow and quiet','The clock ends it — back to work']:['Stand up by your desk','Do each move with the board','The clock ends it — sit down'],
  g,mn:1,mx:5,goal:['break'],who:'Whole class',url:'/brain-breaks/?b='+slug,go:'▶ Play the break'}));
const ALL=G.concat(BBG);
const KINDS=[['Up and moving',['four-corners','would-you-rather','gtky-bingo']],['Brain breaks · 1–5 min',null],['Guess the word',['hot-seat','charades','pictionary']],
  ['Teams and points',['jeopardy','trash','grudge','zap','feet','qqt','escape-room']],['At the desks',['scattergories','classroom-bingo']]];
const MINV={'5':5,'10':10,'20':18,'35':35},CLOCK={'5':5,'10':10,'20':15,'35':30};
const AGE={'':'a35',k2:'a12','35':'a35','612':'ams'};
const CATS=['An animal','A food','A city or country','Something in a kitchen','A sport','A name','Something cold','A job','Something you wear','A movie or show','Something in school','A color or shape','Something loud','A plant','Something you can buy for $1','A word in another language','Something with wheels','A body part','Something in space','A game'];
const LETTERS='ABCDEFGHIJKLMNOPRSTW';
const WYR={kids:[['have a pet dragon','have a pet unicorn'],['be able to fly','be invisible'],['eat pizza every day','eat ice cream every day'],['live in a treehouse','live on a boat'],['talk to animals','speak every language'],['always be cold','always be hot'],['have a robot friend','have a talking dog'],['jump like a kangaroo','swim like a dolphin']],
  teens:[['have your phone at 1 % forever','have Wi-Fi that drops every 10 minutes'],['only whisper','only shout'],['know every answer on the test','never have homework again'],['be a famous YouTuber','be a famous athlete'],['have a rewind button','have a pause button for your life'],['give up music','give up video games'],['always arrive 10 minutes late','always arrive 30 minutes early'],['be the main character','be the funny sidekick']]};
const WORDS={k2:['cat','dog','elephant','snake','frog','rabbit','fish','bird','apple','banana','pizza','ice cream','ball','bike','car','airplane','house','tree','sun','snowman','rocket','robot','jump','swim','sleep','brush your teeth','dance','read a book'],
  '35':['kangaroo','penguin','spider','dinosaur','pancake','popcorn','skateboard','helicopter','camping','birthday cake','superhero','pirate','volcano','rainbow','soccer','swimming pool','haircut','roller coaster','tornado','magician','astronaut','library','fire truck','sandcastle','zoo keeper','snowball fight','tooth fairy','treasure map'],
  teens:['selfie','influencer','homework','video game','lifeguard','chef','detective','zombie','job interview','first day of school','traffic jam','earthquake','karaoke','time travel','haunted house','pizza delivery','surfing','yoga','photographer','basketball','wifi password','group chat','fire drill','prom','road trip','escape room','talent show','marathon']};
function deck(){const w=(ls.get('funclass-mywords')||'').split('\n').map(s=>s.trim()).filter(Boolean);if(useMine&&w.length)return w;
  return st.grade==='k2'?WORDS.k2:(st.grade==='35'||!st.grade)?WORDS['35']:WORDS.teens}

const st={grade:'',min:'',goal:'',hol:'',sub:''};
let list=[],cur=null,dark=ls.get('funclass-board')==='dark',lastK=null,back=false,bbOpen=false,useMine=false;
function fits(g){
  if(st.grade&&!g.g.some(x=>(st.grade==='612'?['68','912']:[st.grade]).includes(x)))return false;
  if(st.hol?!(g.hol||[]).includes(st.hol):g.only)return false;
  if(st.sub&&!(g.sub||[]).includes(st.sub))return false;
  if(st.min){const v=MINV[st.min];if(v<g.mn||v>g.mx+5)return false}
  if(st.goal&&!g.goal.includes(st.goal))return false;
  return true;
}
function rank(g){let s=0;if(st.goal&&g.goal[0]===st.goal)s+=4;if(g.bb)s-=1;if(st.min)s-=Math.abs((g.mn+g.mx)/2-MINV[st.min])/15;return s}
function order(arr){const k=Math.floor(Date.now()/864e5)%arr.length;return arr.slice(k).concat(arr.slice(0,k))}
function refilter(){list=order(ALL.filter(fits)).map((g,i)=>[g,rank(g),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);cur=list[0]||null;draw()}
function minutesOf(g){if(st.min)return Math.max(g.mn,Math.min(CLOCK[st.min],g.mx));return Math.min(g.mx,Math.max(g.mn,10))}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function rowLabel(k,v){const o=ROWS[k].find(o=>o[0]===v);return o?o[1]:ANY[k]}
const isReview=g=>!!(g&&g.review&&st.goal==='review');
const view=g=>isReview(g)?Object.assign({},g,g.review):g;

/* ── the schemes: How to play, drawn; data-s 0 → 1 → 2 moves their parts, the steps light up with them ── */
const QBOX='<rect class="ink" x="40" y="6" width="120" height="30" rx="4"/><text x="100" y="20" font-size="8" text-anchor="middle" style="font-weight:600">What is 7 × 8?</text>';
const T=(x,y,t,cls,fs,acc)=>'<text'+(cls?' class="pop '+cls+'"':'')+' x="'+x+'" y="'+y+'" font-size="'+(fs||9)+'" text-anchor="middle"'+(acc?' style="fill:var(--d)"':'')+'>'+t+'</text>';
const teamTag=(x,n)=>T(x,108,'Team '+n,'',9).replace('<text','<text style="font-weight:600"');
const sock=(x,y)=>'<path class="ink" d="M'+x+' '+y+'h10v15l7 4q3 2 1 5q-1 2-4 2h-11q-3 0-3-3z" style="fill:var(--bg)"/><path class="thin" d="M'+x+' '+(y+4)+'h10"/>';
function dots(arr){return arr.map(([x,y,tx,ty,c])=>'<circle class="dot'+(c?' '+c:'')+'" cx="'+x+'" cy="'+y+'" r="4.6" style="--x:'+(tx-x)+'px;--y:'+(ty-y)+'px"/>').join('')}
function bubble(x,y,t,cls,acc){const w=t.length*4.6+10;return '<g class="pop '+cls+'"><rect class="'+(acc?'acc':'bgf')+'" x="'+(x-w/2)+'" y="'+(y-9)+'" width="'+w+'" height="14" rx="7" style="stroke:var(--c);stroke-width:'+(acc?0:1.1)+'"/><text x="'+x+'" y="'+(y+1.6)+'" font-size="7.5" text-anchor="middle"'+(acc?' class="ac"':'')+'>'+t+'</text></g>'}
function kids(y,n,x0,x1,cls){let s='';for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/(n-1);s+='<circle class="fillc" cx="'+x+'" cy="'+y+'" r="4.4"/>'+(cls?'<path class="'+cls+'" d="M'+(x-2.6)+' '+(y-.6)+'h5.2" style="stroke:var(--bg);stroke-width:1.3"/>':'')}return s}
const SCH={
 corners(rv){
  const L=rv?['A','B','C','D']:['1','2','3','4'],C=[[22,22],[178,22],[22,128],[178,128]];
  let s='<rect class="ink" x="6" y="6" width="188" height="138" rx="7"/>';
  C.forEach(([x,y],i)=>{s+='<rect class="ink" x="'+(x-13)+'" y="'+(y-13)+'" width="26" height="26" rx="4" style="fill:var(--bg)"/>'+(rv&&i===1?'<rect class="acc pop on3" x="'+(x-13)+'" y="'+(y-13)+'" width="26" height="26" rx="4"/>':'')+'<text x="'+x+'" y="'+(y+6)+'" font-size="17" text-anchor="middle">'+L[i]+'</text>'});
  const st0=[[86,64],[104,58],[118,70],[94,80],[110,88],[80,92],[122,84],[100,70],[90,96],[114,98],[96,54],[126,62]],off=[[18,6],[6,18],[22,20]];
  s+=dots(st0.map(([x,y],i)=>{const c=i%4,[cx,cy]=C[c],o=off[Math.floor(i/4)];return [x,y,cx+(cx<100?o[0]:-o[0]),cy+(cy<75?o[1]:-o[1]),rv?'dot2':(c===2?'dim':'')]}));
  if(rv)s+='<text class="pop only1" x="100" y="40" font-size="9" text-anchor="middle">Which planet is red?</text><text class="pop only1" x="100" y="118" font-size="7.5" text-anchor="middle" style="font-weight:600;fill-opacity:.75">A Venus · B Mars · C Earth · D Saturn</text><text class="pop on3" x="100" y="80" font-size="12" text-anchor="middle" style="fill:var(--d)">B is right!</text>';
  else s+='<g class="pop on2"><rect class="acc" x="86" y="61" width="28" height="28" rx="6"/><text class="ac" x="100" y="81" font-size="18" text-anchor="middle">3</text></g><text class="pop on3" x="56" y="133" font-size="8" text-anchor="middle">sit down</text>';
  return s},
 wyr(){
  let s='<rect class="ink" x="50" y="6" width="100" height="26" rx="4"/><rect class="pop on1 soft" x="50" y="6" width="100" height="26" rx="4"/><text x="100" y="23" font-size="10" text-anchor="middle">fly  or  be invisible?</text><path class="thin" d="M100 40v104" stroke-dasharray="3 4"/>'+
   '<text x="38" y="52" font-size="9" text-anchor="middle" style="fill-opacity:.6">fly</text><text x="162" y="52" font-size="9" text-anchor="middle" style="fill-opacity:.6">invisible</text>';
  const p=[[90,80],[104,76],[112,92],[96,98],[86,108],[108,110],[100,90],[118,100],[92,120],[110,124]];
  s+=dots(p.map(([x,y],i)=>{const l=i%2===0;return [x,y,l?30+(i%3)*14:142+(i%3)*14,78+Math.floor(i/2)*13,'dot2']}));
  return s+bubble(54,66,'it would be fun!','on3')+bubble(148,66,'no one sees me!','on3')},
 letter(){
  let s='<rect class="ink" x="8" y="14" width="86" height="122" rx="5"/><text class="pop on1" x="51" y="78" font-size="58" text-anchor="middle" style="fill:var(--d)">B</text><text class="pop upto1" x="51" y="74" font-size="30" text-anchor="middle" style="fill-opacity:.25">?</text>'+
   '<text x="51" y="100" font-size="7.5" text-anchor="middle" style="font-weight:600">1 An animal</text><text x="51" y="111" font-size="7.5" text-anchor="middle" style="font-weight:600">2 A food</text><text x="51" y="122" font-size="7.5" text-anchor="middle" style="font-weight:600">3 A city</text>'+
   '<rect class="ink" x="110" y="14" width="82" height="122" rx="3" style="fill:var(--bg)"/>';
  ['Bear','Bread','Berlin'].forEach((w,i)=>{const y=44+i*28;s+='<text x="118" y="'+y+'" font-size="9" style="fill-opacity:.6">'+(i+1)+'</text><path class="thin" d="M128 '+(y+3)+'h56"/><text class="pop on2" x="130" y="'+y+'" font-size="11">'+w+'</text>'});
  return s+'<g class="pop on3"><circle class="acc" cx="180" cy="96" r="9"/><text class="ac" x="180" y="99.5" font-size="9" text-anchor="middle">+1</text></g><text class="pop on3" x="150" y="128" font-size="7" text-anchor="middle" style="font-weight:600">nobody else has it</text>'},
 hotseat(){
  let s='<rect class="ink" x="44" y="6" width="112" height="30" rx="4"/><text x="100" y="27" font-size="15" text-anchor="middle" style="fill:var(--d)">PIZZA</text>'+
   '<path class="ink" d="M88 68h24M92 68v10M108 68v10"/><circle class="fillc mv m1" cx="20" cy="58" r="7" style="--x:80px;--y:0px"/><text class="pop on1" x="114" y="62" font-size="6.5" style="font-weight:600;fill-opacity:.7">back to the board</text>';
  s+=kids(118,7,40,160)+kids(136,7,40,160);
  return s+bubble(58,100,'you eat it!','on2')+bubble(142,100,'it has cheese','on2')+bubble(100,47,'Pizza!','on3',1)},
 charades(draw){
  let s='<rect class="ink" x="40" y="6" width="56" height="22" rx="4"/><text class="pop only1" x="68" y="21.5" font-size="10" text-anchor="middle" style="fill:var(--d)">CAT</text><text class="pop not1" x="68" y="21.5" font-size="8" text-anchor="middle" style="fill-opacity:.6">hidden</text>';
  if(draw)s+='<rect class="ink" x="112" y="8" width="80" height="58" rx="3"/><path class="accs draw" d="M132 52c-4-12 2-22 14-22s20 8 18 20M136 34l-4-12 10 8M160 32l6-11 0 13M140 44h2M154 44h2M146 50q2 2 4 0M130 46h-10M128 50h-8M164 46h10M166 50h8"/>'+
   '<circle class="fillc" cx="104" cy="44" r="7"/><path class="ink" d="M104 51v18M104 56l8-10"/>';
  else s+='<g transform="translate(100 40)"><circle class="fillc" cx="0" cy="0" r="7"/><path class="ink" d="M0 7v20M0 27l-7 12M0 27l7 12"/><path class="ink wave" d="M0 12l-13-9"/><path class="ink wave" d="M0 12l13-9"/></g>';
  s+=kids(112,7,40,160)+kids(132,7,40,160);
  let sh='';for(const y of [112,132])for(let i=0;i<7;i++){const x=40+120*i/6;sh+='<path d="M'+(x-2.8)+' '+(y-.4)+'h5.6" style="stroke:var(--bg);stroke-width:1.4"/>'}
  s+='<g class="pop only1">'+sh+'</g><text class="pop only1" x="100" y="148" font-size="7.5" text-anchor="middle">eyes closed!</text>';
  return s+bubble(60,96,draw?'a cat!':'Cat!','on3',1)+'<text class="pop on3" x="160" y="96" font-size="11" text-anchor="middle" style="fill:var(--d)">+1 Team A</text>'},
 quiz(){
  let s='';const v=['100','200','300'],H=['Animals','Space','Words'];
  H.forEach((h,c)=>{s+='<text x="'+(44+c*56)+'" y="16" font-size="8" text-anchor="middle" style="fill-opacity:.7">'+h+'</text>';
   v.forEach((x,r)=>{s+='<rect class="ink" x="'+(18+c*56)+'" y="'+(22+r*26)+'" width="52" height="22" rx="3"/><text x="'+(44+c*56)+'" y="'+(37+r*26)+'" font-size="10" text-anchor="middle" style="fill:var(--d)">'+x+'</text>'})});
  s+='<g class="pop on1"><rect class="acc" x="74" y="48" width="52" height="22" rx="3"/><text class="ac" x="100" y="63" font-size="10" text-anchor="middle">200</text></g>';
  s+='<text x="50" y="114" font-size="9" text-anchor="middle" style="font-weight:600">Team A</text><text x="150" y="114" font-size="9" text-anchor="middle" style="font-weight:600">Team B</text>';
  s+='<text class="pop on2" x="78" y="114" font-size="10" text-anchor="middle" style="fill:var(--d)">✓</text><text class="pop on2" x="178" y="114" font-size="10" text-anchor="middle" style="fill:var(--d)">✓</text>';
  s+='<text class="pop upto2" x="50" y="136" font-size="16" text-anchor="middle">300</text><text class="pop on3" x="50" y="136" font-size="16" text-anchor="middle" style="fill:var(--d)">500</text>';
  return s+'<text class="pop upto2" x="150" y="136" font-size="16" text-anchor="middle">100</text><text class="pop on3" x="150" y="136" font-size="16" text-anchor="middle" style="fill:var(--d)">300</text>'},
 shot(){
  let s='<rect class="ink" x="40" y="6" width="120" height="30" rx="4"/><text x="100" y="20" font-size="8" text-anchor="middle" style="font-weight:600">What is 7 × 8?</text><text class="pop on1" x="100" y="31" font-size="9" text-anchor="middle" style="fill:var(--d)">56 ✓</text>';
  s+='<path class="ink" d="M150 104l4 34h22l4-34z"/><path class="thin" d="M156 112h18M157 122h16"/>'+kids(126,4,30,80);
  s+='<circle class="acc mv m2" cx="40" cy="112" r="5" style="--x:125px;--y:-6px"/><path class="thin pop on2" d="M42 106q60-70 122-6" stroke-dasharray="3 4"/>';
  return s+'<text class="pop on3" x="100" y="146" font-size="11" text-anchor="middle" style="fill:var(--d)">Team A +1</text>'},
 bingo(meet){
  let s='<rect class="ink" x="64" y="10" width="110" height="130" rx="5"/><text x="119" y="26" font-size="11" text-anchor="middle">BINGO</text>';
  const W=meet?['has a pet','likes math','plays soccer','has a sister','was born in May','speaks two languages','likes pizza','can swim','has been to the sea']:['cat','sun','tree','book','fish','ball','rain','milk','star'];
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=70+c*34,y=32+r*34,i=r*3+c;s+='<rect class="thin" x="'+x+'" y="'+y+'" width="32" height="32" rx="2"/>';
   const t=W[i];if(meet){const a=t.split(' ');s+='<text x="'+(x+16)+'" y="'+(y+12)+'" font-size="5.6" text-anchor="middle" style="font-weight:600">'+a.slice(0,2).join(' ')+'</text><text x="'+(x+16)+'" y="'+(y+19)+'" font-size="5.6" text-anchor="middle" style="font-weight:600">'+a.slice(2).join(' ')+'</text>'}
   else s+='<text x="'+(x+16)+'" y="'+(y+20)+'" font-size="8" text-anchor="middle" style="font-weight:600">'+t+'</text>';
   const mk=r===1?(c===1?'on2':'on3'):(i===2?'on3':'');if(mk)s+=meet?'<text class="pop '+mk+'" x="'+(x+16)+'" y="'+(y+29)+'" font-size="7" text-anchor="middle" style="fill:var(--d)">'+['Ana','Tom','Lee'][c]+'</text>':'<circle class="accs pop '+mk+'" cx="'+(x+16)+'" cy="'+(y+16)+'" r="12"/>'}
  s+='<path class="accs pop on3" d="M70 82h100" style="stroke-width:3"/>';
  if(meet)s+='<circle class="fillc mv m1" cx="20" cy="120" r="6" style="--x:12px;--y:-24px"/><circle class="fillc" cx="44" cy="96" r="6"/><text x="34" y="138" font-size="7" text-anchor="middle" style="fill-opacity:.7">ask around</text>';
  else s+='<rect class="ink" x="6" y="40" width="50" height="34" rx="4"/><text x="31" y="54" font-size="6.5" text-anchor="middle" style="fill-opacity:.7">the board calls</text><text class="pop on1" x="31" y="68" font-size="11" text-anchor="middle" style="fill:var(--d)">fish</text>';
  return s+'<text class="pop on3" x="31" y="112" font-size="12" text-anchor="middle" style="fill:var(--d)">Bingo!</text>'},
 escape(){
  let s='';[40,100,160].forEach((x,i)=>{const op=i===0?'m2':'m3',q=i===0?'upto1':'upto2',ok=i===0?'on2':'on3';
   s+='<path class="ink mv '+op+'" d="M'+(x-10)+' 66v-12a10 10 0 0 1 20 0v12" style="--x:0px;--y:-9px"/><rect class="ink" x="'+(x-16)+'" y="64" width="32" height="28" rx="4" style="fill:var(--bg)"/>'+
     (i===0?'<rect class="pop on1 soft" x="'+(x-16)+'" y="64" width="32" height="28" rx="4"/>':'')+
     '<text class="pop '+q+'" x="'+x+'" y="83" font-size="11" text-anchor="middle">?</text><text class="pop '+ok+'" x="'+x+'" y="83" font-size="11" text-anchor="middle" style="fill:var(--d)">✓</text>'+
     '<text x="'+x+'" y="108" font-size="7.5" text-anchor="middle" style="fill-opacity:.7">puzzle '+(i+1)+'</text>'});
  return s+'<rect class="thin" x="30" y="124" width="140" height="8" rx="4"/><rect class="acc" x="30" y="124" width="90" height="8" rx="4"/><text x="100" y="146" font-size="7.5" text-anchor="middle" style="fill-opacity:.7">the clock</text><text class="pop on3" x="100" y="30" font-size="13" text-anchor="middle" style="fill:var(--d)">You escaped!</text>'},
 trash(){return SCH.shot()},
 grudge(){
  let s=QBOX+'<text class="pop on1" x="100" y="31" font-size="9" text-anchor="middle" style="fill:var(--d)">56 ✓</text>';
  s+='<path class="ink" d="M156 50l3 26h16l3-26z"/><path class="thin" d="M161 57h14M162 66h12"/>';
  s+='<circle class="acc mv m2" cx="34" cy="74" r="4.5" style="--x:133px;--y:-26px"/><path class="thin pop on2" d="M36 70q60-50 128-24" stroke-dasharray="3 4"/>';
  [['A',40],['B',100],['C',160]].forEach(([n,x],t)=>{s+='<rect class="ink" x="'+(x-28)+'" y="96" width="56" height="48" rx="4"/>'+teamTag(x,n);
   for(let i=0;i<6;i++){const cx=x-20+(i%3)*20,cy=124+Math.floor(i/3)*13,wiped=t===1&&i<2;s+='<text'+(wiped?' class="fade3"':'')+' x="'+cx+'" y="'+cy+'" font-size="10" text-anchor="middle">✕</text>'}});
  return s+bubble(100,88,'−2 X’s','on3',1)+'<rect class="accs pop on1" x="10" y="94" width="60" height="52" rx="5" style="stroke-width:1.6"/>'},
 zap(){
  let s=QBOX+'<text class="pop on1" x="100" y="31" font-size="9" text-anchor="middle" style="fill:var(--d)">56 ✓</text>';
  [22,62,102,142].forEach((x,i)=>{s+='<rect class="ink" x="'+x+'" y="44" width="36" height="44" rx="4" style="fill:var(--bg)"/>';
   if(i===2)s+='<g class="pop upto2"><text x="'+(x+18)+'" y="72" font-size="16" text-anchor="middle" style="fill-opacity:.45">?</text></g><rect class="accs pop on2" x="'+(x-3)+'" y="41" width="42" height="50" rx="6"/>'+
    '<g class="pop on3"><rect class="acc" x="'+x+'" y="44" width="36" height="44" rx="4"/><text class="ac" x="'+(x+18)+'" y="71" font-size="11" text-anchor="middle">ZAP!</text></g>';
   else s+='<text x="'+(x+18)+'" y="72" font-size="16" text-anchor="middle" style="fill-opacity:.45">?</text>'});
  s+=teamTag(60,'A')+teamTag(140,'B')+T(88,108,'✓','on1',10,1)+T(168,108,'✓','on1',10,1);
  return s+T(60,136,'20','only0',16)+T(60,136,'30','on1',16,1)+T(140,136,'40','only0',16)+T(140,136,'50','s12',16,1)+T(140,136,'0','on3',16,1)},
 feet(){
  let s=QBOX+'<text class="pop on1" x="100" y="31" font-size="9" text-anchor="middle" style="fill:var(--d)">56 ✓</text>';
  [20,52,84,116,148].forEach((x,i)=>{s+=sock(x+4,52);
   if(i===1)s+='<rect class="accs pop on2" x="'+(x-2)+'" y="46" width="32" height="40" rx="5"/>'+bubble(x+13,46,'+10','on3',1);
   if(i===3)s+='<rect class="accs pop on2" x="'+(x-2)+'" y="46" width="32" height="40" rx="5"/>'+bubble(x+13,46,'−5','on3')+'<path class="thin pop on3" d="M'+(x+4)+' 88q3 4 0 8M'+(x+12)+' 88q3 4 0 8M'+(x+20)+' 88q3 4 0 8" style="stroke-width:1.4"/>'});
  s+=teamTag(60,'A')+teamTag(140,'B')+T(88,108,'✓','on1',10,1)+T(168,108,'✓','on1',10,1);
  return s+T(60,136,'20','upto2',16)+T(60,136,'30','on3',16,1)+T(140,136,'15','upto2',16)+T(140,136,'10','on3',16,1)},
 qqt(){
  const kid=(x,dir)=>'<circle class="fillc" cx="'+x+'" cy="62" r="9"/><path class="ink" d="M'+x+' 71v30M'+x+' 101l-10 26M'+x+' 101l10 26M'+x+' 80l'+(dir*16)+' 6" style="stroke-width:3"/>';
  const card=(x,t,dx,full)=>'<g class="mv m3" style="--x:'+dx+'px;--y:0px"><rect class="'+(full?'acc':'ink')+'" x="'+x+'" y="78" width="20" height="26" rx="3"'+(full?'':' style="fill:var(--bg);stroke:var(--d);stroke-width:2"')+'/><text'+(full?' class="ac"':'')+' x="'+(x+10)+'" y="95" font-size="10" text-anchor="middle"'+(full?'':' style="fill:var(--d)"')+'>'+t+'</text></g>';
  let s=kid(50,1)+kid(150,-1)+card(64,'?',52,1)+card(116,'?',-52,0);
  s+=bubble(64,30,'What is 7 × 8?','only1')+bubble(146,46,'56!','only1',1)+bubble(136,30,'Name a planet','only2')+bubble(54,46,'Mars!','only2',1);
  return s+'<path class="accs pop on3" d="M80 116q20 10 40 0M120 116l-4-4M120 116l-5 1" style="stroke-width:1.6"/><path class="accs pop on3" d="M120 72q-20-10-40 0M80 72l4 4M80 72l5-1" style="stroke-width:1.6"/>'},
 jump(){
  return '<g class="jump"><circle class="fillc" cx="100" cy="40" r="10"/><path class="ink" d="M100 50v34M100 84l-14 26M100 84l14 26" style="stroke-width:3"/><g class="arms"><path class="ink" d="M100 58l-22-14M100 58l22-14" style="stroke-width:3"/></g></g>'+
   '<path class="thin" d="M60 126h80"/><rect class="thin" x="40" y="136" width="120" height="6" rx="3"/><rect class="acc" x="40" y="136" width="70" height="6" rx="3"/>'},
 calm(){
  return '<circle class="soft breathe" cx="100" cy="66" r="52"/><circle class="ink breathe" cx="100" cy="66" r="52" style="stroke:var(--d)"/><text x="100" y="70" font-size="11" text-anchor="middle">breathe</text>'+
   '<rect class="thin" x="40" y="136" width="120" height="6" rx="3"/><rect class="acc" x="40" y="136" width="70" height="6" rx="3"/>'}
};
function schemeOf(g){const k=g.sch;return k==='corners'?SCH.corners(isReview(g)):k==='pictionary'?SCH.charades(1):k==='bingo'?SCH.bingo(g.meet):SCH[k]()}
let schKey='',schT=null,schS=0;
function setScheme(g){
  const key=g.id+(isReview(g)?':r':'');if(key===schKey)return;schKey=key;
  $('sch').innerHTML='<svg viewBox="0 0 200 150">'+schemeOf(g)+'</svg>';schS=0;setStep(0);
  clearTimeout(schT);const loop=()=>{schT=setTimeout(()=>{schS=(schS+1)%4;setStep(schS);loop()},schS===0?700:schS===3?3400:2400)};loop();
}
/* s0 — the picture before the game; s1–s3 — step 1–3 lights up while its part of the picture moves */
function setStep(i){$('sch').dataset.s=i;$('kSteps').querySelectorAll('li').forEach((li,j)=>li.classList.toggle('on',j===i-1))}

/* ── the chart: your class on top, every game below ── */
document.querySelectorAll('.frow').forEach(r=>{
  const k=r.dataset.k;
  r.insertAdjacentHTML('beforeend',ROWS[k].map(o=>'<button class="pc" type="button" data-v="'+o[0]+'" aria-pressed="false" title="'+o[1]+(k==='min'?' minutes':'')+'. Tap again to clear">'+(o[2]||'')+'<span>'+o[1]+'</span></button>').join(''));
  r.querySelectorAll('.pc').forEach(b=>b.onclick=()=>{st[k]=st[k]===b.dataset.v?'':b.dataset.v;lastK=k;back=false;refilter()});
});
$('clearBtn').onclick=()=>{for(const k in st)st[k]='';refilter()};
function card(g){const f=fits(g),on=cur&&cur.id===g.id;
  return '<button class="gc'+(on?' now':f?'':' sunk')+'" type="button" data-id="'+g.id+'" title="'+(on?'On the board now':(f?'':'Doesn’t fit your settings — ')+'Put '+g.sh+' on the board')+'"'+(on?' aria-current="true"':'')+'><span>'+g.sh+'</span>'+(g.mine?'<i title="Takes your own questions or words">✎</i>':'')+'</button>'}
function drawDeck(){
  let h='';
  KINDS.forEach(([t,ids])=>{
    if(ids){const gs=ids.map(id=>G.find(g=>g.id===id));h+='<div class="drow"><div class="rh"><span>'+t+'</span></div><div class="pockets">'+gs.map(card).join('')+'</div></div>';return}
    const fit=BBG.filter(fits),rest=BBG.filter(g=>!fits(g)),sorted=fit.concat(rest);
    let shown=sorted.slice(0,3);if(cur&&cur.bb&&!shown.includes(cur))shown=[shown[0],shown[1],cur];
    const all=bbOpen?sorted:shown;
    /* v6: on the desk the row is one line that scrolls sideways — the more / fewer button stands by the row name, so it never scrolls away */
    const desk=$('chart').classList.contains('desk'),more='<button class="gc more" type="button" id="bbMore">'+(bbOpen?'Show fewer':'+ '+(BBG.length-3)+' more')+'</button>';
    h+='<div class="drow'+(bbOpen?' open':'')+'"><div class="rh"><span>'+t+'</span><span>'+fit.length+' of '+BBG.length+' fit'+'</span>'+(desk?more:'')+'</div><div class="pockets">'+all.map(card).join('')+
      (desk?'':more)+'</div></div>';
  });
  $('deck').innerHTML=h;
  /* v6.3: the card on the board is always in view in its row — a row on the desk scrolls sideways, so it scrolls to the card (not the page) */
  const now=$('deck').querySelector('.gc.now');if(now){const p=now.parentElement;if(p.scrollWidth>p.clientWidth+1)p.scrollLeft=Math.max(0,now.offsetLeft-(p.clientWidth-now.offsetWidth)/2)}
  $('deck').querySelectorAll('.gc[data-id]').forEach(b=>b.onclick=()=>{const g=ALL.find(x=>x.id===b.dataset.id);if(cur&&cur.id===g.id)return;cur=g;back=false;draw();
    if(window.innerWidth<=900)$('frame').scrollIntoView({behavior:'smooth',block:'start'})});
  $('bbMore').onclick=()=>{bbOpen=!bbOpen;drawDeck()};
}

/* ── the board ── */
const board=$('board');
function draw(){
  if(making&&!WORDY(cur)){making=false;$('bMake').hidden=true;board.classList.remove('making')}
  document.querySelectorAll('.frow').forEach(r=>r.querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',String(st[r.dataset.k]===b.dataset.v))));
  const any=Object.values(st).some(Boolean);
  $('clearBtn').disabled=!any;
  $('fitN').textContent=(any?list.length+' of '+ALL.length:'All '+list.length)+(list.length===1?' game fits':' games fit');
  $('fitTip').textContent=any?'· the rest sit lower, still there':'· tap a card on top to choose';
  drawDeck();
  board.className='board proj occ-any '+(dark?'':'light ')+AGE[st.grade]+(board.classList.contains('live')?' live':'');
  document.querySelectorAll('.fmt button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.f==='dark')===dark)));
  const g=cur;
  $('bNone').hidden=!!g;$('howp').hidden=!g;$('bFoot').hidden=!g;['bLine','bSteps','bTags'].forEach(id=>$(id).hidden=!g);
  const pos=g?list.indexOf(g):-1;
  $('prevBtn').disabled=$('nextBtn').disabled=$('bPrev').disabled=$('bNext').disabled=list.length<2&&pos!==-1||!list.length;$('spinBtn').disabled=list.length<2;
  if(!g){
    clearTimeout(schT);schKey='';$('bName').textContent='';$('bTime').textContent='';
    const last=lastK&&st[lastK]?lastK:Object.keys(st).filter(k=>st[k]).pop();
    $('bNoneTip').innerHTML=last?'<button class="pill small" type="button" id="bLoosen">Take down “'+rowLabel(last,st[last])+'”</button>':'';
    if(last)$('bLoosen').onclick=()=>{st[last]='';lastK=null;refilter()};
    $('count').textContent='0 of 0';return;
  }
    const v=view(g);
  $('bName').textContent=g.n;
  $('kLine').textContent=v.l;
  $('kSteps').innerHTML=v.k.map((t,i)=>'<li><span class="k">'+(i+1)+'</span><span>'+t+'</span></li>').join('');
  setScheme(g);setStep(schS);
  $('bLine').textContent=v.l;
  $('bSteps').innerHTML=v.s.map((t,i)=>'<li><span class="k">'+(i+1)+'</span><span>'+t+'</span></li>').join('');
  const m=minutesOf(g);
  const mat=g.mine?(g.our?'✎ your questions or ready ones':'✎ our words or yours'):g.paper?'needs paper':'needs nothing';
  $('bTags').innerHTML='<span>'+(g.bb?'1–5 min':'Clock: '+m+' min')+'</span><span>'+g.who+'</span><span>'+(g.bb?(g.e==='calm'?'Calm down':'Get moving'):mat)+'</span>';
  /* the teacher's line (v4, instead of the back of the board): who plays · minutes · what it needs; how to run it — on hover */
  const mins=g.bb?'1–5 min':st.min?m+' min':g.mn+'–'+g.mx+' min';
  $('bWho').textContent=[g.who,mins,g.bb?(g.e==='calm'?'calm down':'get moving'):g.need?'needs '+g.need+(g.mine?' · ✎ your questions':''):mat].join(' · ');
  $('bWho').title='How to run it:\n'+v.s.map((t,i)=>(i+1)+'. '+t).join('\n');
  /* v6.6: the word games have no settings — their main button makes the game on the board, the editor's own button plays it (author 27.11:
     «Я нажал play… как будто обман… создать эту игру… нельзя»). «✎ Your N words» stays as a quiet note while your words are in use */
  const mw=myList().length;$('bMine').hidden=!(WORDY(g)&&useMine&&mw);
  $('bMine').textContent=useMine&&mw?'✎ Your '+mw+' words':'✎ My words';
  $('bMine').title=useMine&&mw?'The game uses your words. Click to change them':'Type your own words for this game — on the board';
  if(!board.classList.contains('live'))$('bTime').textContent=g.our?'':fmt(m*60);
  $('count').textContent=(pos+1||'–')+' of '+list.length;
  $('goBtn').textContent=g.our?g.go:WORDY(g)?'✎ Make the game →':'▶ Play';
  $('goBtn').title=g.our?'The game opens on its own page, set to your grade and minutes':WORDY(g)?'Pick a topic or type your words — on the board, then play':'The board goes full screen on the projector, with the clock';
}
function step(d){if(!list.length)return;const p=list.indexOf(cur);cur=list[p<0?0:(p+d+list.length)%list.length];back=false;draw()}
$('prevBtn').onclick=()=>step(-1);$('nextBtn').onclick=()=>step(1);
/* v6.3: the board's own sides turn the games, like pages (author 27.11: «первое, что человек захочет… посмотреть, какие тут еще есть игры…
   а это он найдет только в последнюю очередь») */
$('bPrev').onclick=()=>step(-1);$('bNext').onclick=()=>step(1);
document.querySelectorAll('.fmt button').forEach(b=>b.onclick=()=>{dark=b.dataset.f==='dark';ls.set('funclass-board',dark?'dark':'light');draw()});

/* ── the wheel: about a second; a tap on the wheel stops it at once ── */
let spinning=false,turns=0,spinDone=null;
$('spinBtn').onclick=()=>{
  if(spinning||list.length<2)return;spinning=true;
  const p=list.indexOf(cur);let pick;do{pick=Math.floor(Math.random()*list.length)}while(pick===p);
  const others=list.filter((g,i)=>i!==pick).sort(()=>Math.random()-.5).slice(0,Math.min(7,list.length-1));
  const seg=others.concat([list[pick]]).sort(()=>Math.random()-.5),n=seg.length,a=360/n,at=seg.indexOf(list[pick]);
  let svg='<svg viewBox="-6 -14 212 220"><g class="rot" id="rot">';
  seg.forEach((g,i)=>{const a0=(i*a-90)*Math.PI/180,a1=((i+1)*a-90)*Math.PI/180,mid=(i+.5)*a-90;const nm=g.sh.length>22?g.sh.slice(0,21)+'…':g.sh;
    svg+='<path class="'+(i%2?'seg2':'seg1')+'" d="M100 100L'+(100+95*Math.cos(a0))+' '+(100+95*Math.sin(a0))+'A95 95 0 '+(a>180?1:0)+' 1 '+(100+95*Math.cos(a1))+' '+(100+95*Math.sin(a1))+'Z"/>'+
      '<path class="ln" d="M100 100L'+(100+95*Math.cos(a0))+' '+(100+95*Math.sin(a0))+'"/>'+
      '<text transform="rotate('+mid+' 100 100)" x="188" y="102.5" text-anchor="end">'+nm+'</text>'});
  svg+='<circle class="ln" cx="100" cy="100" r="95"/></g><circle class="hub" cx="100" cy="100" r="11"/><path class="ptr" d="M100 18l-7-14h14z"/></svg>';
  const W=$('bWheel');W.innerHTML=svg;W.classList.add('on');
  const rot=$('rot'),target=360*3-((at+.5)*a);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{rot.style.transform='rotate('+target+'deg)'}));
  turns+=3;$('spinBtn').querySelector('svg').style.transform='rotate('+(turns*360)+'deg)';
  let t1,t2;
  spinDone=fast=>{clearTimeout(t1);clearTimeout(t2);if(fast){rot.style.transition='none';rot.style.transform='rotate('+target+'deg)'}
    cur=list[pick];back=false;draw();t2=setTimeout(()=>{W.classList.remove('on');W.innerHTML='';spinning=false;spinDone=null},fast?350:650)};
  t1=setTimeout(()=>spinDone&&spinDone(false),1200);
};
$('bWheel').onclick=()=>{if(spinDone)spinDone(true)};

/* ── the projector: the classics play right here; ours and the breaks open their own page ── */
let left=0,run=false,tick=null,last=0,score=[0,0],wyrI=0,words=[],wi=0,got=0,eyesT=null;
function btn(id,text,fn){const b=$(id);b.hidden=false;b.textContent=text;b.onclick=fn}
function nextWord(){if(!words.length)words=deck().slice().sort(()=>Math.random()-.5);wi=(wi+1)%words.length;return words[wi]}
function playBoard(g){
  const P=$('bPlay');board.classList.toggle('hasplay',!!g.play);P.innerHTML='';
  ['tAct','tAct2','tAct3','tAct4'].forEach(id=>$(id).hidden=true);clearTimeout(eyesT);
  words=deck().slice().sort(()=>Math.random()-.5);wi=0;got=0;
  const review=isReview(g);
  if(g.play==='corners'){
    const lab=review?['A','B','C','D']:['1','2','3','4'];
    P.innerHTML='<div class="colw"><div class="say" id="pSay">'+(review?'Walk to the corner of your answer!':'Walk to a corner!')+'</div><div class="corners">'+lab.map(x=>'<i>'+x+'</i>').join('')+'</div></div>';
    if(review)P.querySelectorAll('.corners i').forEach((i,j)=>{i.style.cursor='pointer';i.title='The right answer';i.onclick=()=>{P.querySelectorAll('.corners i').forEach(x=>x.classList.remove('hit'));i.classList.add('hit');$('pSay').textContent='The answer is '+lab[j]+'!'}});
    else btn('tAct','🎲 Roll a corner',()=>{const c=P.querySelectorAll('.corners i');c.forEach(i=>i.classList.remove('hit'));const j=Math.floor(Math.random()*4);c[j].classList.add('hit');$('pSay').textContent='Corner '+lab[j]+' — sit down!'});
  }else if(g.play==='letter'){
    const round=()=>{const L=LETTERS[Math.floor(Math.random()*LETTERS.length)];const cs=CATS.slice().sort(()=>Math.random()-.5).slice(0,6);P.innerHTML='<div class="colw"><div class="letter"><b>'+L+'</b><ol>'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ol></div></div>'};
    round();btn('tAct','New letter',()=>{round();resetClock()});
  }else if(g.play==='wyr'){
    const set=st.grade==='612'?WYR.teens:WYR.kids;
    const show=()=>{const q=set[wyrI%set.length];P.innerHTML='<div class="colw"><div class="say">Would you rather…</div><div class="wyr"><div>'+q[0]+'<small>← this side of the room</small></div><div>'+q[1]+'<small>that side of the room →</small></div></div></div>'};
    show();btn('tAct','Next question',()=>{wyrI++;show()});
  }else if(g.play==='hotseat'){
    const show=w=>{P.innerHTML='<div class="colw"><div class="say">Explain it — don’t say it!</div><div class="wordc"><b>'+w+'</b><span>Guessed: '+got+'</span></div></div>'};
    show(words[0]);btn('tAct','✓ Guessed — next',()=>{got++;show(nextWord())});btn('tAct2','Skip',()=>show(nextWord()));btn('tAct3','✎ My words',()=>myWords(g));
  }else if(g.play==='secret'){
    const show=(html,eyes)=>{P.innerHTML='<div class="two"><div class="wordc'+(eyes?' eyes':'')+'">'+html+'</div><div class="teams"><div><span>Team A</span><b>'+score[0]+'</b></div><div><span>Team B</span><b>'+score[1]+'</b></div></div></div>'};
    show('<b>Word hidden</b><span>Next '+(g.id==='pictionary'?'drawer':'actor')+': come up — press Show the word</span>');
    btn('tAct','👁 Show the word',()=>{clearTimeout(eyesT);let n=3;const w=nextWord();
      const cd=()=>{if(n>0){show('<b>Class — eyes closed! '+n+'</b><span>Only the '+(g.id==='pictionary'?'drawer':'actor')+' looks</span>',true);n--;eyesT=setTimeout(cd,1000)}
        else{show('<b>'+w+'</b><span>Hidden in 3 seconds</span>');eyesT=setTimeout(()=>show('<b>Go!</b><span>Eyes open, class — the word is hidden</span>'),3000)}};cd()});
    btn('tAct2','+1 Team A',()=>{score[0]++;P.querySelectorAll('.teams b')[0].textContent=score[0]});
    btn('tAct3','+1 Team B',()=>{score[1]++;P.querySelectorAll('.teams b')[1].textContent=score[1]});
    btn('tAct4','✎ My words',()=>myWords(g));   /* v6.2: Charades and Pictionary take your words too, as Hot seat did */
  }
}
function myWords(g){
  const P=$('bPlay');clearTimeout(eyesT);
  P.innerHTML='<div class="mine"><span>Your words — one per line. They stay in this browser.</span><textarea id="mwT" aria-label="Your words, one per line"></textarea></div>';
  $('mwT').value=ls.get('funclass-mywords')||'';$('mwT').focus();
  ['tAct2','tAct3','tAct4'].forEach(id=>$(id).hidden=true);
  btn('tAct','✓ Use these words',()=>{ls.set('funclass-mywords',$('mwT').value);useMine=true;playBoard(g)});
}
/* ── v6.2: your words are made on the board itself, the whole board (author: «максимальный режим make должен быть на доске… а не ютиться
   где-то там в нижней части»). For the word games — Hot seat, Charades, Pictionary; the words stay in this browser and all three use them ── */
const WORDY=g=>g&&(g.play==='hotseat'||g.play==='secret');
const myList=()=>(ls.get('funclass-mywords')||'').split('\n').map(x=>x.trim()).filter(Boolean);
let making=false;
function openMake(){
  const g=cur;if(!WORDY(g))return;making=true;clearTimeout(schT);
  const M=$('bMake');M.hidden=false;board.classList.add('making');
  M.innerHTML='<div class="mkhead"><b>Your words for '+g.n+'</b><span id="mkN"></span></div>'+
    '<div class="mkai"><input id="mkTopic" type="text" maxlength="80" aria-label="A topic for the AI" placeholder="A topic — the solar system, farm animals, past tense…">'+
    '<button class="go" type="button" id="mkAi">✨ Make words</button><span id="mkSay" aria-live="polite"></span>'+
    '<span class="mkex" id="mkEx"></span></div>'+
    '<textarea id="mkT" spellcheck="true" aria-label="Your words, one per line" placeholder="One word or phrase per line\n\nvolcano\nphotosynthesis\nthe water cycle"></textarea>'+
    '<div class="mkfoot"><span>One per line. They stay in this browser — Hot seat, Charades and Pictionary all use them.</span>'+
    '<button class="mkb" type="button" id="mkClear">Clear</button><button class="mkb" type="button" id="mkBack">Cancel</button><button class="go" type="button" id="mkUse">▶ Play</button></div>';
  const T=$('mkT');T.value=ls.get('funclass-mywords')||'';
  const count=()=>{const n=T.value.split('\n').map(x=>x.trim()).filter(Boolean).length;$('mkN').textContent=n+(n===1?' word':' words');
    $('mkUse').textContent=n?'▶ Play with these words':'▶ Play with our words';
    $('mkUse').title=n?'The board goes full screen with your '+n+(n===1?' word':' words'):'No words of yours — the game uses ready words for '+g.n};
  T.oninput=count;count();T.focus();
  /* v6.4: ideas, not only a blank field — the AI writes words for this game, topic and grade (author 27.11: «здесь должен быть тогда вот этот
     инструментарий ИИ для того, чтобы идеи вносить»). The proxy: POST /api/words (funclass-games/api/posrednik.py) */
  let lastTopic='';
  const ai=()=>{const topic=$('mkTopic').value.trim();if(!topic){$('mkTopic').focus();$('mkSay').textContent='Type a topic first';return}
    const B=$('mkAi');B.disabled=true;$('mkSay').textContent='Thinking…';
    const API=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?'':SITE;   /* on the author's Mac the proxy serves the page itself */
    fetch(API+'/api/words',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({game:g.play==='hotseat'?'hotseat':g.id,topic,grade:st.grade||'35',again:topic===lastTopic})})
      .then(r=>r.json().catch(()=>({}))).then(d=>{if(d&&d.ok===false||d&&d.message&&!d.words){$('mkSay').textContent=d.message||'AI is not available right now — type your words below';return}
        const w=(d&&d.words||[]).map(x=>String(x).trim()).filter(Boolean);if(!w.length)throw 0;
        const have=T.value.trim();T.value=(have?have+'\n':'')+w.join('\n');count();lastTopic=topic;$('mkAi').textContent='✨ More words';$('mkSay').textContent=w.length+' words added — edit them freely'})
      .catch(()=>{$('mkSay').textContent='AI is not available right now — type your words below'})
      .finally(()=>{B.disabled=false})};
  /* v6.5: examples to click — a topic shows what the AI can do (author: «Нам везде нужно показывать примеры») */
  const EX={secret:g.id==='pictionary'?['Things in a kitchen','Weather','Space','Fruit','Transport']:['Farm animals','Jobs','Sports','Famous scientists','Feelings'],
    hotseat:['Fractions','The water cycle','Verbs','Countries','Holidays']}[g.play]||[];
  $('mkEx').innerHTML='<i>Try:</i> '+EX.map(t=>'<button type="button">'+t+'</button>').join('');
  $('mkEx').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('mkTopic').value=b.textContent;ai()});
  $('mkClear').onclick=()=>{T.value='';count();T.focus()};
  $('mkAi').onclick=ai;$('mkTopic').oninput=()=>{if($('mkTopic').value.trim()!==lastTopic)$('mkAi').textContent='✨ Make words'};$('mkTopic').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ai()}};
  $('mkBack').onclick=closeMake;
  $('mkUse').onclick=()=>{const n=T.value.split('\n').map(x=>x.trim()).filter(Boolean).length;ls.set('funclass-mywords',T.value);useMine=!!n;words=[];closeMake();openLive()};
}
function closeMake(){making=false;$('bMake').hidden=true;$('bMake').innerHTML='';board.classList.remove('making');schKey='';draw()}
$('bMine').onclick=openMake;
function resetClock(){const g=cur;run=false;clearInterval(tick);left=minutesOf(g)*60;board.classList.remove('over');$('bTime').textContent=fmt(left);$('tRun').textContent='▶ Start the clock'}
function toggleRun(){
  if(left<=0)return;run=!run;$('tRun').textContent=run?'❚❚ Pause':'▶ Go on';
  if(run){last=Date.now();tick=setInterval(()=>{const t=Date.now();left-=(t-last)/1000;last=t;$('bTime').textContent=fmt(left);
    if(left<=0){clearInterval(tick);run=false;board.classList.add('over');$('tRun').textContent='▶ Start the clock'}},250)}
  else clearInterval(tick);
}
function openLive(){
  const g=cur;if(!g)return;
  if(g.our){const gr=st.grade==='612'?'68':(st.grade||'any');
    const set=g.id==='classroom-bingo'?({halloween:'halloween',val:'love',thanks:'thanks'}[st.hol]||(st.sub==='math'?(st.grade==='k2'?'numbers':'times'):st.sub==='words'&&st.grade==='k2'?'dolch-pp':'')):'';
    const q='grade='+gr+(g.bb?'':'&min='+minutesOf(g))+(set?'&g='+set:'');location.href=SITE+g.url+(g.url.includes('?')?'&':'?')+q;return}
  score=[0,0];board.classList.add('live');document.body.classList.add('projecting');clearTimeout(schT);playBoard(g);resetClock();
  try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
  board.focus();
}
function closeLive(){
  clearInterval(tick);clearTimeout(eyesT);run=false;board.classList.remove('live','hasplay','over');document.body.classList.remove('projecting');$('bPlay').innerHTML='';
  try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
  schKey='';draw();
}
$('goBtn').onclick=()=>{if(WORDY(cur))openMake();else openLive()};
board.addEventListener('dblclick',()=>{if(!board.classList.contains('live')&&!making&&!spinning&&cur&&!cur.our){if(WORDY(cur))openMake();else openLive()}});
$('tRun').onclick=toggleRun;
$('tOver').onclick=()=>{if(confirm('Start over? The clock and the score go back to the start.')){score=[0,0];playBoard(cur);resetClock()}};
$('tClose').onclick=closeLive;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&board.classList.contains('live'))closeLive()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(board.classList.contains('live'))closeLive();return}
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(board.classList.contains('live')){if(e.key===' '){e.preventDefault();toggleRun()}return}
  if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);
});
$('againBtn').onclick=()=>$('tool').scrollIntoView({behavior:'smooth',block:'start'});
refilter();
/* v6.3: every visit opens on a different game — a random one of all that fit (author: «при каждом открытии открывалось что-нибудь рандомное») */
if(list.length>1){cur=list[Math.floor(Math.random()*list.length)];draw()}
})();
