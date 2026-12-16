(()=>{
'use strict';
const $=id=>document.getElementById(id);
const SITE='https://funclass.games';
/* the browser keeps the board look and your words; where it can't (a private window), they live until the page closes */
const MEM={};const ls={get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}return k in MEM?MEM[k]:null},set(k,v){MEM[k]=v;try{localStorage.setItem(k,v)}catch(e){}}};
/* icons drawn by hand for the cards (stroke; .a — the marker) */
const IC={
 clock:h=>'<svg viewBox="0 0 30 26"><circle cx="15" cy="13" r="10"/><path class="a" d="M15 13V6"/><path class="a" d="'+h+'"/></svg>',
 move:'<svg viewBox="0 0 30 26"><circle cx="15" cy="4.5" r="3"/><path d="M15 8v8M15 11l-6-4M15 11l6-4M15 16l-5 8M15 16l5 8"/><path class="a" d="M5 24h-3M28 24h-3"/></svg>',
 calm:'<svg viewBox="0 0 30 26"><path d="M3 10q6-6 12 0t12 0"/><path class="a" d="M3 17q6-6 12 0t12 0"/></svg>',
 review:'<svg viewBox="0 0 30 26"><path d="M3 5h11v17H3zM16 5h11v17H16z"/><path class="a" d="M6 10h5M19 10h5M6 14h5"/></svg>',
 meet:'<svg viewBox="0 0 30 26"><circle cx="9" cy="9" r="4"/><circle cx="21" cy="9" r="4"/><path d="M2 23c1-5 4-7 7-7s6 2 7 7M14 23c1-5 4-7 7-7s6 2 7 7"/><path class="a" d="M12 4l3-2 3 2"/></svg>',
 fun:'<svg viewBox="0 0 30 26"><path class="a" d="M15 2l3.4 7 7.6.9-5.6 5.2 1.5 7.6L15 19l-6.9 3.7 1.5-7.6L4 9.9 11.6 9z"/></svg>'
};
/* the pocket chart: a row is a question, a card is an answer; no card chosen — any */
const ROWS={
 grade:[['k2','K–2','ages 5–8'],['35','3–5','ages 8–11'],['68','6–8','ages 11–14'],['912','9–12','ages 14–18']],
 min:[['5','5 min','',IC.clock('M15 13h5')],['10','10 min','',IC.clock('M15 13l5 4')],['20','15–20','min',IC.clock('M15 13v7')],['35','30+','min',IC.clock('M15 13l-7 2')]],
 goal:[['move','Move','',IC.move],['calm','Calm','',IC.calm],['review','Review','',IC.review],['know','Meet','',IC.meet],['fun','Fun','',IC.fun]],
 mat:[['ready','Ready-made','nothing to prepare'],['mine','My questions or words','paste yours']]
};
const ANY={grade:'Any grade',min:'Any time',goal:'Anything',mat:'Any material'};
/* the games. Classics stay only where the screen does the work (author 25.11: «для чего из этого вообще софт нужен?»): it gives the words,
   the questions, the letter, the dice, the clock and the score. Ours open their own page. mine — the game takes your questions or words */
const G=[
 {id:'four-corners',sh:'Four corners',n:'Four corners',l:'Everyone picks a corner. The board rolls one — that corner sits down.',s:['Number the corners of the room 1, 2, 3, 4','Count down: everyone walks to a corner','The board rolls a corner — those students sit down. Last one standing wins'],
  g:['k2','35','68'],mn:5,mx:15,goal:['move','fun','review'],who:'Whole class',mine:1,noisy:1,play:'corners',
  review:{l:'Every corner is an answer. Everyone walks to the corner they think is right.',s:['Label the corners of the room A, B, C, D','Read your question with four answers','Everyone walks to a corner — click the right one on the board']}},
 {id:'would-you-rather',sh:'Would you rather',n:'Would you rather',l:'Two choices on the board. Walk to your side of the room — then say why.',s:['Read the question on the board aloud','Everyone walks to the side of their choice','Ask one student from each side: why?'],
  g:['k2','35','68','912'],mn:5,mx:15,goal:['know','fun','move'],who:'Whole class',noisy:1,play:'wyr'},
 {id:'scattergories',sh:'Scattergories',n:'Scattergories',l:'One letter, six categories, one minute. Find a word for each.',s:['Everyone writes 1 to 6 on paper','The board shows a letter and six categories; the clock runs','Read the answers: a word nobody else has scores a point'],
  g:['35','68','912'],mn:10,mx:20,goal:['fun','review'],who:'Alone, pairs or teams',paper:1,play:'letter'},
 {id:'hot-seat',sh:'Hot seat',n:'Hot seat',l:'One student sits with their back to the board. The class explains the word — without saying it.',s:['A student sits in the hot seat, back to the board','The board shows a word; the class explains it, no saying the word','Guessed — next word. How many before the clock runs out?'],
  g:['35','68','912'],mn:5,mx:20,goal:['review','fun'],who:'Whole class or two teams',mine:1,noisy:1,play:'hotseat'},
 {id:'charades',sh:'Charades',n:'Charades',l:'Act it out without a sound. The team guesses before the clock runs out.',s:['Split the class into two teams','The actor looks at the word while the class closes their eyes','Act it out, no sounds. Guessed in time — +1 for the team'],
  g:['k2','35','68','912'],mn:10,mx:30,goal:['move','fun','review'],who:'Two teams',mine:1,noisy:1,play:'secret'},
 {id:'pictionary',sh:'Pictionary',n:'Pictionary',l:'One student draws on the whiteboard, the team guesses before the clock runs out.',s:['Split the class into two teams','The drawer looks at the word while the class closes their eyes','Draw it — no letters, no words. Guessed in time — +1 for the team'],
  g:['k2','35','68','912'],mn:15,mx:30,goal:['fun','review'],who:'Two teams',mine:1,noisy:1,play:'secret'},
 {id:'brain-breaks',our:1,sh:'Brain breaks',n:'Classroom Brain Breaks',l:'A 1–5 minute break run by the screen: each move shown, the clock and the music.',s:['Pick the class and the energy: get moving or calm down','The board shows each move with a little figure and music','The clock ends the break — back to work'],
  g:['k2','35','68','912'],mn:1,mx:7,goal:['move','calm'],who:'Whole class',url:'../../../../funclass-games/site/brain-breaks/',btn:'Open Brain Breaks'},
 {id:'gtky-bingo',our:1,sh:'Get to know bingo',n:'Get to Know You Bingo',l:'A different card for every student. They walk around and find a classmate for each square.',s:['Print a card for every student','Find a classmate for each square — one name per square','The first full line wins'],
  g:['35','68','912'],mn:15,mx:30,goal:['know','fun','move'],who:'Whole class',paper:1,noisy:1,url:'../../../../funclass-games/site/get-to-know-you-bingo/',btn:'Open Get to Know You Bingo'},
 {id:'classroom-bingo',our:1,sh:'Class bingo',n:'Classroom Bingo Games',l:'Ready bingo for every grade, or your own words. You call on the projector; the board checks a winning card.',s:['Pick a ready game for your grade or type your words','Print the cards — or the class writes its own','Call on the projector; the board checks a winning card by its number'],
  g:['k2','35','68','912'],mn:10,mx:25,goal:['review','fun'],who:'Whole class',paper:1,mine:1,url:'../../../../funclass-games/site/classroom-bingo-games/',btn:'Open Classroom Bingo'},
 {id:'review-games',our:1,sh:'Review games',n:'Review Games',l:'Your review questions on the class screen: Trashketball, Grudgeball and more.',s:['Paste your questions — or pick a ready set','Teams answer; a right answer earns a shot or a move','The screen keeps the score and the turns'],
  g:['35','68','912'],mn:15,mx:45,goal:['review'],who:'Teams',mine:1,noisy:1,url:'../../../../funclass-games/site/review-games/',btn:'Open Review Games'},
 {id:'jeopardy',our:1,sh:'Jeopardy-style',n:'Jeopardy-style Game Maker',l:'A quiz board from your own questions. Every team answers every question.',s:['Write your questions into the board, or start from a ready one','Teams pick a category and points','Every team answers; the scores add up by themselves'],
  g:['35','68','912'],mn:20,mx:45,goal:['review'],who:'Teams',mine:1,url:'../../../../funclass-games/site/review-game-maker/',btn:'Open the Game Maker'},
 {id:'escape-room',our:1,sh:'Escape room',n:'Digital Escape Room',l:'A padlock for every puzzle and a clock on the board. Ready puzzles for every age.',s:['Pick a room for your grade — or write your own puzzles','Teams solve each puzzle to open its padlock','Open every lock before the clock runs out'],
  g:['k2','35','68','912'],mn:20,mx:45,goal:['review','fun'],who:'Teams or whole class',mine:1,url:'../../../../funclass-games/site/digital-escape-room/',btn:'Open the Escape Room'}
];
const MINV={'5':5,'10':10,'20':18,'35':35},CLOCK={'5':5,'10':10,'20':15,'35':30};
const AGE={'':'a35',k2:'a12','35':'a35','68':'ams','912':'ahs'};
const CATS=['An animal','A food','A city or country','Something in a kitchen','A sport','A name','Something cold','A job','Something you wear','A movie or show','Something in school','A color or shape','Something loud','A plant','Something you can buy for $1','A word in another language','Something with wheels','A body part','Something in space','A game'];
const LETTERS='ABCDEFGHIJKLMNOPRSTW';
const WYR={kids:[['have a pet dragon','have a pet unicorn'],['be able to fly','be invisible'],['eat pizza every day','eat ice cream every day'],['live in a treehouse','live on a boat'],['talk to animals','speak every language'],['always be cold','always be hot'],['have a robot friend','have a talking dog'],['jump like a kangaroo','swim like a dolphin']],
  teens:[['have your phone at 1 % forever','have Wi-Fi that drops every 10 minutes'],['only whisper','only shout'],['know every answer on the test','never have homework again'],['be a famous YouTuber','be a famous athlete'],['have a rewind button','have a pause button for your life'],['give up music','give up video games'],['always arrive 10 minutes late','always arrive 30 minutes early'],['be the main character','be the funny sidekick']]};
/* word decks by age — K–2 are things you can act or draw; 6–12 a step older */
const WORDS={k2:['cat','dog','elephant','snake','frog','rabbit','fish','bird','apple','banana','pizza','ice cream','ball','bike','car','airplane','house','tree','sun','snowman','rocket','robot','jump','swim','sleep','brush your teeth','dance','read a book'],
  '35':['kangaroo','penguin','spider','dinosaur','pancake','popcorn','skateboard','helicopter','camping','birthday cake','superhero','pirate','volcano','rainbow','soccer','swimming pool','haircut','roller coaster','tornado','magician','astronaut','library','fire truck','sandcastle','zoo keeper','snowball fight','tooth fairy','treasure map'],
  teens:['selfie','influencer','homework','video game','lifeguard','chef','detective','zombie','job interview','first day of school','traffic jam','earthquake','karaoke','time travel','haunted house','pizza delivery','surfing','yoga','photographer','basketball','wifi password','group chat','fire drill','prom','road trip','escape room','talent show','marathon']};
function deck(){if(st.mat==='mine'){const w=(ls.get('funclass-mywords')||'').split('\n').map(s=>s.trim()).filter(Boolean);if(w.length)return w}
  return st.grade==='k2'?WORDS.k2:(st.grade==='35'||!st.grade)?WORDS['35']:WORDS.teens}

const st={grade:'',min:'',goal:'',mat:''};
let list=[],idx=0,dark=ls.get('funclass-board')==='dark',lastK=null;
function fits(g){
  if(st.grade&&!g.g.includes(st.grade))return false;
  if(st.min){const v=MINV[st.min];if(v<g.mn||v>g.mx+5)return false}
  if(st.goal&&!g.goal.includes(st.goal))return false;
  if(st.mat==='mine'&&!g.mine)return false;
  return true;
}
function rank(g){let s=0;if(st.goal&&g.goal[0]===st.goal)s+=4;if(st.mat==='mine'&&g.our)s+=1;if(st.min)s-=Math.abs((g.mn+g.mx)/2-MINV[st.min])/15;return s}
function order(arr){const k=Math.floor(Date.now()/864e5)%arr.length;return arr.slice(k).concat(arr.slice(0,k))}
function refilter(keep){
  list=order(G.filter(fits)).map((g,i)=>[g,rank(g),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
  idx=keep?Math.max(0,list.findIndex(g=>g.id===keep)):0;draw();
}
function minutesOf(g){if(st.min)return Math.max(g.mn,Math.min(CLOCK[st.min],g.mx));return Math.min(g.mx,Math.max(g.mn,10))}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function rowLabel(k,v){const o=ROWS[k].find(o=>o[0]===v);return o?o[1]:ANY[k]}

/* ── the pocket chart ── */
document.querySelectorAll('.pockets').forEach(p=>{
  const k=p.dataset.k;
  p.innerHTML=ROWS[k].map(o=>'<button class="pc" type="button" data-v="'+o[0]+'" aria-pressed="false" title="'+(o[2]?o[1]+' — '+o[2]:o[1])+'. Tap again to clear">'+(o[3]||'')+'<span>'+o[1]+'</span>'+(o[2]&&!o[3]?'<small>'+o[2]+'</small>':'')+'</button>').join('');
  p.querySelectorAll('.pc').forEach(b=>b.onclick=()=>{st[k]=st[k]===b.dataset.v?'':b.dataset.v;lastK=k;refilter()});
});
$('clearBtn').onclick=()=>{for(const k in st)st[k]='';refilter()};

/* ── the board on the desk ── */
const board=$('board');
function draw(){
  document.querySelectorAll('.pockets').forEach(p=>p.querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',String(st[p.dataset.k]===b.dataset.v))));
  $('clearBtn').disabled=!Object.values(st).some(Boolean);
  $('fitN').textContent=list.length+(list.length===1?' game fits':' games fit');
  $('fitTip').textContent=Object.values(st).some(Boolean)?'':'· tap a card to choose';
  board.className='board proj occ-any '+(dark?'':'light ')+AGE[st.grade]+(board.classList.contains('live')?' live':'');
  document.querySelectorAll('.fmt button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.f==='dark')===dark)));
  const g=list[idx];
  $('bNone').hidden=!!g;['bLine','bSteps','bTags'].forEach(id=>$(id).hidden=!g);
  $('prevBtn').disabled=$('nextBtn').disabled=$('spinBtn').disabled=list.length<2;
  if(!g){
    $('bName').textContent='';$('bTime').textContent='';
    const last=lastK&&st[lastK]?lastK:Object.keys(st).filter(k=>st[k]).pop();
    $('bNoneTip').innerHTML=last?'<button class="pill small" type="button" id="bLoosen">Take down “'+rowLabel(last,st[last])+'”</button>':'';
    if(last)$('bLoosen').onclick=()=>{st[last]='';lastK=null;refilter()};
    $('count').textContent='0 of 0';$('goBtn').textContent='▶ Play on the projector';$('goBtn').disabled=true;$('plateNote').textContent='';return;
  }
  $('goBtn').disabled=false;
  const v=((st.goal==='review'||st.mat==='mine')&&g.review)?g.review:g;
  $('bName').textContent=g.n;$('bLine').textContent=v.l;
  $('bSteps').innerHTML=v.s.map((t,i)=>'<li><span class="k">'+(i+1)+'</span><span>'+t+'</span></li>').join('');
  const m=minutesOf(g);
  const mat=st.mat==='mine'&&g.mine?(g.our?'Your questions or words':'Your questions or words — or ours'):g.paper?'Needs: paper':'Needs: nothing';
  $('bTags').innerHTML='<span>'+(g.mx<=7?g.mn+'–'+g.mx+' min':'Clock: '+m+' min')+'</span><span>'+g.who+'</span><span>'+mat+'</span>'+(g.our?'<span class="our">Opens its own page</span>':'');
  if(!board.classList.contains('live'))$('bTime').textContent=g.our?'':fmt(m*60);
  $('count').textContent=(idx+1)+' of '+list.length;
  $('goBtn').textContent=g.our?g.btn+' →':'▶ Play on the projector';
  $('goBtn').title=g.our?'Opens the game on its own page, set for your class':'Opens the board on the projector, with the clock';
  $('plateNote').innerHTML=g.noisy?'Keep the noise down: <a href="'+SITE+'../../../../funclass-games/site/classroom-noise-meter/">Noise meter →</a>':'';
}
function step(d){if(list.length<2)return;idx=(idx+d+list.length)%list.length;draw()}
$('prevBtn').onclick=()=>step(-1);$('nextBtn').onclick=()=>step(1);
document.querySelectorAll('.fmt button').forEach(b=>b.onclick=()=>{dark=b.dataset.f==='dark';ls.set('funclass-board',dark?'dark':'light');draw()});

/* ── the wheel: the little one on the shelf turns; the big one spins on the board among the games that fit (up to 8) ── */
let spinning=false,turns=0;
$('spinBtn').onclick=()=>{
  if(spinning||list.length<2)return;spinning=true;
  let pick;do{pick=Math.floor(Math.random()*list.length)}while(pick===idx);
  const others=list.filter((g,i)=>i!==pick).sort(()=>Math.random()-.5).slice(0,Math.min(7,list.length-1));
  const seg=others.concat([list[pick]]).sort(()=>Math.random()-.5),n=seg.length,a=360/n,at=seg.indexOf(list[pick]);
  let svg='<svg viewBox="-6 -14 212 220"><g class="rot" id="rot">';
  seg.forEach((g,i)=>{const a0=(i*a-90)*Math.PI/180,a1=((i+1)*a-90)*Math.PI/180,mid=(i+.5)*a-90;
    svg+='<path class="'+(i%2?'seg2':'seg1')+'" d="M100 100L'+(100+95*Math.cos(a0))+' '+(100+95*Math.sin(a0))+'A95 95 0 '+(a>180?1:0)+' 1 '+(100+95*Math.cos(a1))+' '+(100+95*Math.sin(a1))+'Z"/>'+
      '<path class="ln" d="M100 100L'+(100+95*Math.cos(a0))+' '+(100+95*Math.sin(a0))+'"/>'+
      '<text transform="rotate('+mid+' 100 100)" x="186" y="102.5" text-anchor="end">'+g.sh+'</text>'});
  svg+='<circle class="ln" cx="100" cy="100" r="95"/></g><circle class="hub" cx="100" cy="100" r="11"/><path class="ptr" d="M100 18l-7-14h14z"/></svg>';
  const W=$('bWheel');W.innerHTML=svg;W.classList.add('on');
  const rot=$('rot');const target=360*5-((at+.5)*a);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{rot.style.transform='rotate('+target+'deg)'}));
  turns+=5;$('spinBtn').querySelector('svg').style.transform='rotate('+(turns*360)+'deg)';
  setTimeout(()=>{idx=pick;draw();setTimeout(()=>{W.classList.remove('on');W.innerHTML='';spinning=false},900)},2700);
};

/* ── All games ── */
function sheetList(ours){return G.filter(g=>!!g.our===ours).map(g=>'<li><button type="button" data-id="'+g.id+'"><b>'+g.n+'</b><span>'+g.l+'</span>'+(g.mine?'<em>Takes your questions or words</em>':'')+'</button></li>').join('')}
$('allClassic').innerHTML=sheetList(false);$('allOurs').innerHTML=sheetList(true);
$('allBtn').onclick=()=>{$('sheet').classList.add('on');$('sheetClose').focus()};
$('sheetClose').onclick=()=>$('sheet').classList.remove('on');
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('sheet').classList.remove('on')});
$('sheet').querySelectorAll('li button').forEach(b=>b.onclick=()=>{
  const g=G.find(x=>x.id===b.dataset.id);$('sheet').classList.remove('on');
  if(!fits(g)){for(const k in st)st[k]=''}refilter(g.id);$('tool').scrollIntoView({behavior:'smooth',block:'start'})});

/* ── the projector ── */
let left=0,run=false,tick=null,last=0,score=[0,0],wyrI=0,words=[],wi=0,got=0,eyesT=null;
function btn(id,text,fn){const b=$(id);b.hidden=false;b.textContent=text;b.onclick=fn}
function nextWord(){if(!words.length)words=deck().slice().sort(()=>Math.random()-.5);wi=(wi+1)%words.length;return words[wi]}
function playBoard(g){
  const P=$('bPlay');board.classList.toggle('hasplay',!!g.play);P.innerHTML='';
  ['tAct','tAct2','tAct3'].forEach(id=>$(id).hidden=true);clearTimeout(eyesT);
  words=deck().slice().sort(()=>Math.random()-.5);wi=0;got=0;
  const review=st.goal==='review'||st.mat==='mine';
  if(g.play==='corners'){
    const lab=review?['A','B','C','D']:['1','2','3','4'];
    P.innerHTML='<div class="colw"><div class="say" id="pSay">'+(review?'Walk to the corner of your answer!':'Walk to a corner!')+'</div><div class="corners">'+lab.map(x=>'<i>'+x+'</i>').join('')+'</div></div>';
    if(review)P.querySelectorAll('.corners i').forEach((i,j)=>{i.style.cursor='pointer';i.title='The right answer';i.onclick=()=>{P.querySelectorAll('.corners i').forEach(x=>x.classList.remove('hit'));i.classList.add('hit');$('pSay').textContent='The answer is '+lab[j]+'!'}});
    else btn('tAct','🎲 Roll a corner',()=>{const c=P.querySelectorAll('.corners i');c.forEach(i=>i.classList.remove('hit'));const j=Math.floor(Math.random()*4);c[j].classList.add('hit');$('pSay').textContent='Corner '+lab[j]+' — sit down!'});
  }else if(g.play==='letter'){
    const round=()=>{const L=LETTERS[Math.floor(Math.random()*LETTERS.length)];const cs=CATS.slice().sort(()=>Math.random()-.5).slice(0,6);P.innerHTML='<div class="colw"><div class="letter"><b>'+L+'</b><ol>'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ol></div></div>'};
    round();btn('tAct','New letter',()=>{round();resetClock()});
  }else if(g.play==='wyr'){
    const set=(st.grade==='68'||st.grade==='912')?WYR.teens:WYR.kids;
    const show=()=>{const q=set[wyrI%set.length];P.innerHTML='<div class="colw"><div class="say">Would you rather…</div><div class="wyr"><div>'+q[0]+'<small>← this side of the room</small></div><div>'+q[1]+'<small>that side of the room →</small></div></div></div>'};
    show();btn('tAct','Next question',()=>{wyrI++;show()});
  }else if(g.play==='hotseat'){
    const show=w=>{P.innerHTML='<div class="colw"><div class="say">Explain it — don’t say it!</div><div class="wordc"><b>'+w+'</b><span>Guessed: '+got+'</span></div></div>'};
    show(words[0]);btn('tAct','✓ Guessed — next',()=>{got++;show(nextWord())});btn('tAct2','Skip',()=>show(nextWord()));
    if(st.mat==='mine')btn('tAct3','✎ My words',()=>myWords(g));
  }else if(g.play==='secret'){
    const show=(html,eyes)=>{P.innerHTML='<div class="two"><div class="wordc'+(eyes?' eyes':'')+'">'+html+'</div><div class="teams"><div><span>Team A</span><b>'+score[0]+'</b></div><div><span>Team B</span><b>'+score[1]+'</b></div></div></div>'};
    const hidden='<b>Word hidden</b><span>Next actor: come up — press Show the word</span>';
    show(hidden);
    btn('tAct','👁 Show the word',()=>{clearTimeout(eyesT);let n=3;const w=nextWord();
      const cd=()=>{if(n>0){show('<b>Class — eyes closed! '+n+'</b><span>Only the '+(g.id==='pictionary'?'drawer':'actor')+' looks</span>',true);n--;eyesT=setTimeout(cd,1000)}
        else{show('<b>'+w+'</b><span>Hidden in 3 seconds</span>');eyesT=setTimeout(()=>show('<b>Go!</b><span>Eyes open, class — the word is hidden</span>'),3000)}};cd()});
    btn('tAct2','+1 Team A',()=>{score[0]++;P.querySelectorAll('.teams b')[0].textContent=score[0]});
    btn('tAct3','+1 Team B',()=>{score[1]++;P.querySelectorAll('.teams b')[1].textContent=score[1]});
  }
  if(g.play==='hotseat'||g.play==='secret'){if(st.mat==='mine'&&!ls.get('funclass-mywords'))myWords(g)}
}
function myWords(g){
  const P=$('bPlay');clearTimeout(eyesT);
  P.innerHTML='<div class="mine"><span>Your words — one per line. They stay in this browser.</span><textarea id="mwT" aria-label="Your words, one per line"></textarea></div>';
  $('mwT').value=ls.get('funclass-mywords')||'';$('mwT').focus();
  ['tAct2','tAct3'].forEach(id=>$(id).hidden=true);
  btn('tAct','✓ Use these words',()=>{ls.set('funclass-mywords',$('mwT').value);playBoard(g)});
}
function resetClock(){const g=list[idx];run=false;clearInterval(tick);left=minutesOf(g)*60;board.classList.remove('over');$('bTime').textContent=fmt(left);$('tRun').textContent='▶ Start the clock'}
function toggleRun(){
  if(left<=0)return;run=!run;$('tRun').textContent=run?'❚❚ Pause':'▶ Go on';
  if(run){last=Date.now();tick=setInterval(()=>{const t=Date.now();left-=(t-last)/1000;last=t;$('bTime').textContent=fmt(left);
    if(left<=0){clearInterval(tick);run=false;board.classList.add('over');$('tRun').textContent='▶ Start the clock'}},250)}
  else clearInterval(tick);
}
function openLive(){
  const g=list[idx];if(!g)return;
  if(g.our){location.href=SITE+g.url+'?grade='+(st.grade||'any')+'&min='+minutesOf(g);return}
  score=[0,0];board.classList.add('live');document.body.classList.add('projecting');playBoard(g);resetClock();
  try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
  board.focus();
}
function closeLive(){
  clearInterval(tick);clearTimeout(eyesT);run=false;board.classList.remove('live','hasplay','over');document.body.classList.remove('projecting');$('bPlay').innerHTML='';
  try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
  draw();
}
$('goBtn').onclick=openLive;
board.addEventListener('dblclick',()=>{if(!board.classList.contains('live')&&!spinning&&list[idx]&&!list[idx].our)openLive()});
$('tRun').onclick=toggleRun;
$('tOver').onclick=()=>{if(confirm('Start over? The clock and the score go back to the start.')){score=[0,0];playBoard(list[idx]);resetClock()}};
$('tClose').onclick=closeLive;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&board.classList.contains('live'))closeLive()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if($('sheet').classList.contains('on'))$('sheet').classList.remove('on');else if(board.classList.contains('live'))closeLive();return}
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(board.classList.contains('live')){if(e.key===' '){e.preventDefault();toggleRun()}return}
  if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);
});
$('againBtn').onclick=()=>$('tool').scrollIntoView({behavior:'smooth',block:'start'});
refilter();
})();
