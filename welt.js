// Zwei Inseln auf einer Karte: oben die Hauptinsel mit Nebeninseln, unten die große Insel. Wird vor dem Hauptskript geladen.
const REG=[{x0:0,x1:62,y0:0,y1:47,n:'Hauptinsel'},{x0:0,x1:76,y0:48,y1:100,n:'Große Insel'}];
const weltY=y=>y>=48?1:0,regVon=y=>REG[weltY(y)];
const raumWelt=h=>{const[x,y]=h.split('_').map(Number);return x>89?(y===98?1:0):weltY(y)};
const meineWelt=()=>{const c=chars[+mode||1];return c.room?raumWelt(c.room):weltY(c.y/T)};
const gross=(x,y)=>{if(y<48)return false;const a=(x-36)/32,b=(y-74)/22.2;return a*a+b*b+(rnd(x,y)-.5)*.12<1};
const seen2=(x,y)=>{const n=(rnd(x,y)-.5)*.12,a=(x-20)/5,b=(y-66)/3.4,c=(x-51)/6,d=(y-85)/3;return a*a+b*b+n<1||c*c+d*d+n<1};
// Verzeichnis aller Häuser und Gebäude, neu erstellt, sobald sich ein Feld ändert
// das große Museum belegt 4x4 Felder, sonst ist es dasselbe Gebäude; mitteVon: Mitte eines Bauteils
const mk=k=>k==='museumg'?'museum':k,mitteVon=k=>k==='museumg'?[2,2]:[1,1];
let tilesV=0;const IX={v:-1};
function ix(){if(IX.v===tilesV&&daT)return IX;daT=1;IX.v=tilesV;IX.haus={};IX.alle=[];IX.k=[{},{}];IX.job=[{},{}];IX.frei=[];IX.mg=[];
 for(const h in tiles){const t=tiles[h],w=weltY(+h.slice(h.indexOf('_')+1));if(!BIG.includes(t.k))continue;IX.k[w][t.k]=h;if(mk(t.k)==='museum')IX.k[w].museum=IX.k[w].museumg=h;if(t.k==='museumg')IX.mg.push(h.split('_').map(Number));if(t.k!=='house')continue;if(TIERE[t.b]){IX.haus[t.b]=h;IX.alle.push(t.b);if(t.j)IX.job[w][t.j]=t.b}else if(!t.o)IX.frei.push(h)}return IX}
// ---------- Freischaltung und Überfahrt ----------
const grossFrei=()=>lvl()>=LEVELS.length&&Object.keys(AREAS).every(k=>gebiet[k]);
const STEGE=[{x0:2.2,x1:7.9,y0:19,y1:21,a:[],f:grossFrei,boot:-1},{x0:65.1,x1:70.8,y0:80,y1:82,a:[],f:grossFrei,boot:1}];
const anB=b=>!mode&&b===STEGE[0]||(!b.f||b.f())&&b.a.every(k=>gebiet[k]); // im Hauptmenü steht der Steg immer
const bootNah=c=>{if(c.room||c.swim)return null;const x=c.x/T,y=c.y/T;return STEGE.find(b=>anB(b)&&inB(b,x,y,.4)&&(b.boot<0?x<b.x0+1.7:x>b.x1-1.7))||null};
function reisen(p){const c=chars[p],b=bootNah(c);if(!b||c.leaving)return;const zu=STEGE[b===STEGE[0]?1:0];c.leaving=true;pick(p,0);$('fade').style.transitionDuration='.6s';$('fade').style.opacity=1;
 setTimeout(()=>{c.x=(zu.boot<0?zu.x0+1:zu.x1-1)*T;c.y=(zu.y0+1)*T;c.dx=-zu.boot;c.dy=0;c.leaving=false;sofort=1;const s=stats[p],neu=!s.got.boot;s.got.boot=(s.got.boot||0)+1;savePlayer(p);bar();setTimeout(()=>{$('fade').style.opacity=0;setTimeout(()=>$('fade').style.transitionDuration='',700)},500);
  say(zu===STEGE[1]?neu?'Willkommen auf der großen Insel! Baut zuerst ein Rathaus.':'Willkommen auf der großen Insel!':'Zurück auf der Hauptinsel.',4000)},750)}

// ---------- Rathaus der großen Insel ----------
const LEVELS2=[{n:'Siedlung',p:0},{n:'Städtchen',p:250,lohn:1500,f:'Stadtcafé, Gärtnerei und Museum'},{n:'Stadt',p:750,lohn:4000,f:'das Restaurant'},{n:'Großstadt',p:1500,lohn:8000,f:'die Musikbühne'},{n:'Inselparadies',p:2600,lohn:20000,f:'das goldene Denkmal'}];
const lvl2=()=>1+[2,3,4,5].filter(k=>sum('got','gs:'+k)>0).length;
const imEinsatz=()=>ix().alle.length,wohntGross=()=>ix().alle.filter(id=>weltY(+hausVon(id).split('_')[1])===1);
const gluecklich=()=>wohntGross().filter(id=>sum('got','hw:'+id)>0);
function worth2(){const n={};for(const h in tiles)if(weltY(+h.slice(h.indexOf('_')+1))){const k=tiles[h].k;n[k]=(n[k]||0)+1}const c=k=>n[k]||0,L=LADENK.filter(k=>c(k));
 return[['Bewohner auf der großen Insel',wohntGross().length*15,56*15],['Nach Wunsch eingerichtet',gluecklich().length*35,56*35],['Gebäude',Math.min(6,['rathaus','shop','boutique','fabrik','hotel','museum'].filter(k=>c(k)||k==='museum'&&c('museumg')).length)*30,180],['Ausgebaute Läden',L.reduce((a,k)=>a+ladenLvl(k)*25,0),LADENK.length*100],
  ['Ausstellungsstücke im Museum',Math.round(520*Math.sqrt(museumZahl()/MUSEUMMAX())),520],['Deko und Pflanzen',Math.min(300,(c('bench')+c('lamp')+c('flower')+c('fence')+c('deko')+c('dekob')+c('dekov')+c('dekog'))*3),300],['Wege und Stege',Math.min(120,c('path')+c('steg')+bodenZahl(1)),120]]}
const points2=()=>worth2().reduce((a,q)=>a+q[1],0);
function ascend2(p){const l=lvl2(),n=LEVELS2[l];if(!n||points2()<n.p)return;const s=stats[p];s.got['gs:'+(l+1)]=1;s.got.coin=(s.got.coin||0)+n.lohn;savePlayer(p);say('🎉 Eure große Insel ist jetzt: '+n.n+'! +'+n.lohn+' Perlen',6000);drawPanel();bar()}
function ratView2(p){const l=lvl2(),n=LEVELS2[l],P=points2();if(tab==='karte')return[islandMap()];
 if(tab==='ziel'){const alle=Object.keys(TIERE).length,z=imEinsatz(),g=gluecklich().length,fertig=z>=alle,geh=sum('got','ende')>0;
  return[el('p',{className:'info'},'Das große Ziel: Jeder Bewohner bekommt ein Zuhause. Es zählen alle Inseln.'),el('div',{className:'balken'},el('span',{style:'width:'+z/alle*100+'%'}),el('b',{},z+' von '+alle+' haben ein Zuhause')),
   el('div',{className:'balken',style:'margin-top:8px'},el('span',{style:'width:'+(wohntGross().length?g/wohntGross().length*100:0)+'%'}),el('b',{},g+' von '+wohntGross().length+' Häusern hier nach Wunsch eingerichtet')),
   row('🏆','Fest für die ganze Insel','Wenn alle '+alle+' ein Zuhause haben: 50 000 Perlen und ein goldenes Denkmal',geh?el('span',{className:'ok'},'✓ gefeiert'):el('button',{className:'p1',disabled:!fertig,onclick(){const s=stats[p];s.got.ende=1;s.got.coin=(s.got.coin||0)+50000;s.got['d:denkmal']=(s.got['d:denkmal']||0)+1;savePlayer(p);say('🎉🎉🎉 Alle haben ein Zuhause! Ihr habt es geschafft!',9000);drawPanel()}},'Feiern!')),
   el('h3',{},'Wer fehlt noch?'),el('p',{className:'info'},Object.keys(TIERE).filter(id=>!hausVon(id)).map(id=>kennt(id)?TIERE[id].n:'???').join(', ')||'Niemand mehr!')]}
 return[personalKopf('rathaus'),el('p',{className:'info'},'Eure große Insel ist: ',el('b',{},LEVELS2[l-1].n),n?'':' – die höchste Stufe!'),
  n?el('div',{className:'balken'},el('span',{style:'width:'+Math.min(100,P/n.p*100)+'%'}),el('b',{},P+' von '+n.p+' Punkten bis '+n.n)):el('p',{className:'info'},P+' Punkte'),
  n?row('🏅',n.n,'Schaltet '+n.f+' frei und bringt '+n.lohn+' Perlen',P>=n.p?el('button',{className:'p1',onclick:()=>ascend2(p)},'Aufsteigen!'):el('span',{className:'zu'},'noch '+(n.p-P)+' Punkte')):'',
  el('h3',{},'So setzen sich eure Punkte zusammen'),...worth2().map(([t,v,m])=>el('div',{className:'zeile'},el('span',{},t),el('b',{},v+' / '+m)))]}
// Hinweis im Rathaus der Hauptinsel
const bootZeile=()=>grossFrei()?row('⛵','Die große Insel','Am Steg links unten auf der Hauptinsel wartet ein Boot',el('span',{className:'ok'},'✓ offen')):row('⛵','Die große Insel','Ein Steg erscheint, sobald ihr Inselstadt seid und alle drei Gebiete habt',el('span',{className:'zu'},'Stufe '+lvl()+' von '+LEVELS.length+' · '+Object.keys(gebiet).length+' von 3 Gebieten'));

// ---------- Einrichtungswünsche auf der großen Insel ----------
const WMOEBEL=['regal','sofa','tisch','stuhl','lampe','teppich','deko','bild'],WEXTRA=['pflanze','aquarium','tv','kamin','wanne','herd','kuehl'];
const wuensche=id=>{const s=TIERE[id].stil,l=[...WMOEBEL],o=[];for(let i=0;i<2;i++)o.push(s+'_'+l.splice(dice(id+'w'+i,l.length),1)[0]);o.push(WEXTRA[dice(id+'extra',WEXTRA.length)]);return o};
const mitbringsel=id=>{const s=TIERE[id].stil,w=wuensche(id),h={a:s+'_stuhl',k:s+'_tisch',g:'pflanze',m:s+'_deko'}[TIERE[id].hobby];return w.includes(h)?[s+'_bett']:[s+'_bett',h]};
function wunschStand(h){const id=tiles[h]?.b,I=TIERE[id];if(!I)return null;const l=Object.values(eigen(h).items).map(v=>v.i),stil=l.filter(i=>itemOf(i).set===I.stil).length;
 const z=[...wuensche(id).map(i=>[itemOf(i).n,l.includes(i)]),['5 Möbel im Stil „'+STILE[I.stil]+'“ ('+Math.min(5,stil)+'/5)',stil>=5],['mindestens 9 Möbel ('+Math.min(9,l.length)+'/9)',l.length>=9]];return{id,z,fertig:z.every(q=>q[1])}}
function wunschCheck(p,h){if(!h||!weltY(+h.split('_')[1])||+h.split('_')[0]>89||kindOf(h)!=='house')return;const w=wunschStand(h);if(!w?.fertig||sum('got','hw:'+w.id))return;const s=stats[p],l=400+RAR[TIERE[w.id].rar].b*150;
 s.got['hw:'+w.id]=1;s.got.coin=(s.got.coin||0)+l;mehrFr(p,w.id,12);savePlayer(p);say('🏡 '+TIERE[w.id].n+' ist überglücklich mit dem Zuhause! +'+l+' Perlen',6000)}
const wunschListe=h=>{const w=wunschStand(h);if(!w)return'';return el('div',{},el('h3',{},'So wünscht '+TIERE[w.id].n+' sich das Zuhause'),...w.z.map(([t,ok])=>el('div',{className:'zeile'},el('span',{},(ok?'✅ ':'⬜ ')+t))),el('p',{className:'info'},sum('got','hw:'+w.id)?'Alle Wünsche waren schon einmal erfüllt. Danke!':'Alles erfüllt? Dann gibt es Perlen und viel Freundschaft. Der Rest ist euer Geschmack.'))};
function bringtMit(p,id,h){const s=stats[p];if(sum('got','mb:'+id)||Object.keys(eigen(h).items).length)return;s.got['mb:'+id]=1;const[b,x]=mitbringsel(id);setItem(h,'0_0'+(itemOf(b).e||''),{i:b,r:0});if(x)setItem(h,'5_0'+(itemOf(x).e||''),{i:x,r:0})}
const inselName=h=>weltY(+h.split('_')[1])?'große Insel':+h.split('_')[0]>38||+h.split('_')[1]>28?'Nebeninsel':'Hauptinsel';
