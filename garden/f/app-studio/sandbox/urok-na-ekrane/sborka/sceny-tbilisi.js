/* v1.15 — the six style-B (Tbilisi) scenes, taken from the probes by sborka/sceny_iz_prob.py; do not edit here, edit the probe */
const TB = {};
TB.kittens = (() => {
const KP = {
  light:  {name: 'Light', bg: '#f3ead9', cap: '#5b1f1a', edge: '#5b1f1a', ginger: '#e3893b', stripe: '#b8561f', cream: '#fbf3e2', patch: '#9aa7b0', basket: '#c9873f', basket2: '#e8b56a', blanket: '#3f7d5a', blanket2: '#eda48c', star: '#e9b544', moon: '#e9b544', eye: '#fffaf0', iris: '#4f9a70', pupil: '#2a1210', pink: '#ee8f86'},
  dark:   {name: 'Dark', bg: '#213a4a', cap: '#f6e7c4', edge: '#2a1210', ginger: '#e8913f', stripe: '#b8561f', cream: '#fbf3e2', patch: '#9aa7b0', basket: '#c9873f', basket2: '#e8b56a', blanket: '#4f9a70', blanket2: '#f2b39b', star: '#f6cf3d', moon: '#f6e7c4', eye: '#fffaf0', iris: '#4f9a70', pupil: '#2a1210', pink: '#ee8f86'},
  colour: {name: 'Colour', bg: '#1d3570', cap: '#f6e7c4', edge: '#2a1210', ginger: '#e8913f', stripe: '#b8561f', cream: '#fbf3e2', patch: '#9aa7b0', basket: '#c9873f', basket2: '#e8b56a', blanket: '#4f9a70', blanket2: '#f2b39b', star: '#f6cf3d', moon: '#f6cf3d', eye: '#fffaf0', iris: '#4f9a70', pupil: '#2a1210', pink: '#ee8f86'}
};
const STATES = {asleep: 'Asleep', purr: 'Asleep a long time · purring', twitch: 'An ear twitches', covers: 'Paws over the ears', awake: 'Woken up, rubbing an eye', settle: 'Quiet again · a yawn, lies back down'};
/* the ten places where the work's stars come out, left to right over the basket */
const SPOTS = [[30, 30], [62, 18], [96, 34], [128, 16], [160, 30], [192, 14], [224, 32], [256, 18], [286, 34], [304, 62]];

/* the purr, drawn sample by sample: a soft pulse about 25 times a second (the cat's larynx), each pulse a warm low hum mixed with breathy
   noise, never dropping to silence between pulses (that is what made the old one rattle). Out-breath louder and longer, in-breath softer,
   a short pause between. Four breaths, each a little different, looped at a silent gap — so the loop has no seam */
function purrSamples(sr, V) {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const segs = [];
  for (let b = 0; b < 4; b++) {
    segs.push({d: V.ex * (0.9 + 0.2 * rnd()), a: 1, r: V.rate * (0.97 + 0.04 * rnd())}, {d: 0.2 + 0.08 * rnd(), a: 0, r: V.rate},
              {d: V.ex * 0.72 * (0.9 + 0.2 * rnd()), a: V.inA, r: V.rate * 1.08}, {d: 0.32 + 0.1 * rnd(), a: 0, r: V.rate});
  }
  const total = Math.round(segs.reduce((s, g) => s + g.d, 0) * sr), out = new Float32Array(total);
  let i = 0, ph = 0, tp = 0, amp = 1, brown = 0, wob = 0;
  for (const g of segs) {
    const n = Math.round(g.d * sr), att = 0.28 * sr, rel = 0.4 * sr;
    for (let k = 0; k < n && i < total; k++, i++) {
      let e = g.a;
      if (k < att) e *= 0.5 - 0.5 * Math.cos(Math.PI * k / att);
      if (n - k < rel) e *= 0.5 - 0.5 * Math.cos(Math.PI * (n - k) / rel);
      wob += ((rnd() - 0.5) * 0.02 - wob * 0.0005);
      ph += g.r * (1 + wob * 0.6) / sr; tp += 1 / sr;
      if (ph >= 1) { ph -= 1; tp = 0; amp = 0.85 + 0.3 * rnd(); }
      const pe = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * ph), 1.4);
      const flutter = V.floor + (1 - V.floor) * pe * amp;
      brown = (brown + 0.02 * (rnd() * 2 - 1)) / 1.02;
      const body = Math.sin(2 * Math.PI * V.hum * tp) * pe;
      out[i] = ((brown * 3.5 + (rnd() * 2 - 1) * V.air) * V.noise + body * V.body) * flutter * e;
    }
  }
  /* warm it: two gentle low-passes, and a high-pass that keeps small speakers from buzzing on the deepest rumble */
  const lp = Math.exp(-2 * Math.PI * V.cut / sr), hp = Math.exp(-2 * Math.PI * 55 / sr);
  let a = 0, b = 0, h = 0, px = 0, peak = 0;
  for (let k = 0; k < total; k++) {
    a = (1 - lp) * out[k] + lp * a; b = (1 - lp) * a + lp * b;
    h = hp * (h + b - px); px = b; out[k] = h; peak = Math.max(peak, Math.abs(h));
  }
  for (let k = 0; k < total; k++) out[k] *= 0.9 / peak;
  return out;
}
const PURRS = {
  soft: {name: 'Мягкое', rate: 25, ex: 1.6, inA: 0.55, floor: 0.35, noise: 0.8, body: 0.18, hum: 125, cut: 420, air: 0.9},
  deep: {name: 'Глубже', rate: 22, ex: 1.8, inA: 0.5, floor: 0.4, noise: 0.8, body: 0.28, hum: 100, cut: 320, air: 0.7}
};
function star5(x, y, R) { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * .45 : R; d += (k ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }

function kittens(c, st, stars = 0, fresh = -1) {
  const E = c.edge;
  const P = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, col = E, w = 1.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  /* the night: a moon, and the stars the class has earned this work */
  s += P('M40 52 C30 54 27 66 35 71 C42 75 50 71 52 65 C46 68 38 65 37 59 C36.5 56 37.5 53.6 40 52Z', c.moon, 1.4);
  SPOTS.forEach(([x, y], i) => { if (i < stars) s += `<path class="${i === fresh ? 'new' : ''}" d="${star5(x, y, i % 3 ? 6 : 8)}" fill="${c.star}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`; });
  s += L('M8 160 L312 160', E, 2);
  /* the basket: a woven chequer, like the patterns on the Tbilisi walls */
  const BOWL = 'M52 118 C56 146 86 160 160 160 C234 160 264 146 268 118 Z';
  s += `<defs><clipPath id="bw-${c.name}"><path d="${BOWL}"/></clipPath></defs>`;
  s += P(BOWL, c.basket, 2);
  let weave = '';
  for (let y = 118, j = 0; y < 162; y += 7, j++) for (let x = 50, i = 0; x < 272; x += 10, i++) weave += `<rect x="${x + (j % 2) * 5}" y="${y}" width="7" height="4.4" rx="1.6" fill="${c.basket2}"/>`;
  s += `<g clip-path="url(#bw-${c.name})">${weave}</g>`;
  /* the blanket hanging over the rim, in the red-and-green chequer of the fish mural */
  s += P('M70 116 C110 108 210 108 252 116 L246 130 L226 124 L206 132 L186 124 L164 132 L142 124 L120 132 L98 124 L78 130 Z', c.blanket, 1.6);
  for (let k = 0; k < 9; k++) s += `<circle cx="${92 + k * 18}" cy="119" r="2.2" fill="${c.blanket2}"/>`;
  s += P('M48 118 C48 112 60 110 160 110 C260 110 272 112 272 118 C272 124 260 125 160 125 C60 125 48 124 48 118Z', 'none', 2);
  /* the white kitten: asleep, curled, head tucked in; it never wakes — one guard is enough */
  s += `<g class="breath">`;
  s += P('M172 116 C164 96 184 84 208 86 C232 88 246 100 242 116 Z', c.cream, 1.8);
  s += P('M196 92 C204 88 214 89 218 96 C210 96 202 97 196 92Z', c.patch, 1.2);
  s += P('M242 114 C252 110 256 100 250 94 C248 102 244 106 238 108 Z', c.cream, 1.6);
  s += `<g transform="translate(0 ${st === 'awake' ? -12 : 0})">`;
  s += P('M226 112 C226 102 234 96 244 98 C252 100 256 108 252 116 Z', c.cream, 1.8);
  s += P('M232 100 L229 92 L237 97 Z', c.cream, 1.4) + P('M244 98 L246 90 L250 99 Z', c.cream, 1.4);
  s += st === 'awake' ? `<ellipse cx="237" cy="106.5" rx="2.6" ry="1.5" fill="${E}"/><ellipse cx="247" cy="106.5" rx="2.4" ry="1.4" fill="${E}"/>` + L('M246 112 q2 1.6 4 0', E, 1.2) : L('M234 106 q3 2 6 0 M244 106 q2.6 2 5 0', E, 1.6);
  s += `</g>`;
  s += `</g>`;
  /* the ginger kitten: the guard, facing the class */
  const up = st === 'awake' ? -9 : st === 'settle' ? -4 : st === 'covers' ? 4 : 0;
  s += `<g class="breath">`;
  s += P('M108 116 C100 96 118 84 146 86 C172 88 184 100 180 116 Z', c.ginger, 1.8);
  s += L('M128 90 q-3 8 0 16 M142 88 q-3 9 0 18 M156 89 q-3 9 0 18 M168 94 q-2 7 0 14', c.stripe, 3);
  s += P('M176 114 C192 112 200 100 194 92 C192 100 188 104 180 106', c.ginger, 1.6);
  s += `</g>`;
  s += `<g transform="translate(0 ${up})">`;
  /* the ears: one flicks when the room gets loud; hidden under the paws when he covers them */
  const earL = P('M74 86 L70 66 L88 78 Z', c.ginger, 1.6) + P('M76 82 L74 72 L83 78 Z', c.pink, 0);
  const earR = st === 'twitch' ? P('M108 80 L128 70 L119 88 Z', c.ginger, 1.6) + L('M131 64 l5 -3 M133 72 l6 0', E, 1.6) : P('M106 78 L122 66 L118 86 Z', c.ginger, 1.6) + P('M109 78 L117 72 L115 82 Z', c.pink, 0);
  if (st !== 'covers') s += earL + earR;
  /* covered: both ears pressed flat out to the sides, the pink tips sticking out past the paws */
  else s += P('M70 92 L41 68 L86 78 Z', c.ginger, 1.6) + P('M68 86 L48 71 L79 79 Z', c.pink, 0)
    + P('M122 92 L151 68 L106 78 Z', c.ginger, 1.6) + P('M124 86 L144 71 L113 79 Z', c.pink, 0);
  s += P('M66 100 C66 84 80 76 96 76 C112 76 126 84 126 100 C126 114 112 122 96 122 C80 122 66 114 66 100Z', c.ginger, 2);
  s += L('M90 78 l2 7 M96 77 l0 8 M102 78 l-2 7', c.stripe, 2.4);
  s += P('M92 106 L100 106 L96 111 Z', c.pink, 1.2);
  /* the mouth: a small smile asleep, a big yawn when he lies back down */
  if (st === 'settle') s += P('M88 112 C88 122 104 122 104 112 C100 110 92 110 88 112Z', '#7a2a24', 1.4) + P('M91 117 C93 120 99 120 101 117 C98 115 94 115 91 117Z', c.pink, 0);
  else if (st === 'awake') s += `<ellipse cx="97" cy="115.5" rx="2.6" ry="3" fill="#7a2a24" stroke="${E}" stroke-width="1.2"/>`;
  else s += L('M96 111 q-3 5 -7 3 M96 111 q3 5 7 3', E, 1.6);
  s += L('M84 109 L66 106 M84 112 L67 114 M108 109 L126 106 M108 112 L125 114', E, 1.1);
  /* the eyes: shut while he sleeps, squeezed when he covers his ears, heavy and sleepy when woken */
  const shut = x => L(`M${x - 7} 97 q7 6 14 0`, E, 2.2);
  const squeeze = x => x < 96 ? L(`M${x - 6} 93 L${x + 3} 97.5 L${x - 6} 102`, E, 2.4) : L(`M${x + 6} 93 L${x - 3} 97.5 L${x + 6} 102`, E, 2.4);
  const sleepy = x => P(`M${x - 7.5} 97 C${x - 6} 91 ${x + 6} 91 ${x + 7.5} 97 C${x + 6} 103 ${x - 6} 103 ${x - 7.5} 97Z`, c.eye, 1.4)
    + `<ellipse cx="${x}" cy="98.4" rx="3.6" ry="3.4" fill="${c.iris}"/><circle cx="${x}" cy="98.6" r="1.6" fill="${c.pupil}"/>`
    + P(`M${x - 8} 97.5 C${x - 6} 89 ${x + 6} 89 ${x + 8} 97.5 L${x + 8} 96.6 C${x + 4} 95.4 ${x - 4} 95.4 ${x - 8} 96.6Z`, c.ginger, 1.4);
  if (st === 'covers') s += squeeze(84) + squeeze(108);
  else if (st === 'awake') s += L('M77 85 q7 -3 14 1 M76 89 l-3 -2', E, 2) + sleepy(108);
  else if (st === 'settle') s += L('M77 96 q7 -4 14 0 M101 96 q7 -4 14 0', E, 2.2);
  else s += shut(84) + shut(108);
  /* paws: over the ears, or one rubbing an eye */
  /* the forelegs come up from the rim; the paws press the ears flat, toes on top */
  const leg = d => L(d, E, 14.2) + L(d, c.ginger, 11);
  const paw = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="8" transform="rotate(${r} ${x} ${y})" fill="${c.ginger}" stroke="${E}" stroke-width="1.6"/>`;
  if (st === 'covers') s += leg('M84 124 C68 122 62 108 66 94') + leg('M108 124 C124 122 130 108 126 94')
    + paw(68, 88, -35) + paw(124, 88, 35)
    + L('M62 84 l3.4 2.6 M65.5 80.5 l2.6 3.2 M70.5 79 l1.4 3.8 M130 84 l-3.4 2.6 M126.5 80.5 l-2.6 3.2 M121.5 79 l-1.4 3.8', E, 1.3);
  s += `</g>`;
  /* the front paws on the rim (the rubbing paw is up, so one is missing then) */
  /* woken: one foreleg comes up and a small fist rubs the eye from below, back and forth; little strokes show the rubbing */
  if (st === 'awake') s += leg('M90 124 C78 122 74 108 79 98')
    + `<g class="rub">${paw(81, 92, -25)}${L('M75.5 87.5 l1.5 3.4 M80 85.5 l.8 3.6 M84.5 86 l-.4 3.6', E, 1.3)}</g>`
    + `<g class="mot">${L('M66 86 q-3 5 0 10 M61 84 q-4 7 0 14', c.cap, 1.8)}</g>`;
  if (st !== 'awake' && st !== 'covers') s += P('M80 122 C80 116 90 114 96 118 C99 121 96 126 90 126 L84 126 C81 126 80 124 80 122Z', c.ginger, 1.6);
  if (st !== 'covers') s += P('M100 122 C100 116 110 114 116 118 C119 121 116 126 110 126 L104 126 C101 126 100 124 100 122Z', c.ginger, 1.6);
  /* z-z while they sleep; after a long undisturbed sleep, purring waves instead — the reward */
  if (st === 'asleep') s += ['', ' z2', ' z3'].map((k, i) => `<g class="z${k}">${L(`M${128 + i * 12} ${74 - i * 12} h${5 + i * 2} l-${5 + i * 2} ${6 + i * 2} h${5 + i * 2}`, c.cap, 2.2)}</g>`).join('');
  if (st === 'purr') s += `<g class="purr">${L('M132 76 q4 -4 0 -8 M140 78 q6 -6 0 -12 M148 80 q8 -8 0 -16', c.cap, 2)}<text x="158" y="70" font-size="12" font-style="italic" font-family="Lexend,system-ui,sans-serif" fill="${c.cap}">mrr…</text></g>`;
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two kittens in a basket, ${STATES[st]}">${s}</svg>`;
}

/* ---- the live board: the same waking rules as the dragon ---- */
  return {pal: KP, draw: (c, st, n, fresh) => kittens(c, st, n, fresh), up: ['twitch', 'covers', 'awake'], back: 'settle', deep: 'purr', say: {}, wakeN: 0, purrSamples, PURRS};
})();
TB.panda = (() => {
const KP = {
  light:  {name: 'Light', bg: '#f3ead9', cap: '#5b1f1a', edge: '#2a1a14', white: '#fffaf0', black: '#2e2828', moon: '#f2d98a', stalk: '#7aa85a', node: '#4f7d3c', leaf: '#5f9e57', newleaf: '#8fd06a', mound: '#4f8a5a', crest: '#3d7349', wing: '#e3893b', wing2: '#f6cf3d', pink: '#ee8f86', mouth: '#7a2a24'},
  dark:   {name: 'Dark', bg: '#213a4a', cap: '#f6e7c4', edge: '#1a1010', white: '#fffaf0', black: '#2e2828', moon: '#f6e7c4', stalk: '#7aa85a', node: '#4f7d3c', leaf: '#5f9e57', newleaf: '#a6e07a', mound: '#4f8a5a', crest: '#3d7349', wing: '#e8913f', wing2: '#f6cf3d', pink: '#ee8f86', mouth: '#7a2a24'},
  colour: {name: 'Colour', bg: '#1d3570', cap: '#f6e7c4', edge: '#1a1010', white: '#fffaf0', black: '#2e2828', moon: '#f3d98a', stalk: '#7aa85a', node: '#4f7d3c', leaf: '#5f9e57', newleaf: '#a6e07a', mound: '#4f9a60', crest: '#3d7f4c', wing: '#e8913f', wing2: '#f6cf3d', pink: '#ee8f86', mouth: '#7a2a24'}
};
const STATES = {asleep: 'Asleep', deep: 'Asleep a long time · a butterfly lands', twitch: "Mum's ear twitches", covers: "Mum covers the cub's ears", awake: 'The cub wakes up · mum rocks it', settle: 'Quiet again · the cub yawns, they lie down'};
/* the ten places where the new leaves come out: five up the left stalks, five up the right */
const SPOTS = [[30, 138, 1], [46, 112, -1], [30, 88, 1], [46, 62, -1], [30, 38, 1], [290, 140, -1], [274, 114, 1], [290, 90, -1], [274, 64, 1], [290, 40, -1]];

function panda(c, st, leaves = 0, fresh = -1) {
  const E = c.edge, B = c.black, W = c.white;
  const P = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, col = E, w = 1.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const O = (x, y, rx, ry, fill, rot = 0, w = 1.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${fill}" stroke="${E}" stroke-width="${w}"/>`;
  const leafD = (x, y, d) => `M${x} ${y} C${x + 5 * d} ${y - 7} ${x + 12 * d} ${y - 9} ${x + 19 * d} ${y - 7} C${x + 13 * d} ${y - 1} ${x + 6 * d} ${y + 1} ${x} ${y}Z`;
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  /* the big moon behind the heads */
  s += `<circle cx="132" cy="78" r="46" fill="${c.moon}"/>`;
  /* bamboo: two stalks each side with rings at the joints; the old leaves are dark, the class's new ones bright */
  for (const x of [26, 42, 278, 294]) {
    s += P(`M${x - 3} 162 L${x - 3} 14 L${x + 3} 14 L${x + 3} 162Z`, c.stalk, 1.4);
    for (let y = 150; y > 20; y -= 26) s += L(`M${x - 3} ${y + (x % 4) * 3} L${x + 3} ${y + (x % 4) * 3}`, c.node, 2);
  }
  for (const [x, y, d] of [[42, 150, 1], [26, 124, -1], [42, 98, 1], [278, 128, -1], [294, 102, 1], [278, 76, -1]]) s += P(leafD(x + 3 * d, y, d), c.leaf, 1.3);
  SPOTS.forEach(([x, y, d], i) => { if (i < leaves) s += `<path class="${i === fresh ? 'new' : ''}" d="${leafD(x + 3 * d, y, d)}" fill="${c.newleaf}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/>`; });
  s += L('M8 160 L312 160', E, 2);
  /* the mossy hill they sleep on: crests in rows, like the waves of the fish mural */
  const HILL = 'M70 160 C80 134 116 126 182 126 C248 126 262 140 270 160 Z';
  s += `<defs><clipPath id="hl-${c.name}"><path d="${HILL}"/></clipPath></defs>` + P(HILL, c.mound, 2);
  let crest = '';
  for (let y = 136, j = 0; y < 164; y += 8, j++) for (let x = 60 + (j % 2) * 7; x < 280; x += 14) crest += `M${x} ${y} q3.5 -4 7 0 `;
  s += `<g clip-path="url(#hl-${c.name})">${L(crest, c.crest, 1.6)}</g>`;

  /* ---- mum: lying along the hill, head towards the class ---- */
  s += `<g class="breath">`;
  s += P('M110 148 C100 120 128 102 180 102 C232 102 256 118 252 146 C250 156 118 158 110 148Z', W, 2);
  s += P('M222 118 C240 114 256 128 252 146 C248 156 226 157 220 148 C214 138 213 126 222 118Z', B, 1.8);
  s += P('M128 106 C142 98 162 99 172 108 L164 128 C152 121 138 121 128 127Z', B, 1.6);
  s += `</g>`;
  /* her ears: one flicks when the room gets loud */
  s += st === 'twitch' ? O(102, 70, 10, 9, B, -25) + O(150, 66, 9, 10.5, B, 30) + L('M158 54 l5 -4 M162 62 l6 -1', c.cap, 1.8)
    : O(102, 72, 10, 9.5, B) + O(147, 72, 10, 9.5, B);
  /* the butterfly: comes only after a long sleep nobody broke */
  if (st === 'deep') s += `<g transform="translate(148 58) scale(1.35)">`
    + `<g class="wing wl"><path d="M0 0 C-8 -10 -16 -6 -13 1 C-16 7 -7 9 0 2Z" fill="${c.wing}" stroke="${E}" stroke-width="1.2"/><circle cx="-9" cy="-2" r="1.8" fill="${c.wing2}"/></g>`
    + `<g class="wing wr"><path d="M0 0 C8 -10 16 -6 13 1 C16 7 7 9 0 2Z" fill="${c.wing}" stroke="${E}" stroke-width="1.2"/><circle cx="9" cy="-2" r="1.8" fill="${c.wing2}"/></g>`
    + L('M0 -2 L0 4 M0 -2 l-3 -5 M0 -2 l3 -5', E, 1.2) + `</g>`;
  s += P('M96 98 C94 78 108 68 124 68 C140 68 154 78 152 98 C152 114 140 122 124 122 C108 122 96 114 96 98Z', W, 2);
  s += O(111, 97, 7, 9.5, B, 30, 1.2) + O(137, 97, 7, 9.5, B, -30, 1.2);
  const mumShut = x => L(`M${x - 4} 97 q4 3 8 0`, W, 1.8);
  const mumOpen = x => `<circle cx="${x}" cy="97" r="3.4" fill="${W}"/><circle cx="${x + .4}" cy="97.4" r="1.9" fill="${E}"/><circle cx="${x + 1.1}" cy="96.4" r=".7" fill="${W}"/>`;
  /* worried, not cross: the inner ends of the brows go up */
  const worried = L('M104 85 L114 82 M144 85 L134 82', E, 1.8);
  if (st === 'covers' || st === 'awake') s += mumOpen(111) + mumOpen(137) + worried;
  else if (st === 'settle') s += L('M107 96 q4 -2.4 8 0 M133 96 q4 -2.4 8 0', W, 1.8);
  else s += mumShut(111) + mumShut(137);
  s += P('M119 105 C119 102 129 102 129 105 C129 108 126 110 124 110 C122 110 119 108 119 105Z', B, 1.2);
  s += st === 'deep' ? L('M124 110 q-4 5 -8 2 M124 110 q4 5 8 2', E, 1.5) : st === 'covers' || st === 'awake' ? L('M120 115 q4 -2 8 0', E, 1.5) : L('M124 110 q-3 4 -6 2 M124 110 q3 4 6 2', E, 1.5);

  /* ---- the cub: curled against her belly ---- */
  const cubUp = st === 'awake' ? -13 : 0;
  s += `<g class="breath">` + P('M188 148 C184 133 197 125 213 127 C229 129 235 141 231 151 C223 157 194 157 188 148Z', W, 1.8)
    + P('M216 140 C224 136 233 142 231 150 C227 156 217 155 215 149Z', B, 1.4) + `</g>`;
  s += `<g class="${st === 'awake' ? 'rock' : ''}"><g transform="translate(0 ${cubUp})">`;
  s += O(180, 116, 5, 4.6, B) + O(202, 116, 5, 4.6, B);
  s += P('M176 130 C176 120 182 114 191 114 C200 114 206 120 206 130 C206 138 200 143 191 143 C182 143 176 138 176 130Z', W, 1.8);
  s += O(185, 129, 3.8, 5, B, 30, 1) + O(197, 129, 3.8, 5, B, -30, 1);
  const cubShut = x => L(`M${x - 2.4} 129 q2.4 2 4.8 0`, W, 1.4);
  if (st === 'covers') s += L('M182.5 126.5 L186.5 129 L182.5 131.5 M199.5 126.5 L195.5 129 L199.5 131.5', W, 1.5);
  else if (st === 'awake') s += [185, 197].map(x => `<circle cx="${x}" cy="129.6" r="2.2" fill="${W}"/><circle cx="${x}" cy="130" r="1.2" fill="${E}"/>` + L(`M${x - 2.8} 128.4 L${x + 2.8} 128.4`, B, 2.2)).join('');
  else s += cubShut(185) + cubShut(197);
  s += P('M188.6 134 C188.6 132.6 193.4 132.6 193.4 134 C193.4 135.4 192 136.4 191 136.4 C190 136.4 188.6 135.4 188.6 134Z', B, 1);
  if (st === 'settle') s += O(191, 140, 3.2, 4, c.mouth, 0, 1.1);
  else if (st === 'awake') s += O(191, 139, 1.5, 1.8, c.mouth, 0, 1);
  s += `</g>`;
  /* mum's arms: around the cub as they sleep; when it gets loud, her paws over its ears; when it has woken, holding it and rocking */
  const arm = d => L(d, E, 11.4) + L(d, B, 8.6);
  if (st === 'covers') s += arm('M150 122 C160 130 170 128 176 121') + O(179, 118, 6.2, 7.4, B, -20, 1.4)
    + arm('M196 104 C206 104 208 110 205 114') + O(204, 117, 6.2, 7.4, B, 20, 1.4)
    + L('M175.5 113 l2 2.6 M179.5 111.8 l.8 3 M183.4 113 l-.8 2.8 M200.6 113 l.8 2.8 M204.5 111.8 l-.8 3 M208.5 113 l-2 2.6', W, 1.2);
  else s += arm(`M150 122 C168 ${st === 'awake' ? 140 : 134} 196 ${st === 'awake' ? 150 : 144} 214 138`) + O(216, 137, 6.5, 5.6, B, -15, 1.4);
  s += `</g>`;
  /* z-z while they sleep */
  if (st === 'asleep') s += ['', ' z2', ' z3'].map((k, i) => `<g class="z${k}">${L(`M${160 + i * 12} ${58 - i * 12} h${5 + i * 2} l-${5 + i * 2} ${6 + i * 2} h${5 + i * 2}`, c.cap, 2.2)}</g>`).join('');
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A panda and her cub asleep by the bamboo, ${STATES[st]}">${s}</svg>`;
}

/* ---- the live board: the same waking rules as the dragon and the kittens ---- */
  return {pal: KP, draw: (c, st, n, fresh) => panda(c, st, n, fresh), up: ['twitch', 'covers', 'awake'], back: 'settle', deep: 'deep', say: {}, wakeN: 0};
})();
TB.dragon = (() => {
const BB = {
  light:  {name: 'Light', bg: '#f3ead9', cap: '#5b1f1a', edge: '#5b1f1a', body: '#c0442e', c1: '#3f7d5a', c2: '#eda48c', wing: '#2d6e73', stripe: '#f3ead9', spike: '#f2c230', horn: '#f6e7c4', gold: '#eaa928', gold2: '#f6cf3d', crest: '#fff7dc', eye: '#fffaf0', pupil: '#2a1210', smoke: '#9b8f86', sky: 'moon', moon: '#e9b544'},
  dark:   {name: 'Dark', bg: '#213a4a', cap: '#f6e7c4', edge: '#2a1210', body: '#c84d36', c1: '#4f9a70', c2: '#f2b39b', wing: '#2f7c82', stripe: '#f6e7c4', spike: '#f2c230', horn: '#f6e7c4', gold: '#eaa928', gold2: '#f6cf3d', crest: '#fff7dc', eye: '#fffaf0', pupil: '#2a1210', smoke: '#d9d2ca', sky: 'moon', moon: '#f6e7c4'},
  colour: {name: 'Colour', bg: '#1d3570', cap: '#f6e7c4', edge: '#2a1210', body: '#c84d36', c1: '#4f9a70', c2: '#f2b39b', wing: '#2f7c82', stripe: '#f6e7c4', spike: '#f2c230', horn: '#f6e7c4', gold: '#eaa928', gold2: '#f6cf3d', crest: '#fff7dc', eye: '#fffaf0', pupil: '#2a1210', smoke: '#d9d2ca', sky: 'stars', moon: '#f6cf3d'}
};
function dragonB(c, state, jarCoins = 9) {
  const r = rng(11), E = c.edge;
  const P = (d, fill, w = 1.8, extra = '') => `<path class="f" d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
  const L = (d, col = E, w = 1.8) => `<path class="f" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const star5 = (x, y, R) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * .45 : R; d += (k ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  const BODY = 'M108 132 C100 96 136 72 190 72 C242 72 272 94 268 124 C264 136 238 140 200 138 C160 138 120 142 108 132Z';
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  s += `<defs><clipPath id="bc-${c.name}"><path d="${BODY}"/></clipPath><clipPath id="gc-${c.name}"><path d="M26 158 C44 116 96 100 160 100 C224 100 276 114 300 158 Z"/></clipPath></defs>`;
  if (c.sky === 'stars') for (const [x, y, R] of [[34, 30, 9], [92, 20, 6], [150, 34, 7], [214, 18, 6], [262, 40, 10], [300, 24, 6]]) s += `<path class="f" d="${star5(x, y, R)}" fill="${c.moon}"/>`;
  else s += P('M292 22 C282 24 279 36 287 41 C294 45 302 41 304 35 C298 38 290 35 289 29 C288.5 26 289.5 23.6 292 22Z', c.moon, 1.4);
  s += L('M8 158 L312 158', E, 2);
  /* the hoard: gold in bands, like the lighthouse waves */
  s += P('M26 158 C44 116 96 100 160 100 C224 100 276 114 300 158 Z', c.gold, 1.8);
  let waves = '';
  for (const [y, col] of [[118, c.gold2], [132, c.gold2], [146, c.gold2]]) { let d = `M10 ${y}`; for (let x = 10; x < 310; x += 20) d += ` q5 -6 10 0 t10 0`; waves += `<path class="f" d="${d}" fill="none" stroke="${c.crest}" stroke-width="2.2" stroke-linecap="round"/>`; }
  s += `<g clip-path="url(#gc-${c.name})">${waves}</g>`;
  for (const [y, x0, x1, n] of [[124, 60, 260, 9], [139, 44, 284, 11], [152, 36, 292, 12]]) for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * (k + .5) / n + (r() - .5) * 5; s += `<circle class="coin" cx="${x.toFixed(1)}" cy="${(y + (r() - .5) * 3).toFixed(1)}" r="4.2" fill="${c.gold2}" stroke="${E}" stroke-width="1.2"/>`; }
  s += `<g transform="translate(0 -22)">`;
  /* drawn first, so the body covers their tops: the neck from the head into the chest, and the front legs lying forward on the gold */
  s += P('M80 112 C92 98 108 90 128 86 L140 132 C122 136 104 142 90 148 Z', c.body, 2);
  s += P('M104 100 L108 90 L112 97Z', c.spike, 1.2) + P('M92 106 L94 97 L98 103Z', c.spike, 1.2);
  const leg = dx => P(`M${124 + dx} 126 C${130 + dx} 138 ${126 + dx} 148 ${118 + dx} 151 L${104 + dx} 151 C${97 + dx} 151 ${97 + dx} 159 ${104 + dx} 159 L${124 + dx} 159 C${134 + dx} 159 ${140 + dx} 148 ${140 + dx} 136 C${140 + dx} 130 ${138 + dx} 127 ${136 + dx} 126 Z`, c.body, 1.6)
    + [0, 1, 2].map(k => P(`M${99.5 + dx} ${152.2 + k * 2.6} l-5 1.2 l5 1.4Z`, c.horn, .9)).join('');
  s += leg(4) + leg(-18);
  s += `<g class="breath">`;
  s += P(BODY, c.body, 2);
  /* v3 (author 09.12 via the extension session: «какое-то тело такое… непонятно», «крыло как-то странное»): scales instead of the chequer,
     a pale belly in plates, the Tbilisi pattern kept as one stripe of diamonds down the spine, a wing that grows from the shoulder */
  const topY = x => 72 + Math.pow((x - 190) / 80, 2) * 30;
  let sc = '';
  for (let y = 86, j = 0; y < 132; y += 7, j++) for (let x = 104 + (j % 2) * 4.5; x < 272; x += 9) sc += `<path d="M${x.toFixed(1)} ${y} q4.5 5.5 9 0" fill="none" stroke="${E}" stroke-width="1" stroke-opacity=".38" stroke-linecap="round"/>`;
  let dia = '';
  for (let x = 128, i = 0; x <= 258; x += 9, i++) { const y = topY(x) + 7; dia += `<path d="M${x} ${(y - 4).toFixed(1)} l4 4 l-4 4 l-4 -4Z" fill="${i % 2 ? c.c1 : c.c2}" stroke="${E}" stroke-width=".8"/>`; }
  let belly = `<path d="M96 127 C150 135 232 134 274 116 L274 150 L96 150Z" fill="${c.horn}"/>`;
  for (let x = 122; x < 262; x += 12) belly += `<path d="M${x} ${(131 + Math.sin((x - 110) / 52) * 2).toFixed(1)} l-1 9" stroke="${E}" stroke-width="1" stroke-opacity=".5"/>`;
  s += `<g clip-path="url(#bc-${c.name})">${sc}${dia}${belly}<path d="M96 127 C150 135 232 134 274 116" fill="none" stroke="${E}" stroke-width="1.4"/></g>`;
  for (const [x, y, h] of [[124, 98, 10], [136, 86, 11], [250, 82, 10], [262, 95, 9]]) s += P(`M${x - 5} ${y + 3} L${x} ${y - h} L${x + 5} ${y + 3} Z`, c.spike, 1.4);
  /* the hind leg: a haunch on his flank and a foot on the gold */
  s += L('M212 134 C208 116 232 104 252 114', E, 1.6);
  s += P('M226 134 C223 142 225 150 232 150 L252 150 C257 150 257 143 250 141 L246 134Z', c.body, 1.6) + L('M238 150 l0 -4 M245 150 l0 -4', E, 1.1);
  /* the wing, folded along his side: the arm from the shoulder to the wrist, fingers fanning down to a scalloped edge */
  s += P('M148 100 C168 80 198 68 228 70 C234 80 240 88 244 96 C232 96 226 102 222 110 C212 104 200 104 192 112 C184 106 170 104 160 110 C156 106 150 104 148 100Z', c.wing, 1.8);
  s += L('M228 70 L244 96 M228 70 L222 110 M228 70 L192 112 M228 70 L160 110', c.stripe, 1.3);
  s += L('M148 100 C168 80 198 68 228 70', E, 3.2);
  s += P('M226 71 L236 62 L233 73Z', c.horn, 1.2);
  s += `<circle cx="148" cy="100" r="4.5" fill="${c.body}" stroke="${E}" stroke-width="1.6"/>`;
  s += `</g>`;
  /* the tail: from his back down the side of the hoard and along the ground in front of it, thinning to a spade */
  s += P('M262 104 C286 104 296 134 289 158 C283 176 252 180 212 178 C202 177.5 194 177 186 175 C196 170 214 167 238 166 C262 165 276 156 278 140 C280 126 274 118 262 122Z', c.body, 1.8);
  s += L('M284 121 l6 -3 M290 140 l7 0 M286 158 l6 3 M262 175 l1 5 M236 176 l0 4', c.spike, 2);
  s += P('M188 171 L170 163 L175 172 L168 181 L188 177 Z', c.spike, 1.4);
  s += `<g class="breath"><g transform="translate(-6 -4)">`;
  s += P('M84 104 C88 90 98 84 112 82 C104 90 100 98 98 108Z', c.horn, 1.4) + P('M70 101 C70 90 76 84 86 82 C80 90 78 96 79 102Z', c.horn, 1.4);
  s += P('M28 128 C28 110 44 100 64 100 C84 100 100 106 106 118 C112 130 106 144 92 150 C78 156 44 156 34 150 C29 146 28 138 28 128Z', c.body, 2);
  s += P('M40 108 C52 102 76 102 92 110 C80 108 56 108 40 114Z', c.spike, 1.2);
  s += L('M33 141 C46 147 72 147 90 140', E, 1.8);
  for (let k = 0; k < 5; k++) s += P(`M${44 + k * 8} 145 l2.4 5 l2.4 -5Z`, '#fffaf0', 1);
  s += `<circle cx="37" cy="122" r="1.6" fill="${E}"/><circle cx="46" cy="119.6" r="1.6" fill="${E}"/>`;
  if (state === 'asleep') {
    s += L('M58 120 C64 126 76 126 82 120', E, 2.6);
    s += L('M60 122.5 l-3 3.6 M65 124.6 l-1.4 4.4 M70 125.4 l0 4.8 M75 124.6 l1.4 4.4 M80 122.5 l3 3.6', E, 1.6);
  } else if (state === 'stirs') {
    s += P('M58 121 C64 124 76 124 82 121 C76 118.4 64 118.4 58 121Z', c.eye, 1.4);
    s += `<circle cx="70" cy="121.2" r="1.7" fill="${c.pupil}"/>`;
    s += L('M56.5 120 C64 114 76 114 83.5 120', E, 2.6);
  } else {
    s += P('M57 120 C63 111 77 111 83 120 C77 127 63 127 57 120Z', c.eye, 1.6);
    s += `<circle cx="70" cy="119.4" r="3.6" fill="${c.c1}"/><circle cx="70" cy="119.4" r="1.8" fill="${c.pupil}"/>`;
    s += L('M84 108 C74 109 63 111 55 115', E, 3);
    s += `<g class="smoke">` + L('M30 118 c-6 -2 -8 -8 -3 -10 c-1 -5 5 -7 8 -4 c2 -4 8 -2 7 2', c.smoke, 2) + `</g>`;
  }
  s += `</g></g></g>`;
  if (state === 'asleep') s += ['', ' z2', ' z3'].map((k, i) => `<g class="z${k}">${L(`M${80 + i * 12} ${70 - i * 12} h${5 + i * 2} l-${5 + i * 2} ${6 + i * 2} h${5 + i * 2}`, c.cap, 2.2)}</g>`).join('');
  s += `<g class="jar">`;   /* meter 1.18: the jar is a group, so the meter hides it when the count is off */
  s += P('M296 116 L316 116 L316 124 C318 128 318 132 318 136 L318 152 C318 156 316 158 312 158 L300 158 C296 158 294 156 294 152 L294 136 C294 132 294 128 296 124 Z', c.bg, 1.8);
  for (let k = 0; k < jarCoins; k++) { const col = k % 3, row = Math.floor(k / 3); s += `<circle class="coin" cx="${300 + col * 6 + (row % 2 ? 2 : 0)}" cy="${154 - row * 4.6}" r="2.6" fill="${c.gold2}" stroke="${E}" stroke-width="1"/>`; }
  s += `</g>`;
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${STATES[state]} dragon, Tbilisi pattern">${s}</svg>`;
}


/* deterministic little random, so every frame is the same drawing */
function rng(s) { return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); }

/* ---- the probe ---- */
const STATES = {asleep: 'Asleep', stirs: 'Peeks', looks: 'Looks · «Shh…»', nearly: 'Frowns · «Quiet, please.»', reproach: 'Quiet again · a reproachful look'};
const SAY = {looks: 'Shh…', nearly: 'Quiet, please.'};
/* the dragon from the Tbilisi probe, plus one more face: eye open on the class, no brow and no smoke yet; and a speech bubble */
function stage(c, st, noBubble, jar = 0) {
  let svg = dragonB(c, st === 'looks' || st === 'reproach' ? 'nearly' : st, jar);
  if (st === 'looks' || st === 'reproach') svg = svg.replace(/<path class="f" d="M84 108 C74 109 63 111 55 115"[^>]*\/>/, '').replace(/<g class="smoke">.*?<\/g>/, '');
  /* the reproachful look: the eye half shut by a heavy lid, the pupil still on the class */
  if (st === 'reproach') svg = svg.replace(`<circle cx="70" cy="119.4" r="1.8" fill="${c.pupil}"/>`, `<circle cx="70" cy="119.4" r="1.8" fill="${c.pupil}"/><path d="M56.5 120 C63 110 77 110 83.5 120 L83.5 118.6 C77 116.4 63 116.4 56.5 118.6Z" fill="${c.body}" stroke="${c.edge}" stroke-width="1.6" stroke-linejoin="round"/><path d="M58 113 C64 109.6 74 109.8 82 112.4" fill="none" stroke="${c.edge}" stroke-width="2.2" stroke-linecap="round"/>`);
  if (SAY[st] && !noBubble) {
    const w = st === 'looks' ? 70 : 142;
    const b = `<g class="say"><rect x="8" y="10" width="${w}" height="34" rx="12" fill="#fffaf0" stroke="${c.edge}" stroke-width="1.8"/>`
      + `<path d="M34 43 L46 64 L50 43" fill="#fffaf0" stroke="${c.edge}" stroke-width="1.8" stroke-linejoin="round"/><path d="M35 42 L49 42" stroke="#fffaf0" stroke-width="3"/>`
      + `<text x="${8 + w / 2}" y="33" text-anchor="middle" class="bubble" fill="${c.edge}">${SAY[st]}</text></g>`;
    svg = svg.replace('</svg>', b + '</svg>');
  }
  return svg;
}
  return {pal: BB, draw: (c, st, n) => stage(c, st, true, n), up: ['stirs', 'looks', 'nearly'], back: 'reproach', deep: null, say: SAY, wakeN: 0};
})();
TB.forest = (() => {
const KP = {
  light:  {name: 'Light', bg: '#f3ead9', cap: '#5b1f1a', edge: '#2a1a14', moon: '#e9b544', trunk: '#8a5a36', pine: '#4f8a5a', pine2: '#3d7349', ground: '#c9b48a',
           owl: '#a8693a', owl2: '#7c4a28', belly: '#f1d7a6', disc: '#f6e6c4', eye: '#f2c230', beak: '#e3893b', fox: '#e3893b', fox2: '#fbf3e2', hog: '#8a6a4e', hog2: '#5e4430', glass: '#2b4b6a', fly: '#f6cf3d', flyc: '#fff6b0', mouth: '#7a2a24'},
  dark:   {name: 'Dark', bg: '#213a4a', cap: '#f6e7c4', edge: '#1a1010', moon: '#f6e7c4', trunk: '#8a5a36', pine: '#3f7d5a', pine2: '#2f6248', ground: '#2b4b3c',
           owl: '#b8743a', owl2: '#7c4a28', belly: '#f1d7a6', disc: '#f6e6c4', eye: '#f6cf3d', beak: '#e8913f', fox: '#e8913f', fox2: '#fbf3e2', hog: '#9a7a5c', hog2: '#5e4430', glass: '#cfe6f0', fly: '#f6cf3d', flyc: '#fffbd0', mouth: '#7a2a24'},
  colour: {name: 'Colour', bg: '#1d3570', cap: '#f6e7c4', edge: '#1a1010', moon: '#f6cf3d', trunk: '#8a5a36', pine: '#3f8a5e', pine2: '#2f6a4a', ground: '#2e5a3e',
           owl: '#b8743a', owl2: '#7c4a28', belly: '#f1d7a6', disc: '#f6e6c4', eye: '#f6cf3d', beak: '#e8913f', fox: '#e8913f', fox2: '#fbf3e2', hog: '#9a7a5c', hog2: '#5e4430', glass: '#cfe6f0', fly: '#f6cf3d', flyc: '#fffbd0', mouth: '#7a2a24'}
};
const STATES = {asleep: 'Asleep', deep: 'Asleep a long time · even the owl sleeps soundly', stirs: 'Opens one eye', looks: 'Looks · «Whooo?»', nearly: 'Puffs up · «Whooo is so loud?»', reproach: 'Quiet again · a reproachful look'};
const SAY = {looks: 'Whooo?', nearly: 'Whooo is so loud?'};
/* the ten places inside the jar where the fireflies settle */
const SPOTS = [[262, 152], [274, 154], [284, 150], [266, 143], [279, 141], [270, 133], [284, 131], [262, 126], [276, 122], [288, 140]];

function forest(c, st, flies = 0, fresh = -1) {
  const E = c.edge;
  const P = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, col = E, w = 1.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, fill, w = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${E}" stroke-width="${w}"/>`;
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  s += P('M300 22 C288 22 282 34 288 44 C292 50 302 52 308 48 C300 48 293 41 294 33 C294.5 28 297 24 300 22Z', c.moon, 1.4);
  /* pines behind: flat triangles striped with zigzags, the way the Tbilisi walls draw pattern instead of volume */
  const pine = (x, h, w) => {
    let t = P(`M${x} ${160 - h} L${x + w} 160 L${x - w} 160 Z`, c.pine, 1.6), z = '';
    for (let y = 160 - h + 16; y < 156; y += 11) { const k = (y - (160 - h)) / h * w * .86; z += `M${x - k} ${y} l${k / 3} 4 l${k / 3} -4 l${k / 3} 4 l${k / 3} -4 l${k / 3} 4 l${k / 3} -4 `; }
    return t + L(z, c.pine2, 1.6);
  };
  s += pine(172, 92, 30) + pine(226, 116, 34) + pine(316, 100, 30);
  s += `<rect x="0" y="160" width="320" height="20" fill="${c.ground}"/>` + L('M0 160 L320 160', E, 2);
  /* the owl's tree and branch */
  s += P('M18 162 L22 8 L40 8 L42 162 Z', c.trunk, 1.8) + L('M28 30 q3 8 0 16 M34 70 q-3 8 0 16 M27 120 q3 8 0 16', c.owl2, 1.6);
  s += P('M40 105 C70 101 110 103 152 99 L153 105 C112 109 72 111 40 113 Z', c.trunk, 1.6) + P('M120 103 C128 95 136 93 142 95 C136 97 130 101 126 104 Z', c.trunk, 1.3);

  /* ---- the fox, curled up in its tail; at the last step one ear stands up ---- */
  s += `<g class="breath">` + P('M104 158 C98 140 112 128 134 128 C156 128 166 140 162 158 Z', c.fox, 1.8)
    + P('M162 156 C170 146 168 134 156 132 C150 140 132 150 104 156 C120 160 150 160 162 156Z', c.fox, 1.6) + P('M104 156 C112 152 118 151 124 152 C118 156 110 158 104 156Z', c.fox2, 1.2) + `</g>`;
  const earUp = st === 'nearly';
  s += P(earUp ? 'M114 136 L112 116 L124 132 Z' : 'M112 140 L104 130 L120 136 Z', c.fox, 1.5) + P('M124 136 L130 126 L132 140 Z', c.fox, 1.5);
  if (earUp) s += `<g class="mot">${L('M106 114 l-4 -4 M104 120 l-6 -1', c.cap, 1.6)}</g>`;
  s += P('M108 148 C106 140 114 134 124 135 C134 136 138 142 136 148 C134 154 112 156 108 148Z', c.fox, 1.8) + P('M108 148 C112 152 120 153 126 150 C120 147 114 146 108 148Z', c.fox2, 1);
  s += L('M115 144 q3 2 6 0 M125 143.6 q3 2 6 0', E, 1.6) + `<circle cx="109.5" cy="148.6" r="1.6" fill="${E}"/>`;
  /* the hedgehog: spikes as a row of teeth, like the flames of the monkey mural */
  s += `<g class="breath" style="animation-delay:-2s">`;
  let sp = 'M186 158 ';
  for (let k = 0; k <= 8; k++) { const a = Math.PI - k * Math.PI / 8, a2 = Math.PI - (k + .5) * Math.PI / 8; sp += `L${(204 + 20 * Math.cos(a)).toFixed(1)} ${(158 - 17 * Math.sin(a)).toFixed(1)} `; if (k < 8) sp += `L${(204 + 25 * Math.cos(a2)).toFixed(1)} ${(158 - 22 * Math.sin(a2)).toFixed(1)} `; }
  s += P(sp + 'Z', c.hog2, 1.6) + P('M188 158 C188 146 196 141 204 141 C214 141 220 148 220 158 Z', c.hog, 1.4);
  s += P('M186 158 C182 154 180 150 176 151 C178 156 182 158 186 158Z', c.hog, 1.4) + `<circle cx="176.6" cy="151.6" r="1.6" fill="${E}"/>` + L('M186 152 q2.4 1.6 4.8 0', E, 1.4) + `</g>`;

  /* ---- the jar of fireflies ---- (meter 1.18: a group, so the meter hides it when the count is off) */
  s += `<g class="jar">`;
  s += P('M256 120 L256 116 L294 116 L294 120 C298 122 298 126 298 130 L298 156 C298 160 296 162 292 162 L258 162 C254 162 252 160 252 156 L252 130 C252 126 252 122 256 120Z', c.glass, 1.8).replace('<path ', '<path fill-opacity=".22" ');
  s += P('M254 110 L296 110 L296 117 L254 117 Z', c.trunk, 1.6) + L('M258 128 L258 152', '#ffffff', 2).replace('<path ', '<path opacity=".5" ');
  SPOTS.forEach(([x, y], i) => { if (i < flies) s += `<g class="${i === fresh ? 'new' : ''}"><circle class="glow" cx="${x}" cy="${y}" r="5" fill="${c.fly}" opacity=".5"/><circle cx="${x}" cy="${y}" r="2.2" fill="${c.flyc}" stroke="${E}" stroke-width=".6"/></g>`; });
  s += `</g>`;
  /* two free fireflies over the clearing */
  s += `<circle class="glow" cx="210" cy="104" r="3.6" fill="${c.fly}" opacity=".5"/><circle cx="210" cy="104" r="1.4" fill="${c.flyc}"/><circle class="glow" cx="246" cy="84" r="3.6" fill="${c.fly}" opacity=".5"/><circle cx="246" cy="84" r="1.4" fill="${c.flyc}"/>`;

  /* ---- the owl, the guard: local coordinates, her feet at (0,0) on the branch ---- */
  const puff = st === 'nearly' ? 1.08 : 1, tilt = st === 'deep' ? -16 : 0;
  s += `<g transform="translate(96 104)"><g transform="scale(${puff})">`;
  s += `<g class="breath">`;
  const spread = st === 'nearly' ? 22 : 0;
  s += `<g transform="rotate(${spread} -18 -36)">` + P('M-18 -38 C-31 -30 -31 -10 -17 -3 C-15 -16 -14 -28 -18 -38Z', c.owl2, 1.6) + `</g>`;
  s += `<g transform="rotate(${-spread} 18 -36)">` + P('M18 -38 C31 -30 31 -10 17 -3 C15 -16 14 -28 18 -38Z', c.owl2, 1.6) + `</g>`;
  s += P('M-20 -2 C-24 -24 -18 -44 0 -46 C18 -44 24 -24 20 -2 C12 2 -12 2 -20 -2Z', c.owl, 1.8);
  s += P('M-12 -4 C-15 -20 -10 -32 0 -33 C10 -32 15 -20 12 -4 C6 -1 -6 -1 -12 -4Z', c.belly, 1.4);
  let ch = '';
  for (let y = -27, j = 0; y < -6; y += 6, j++) for (let x = -7 + (j % 2) * 3; x <= 7; x += 6) ch += `M${x - 2.2} ${y} l2.2 2.2 l2.2 -2.2 `;
  s += L(ch, c.owl2, 1.3);
  s += L('M-9 0 l-3 4 M-9 0 l0 4.6 M-9 0 l3 4 M9 0 l-3 4 M9 0 l0 4.6 M9 0 l3 4', c.beak, 2);
  s += `</g>`;
  /* the head: tufts, two pale face discs, big round eyes */
  s += `<g transform="rotate(${tilt} 0 -44)">`;
  const tuft = st === 'nearly' ? 5 : 0;
  s += P(`M-19 -68 L${-24} ${-86 - tuft} L-8 -76Z`, c.owl, 1.6) + P(`M19 -68 L${24} ${-86 - tuft} L8 -76Z`, c.owl, 1.6);
  s += P('M-23 -52 C-25 -70 -13 -79 0 -79 C13 -79 25 -70 23 -52 C19 -41 -19 -41 -23 -52Z', c.owl, 1.8);
  s += C(-9.5, -58, 10, c.disc, 1.3) + C(9.5, -58, 10, c.disc, 1.3);
  const shut = x => L(`M${x - 5.5} -58 q5.5 3.6 11 0`, E, 2.2);
  const open = x => C(x, -58, 7, c.eye, 1.4) + `<circle cx="${x}" cy="-57" r="3.8" fill="${E}"/><circle cx="${x + 1.4}" cy="-58.6" r="1.2" fill="#fffaf0"/>`;
  /* the reproachful look: a heavy lid over the top half, the pupil still on the class */
  const lid = x => open(x) + P(`M${x - 7.6} -57 C${x - 6} -67 ${x + 6} -67 ${x + 7.6} -57 C${x + 4} -59.5 ${x - 4} -59.5 ${x - 7.6} -57Z`, c.owl, 1.4);
  if (st === 'asleep' || st === 'deep') s += shut(-9.5) + shut(9.5);
  else if (st === 'stirs') s += shut(-9.5) + open(9.5);
  else if (st === 'reproach') s += lid(-9.5) + lid(9.5);
  else s += open(-9.5) + open(9.5);
  if (st === 'nearly') s += L('M-20 -71 L-4 -65 M20 -71 L4 -65', E, 2.8);
  s += P('M-3.4 -51 L3.4 -51 L0 -43.6Z', c.beak, 1.3);
  s += `</g></g></g>`;
  /* the reward: a firefly circling the soundly sleeping owl */
  if (st === 'deep') s += `<g transform="translate(96 55)"><g class="orbit"><circle class="glow" r="4" fill="${c.fly}" opacity=".6"/><circle r="1.6" fill="${c.flyc}"/></g></g>`;
  /* z-z while she sleeps */
  if (st === 'asleep' || st === 'deep') s += ['', ' z2', ' z3'].map((k, i) => `<g class="z${k}">${L(`M${124 + i * 12} ${40 - i * 12} h${5 + i * 2} l-${5 + i * 2} ${6 + i * 2} h${5 + i * 2}`, c.cap, 2.2)}</g>`).join('');
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An owl on a branch over a sleeping fox and hedgehog, ${STATES[st]}">${s}</svg>`;
}
  return {pal: KP, draw: (c, st, n, fresh) => forest(c, st, n, fresh), up: ['stirs', 'looks', 'nearly'], back: 'reproach', deep: 'deep', say: SAY, wakeN: 0};
})();
TB.city = (() => {
const KP = {
  light:  {name: 'Light', bg: '#f3ead9', edge: '#2a1a14', hill: '#d9c6a2', hill2: '#c9b48a', moon: '#e9b544', star: '#e9b544', lit: '#f6cf3d', dark: '#3a4660', glow: '#f6cf3d',
           houses: ['#c8643c', '#e0a84a', '#3f8a86', '#d98a8a', '#5b7fb0', '#efe0c0', '#6c9a5a'], roof: '#a8452c', roof2: '#7c2e1c', wood: '#7c4a28', cat: '#2a1a14', person: '#2a1a14'},
  dark:   {name: 'Dark', bg: '#213a4a', edge: '#1a1010', hill: '#2b4b5c', hill2: '#24404f', moon: '#f6e7c4', star: '#f6e7c4', lit: '#f6cf3d', dark: '#22303f', glow: '#f6cf3d',
           houses: ['#b85a38', '#c9964a', '#3a7c78', '#c47e7e', '#52729e', '#d8cba8', '#5f8a50'], roof: '#8f3b26', roof2: '#6a2818', wood: '#6a4024', cat: '#14100e', person: '#14100e'},
  colour: {name: 'Colour', bg: '#1d3570', edge: '#1a1010', hill: '#2c4a8a', hill2: '#243f78', moon: '#f6cf3d', star: '#f6cf3d', lit: '#f6cf3d', dark: '#1f2a4a', glow: '#f6cf3d',
           houses: ['#c8643c', '#e0a84a', '#3f8a86', '#d98a8a', '#5b7fb0', '#efe0c0', '#6c9a5a'], roof: '#a8452c', roof2: '#7c2e1c', wood: '#7c4a28', cat: '#14100e', person: '#14100e'}
};
const STATES = {asleep: 'Asleep · the lights go out', deep: 'Quiet a long time · a shooting star', stirs: 'A window lights up', looks: 'More windows light up', nearly: 'The whole street is awake · a neighbour looks out', reproach: 'Quiet again · the lights go out one by one'};
/* the houses: x, width, height, colour, roof — a pitched roof of tiles, a flat one with a chimney, or a carved wooden balcony */
const HOUSES = [[10, 40, 70, 0, 'tile'], [52, 34, 96, 4, 'flat'], [88, 48, 62, 1, 'balc'], [138, 38, 108, 2, 'tile'], [178, 46, 78, 3, 'balc'], [226, 34, 92, 5, 'flat'], [262, 46, 66, 6, 'tile']];
/* every window, and two fixed sets drawn from them: the ten that the class puts out, the fourteen that noise lights */
const WINS = [];
for (const [x, w, h, , roof] of HOUSES) {
  const cols = Math.floor((w - 6) / 11), rows = Math.floor((h - 12) / 17), gx = (w - cols * 7) / (cols + 1);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) WINS.push([+(x + gx + i * (7 + gx)).toFixed(1), 160 - h + 10 + j * 17, roof === 'balc' && j === rows - 1]);
}
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ORDER = WINS.map((w, i) => [i, rnd()]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
/* the neighbour's window: the middle one over the balcony of the yellow house; it lights only at the last step */
const NB = WINS.findIndex(([x, y, b]) => b && x > 100 && x < 120);
const REST = ORDER.filter(i => i !== NB), COUNT = REST.slice(0, 10), WAKE = REST.slice(10, 24);
const LIT_AT = {stirs: 2, looks: 6, nearly: 14, reproach: 7};

function city(c, st, put = 0, fresh = -1, wakeLit = null) {
  const E = c.edge;
  const P = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, col = E, w = 1.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  /* the sky: a crescent and a few still stars */
  s += P('M60 18 C48 18 42 30 48 40 C52 46 62 48 68 44 C60 44 53 37 54 29 C54.5 24 57 20 60 18Z', c.moon, 1.4);
  for (const [x, y] of [[110, 22], [150, 12], [196, 30], [236, 14], [290, 26], [20, 40]]) s += `<circle class="tw" cx="${x}" cy="${y}" r="1.8" fill="${c.star}"/>`;
  /* the reward: a star falls over the roofs */
  if (st === 'deep') s += [['', 260, 18], [' shoot2', 200, 8]].map(([k, x, y]) => `<g class="shoot${k}"><path d="M${x} ${y} l18 -8" stroke="${c.star}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="${x}" cy="${y}" r="2.4" fill="${c.star}"/></g>`).join('');
  /* the hills of the old town behind, in rows of little crests */
  s += P('M0 120 C40 96 80 92 130 104 C170 86 230 80 320 100 L320 162 L0 162Z', c.hill, 1.6);
  let cr = ''; for (let y = 112, j = 0; y < 160; y += 9, j++) for (let x = (j % 2) * 8; x < 320; x += 16) cr += `M${x} ${y} q4 -4 8 0 `;
  s += `<defs><clipPath id="hl-${c.name}"><path d="M0 120 C40 96 80 92 130 104 C170 86 230 80 320 100 L320 162 L0 162Z"/></clipPath></defs><g clip-path="url(#hl-${c.name})">${L(cr, c.hill2, 1.4)}</g>`;
  /* the houses */
  HOUSES.forEach(([x, w, h, col, roof]) => {
    const t = 160 - h;
    s += P(`M${x} 160 L${x} ${t} L${x + w} ${t} L${x + w} 160Z`, c.houses[col], 1.8);
    if (roof === 'tile') {
      s += P(`M${x - 4} ${t} L${x + w / 2} ${t - 16} L${x + w + 4} ${t} Z`, c.roof, 1.6);
      let sc = ''; for (let k = 1; k < 4; k++) { const yy = t - 16 + k * 4, half = (w / 2 + 4) * k / 4; for (let xx = x + w / 2 - half; xx < x + w / 2 + half - 3; xx += 6) sc += `M${xx} ${yy} q3 3 6 0 `; }
      s += L(sc, c.roof2, 1.2);
    } else if (roof === 'flat') s += P(`M${x - 2} ${t - 4} L${x + w + 2} ${t - 4} L${x + w + 2} ${t} L${x - 2} ${t}Z`, c.roof, 1.4) + P(`M${x + w - 12} ${t - 4} L${x + w - 12} ${t - 14} L${x + w - 6} ${t - 14} L${x + w - 6} ${t - 4}Z`, c.roof, 1.3);
    else s += P(`M${x - 3} ${t - 3} L${x + w + 3} ${t - 3} L${x + w + 3} ${t + 2} L${x - 3} ${t + 2}Z`, c.roof, 1.4);
    if (roof === 'balc') {   /* a carved wooden balcony along the lowest row of windows */
      const by = t + 10 + Math.floor((h - 12) / 17 - 1) * 17 + 11;
      s += P(`M${x - 3} ${by} L${x + w + 3} ${by} L${x + w + 3} ${by + 9} L${x - 3} ${by + 9}Z`, c.wood, 1.5);
      let sl = ''; for (let xx = x + 1; xx < x + w; xx += 4) sl += `M${xx} ${by + 2} L${xx} ${by + 7} `;
      s += L(sl, c.roof2, 1.1) + L(`M${x - 3} ${by + 3} L${x + w + 3} ${by + 3}`, c.roof2, .8);
    }
    s += P(`M${x + w / 2 - 5} 160 L${x + w / 2 - 5} 150 C${x + w / 2 - 5} 146 ${x + w / 2 + 5} 146 ${x + w / 2 + 5} 150 L${x + w / 2 + 5} 160Z`, c.wood, 1.3);
  });
  /* the windows: the class's ten are lit at the start and go dark as the quiet counts; the noise lights the wake set */
  const lit = wakeLit ?? LIT_AT[st] ?? 0;
  WINS.forEach(([x, y], i) => {
    const ci = COUNT.indexOf(i), wi = WAKE.indexOf(i);
    let fill = c.dark, cls = '';
    if (ci >= 0) { if (ci >= put) fill = c.lit; else if (ci === fresh) cls = 'goes'; }
    if (wi >= 0 && wi < lit) { fill = c.lit; if (i !== NB || st !== 'nearly') cls = st === 'reproach' ? '' : 'comes'; }
    if (fill === c.lit) s += `<rect class="${cls}" x="${x - 2.5}" y="${y - 2.5}" width="12" height="15" rx="5" fill="${c.glow}" opacity=".3"/>`;
    s += `<rect class="${cls}" style="--lit:${c.lit};--dark:${c.dark}" x="${x}" y="${y}" width="7" height="10" rx="3.4" ry="3.4" fill="${fill}" stroke="${E}" stroke-width="1.3"/>`;
  });
  /* the neighbour: a pulled-back curtain and a dark shape at the window, no face */
  if (st === 'nearly') {
    const [x, y] = WINS[NB];
    /* a bigger lit window with its wooden shutters thrown open, a curtain pulled to one side and the shape of a person in it */
    const X = x - 3, Y = y - 4, W = 13, H = 17;
    s += `<rect x="${X - 5}" y="${Y - 5}" width="${W + 10}" height="${H + 10}" rx="7" fill="${c.glow}" opacity=".35"/>`
      + P(`M${X - 7} ${Y} L${X} ${Y} L${X} ${Y + H} L${X - 7} ${Y + H}Z`, c.wood, 1.2) + P(`M${X + W} ${Y} L${X + W + 7} ${Y} L${X + W + 7} ${Y + H} L${X + W} ${Y + H}Z`, c.wood, 1.2)
      + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="${c.lit}" stroke="${E}" stroke-width="1.4"/>`
      + P(`M${X + 1} ${Y + 2} C${X + 5} ${Y + 6} ${X + 4} ${Y + 12} ${X + 1.5} ${Y + H - 1} L${X + 1} ${Y + 2}Z`, '#f2b39b', .9)
      + `<path d="M${X + 4} ${Y + H} C${X + 4} ${Y + 12} ${X + 6} ${Y + 11} ${X + 8.4} ${Y + 11} C${X + 10.8} ${Y + 11} ${X + 12.6} ${Y + 12} ${X + 12.6} ${Y + H}Z M${X + 8.4} ${Y + 10.4} a3.3 3.3 0 1 1 .01 0Z" fill="${c.person}"/>`;
  }
  /* the cat asleep on the flat roof: it lifts its head once the street wakes */
  const [cx, , ch] = HOUSES[5], cy = 160 - ch - 4;
  s += `<path d="M${cx + 4} ${cy} C${cx + 4} ${cy - 6} ${cx + 9} ${cy - 8} ${cx + 14} ${cy - 8} C${cx + 19} ${cy - 8} ${cx + 22} ${cy - 5} ${cx + 22} ${cy} Z M${cx + 22} ${cy} C${cx + 25} ${cy - 1} ${cx + 26} ${cy - 4} ${cx + 24} ${cy - 6}" fill="${c.cat}" stroke="${c.cat}" stroke-width="1.6" stroke-linecap="round"/>`;
  const up = st === 'looks' || st === 'nearly';
  s += up ? `<path d="M${cx + 2} ${cy - 6} C${cx + 1} ${cy - 11} ${cx + 4} ${cy - 13} ${cx + 7} ${cy - 13} C${cx + 10} ${cy - 13} ${cx + 11} ${cy - 10} ${cx + 10} ${cy - 7} Z M${cx + 2.6} ${cy - 11.6} l-.6 -3.6 l2.6 2 M${cx + 8} ${cy - 12.6} l1.6 -3 l1 3.4" fill="${c.cat}" stroke="${c.cat}" stroke-width="1.2" stroke-linejoin="round"/>`
    : `<path d="M${cx + 2} ${cy} C${cx + 1} ${cy - 4} ${cx + 3} ${cy - 6} ${cx + 6} ${cy - 6} C${cx + 9} ${cy - 6} ${cx + 10} ${cy - 3} ${cx + 9} ${cy} Z M${cx + 2.6} ${cy - 4.6} l-.4 -3 l2.2 1.6 M${cx + 7} ${cy - 5.6} l1.4 -2.6 l.8 3" fill="${c.cat}" stroke="${c.cat}" stroke-width="1.2" stroke-linejoin="round"/>`;
  s += L('M0 160 L320 160', E, 2);
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An old town at night, ${STATES[st]}">${s}</svg>`;
}

/* ---- the live board: the same waking rules as the dragon ---- */
  return {pal: KP, draw: (c, st, n, fresh, wl) => city(c, st, n, fresh, wl), up: ['stirs', 'looks', 'nearly'], back: 'reproach', deep: 'deep', say: {}, wakeN: 14};
})();
TB.lighthouse = (() => {
const KP = {
  light:  {name: 'Light', bg: '#f3ead9', edge: '#2a1a14', moon: '#e9b544', star: '#e9b544', sea1: '#5aa6a8', sea2: '#3f8a96', sea3: '#2f6f86', crest: '#eaf4f2', rock: '#8a7a6a', rock2: '#6a5c50',
           red: '#c8463c', white: '#fbf6ea', glass: '#f6cf3d', house: '#e0a84a', roof: '#a8452c', wood: '#7c4a28', hull: '#2f3e5a', hull2: '#c8463c', cabin: '#fbf6ea', funnel: '#c8463c', lit: '#f6cf3d', dark: '#3a4660', glow: '#f6cf3d', person: '#2a1a14', boat: '#e0a84a', boat2: '#3f8a86'},
  dark:   {name: 'Dark', bg: '#213a4a', edge: '#1a1010', moon: '#f6e7c4', star: '#f6e7c4', sea1: '#2f6f78', sea2: '#265d6c', sea3: '#1d4a5c', crest: '#a8d4d0', rock: '#5c544c', rock2: '#433c36',
           red: '#b8423a', white: '#efe8d8', glass: '#f6cf3d', house: '#c9964a', roof: '#8f3b26', wood: '#6a4024', hull: '#1c2838', hull2: '#b8423a', cabin: '#efe8d8', funnel: '#b8423a', lit: '#f6cf3d', dark: '#22303f', glow: '#f6cf3d', person: '#14100e', boat: '#c9964a', boat2: '#3a7c78'},
  colour: {name: 'Colour', bg: '#1d3570', edge: '#1a1010', moon: '#f6cf3d', star: '#f6cf3d', sea1: '#2f8a96', sea2: '#26718a', sea3: '#1c5878', crest: '#bfe6e2', rock: '#6a5c50', rock2: '#4a4038',
           red: '#c8463c', white: '#fbf6ea', glass: '#f6cf3d', house: '#e0a84a', roof: '#a8452c', wood: '#7c4a28', hull: '#1c2838', hull2: '#c8463c', cabin: '#fbf6ea', funnel: '#c8463c', lit: '#f6cf3d', dark: '#1f2a4a', glow: '#f6cf3d', person: '#14100e', boat: '#e0a84a', boat2: '#3f8a86'}
};
const STATES = {asleep: 'Asleep · the ship’s lights go out', deep: 'Quiet a long time · a moon path on the sea', stirs: 'A porthole lights up', looks: 'More lights · the keeper’s window', nearly: 'The whole ship is awake · the keeper comes out', reproach: 'Quiet again · the lights go out one by one'};
/* the ship's portholes: a row along the hull and two rows in the cabin */
const PORTS = [];
for (let x = 156; x <= 276; x += 12) PORTS.push([x, 121, 3.2]);
for (const y of [96, 105]) for (let x = 188; x <= 236; x += 12) PORTS.push([x, y, 2.8]);
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ORDER = PORTS.map((p, i) => [i, rnd()]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
/* the ten the class puts out; the nine that noise lights */
const COUNT = ORDER.slice(0, 10), WAKE = ORDER.slice(10, 19);
const LIT_AT = {stirs: 1, looks: 5, nearly: 9, reproach: 5};

function harbour(c, st, put = 0, fresh = -1, wakeLit = null) {
  const E = c.edge;
  const P = (d, fill, w = 1.8) => `<path d="${d}" fill="${fill}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, col = E, w = 1.8) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lit = wakeLit ?? LIT_AT[st] ?? 0, keeper = st === 'looks' || st === 'nearly' || (st === 'reproach' && lit > 2);
  let s = `<rect width="320" height="180" fill="${c.bg}"/>`;
  s += P('M296 18 C284 18 278 30 284 40 C288 46 298 48 304 44 C296 44 289 37 290 29 C290.5 24 293 20 296 18Z', c.moon, 1.4);
  for (const [x, y] of [[120, 16], [170, 30], [214, 12], [250, 34], [96, 40], [16, 14]]) s += `<circle class="tw" cx="${x}" cy="${y}" r="1.8" fill="${c.star}"/>`;
  /* the sea: flat bands with rows of crests, like the lighthouse mural */
  s += `<rect x="0" y="124" width="320" height="18" fill="${c.sea1}"/><rect x="0" y="142" width="320" height="18" fill="${c.sea2}"/><rect x="0" y="160" width="320" height="20" fill="${c.sea3}"/>` + L('M0 124 L320 124', E, 1.8);
  let cr = '';
  for (let y = 132, j = 0; y < 180; y += 9, j++) for (let x = (j % 2) * 10 + (st === 'deep' ? 400 : 0); x < 320; x += 20) cr += `M${x} ${y} q5 -${st === 'nearly' || st === 'looks' ? 5 : 3} 10 0 `;
  s += L(cr, c.crest, 1.4);
  /* the reward: the sea goes still and the moon lays a path across it */
  if (st === 'deep') for (let k = 0; k < 9; k++) { const y = 128 + k * 6, w = 10 + k * 2.4; s += `<path class="mp" d="M${296 - w / 2} ${y} L${296 + w / 2} ${y}" stroke="${c.moon}" stroke-width="2.2" stroke-linecap="round"/>`; }
  /* the lighthouse on its rocks, striped red and white; its lamp always on, never turning */
  s += P('M4 130 C4 116 18 108 36 108 C56 106 84 110 92 122 C96 128 92 134 84 134 L10 134 C6 134 4 132 4 130Z', c.rock, 1.8) + L('M20 120 q6 -4 12 0 M50 116 q8 -4 16 0 M70 126 q6 -3 12 0', c.rock2, 1.6);
  const tower = 'M26 112 L32 40 L52 40 L58 112 Z';
  s += `<defs><clipPath id="tw-${c.name}"><path d="${tower}"/></clipPath></defs>` + P(tower, c.white, 1.8);
  s += `<g clip-path="url(#tw-${c.name})">${[52, 76, 100].map(y => `<rect x="20" y="${y}" width="44" height="12" fill="${c.red}"/>`).join('')}</g>` + P(tower, 'none', 1.8);
  s += P('M28 40 L56 40 L56 36 L28 36 Z', c.red, 1.5) + `<circle class="shine" cx="42" cy="28" r="15" fill="${c.glow}" opacity=".5"/>`;
  s += P('M33 36 L33 22 L51 22 L51 36 Z', c.glass, 1.5) + L('M39 22 L39 36 M45 22 L45 36', E, 1.2) + P('M31 22 C31 14 53 14 53 22 Z', c.red, 1.5) + L('M42 14 L42 9', E, 1.6);
  /* the keeper's house at the foot of the tower */
  s += P('M60 110 L60 92 L84 92 L84 110 Z', c.house, 1.6) + P('M57 92 L72 81 L87 92 Z', c.roof, 1.5);
  if (keeper) s += `<rect class="comes" x="62" y="94" width="11" height="11" rx="2" fill="${c.glow}" opacity=".35"/>`;
  s += `<rect x="64" y="96" width="7" height="7" rx="1.4" fill="${keeper ? c.lit : c.dark}" stroke="${E}" stroke-width="1.2"/>` + L('M67.5 96 L67.5 103 M64 99.5 L71 99.5', E, .8);
  if (st === 'nearly') {   /* the door open, the keeper on the step with a lantern: a dark shape, no face */
    s += `<rect x="74" y="98" width="7" height="12" fill="${c.lit}" stroke="${E}" stroke-width="1.2"/>`
      + `<circle class="comes" cx="104" cy="98" r="11" fill="${c.glow}" opacity=".35"/>`
      + `<path d="M91 118 L92.4 108 C92.6 105.6 94 104.4 96 104.4 C98 104.4 99.4 105.6 99.6 108 L101 118Z M96 103.6 a3.3 3.3 0 1 1 .01 0Z" fill="${c.person}"/>`
      + L('M99 107 L103.4 101.6', c.person, 2.2) + L('M104 96 L104 94', E, 1)
      + `<rect x="101.8" y="96" width="4.6" height="6" rx="1.2" fill="${c.lit}" stroke="${E}" stroke-width="1"/>`;
  } else s += `<rect x="74" y="98" width="7" height="12" fill="${c.wood}" stroke="${E}" stroke-width="1.2"/>`;
  /* the pier */
  s += P('M84 118 L152 118 L152 123 L84 123 Z', c.wood, 1.5) + L('M92 123 L92 138 M114 123 L114 138 M136 123 L136 138', c.wood, 3) + L('M96 118 L96 123 M108 118 L108 123 M120 118 L120 123 M132 118 L132 123 M144 118 L144 123', E, .8);
  /* two boats on ropes off the pier: they rock harder when it is loud */
  const rough = st === 'looks' || st === 'nearly';
  s += `<g class="${rough ? 'rough' : ''}">`;
  s += L('M100 123 C102 132 104 136 108 140 M126 123 C126 140 122 150 118 156', E, 1);
  s += `<g class="boat">` + P('M96 140 L124 140 C122 146 118 148 110 148 C102 148 98 146 96 140Z', c.boat, 1.5) + L('M98 142.6 L122 142.6', c.red, 1.4) + `</g>`;
  s += `<g class="boat b2">` + P('M106 156 L134 156 C132 162 128 164 120 164 C112 164 108 162 106 156Z', c.boat2, 1.5) + L('M108 158.6 L132 158.6', c.white, 1.4) + `</g>`;
  /* the ship at the pier */
  s += `<g class="bob">`;
  s += P('M164 112 L164 60 L167 60 L167 112 Z', c.wood, 1.2) + L('M165.5 62 L150 112 M165.5 62 L182 88', E, .9);
  if (st === 'nearly' || (st === 'reproach' && lit > 6)) s += `<circle class="comes" cx="165.5" cy="58" r="7" fill="${c.glow}" opacity=".4"/>`;
  s += `<circle cx="165.5" cy="58" r="3" fill="${st === 'nearly' || (st === 'reproach' && lit > 6) ? c.lit : c.dark}" stroke="${E}" stroke-width="1.1"/>`;
  s += P('M226 88 L228 66 L240 66 L242 88 Z', c.funnel, 1.5) + P('M227.6 70 L240.4 70 L240 66 L228 66 Z', c.hull, 1.1);
  s += P('M180 112 L180 88 L250 88 L250 112 Z', c.cabin, 1.6) + P('M176 88 L254 88 L254 84 L176 84 Z', c.red, 1.3);
  s += P('M142 110 L296 110 L286 134 L152 134 Z', c.hull, 1.8) + P('M143.6 114 L294.4 114 L293 117 L145 117Z', c.hull2, 0);
  PORTS.forEach(([x, y, r], i) => {
    const ci = COUNT.indexOf(i), wi = WAKE.indexOf(i);
    let fill = c.dark, cls = '';
    if (ci >= 0) { if (ci >= put) fill = c.lit; else if (ci === fresh) cls = 'goes'; }
    if (wi >= 0 && wi < lit) { fill = c.lit; cls = st === 'reproach' ? '' : 'comes'; }
    if (fill === c.lit) s += `<circle class="${cls}" cx="${x}" cy="${y}" r="${r + 2.6}" fill="${c.glow}" opacity=".3"/>`;
    s += `<circle class="${cls}" style="--lit:${c.lit};--dark:${c.dark}" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${E}" stroke-width="1.2"/>`;
  });
  s += `</g></g>`;
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A harbour at night with a lighthouse and a ship, ${STATES[st]}">${s}</svg>`;
}

/* ---- the live board: the same waking rules as the dragon ---- */
  return {pal: KP, draw: (c, st, n, fresh, wl) => harbour(c, st, n, fresh, wl), up: ['stirs', 'looks', 'nearly'], back: 'reproach', deep: 'deep', say: {}, wakeN: 9};
})();
