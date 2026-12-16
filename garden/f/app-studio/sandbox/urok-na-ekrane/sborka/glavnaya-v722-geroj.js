/* ── v7.22 (02.12, author: «у тебя есть игры, которые не входят ни в какие страницы, и при этом там нужно показывать действия… ты тоже
   берешь этого самого дымка, человечка»): the hero of Brain Breaks 0.56 on the home page.
   One source: the build cuts the hero (malDraw), the poses and the skeleton (ACT, drawPose) out of classroom-brain-breaks-v0.56.html, and
   the move of every break is read from that page's own data by sborka/glavnaya-v722-pozy.js — nothing here is a copy by hand.
   (1) A brain break on the board: the hero sits, stands up, does the break's move, sits down — the same steps and timing as the How to play
       of the Brain Breaks page. Twice, then it stops on the move (the hero's rhythm: «несколько раз и замирает»); the mouse over the
       picture plays it once more. A cover in the feed shows the hero in the move, still; the mouse over it plays the move.
   (2) The games: where the scheme had a person (a dot, a circle, a stick figure), the hero stands, sits or acts.
       The steps of a scheme run twice and stay on the last one. ── */
const HERO=(function(){
  const S={who:'k2'};
/*@ENGINE@*/
  return {ACT,drawPose,st,si,mixP,ease,STAND,S};
})();
const HPOZ=/*@POZY@*/{};
const HFIG=/*@FIG@*/'';
const HNS='http://www.w3.org/2000/svg';
/* the hero's class: the grade picked; with none — a break's youngest grade, a game's middle one */
const heroWho=g=>{const G=st.grade;if(G)return G==='k2'?'k2':G==='35'?'35':'612';
  if(g&&g.bb){const a=g.g||[];return a.includes('k2')?'k2':a.includes('35')?'35':'612'}return '35'};
function heroWork(){const w=document.createElementNS(HNS,'svg');w.setAttribute('viewBox','0 -12 200 234');w.innerHTML=HFIG;return w}
const HWK=heroWork();
/* one frame: the page's skeleton dressed by the hero, as markup — the light of the beam, then the shadow.
   o.flat — without the soft shadow on the wall (the small figures in a scheme); o.shut — eyes closed */
function heroMark(w,p,who,o){o=o||{};HERO.S.who=who;HERO.drawPose(w,p);
  const m=w.__mal.cloneNode(true);if(o.flat&&m.firstChild)m.firstChild.remove();
  let s=(o.beam===false?'':w.firstChild.outerHTML)+m.outerHTML;
  if(o.shut)s=s.replace(/(<ellipse [^>]*?ry=")([\d.]+)("[^>]*style="fill:#fbf3e2;stroke:none"\/?>)/g,(_,a,r,b)=>a+(r*.16).toFixed(1)+b);
  return s}
/* the hero inside a scheme (200 × 150): feet at (x, y), k — its size (1 = the Brain Breaks board) */
const heroAt=(x,y,k,inner,flip)=>'<g transform="translate('+x+' '+y+') scale('+(flip?-k:k)+' '+k+') translate(-100 -216)">'+inner+'</g>';
const MINIP={stand:()=>HERO.st({}),sit:()=>HERO.si({}),
  walk:()=>HERO.st({lh:[86,120],rh:[116,130],lf:[90,214],rf:[112,212]}),
  cheer:()=>HERO.st({lh:[70,40],rh:[132,40]}),
  cat:()=>HERO.st({dy:12,bend:.25,lh:[80,44],rh:[120,44]}),                 /* Charades: «CAT» — hands up by the head, paws */
  draw:()=>HERO.st({rh:[176,40],lh:[84,132],lean:6}),                        /* Pictionary: draws on the whiteboard, up and to the right */
  give:()=>HERO.st({rh:[150,118],lh:[78,132]})};                            /* Quiz Quiz Trade: holds out the card */
const MINIC={};
function mini(pose,who,o){o=o||{};const key=pose+'|'+who+'|'+(o.shut?1:0)+(o.beam===false?0:1);
  return MINIC[key]||(MINIC[key]=heroMark(HWK,MINIP[pose](),who,{flat:true,shut:o.shut,beam:o.beam}))}
const sWho=()=>heroWho(cur&&!cur.bb?cur:null);

/* the moving people of Four corners and Would you rather: the hero walks where the dot went.
   Every other dot: a crowd of small shadows reads as insects (the author turned down «таракан» on 29.11), half as many, bigger, read as children */
dots=function(arr){const w=sWho();return arr.filter((_,i)=>i%2===0).map(([x,y,tx,ty,c])=>'<g class="dot hdot'+(c?' '+c:'')+'" style="--x:'+(tx-x)+'px;--y:'+(ty-y)+'px">'+heroAt(x,y+17,.15,mini('walk',w))+'</g>').join('')};
/* a class at its desks (Hot seat, Charades, Trashketball): the hero sits.
   One row of the class, not two, for the same reason: two rows of seven became one of five (the second row, lower than 130, is dropped) */
kids=function(y,n,x0,x1,cls,shut){if(y>=130)return '';const w=sWho(),m=n>5?5:n,k=n>5?.125:.11;let s='';
  for(let i=0;i<m;i++){const x=x0+(x1-x0)*i/(m-1);s+=heroAt(x,147,k,mini('sit',w,{shut}))}return s};
{
  const C0=SCH.charades,H0=SCH.hotseat,Q0=SCH.qqt,B0=SCH.bingo;
  SCH.charades=function(draw){let s=C0(draw);const w=sWho();
    /* the class closes its eyes in step 1: the same heroes with their eyes shut, not white dashes over dots */
    s=s.replace(/<g class="pop only1">(<path d="M[^"]+" style="stroke:var\(--bg\);stroke-width:1\.4"\/>)+<\/g>/,'');
    const open=kids(112,7,40,160)+kids(132,7,40,160),shut=kids(112,7,40,160,'',1)+kids(132,7,40,160,'',1);
    s=s.replace(open,'<g class="pop not1">'+open+'</g><g class="pop only1">'+shut+'</g>');
    /* the label stood on the feet of the row (y 148): now under the actor, above the heads */
    s=s.replace('<text class="pop only1" x="100" y="148"','<text class="pop only1" x="100" y="'+(draw?'96':'98')+'"');
    if(draw)s=s.replace('<circle class="fillc" cx="104" cy="44" r="7"/><path class="ink" d="M104 51v18M104 56l8-10"/>',
      '<g class="pop upto1">'+heroAt(98,82,.2,mini('stand',w))+'</g><g class="pop on2">'+heroAt(98,82,.2,mini('draw',w))+'</g>');
    else s=s.replace(/<g transform="translate\(100 40\)">[\s\S]*?<\/g>/,
      '<g class="pop upto1">'+heroAt(100,84,.21,mini('stand',w))+'</g><g class="pop on2">'+heroAt(100,84,.21,mini('cat',w))+'</g>');
    return s};
  SCH.hotseat=function(){let s=H0();const w=sWho();
    s=s.replace('<path class="ink" d="M88 68h24M92 68v10M108 68v10"/>','');
    return s.replace('<circle class="fillc mv m1" cx="20" cy="58" r="7" style="--x:80px;--y:0px"/>',
      '<g class="mv m1" style="--x:80px;--y:0px"><g class="pop only0">'+heroAt(20,80,.15,mini('walk',w))+'</g><g class="pop on1">'+heroAt(20,82,.15,mini('sit',w))+'</g></g>')};
  SCH.qqt=function(){let s=Q0();const w=sWho();
    const kid=(x,dir)=>'<circle class="fillc" cx="'+x+'" cy="62" r="9"/><path class="ink" d="M'+x+' 71v30M'+x+' 101l-10 26M'+x+' 101l10 26M'+x+' 80l'+(dir*16)+' 6" style="stroke-width:3"/>';
    return s.replace(kid(50,1),heroAt(50,130,.34,mini('give',w))).replace(kid(150,-1),heroAt(150,130,.34,mini('give',w),1))};
  SCH.bingo=function(meet){let s=B0(meet);if(!meet)return s;const w=sWho();
    return s.replace('<circle class="fillc mv m1" cx="20" cy="120" r="6" style="--x:12px;--y:-24px"/>','<g class="mv m1" style="--x:12px;--y:-24px">'+heroAt(20,134,.12,mini('walk',w))+'</g>')
      .replace('<circle class="fillc" cx="44" cy="96" r="6"/>',heroAt(44,110,.12,mini('stand',w),1))};
}

/* ── a break on the board ── */
const HB={raf:0,w:null,el:null,a:'still',len:4,base:'stand',who:'k2',s:0,at:0,from:null,last:null,cyc:0,frozen:false,g:null};
const hReduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the frame that shows the move best: the hands and feet farthest from standing still (the move is sampled, not guessed) */
const HBEST={};
function heroBest(a,len,base){const k=a+'|'+base;if(HBEST[k])return HBEST[k];const A=HERO.ACT[a]||HERO.ACT.still,S0=HERO.STAND;
  const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);let best=null,bv=-1;
  for(let t=0;t<=Math.min(4,Math.max(1.2,len));t+=.05){let p;try{p=A(t,len,base)}catch(e){p=HERO.st({})}
    const v=d(p.lh,S0.lh)+d(p.rh,S0.rh)+d(p.lf,S0.lf)+d(p.rf,S0.rf)+Math.abs(p.dy)*.6+Math.abs(p.dx)+Math.abs(p.lean)*.6+Math.abs(p.bend)*30;
    if(v>bv+1e-6){bv=v;best=p}}
  return HBEST[k]=best}
function heroPose(now){const s=HB.s,t=(now-HB.at)/1000,A=HERO.ACT;let p;
  if(HB.frozen)return heroBest(HB.a,HB.len,HB.base);
  try{p=s===2?A[HB.a](t,HB.len,HB.base):s===1&&HB.base!=='sit'?A.stand(t):HERO.si({})}catch(e){p=HERO.st({})}
  if(HB.from&&t<.35)p=HERO.mixP(HB.from,p,HERO.ease(t/.35));
  return p}
function heroPaint(now){HB.last=heroPose(now);HB.el.innerHTML=heroMark(HB.w,HB.last,HB.who)}
function heroFrame(){HB.raf=0;if(!HB.el||!HB.el.isConnected)return;heroPaint(performance.now());if(!HB.frozen)HB.raf=requestAnimationFrame(heroFrame)}
function heroStep(i){
  /* twice through the steps; the second time it stops on the move */
  if(i===3&&HB.cyc>=1){HB.from=HB.last;HB.frozen=true;HB.s=2;schS=2;setStep(2);if(!HB.raf)heroFrame();return}
  if(i===0&&HB.s===3)HB.cyc++;
  HB.s=i;schS=i;HB.from=i===0?null:HB.last;HB.at=performance.now();setStep(i);
  if(!HB.raf)heroFrame();
  clearTimeout(schT);schT=setTimeout(()=>heroStep((i+1)%4),i===0?700:i===3?3400:2400)}
function heroStop(){clearTimeout(schT);if(HB.raf)cancelAnimationFrame(HB.raf);HB.raf=0;HB.el=null}
function heroPlay(){HB.frozen=false;HB.cyc=0;HB.s=0;if(hReduce){HB.frozen=true;HB.s=2;schS=2;setStep(2);heroFrame();return}heroStep(0)}
/* the steps of a game: twice, then they stay on the last one */
function stepsPlay(){let cyc=0;schS=0;setStep(0);clearTimeout(schT);
  if(hReduce){schS=3;setStep(3);return}
  const loop=()=>{schT=setTimeout(()=>{if(schS===3&&++cyc>=2)return;schS=(schS+1)%4;setStep(schS);loop()},schS===0?700:schS===3?3400:2400)};loop()}
const schemeOf6=schemeOf;
schemeOf=function(g){if(!g.bb)return schemeOf6(g);
  const P=HPOZ[g.slug]||['still',4,'stand'];return heroAt(100,146,.56,mini0(heroBest(P[0],P[1],P[2]),heroWho(g)))};
function mini0(p,who){return heroMark(HWK,p,who,{})}
setScheme=function(g){
  const key=g.id+(isReview(g)?':r':'')+'|'+heroWho(g);if(key===schKey)return;schKey=key;
  heroStop();
  if(g.bb){const P=HPOZ[g.slug]||['still',4,'stand'];
    $('sch').innerHTML='<svg viewBox="0 0 200 150" class="hsvg">'+heroAt(100,146,.56,'<g class="hbig"></g>')+'</svg>';
    Object.assign(HB,{w:heroWork(),el:$('sch').querySelector('.hbig'),a:P[0],len:P[1],base:P[2],who:heroWho(g),g,last:null,from:null});
    heroPlay()}
  else{$('sch').innerHTML='<svg viewBox="0 0 200 150">'+schemeOf(g)+'</svg>';stepsPlay()}
};
/* the mouse over a picture that has stopped plays it once more */
$('howp').addEventListener('mouseenter',()=>{const g=cur;if(!g||board.classList.contains('live'))return;
  if(g.bb){if(HB.frozen&&HB.el&&HB.el.isConnected){HB.cyc=1;HB.frozen=false;heroStep(0)}}
  else if(schS===3){const k=schKey;schKey='';setScheme(g);schKey=k}});

/* ── the covers in the feed: the hero in its move, still; the mouse over a cover plays it (a break: the move; a game: its steps, twice) ── */
function coverLife(){
  document.querySelectorAll('#tCovers .tcover').forEach(b=>{
    const g=ALL.find(x=>x.id===b.dataset.id),m=b.querySelector('.tmini');if(!g||!m)return;let tm=0,raf=0;
    if(g.bb){const P=HPOZ[g.slug]||['still',4,'stand'],w=heroWork(),who=heroWho(g),gg=m.querySelector('svg>g');let t0=0;
      const fr=()=>{const t=(performance.now()-t0)/1000;if(t>4.8){gg.innerHTML=mini0(heroBest(P[0],P[1],P[2]),who);raf=0;return}
        let p;try{p=HERO.ACT[P[0]](t,P[1],P[2])}catch(e){p=HERO.st({})}gg.innerHTML=heroMark(w,p,who);raf=requestAnimationFrame(fr)};
      b.onmouseenter=()=>{if(hReduce||raf)return;t0=performance.now();raf=requestAnimationFrame(fr)};
      b.onmouseleave=()=>{}}
    else{b.onmouseenter=()=>{let s=0,n=0;clearTimeout(tm);const step=()=>{s=s%3+1;m.dataset.s=s;if(s===3&&++n>=2)return;tm=setTimeout(step,1100)};step()};
      b.onmouseleave=()=>{clearTimeout(tm);m.dataset.s=0}}})}
{const draw22=draw;draw=function(){draw22.apply(this,arguments);coverLife()}}
