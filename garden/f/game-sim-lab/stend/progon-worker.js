// один поток = один мир, прогнанный до конца и измеренный
importScripts('mir.js');
postMessage({ ready: true });

self.onmessage = function(e){
  const t = e.data;
  try {
    const m = createMir({ press: t.press, mobility: t.mobility, seed: t.seed });
    const total = t.warm + t.meas;
    let sent = 0;
    for (let i=0;i<t.warm;i++){
      m.step();
      if (i - sent > 1500){ sent = i; postMessage({ job: t.job, progress: i/total }); }
    }
    m.deaths = []; m.clearCounters();
    for (let i=0;i<t.meas;i++){
      m.step();
      if (t.warm + i - sent > 1500){ sent = t.warm + i; postMessage({ job: t.job, progress: (t.warm+i)/total }); }
    }
    const r = m.metrics();
    r.job = t.job; r.press = t.press; r.mobility = t.mobility; r.seed = t.seed;
    postMessage(r);
  } catch (err) {
    postMessage({ job: t.job, error: String((err && err.message) || err) });
  }
};
