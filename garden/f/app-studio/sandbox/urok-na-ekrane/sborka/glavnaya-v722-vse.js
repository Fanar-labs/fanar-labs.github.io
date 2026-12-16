/* ── v7.22 (02.12): the panel of every game.
   (1) Find a game by name (author, letter of 02.12 on garden-meta/AGENTY.md: «Просто и незатейливая… сразу бы найти мой любимый Simon
       Says»). A field over the list, as in Brain Breaks 0.55: by name, any case, across all 76; the rows keep only what matches, the brain
       breaks open in full; nothing found — one short line. The die and the feed do not listen to it: it is only the list.
   (2) The holiday breaks are not faded with no holiday picked (author: «серые… Doesn't fit your settings», Heartbeat check). They stand in a
       row of their own, each with its day on it, and open on the board as they are. The die and the feed still keep them for their day.
       With another day picked they fade, and the hover says which day they are for.
   (3) The door under the feed opens the panel and, pressed again, closes it (author: «повторное нажатие должно закрывать»). ── */
{
  const YRB=BBG.filter(g=>!g.only),HOLB=BBG.filter(g=>g.only);
  const fitsDeck=g=>g.only&&!st.hol?fits(Object.assign({},g,{only:false})):fits(g);
  const hOf=g=>(g.hol||[])[0];
  /* the day's own sign — the same one its card wears in the Holiday list */
  const HICO=v=>{const s=document.querySelector('#chart .frow[data-k="hol"] .pc[data-v="'+v+'"] svg');return s?s.outerHTML.replace('<svg','<svg aria-hidden="true"'):''};
  /* the days in the order they come from today (the nearest first, as the Holiday button does) */
  const HDATE={halloween:[9,31],thanks:[10,26],xmas:[11,25],val:[1,14]};
  const ahead=h=>{const n=new Date(),d=HDATE[h];if(!d)return 999;let t=new Date(n.getFullYear(),d[0],d[1]);if(t<n)t=new Date(n.getFullYear()+1,d[0],d[1]);return (t-n)/864e5};
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const dg=document.querySelector('#bPanel .dgames');
  dg.insertAdjacentHTML('afterbegin','<div class="dfind"><input class="gfind" id="gFind" type="search" placeholder="Find a game by name" autocomplete="off" spellcheck="false" aria-label="Find a game by name"><span class="gfn" id="gFindN" aria-live="polite"></span></div>');
  const F=$('gFind'),qOf=()=>F.value.trim().toLowerCase();
  F.addEventListener('input',()=>{drawDeck();$('deck').scrollTop=0});
  F.addEventListener('keydown',e=>{if(e.key==='Escape'&&F.value){e.stopPropagation();F.value='';drawDeck()}
    if(e.key==='Enter'){const b=$('deck').querySelector('.gc[data-id]');if(b)b.click()}});
  function card22(g){const f=fitsDeck(g),on=cur&&cur.id===g.id,h=g.only?hOf(g):'';
    const why=f?'':h&&st.hol&&st.hol!==h?'A '+HNAME[h]+' break — for its day · ':'Doesn’t fit your settings · ';
    return '<button class="gc'+(on?' now':f?'':' sunk')+(h?' hbk':'')+'" type="button" data-id="'+g.id+'" title="'+(on?'On the board now':why+'Put '+g.sh+' on the board')+'"'+(on?' aria-current="true"':'')+'>'+
      '<span>'+g.sh+'</span>'+(h?'<em class="hlab">'+HICO(h)+HNAME[h]+'</em>':'')+(g.mine?'<i title="Takes your own questions or words">✎</i>':'')+'</button>'}
  const row=(t,sub,gs,cls,more)=>'<div class="drow'+(cls?' '+cls:'')+'"><div class="rh"><span>'+t+'</span>'+(sub?'<span>'+sub+'</span>':'')+(more||'')+'</div><div class="pockets">'+gs.map(card22).join('')+'</div></div>';
  drawDeck=function(){
    const q=qOf(),hit=g=>!q||g.n.toLowerCase().includes(q)||g.sh.toLowerCase().includes(q);let h='',n=0;
    KINDS.forEach(([t,ids])=>{
      if(ids){const gs=ids.map(id=>G.find(g=>g.id===id)).filter(hit);n+=gs.length;if(gs.length)h+=row(t,'',gs);return}
      /* the year-round breaks: three, «+ N more» opens them all; a search shows every match */
      const fit=YRB.filter(fitsDeck),sorted=fit.concat(YRB.filter(g=>!fitsDeck(g))).filter(hit);n+=sorted.length;
      if(sorted.length){let shown=q||bbOpen?sorted:sorted.slice(0,3);
        if(!q&&!bbOpen&&cur&&cur.bb&&!cur.only&&!shown.includes(cur))shown=[shown[0],shown[1],cur];
        const more=q||sorted.length<=3?'':'<button class="gc more" type="button" id="bbMore">'+(bbOpen?'Show fewer':'+ '+(sorted.length-3)+' more')+'</button>';
        h+=row(t,q?sorted.length+' found':fit.length+' of '+YRB.length+' fit',shown,bbOpen||q?'open':'',more)}
      /* the holiday breaks — a row of their own, the day picked (or the nearest) first */
      const hs=HOLB.slice().sort((a,b)=>((hOf(b)===st.hol)-(hOf(a)===st.hol))||ahead(hOf(a))-ahead(hOf(b))).filter(hit);n+=hs.length;
      if(hs.length){const mine=st.hol?HOLB.filter(g=>hOf(g)===st.hol).length:0;
        h+=row('Holiday breaks',q?hs.length+' found':st.hol?(mine?mine+' for '+HNAME[st.hol]:'none for '+HNAME[st.hol]):HOLB.length+' · each for its day',hs,'open hrow')}
    });
    if(!n)h='<p class="dnone">No game called “'+esc(F.value.trim())+'”</p>';
    $('deck').innerHTML=h;$('gFindN').textContent=q?n+' of '+ALL.length:'';
    const now=$('deck').querySelector('.gc.now');if(now&&!q){const p=now.parentElement;if(p.scrollWidth>p.clientWidth+1)p.scrollLeft=Math.max(0,now.offsetLeft-(p.clientWidth-now.offsetWidth)/2)}
    $('deck').querySelectorAll('.gc[data-id]').forEach(b=>b.onclick=()=>{const g=ALL.find(x=>x.id===b.dataset.id);if(cur&&cur.id===g.id)return;cur=g;back=false;draw();
      if(window.innerWidth<=900)$('frame').scrollIntoView({behavior:'smooth',block:'start'})});
    const m=$('bbMore');if(m)m.onclick=()=>{bbOpen=!bbOpen;drawDeck()};
  };
  /* the door: opens every game, pressed again closes it; it shows that it is open */
  const door=$('tDoor'),PN=$('bPanel');
  door.innerHTML='<svg class="dic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>'+
    '<b>All '+ALL.length+' games</b><span>'+door.querySelector('span').textContent+'</span><i class="dch" aria-hidden="true"></i>';
  const isOpen=()=>!PN.hidden&&PN.dataset.k==='games';
  door.onclick=()=>{const was=isOpen();$('bName').onclick();if(!was){board.scrollIntoView({block:'nearest'});if(window.innerWidth>900)setTimeout(()=>F.focus({preventScroll:true}),0)}};
  const doorState=()=>{const o=isOpen();door.setAttribute('aria-expanded',String(o));door.classList.toggle('on',o);
    door.title=o?'Close the list of every game':'Every game and brain break in one list — find one by name'};
  new MutationObserver(doorState).observe(PN,{attributes:true,attributeFilter:['hidden','data-k']});doorState();
  /* the panel is for every game: a search left from the last visit is cleared when it opens again */
  new MutationObserver(()=>{if(!isOpen()&&F.value){F.value='';drawDeck()}}).observe(PN,{attributes:true,attributeFilter:['hidden','data-k']});
  /* (4) The master design after 29.11 (OBSHCHIE-PRAVILA rules 27–28: no prose on the screen, a line of chunks is not prose; the explanation
     goes to the hover of its own control):
     - a holiday break on the board with no day picked says its day in the line of chunks: «Whole class · 1–5 min · get moving · Valentine’s»;
     - a cover in the feed: the line of chunks «who · minutes · grades», its sentence goes to the hover;
     - the panel's line under its title goes to the hover of the title. */
  const draw22v=draw;draw=function(){draw22v.apply(this,arguments);const g=cur,w=$('bWho');
    if(g&&g.only&&!(g.hol||[]).includes(st.hol)&&!board.classList.contains('live')){const n=HNAME[hOf(g)];if(n&&!w.textContent.includes(n))w.textContent+=' · '+n}
    document.querySelectorAll('#tCovers .tcover').forEach(b=>{const c=ALL.find(x=>x.id===b.dataset.id),tl=b.querySelector('.tl'),sm=b.querySelector('small');if(!c||!tl||b.dataset.ch)return;
      b.dataset.ch=1;b.title=tl.textContent+' — put it on the board';
      sm.textContent=[c.who,c.mn+'–'+c.mx+' min',c.bb?(c.only?HNAME[hOf(c)]+' break':'brain break'):gradesOf2(c)].join(' · ')})};
  const GLO2={k2:'K',35:'3',68:'6',912:'9'},GHI2={k2:'2',35:'5',68:'8',912:'12'};
  const gradesOf2=g=>{const a=g.g.filter(x=>GLO2[x]);return a.length?'Grades '+GLO2[a[0]]+'–'+GHI2[a[a.length-1]]:''};
  const pn=$('pNote'),ph=pn.closest('.phead');
  new MutationObserver(()=>{ph.title=pn.textContent}).observe(pn,{childList:true,characterData:true,subtree:true});
  drawDeck();draw();
}
