// Мир «Язык и границы» v0: полоса сёл в ряд. У каждого села по каждому слову хранится доля людей,
// которые говорят «как в польском» (x = 1) или «как в чешском» (x = 0).
// Каждый год село тянут: соседи (с подражанием большинству) и крыша — норма своего государства.
// Граница гасит связь через себя. Исход решает этот счёт, а не сценарий.
(function (root) {
  const N = 48;
  const WORDS = [
    { ru: 'воздух',   a: 'powietrze', b: 'vzduch',  c0: 13 },
    { ru: 'крыша',    a: 'dach',      b: 'střecha', c0: 18 },
    { ru: 'картошка', a: 'ziemniak',  b: 'brambor', c0: 23 },
    { ru: 'очень',    a: 'bardzo',    b: 'velmi',   c0: 28 },
    { ru: 'красивый', a: 'ładny',     b: 'hezký',   c0: 33 },
  ];
  const P = {
    K: [1, 0.6, 0.3, 0.12, 0.04], // сколько слышно село на расстоянии 0..4
    BETA: 0.3,                    // связь через границу (1 — как без границы)
    CONF: 1.8,                    // подражание большинству: >1 — большинство тянет сильнее своей доли
    NEW: 12,                      // новых говорящих в селе за год
    POP: 300,                     // людей в селе
    // сила крыши по годам: школ почти нет → печать → обязательная школа и армия → радио → ТВ
    ROOF: [[1500, 0.004], [1800, 0.008], [1870, 0.03], [1900, 0.10], [1930, 0.20], [1960, 0.33], [1990, 0.42]],
  };

  function roof(year) {
    const R = P.ROOF;
    if (year <= R[0][0]) return R[0][1];
    for (let k = 1; k < R.length; k++) {
      if (year <= R[k][0]) {
        const [y0, r0] = R[k - 1], [y1, r1] = R[k];
        return r0 + (r1 - r0) * (year - y0) / (y1 - y0);
      }
    }
    return R[R.length - 1][1];
  }

  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(seed = 1) {
    const x = WORDS.map(w => {
      const row = new Float64Array(N);
      for (let i = 0; i < N; i++) row[i] = 1 / (1 + Math.exp((i - w.c0 + 0.5) / 2.5));
      return row;
    });
    return { year: 1500, states: true, border: N / 2, x, rnd: rng(seed), seed };
  }

  // 0 — левая страна (норма как в польском), 1 — правая (как в чешском)
  function side(s, i) { return i < s.border ? 0 : 1; }

  function step(s) {
    const r = s.states ? roof(s.year) : 0;
    const K = P.K, R = K.length - 1, MU = P.NEW / P.POP;
    const nx = [];
    for (let w = 0; w < s.x.length; w++) {
      const x = s.x[w], out = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        let num = 0, den = 0;
        for (let d = -R; d <= R; d++) {
          const j = i + d;
          if (j < 0 || j >= N) continue;
          let k = K[Math.abs(d)];
          if (s.states && side(s, i) !== side(s, j)) k *= P.BETA;
          num += k * x[j]; den += k;
        }
        const h = num / den;
        const ha = Math.pow(h, P.CONF), hb = Math.pow(1 - h, P.CONF);
        const f = ha / (ha + hb);
        const g = s.states ? (1 - r) * f + r * (side(s, i) === 0 ? 1 : 0) : f;
        let k = 0;
        for (let n = 0; n < P.NEW; n++) if (s.rnd() < g) k++;
        out[i] = (1 - MU) * x[i] + MU * (k / P.NEW);
      }
      nx.push(out);
    }
    s.x = nx;
    s.year += 1;
  }

  // где проходит линия слова: число сёл «как в польском» (для ровного перехода — это и есть место линии)
  function linePos(s, w) { let p = 0; for (let i = 0; i < N; i++) p += s.x[w][i]; return p; }
  function spread(s) {
    const ps = WORDS.map((_, w) => linePos(s, w));
    return Math.max(...ps) - Math.min(...ps);
  }

  const api = { N, WORDS, P, roof, create, step, side, linePos, spread };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Mir = api;
})(typeof window !== 'undefined' ? window : globalThis);
