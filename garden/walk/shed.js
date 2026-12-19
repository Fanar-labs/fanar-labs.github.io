window.MASTER=(()=>{
 const ID='workshop',AD='../workshop/',PAPKA={'game-sim-lab':'lab',muzykanty:'musicians',mosty:'site',stend:'posters','focus-pages':'noise','fill-in-the-blanks':'fib','a-man-in-the-world':'foton'},MESTO={x:-25,z:5},domPapki=p=>{if(p.startsWith('app-studio/sandbox/urok'))return 'funclass';const f=p.split('/')[0];return PAPKA[f]||f};let D=null;
 const vzyat=()=>fetch(AD+'things.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{D=d}).catch(e=>console.warn('workshop did not open',e));
 const bylo=()=>{try{return JSON.parse(localStorage.getItem('workshop-1')||'{}').bylo||{}}catch(e){return{}}};
 function postavit(){if(!D||!Object.keys(UZ).length)return;const V=D.polya.flatMap(p=>p.g).flatMap(g=>g.v),d=x=>Date.parse((x.d||'2026-07-01')+'T12:00')/1000;
  let sx=0,sz=0,n=0;for(const x of V){const u=x.put&&UZ[domPapki(x.put)];if(u){sx+=u.x;sz+=u.z;n++}}const C0={x:sx/n,z:sz/n};
  let m=DOMA.some(u=>len(u,MESTO)<u.r+12)?null:MESTO;for(let r=0;r<90&&!m;r+=3)for(let i=0;i<Math.max(1,r*1.4);i++){const a=i/Math.max(1,r*1.4)*6.2832,q={x:C0.x+r*Math.cos(a),z:C0.z+r*Math.sin(a)};if(DOMA.some(u=>len(u,q)<u.r+15)||UZ.funclass&&len(UZ.funclass,q)<34||REB.some(e=>shirina(e)>0&&e.p.some(p=>len(p,q)<9.5)))continue;m=q;break}
  if(!m)return;const last=Math.max(...V.map(d)),u=UZ[ID]={id:ID,imya:'Workshop',x:m.x,z:m.z,n:V.length,last,sc:1.1,r:9,sv:[],ok:1,svet:(SOB-last)/DEN<7?1:0,dym:0,zar:0,shir:1.75,tolk:6,ukaz:[3.4,7.7],vhod:AD+'index.html',ris,pust:true};
  const B=bylo();u.okna=V.filter(x=>x.mini&&x.status!='works').sort((a,b)=>Math.max(d(a),(B[a.id]||0)/1000)-Math.max(d(b),(B[b.id]||0)/1000)).slice(0,4).map(x=>{const im=new Image();im.src=AD+x.mini;return{id:x.id,t:x.t,im}});
  u.sod={V:[],S:[],osob:['Workshop',AD+'index.html'],pust:true};u.tekst=()=>`${V.length} things in work. In the windows are the oldest you have not opened: click one.`;
  const S=DOMA.map(v=>[len(v,u),v]).sort((a,b)=>a[0]-b[0]).filter(([l,v])=>!DOMA.some(o=>{if(o==v)return false;const t=zazhim(((o.x-u.x)*(v.x-u.x)+(o.z-u.z)*(v.z-u.z))/(l*l));return Math.hypot(u.x+(v.x-u.x)*t-o.x,u.z+(v.z-u.z)*t-o.z)<o.r+1})).slice(0,2);
  u.fi=Math.atan2(S[0][1].z-u.z,S[0][1].x-u.x);u.dn=(SOB-last)/DEN;
  for(const [l,v] of S){const N=Math.ceil(l/2);let p=[];for(let i=0;i<=N;i++)p.push({x:u.x+(v.x-u.x)*i/N,z:u.z+(v.z-u.z)*i/N});p=obrezat(p,u,v);if(p.length<2)continue;const e={a:ID,b:v.id,n:1,p,last,iz:[],skryt:1,dl:l-u.r-v.r};u.sv.push([v.id,e]);v.sv.push([ID,e]);REB.push(e)}
  DEREVYA=DEREVYA.filter(t=>len(t,u)>u.r+4&&!u.sv.some(([,e])=>e.p.some(q=>len(q,t)<2)));LISTKI=LISTKI.filter(l=>len(l,u)>u.r+6);DOMA.push(u)}
 function kartina(im,F,x0,x1,y0,y1){if(!im.complete||!im.naturalWidth)return;const N=14,iw=im.naturalWidth,ih=Math.min(im.naturalHeight,iw*(y1-y0)/(x1-x0)),sx=ih<iw*(y1-y0)/(x1-x0)?iw-ih*(x1-x0)/(y1-y0):0,sw=iw-sx;
  for(let i=0;i<N;i++){const a=vK(F(x0+(x1-x0)*i/N,y0)),b=vK(F(x0+(x1-x0)*(i+1)/N,y0)),a1=vK(F(x0+(x1-x0)*i/N,y1));if(a[2]<BL||b[2]<BL)continue;const p=naE(a),q=naE(b),v=naE(a1),w=q[0]-p[0];if(w<=0)continue;X.drawImage(im,sx/2+sw*i/N,0,sw/N,ih,p[0],v[1],w+.7,p[1]-v[1])}}
 function ris(u,g){const a=u.fi,N=[Math.cos(a),Math.sin(a)],A=[N[1],-N[0]],s=1.1*(1+(MASH-1)*.55)*(u.krupno||1),w=6.3*s,d=2.9*s,hs=2.85*s,hk=4.3*s,o=.45*s,pk=1-Math.exp(-u.dn/9),sn=(.07+.42*pk)*s,P=(x,y,v)=>[u.x+x*A[0]+v*N[0],y,u.z+x*A[1]+v*N[1]];
  const vid=(nx,nv,x,v)=>{const c=P(x,0,v);return(K.x-c[0])*(nx*A[0]+nv*N[0])+(K.z-c[2])*(nx*A[1]+nv*N[1])>0},lw=tolsh(g),lin=vT(C.lin,g*.8),st=vT(sm(C.stena,C.krysha,.22),g),tn=vT(sm(sm(C.stena,C.krysha,.22),C.lin,.14),g),bel=vT(sm(C.sneg,[255,255,255],.12),g),kr=vT(sm(C.krysha,C.sneg,.15+.8*pk),g);
  let ver=1e9,lev=1e9,pr=-1e9,niz=-1e9;const mer=q=>{if(q)for(const p of q){ver=Math.min(ver,p[1]);niz=Math.max(niz,p[1]);lev=Math.min(lev,p[0]);pr=Math.max(pr,p[0])}};
  for(const z of[-1,1])if(vid(z,0,z*w,0))mer(zal([P(z*w,0,-d),P(z*w,0,d),P(z*w,hs,d),P(z*w,hk,0),P(z*w,hs,-d)],tn,lin,lw));
  const per=vid(0,1,0,d),v0=per?d:-d;mer(zal([P(-w,0,v0),P(w,0,v0),P(w,hs,v0),P(-w,hs,v0)],st,lin,lw));
  if(!LIN&&g<46){X.save();X.globalAlpha=.35*(1-g/46);for(let i=1;i<14;i++){const x=-w+2*w*i/14,p=vK(P(x,0,v0)),q=vK(P(x,hs,v0));if(p[2]<BL||q[2]<BL)continue;const e=naE(p),f=naE(q);X.strokeStyle=lin;X.lineWidth=1;X.beginPath();X.moveTo(...e);X.lineTo(...f);X.stroke()}X.restore()}
  const okna=[];if(per){[-4.85,-2.55,2.55,4.85].forEach((cx,i)=>{const x0=(cx-.98)*s,x1=(cx+.98)*s,y0=.8*s,y1=2.2*s,F=(x,y)=>P(x,y,d),sv=u.svet,c=zal([F(x0,y0),F(x1,y0),F(x1,y1),F(x0,y1)],sv?vT([255,206,120],g*.5):vT(C.okno,g),lin,lw),W_=u.okna[i];if(!c)return;
    if(W_&&blizko(g,75)){X.save();X.globalAlpha=1-dal(g)*.8;kartina(W_.im,F,x0+.07,x1-.07,y0+.07,y1-.07);X.restore();okna.push({u,g:g-.5,okno:W_.id,t:W_.t,x0:Math.min(...c.map(p=>p[0])),x1:Math.max(...c.map(p=>p[0])),y0:Math.min(...c.map(p=>p[1])),y1:Math.max(...c.map(p=>p[1]))})}
    zal([F(x0-.1,y0-.14),F(x1+.1,y0-.14),F(x1+.1,y0),F(x0-.1,y0)],kr,lin,lw*.6);if(sv)SVET.push([(c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2,FO/g*2.6*s,.34*TEMN+.03])});
   const ot=VH&&VH.u==u?VH.o:0,dv=1.05*s,dh=2.25*s,cd=vT([201,139,75].map(x=>x*(1-.35*TEMN)),g);zal([P(-dv,0,d),P(dv,0,d),P(dv,dh,d),P(-dv,dh,d)],ot?'#FFD089':cd,lin,lw);
   if(ot){const c=naE(vK(P(0,1*s,d)));SVET.push([c[0],c[1],FO/g*2.8*s,.7*ot]);const q=ot*1.8;for(const z of[-1,1]){const x=z*(dv-dv*Math.cos(q)),v=d+dv*Math.sin(q);zal([P(z*dv,0,d),P(x,0,v),P(x,dh,v),P(z*dv,dh,d)],cd,lin,lw)}}
   else if(blizko(g,60)){zal([P(-.02,0,d),P(.02,0,d),P(.02,dh,d),P(-.02,dh,d)],lin,lin,lw*.6);for(const z of[-1,1])zal([P(z*.16,1*s,d),P(z*.26,1*s,d),P(z*.26,1.35*s,d),P(z*.16,1.35*s,d)],lin,null)}}
  const ek=d+o,ey=hs-(hk-hs)*o/d,wk=w+o;for(const z of[-1,1]){const n=(hk-hs)/d,c=P(0,hk,0),V_=[z*n*N[0],1,z*n*N[1]];if((K.x-c[0])*V_[0]+(KY-c[1])*V_[1]+(K.z-c[2])*V_[2]>0){mer(zal([P(-wk,ey,z*ek),P(wk,ey,z*ek),P(wk,hk,0),P(-wk,hk,0)],kr,lin,lw));zal([P(-wk,ey,z*ek),P(wk,ey,z*ek),P(wk,ey+sn,z*ek),P(-wk,ey+sn,z*ek)],bel,lin,lw*.5)}else if(vid(0,z,0,z*d))zal([P(-wk,ey,z*ek),P(wk,ey,z*ek),P(wk,ey+sn,z*ek),P(-wk,ey+sn,z*ek)],bel,lin,lw*.6)}
  for(const z of[-1,1])if(vid(z,0,z*w,0))for(const q of[-1,1])zal([P(z*wk,ey-.14,q*ek),P(z*wk,hk-.18,0),P(z*wk,hk+sn*.7,0),P(z*wk,ey+sn,q*ek)],kr,lin,lw*.6);
  if(pr>lev)POPAL.push({u,g,x0:lev-6,x1:pr+6,y0:ver-8,y1:niz+6},...okna);u.ek=pr>0&&lev<W?[(Math.max(lev,0)+Math.min(pr,W))/2,ver,g]:null}
 const vOkno=id=>otkryt(UZ[ID],null,AD+'index.html?v='+id);
 return{vzyat,postavit,vOkno,ID}})();
