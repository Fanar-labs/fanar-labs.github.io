/* Sound engine of Brown Noise Generator, the same code as in the extension. */

(function () {
  function nowSec() { return performance.now() / 1000; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function timeOfDayBrightness() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const c = Math.cos((h - 14) / 24 * 2 * Math.PI);
    return 0.32 + 0.68 * (0.5 * (1 + c));
  }
  function fillBrown(d) { let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } }
  function fillPink(d) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
  }
  function fillWhite(d) { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.35; }
  const COLOUR = {
    brown: { b: 1.00, p: 0.00, w: 0.00 },
    pink:  { b: 0.20, p: 0.42, w: 0.00 },
    white: { b: 0.14, p: 0.16, w: 0.26 },
  };
  const SHOULDER = { brown: 0.34, pink: 0.34, white: 0.30 };
  const GATHER = 60; 
  const DAWN = 120;  
  const HARMONY_FREQS = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63];
  class AudioEngine {
    constructor(onState) {
      this.onState = onState || function () {};
      this.AC = null;
      this.master = null;
      this.charBus = null; this.brownLP = null; this.brownGain = null; this.pinkGain = null;
      this.colour = 'brown'; this.pinkBody = null; this.whiteBody = null; this.pinkLP = null; this.whiteLP = null;
      this.harmonyBus = null; this._harmonyTimer = null;
      this.tickTimer = null;
      this.cur = { master: 0, depth: 0.15, brightness: timeOfDayBrightness() };
      this.char = { energy: 0.4, masking: 0.45, volume: 0.5, harmony: 0.7 };
      this.tier = 'basic';
      this.phase = 'off';
      this.phaseStart = 0;
      this.sessionDur = 0;
      this.sessionStart = 0;
      this.pausedAt = 0;
      this.GATHER = GATHER;
      this.DAWN = DAWN;
      this.landRing = 1;   
      this.landing = 0;    
      this.noiseTrim = 1;  
      this.wallThin = 1;   
      this._tonePhase = 'off';
      try { this.tone = (typeof ToneLayer === 'function') ? new ToneLayer(this) : null; }
      catch (e) { this.tone = null; console.warn('[ember] тоновый слой не поднялся', e); }
    }
    setMix(m) { this.mix = clamp(+m || 0, 0, 1); try { if (this.tone) this.tone.setMix(this.mix); } catch (e) {} }
    _notifyTone() {
      if (!this.tone || this.phase === this._tonePhase) return;
      this._tonePhase = this.phase;
      try { this.tone.phaseChanged(this.phase); } catch (e) { console.warn('[ember] тон и фаза', e); }
    }
    _noiseBuf(fill) { const b = this.AC.createBuffer(1, this.AC.sampleRate * 8, this.AC.sampleRate); fill(b.getChannelData(0)); return b; }
    _loopSrc(buf) { const s = this.AC.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
    _makeReverb(sec, decay) {
      const AC = this.AC, len = AC.sampleRate * sec, ir = AC.createBuffer(2, len, AC.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
      const cv = AC.createConvolver(); cv.buffer = ir; return cv;
    }
    _drift(rate, depth, param) { const o = this.AC.createOscillator(), g = this.AC.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); }
    _build() {
      const AC = this.AC = new (window.AudioContext || window.webkitAudioContext)();
      const m = this.master = AC.createGain(); m.gain.value = 0; m.connect(AC.destination);
      const reverb = this._makeReverb(3.2, 2.4);
      const rev = AC.createGain(); rev.gain.value = 0.85; reverb.connect(rev); rev.connect(m);
      const charBus = this.charBus = AC.createGain(); charBus.gain.value = 0.9; charBus.connect(m);
      const send = AC.createGain(); send.gain.value = 0.18; charBus.connect(send); send.connect(reverb);
      const wallBus = this.wallBus = AC.createGain(); wallBus.gain.value = 1;
      wallBus.connect(charBus);
      const shSrc = this._loopSrc(this._noiseBuf(fillPink));  
      const shBP = this.shBP = AC.createBiquadFilter(); shBP.type = 'bandpass'; shBP.frequency.value = 1250; shBP.Q.value = 0.55;
      const shDrift = AC.createGain(); shDrift.gain.value = 1;
      const sh = this.shoulder = AC.createGain(); sh.gain.value = 0;
      shSrc.connect(shBP); shBP.connect(shDrift); shDrift.connect(sh); sh.connect(charBus);
      this._drift(0.013, 0.09, shDrift.gain);
      this._drift(0.009, 120, shBP.frequency);                
      const bs = this._loopSrc(this._noiseBuf(fillBrown));
      const lp = this.brownLP = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = 600;
      const bg = this.brownGain = AC.createGain(); bg.gain.value = 0.7;
      bs.connect(lp); lp.connect(bg); bg.connect(this.wallBus);
      this._drift(0.017, 130, lp.frequency); 
      this._drift(0.023, 0.08, bg.gain);      
      const feed = this.landFeed = AC.createGain(); feed.gain.value = 0;
      bs.connect(feed);
      const bell = this.landGain = AC.createGain(); bell.gain.value = 0;
      bell.connect(charBus);
      this.landBands = [[1, 1], [2.42, 0.55], [3.87, 0.3]].map(([ratio, amp]) => {
        const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520 * ratio; bp.Q.value = 1;
        const g = AC.createGain(); g.gain.value = amp;
        feed.connect(bp); bp.connect(g); g.connect(bell);
        return { bp, ratio };
      });
      const ps = this._loopSrc(this._noiseBuf(fillPink));
      const php = AC.createBiquadFilter(); php.type = 'highpass'; php.frequency.value = 900;
      const pg = this.pinkGain = AC.createGain(); pg.gain.value = 0.04;
      ps.connect(php); php.connect(pg); pg.connect(charBus);
      this._drift(0.031, 0.04, pg.gain);
      const body = (fill, cutHz) => {
        const src = this._loopSrc(this._noiseBuf(fill));
        const lpf = AC.createBiquadFilter(); lpf.type = 'lowpass'; lpf.Q.value = 0.4; lpf.frequency.value = cutHz;
        const drift = AC.createGain(); drift.gain.value = 1;
        const out = AC.createGain(); out.gain.value = 0;
        src.connect(lpf); lpf.connect(drift); drift.connect(out); out.connect(this.wallBus);
        this._drift(0.021, 0.07, drift.gain);
        return { out, lpf };
      };
      const pb = body(fillPink, 5000), wb = body(fillWhite, 7500);
      this.pinkBody = pb.out; this.pinkLP = pb.lpf;
      this.whiteBody = wb.out; this.whiteLP = wb.lpf;
      const hb = this.harmonyBus = AC.createGain(); hb.gain.value = (this.tier === 'premium') ? this.char.harmony : 0;
      const hsend = AC.createGain(); hsend.gain.value = 0.6; hb.connect(hsend); hsend.connect(reverb);
      const hdry = AC.createGain(); hdry.gain.value = 0.4; hb.connect(hdry); hdry.connect(m);  
    }
    _harmonyNote() {
      if (!this.AC || this.tier !== 'premium' || this.phase === 'off') return;
      const AC = this.AC, t = AC.currentTime;
      const f = HARMONY_FREQS[(Math.random() * HARMONY_FREQS.length) | 0];
      const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const o2 = AC.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2 * (1 + (Math.random() - 0.5) * 0.006);
      const g = AC.createGain(); g.gain.value = 0;
      const g2 = AC.createGain(); g2.gain.value = 0;
      o.connect(g); o2.connect(g2);
      if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; g.connect(p); g2.connect(p); p.connect(this.harmonyBus); }
      else { g.connect(this.harmonyBus); g2.connect(this.harmonyBus); }
      const peak = 0.13 + Math.random() * 0.10;         
      const atk = 0.8 + Math.random() * 1.4, rel = 4 + Math.random() * 5;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + atk); g.gain.setTargetAtTime(0, t + atk, rel / 3);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(peak * 0.3, t + atk * 1.2); g2.gain.setTargetAtTime(0, t + atk * 1.2, rel / 3);
      o.start(t); o2.start(t); o.stop(t + atk + rel + 2); o2.stop(t + atk + rel + 2);
    }
    _scheduleHarmony() {
      clearTimeout(this._harmonyTimer);
      if (this.tier !== 'premium') return;
      const delay = 2500 + Math.random() * 5000;        
      this._harmonyTimer = setTimeout(() => { this._harmonyNote(); this._scheduleHarmony(); }, delay);
    }
    setTier(tier) {
      this.tier = (tier === 'premium') ? 'premium' : 'basic';
      if (this.AC && this.harmonyBus) this.harmonyBus.gain.setTargetAtTime(this.tier === 'premium' ? this.char.harmony : 0, this.AC.currentTime, 1.5);
      if (this.tier === 'premium' && this.phase !== 'off') this._scheduleHarmony();
      else { clearTimeout(this._harmonyTimer); this._harmonyTimer = null; }
    }
    setHarmony(v) {
      this.char.harmony = clamp(v, 0, 1);
      if (this.AC && this.harmonyBus && this.tier === 'premium') this.harmonyBus.gain.setTargetAtTime(this.char.harmony, this.AC.currentTime, 0.8);
    }
    _apply() {
      if (!this.AC) return;
      const t = this.AC.currentTime;
      const depth = clamp(this.cur.depth, 0, 1);         
      const tod = clamp(this.cur.brightness, 0, 1.2);    
      const energy = clamp(this.char.energy, 0, 1);
      const masking = clamp(this.char.masking, 0, 1);
      const vol = clamp(this.char.volume, 0, 1);
      const arousal = energy * (1 - depth * 0.5);
      const land = clamp(this.landing, 0, 1);
      const widen = 0.8 + clamp(this.char.masking, 0, 1) * 0.55;
      const shape = (1 - depth * 0.30) * (0.92 + tod * 0.12) * (1 - 0.5 * land) * widen;
      this.brownLP.frequency.setTargetAtTime(clamp((430 + arousal * 470) * shape, 150, 1400), t, 2.0);
      if (this.pinkLP) this.pinkLP.frequency.setTargetAtTime(clamp((2600 + arousal * 3600) * shape, 900, 7000), t, 2.0);
      if (this.whiteLP) this.whiteLP.frequency.setTargetAtTime(clamp((4200 + arousal * 5300) * shape, 1400, 11000), t, 2.0);
      const trim = clamp(this.noiseTrim, 0.3, 1);
      const thin = clamp(this.wallThin, 0.5, 1);
      const wall = 0.725 * thin * trim * (1 - land * 0.94);
      const mx = COLOUR[this.colour] || COLOUR.brown;
      this.brownGain.gain.setTargetAtTime(wall * mx.b, t, 2.0);
      if (this.pinkBody) this.pinkBody.gain.setTargetAtTime(wall * mx.p, t, 2.0);
      if (this.whiteBody) this.whiteBody.gain.setTargetAtTime(wall * mx.w, t, 2.0);
      if (this.shoulder) {
        this.shoulder.gain.setTargetAtTime(masking * SHOULDER[this.colour] * trim * (1 - land * 0.94), t, 2.0);
        this.wallBus.gain.setTargetAtTime(1 - masking * 0.10, t, 2.0);
      }
      this.pinkGain.gain.setTargetAtTime((0.02 + arousal * 0.03) * (0.4 + masking * 0.8) * trim * (1 - land * 0.7), t, 2.5);
      if (this.landBands) {
        const base = 520 + land * 360;                    
        this.landBands.forEach(({ bp, ratio }) => {
          bp.frequency.setTargetAtTime(base * ratio, t, 0.8);
          bp.Q.setTargetAtTime(1 + land * 95, t, 0.8);    
        });
        this.landFeed.gain.setTargetAtTime(clamp(this.landRing, 0, 1), t, 0.35);
        this.landGain.gain.setTargetAtTime(land * 2.2, t, 0.9);
      }
      const present = 1 - depth * 0.15;
      const tau = (this.phase === 'ниточка' || this.phase === 'off') ? 0.4 : 1.2;
      let g = this.cur.master * 2 * vol * 0.9575 * present;  
      if (this.phase !== 'off') g = Math.max(g, 0.0015);
      this.master.gain.setTargetAtTime(g, t, tau);
    }
    _remaining() {
      if (this.phase === 'off' || this.phase === 'ручей') return 0;
      const elapsed = (this.phase === 'ниточка') ? this.pausedAt : (nowSec() - this.sessionStart);
      return Math.max(0, this.sessionDur - elapsed);
    }
    _emit(extra) {
      this.onState(Object.assign({
        phase: this.phase,
        remaining: this._remaining(),
        left: Math.max(0, this._remaining() - this.DAWN),
        depth: this.cur.depth,
        brightness: clamp(this.cur.brightness, 0, 1.2),
        on: this.phase !== 'off'
      }, extra || {}));
    }
    _tick() {
      if (!this.AC) return;
      const t = nowSec();
      const tod = timeOfDayBrightness();
      if (this.phase === 'ручей') {
        this.landing = 0; this.landRing = 1;
        this.cur.master = 0.5; this.cur.depth = 0.15; this.cur.brightness = tod;
      } else if (this.phase === 'собирание') {
        this.landing = 0; this.landRing = 1;
        const p = clamp((t - this.phaseStart) / this.GATHER, 0, 1);
        this.cur.master = 0.5;
        this.cur.depth = lerp(0.15, 0.6, easeInOut(p));
        this.cur.brightness = tod * (1 - 0.15 * p);
        if (p >= 1) { this.phase = 'ткань'; this.phaseStart = t; }
      } else if (this.phase === 'ткань') {
        this.landing = 0; this.landRing = 1;
        const el = t - this.sessionStart;
        const plateauEnd = this.sessionDur - this.DAWN;
        const p = clamp((el - this.GATHER) / Math.max(1, plateauEnd - this.GATHER), 0, 1);
        this.cur.master = 0.5;
        this.cur.depth = lerp(0.6, 0.9, p);
        this.cur.brightness = tod * 0.9;
        if (el >= plateauEnd) { this.phase = 'рассвет'; this.phaseStart = t; }
      } else if (this.phase === 'рассвет') {
        const p = clamp((t - this.phaseStart) / this.DAWN, 0, 1);
        this.landing = Math.pow(clamp((p - 0.35) / 0.55, 0, 1), 1.6);
        this.landRing = 1 - easeInOut(clamp((p - 0.9) / 0.1, 0, 1));   
        const soft = easeInOut(clamp(p / 0.5, 0, 1));
        this.cur.master = 0.5 * (1 - 0.45 * soft) * (1 - easeInOut(clamp((p - 0.9) / 0.1, 0, 1)));
        this.cur.depth = lerp(0.9, 0.4, easeInOut(p));
        this.cur.brightness = lerp(tod * 0.9, Math.min(1.15, tod + 0.35), easeInOut(p));
        if (p >= 1) { this._emit({ justEnded: true }); this.turnOff(); return; }
      } else if (this.phase === 'ниточка') {
        this.cur.master = 0; this.cur.depth = 0.05; this.cur.brightness = tod;
      } else if (this.phase === 'угасание') {
        const p = clamp((t - this.phaseStart) / this._extDur, 0, 1);
        this.cur.master = this._extFrom * (1 - easeInOut(p));
        this.cur.depth = lerp(this.cur.depth, 0.15, 0.08);
        this.cur.brightness = tod;
        if (p >= 1) { this._emit({ justEnded: true }); this.turnOff(); return; }
      }
      this._apply();
      this._notifyTone();
      this._emit();
    }
    _startTicking() {
      if (this.tickTimer) return;
      this.tickTimer = setInterval(() => this._tick(), 250);
    }
    turnOn() {
      if (!this.AC) this._build();
      if (this.AC.state === 'suspended') this.AC.resume();
      this.phase = 'ручей'; this.phaseStart = nowSec();
      this._startTicking(); this._tick();
      if (this.tier === 'premium') this._scheduleHarmony();
    }
    startSession(durationSec) {
      if (!this.AC) this.turnOn();
      this.sessionDur = Math.max(this.GATHER + this.DAWN + 10, durationSec || 3000);
      this.sessionStart = nowSec();
      this.phase = 'собирание'; this.phaseStart = nowSec();
      this._tick();
    }
    pause() {
      if (this.phase === 'off' || this.phase === 'ручей') return;
      this.pausedAt = nowSec() - this.sessionStart;
      this.phase = 'ниточка'; this.phaseStart = nowSec(); this._tick();
    }
    resume() {
      if (this.phase !== 'ниточка') return;
      this.sessionStart = nowSec() - this.pausedAt;
      this.phase = 'ткань'; this.phaseStart = nowSec(); this._tick();
    }
    endSession() {
      if (['собирание', 'ткань', 'ниточка'].includes(this.phase)) {
        if (this.sessionStart) this.sessionDur = (nowSec() - this.sessionStart) + this.DAWN;
        this.phase = 'рассвет'; this.phaseStart = nowSec(); this._tick();
      }
    }
    extend(sec) {
      if (this.phase === 'рассвет') {
        this.sessionDur = (nowSec() - this.sessionStart) + sec + this.DAWN;
        this.phase = 'ткань'; this.phaseStart = nowSec(); this._tick();
      } else if (['собирание', 'ткань', 'ниточка'].includes(this.phase)) {
        this.sessionDur += sec; this._tick();
      }
    }
    extinguish(sec) {
      if (!['собирание', 'ткань', 'ниточка'].includes(this.phase)) return;
      this._extFrom = this.cur.master; this._extDur = Math.max(0.3, sec);
      this.phase = 'угасание'; this.phaseStart = nowSec(); this._tick();
    }
    turnOff() {
      this.phase = 'off';
      if (this.AC) { this.cur.master = 0; this._apply(); }
      this._notifyTone();                
      this._emit();
      if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
      clearTimeout(this._harmonyTimer); this._harmonyTimer = null;
      setTimeout(() => { if (this.phase === 'off' && this.AC && this.AC.state === 'running') this.AC.suspend(); }, 3500);
    }
    setChar(c) { Object.assign(this.char, c); this._apply(); this._emit(); }
    setColour(c) { this.colour = COLOUR[c] ? c : 'brown'; this._apply(); this._emit(); }
  }
  window.AudioEngine = AudioEngine;
})();
