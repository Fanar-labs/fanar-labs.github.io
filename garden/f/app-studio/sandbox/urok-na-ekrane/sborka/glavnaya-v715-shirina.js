/* ── v7.15 (29.11, author «Да, собирай»; skeleton dizajn/2026-11-29-glavnaya-shirina-skelet.svg): the wall takes the width of the screen.
   (1) The name of the game with the die and ▾ moves to the bottom-left corner of the board, above the line «who · minutes», across from Play;
   the head keeps the settings. On the projector (live) and on narrow screens the name stays in the head, as before.
   (2) The feed shows as many games as its height holds (3 on narrow screens). ── */
{
  const nm=board.querySelector('.nm'),top=board.querySelector('.top'),foot=$('bFoot');
  const bid=document.createElement('div'),row=document.createElement('div');
  bid.className='bid';row.className='brow';bid.append(row);foot.prepend(bid);row.append($('bMine'),$('bWho'));
  const wide=matchMedia('(min-width:901px)');
  function place(){
    const down=wide.matches&&!board.classList.contains('live');
    if(down&&nm.parentNode!==bid)bid.prepend(nm);
    else if(!down&&nm.parentNode!==top)top.prepend(nm);
    board.classList.toggle('namedown',down)}
  new MutationObserver(place).observe(board,{attributes:true,attributeFilter:['class']});
  wide.addEventListener('change',place);place();

  const TB=$('bTable');let tq=0;
  function count(){
    let n=3;
    if(wide.matches&&TB.clientHeight){
      const c=TB.querySelector('.tcover'),ch=c?c.offsetHeight:94,door=$('tDoor').offsetHeight,lab=$('tLab').offsetHeight;
      n=Math.max(3,Math.min(8,Math.floor((TB.clientHeight-door-lab-16+8)/(ch+8))))}
    if(n!==window.FC_TN){window.FC_TN=n;draw()}}
  new ResizeObserver(()=>{clearTimeout(tq);tq=setTimeout(count,120)}).observe(TB);
}
