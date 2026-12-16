/* ── v7.16: the picture of the game is the big button — a click on the scheme or the steps presses the one button (Make the game / Play /
   Play the break). Not while the game runs, not while the sheet is open, not while the list of all games is open (that click only closes it). ── */
{
  const hp=$('howp'),go=$('goBtn'),bn=$('bName');
  hp.classList.add('tap');
  hp.addEventListener('click',()=>{
    if(board.classList.contains('live')||board.classList.contains('facing'))return;
    if(bn.getAttribute('aria-expanded')==='true')return;
    if(go.disabled||go.hidden||!go.offsetParent)return;
    go.click()});
}
