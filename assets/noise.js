// Виджет страницы Brown Noise Generator: настоящий движок расширения (noise-engine.js), старт только по нажатию.
(()=>{const r=document.querySelector('.noise');if(!r||!window.AudioEngine)return;const go=r.querySelector('.go'),vol=r.querySelector('input'),cs=[...r.querySelectorAll('.col button')],cv=r.querySelector('canvas'),x=cv.getContext('2d');
const C={brown:'#e0a15e',pink:'#eba3a6',white:'#ece8e1'};let kind='brown',e,on=false,level=.12,raf=0;
const wake=()=>{if(!raf)raf=requestAnimationFrame(draw)};
function start(){e=e||new AudioEngine();e.setColour(kind);e.setChar({volume:vol.value/100});if(e.AC)e.AC.resume();e.turnOn();on=true;sign()}
function stop(){on=false;e.turnOff();sign()}
function sign(){go.textContent=on?go.dataset.stop:go.dataset.play;go.setAttribute('aria-pressed',on);wake()}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,st=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()]);
function draw(){const d=devicePixelRatio,w=cv.width=cv.clientWidth*d,h=cv.height=cv.clientHeight*d,to=on?vol.value/100:.12;level+=(to-level)*(still?1:.04);x.clearRect(0,0,w,h);x.fillStyle='#fff';for(const s of st){x.globalAlpha=.25+.5*s[2];x.fillRect(s[0]*w,s[1]*h,1.5*d,1.5*d)}x.globalAlpha=1;const R=h*(.18+.62*level),cy=(go.offsetTop+go.offsetHeight/2)*d,g=x.createRadialGradient(w/2,cy,0,w/2,cy,R);g.addColorStop(0,C[kind]+'e6');g.addColorStop(.35,C[kind]+'55');g.addColorStop(1,C[kind]+'00');x.fillStyle=g;x.fillRect(0,0,w,h);raf=Math.abs(to-level)>.004?requestAnimationFrame(draw):0}
go.onclick=()=>on?stop():start();vol.oninput=()=>{if(e)e.setChar({volume:vol.value/100});wake()};
cs.forEach(b=>b.onclick=()=>{kind=b.dataset.k;cs.forEach(z=>z.setAttribute('aria-pressed',z==b));r.style.setProperty('--c',C[kind]);on?e.setColour(kind):start();wake()});
addEventListener('resize',wake);addEventListener('pagehide',()=>{if(e&&e.AC)e.AC.close()});r.style.setProperty('--c',C.brown);draw()})();
