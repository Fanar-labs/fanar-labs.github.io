  /* ══ v4.23 (02.12): the file view keeps the board's height — «перескок… виджет уменьшается и начинает занимать почти всего лишь
       половину экрана по высоте… так быть не должно. У нас должно быть ровненько». The screen holds 16:9 of its width; in the file view
       the column «The file» takes 380 px of that width, so the screen got lower. Now its height is the height it has in the board view. ══ */
  const SCR423 = document.querySelector('.screen'), GKI423 = SCR423.parentElement;
  function fit423() {
    SCR423.style.height = ''; SCR423.style.aspectRatio = '';
    if (VIEW !== 'file' || getComputedStyle(SCR423).aspectRatio === 'auto') return;   /* a phone: the board is as tall as its parts */
    const p = GKI423.parentElement, ps = getComputedStyle(p);
    const avail = p.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    const vh = (window.visualViewport && visualViewport.height) || innerHeight;
    const wb = Math.min(1500, (vh - 74) * 16 / 9, avail);                             /* .gk-in.nocol — the board view */
    const hb = Math.round(wb * 9 / 16), now = SCR423.getBoundingClientRect().height;
    if (hb > now + 1) { SCR423.style.aspectRatio = 'auto'; SCR423.style.height = hb + 'px'; }
  }
  const setView422 = setView;
  setView = function (v) { setView422(v); fit423(); };
  addEventListener('resize', fit423);
