/* FunClass rhythm palette. Instruments and score are separate from the game clock. */
(() => {
  'use strict';
  const patterns = {
    funk: [
      { kick: [0,7,8,14], clap: [4,12], edge: [2,6,10,13], bass: {0:45,3:45,6:52,8:43,11:48,14:45} },
      { kick: [0,6,8,14], clap: [4,12], edge: [2,7,10,15], bass: {0:45,3:48,6:52,8:43,12:48,14:43} }
    ],
    hands: [
      { drum: [0,5,8,11,14], clap: [4,12], edge: [2,7,10,15] },
      { drum: [0,3,8,10,14], clap: [4,12], edge: [2,6,11,15] }
    ]
  };
  // Same percussion data and gain as Hands; add only a little motif in open slots.
  patterns['hands-arcade']=patterns.hands;
  patterns['hands-live']=[
    {kick:[0,8],drum:[0,5,8,11,14],clap:[4,12],edge:[2,7,10,15]},
    {kick:[0,8],drum:[0,3,8,10,14],clap:[4,12],edge:[2,6,11]},
    {kick:[0,8],drum:[0,6,8,13],clap:[4,12],edge:[3,7,10,14,15]},
    {kick:[0,8],drum:[0,5,8,10,15],clap:[4,12],edge:[2,6,11,14]},
    {kick:[0,8],drum:[0,3,8,11,14],clap:[4,12],edge:[2,7,9,13,15]},
    {kick:[0,8],drum:[0,5,8,14],clap:[4,12],edge:[2,6,11,15]}
  ];
  // Material study: exactly the same score as the previous live percussion.
  patterns['hands-wood']=patterns['hands-live'];
  patterns['hands-skin']=patterns['hands-live'];
  patterns['hands-arc']=patterns['hands-live'];
  patterns['hands-pulse']=patterns['hands-live'];
  patterns['hands-dance']=patterns['hands-live'];
  patterns['hands-pad']=patterns['hands-live'];
  patterns['hands-answer']=patterns['hands-live'];
  patterns['hands-piano']=patterns['hands-live'];
  patterns['hands-trio']=patterns['hands-live'];
  patterns['hands-trio-beat']=patterns['hands-live'];
  patterns['hands-trio-dandy']=patterns['hands-live'];
  patterns['hands-trio-warm']=patterns['hands-live'];
  patterns['hands-trio-reed']=patterns['hands-live'];
  patterns['hands-trio-air']=patterns['hands-live'];
  patterns['hands-trio-round']=patterns['hands-live'];
  patterns['hands-trio-west']=patterns['hands-live'];
  patterns['hands-trio-cloud']=patterns['hands-live'];
  patterns['hands-trio-cloud2']=patterns['hands-live'];
  patterns['hands-trio-cloud-warm']=patterns['hands-live'];
  patterns['hands-trio-cloud-play']=patterns['hands-live'];
  patterns['hands-trio-pipe']=patterns['hands-live'];
  patterns['hands-piano-beat']=patterns['hands-live'];
  // Sparse band parts for echo games. Different from Dandy's dance lead.
  patterns['clap-pocket-live']=[
    {root:38,fifth:45,pluck:62},{root:38,fifth:48,pluck:65},
    {root:43,fifth:43,pluck:67},{root:45,fifth:38,pluck:64}
  ];
  // Shake-out: bass, hands and wood form the band, with a short piano reply.
  // Drum quarters are the action clock; subdivisions aren't extra shakes.
  patterns['shake-band-live']=[
    {kick:[0,8,14], skin:[4,12], wood:[2,6,10,14], bass:{0:[43,3.4],4:[43,1.5],8:[50,3.2],12:[46,2.8]}, reply:{8:65}},
    {kick:[0,8], skin:[4,12], wood:[2,6,11,14], bass:{0:[43,3.4],4:[46,2],8:[48,3.2],12:[50,2.6]}, reply:{4:67,10:62}},
    {kick:[0,6,8], skin:[4,12], wood:[2,6,10,14], bass:{0:[41,3.4],4:[41,1.5],8:[48,3.2],12:[45,2.8]}, reply:{8:65}},
    {kick:[0,8,14], skin:[4,12], wood:[2,6,11,14], bass:{0:[43,3.4],4:[46,1.7],8:[50,3.2],12:[38,2.8]}, reply:{4:67,10:62}}
  ];
  patterns['cross-count-live']=[
    {root:43,fifth:50},{root:43,fifth:50},{root:41,fifth:48},{root:43,fifth:50}
  ];
  // Cross-body moves need a line that steps left/right, not four tuned clicks.
  patterns['cross-groove-live']=[
    {floor:{0:43,6:46,8:48}, kick:[0,8], skin:[4,12], wood:[10], reply:[]},
    {floor:{0:43,8:38,14:41}, kick:[0,8], skin:[4,12], wood:[6,14], reply:[10]},
    {floor:{0:41,6:43,8:46}, kick:[0,8], skin:[4,12], wood:[10], reply:[]},
    {floor:{0:43,8:38}, kick:[0,8], skin:[4,12], wood:[6], reply:[10]}
  ];
  // Four-bar G Dorian groove. The bass anchors the steps; chords and a small
  // question/answer carry across them. Grid: sixteenths, four per visible step.
  patterns['cross-band-live']=[
    {chord:[55,58,62,65], floor:{0:[43,6],6:[46,2],8:[50,4],12:[53,2],14:[50,2]}, kick:[0,8,14], wood:[6,14], lead:{2:[67,3.6,1],6:[70,1.8,.86],8:[72,3.6,.95],12:[74,3.65,1]}},
    {chord:[55,58,62,64], floor:{0:[48,4],4:[43,2],8:[46,4],12:[52,3.7]}, kick:[0,6,8], wood:[2,10], lead:{0:[72,5.2,.93],6:[67,2,.82],10:[70,2.1,.83],12:[67,3.9,.9]}},
    {chord:[53,58,62,67], floor:{0:[46,4],4:[50,3],8:[53,4],14:[50,2]}, kick:[0,8,14], wood:[6,11], lead:{2:[67,3.4,1],6:[70,1.8,.89],8:[72,2.7,.90],11:[77,3.7,.95]}},
    {chord:[53,57,60,62], floor:{0:[45,4],4:[48,3],8:[50,4],12:[38,2],14:[41,2]}, kick:[0,8,12], wood:[6,14], lead:{0:[74,5.1,.95],6:[72,2.1,.86],9:[69,2.3,.88],12:[65,3.7,.84]}}
  ];
  // Cardio pocket: quarter-note kick / two-and-four backbeat; keys are strokes, not a bed.
  patterns['cross-step-live']=[
    {keys:[55,58,62], bass:{0:[43,2.9],4:[43,1.7],8:[50,2.6],12:[43,2.0],14:[46,1.35]}, stab:[0,10], tag:{}},
    {keys:[55,58,64], bass:{0:[48,2.9],4:[43,1.7],8:[48,2.6],12:[43,2.2]}, stab:[0,6,12], tag:{10:[67,1.25],14:[70,1.40]}},
    {keys:[53,58,62], bass:{0:[46,2.9],4:[46,1.7],8:[53,2.65],12:[46,2.1],14:[48,1.4]}, stab:[0,10], tag:{}},
    {keys:[53,57,62], bass:{0:[50,2.7],4:[50,1.7],8:[45,2.6],12:[38,2.45]}, stab:[0,6], tag:{10:[69,1.15],14:[65,1.4]}}
  ];
  patterns['lava-floor-live']=[
    {kick:[0,6,8,14],skin:[4,12],wood:[10,15],floor:{0:41,6:41,8:48,12:46},keys:[53,57,60,65], lead:{2:65,4:69,10:72}},
    {kick:[0,8,11],skin:[4,12],wood:[6,14],floor:{0:43,4:50,8:46,14:48},keys:[55,58,62,65], lead:{0:70,8:67,12:65}},
    {kick:[0,6,8,14],skin:[4,12],wood:[10,15],floor:{0:41,6:41,8:48,12:45},keys:[53,57,60,65], lead:{2:65,4:69,10:74}},
    {kick:[0,8,14],skin:[4,12],wood:[6,14],floor:{0:48,4:43,8:46,14:40},keys:[55,58,62,64], lead:{0:72,8:67,12:64}}
  ];
  const arcade=[{3:69,9:72,13:76},{1:74,7:72,13:69}];
  const variants = new WeakMap();
  const midi = n => 440 * 2 ** ((n-69)/12);
  function level(ac,out,t,d,v,a=.006) {
    const g=ac.createGain(), hit=Math.min(d*.34,a);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+hit);
    g.gain.exponentialRampToValueAtTime(.0001,t+d); g.connect(out); return g;
  }
  function wave(ac,out,t,d,f,vol,type='sine',end=f,attack=.006,cutoff) {
    if(d<.009)return;
    const o=ac.createOscillator(), g=level(ac,out,t,d,vol,attack);
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
    if(cutoff){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cutoff;o.connect(lp).connect(g);}else o.connect(g);
    o.start(t);o.stop(t+d+.006);
  }
  function noiseBank(ac) {
    if(variants.has(ac))return variants.get(ac);
    const list=Array.from({length:3},(_,j)=>{
      const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*.22),ac.sampleRate), data=b.getChannelData(0);
      let seed=61+j*131, smooth=0;
      for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=2*seed/4294967296-1;smooth=.65*smooth+.35*v;data[i]=.68*v+.32*smooth;}
      return b;
    });
    variants.set(ac,list);return list;
  }
  function texture(ac,out,t,d,f,q,v,sample,attack=.0025) {
    if(d<.009)return;
    const n=ac.createBufferSource(), bp=ac.createBiquadFilter(), g=level(ac,out,t,d,v,attack);
    n.buffer=noiseBank(ac)[sample%3];bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;
    n.connect(bp).connect(g);n.start(t);n.stop(t+d+.004);
  }
  const voices={
    kick(ac,o,t,d,v){
      wave(ac,o,t,Math.min(.19,d),137,.62*v,'sine',59,.005);
      wave(ac,o,t,Math.min(.048,d),282,.082*v,'sine',143,.003);
    },
    clap(ac,o,t,d,v,j){
      // Soft palm body, then two short, uneven transients; no big noisy tail or reverb.
      texture(ac,o,t,Math.min(.091,d),930+j%3*56,.7,.54*v,j);
      texture(ac,o,t+.008,Math.min(.035,d-.008),1870+j%3*75,.85,.36*v,j+1);
      texture(ac,o,t+.021,Math.min(.044,d-.021),1350,.68,.24*v,j+2);
    },
    drum(ac,o,t,d,v,j){
      wave(ac,o,t,Math.min(.165,d),208,.46*v,'sine',161,.006);
      wave(ac,o,t,Math.min(.068,d),387,.092*v,'sine',330,.006);
      texture(ac,o,t,Math.min(.057,d),670,.78,.25*v,j);
    },
    edge(ac,o,t,d,v,j){
      wave(ac,o,t,Math.min(.084,d),525,.21*v,'sine',390,.003);
      texture(ac,o,t,Math.min(.039,d),2280,1.05,.22*v,j);
    },
    pluck(ac,o,t,d,note){
      const f=midi(note);
      wave(ac,o,t,Math.min(.142,d),f,.125,'triangle',f,.008,1480);
      wave(ac,o,t,Math.min(.067,d),f*2,.017,'sine',f*2,.005);
    },
    bass(ac,o,t,d,v,j,note){
      const f=midi(note);
      wave(ac,o,t,Math.min(.23,d),f,.33*v,'triangle',f,.014,880);
      wave(ac,o,t,Math.min(.12,d),f*2,.068*v,'sine',f*2,.01);
    }
  };
  const material={
    kick(ac,o,t,d,v){
      wave(ac,o,t,Math.min(.167,d),140,.77*v,'sine',45,.003);
      wave(ac,o,t,Math.min(.047,d),236,.095*v,'sine',123,.002);
      texture(ac,o,t,Math.min(.04,d),440,.74,.15*v,0);
    },
    clap(ac,o,t,d,v,j){
      const u=[.005,.009,.007][j%3];
      texture(ac,o,t,Math.min(.088,d),1020+j%3*61,.71,.53*v,j);
      texture(ac,o,t+u,Math.min(.043,d-u),1670+j%3*100,.74,.39*v,j+1);
      texture(ac,o,t+.017,Math.min(.044,d-.017),2240,.82,.22*v,j+2);
      wave(ac,o,t,Math.min(.048,d),350,.08*v,'sine',240,.002);
    },
    drum(ac,o,t,d,v,j){
      const f=[181,193,186][j%3];
      wave(ac,o,t,Math.min(.175,d),f,.50*v,'sine',f*.78,.003);
      wave(ac,o,t,Math.min(.098,d),f*1.58,.136*v,'sine',f*1.54,.003);
      wave(ac,o,t,Math.min(.060,d),f*2.19,.074*v,'sine',f*2.18,.002);
      texture(ac,o,t,Math.min(.069,d),780+j%3*50,.83,.24*v,j);
    },
    edge(ac,o,t,d,v,j){
      // Wood: a sharp contact followed by decaying, non-harmonic body modes.
      const f=[605,674,564][j%3];
      texture(ac,o,t,Math.min(.028,d),2030+j%3*190,.89,.31*v,j);
      wave(ac,o,t,Math.min(.092,d),f,.22*v,'sine',f,.0018);
      wave(ac,o,t,Math.min(.049,d),f*2.47,.11*v,'sine',f*2.47,.0015);
      wave(ac,o,t,Math.min(.026,d),f*3.93,.061*v,'sine',f*3.93,.0012);
      texture(ac,o,t+.008,Math.min(.034,d-.008),f*1.16,1.5,.14*v,j+1);
    }
  };
  const acoustic={
    edge:material.edge,
    kick(ac,o,t,d,v,j){
      // Felt strike, then the membrane and the air behind it. The tuned body
      // stays put; only the transient bends, to avoid an electronic pitch sweep.
      texture(ac,o,t,Math.min(.033,d),605+j%3*65,.65,.30*v,j,.0014);
      wave(ac,o,t,Math.min(.053,d),137,.42*v,'sine',84,.002);
      wave(ac,o,t+.003,Math.min(.183,d-.003),61,.64*v,'sine',47,.006);
      wave(ac,o,t,Math.min(.098,d),112,.13*v,'sine',100,.004);
    },
    clap(ac,o,t,d,v,j){
      // One clap, not a flam: palm impact, a small cluster of skin transients,
      // then a shorter, darker air tail.
      const k=j%3, u=[.003,.006,.004][k], w=[.009,.011,.007][k];
      texture(ac,o,t,Math.min(.042,d),1460+k*125,.60,.70*v,j,.0011);
      texture(ac,o,t+u,Math.min(.035,d-u),2550+k*155,.72,.52*v,j+1,.0012);
      texture(ac,o,t+w,Math.min(.046,d-w),1760-k*90,.63,.42*v,j+2,.0016);
      texture(ac,o,t+.012,Math.min(.066,d-.012),840+k*75,.54,.42*v,j+1,.003);
    },
    drum(ac,o,t,d,v,j){
      // Low skin resonance plus the slap of the hand on it. Slightly
      // different contact and upper modes lend successive hits their own color.
      const f=[156,169,162][j%3];
      texture(ac,o,t,Math.min(.035,d),1190+j%3*185,.62,.42*v,j,.0013);
      texture(ac,o,t+.003,Math.min(.061,d-.003),560+j%3*70,.87,.24*v,j+1,.0025);
      wave(ac,o,t,Math.min(.178,d),f*1.04,.49*v,'sine',f*.98,.004);
      wave(ac,o,t,Math.min(.094,d),f*1.74,.16*v,'sine',f*1.72,.003);
      wave(ac,o,t,Math.min(.068,d),f*2.57,.102*v,'sine',f*2.55,.002);
      wave(ac,o,t,Math.min(.044,d),f*3.38,.052*v,'sine',f*3.36,.0018);
    }
  };
  // The pitch and timbre belong to the kit; note length, space and accents
  // belong to the score. This decay is the same hand drum, not a new voice.
  function drumRing(ac,o,t,d,v,j){
    const f=[156,169,162][j%3];
    acoustic.drum(ac,o,t,d,v,j);
    wave(ac,o,t+.025,Math.min(.67,d-.025),f*.98,.27*v,'sine',f*.98,.009);
    wave(ac,o,t+.012,Math.min(.34,d-.012),f*1.72,.072*v,'sine',f*1.72,.006);
  }
  const padScore=[null,null,[50,57,64],[46,53,60],[53,60,67],[48,55,62],[50,57,64],null];
  function heldPad(ac,out,t,d,notes,strength){
    if(d<.18)return;
    const color=ac.createBiquadFilter(), g=ac.createGain();
    color.type='lowpass';color.Q.value=.45;
    color.frequency.setValueAtTime(680,t);
    color.frequency.linearRampToValueAtTime(1020,t+Math.min(.48,d*.40));
    color.frequency.linearRampToValueAtTime(620,t+d);
    color.connect(g).connect(out);
    const hit=t+Math.min(.30,d*.28), release=t+d-Math.min(.32,d*.29);
    g.gain.setValueAtTime(.0001,t);
    g.gain.linearRampToValueAtTime(.135*strength,hit);
    g.gain.linearRampToValueAtTime(.098*strength,release);
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    notes.forEach((n,k)=>{
      const main=ac.createOscillator(), shimmer=ac.createOscillator(), gg=ac.createGain(), overtone=ac.createGain();
      main.type='triangle';main.frequency.value=midi(n);main.detune.value=[-4,3,0][k];
      shimmer.type='sine';shimmer.frequency.value=midi(n+12);shimmer.detune.value=[5,-5,4][k];
      gg.gain.value=[.44,.32,.24][k];overtone.gain.value=[.12,.08,.06][k];
      main.connect(gg).connect(color);shimmer.connect(overtone).connect(color);
      main.start(t);shimmer.start(t);main.stop(t+d+.005);shimmer.stop(t+d+.005);
      if(k===notes.length-1)main.onended=()=>{color.disconnect();g.disconnect();};
    });
  }
  function crossKeys(ac,out,t,d,notes,strength,lead=false){
    if(d<.032)return;
    const filter=ac.createBiquadFilter(), env=ac.createGain();
    filter.type='lowpass';filter.Q.value=.55;
    filter.frequency.setValueAtTime(lead?2310:1380,t);
    filter.frequency.exponentialRampToValueAtTime(lead?1000:680,t+d);
    filter.connect(env).connect(out);
    const attack=Math.min(d*.19,lead?.026:.042), release=Math.min(d*.38,lead?.12:.27);
    env.gain.setValueAtTime(.0001,t);
    env.gain.linearRampToValueAtTime(strength,t+attack);
    env.gain.linearRampToValueAtTime(strength*(lead?.55:.72),t+d-release);
    env.gain.exponentialRampToValueAtTime(.0001,t+d);
    notes.forEach((n,k)=>{
      const f=midi(n), body=ac.createOscillator(), harm=ac.createOscillator(), amp=ac.createGain();
      body.type='triangle';body.frequency.value=f;
      body.detune.value=lead?0:[-4,2,0,3][k];
      harm.frequency.value=f*2; amp.gain.value=lead?.17:.075;
      body.connect(filter);harm.connect(amp).connect(filter);
      body.start(t);harm.start(t);body.stop(t+d+.005);harm.stop(t+d+.005);
      if(!k)harm.onended=()=>{filter.disconnect();env.disconnect();};
    });
  }
  // A tiny lap-steel-style reply, synthesized from string partials. The scoop
  // settles on the chord, then the pitch moves a little as the note trails off.
  const lavaSteelWaves=new WeakMap();
  function lavaSteel(ac,out,t,d,from,to){
    if(d<.19)return;
    const s=ac.createOscillator(), env=ac.createGain(), lp=ac.createBiquadFilter();
    const wobble=ac.createOscillator(), depth=ac.createGain();
    let color=lavaSteelWaves.get(ac);
    if(!color){
      color=ac.createPeriodicWave(new Float32Array(8),Float32Array.of(0,1,.62,.28,.23,.115,.08,.045));
      lavaSteelWaves.set(ac,color);
    }
    const arrive=Math.min(.13,d*.36), release=Math.min(.15,d*.34);
    s.setPeriodicWave(color);s.frequency.setValueAtTime(midi(from),t);
    s.frequency.exponentialRampToValueAtTime(midi(to),t+arrive);
    s.frequency.setValueAtTime(midi(to),t+d-release);
    s.frequency.exponentialRampToValueAtTime(midi(to-.42),t+d);
    lp.type='lowpass';lp.Q.value=.52;
    lp.frequency.setValueAtTime(3050,t);lp.frequency.exponentialRampToValueAtTime(1550,t+d);
    env.gain.setValueAtTime(.0001,t);
    env.gain.linearRampToValueAtTime(.182,t+.018);
    env.gain.exponentialRampToValueAtTime(.116,t+arrive);
    env.gain.exponentialRampToValueAtTime(.067,t+d-release);
    env.gain.exponentialRampToValueAtTime(.0001,t+d);
    wobble.frequency.value=5.25;depth.gain.setValueAtTime(0,t);
    depth.gain.setValueAtTime(0,t+arrive);depth.gain.linearRampToValueAtTime(15,t+d-release);
    wobble.connect(depth).connect(s.detune);
    s.connect(lp).connect(env).connect(out);
    s.start(t);wobble.start(t);s.stop(t+d);wobble.stop(t+d);
    s.onended=()=>{s.disconnect();wobble.disconnect();depth.disconnect();lp.disconnect();env.disconnect();};
  }
  // Only the local audition requests this voice. No other game or baseline changes.
  const lavaToneTrial=new URLSearchParams(window.location.search).get('lavaTone');
  // Eight-bar call and answer. [pitch, length in sixteenths, emphasis].
  // The first two replies share their opening; later replies turn it around.
  const replies=[
    null,
    {8:[65,1.6,.92],10:[67,1.5,.80],12:[69,3.5,1]},
    null,
    {8:[65,1.65,.90],10:[67,1.55,.82],12:[72,2.55,1.03],15:[69,.85,.73]},
    null,
    {8:[69,2.9,1],12:[72,1.55,.91],14:[74,1.85,1.08]},
    {7:[72,1.55,.72],9:[69,1.6,.80],11:[65,1.65,.82],13:[62,2.7,.98]},
    null
  ];
  function answerTone(ac,out,t,d,n,strength,j){
    if(d<.034)return;
    const f=midi(n), env=ac.createGain(), lp=ac.createBiquadFilter();
    const body=ac.createOscillator(), overtone=ac.createOscillator(), blend=ac.createGain();
    const attack=Math.min(d*.24,.023+j%3*.004), release=Math.min(.073,d*.37);
    lp.type='lowpass';lp.Q.value=.60;
    lp.frequency.setValueAtTime(f*2.45,t);lp.frequency.linearRampToValueAtTime(f*3.55,t+attack);
    lp.frequency.exponentialRampToValueAtTime(f*1.85,t+d);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(.227*strength,t+attack);
    env.gain.linearRampToValueAtTime(.166*strength,t+d-release);env.gain.exponentialRampToValueAtTime(.0001,t+d);
    body.type='triangle';body.frequency.value=f;
    body.detune.setValueAtTime(-10,t);body.detune.linearRampToValueAtTime(0,t+attack);
    body.detune.linearRampToValueAtTime(-4,t+d);
    overtone.type='sine';overtone.frequency.value=f*2;blend.gain.value=.23;
    body.connect(lp);overtone.connect(blend).connect(lp);lp.connect(env).connect(out);
    body.start(t);overtone.start(t);body.stop(t+d+.008);overtone.stop(t+d+.008);
    body.onended=()=>{lp.disconnect();env.disconnect();};
    texture(ac,out,t,Math.min(d,.048),f*3.2,.70,.088*strength,j,.004);
  }
  // One short question and two closely related answers, not a solo.
  const dandyQuestion={0:[65,1.25,.32],4:[69,1.8,.27],8:[67,1.10,.24]};
  const dandyHook=[
    dandyQuestion,
    {0:[65,1.25,.27],4:[67,2.2,.30]},
    dandyQuestion,
    {0:[65,1.30,.27],4:[62,2.8,.32]}
  ];
  function sampledNote(ac,out,t,d,n,velocity,bank,anchor,attack=.008,fade=.096){
    if(d<.045||!bank)return;
    const root=n<=anchor[0]+2?anchor[0]:anchor[1], b=bank[root];
    if(!b)return;
    const src=ac.createBufferSource(), env=ac.createGain(), speed=2**((n-root)/12);
    const span=Math.min(d,(b.duration-.006)/speed), release=Math.min(fade,span*(fade>.096?.46:.40));
    if(span<.035)return;
    src.buffer=b;src.playbackRate.value=speed;
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(velocity,t+Math.min(attack,span*.25));
    env.gain.linearRampToValueAtTime(velocity*.82,t+span-release);
    env.gain.exponentialRampToValueAtTime(.0001,t+span);
    src.connect(env).connect(out);src.start(t,.004);src.stop(t+span);
    src.onended=()=>env.disconnect();
  }
  // One swell with internal beating, not a sequence of new note attacks.
  function distantFlutter(ac,out,t,d,n,v,j,wide=false){
    if(d<.15)return;
    const f=midi(n), g=ac.createGain(), bp=ac.createBiquadFilter(), blend=ac.createGain(), air=ac.createGain();
    bp.type='lowpass';bp.frequency.value=1870;bp.Q.value=.45;
    g.gain.setValueAtTime(.0001,t);
    g.gain.linearRampToValueAtTime(v,t+d*(wide?.42:.34));
    if(wide){
      g.gain.linearRampToValueAtTime(v*.55,t+d*.67);
      g.gain.linearRampToValueAtTime(.0001,t+d);
    }else g.gain.exponentialRampToValueAtTime(.0001,t+d);
    bp.connect(g).connect(out);
    let reflection=null, soft=null;
    if(wide){
      reflection=ac.createDelay(.12);reflection.delayTime.value=.053;
      soft=ac.createGain();soft.gain.value=.19;
      g.connect(reflection).connect(soft).connect(out);
    }
    blend.gain.value=.62;blend.connect(bp);
    air.gain.value=.21;air.connect(bp);
    const nse=ac.createBufferSource(), bpf=ac.createBiquadFilter();
    nse.buffer=noiseBank(ac)[j%3];nse.loop=true;
    bpf.type='bandpass';bpf.frequency.value=f*1.26;bpf.Q.value=.72;
    nse.connect(bpf).connect(air);nse.start(t);nse.stop(t+d);
    [f,f+5.8].forEach((hz,k)=>{
      const o=ac.createOscillator();o.type='sine';
      o.frequency.setValueAtTime(hz,t);o.frequency.linearRampToValueAtTime(hz*.988,t+d);
      o.connect(k?blend:bp);o.start(t);o.stop(t+d);
      if(k)o.onended=()=>{
        bp.disconnect();g.disconnect();
        if(wide){
          // Let the single short reflection empty before disconnecting it.
          const drain=ac.createConstantSource();drain.offset.value=0;drain.connect(soft);
          drain.onended=()=>{drain.disconnect();reflection.disconnect();soft.disconnect();};
          const now=ac.currentTime;drain.start(now);drain.stop(now+.06);
        }
      };
    });
  }
  function woodyFlutter(ac,out,t,d,n,j){
    if(d<.15)return;
    const f=midi(n-12), env=ac.createGain(), color=ac.createBiquadFilter();
    const pulse=ac.createGain(), lfo=ac.createOscillator(), depth=ac.createGain();
    const tone=ac.createOscillator(), grain=ac.createBiquadFilter(), breath=ac.createBufferSource();
    const air=ac.createGain(), room=ac.createDelay(.09), reflection=ac.createGain();
    tone.type='triangle';tone.frequency.setValueAtTime(f,t);
    tone.detune.setValueAtTime(-8,t);
    tone.detune.linearRampToValueAtTime(9,t+d*.46);
    tone.detune.linearRampToValueAtTime(-5,t+d);
    color.type='lowpass';color.Q.value=.46;
    color.frequency.setValueAtTime(740,t);
    color.frequency.linearRampToValueAtTime(1280,t+d*.46);
    color.frequency.linearRampToValueAtTime(620,t+d);
    breath.buffer=noiseBank(ac)[j%3];breath.loop=true;
    grain.type='bandpass';grain.frequency.value=f*2.4;grain.Q.value=.72;
    air.gain.setValueAtTime(.48,t);air.gain.linearRampToValueAtTime(.82,t+d*.46);air.gain.linearRampToValueAtTime(.51,t+d);
    pulse.gain.value=.82;lfo.frequency.value=5.35;depth.gain.value=.16;lfo.connect(depth).connect(pulse.gain);
    env.gain.setValueAtTime(.0001,t);
    env.gain.linearRampToValueAtTime(.091,t+d*.42);
    env.gain.linearRampToValueAtTime(.049,t+d*.67);
    env.gain.linearRampToValueAtTime(.0001,t+d);
    tone.connect(pulse);breath.connect(grain).connect(air).connect(pulse);
    pulse.connect(color).connect(env).connect(out);
    room.delayTime.value=.053;reflection.gain.value=.19;env.connect(room).connect(reflection).connect(out);
    for(const node of [tone,breath,lfo]){node.start(t);node.stop(t+d);}
    tone.onended=()=>{
      env.disconnect();
      const drain=ac.createConstantSource();drain.offset.value=0;drain.connect(reflection);
      drain.onended=()=>{drain.disconnect();room.disconnect();reflection.disconnect();};
      const now=ac.currentTime;drain.start(now);drain.stop(now+.06);
    };
  }
  function createPhrase(ac,destination,end,kind,opts={}) {
    if(!patterns[kind])throw RangeError('Unknown FunClass groove');
    const mix=ac.createGain(), gate=mix.gain, now=ac.currentTime;
    const voiced=kind==='hands-pad', reply=kind==='hands-answer';
    const onBeat=kind==='hands-trio-beat'||kind==='hands-piano-beat';
    const pipe=kind==='hands-trio-pipe', turn=pipe||kind==='hands-trio-west';
    const gameScore=kind==='hands-trio-cloud-play';
    const woody=gameScore||kind==='hands-trio-cloud-warm', wideCloud=woody||kind==='hands-trio-cloud2';
    const cloud=wideCloud||kind==='hands-trio-cloud';
    const round=cloud||turn||kind==='hands-trio-round', flute=round||kind==='hands-trio-air';
    const reed=flute||kind==='hands-trio-reed';
    const warm=reed||kind==='hands-trio-warm';
    const shortHook=warm||kind==='hands-trio-dandy';
    const trio=shortHook||kind==='hands-trio'||kind==='hands-trio-beat', piano=trio||kind==='hands-piano'||kind==='hands-piano-beat';
    const dance=voiced||reply||piano||kind==='hands-dance';
    const pulse=dance||kind==='hands-pulse', arc=pulse||kind==='hands-arc';
    const skin=arc||kind==='hands-skin', wooden=skin||kind==='hands-wood';
    const live=wooden||kind==='hands-live', kit=skin?acoustic:wooden?material:voices;
    // A tiny early reflection before the gate gives depth but can't ring into Freeze.
    const roomy=live||kind==='cross-band-live';
    const input=roomy?ac.createGain():mix;
    let room=null, wet=null, returnFilter=null;
    if(roomy){
      room=ac.createDelay(.05);room.delayTime.value=live?.019:.025;
      wet=ac.createGain();wet.gain.value=live?.115:.16;
      input.connect(mix);input.connect(room);
      if(wooden){
        returnFilter=ac.createBiquadFilter();returnFilter.type='lowpass';returnFilter.frequency.value=1850;
        room.delayTime.value=.027;wet.gain.value=.18;
        room.connect(returnFilter).connect(wet).connect(mix);
      }else room.connect(wet).connect(mix);
    }
    let keysOut=input, bassOut=input, fluteOut=null;
    if(flute){
      fluteOut=ac.createBiquadFilter();fluteOut.type='lowpass';
      fluteOut.frequency.value=2450;fluteOut.Q.value=.5;fluteOut.connect(input);
    }
    if(warm){
      keysOut=ac.createBiquadFilter();keysOut.type='highshelf';
      keysOut.frequency.value=1750;keysOut.gain.value=-3.6;keysOut.connect(input);
      bassOut=ac.createBiquadFilter();bassOut.type='peaking';
      bassOut.frequency.value=169;bassOut.Q.value=.7;bassOut.gain.value=3.1;bassOut.connect(input);
    }
    const volume=kind==='cross-step-live'?.74:(wooden||kind==='cross-band-live'||kind==='lava-floor-live')?.69:live?.79:kind==='funk'?.76:.92;
    mix.connect(destination);
    const tail=Math.max(now,end-.012);
    gate.setValueAtTime(volume,now);
    if(end>tail){gate.setValueAtTime(volume,tail);gate.linearRampToValueAtTime(0,end);}
    else gate.setValueAtTime(0,now);
    const clock=ac.createConstantSource();clock.offset.value=0;clock.connect(mix);
    clock.onended=()=>{clock.disconnect();if(roomy){input.disconnect();room.disconnect();returnFilter?.disconnect();wet.disconnect();}if(warm){keysOut.disconnect();bassOut.disconnect();}fluteOut?.disconnect();mix.disconnect();};clock.start(now);clock.stop(Math.max(now,end)+.018);
    const play=(step,t)=>{
      if(!Number.isInteger(step)||step<0||t<ac.currentTime-.035||t>=end-.012)return;
      const i=step%16, p=patterns[kind][Math.floor(step/16)%patterns[kind].length], j=step%9;
      const d=end-t, accent=i%4===0?1:(i%2===0?.77:.56), hand=kind!=='funk';
      if(kind==='cross-step-live'){
        const unit=opts.stepSeconds||.208, beat=i/4, q=i%4===0;
        const note=p.bass[i], tag=p.tag[i];
        if(q)acoustic.kick(ac,mix,t,Math.min(d,.178),[.58,.49,.54,.50][beat],j%3);
        if(i===4||i===12){
          material.clap(ac,mix,t,Math.min(d,.093),i===4?.30:.34,j%3);
          acoustic.drum(ac,mix,t,Math.min(d,.127),.26,j%3);
        }
        if(i%4===2)texture(ac,mix,t,Math.min(d,.061),3300+j%3*130,.76,.155,j%3,.003);
        if(note){
          const [n,len]=note, span=Math.min(d,unit*len), f=midi(n), a=i===0||i===8?1:q?.79:.60;
          if(opts.bass)sampledNote(ac,mix,t,span,n,.45*a,opts.bass,[39,39],.010,.078);
          else wave(ac,mix,t,span,f,.192*a,'sine',f,.013);
          wave(ac,mix,t+.007,Math.min(span-.007,.215),f*2,.095*a,'triangle',f*2,.009,1000);
        }
        if(p.stab.includes(i))
          crossKeys(ac,mix,t,Math.min(d,unit*(i===0?2.15:1.44)),p.keys,i===0?.087:.064);
        if(tag)crossKeys(ac,mix,t,Math.min(d,unit*tag[1]),[tag[0]],.11,true);
        return;
      }
      if(kind==='lava-floor-live'){
        const unit=opts.stepSeconds||.15, note=p.floor[i];
        const inside=!!opts.lavaPhaseAt?.(step), entry=step>0&&inside!==!!opts.lavaPhaseAt?.(step-1);
        const bass=opts.bass, piano=opts.piano, leaves=!!opts.lavaLeafAt?.(step);
        let toneRoom=d;
        for(let k=1;k<=6&&k*unit<toneRoom;k++){
          if(inside!==!!opts.lavaPhaseAt?.(step+k)){toneRoom=k*unit;break;}
        }
        const bo=(n,len,velocity)=>{
          const span=Math.min(toneRoom,unit*len);
          if(bass)sampledNote(ac,mix,t,span,n,velocity,bass,[39,39],.009,.11);
          // Keep a low pulse if the recording is unavailable; no synthesized chord fallback.
          else wave(ac,mix,t,span,midi(n),velocity*.32,'sine',midi(n),.012);
        };
        const nell=(notes,len,velocity)=>{
          const span=Math.min(toneRoom,unit*len);
          for(const [k,n] of notes.entries())
            sampledNote(ac,mix,t+k*.009,span-k*.009,n,velocity*(k?.62:1),piano,[63,63],.008,.12);
        };
        if(inside){
          const quarter=i%4===0, root=i<8?41:39;
          if(quarter)acoustic.kick(ac,mix,t,Math.min(d,.17),i%8===0?.49:.34,j%3);
          if(i===2||i===6||i===10||i===14||i===15)
            drumRing(ac,mix,t,Math.min(d,i===14?.27:.17),i===14?.48:.39,j%3);
          if(i===4||i===12){
            material.clap(ac,mix,t,Math.min(d,.082),.20,j%3);
            material.edge(ac,mix,t,Math.min(d,.081),.25,j%3);
          }
          if(quarter||entry)bo(i%8===4?root+7:root,i%8===0?3.65:2.25,i%8===0||entry?.72:.52);
          if(i===0||i===8||i===14||entry)
            nell(i<8?[56,60]:[55,58],entry?2.9:2.1,entry?.28:.22);
          // The first piano chord and the actual fire cue speak alone; reply
          // once in the gap after the next chord. Search on the actual Lava
          // window, not on the absolute bar count or a particular surface.
          const reply=i%8===3&&step>=8&&(step<16||!opts.lavaPhaseAt?.(step-16))&&opts.lavaPhaseAt?.(step-8);
          if(lavaToneTrial==='slide'&&reply)
            lavaSteel(ac,mix,t,Math.min(toneRoom-.018,unit*(i===11?2.62:3.25)),i===11?70:72,i===11?72:75);

          return;
        }
        if(leaves){
          if(i===0||i===8)bo(i===0?41:48,4.3,.44);
          if(i===0||i===10)nell([i===0?65:60],3.8,.19);
          if(i===4||i===12)texture(ac,mix,t,Math.min(d,.12),1270,.64,.12,j%3,.008);
          return;
        }
        if(entry)nell([p.keys[1],p.keys[3]],2.85,.27);
        if(p.kick.includes(i))acoustic.kick(ac,mix,t,Math.min(d,.19),i===0?.47:i===8?.40:.24,j%3);
        if(p.skin.includes(i)){
          acoustic.drum(ac,mix,t,Math.min(d,.15),i===4?.54:.46,j%3);
          material.clap(ac,mix,t,Math.min(d,.086),.20,j%3);
        }
        if(p.wood.includes(i)||i===2)
          material.edge(ac,mix,t,Math.min(d,.087),i===2?.21:i===15?.24:.31,j%3);
        if(i===6||i===11)acoustic.drum(ac,mix,t,Math.min(d,.11),.24,j%3);
        if(i%4===2)texture(ac,mix,t,Math.min(d,.048),2360+j%3*120,.71,.075,j%3,.004);
        if(note!==undefined)bo(note,i===0||i===8?4.45:2.4,i%4===0?.67:.48);
        if(p.lead[i]!==undefined&&!entry)
          nell(i===0?[p.lead[i],p.keys[1]]:[p.lead[i]],i===0?3.8:2.4,i===0?.28:.22);
        return;
      }
      if(kind==='cross-band-live'){
        const unit=opts.stepSeconds||.208, entry=p.floor[i], melody=p.lead[i];
        const first=i===0 && Math.floor(step/16)%4===0;
        const last=step>=((opts.quarters||Infinity)*4-8);
        if(i===0)crossKeys(ac,input,t,Math.min(d,unit*15.9),p.chord,first?.120:.105);
        if(i===6||i===14&&!last)crossKeys(ac,input,t,Math.min(d,unit*1.75),p.chord.slice(1),i===6?.058:.037);
        if(entry){
          const [n,len]=entry, span=Math.min(d,unit*len), f=midi(n), a=i%4===0?1:.68;
          if(opts.bass)sampledNote(ac,input,t,span,n,.50*a,opts.bass,[39,39],.012,.15);
          else wave(ac,input,t,span,f,.207*a,'sine',f,.022);
          wave(ac,input,t+.009,Math.min(span-.009,.265),f*2,.079*a,'triangle',f*2,.017,820);
        }
        if(p.kick.includes(i))acoustic.kick(ac,input,t,Math.min(d,.19),i===0?.46:i===8?.39:.25,j%3);
        if(i===4||i===12){
          material.clap(ac,input,t,Math.min(d,.09),i===4?.26:.29,j%3);
          acoustic.drum(ac,input,t,Math.min(d,.15),.32,j%3);
        }
        // A brushed eighth-note layer keeps the music moving between footfalls.
        if(i%2===0)texture(ac,input,t,Math.min(d,i%4===0?.036:.072),2740+j%3*170,.71,i%4===0?.063:.12,j%3,.004);
        if(p.wood.includes(i)&&!last)material.edge(ac,input,t,Math.min(d,.088),.26,j%3);
        if(melody){
          const [n,len,a]=melody;
          crossKeys(ac,input,t,Math.min(d,unit*len),[n],.168*a,true);
        }
        return;
      }
      if(kind==='cross-groove-live'){
        const unit=opts.stepSeconds||.19, settle=opts.phase==='close', spare=opts.phase==='air';
        const warm=settle?.83:spare?.86:1;
        const note=p.floor[i];
        if(note!==undefined&&(!spare||i%4===0)&&(!settle||i<12)){
          const span=Math.min(d,unit*(i%4===0?3.45:1.55)), f=midi(note);
          if(opts.bass)sampledNote(ac,mix,t,span,note,(i%4===0?.56:.34)*warm,opts.bass,[39,39],.011,.14);
          else wave(ac,mix,t,span,f,(i%4===0?.21:.123)*warm,'sine',f,.021);
          wave(ac,mix,t+.010,Math.min(span-.01,.235),f*2,(i%4===0?.083:.043)*warm,'triangle',f*2,.015,900);
        }
        if(p.kick.includes(i))acoustic.kick(ac,mix,t,Math.min(d,.17),(i===0?.48:.37)*warm,j%3);
        if(p.skin.includes(i))acoustic.drum(ac,mix,t,Math.min(d,.14),(i===4?.69:.59)*warm,j%3);
        if(p.wood.includes(i)&&!spare&&!settle)material.edge(ac,mix,t,Math.min(d,.078),.37,j%3);
        if(p.reply.includes(i)&&!spare&&!settle){
          const f=midi(Math.floor(step/16)%4===1?62:60);
          wave(ac,mix,t,Math.min(d,unit*1.85),f,.053,'triangle',f,.020,1050);
          wave(ac,mix,t+.014,Math.min(d-.014,.098),f*2.01,.016,'sine',f*2,.016);
        }
        return;
      }
      if(kind==='shake-band-live'){
        const u=opts.stepSeconds||.19, group=opts.shakeGroup||4, q=i%4===0;
        const finale=!!opts.shakeFinale, switchBeat=!finale&&q&&step%(group*4)===0;
        const voiceBass=(n,length,gain)=>{
          const span=Math.min(d,u*length), bass=opts.bass;
          if(bass)sampledNote(ac,mix,t,span,n,gain,bass,[39,39],.008,.10);
          else wave(ac,mix,t,span,midi(n),gain*.32,'sine',midi(n),.017);
        };
        const keys=(n,length,gain)=>sampledNote(ac,mix,t,Math.min(d,u*length),n,gain,opts.piano,[63,63],.007,.095);
        if(finale){
          if(!q)return;
          acoustic.kick(ac,mix,t,Math.min(d,.157),i===0?.52:i===12?.37:.42,j%3);
          acoustic.drum(ac,mix,t,Math.min(d,.136),[.41,.37,.36,.42][i/4],j%3);
          voiceBass([43,46,50,43][i/4],i===12?2.6:2.1,.62);
          if(i===0||i===12)keys(i===0?67:62,2.45,.21);
          return;
        }
        if(p.kick.includes(i)&&!(group<=2&&i%4))acoustic.kick(ac,mix,t,Math.min(d,.17),i===0?.50:i===8?.42:.23,j%3);
        if(p.skin.includes(i)){
          acoustic.drum(ac,mix,t,Math.min(d,.158),switchBeat?.61:.53,j%3);
          material.clap(ac,mix,t,Math.min(d,.069),.20,j%3);
        }else if(switchBeat)
          acoustic.drum(ac,mix,t,Math.min(d,.126),.29,j%3);
        if(group>1&&p.wood.includes(i)&&!(group===2&&i%4===3))
          material.edge(ac,mix,t,Math.min(d,.082),group===2?.24:.31,j%3);
        if(group>=4&&i%4===2)texture(ac,mix,t,Math.min(d,.053),2630+j%3*135,.68,.071,j%3,.004);
        if(p.bass[i]){
          const [n,len]=p.bass[i];
          voiceBass(n,group===1?2.35:len,switchBeat?.70:i%8===0?.62:.45);
        }
        if(group>=4&&p.reply[i]!==undefined)keys(p.reply[i],i===4?1.9:2.45,.22);
        if(group===2&&i===0)keys(p.reply[8]||65,2.3,.23);
        return;
      }
      if(kind==='cross-count-live'){
        if(i%4!==0)return;
        const q=(opts.stepSeconds||.15)*4, beat=i/4, f=midi(beat===0?p.root:p.fifth);
        // Distinct first, even left/right pulse; no subdivision that could look like an extra move.
        if(beat%2===0){
          acoustic.kick(ac,mix,t,Math.min(d,.156),beat===0?.29:.20,j%3);
          wave(ac,mix,t,Math.min(d,q*.74),f,beat===0?.118:.084,'triangle',f,.013,780);
        }
        material.edge(ac,mix,t,Math.min(d,.081),beat%2===0?.19:.27,j%3);
        return;
      }
      if(kind==='clap-pocket-live'){
        if(i%4!==0)return;
        const beat=step/4, inBar=i/4, quarter=opts.stepSeconds*4||.65;
        const back=Math.max(0,(opts.quarters||80)-beat-1);
        const closing=back<8, opening=beat<8, breath=!opening&&!closing&&Math.floor(beat/4)%4===3;
        const alt=opts.echoFlavor%2===1;
        if(inBar===0||inBar===2&&back>3){
          const pitch=closing?38:inBar===0?p.root:p.fifth+(alt&&p.fifth===45?3:0);
          const f=midi(pitch), span=Math.min(d,quarter*(inBar===0?.87:.60));
          if(opts.bass)sampledNote(ac,mix,t,span,pitch,inBar===0?.62:.51,opts.bass,[39,39],.008,.16);
          else wave(ac,mix,t,span,f,inBar===0?.22:.16,'sine',f,.014);
          // A little body above the fundamental keeps the bass audible on a laptop.
          wave(ac,mix,t+.008,Math.min(span-.008,.255),f*2,inBar===0?.103:.076,'triangle',f*2,.014,830);
          wave(ac,mix,t+.014,Math.min(span-.014,.122),f*3,.039,'sine',f*3,.015);
          acoustic.kick(ac,mix,t,Math.min(d,.121),inBar===0?.14:.09,j%3);
        }else if(!closing||back>1){
          texture(ac,mix,t,Math.min(d,.074),460+j*7,.66,inBar===1?.086:.072,j%3,.008);
          wave(ac,mix,t,Math.min(d,.061),181,.045,'sine',147,.007);
        }
        // Pluck is a small colour on top, not a lead that competes with the model.
        if(!closing&&!breath&&(inBar===0&&beat%8===0||!opening&&inBar===2&&beat%16===10)){
          const f=midi(p.pluck+(alt&&p.pluck===64?5:0));
          wave(ac,mix,t+.018,Math.min(d-.018,quarter*.53),f,.080,'triangle',f,.019,1250);
          wave(ac,mix,t+.024,Math.min(d-.024,quarter*.31),f*1.5,.023,'sine',f*1.5,.020);
        }
        return;
      }
      if(arc){
        const unit=opts.stepSeconds||.125, localBar=Math.floor((step-(opts.offset||0))/16);
        if(voiced&&i===0){
          const phraseBar=Math.floor(step/16)%padScore.length, notes=padScore[phraseBar];
          if(notes)heldPad(ac,input,t,Math.min(d,unit*15.8),notes,[0,0,.84,.92,1,1.04,.82,0][phraseBar]);
        }
        if(piano){
          const phraseBar=Math.floor((step-(opts.hookOffset||0))/16)%4;
          const pos=i+(onBeat?2:0);
          const hook=shortHook?dandyHook[phraseBar]?.[i]:
            phraseBar===3?null:pos===2?[62,2.7,.29]:pos===6?[65,2.8,.25]:pos===10?[phraseBar===2?62:69,4.6,.33]:null;
          if(hook){
            const soar=cloud&&(phraseBar===3||!wideCloud&&phraseBar===1)&&i===4;
            const hold=soar?9.7:hook[1]+(round?(hook[1]<2?1.17:.69):0);
            sampledNote(ac,keysOut,t,Math.min(d,unit*hold),hook[0],hook[2]*(pipe?.76:reed?.72:1),
              opts.keys,[63,69],round?(pipe?.030:.027):warm?.016:.008,soar?.195:round?.132:.096);
          }
          // Wait until the clarinet has said its piece. One soft reply on
          // each answer bar, leaving the beat, bass and lead untouched.
          if(gameScore&&phraseBar===1&&(i===8||i===12)){
            const [pitch,length,weight]=i===8?[79,2.55,.155]:[77,3.1,.113];
            sampledNote(ac,fluteOut,t,Math.min(d,unit*length),pitch,weight,opts.flute,[75,81],.046);
          }
          if(wideCloud&&phraseBar===3&&i===8&&opts.allowCloud!==false){
            if(woody)woodyFlutter(ac,input,t,Math.min(d,unit*13.2),74,j);
            else distantFlutter(ac,input,t,Math.min(d,unit*13.2),74,.070,j,true);
          }else if(cloud&&!wideCloud&&(phraseBar===1||phraseBar===3)&&i===9){
            distantFlutter(ac,input,t,Math.min(d,unit*6.82),phraseBar===1?79:74,phraseBar===1?.053:.047,j);
          }
          if(flute&&!cloud&&(phraseBar===1||phraseBar===3)){
            const curl=turn&&phraseBar===3;
            const sigh=curl?({8:[81,.85,.146],9:[79,.80,.115],10:[81,1.30,.131],12:[74,3.05,.095]})[i]:
              i===8?[phraseBar===1?79:77,2.55,.155]:i===12?[phraseBar===1?77:74,3.1,.113]:null;
            if(sigh)sampledNote(ac,fluteOut,t,Math.min(d,unit*sigh[1]),sigh[0],sigh[2],opts.flute,[75,81],curl?.017:.046);
          }
          const floor=i===0?[38,6.4,.37]:i===8?[38,4.4,.32]:i===14?[45,1.8,.24]:null;
          if(trio&&floor)sampledNote(ac,bassOut,t,Math.min(d,unit*floor[1]),floor[0],floor[2]*(warm?1.30:1),opts.bass,[39,45]);
        }
        const melody=reply?replies[Math.floor(step/16)%replies.length]:null;
        const answer=melody?.[i];
        if(answer)answerTone(ac,input,t,Math.min(d,unit*answer[1]),answer[0],answer[2],j);
        const peak=opts.phase==='peak', close=opts.phase==='close';
        const air=(opts.phase==='air'&&localBar%3!==2)||(opts.phase==='open'&&localBar%4===1)||
          (peak&&localBar%4===0)||(close&&localBar%2===0);
        if(air&&!dance){
          // Give the first beat a body, then leave it exposed. An anchor on three
          // keeps this space distinct from the game's full mute.
          if(i===0)drumRing(ac,input,t,d,.78,j);
          if(i===8)kit.kick(ac,input,t,d,.67,j);
          if(i===12)kit.edge(ac,input,t,d,.49,j);
          return;
        }
        const gain=dance?(peak?1.06:close?.94:1):(peak?1.12:close?.82:1);
        const tap=i%4===0?0:[.003,.009,.005,.012,.002][step%5], swing=[.86,.93,1,.89,.98][step%5]*gain;
        if(p.kick.includes(i))kit.kick(ac,input,t,d,(i===0?.87:.67)*gain,j);
        if(p.clap.includes(i))kit.clap(ac,input,t+.004,d-.004,(i===4?.84:.72)*swing,j);
        if(melody){
          // Keep four loudness anchors, but give the hand drum the first two
          // beats and the answering voice the second half of the bar.
          if(i===2||i===6)kit.drum(ac,input,t,d,(i===2?.78:.60)*gain,j);
        }else if(dance&&air&&i===0)drumRing(ac,input,t,d,.59*gain,j);
        else if(p.drum.includes(i))kit.drum(ac,input,t+tap,d-tap,(i===0?.88:i===8?.79:.71)*(dance&&air&&i%4!==0?.78:1)*swing,j);
        if(pulse){
          // A steady two-hit figure. On one peak bar out of four, a quiet
          // reply on the next grid subdivision replaces the free doubles.
          const fill=peak&&localBar%4===1;
          if(i===0||i===8)kit.edge(ac,input,t,fill&&i===8?Math.min(d,.066):d,(i===0?.68:.60)*gain,j);
          if(i===9&&fill)kit.edge(ac,input,t,Math.min(.046,d),.41*gain,j+1);
          return;
        }
        if(p.edge.includes(i))kit.edge(ac,input,t+tap,d-tap,(i===15?.55:.67)*swing,j);
        // A half-step double on selected beats, never an acceleration of the pulse.
        if(peak && localBar%2===1 && (i===6||i===14)){
          for(const [part,vol] of [[0,.42],[.5,.58]]){
            const when=t+unit*part, room=end-when;
            if(room>.018)kit.edge(ac,input,when,Math.min(.046,room),vol*gain,j+1);
          }
        }
        return;
      }
      if(live){
        const tap=i%4===0?0:[.003,.009,.005,.012,.002][step%5], swing=[.86,.93,1,.89,.98][step%5];
        if(p.kick.includes(i))kit.kick(ac,input,t,d,i===0?.87:.67,j);
        if(p.clap.includes(i))kit.clap(ac,input,t+.004,d-.004,(i===4?.84:.72)*swing,j);
        if(p.drum.includes(i))kit.drum(ac,input,t+tap,d-tap,(i===0?.88:i===8?.79:.71)*swing,j);
        if(p.edge.includes(i))kit.edge(ac,input,t+tap,d-tap,(i===15?.55:.67)*swing,j);
        return;
      }
      if(p.kick?.includes(i))voices.kick(ac,mix,t,d,accent);
      if(p.clap?.includes(i))voices.clap(ac,mix,t,d,hand?.91:.78,j);
      if(p.drum?.includes(i))voices.drum(ac,mix,t,d,Math.max(.64,accent),j);
      if(p.edge?.includes(i))voices.edge(ac,mix,t,d,(hand?.70:.38)*Math.max(.69,accent),j);
      if(p.bass?.[i]!=null)voices.bass(ac,mix,t,d,.86,j,p.bass[i]);
      const note=kind==='hands-arcade'?arcade[Math.floor(step/16)%arcade.length][i]:null;
      if(note!=null)voices.pluck(ac,mix,t,d,note);
    };
    play.release=stopAt=>{
      const when=Math.min(Math.max(ac.currentTime,stopAt),end);
      clock.stop(when+.018);
    };
    return play;
  }
  // Echo role: the game supplies the pattern; this module only voices its hits.
  function playEchoHit(ac,out,t,end,symbol,index,recordings,{softClap=false}={}){
    const soft=softClap&&symbol==='x';
    const d=Math.min(.13,end-t-.008);
    if(d<.026||!['x','p'].includes(symbol))return false;
    const buffer=recordings?.[symbol];
    if(buffer){
      const src=ac.createBufferSource(), gain=ac.createGain(), variant=index%4;
      src.buffer=buffer;
      src.playbackRate.value=[1,.972,1.035,.991][variant];
      const length=Math.min(buffer.duration/src.playbackRate.value,end-t-.006);
      const gainAt=(symbol==='x'?(soft?.68:.91):.84)*[1,.94,.98,.92][variant];
      gain.gain.setValueAtTime(soft?.0001:gainAt,t);
      if(soft)gain.gain.linearRampToValueAtTime(gainAt,t+.0032);
      gain.gain.setTargetAtTime(.0001,t+Math.max(.012,length-.038),.008);
      src.connect(gain);
      if(soft){
        const shelf=ac.createBiquadFilter(), edge=ac.createBiquadFilter();
        shelf.type='highshelf';shelf.frequency.value=2450;shelf.gain.value=-6;
        edge.type='lowpass';edge.frequency.value=5600;edge.Q.value=.58;
        gain.connect(shelf).connect(edge).connect(out);
        src.onended=()=>{gain.disconnect();shelf.disconnect();edge.disconnect();};
      }else gain.connect(out);
      src.start(t);src.stop(t+length);
      return true;
    }
    const j=index%3;
    if(soft){
      texture(ac,out,t,Math.min(.067,d),1080+j*65,.68,.51,j,.003);
      texture(ac,out,t+.006,Math.min(.050,d-.006),1650,.66,.26,j+1,.003);
    }else if(symbol==='x')acoustic.clap(ac,out,t,d,.96,j);
    else {
      // A soft palm on cloth, with a short low body; not another clap or a pitched drum note.
      texture(ac,out,t,Math.min(.044,d),375+j*36,.68,.66,j,.002);
      texture(ac,out,t+.004,Math.min(.036,d-.004),870+j*48,.81,.30,j+1,.002);
      wave(ac,out,t,Math.min(.08,d),147+j*9,.18,'sine',101,.003);
    }
    return true;
  }
  // A room tone with an entrance and a release, not a tempo or a metronome.
  function playTextureCue(ac,out,t,kind){
    const airy=kind==='warmth';
    wave(ac,out,t,airy?4.8:2.6,airy?293.66:220,airy?.14:.10,'sine',airy?277.18:207.65,.64);
    wave(ac,out,t+.32,airy?3.4:1.6,airy?440:329.63,.037,'triangle',airy?415.3:311.13,.59,1200);
  }
  // Echo accompaniment: a repeating low floor on the quarter-note grid.
  // It never reads the clap pattern nor switches rhythm for the class's reply.
  function playEchoBedBeat(ac,out,t,end,index,{stepSeconds=.62}={}){
    const room=end-t-.012;
    if(room<.027||index<0)return false;
    const beat=index%4, phrase=Math.floor(index/4)%4;
    const bass=[[50,57],[50,57],[55,55],[57,50]][phrase];
    if(beat===0||beat===2){
      const f=midi(bass[beat===0?0:1]), d=Math.min(room,stepSeconds*(beat===0?.77:.59));
      wave(ac,out,t,d,f,beat===0?.237:.181,'sine',f,.014);
      wave(ac,out,t+.004,Math.min(d-.004,.238),f*2,beat===0?.083:.066,'triangle',f*2,.010,860);
      wave(ac,out,t,Math.min(room,.083),108,.045,'sine',73,.004);
    }else{
      // A dark fingertip pulse, not a bright clap and not a second echo voice.
      texture(ac,out,t,Math.min(room,.059),491,.60,.067,index%3,.006);
      wave(ac,out,t,Math.min(room,.064),182,.054,'sine',141,.006);
    }
    if(beat===0&&(phrase===0||phrase===2)){
      const d=Math.min(room,stepSeconds*.60), f=midi(phrase===0?69:67);
      wave(ac,out,t+.012,d-.012,f,.028,'triangle',f,.025,1080);
      wave(ac,out,t+.017,d-.017,f*1.4983,.015,'sine',f*1.4983,.032);
    }
    return true;
  }
  window.FunClassRhythm=Object.freeze({createPhrase,playEchoHit,playTextureCue,playEchoBedBeat,ids:Object.freeze(Object.keys(patterns))});
})();
