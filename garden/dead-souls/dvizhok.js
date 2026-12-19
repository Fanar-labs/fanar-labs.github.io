const $=i=>document.getElementById(i),h=(t,c,...d)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...d);return e};
const Q=new URLSearchParams(location.search),TIHO=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hash=(a,b=0,c=0)=>{let x=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)|0;x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296};
const str=s=>[...s].reduce((q,c)=>Math.imul(q,31)+c.charCodeAt(0)|0,7),zazhim=(x,a=0,b=1)=>x<a?a:x>b?b:x,plavno=t=>{t=zazhim(t);return t*t*(3-2*t)};
const len=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ugolDo=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const razn=(a,b)=>{let d=(b-a)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;return d},kUglu=(a,b,k)=>a+razn(a,b)*k;


const H=$('h'),X=H.getContext('2d');let W=0,Hh=0,FO=800,GOR0=300,GOR=300,dpr=1;
const K={x:0,z:0,ug:0,vz:0,nak:0,vn:0,kach:0,y:2.05};       
function razmer(){const r=$('mir').getBoundingClientRect();dpr=Math.min(1.75,devicePixelRatio||1);W=r.width;Hh=r.height;H.width=W*dpr;H.height=Hh*dpr;FO=Math.max(W*.6,Hh*.62);GOR0=Hh*(W<700?.42:.44)}
let CU=1,SU=0,KY=2;const BL=.12;
function navesti(){const u=K.ug+K.vz;CU=Math.cos(u);SU=Math.sin(u);KY=K.y+K.kach;GOR=GOR0-(K.nak+K.vn)*FO}
const vK=p=>{const dx=p[0]-K.x,dz=p[2]-K.z;return[-dx*SU+dz*CU,p[1]-KY,dx*CU+dz*SU]},naE=q=>[W/2+FO*q[0]/q[2],GOR-FO*q[1]/q[2]];
const gl=(x,z)=>(x-K.x)*CU+(z-K.z)*SU;                        
function mnog(P){const q=P.map(vK),o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];if(a[2]>BL)o.push(naE(a));if((a[2]>BL)!=(b[2]>BL)){const t=(BL-a[2])/(b[2]-a[2]);o.push(naE([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,BL]))}}return o.length>2?o:null}


let POPAL=[],SB=null,NEPOP=0;
function vRamku(o){if(!SB||!o)return;if(o.length==2)o=[o[0],[o[1][0],o[0][1]],o[1],[o[0][0],o[1][1]]];for(const p of o){SB.t.push(p);if(p[0]<SB.x0)SB.x0=p[0];if(p[0]>SB.x1)SB.x1=p[0];if(p[1]<SB.y0)SB.y0=p[1];if(p[1]>SB.y1)SB.y1=p[1]}}
function pod(v,g,risuj,zapas=3){if(NEPOP)return risuj();const st=SB,s=SB={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,t:[],lin:/^(ruchka|zubochistka)$/.test(v.id)};risuj();SB=st;if(s.x1<0||s.x0>W||s.y1<0||s.y0>Hh||s.x1<s.x0)return;vRamku(s.t);POPAL.push({v,g,t:s.t,zapas,x0:s.x0-zapas,x1:s.x1+zapas,y0:s.y0-zapas,y1:s.y1+zapas})}
const obvod=t=>{const p=t.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),k=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),pol=q=>{const h=[];for(const a of q){while(h.length>1&&k(h[h.length-2],h[h.length-1],a)<=0)h.pop();h.push(a)}h.pop();return h};return pol(p).concat(pol(p.reverse()))};
const vObvode=(o,x,y)=>{const h=o.obv??=obvod(o.t);if(h.length<3)return true;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],dx=b[0]-a[0],dy=b[1]-a[1];if(dx*(y-a[1])-dy*(x-a[0])<-o.zapas*Math.hypot(dx,dy))return false}return true};
const podRukoj=(x,y)=>{const q=POPAL.filter(o=>x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1&&vObvode(o,x,y));if(!q.length)return null;const g=Math.min(...q.map(o=>o.g)),S=o=>(o.x1-o.x0)*(o.y1-o.y0);return q.filter(o=>o.g<=g+1.3).sort((a,b)=>S(a)-S(b))[0]};


function zal(P,c,l,w){const o=mnog(P);if(!o)return null;vRamku(o);X.beginPath();o.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();if(c){X.fillStyle=c;X.fill()}if(l){X.strokeStyle=l;X.lineWidth=w;X.stroke()}return o}
function lin3(P,c,w){const q=P.map(vK);X.beginPath();let p=0;for(let i=0;i<q.length;i++){if(q[i][2]<BL){p=0;continue}const e=naE(q[i]);if(SB&&SB.lin)vRamku([e]);p?X.lineTo(...e):X.moveTo(...e);p=1}X.strokeStyle=c;X.lineWidth=w;X.stroke()}
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),sm=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],rgb=(c,a)=>a==null?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const C={};for(const [k,v] of Object.entries({bumaga:'#F4ECD9',nebo:'#9DB9C6',zemlya:'#B7AC80',trava:'#8C9460',brevno:'#7A6750',brevno2:'#5E4E3C',izba:'#665749',izba2:'#52463B',krysha:'#4A4038',lin:'#17120D',kladi:'#9E6148',shtuk:'#CFC5B2',reshetka:'#8D7A62',kryshaD:'#45403D',cerkov:'#DDC67B',plesen:'#7F9A5C',zelen:'#6C9650',zelen2:'#4D7A40',zelen3:'#8DB05E',bereza:'#F6F2E6',belD:'#E9DCC0',dver:'#6B5138',tma:'#0D0A08',ved:'#8C6F4C',pyl:'#A79D8B'}))C[k]=hx(v);

const dal=g=>1-Math.exp(-Math.pow(Math.max(0,g)/72,1.7)),vT=(c,g,a)=>rgb(sm(c,C.bumaga,dal(g)),a);
let SVET_=1;                                                   
let kr=(c,g)=>vT(c,g);
const tol=g=>zazhim(30/g,.4,2.2);

function korob(o,g,c,l){const D=[Math.cos(o.fi||0),Math.sin(o.fi||0)],A=[-D[1],D[0]],P=(x,y,v)=>[o.x+x*A[0]+v*D[0],y,o.z+x*A[1]+v*D[1]],{a,b,y0=0,y1}=o,L=l===undefined?kr(C.lin,g*.85):l,w=tol(g),dx=K.x-o.x,dz=K.z-o.z,pa=dx*A[0]+dz*A[1],pb=dx*D[0]+dz*D[1],c1=kr(c,g),c2=kr(sm(c,C.lin,.16),g),c3=kr(sm(c,[255,255,255],.1),g);
 if(KY>y1)zal([P(-a,y1,-b),P(a,y1,-b),P(a,y1,b),P(-a,y1,b)],c3,L,w);else if(KY<y0)zal([P(-a,y0,-b),P(a,y0,-b),P(a,y0,b),P(-a,y0,b)],c2,L,w);
 const s=[];if(Math.abs(pa)>a){const z=Math.sign(pa);s.push([P(z*a,y0,-b),P(z*a,y0,b),P(z*a,y1,b),P(z*a,y1,-b),c2])}if(Math.abs(pb)>b){const z=Math.sign(pb);s.push([P(-a,y0,z*b),P(a,y0,z*b),P(a,y1,z*b),P(-a,y1,z*b),c1])}
 for(const q of s)zal(q.slice(0,4),q[4],L,w);return P}

function kartina(im,a,b,y0,y1){let p=vK([a[0],0,a[1]]),q=vK([b[0],0,b[1]]),u0=0,u1=1;if(p[2]<BL&&q[2]<BL)return null;
 if(p[2]<BL){const t=(BL-p[2])/(q[2]-p[2]);u0=t;p=[p[0]+(q[0]-p[0])*t,0,BL]}else if(q[2]<BL){const t=(BL-p[2])/(q[2]-p[2]);u1=t;q=[p[0]+(q[0]-p[0])*t,0,BL]}
 const X0=W/2+FO*p[0]/p[2],X1=W/2+FO*q[0]/q[2];if(X1-X0<1||X1<0||X0>W)return null;const Y=(y,z)=>GOR-FO*(y-KY)/z,iw=im.width,ih=im.height;
 if(Math.abs(p[2]-q[2])<.004*p[2])X.drawImage(im,u0*iw,0,(u1-u0)*iw,ih,X0,Y(y1,p[2]),X1-X0,Y(y0,p[2])-Y(y1,p[2]));
 else{const sh=Math.max(2,Math.min(9,(X1-X0)/240)),i0=1/p[2],i1=1/q[2],na=Math.max(X0,-sh),ko=Math.min(X1,W+sh),U_=t=>u0+(u1-u0)*t*i1/(i0+(i1-i0)*t);for(let x=na;x<ko;x+=sh){const t=(x-X0)/(X1-X0),t2=Math.min(1,(x+sh-X0)/(X1-X0)),z=1/(i0+(i1-i0)*(t+t2)/2),ua=U_(t),ub=U_(t2),y=Y(y1,z);X.drawImage(im,ua*iw,0,Math.max(.5,(ub-ua)*iw),ih,x,y,Math.min(sh+.7,X1-x+.5),Y(y0,z)-y)}}
 const o=[[X0,Y(y1,p[2])],[X1,Y(y1,q[2])],[X1,Y(y0,q[2])],[X0,Y(y0,p[2])]];vRamku(o);return o}
const BUM=(w,v,f)=>{const c=document.createElement('canvas');c.width=w;c.height=v;f(c.getContext('2d'),w,v);return c};


let STV=false;const naEkran=P=>{const m=X.getTransform();vRamku(P.map(([x,y])=>[(m.a*x+m.c*y+m.e)/dpr,(m.b*x+m.d*y+m.f)/dpr]))};
function stoyachee(x,y,z,f,g){const q=vK([x,y,z]);if(q[2]<.25)return;const p=naE(q),r=FO/q[2];if(p[0]<-3*r||p[0]>W+3*r)return;X.save();X.translate(p[0],p[1]);X.scale(r,r);X.lineWidth=tol(g||q[2])/r;X.lineJoin=X.lineCap='round';X.strokeStyle=kr(C.lin,q[2]*.85);const st=STV;STV=SB&&!NEPOP;f(r,q[2]);STV=st;X.restore();return[p[0],p[1],r]}
const ramka=(p,x0,y0,x1,y1)=>p&&vRamku([[p[0]+x0*p[2],p[1]+y0*p[2]],[p[0]+x1*p[2],p[1]+y1*p[2]]]);
const fig=(pts,c,l=1)=>{if(STV)naEkran(pts);X.beginPath();pts.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();if(c){X.fillStyle=c;X.fill()}if(l)X.stroke()};
const krug=(x,y,rx,ry,c,l=1,u=0)=>{if(STV)naEkran([[x-rx,y-ry],[x+rx,y-ry],[x+rx,y+ry],[x-rx,y+ry]]);X.beginPath();X.ellipse(x,y,rx,ry,u,0,6.2832);if(c){X.fillStyle=c;X.fill()}if(l)X.stroke()};


let AC=null,ZV=true,SHUM=null,VETER=null,SKV=null;
function zvukNado(){if(!ZV)return;if(AC){if(AC.state=='suspended')AC.resume();return}try{AC=new AudioContext();const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){p=(p+.02*(Math.random()*2-1))/1.02;d[i]=p*3.2}SHUM=b;
 const sl=(f,q)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(AC.destination);s.start();return g};VETER=sl(2600,.5);SKV=sl(260,.7)}catch(e){}}
const mozhnoZv=()=>AC&&ZV&&AC.state=='running';
function stuk(f,grom,dl=.16,tip='triangle',kuda=0){if(!mozhnoZv()||grom<.002)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),p=AC.createStereoPanner();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+dl*.7);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(grom,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dl);p.pan.value=zazhim(kuda,-1,1);o.connect(g).connect(p).connect(AC.destination);o.start(t);o.stop(t+dl+.03)}
function shoroh(f,grom,dl=.2,q=.8){if(!mozhnoZv())return;const t=AC.currentTime,n=AC.createBuffer(1,AC.sampleRate*dl|0,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++){const u=i/d.length;d[i]=(Math.random()*2-1)*Math.min(1,u*8)*Math.pow(1-u,1.5)}const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.value=grom;s.connect(fl).connect(g).connect(AC.destination);s.start(t)}
function skripDveri(grom=.045){if(!mozhnoZv())return;const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(88,t);for(let i=1;i<9;i++)o.frequency.linearRampToValueAtTime(82+i*7+Math.random()*34,t+i*.1);f.type='bandpass';f.frequency.value=720;f.Q.value=5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(grom,t+.15);g.gain.linearRampToValueAtTime(0,t+.92);o.connect(f).connect(g).connect(AC.destination);o.start(t);o.stop(t+1)}
