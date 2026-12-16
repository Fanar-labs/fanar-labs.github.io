/* ── v7.17: (1) the funclass.games mark moves into the head of the board, on one line with the settings (wide screens, not on the projector);
   (2) Time and What for drop down as a list under their button; (3) the Grade sign is a graduation cap — the old one read as a padlock
   (author: «Он выглядит скорее как замок»). ── */
{
  const rail=document.querySelector('.v7 .acard.wall>.rail'),mark=rail&&rail.querySelector('.railmark'),top=board.querySelector('.top');
  const wide=matchMedia('(min-width:901px)');
  function seat(){
    if(!mark)return;
    const up=wide.matches&&!board.classList.contains('live');
    if(up&&mark.parentNode!==top)top.prepend(mark);
    else if(!up&&mark.parentNode!==rail)rail.prepend(mark);
    rail.classList.toggle('gone',up)}
  new MutationObserver(seat).observe(board,{attributes:true,attributeFilter:['class']});
  wide.addEventListener('change',seat);seat();

  const P=$('bPanel'),DROP=['min','goal'];
  function drop(){
    const k=P.dataset.k,on=wide.matches&&board.classList.contains('paneling')&&DROP.includes(k);
    P.classList.toggle('drop',on);
    if(!on){P.style.top='';return}
    const b=document.querySelector('#hSet [data-k="'+k+'"]');if(!b)return;
    const br=board.getBoundingClientRect(),r=b.getBoundingClientRect(),w=Math.min(380,br.width-35);
    P.style.setProperty('--dl',Math.max(17,Math.min(r.left-br.left,br.width-w-17))+'px');
    P.style.setProperty('--dt',(r.bottom-br.top+8)+'px');
    P.style.top=(r.bottom-br.top+8)+'px'}
  new MutationObserver(drop).observe(P,{attributes:true,attributeFilter:['data-k']});
  new MutationObserver(drop).observe(board,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',drop);

  const de=document.documentElement,pw=()=>de.style.setProperty('--pw',de.clientWidth+'px');
  new ResizeObserver(pw).observe(de);pw();

  const cap='<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 10v6"/>';
  const gi=document.querySelector('#hSet .hseg[data-k="grade"]>svg');if(gi)gi.innerHTML=cap;
}
