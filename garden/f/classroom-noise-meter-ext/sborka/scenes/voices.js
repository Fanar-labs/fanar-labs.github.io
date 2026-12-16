// v1.5.0 — how to talk, drawn for children who do not read yet: whisper (two heads close, a hand at the mouth) · partner (two, face to face) ·
// table (four around it). Shown on the class windows (overlay.js, «poster»). The colours sit with the style-B scenes.
self.NM_VOICES = self.NM_VOICES || (() => {
  const E = '#2a1a14', W = '#cb5a00';
  const A = { skin: '#f1c9a2', hair: '#7a4426', style: 'short', shirt: '#3f7d5a' }, B = { skin: '#8a5a38', hair: '#3b2418', style: 'curly', shirt: '#c0442e' };
  const C = { skin: '#f6dcc0', hair: '#b8561f', style: 'pony', shirt: '#2d6e73' }, D = { skin: '#c68a5a', hair: '#4a2c1d', style: 'bob', shirt: '#eaa928' };
  // one child: dir −1 looks left, 1 looks right; open — the mouth is talking
  function kid(x, y, r, k, dir, open) {
    const n = v => Math.round(v * 10) / 10, p = (a, b) => `${n(x + a * r)} ${n(y + b * r)}`, d = dir * 0.26, s = n(r * 0.085);
    let back = '', top = '';
    if (k.style === 'bob') back = `<path d="M${p(-1.08, -.1)} C${p(-1.1, -1.32)} ${p(1.1, -1.32)} ${p(1.08, -.1)} L${p(1.12, .78)} Q${p(.9, 1)} ${p(.66, .84)} L${p(-.66, .84)} Q${p(-.9, 1)} ${p(-1.12, .78)} Z" fill="${k.hair}"/>`;
    if (k.style === 'pony') back = `<path d="M${p(-dir * .7, -.7)} C${p(-dir * 1.7, -1.1)} ${p(-dir * 1.75, .2)} ${p(-dir * 1.25, .55)} C${p(-dir * 1.3, .1)} ${p(-dir * 1.1, -.2)} ${p(-dir * .8, -.3)} Z" fill="${k.hair}"/>`;
    if (k.style === 'curly') { top = `<g fill="${k.hair}">`; for (const [a, b, q] of [[-.86, -.42, .3], [-.6, -.8, .34], [-.2, -1, .36], [.22, -1, .36], [.62, -.8, .34], [.86, -.42, .3]]) top += `<circle cx="${n(x + a * r)}" cy="${n(y + b * r)}" r="${n(q * r)}"/>`; top += `</g><path d="M${p(-.82, -.52)} Q${p(0, -1.05)} ${p(.82, -.52)} L${p(.6, -.86)} L${p(0, -1.1)} L${p(-.6, -.86)} Z" fill="${k.hair}" stroke="none"/>`; }
    else top = `<path d="M${p(-1, -.05)} C${p(-1.06, -1.36)} ${p(1.06, -1.36)} ${p(1, -.05)} Q${p(.86, -.5)} ${p(.4 + d, -.58)} Q${p(-.2 + d, -.36)} ${p(-.62, -.5)} Q${p(-.9, -.42)} ${p(-1, -.05)} Z" fill="${k.hair}"/>`;
    const eye = sx => `<ellipse cx="${n(x + (d + sx) * r)}" cy="${n(y + .06 * r)}" rx="${n(.085 * r)}" ry="${n(.115 * r)}" fill="${E}" stroke="none"/>`;
    const cheek = sx => `<circle cx="${n(x + (d + sx) * r)}" cy="${n(y + .42 * r)}" r="${n(.15 * r)}" fill="#e07a5f" opacity=".45" stroke="none"/>`;
    const mouth = open ? `<ellipse cx="${n(x + d * r)}" cy="${n(y + .5 * r)}" rx="${n(.19 * r)}" ry="${n(.16 * r)}" fill="#8c2f28" stroke-width="${n(s * .7)}"/>` : `<path d="M${p(d - .24, .44)} Q${p(d, .66)} ${p(d + .24, .44)}" fill="none"/>`;
    return `<g stroke="${E}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round">${back}
    <path d="M${p(-1.2, 2.15)} Q${p(-1.15, 1.12)} ${p(-.3, 1.08)} L${p(.3, 1.08)} Q${p(1.15, 1.12)} ${p(1.2, 2.15)} Z" fill="${k.shirt}"/><path d="M${p(-.3, .8)} L${p(-.3, 1.08)} Q${p(0, 1.32)} ${p(.3, 1.08)} L${p(.3, .8)} Z" fill="${k.skin}"/>
    <circle cx="${n(x - r * .98)}" cy="${n(y + r * .12)}" r="${n(r * .19)}" fill="${k.skin}"/><circle cx="${n(x + r * .98)}" cy="${n(y + r * .12)}" r="${n(r * .19)}" fill="${k.skin}"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${k.skin}"/>${top}${eye(-.34)}${eye(.34)}${cheek(-.46 - d * .3)}${cheek(.46 - d * .3)}${mouth}</g>`;
  }
  const waves = (x, y, dir, n, s) => { let o = ''; for (let i = 0; i < n; i++) { const a = s * (1 + i * .75); o += `<path d="M${x + dir * a * .5} ${y - a * .8} Q${x + dir * a * 1.15} ${y} ${x + dir * a * .5} ${y + a * .8}" fill="none" stroke="${W}" stroke-width="${(s * .26).toFixed(1)}" stroke-linecap="round"/>`; } return o; };
  const svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">${inside}</svg>`;
  return {
    quiet: svg(300, 210, kid(202, 96, 50, B, -1, false) + kid(90, 96, 50, A, 1, true) +
      `<path d="M132 108 C138 98 150 100 152 112 C154 128 146 142 134 146 C126 136 126 120 132 108 Z" fill="${A.skin}" stroke="${E}" stroke-width="4" stroke-linejoin="round"/><path d="M134 146 Q128 176 112 190" fill="none" stroke="${E}" stroke-width="16" stroke-linecap="round"/><path d="M134 146 Q128 176 112 190" fill="none" stroke="${A.shirt}" stroke-width="9" stroke-linecap="round"/>`),
    partner: svg(370, 210, kid(86, 92, 50, C, 1, true) + kid(284, 92, 50, B, -1, false) + waves(150, 112, 1, 2, 20)),
    group: svg(470, 232, `<g transform="translate(18 0)">` + kid(150, 66, 38, A, 1, true) + kid(290, 66, 38, D, -1, false) + waves(198, 84, 1, 2, 15) + `<ellipse cx="220" cy="184" rx="186" ry="42" fill="#c9873f" stroke="${E}" stroke-width="4"/>` + kid(58, 112, 40, C, 1, false) + kid(382, 112, 40, B, -1, false) + '</g>'),
  };
})();
