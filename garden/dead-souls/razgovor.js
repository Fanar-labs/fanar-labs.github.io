const RZ=window.DANNYE&&DANNYE.r||{},RG={uzel:'dvor',nast:3,byl:[],spisok:0,beglye:0,cena:0,konec:0,gnat:0,epilog:0,list:0, on:0,zhdu:0,zovu:0,zanyat:'',zv:0,odin:0,iskT:0};
const RG_POLYA=['uzel','nast','byl','spisok','beglye','cena','konec','gnat','epilog','list'],rgSohr=()=>Object.fromEntries(RG_POLYA.map(k=>[k,RG[k]]));
const RM={x:183.9,z:-6.75},MST_X=[188.5,187.9,187.15,186.4,185.75],vKom=()=>gdeKom(K.x,K.z)=='kom',rgZhdat=()=>!RG.konec&&vKom();
const idiK=(d,potom)=>{const p=marshrut({x:PL.x,z:PL.z},d)||[0,d];PL.t=0;PL.posle=null;idiF(PL,p.slice(1),potom||null)},vstan=()=>{PL.licom=1;idiK({x:MST_X[RG.nast],z:-6.45})};
const pauza=(t,f)=>{PL.t=t;PL.posle=f};
const SHK=()=>VK.find(o=>o.id=='shkaf'),shkafDver=o=>{const s=SHK();if(s.ot_!=o){s.ot_=o;skripDveri(.03)}};
const EFF={
 domoj(){pauza(1.1,()=>{PL.st='domoj';const s=proekc(PL.x,PL.z).s;idiF(PL,[...(PL.x<150?poOsi(s,OSK):[]),...DVERI_.filter(q=>q.x>PL.x+.5)],vDom)})},
 radost(){PL.tabak=1;PL.rad=T0+1.6;vstan()},
 proshka(){PL.rad=T0+.8;PL.licom=0;idiK({x:181.45,z:-7.75},()=>{OKIMP[0]=1;for(let i=0;i<3;i++)setTimeout(()=>stuk(1150,.07,.07,'sine'),i*170);pozvat();pauza(.9,vstan)})},
 graf(){PL.licom=0;idiK({x:188.1,z:-9.25},()=>{shkafDver(true);pauza(1.4,()=>{PL.derzhit='graf';stuk(1900,.04,.3,'sine');vstan()})})},
 reestr(){PL.licom=0;idiK({x:188.1,z:-9.25},()=>{PL.derzhit=null;shkafDver(false);idiK({x:181.95,z:-9.4},()=>{PL.st='beret';pylTuchka(180.9,1.15,-9.4,20);shoroh(1500,.05,.7,.6);pauza(1.8,()=>{PL.st='razgovor';PL.derzhit='spisok';vstan()})})})},
 spisok(){PL.derzhit=null;RG.spisok=1;shoroh(2200,.06,.3,.6);vstan()},
 luch(){PL.luch=T0;vstan()},
 bumaga(){RG.list=1;PL.licom=0;const M=[[181.95,-9.4],[186.35,-11.75],[184.9,-8.6],[181.45,-7.75]];let i=0;const f=()=>{if(RG.list!=1||PL.gde!='kom')return;const [x,z]=M[i++%4];PL.st='razgovor';idiK({x,z},()=>{PL.st='beret';shoroh(1300,.03,.4,.6);pauza(1.5,f)})};f()},
 pishet(){RG.list=0;PL.licom=0;PL.st='razgovor';idiK({x:184.1,z:-11.9},()=>idiF(PL,[{x:183.5,z:-12.35}],()=>{PL.st='sidit';PL.ug=.6;for(let i=0;i<7;i++)setTimeout(()=>shoroh(2600,.03,.16,.8),i*420);pauza(3.4,()=>{PL.st='razgovor';idiF(PL,[{x:184.1,z:-11.9}],vstan)})}))},
 drozh(){PL.drozh=T0+9;vstan()},
 dengi(){PL.drozh=0;RG.zanyat='Он понёс деньги к бюро.';PL.derzhit='dengi';PL.licom=0;PL.v=1.15;idiK({x:181.95,z:-9.4},()=>{PL.st='beret';pauza(1.5,()=>{PL.st='razgovor';PL.derzhit=null;PL.v=2.5;RG.zanyat='';stuk(240,.06,.1);vstan()})})},
 konec(){RG.konec=1;RG.epilog=1;PL.derzhit=null;PL.v=2.5;PL.st='razgovor';vstan()},
};
const GOTOV={liker:()=>PL.derzhit=='graf',reestr:()=>PL.derzhit=='spisok'},ZHDI={liker:'Он пошёл к шкафу.',reestr:'Он роется в бумагах.'};


const skaz=q=>{let s='';for(const c of q)s+=c=='—'?'\n— ':(s&&!s.endsWith('— ')?' ':'')+c;s=s.replace(/[,;]$/,'').replace(/([,;])? … /g,' … ');return(/^[«—А-ЯЁ]/.test(s)?'':'…')+s+(/[.!?…»]$/.test(s)?'':'…')};
const chislit=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c,summa=()=>{const k=RG.beglye*RG.cena,r=k/100|0,q=k%100;return `${r} ${chislit(r,'рубль','рубля','рублей')}${q?` ${q} ${chislit(q,'копейка','копейки','копеек')}`:''}`};
function risRech(o,put,pro,knopki){AVTO=0;KOGDA=T0;const L=$('list'),el=(i,t)=>{$(i).textContent=t||'';$(i).hidden=!t};L.classList.add('rech');
 el('ty',o.ch&&'Ты: «'+skaz(o.ch)+'»');const gl_=o.p?'p':'a';el('slova',(o.p&&!/^—/.test(o.p[0])?'— ':'')+skaz(o[gl_]||['']));el('avt',o.p&&o.a?skaz(o.a):'');L.classList.toggle('avt-sverhu',!!o.av);
 const G=$('glava');G.hidden=false;G.textContent='глава '+RIM[(o.gl||6)-1];G.href='tekst/tom-1.html#r/'+put+'/'+gl_;el('pro',pro);
 const D=$('dela');D.replaceChildren();for(const [t,f] of knopki||[]){const b=h('button','',t);b.onclick=e=>{e.stopPropagation();zvukNado();f()};D.append(b)}D.hidden=!D.children.length;L.hidden=false;L.scrollTop=0;$('nachalo').classList.add('net');
 if(TUT==PL){PL.rot=T0+1.6;const l=Math.max(1.6,PL.gde=='kom'?K.x<MST_X[RG.nast]-1?Math.hypot(MST_X[RG.nast]-K.x,-6.45-K.z):len(K,PL):len(K,PL));nadoN=zazhim((GOR0-L.offsetTop*.55)/FO+((gdeKom(K.x,K.z)?1.62:2.05)-1.42)/l,-.1,.7)}}
const donyos=()=>{if(IMENA[PL.derzhit])KUCHA.push({v:PL.derzhit,bez:1});PL.derzhit=null;RG.zanyat=''};
function vBy(){const u=RZ[RG.uzel];if(!u)return[];if(RG.zanyat){RG.zhdu=2;return[]}const g=GOTOV[RG.uzel];if(g&&!g()){RG.zhdu=1;return[]}RG.zhdu=0;const o=u.var.map((x,n)=>[x,n]).filter(([x,n])=>!RG.byl.includes(RG.uzel+'/'+n)).map(([x,n])=>[x.t,()=>vybral(RG.uzel,n)]);if(RUKA&&vKom()&&!RG.spisok&&/^(nachat|dushi|sto|sluzhba|ubytok|izderzhki|podozrenie)$/.test(RG.uzel))o.push(['Подарить: '+IMENA[RUKA],podarit]);return o}
let POSL=null;
function pokazRech(o,put,pro){const k=vBy();POSL=[o,put,pro];risRech(o,put,[pro,RG.zhdu==2?RG.zanyat:RG.zhdu?ZHDI[RG.uzel]:''].filter(Boolean).join(' '),k)}
function vybral(uz,n){const x=RZ[uz].var[n],put=uz+'/'+(n+1),d=x.d||0,bylo=RG.nast;if(x.eff=='iskat')return iskat();if(!x.k)RG.byl.push(uz+'/'+n);RG.nast=zazhim(RG.nast+d,0,4);if(x.k)RG.uzel=x.k;if(x.cena){RG.cena=x.cena;RG.beglye=78}
 let pro=x.pro||'';if(d<0)pro+=(pro?' ':'')+(RG.nast==1?'Он уже у самой двери.':RG.nast?'Он отступил к двери.':'Он взялся за дверь.');else if(d>0&&RG.nast>bylo)pro+=(pro?' ':'')+'Он подошёл ближе.';if(x.cena)pro=`Ты отдал ${summa()} за ${RG.beglye} беглых.`;
 if(x.eff)EFF[x.eff]();else if(d&&PL.gde=='kom')vstan();sohranit();
 if(!RG.nast){RG.gnat=1;sohranit();return risRech(x,put,pro,[['Подождать, что он скажет',otkaz]])}
 if(x.eff=='domoj'){risRech(x,put,pro,[['Идти в дом',()=>kVeshchi('seni')]]);return}
 if(x.eff=='konec')return risRech(x,put,'Дело сделано.',[['Прочитать список',()=>{skryt();spisokOkno(1)}]]);
 pokazRech(x,put,pro)}
const otkaz=()=>{RG.gnat=2;risRech(RZ.otkaz,'otkaz/0','Разговор окончен.',[['Выйти',()=>$('vyjti').click()]])};
const kNemu=()=>{if(KARTA_ON())naKartu(false);skryt();RG.opyat=0;kVeshchi({id:'x',dver:DV[2],vpered:'kom'})};
function podarit(){const v=RUKA;RUKA=null;vRuke();PL.derzhit=v;RG.zanyat='Он понёс это в кучу.';PL.licom=0;idiK({x:186.35,z:-11.75},()=>{PL.st='beret';pauza(1,()=>{PL.st='razgovor';donyos();KUCHA[KUCHA.length-1].bez=0;pylTuchka(KU.x,.7,KU.z,9);sohranit();vstan()})});RG.podarili=1;pokazRech(RZ.podarok,'podarok/0','Так он принял подарок от дочери. Твой тоже взял, но добрее не стал.')}
function iskat(){RG.iskT=T0;skryt();K.vz=0}
function nashel(){RG.list=2;RG.uzel='nashel';PL.put=[];PL.potom=null;PL.st='razgovor';TUT=PL;nado=ugolDo(K,PL);RG.on=1;shoroh(2200,.06,.3,.6);vstan();pokazRech(RZ.nashel,'nashel/0','Лист у тебя.');sohranit()}

function zagovoril(){const d=PL.gde=='kom';TUT=PL;RG.on=1;PL.smotrit=0;if(!d){PL.st='stoit';PL.put=[];PL.potom=PL.posle=null;PL.t=0}else if(PL.st!='razgovor'){PL.st='razgovor';PL.v=2.5;if(/^dvor/.test(RG.uzel))RG.uzel='zdes';const e=!RG.gnat&&{liker:'graf',reestr:'reestr',bumaga:'bumaga'}[RG.uzel];if(e)EFF[e]();else vstan()}
 if(RG.gnat)return otkaz();pokazRech(RZ[RG.uzel],RG.uzel+'/0','')}
const rgMozhno=()=>!RG.konec&&(PL.gde=='kom'&&vKom()||PL.gde=='ulica'&&/^dvor/.test(RG.uzel));


function deloDt(dt){
 if(PL.gde=='kom'&&/^(zhdet|razgovor|beret|sidit)$/.test(PL.st)&&(PL.st!='beret'||RG.on||PL.licom)){if(!vKom()){RG.odin+=dt;if(RG.odin>3){RG.odin=0;RG.on=0;PL.licom=0;donyos();PL.v=2.3;PL.put=[];PL.potom=PL.posle=null;PL.t=0;if(RG.list==2){RG.list=0;RG.uzel='bumaga'}shkafDver(false);uhodit()}}else RG.odin=0;if(/^(zhdet|razgovor)$/.test(PL.st)&&!PL.put.length&&PL.t<=0)PL.ug=kUglu(PL.ug,ugolDo(PL,K),.12)}
 if(PL.st=='stoit'){PL.ug=kUglu(PL.ug,ugolDo(PL,K),.12);if(!RG.on&&PL.t<=0)obhod(-1)}
 if(rgZhdat()&&!RG.gnat&&PL.gde=='ulica'&&PL.st!='stoit'){RG.zv+=dt;if(RG.zv>4.5){RG.zv=0;PL.put=[];PL.potom=PL.posle=null;PL.t=0;vDom()}}else RG.zv=0;
 if(RG.zovu&&!PL.nes){RG.zovu=0;if(PL.gde=='kom'&&vKom())kVeshchi(PL)}
 if(kadrov%10)return;
 if(RG.on&&POSL&&(RG.zhdu==2?!RG.zanyat:RG.zhdu&&GOTOV[RG.uzel]?.()))pokazRech(...POSL);
 if(RG.uzel=='bumaga'&&RG.list==1&&RG.iskT&&T0-RG.iskT>24&&vKom()&&!RG.on&&!PUT&&!tyanu){RG.iskT=T0+60;TUT=null;risRech(RZ.podskazka,'podskazka/0','Это Мавра из-за двери. Посмотри на столе, где колпак.');AVTO=1}
 if(!gdeKom(K.x,K.z)&&svobodno()){if(RG.gnat){RG.gnat=0;RG.nast=2;RG.opyat=1;TUT=null;risRech(RZ.vygnal,'vygnal/0','Списка нет. Но можно войти ещё раз и попробовать иначе.',[['Войти ещё раз',kNemu]]);AVTO=1;sohranit()}else if(RG.epilog){RG.epilog=0;TUT=null;risRech(RZ.epilog,'epilog/0','Это он подумал, когда ты вышел.',[['Прочитать список',()=>{skryt();spisokOkno(1)}]]);AVTO=1;sohranit()}}
 const t=RG.konec?'Прочитай список':RG.gnat==2?'Разговор окончен, выйди':/^dvor/.test(RG.uzel)?(vKom()?PL.gde=='kom'?'Поговори с ключником':'Осмотрись, к тебе выйдут':'Спроси, где хозяин'):RG.uzel=='zdes'?(vKom()?PL.gde=='kom'?'Поговори с ключником':'Осмотрись, к тебе выйдут':'Иди в дом, в комнаты'):!vKom()?RG.opyat?'Войди ещё раз':'Вернись к хозяину':!RG.on&&rgMozhno()&&RG.uzel!='gde'&&!(RG.uzel=='bumaga'&&RG.list==1)?'Вернись к разговору':RZ[RG.uzel]?.delo||'';
 if($('delo-slova').textContent!=t)$('delo-slova').textContent=t;$('levo').classList.toggle('tiho',W<700&&(!!RG.on||!$('nachalo').classList.contains('net')));$('kn-spisok').hidden=!RG.spisok}
$('delo').onclick=()=>{zvukNado();if(RG.konec)return spisokOkno(1);if(RG.on)return;if(vKom()&&rgMozhno()&&!(RG.uzel=='bumaga'&&RG.list==1))return kVeshchi(PL);if(!vKom()&&!RG.gnat&&!/^dvor/.test(RG.uzel))return kNemu();TUT=null;risRech(RZ.cel,'cel/0','Ты Чичиков. Ты скупаешь умерших крестьян: по бумагам они живы до новой переписи. Хозяину они в убыток, он платит за них налог. Тебе нужен его список.')};


const IMENA_SP=[['grigorij-doezzhaj','Григорий Доезжай-не-доедешь'],['vsyakie','Парамонов, Пименов, Пантелеймонов']],BEG_SP=[['karyakin','Еремей Карякин'],['nikita-volokita','Никита Волокита'],['anton-volokita','Антон Волокита'],['popov','Попов, дворовый человек'],['abakum-fyrov','Абакум Фыров']];
function spisokOkno(v){const S=$('spisok');if(!v){S.hidden=true;H.focus({preventScroll:true});return}const st=([id,im])=>{const s=id=='vsyakie'?{c:skaz(RZ.vsyakie.p),gl:6,id:'r/vsyakie/0/p'}:cit(id),a=h('a','','глава '+RIM[s.gl-1]);a.href='tekst/tom-1.html#'+s.id;a.target='_blank';return h('details','',h('summary','',im),h('p','',(/^[«А-ЯЁ]/.test(s.c)?'':'…')+s.c+' ',a),...(id=='vsyakie'?[h('p','pro','Больше Гоголь о них не говорит.')]:[]))};
 const z=h('button','zakr','Закрыть');z.onclick=()=>spisokOkno(0);const T=h('p','nad',skaz(RZ['nad-spiskom'].p));const g=h('a','','глава VII');g.href='tekst/tom-1.html#r/nad-spiskom/0/p';g.target='_blank';
 S.replaceChildren(z,h('h2','','Список Плюшкина'),T,h('p','pro',g,' Так говорит Чичиков над купленными списками. Нажми на имя.'),h('h3','','Умершие: сто двадцать'),...IMENA_SP.map(st),h('p','pro','Остальных Гоголь по имени не называет.'),...(RG.beglye?[h('h3','','Беглые: семьдесят восемь'),...BEG_SP.map(st),h('p','pro',`Ты отдал за них ${summa()}. `+(RG.cena==32?'Ровно столько отдал и Чичиков у Гоголя.':'Чичиков у Гоголя отдал 24 рубля 96 копеек.'))]:RG.konec?[h('p','pro','Беглых ты не купил.')]:[]));
 if(RG.konec){const b=h('button','glav','Начать дело заново');b.onclick=()=>{skryt();Object.assign(RG,{uzel:vKom()?'zdes':'dvor',nast:3,byl:[],spisok:0,beglye:0,cena:0,konec:0,gnat:0,epilog:0,list:0});PL.tabak=0;sohranit();spisokOkno(0)};S.append(b)}
 S.hidden=false;S.scrollTop=0}
$('kn-spisok').onclick=()=>{zvukNado();spisokOkno($('spisok').hidden)};

vesh({id:'chetvertka',k:'kom',x:182.2,z:-6.45,fi:.5,r:.3,zap:12,dalshe:-1.2,pod:{x:183.5,z:-6.6},vzg:.8,ris(o,g){if(RG.list!=1)return;const c=Math.cos(.35),s=Math.sin(.35),P=(a,b)=>[o.x+a*c-b*s,.775,o.z+a*s+b*c];zal([P(-.1,-.15),P(.1,-.15),P(.1,.15),P(-.1,.15)],kr(hx('#FBF8EE'),g),kr(C.lin,g),tol(g))}});
