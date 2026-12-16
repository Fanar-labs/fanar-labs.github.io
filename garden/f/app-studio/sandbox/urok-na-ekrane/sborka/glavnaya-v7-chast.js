/* ── v7 (27.11.2026): the settings are buttons on the board itself, the cork desk is gone (author: «возможно, мы откажемся от… пробкового
   борда… интерфейс гораздо легче и понятнее, когда у нас кнопки на самом борде всплывающие»; on the sketch dizajn/2026-11-27-glavnaya-v7-eskiz.svg —
   «Да, собирай v7»). Same as Review Games v4.13 and the morning meeting: a button shows the current value, a click opens all the values on the board.
   The rows and the deck are the same DOM as on the desk (the filters, the cards, «+ 58 more» keep working); v7 only moves them into a panel. ── */
if($('hSet')){
  const PANEL=$('bPanel'),SEL={grade:'Grade',min:'How much time do you have?',goal:'What for',hol:'Holiday',sub:'Subject'};
  const SAY={grade:'Who is in your class.',min:'Games you can play in it — the closest fit first.',goal:'Why you play right now.',hol:'Dress every game for a day — its look on the board and the projector, and its words where it has words.',sub:'Games with ready questions or words in this subject — they open on them.'};
  const NONE={grade:'Any grade',min:'Time you have',goal:'Any kind',hol:'Every day',sub:'Any subject'};   /* v7.1: «Every day», not «Any holiday» (author: «нет ли какой-то позитивной конструкции») */
  const plain=s=>s.replace(/­/g,'');
  /* v7.3: a button with nothing picked shows the name of its row — the filter is off (author 27.11: «вместо any grade… grade… дефолтно вкладка будет
     иметь… название категории а по сути состояние со снятыми фильтрами»); the «Any …» card in the panel stays the way back */
  const ROWNAME={grade:'Grade',min:'Time',goal:'What for',hol:'Holiday',sub:'Subject'};
  const pillText=k=>{const v=st[k];if(!v)return ROWNAME[k];const l=plain(rowLabel(k,v));return k==='grade'?'Grades '+l:l};
  const countWith=(k,v)=>{const o=st[k];st[k]=v;const n=ALL.filter(fits).length;st[k]=o;return n};
  const games=n=>n===0?'No games':n===1?'1 game':n+' games';
  let open='';
  /* «Any …» first in every row — the way back to every game */
  document.querySelectorAll('#chart .frow').forEach(r=>{const k=r.dataset.k;
    r.querySelector('.rh').insertAdjacentHTML('afterend','<button class="pc any" type="button" data-v="" aria-pressed="false"><span>'+NONE[k]+'</span></button>');
    r.querySelector('.pc.any').onclick=()=>{st[k]='';lastK=null;back=false;refilter()};
    r.querySelectorAll('.pc').forEach(b=>{b.insertAdjacentHTML('beforeend','<small class="cnt"></small>');b.addEventListener('click',()=>shut())})});
  /* v7.5: two groups — what picks the game | what fills it (a thin line between) */
  $('hSet').innerHTML=Object.keys(SEL).map(k=>(k==='hol'?'<span class="hdiv" aria-hidden="true"></span>':'')+'<button class="hp'+(k==='hol'||k==='sub'?' fill':'')+'" type="button" data-k="'+k+'" aria-expanded="false"></button>').join('');
  $('hSet').querySelectorAll('.hp').forEach(b=>b.onclick=()=>show(open===b.dataset.k?'':b.dataset.k));
  $('bName').onclick=()=>show(open==='games'?'':'games');
  $('bCar').onclick=$('bName').onclick;   /* v7.11: the little ▾ after the name opens the same list */
  $('pClose').onclick=()=>shut();
  /* v7.10: the strip with the mark above the board is the board itself going on — the same paint, whatever the board wears (a holiday, the dark
     chalkboard, «calm»); the mark stands over the die (author: «просто продолжить доску и FunClass Games просто написать в углу этой доски») */
  const RAIL=document.querySelector('.v7 .rail');
  if(RAIL){const paint=()=>{const cs=getComputedStyle(board);RAIL.style.setProperty('--rb',cs.getPropertyValue('--bg').trim());
      RAIL.style.setProperty('--rc',cs.getPropertyValue('--c').trim());const t=board.querySelector('.top');if(t)RAIL.style.paddingLeft=t.offsetLeft+'px'};
    new MutationObserver(paint).observe(board,{attributes:true,attributeFilter:['class','style']});addEventListener('resize',paint);paint()}
  /* a card in the deck puts the game on the board and closes the panel; «+ 58 more» keeps it open */
  $('deck').addEventListener('click',e=>{if(e.target.closest('.gc[data-id]'))shut()});
  function shut(){show('')}
  /* a click on the board outside the sheet and the head closes it */
  board.addEventListener('click',e=>{if(open&&e.target.isConnected&&!e.target.closest('#bPanel,.top'))shut()});   /* a re-drawn card is no longer in the page — not a click outside */
  function show(k){
    open=k;PANEL.hidden=!k;PANEL.dataset.k=k;board.classList.toggle('paneling',!!k);
    $('bName').setAttribute('aria-expanded',String(k==='games'));
    $('hSet').querySelectorAll('.hp').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.k===k)));
    if(k)fill();
  }
  function fill(){
    const k=open;if(!k)return;
    if(k==='games'){
      const parts=[st.grade&&'grades '+plain(rowLabel('grade',st.grade)),st.min&&plain(rowLabel('min',st.min))+' min',st.goal&&plain(rowLabel('goal',st.goal)).toLowerCase(),
        st.hol&&plain(rowLabel('hol',st.hol)),st.sub&&plain(rowLabel('sub',st.sub)).toLowerCase()].filter(Boolean);
      $('pTitle').textContent=parts.length?'Games for '+parts.join(' · '):'Every game';
      $('pNote').textContent=parts.length?'Tap one to put it on the board. Faded ones don’t fit your settings, but they open too.':'Tap one to put it on the board.';
      const now=$('deck').querySelector('.gc.now');if(now)now.scrollIntoView({block:'nearest',inline:'nearest'});
    }else{
      const dress=k==='hol'||k==='sub';
      $('pTitle').textContent=SEL[k];$('pNote').textContent=SAY[k]+(dress?'':' Pick one — the board shows a game that fits.');
      document.querySelectorAll('#chart .frow[data-k="'+k+'"] .pc').forEach(b=>{const v=b.dataset.v;
        b.querySelector('.cnt').textContent=!dress?(b.dataset.say?b.dataset.say+' · ':'')+games(countWith(k,v)):!v?(k==='hol'?'Games as they are':'Every game'):
          k==='hol'?HSAY[v]:SSAY[v]+' · '+games(countWith(k,v));});
    }
  }
  /* the die: a random game that fits, not the one on the board now */
  $('hDie').onclick=()=>{if(list.length<2)return;const p=list.indexOf(cur);let i;do{i=Math.floor(Math.random()*list.length)}while(i===p);
    cur=list[i];back=false;shut();draw();const d=$('hDie');d.classList.remove('roll');void d.offsetWidth;d.classList.add('roll')};
  const draw6=draw;
  draw=function(){draw6();
    document.querySelectorAll('#chart .pc.any').forEach(b=>b.setAttribute('aria-pressed',String(!st[b.closest('.frow').dataset.k])));
    $('hSet').querySelectorAll('.hp').forEach(b=>{const k=b.dataset.k;b.innerHTML=(k==='min'?PIE(st.min?TIME[st.min]:0,'pi'):ICO(k,st[k],'pi'))+'<span>'+pillText(k)+'</span><i>▾</i>';b.classList.toggle('set',!!st[k]);
      b.title=SEL[k]+': '+pillText(k)+' — click to change'});
    $('hDie').disabled=list.length<2;
    if(open)fill();
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&!board.classList.contains('live'))shut()});
  /* v7.8: a double click no longer starts the game — two quick taps on the side arrows did (author 28.11) */
  window.addEventListener('dblclick',e=>{if(board.contains(e.target))e.stopPropagation()},true);

  /* ── v7.2: the time you have (author 27.11: «any time… не очевидно что это время — придумай иной способ выбора времени и название самой вкладки
     тоже»). The button shows a clock; the values are a teacher's moments, each with a clock filled to its share of a 45-minute lesson. A game fits
     when its shortest run fits in your time and it fills a fair part of it (a 2-minute break is not offered for a whole lesson); the closest first.
     Data: «quick» and «5 minute» classroom games ✅ (Semrush, dizajn/2026-11-26-glavnaya-osnovaniya.md); the other three moments are ours ⬜. ── */
  const TIME={'5':5,'10':15,'20':30,'35':45};
  /* v7.4: an icon on every button (author: «миниатюрки и со всеми остальными полями»): the row's own, or the picked value's */
  const SV=(d,cls)=>'<svg class="li '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
  const ICONS={
    grade:'<path d="M7 8V6a5 5 0 0 1 10 0v2"/><rect x="4" y="8" width="16" height="13" rx="3"/><path d="M4 13h16M10 13v2h4v-2"/>',   /* v7.6: a school backpack (author: «поменять иконку для Grade… вводит в заблуждение») */
    goal:'<circle cx="7" cy="7" r="3.5"/><path d="M17 3.5l4 7h-8z"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><path d="M17 13.5v7M13.5 17h7"/>',   /* v7.6: kinds of game — shapes, not a target (author: «изображение цели… не сразу понятно») */
    hol:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 13l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2-.3z"/>',
    sub:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
    'goal:break':'<circle cx="12" cy="4" r="2.4"/><path d="M12 7v7M12 9l-5-3M12 9l5-3M12 14l-4 7M12 14l4 7"/>',
    'goal:review':'<path d="M3 5h8v15H3zM13 5h8v15h-8z"/><path d="M5 9h4M15 9h4M5 12h4"/>',
    'goal:know':'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c1-4 3-6 6-6s5 2 6 6M10 20c1-4 3-6 6-6s5 2 6 6"/>',
    'goal:fun':'<path d="M12 2.5l2.8 5.8 6.3.8-4.6 4.3 1.2 6.3L12 16.6l-5.7 3.1 1.2-6.3L2.9 9.1l6.3-.8z"/>',
    'hol:xmas':'<path d="M12 2l5 7h-3l5 6h-4l4 5H5l4-5H5l5-6H7z"/><path d="M12 20v2"/>',
    'hol:halloween':'<ellipse cx="12" cy="14" rx="8.5" ry="7"/><path d="M12 7c0-2 1-3.5 3-4M9 7.5c-1 3-1 10 0 13M15 7.5c1 3 1 10 0 13"/>',
    'hol:val':'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    'hol:thanks':'<path d="M12 21v-5M12 16c-5 0-8-4-8-9 3 0 5 1 6 2 0-3 1-5 2-7 1 2 2 4 2 7 1-1 3-2 6-2 0 5-3 9-8 9z"/>',
    'sub:math':'<path d="M5 7h6M8 4v6M14 7h6M5 16l5 5M10 16l-5 5M14 16h6M14 20h6"/>',
    'sub:science':'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 14h9"/>',
    'sub:history':'<path d="M3 21h18M4 18h16M6 18V9M10 18V9M14 18V9M18 18V9M3 9l9-5 9 5z"/>',
    'sub:words':'<path d="M3 19l4.5-12L12 19M4.8 15h5.4"/><path d="M15 12.5c1-1 4-1.3 4.5 1V19M19.5 15.5c-2-.4-4.7 0-4.7 1.8 0 1.6 2.4 2 4.7.4"/>'};
  const ICO=(k,v,cls)=>SV(ICONS[k+':'+v]||ICONS[k],cls);
  /* the cards of Holiday and Subject wear the value's icon too */
  ['hol','sub'].forEach(k=>document.querySelectorAll('#chart .frow[data-k="'+k+'"] .pc').forEach(b=>{if(!b.querySelector('svg'))b.insertAdjacentHTML('afterbegin',ICO(k,b.dataset.v))}));
  function PIE(m,cls){const f=Math.min(1,m/45),a=f*2*Math.PI-Math.PI/2,x=12+9*Math.cos(a),y=12+9*Math.sin(a);
    const sec=!m?'':f>=1?'<circle cx="12" cy="12" r="9" class="pf"/>':'<path class="pf" d="M12 12V3A9 9 0 '+(f>.5?1:0)+' 1 '+x.toFixed(2)+' '+y.toFixed(2)+'Z"/>';
    return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" class="pr"/>'+sec+'<path class="ph" d="M12 12V5M12 12l4 3"/></svg>'}
  const TIMES=[['5','5 min','Between lessons, a quick break'],['10','10–15 min','The end of class'],['20','20–30 min','Half a lesson'],['35','A whole lesson','A review day, a Friday']];
  ROWS.min=TIMES.map(([v,l])=>[v,l]);
  document.querySelectorAll('#chart .frow[data-k="min"] .pc[data-v]').forEach(b=>{const t=TIMES.find(x=>x[0]===b.dataset.v);if(!t)return;
    b.querySelector('svg')&&b.querySelector('svg').remove();b.insertAdjacentHTML('afterbegin',PIE(TIME[t[0]]));b.querySelector('span').textContent=t[1];b.dataset.say=t[2];b.title=t[1]+' — '+t[2]});
  {const any=document.querySelector('#chart .frow[data-k="min"] .pc.any');if(any){any.insertAdjacentHTML('afterbegin',PIE(0));any.querySelector('span').textContent='Any length';any.dataset.say='Every game'}}
  Object.assign(MINV,{'5':5,'10':13,'20':25,'35':40});Object.assign(CLOCK,{'5':5,'10':12,'20':25,'35':40});
  const fitsT=g=>{if(!st.min)return true;const T=TIME[st.min];return g.mn<=T&&g.mx>=T/3};
  /* ── v7.1: Holiday and Subject dress the game instead of picking it (author: «Одевают игру Holiday Subject. Согласен»; skeleton
     dizajn/2026-11-27-glavnaya-odezhda-skelet.svg). Grade · Minutes · What for still pick the game. A dressed game goes first; nothing is hidden,
     except the holiday breaks (Santa says, Snowman melt…) — they show only on their own day. Game pages get ?hol= and ?subject= in the address. ── */
  ROWS.sub[1][1]='English';document.querySelectorAll('#chart .frow[data-k="sub"] .pc[data-v="words"] span').forEach(x=>x.textContent='English');
  const band=()=>st.grade==='k2'?'k2':st.grade==='612'?'teens':'35';
  const HOME_HOL=['charades','pictionary','hot-seat','would-you-rather','four-corners','scattergories','classroom-bingo',
    'gtky-bingo','jeopardy','trash','grudge','zap','feet','qqt','escape-room'];   /* the pages that take ?hol= (their sessions, 27.11: GTKY 4.23, Jeopardy 3.8, Review Games 4.17, quest 9.5) */
  const PAGE_SUB=['jeopardy','trash','grudge','zap','feet','qqt','escape-room'];   /* …and ?subject= */
  function dressHol(g,h){return !!h&&(g.bb?(g.hol||[]).includes(h):HOME_HOL.includes(g.id))}
  /* v7.5: a subject keeps only the games it can go into, and goes into them (author on the proposal: «Да, делай») */
  const REVIEW5=['trash','grudge','zap','feet','qqt'];
  const SUBG={math:['hot-seat','pictionary','classroom-bingo'].concat(PAGE_SUB),words:['hot-seat','charades','pictionary','scattergories','classroom-bingo'].concat(PAGE_SUB),
    science:['hot-seat','charades','pictionary','classroom-bingo'].concat(REVIEW5),history:['hot-seat','charades'].concat(REVIEW5)};
  function dressSub(g,s){return !!s&&!!SUBG[s]&&SUBG[s].includes(g.id)}
  const SUBN={math:'math',words:'English',science:'science',history:'history'};
  const HSAY={xmas:'Snow, Santa, gifts',halloween:'Pumpkins, ghosts, candy',val:'Hearts, cards, kind words',thanks:'Turkey, pie, thank you'};
  const SSAY={math:'Numbers, facts, problems',words:'Spelling, vocabulary, reading',science:'Plants, animals, space, matter',history:'People, places, events'};
  ROWS.sub.push(['science','Science'],['history','History']);
  {const row=document.querySelector('#chart .frow[data-k="sub"]');
    ['science','history'].forEach(v=>{row.insertAdjacentHTML('beforeend','<button class="pc" type="button" data-v="'+v+'" aria-pressed="false" title="'+SSAY[v]+'">'+ICO('sub',v)+'<span>'+(v==='science'?'Science':'History')+'</span><small class="cnt"></small></button>');
      const b=row.querySelector('.pc[data-v="'+v+'"]');b.onclick=()=>{st.sub=st.sub===v?'':v;lastK='sub';back=false;refilter()};b.addEventListener('click',()=>shut())})}
  const dressed=g=>!!g&&(dressHol(g,st.hol)||dressSub(g,st.sub));
  const fits6=fits,rank6=rank,deck6=deck,playBoard6=playBoard,openLive6=openLive,openMake6=openMake;
  fits=function(g){const h=st.hol,s=st.sub,m=st.min;st.hol='';st.sub='';st.min='';let ok;try{ok=fits6(g.only?Object.assign({},g,{only:false}):g)}finally{st.hol=h;st.sub=s;st.min=m}
    return ok&&fitsT(g)&&(!s||dressSub(g,s))&&(!g.only||dressHol(g,h))};
  const refilter6=refilter;
  refilter=function(){const keep=lastK==='hol'?cur:null;refilter6();if(keep&&list.includes(keep)){cur=keep;draw()}};
  rank=function(g){return rank6(g)+(dressed(g)?3:0)};
  deck=function(){const g=cur,mine=myList();if(useMine&&mine.length)return mine;
    if(st.hol&&HW[st.hol]&&['charades','pictionary','hot-seat'].includes(g&&g.id))return HW[st.hol][band()];
    if(st.sub==='math'&&['pictionary','hot-seat'].includes(g&&g.id))return MATHW[band()];
    if(st.sub==='science'&&['charades','pictionary','hot-seat'].includes(g&&g.id))return SCIW[band()];
    if(st.sub==='history'&&['charades','hot-seat'].includes(g&&g.id))return HISW[band()];
    return deck6()};
  playBoard=function(g){playBoard6(g);const h=st.hol,P=$('bPlay');if(!h||isReview(g))return;
    if(g.play==='wyr'){const set=HWYR[h][st.grade==='612'?'teens':'kids'];
      const show=()=>{const q=set[wyrI%set.length];P.innerHTML='<div class="colw"><div class="say">Would you rather…</div><div class="wyr"><div>'+q[0]+'<small>← this side of the room</small></div><div>'+q[1]+'<small>that side of the room →</small></div></div></div>'};
      show();btn('tAct','Next question',()=>{wyrI++;show()})}
    else if(g.play==='letter'){const round=()=>{const L=LETTERS[Math.floor(Math.random()*LETTERS.length)];const cs=HCATS[h].slice().sort(()=>Math.random()-.5).slice(0,6);
        P.innerHTML='<div class="colw"><div class="letter"><b>'+L+'</b><ol>'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ol></div></div>'};
      round();btn('tAct','New letter',()=>{round();resetClock()})}
    else if(g.play==='corners'){const nm=HCORN[h];P.querySelectorAll('.corners i').forEach((x,j)=>x.textContent=nm[j]);
      btn('tAct','🎲 Roll a corner',()=>{const c=P.querySelectorAll('.corners i');c.forEach(x=>x.classList.remove('hit'));const j=Math.floor(Math.random()*4);c[j].classList.add('hit');$('pSay').textContent=nm[j]+' — sit down!'})}};
  /* the editor opens with the dressed words when you have none of your own */
  openMake=function(){openMake6();const T=$('mkT');if(!T)return;
    /* the dressed words, unless your own words are in play now */
    if(!useMine){const w=deck();if(w!==deck6()||st.sub==='words'){T.value=w.join('\n');T.dispatchEvent(new Event('input'))}}
    /* the day or the subject is the first topic to try with the AI */
    const tp=st.hol?HNAME[st.hol]:st.sub==='math'?'Math':'';
    if(tp){$('mkEx').querySelector('i').insertAdjacentHTML('afterend','<button type="button" class="dtopic">'+tp+'</button>');
      $('mkEx').querySelector('.dtopic').onclick=()=>{$('mkTopic').value=tp;$('mkAi').click()}}};
  $('bMine').onclick=()=>openMake();
  /* our pages: the bingo set by the day or the subject; every page gets ?hol= and ?subject= (the pages learn them — tasks to their sessions 27.11) */
  openLive=function(){const g=cur;if(!g||!g.our)return openLive6();
    const keep=st.hol,keep2=st.sub;let set='';
    if(g.id==='classroom-bingo')set=st.hol?'':
      st.sub==='math'?{k2:'numbers','35':'times',teens:'fractions'}[band()]:st.sub==='words'?{k2:'dolch-pp','35':'spell35',teens:'spell612'}[band()]:
      st.sub==='science'?{k2:'pic-weather','35':'science35',teens:'elements'}[band()]:'';
    const gr=st.grade==='612'?'68':(st.grade||'any');
    const q='grade='+gr+(g.bb?'':'&min='+minutesOf(g))+(set?'&g='+set:'')+(keep?'&hol='+keep:'')+(keep2?'&subject='+(keep2==='words'?'english':keep2):'');
    location.href=SITE+g.url+(g.url.includes('?')?'&':'?')+q};
  /* the board's dress: a strip along the top, the word on the scheme, the teacher's line says what is inside */
  const DEC={xmas:'<svg viewBox="0 0 400 16" preserveAspectRatio="none"><path d="M0 2Q12.5 12 25 2T50 2T75 2T100 2T125 2T150 2T175 2T200 2T225 2T250 2T275 2T300 2T325 2T350 2T375 2T400 2" fill="none" stroke="#2f6a5a" stroke-width="1.2"/></svg>'+
      '<span class="bulbs">'+Array.from({length:16},(_,i)=>'<i style="--c:'+['#c8102e','#e6a700','#2f6a5a','#1e5aa8'][i%4]+'"></i>').join('')+'</span>',
    halloween:'<span class="hrow">'+Array.from({length:12},(_,i)=>'<b>'+(i%2?'🦇':'🎃')+'</b>').join('')+'</span>',
    val:'<span class="hrow">'+Array.from({length:14},(_,i)=>'<b>'+(i%2?'💗':'❤️')+'</b>').join('')+'</span>',
    thanks:'<span class="hrow">'+Array.from({length:12},(_,i)=>'<b>'+['🍁','🍂','🌽'][i%3]+'</b>').join('')+'</span>'};
  const SCHW={xmas:'SANTA',halloween:'GHOST',val:'HEART',thanks:'TURKEY'},SCHQ={xmas:['snowman','reindeer'],halloween:['ghost','witch'],val:['card','cookie'],thanks:['pie','turkey']};
  let lastDress='';
  const draw7=draw;
  draw=function(){const key=st.hol+'|'+st.sub+'|'+st.grade;if(key!==lastDress){lastDress=key;schKey='';words=[];BBG.sort((a,b)=>(dressHol(b,st.hol)?1:0)-(dressHol(a,st.hol)?1:0))}
    draw7();const g=cur,h=st.hol;
    $('hDecor').className='hdecor'+(h?' on '+h:'');$('hDecor').innerHTML=h?DEC[h]:'';
    if(!g)return;
    /* the scheme: the holiday word in place of the general example */
    const sch=$('sch'),tx=[...sch.querySelectorAll('text')];
    if(h&&g.id==='charades')tx.filter(x=>x.textContent==='CAT').forEach(x=>x.textContent=SCHW[h]);
    const SUBW={science:['ROCKET','VOLCANO'],history:['KNIGHT','PYRAMID'],math:[null,'FRACTION']}[st.sub];   /* v7.5: [Charades, Hot seat] */
    /* the question box of the quiz games: a question of the subject (v7.5) */
    const SUBQ={words:['A synonym for big?','large'],science:['What do plants need?','light'],history:['Who built the pyramids?','Egyptians']}[st.sub];
    if(SUBQ){tx.forEach(x=>{if(x.textContent==='What is 7 × 8?')x.textContent=SUBQ[0];else if(/^56\b/.test(x.textContent))x.textContent=SUBQ[1]+' ✓'})}
    if(!h&&SUBW&&SUBW[0]&&g.id==='charades')tx.filter(x=>x.textContent==='CAT').forEach(x=>x.textContent=SUBW[0]);
    if(g.id==='hot-seat'&&(h||SUBW))tx.filter(x=>x.textContent==='PIZZA').forEach(x=>x.textContent=h?SCHW[h]:SUBW[1]);
    if(h&&g.id==='would-you-rather'){const [a,b]=SCHQ[h];tx.forEach(x=>{if(x.textContent.includes(' or '))x.textContent=a+'  or  '+b+'?';else if(x.textContent==='fly')x.textContent=a;else if(x.textContent==='invisible')x.textContent=b})}
    if(h&&g.id==='classroom-bingo'){const w=HW[h].k2.filter(x=>x.length<=6),K=['cat','sun','tree','book','fish','ball','rain','milk','star'];
      tx.forEach(x=>{const j=K.indexOf(x.textContent);if(j>=0)x.textContent=w[j%w.length]})}   /* the same word on the call and on the card */
    document.querySelectorAll('#deck .gc[data-id]').forEach(b=>{const d=ALL.find(x=>x.id===b.dataset.id);b.classList.toggle('dressed',dressed(d))});
    if(h&&g.id==='four-corners'){const li=$('bSteps').querySelector('li span:last-child');if(li)li.textContent='Name the corners of the room: '+HCORN[h].join(', ')}
    /* v7.8: the Jeopardy board on the scheme wears the subject or the day in its three categories (author: «в Jeopardy… не поменялось у меня animal
       space words, не поменялись на математику») */
    if(g.id==='jeopardy'){const C=h?{xmas:['Santa','Snow','Gifts'],halloween:['Costumes','Candy','Spooky'],val:['Hearts','Friends','Kind words'],thanks:['Food','Thanks','Autumn']}[h]:
        {math:['Add','Times','Shapes'],words:['Spelling','Verbs','Synonyms'],science:['Plants','Space','Weather'],history:['Egypt','Rome','Explorers']}[st.sub];
      if(C){let i=0;tx.forEach(x=>{if(/^(Animals|Space|Words)$/.test(x.textContent)&&i<3)x.textContent=C[i++]})}}
    const note=dressNote(g);if(note)$('bWho').textContent+=' · '+note;
    $('bWho').classList.toggle('dressed',!!note)};
  function dressNote(g){return [holNote(g),subNote(g)].filter(Boolean).join(' · ')}
  function holNote(g){const h=st.hol,n=HNAME[h];
    if(dressHol(g,h)){if(['charades','pictionary','hot-seat'].includes(g.id))return HW[h][band()].length+' '+n+' words';
      if(g.id==='would-you-rather')return n+' questions';if(g.id==='scattergories')return n+' categories';if(g.id==='four-corners')return n+' corners';
      if(g.id==='classroom-bingo')return 'the '+n+' set';if(g.id==='gtky-bingo')return n+' squares';if(g.id==='jeopardy')return 'a '+n+' board';
      if(g.id==='escape-room')return 'a '+n+' room';if(g.bb)return n+' break';return n+' questions'}
    return ''}
  function subNote(g){const s=st.sub,n=SUBN[s];if(!dressSub(g,s))return '';
    if(g.id==='classroom-bingo')return 'a '+n+' set';if(g.id==='escape-room')return n+' puzzles';
    if(PAGE_SUB.includes(g.id)||REVIEW5.includes(g.id))return n+' questions';return n+' words'}

  /* ── v7.12 (28.11): the screen and the feed — the journal table beside the board (author: «на журнальном столике несколько журналов… я могу видеть
     что-то на каждом из них»; on the skeleton dizajn/2026-11-28-glavnaya-stolik-skelet.svg — «Строй А»; «у нас экран и лента», like YouTube).
     Three covers of other games that fit your Grade and Time (the same rank() order as the board; one brain break at most), a click puts one on the
     board and the board's game takes its place on the table; under them the door to every game with the count the author asked for. ── */
  const GLO={k2:'K',35:'3',68:'6',912:'9'},GHI={k2:'2',35:'5',68:'8',912:'12'};
  const gradesOf=g=>{const a=g.g.filter(x=>GLO[x]);return a.length?'Grades '+GLO[a[0]]+'–'+GHI[a[a.length-1]]:''};
  const NB=ALL.filter(g=>g.bb).length,NG=ALL.length-NB;
  $('frame').insertAdjacentHTML('afterend','<aside class="btable" id="bTable" aria-label="More games for your class"><p class="tlab" id="tLab"></p>'+
    '<div class="tcovers" id="tCovers"></div><button class="tdoor" type="button" id="tDoor"><b>All '+ALL.length+' games →</b><span>'+NG+' games · '+NB+' brain breaks</span></button></aside>');
  const TBL=$('bTable');let tIds=[],tDeal=false;
  $('tDoor').onclick=()=>{show('games');board.scrollIntoView({block:'nearest'})};
  $('hDie').addEventListener('click',()=>{tDeal=true},true);   /* the die deals the table anew, too */
  function deal(shuffle){
    let c=list.filter(g=>g!==cur);if(shuffle)c=c.slice(0,14).sort(()=>Math.random()-.5).concat(c.slice(14));
    const out=[];let bb=0;for(const g of c){if(out.length===3)break;if(g.bb){if(bb)continue;bb++}out.push(g.id)}
    return out}
  function paintTable(){const cs=getComputedStyle(board);['--bg','--c','--d','--m'].forEach(v=>TBL.style.setProperty(v,cs.getPropertyValue(v).trim()))}
  function table(){
    const ok=tIds.length&&tIds.every(id=>list.some(g=>g.id===id))&&!tIds.includes(cur&&cur.id)&&tIds.length===Math.min(3,deal(false).length);
    if(tDeal||!ok)tIds=deal(tDeal);tDeal=false;
    const set=[st.grade?pillText('grade'):'',st.min?TIMES.find(x=>x[0]===st.min)[1]:''].filter(Boolean).join(' · ');
    $('tLab').textContent=set?'Also for '+set:'More games';
    $('tCovers').innerHTML=tIds.map(id=>{const g=ALL.find(x=>x.id===id),v=view(g);
      return '<button class="tcover" type="button" data-id="'+id+'" title="Put '+g.sh+' on the board"><span class="tmini sch" data-s="0"><svg viewBox="0 0 200 150" aria-hidden="true">'+schemeOf(g)+'</svg></span>'+
        '<b>'+g.n+'</b><small>'+g.mn+'–'+g.mx+' min · '+(g.bb?'brain break':gradesOf(g))+'</small><span class="tl">'+v.l+'</span></button>'}).join('')||'<p class="tnone">No other game fits all of this.</p>';
    $('tCovers').querySelectorAll('.tcover').forEach(b=>{
      const m=b.querySelector('.tmini');let tm=null;
      b.onmouseenter=()=>{let s=0;const step=()=>{s=s%3+1;m.dataset.s=s;tm=setTimeout(step,1100)};step()};
      b.onmouseleave=()=>{clearTimeout(tm);m.dataset.s=0};
      b.onclick=()=>{const g=ALL.find(x=>x.id===b.dataset.id),k=tIds.indexOf(g.id);if(cur)tIds[k]=cur.id;cur=g;back=false;shut();draw();
        if(window.innerWidth<=900)$('frame').scrollIntoView({behavior:'smooth',block:'start'})}});
    paintTable()}
  const draw12=draw;draw=function(){draw12.apply(this,arguments);table()};
  new MutationObserver(paintTable).observe(board,{attributes:true,attributeFilter:['class']});

  /* ── v7.13 (29.11): the master design of Classroom Bingo, laid on the home page (dizajn/2026-11-28-master-dizajn-bingo.md; author: «Строй»).
     Rule 7 — three values need no menu: Grade is three buttons in the head, one tap picks, a second tap clears (author: «Зачем нам нужно
     дополнительное меню для того, чтобы совершить селектор?… Нажал и результат»). Rule 5 — a setting shows what it changes: each grade says on hover
     how many games it keeps, and the door says how many fit now. The buttons press the same cards as the panel did, so the filter logic is untouched. ── */
  {const old=$('hSet').querySelector('.hp[data-k="grade"]'),seg=document.createElement('span');
    seg.className='hseg';seg.dataset.k='grade';seg.setAttribute('role','group');seg.setAttribute('aria-label','Grade');
    seg.innerHTML=ICO('grade','','li')+ROWS.grade.map(([v,l])=>'<button type="button" data-v="'+v+'" aria-pressed="false">'+plain(l)+'</button>').join('');
    old.replaceWith(seg);
    seg.querySelectorAll('button').forEach(b=>b.onclick=()=>{const pc=document.querySelector('#chart .frow[data-k="grade"] .pc[data-v="'+b.dataset.v+'"]');if(pc)pc.click()})}
  {const top=board.querySelector('.top'),hb=()=>board.style.setProperty('--headb',(top.offsetTop+top.offsetHeight)+'px');new ResizeObserver(hb).observe(top);hb()}
  const fitText=n=>n===1?'1 fits your class':n+' fit your class';
  const draw13=draw;draw=function(){draw13.apply(this,arguments);
    document.querySelectorAll('.hseg[data-k="grade"] button').forEach(b=>{const v=b.dataset.v,on=st.grade===v;b.setAttribute('aria-pressed',String(on));
      b.title=on?'Grades '+b.textContent+' — tap again for every grade':'Grades '+b.textContent+' · '+games(countWith('grade',v))});
    const d=$('tDoor').querySelector('span');d.textContent=(st.grade||st.min||st.goal||st.sub)?fitText(list.length):NG+' games · '+NB+' brain breaks'};
}
