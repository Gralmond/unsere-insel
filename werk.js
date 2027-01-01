// Innenräume von Supermarkt und Rathaus, Ladenstufen, Fabrik mit Förderbändern. Wird vor dem Hauptskript geladen.
const kindOf=h=>raumNr(h)>=0?'gast':HALLE[h]?'halle':mk(tiles[h]?.k);

// ---------- Fest möblierte Räume ----------
const SHOPS=[{n:'Kiosk',ab:0,w:6,d:5,m:3,f:'3 Möbel pro Tag, Würmer, Bambusrute und Holz'},{n:'Dorfladen',ab:500,w:8,d:7,m:5,f:'5 Möbel pro Tag, Taucheranzug, Garnelen, Profirute und Stein'},
 {n:'Supermarkt',ab:2200,w:10,d:8,m:8,f:'8 Möbel pro Tag, Glitzerköder, Goldrute und Obst'},{n:'Kaufhaus',ab:6500,w:14,d:9,m:12,f:'12 Möbel pro Tag und ein Tagesangebot mit 30 % Rabatt'}];
const shopLvl=()=>SHOPS.filter(s=>sum('got','shop')>=s.ab).length;
const setz=l=>Object.fromEntries(l.map(([i,x,y,r=0])=>[x+'_'+y+(itemOf(i).e||''),{i,r}]));
const EINR=[
 [['angelregal',0,0],['obstkiste',2,0],['obstkiste',3,0],['podest',4,0],['kasse',4,2],['pflanze',0,4],['plakat',2,0],['plakat',3,0]],
 [['angelregal',0,0],['kuehlregal',2,0],['obstkiste',4,0],['obstkiste',5,0],['podest',6,0],['kasse',6,3],['ladenregal',1,2],['ladenregal',1,4],['pflanze',0,6],['pflanze',7,6],['plakat',2,0],['plakat',5,0]],
 [['angelregal',0,0],['kuehlregal',2,0],['kuehlregal',4,0],['obstkiste',6,0],['obstkiste',7,0],['podest',8,0],['ladenregal',1,2],['ladenregal',1,4],['ladenregal',4,2],['obstkiste',7,2],['obstkiste',8,2],['kasse',7,5],['pflanze',0,7],['pflanze',9,7],['plakat',3,0],['plakat',6,0],['plakat',7,0]],
 [['angelregal',0,0],['kuehlregal',2,0],['kuehlregal',4,0],['kuehlregal',6,0],['obstkiste',8,0],['obstkiste',9,0],['podest',10,0],['podest',12,0],['ladenregal',1,2],['ladenregal',1,4],['ladenregal',1,6],['ladenregal',4,2],['ladenregal',4,4],['ladenregal',8,2],['ladenregal',8,4],['obstkiste',12,2],['obstkiste',12,3],['kasse',11,5],['kasse',11,7],['pflanze',0,8],['pflanze',13,8],['plakat',3,0],['plakat',5,0],['plakat',8,0],['plakat',9,0]]];
const RATRAUM=[['laeufer',5,4],['tresen',4,2],['kartentisch',9,4],['aushang',1,3],['wohnamt',9,2],['rbank',1,6],['saeule',3,0],['saeule',8,0],['wappen',5,0],['wappen',6,0],['retro_regal',1,0],['retro_regal',2,0],['retro_regal',9,0],['retro_regal',10,0],['pflanze',0,0],['pflanze',11,0],['pflanze',0,7],['pflanze',11,7],['wald_bild',2,0],['strand_bild',9,0]];
const MODERAUM=[['kleiderstange',0,0],['kleiderstange',2,0],['hutregal',4,0],['brillentisch',6,0],['taschenwand',7,0],['puppe',9,0],['anprobe',0,2],['puppe',9,3],['kleiderstange',7,3],['kuschel_sofa',2,3],['modekasse',7,5],['pflanze',0,6],['pflanze',9,6],['kuschel_teppich',4,3],['kuschel_bild',2,0],['plakat',1,0]];
const feste={};
function festRoom(h){const k=kindOf(h);if(k==='house')return tiles[h].b?wohnung(h):null;if(LADEN[k])return ladenRaum(k);if(FREIZEIT[k])return freizeitRaum(k);if(k==='museum'||k==='halle')return museumRaum(h);if(k==='shop'){const l=shopLvl();return feste[l]=feste[l]||{cfg:{w:'laden',f:'ladenboden',lv:l},items:setz(EINR[l-1]),S:SHOPS[l-1]}}
 if(k==='hotel')return feste.hotel=feste.hotel||{cfg:{w:'hotel',f:'parkett'},items:setz(HOTELRAUM),S:{w:12,d:9}};
 if(k==='boutique')return feste.mode=feste.mode||{cfg:{w:'mode',f:'parkett'},items:setz(MODERAUM),S:{w:10,d:7}};
 if(k==='rathaus'&&planerDa(weltY(+h.split('_')[1])))return feste.rat2=feste.rat2||{cfg:{w:'rat',f:'parkett'},items:setz([...RATRAUM,['planertisch',9,6]]),S:{w:12,d:8}};
 if(k==='rathaus')return feste.rat=feste.rat||{cfg:{w:'rat',f:'parkett'},items:setz(RATRAUM),S:{w:12,d:8}};return null}
const FABRIK={w:15,d:15};
const XWALLS=[{id:'hotel',a:'#dfeaf7',b:'#c9dbf0',m:'streifen'},{id:'mode',a:'#fde4ec',b:'#f9d0de',m:'streifen'},{id:'laden',a:'#e3f5ec',b:'#c3e8d8',m:'streifen'},{id:'rat',a:'#efe6f7',b:'#ded0ee',m:'streifen'},{id:'werk',a:'#d8dfe4',b:'#c7d0d7',m:'fliesen'}],
 XFLOORS=[{id:'ladenboden',a:'#fbf6ea',b:'#e6dcc4',m:'fliesen'},{id:'parkett',a:'#c98f56',b:'#b0763f',m:'dielen'},{id:'beton',a:'#c5c9c6',b:'#b3b8b5',m:'fliesen'}];
// Wer drinnen steht, wenn der Laden wächst, landet vorn an der Tür
function shopPaid(p,l){const n=shopLvl();if(n<=l)return;const c=chars[p],h=c.room;if(h&&kindOf(h)==='shop'){c.x=SHOPS[n-1].w/2*T;c.y=(SHOPS[n-1].d-.9)*T}
 setTimeout(()=>say('🎉 Euer Laden ist jetzt ein '+SHOPS[n-1].n+'! Neu: '+SHOPS[n-1].f,7000),300)}
function shopKopf(){const l=shopLvl(),n=SHOPS[l],v=sum('got','shop');
 return el('div',{className:'balken',title:n?'Neu im '+n.n+': '+n.f:''},el('span',{style:'width:'+(n?Math.min(100,v/n.ab*100):100)+'%'}),el('b',{},n?SHOPS[l-1].n+' · noch '+(n.ab-v)+' Perlen einkaufen bis zum '+n.n:'Kaufhaus · größer geht es nicht'))}
const abLaden=l=>el('span',{className:'zu'},'ab '+SHOPS[l-1].n);

// ---------- Fabrik: Bauteile ----------
// Mengen pro Minute; Verarbeiter brauchen Zutaten vom Band
const MACH={
 baum:{n:'Baumschule',job:'Holzfäller',out:{wood:2},p:250},grube:{n:'Steinbruch',job:'Steinmetz',out:{stone:1},p:300},obst:{n:'Obstgarten',job:'Gärtner',out:{berry:1},p:300},beet:{n:'Gemüsebeet',job:'Gärtner',out:{veg:1},p:350},
 saege:{n:'Sägewerk',job:'Holzfäller',in:{wood:2},out:{brett:1},p:450},ziegelei:{n:'Ziegelei',job:'Steinmetz',in:{stone:2},out:{ziegel:1},p:500},brauerei:{n:'Brauerei',job:'Braumeister',in:{veg:2,berry:1},out:{bier:1},p:900}};
const XITEMS=[...[['band','Förderband',5],['weiche','Verteiler',40],['kiste','Lagerkiste',200]].map(([id,n,p])=>({id,n,w:1,d:1,e:'',p,f:1})),
 ...Object.entries(MACH).map(([id,m])=>({id,n:m.n,w:2,d:2,e:'',p:m.p,f:1})),
 {id:'kasse',n:'Kasse',w:2,d:1,open:['shop','sell'],h:'E: verkaufen'},{id:'angelregal',n:'Angelregal',w:2,d:1,open:['shop','buy'],h:'E: Angeln und Material'},{id:'podest',n:'Möbelecke',w:2,d:1,open:['shop','moebel'],h:'E: Möbel ansehen'},
 {id:'kleiderstange',n:'Kleiderstange',w:2,d:1,open:['mode','o'],h:'E: Kleidung ansehen'},{id:'hutregal',n:'Hutregal',w:2,d:1,open:['mode','t'],h:'E: Hüte ansehen'},{id:'brillentisch',n:'Brillentisch',w:1,d:1,open:['mode','g'],h:'E: Brillen ansehen'},{id:'taschenwand',n:'Rucksackwand',w:2,d:1,open:['mode','b'],h:'E: Für den Rücken'},
 {id:'anprobe',n:'Anprobe',w:1,d:1,open:['gard','stil'],h:'E: umziehen und stylen'},{id:'modekasse',n:'Kasse',w:2,d:1,open:['mode','o'],h:'E: einkaufen'},{id:'puppe',n:'Schaufensterpuppe',w:1,d:1},
 {id:'obstkiste',n:'Obstkiste',w:1,d:1},{id:'kuehlregal',n:'Kühlregal',w:2,d:1},{id:'ladenregal',n:'Ladenregal',w:2,d:1},{id:'plakat',n:'Plakat',w:1,d:1,e:'w'},
 {id:'tresen',n:'Empfang',w:4,d:1,open:['rat','stufe'],h:'E: Inselstufe'},{id:'kartentisch',n:'Kartentisch',w:2,d:2,open:['rat','karte'],h:'E: Karte und Gebiete'},{id:'wohnamt',n:'Wohnungsamt',w:2,d:1,open:['rat','bewohner'],h:'E: Wer zieht ein?'},{id:'aushang',n:'Aushang',w:2,d:1,open:['day'],h:'E: Tagesaufgaben'},
 {id:'rbank',n:'Bank',w:2,d:1,sit:.4,form:'sofa'},{id:'saeule',n:'Säule',w:1,d:1},{id:'wappen',n:'Wappen',w:1,d:1,e:'w'},{id:'laeufer',n:'Läufer',w:2,d:4,e:'r'}].map(i=>({e:'',pts:0,set:'fest',...i}));
Object.assign(START,{band:14,kiste:1,baum:1}); // Startpaket für die erste Fabrik
const WARE={wood:'Holz',stone:'Stein',berry:'Obst',veg:'Möhren',brett:'Bretter',ziegel:'Ziegel',bier:'Inselbräu'};
const KISTE=60,BANDMAX=6,DIR=[[0,1],[1,0],[0,-1],[-1,0]];
const inFab=()=>{const h=myRoom();return h&&kindOf(h)==='fabrik'?h:null};

// ---------- Fabrik: Warenfluss ----------
// Es gibt keine einzelnen Waren im Speicher. Aus dem Aufbau folgt, was pro Minute in jeder Kiste landet; daraus der Inhalt nach der Uhr.
const add=(o,g,n)=>{if(n>1e-9)o[g]=(o[g]||0)+n},total=o=>Object.values(o).reduce((a,b)=>a+b,0);
function flows(h){const R=roomOf(h);const bs=tempoSig();if(R.fl&&R.fl.v===R.v&&R.fl.b===bs)return R.fl;
 const o=occ(h,''),N={};for(const k in R.items){const v=R.items[k],it=itemOf(v.i),[x,y]=k.split('_').map(Number);if(it.f)N[k]={k,id:v.i,r:v.r|0,x,y,s:it.w,in:{},out:{},to:[]}}
 const L=Object.values(N),nimmt=(n,k,d)=>{const t=N[k];return t&&t!==n&&(t.id==='kiste'||MACH[t.id]?.in||((t.id==='band'||t.id==='weiche')&&t.r!==((d+2)&3)))},
  vor=(n,d)=>{for(let i=0;i<n.s;i++){const x=d===1?n.x+n.s:d===3?n.x-1:n.x+i,y=d===0?n.y+n.s:d===2?n.y-1:n.y+i,k=o[halbFeld(x,y)];if(nimmt(n,k,d))return{k,d}}};
 for(const n of L)if(n.id!=='kiste')n.to=(n.id==='weiche'?[n.r,(n.r+1)&3,(n.r+3)&3]:[n.r]).map(d=>vor(n,d)).filter(Boolean);
 const lauf=n=>{const m=MACH[n.id],q={};if(n.id==='kiste')return q;
  if(!m){const t=total(n.in),f=t>BANDMAX?BANDMAX/t:1;for(const g in n.in)add(q,g,n.in[g]*f);return q}
  let c=tempo(n.id);if(m.in)for(const g in m.in)c=Math.min(c,(n.in[g]||0)/m.in[g]);n.c=c;for(const g in m.out)add(q,g,m.out[g]*c);return q};
 for(let i=0;i<L.length+6;i++){let diff=0;const neu={};for(const n of L){const q=lauf(n);diff+=Math.abs(total(q)-total(n.out));for(const g in q)diff+=Math.abs(q[g]-(n.out[g]||0));n.out=q;for(const t of n.to)for(const g in q)add(neu[t.k]=neu[t.k]||{},g,q[g]/n.to.length)}
  for(const n of L)n.in=neu[n.k]||{};if(diff<1e-7)break}
 // Laufweg für die Anzeige: Eingangsrichtung und Entfernung vom Anfang
 for(const n of L)for(const t of n.to){const z=N[t.k];if(z.id==='band'&&(z.von==null||N[z.von].id!=='band'||t.d===z.r)){z.von=n.k;z.ed=t.d}}
 for(const n of L)if(n.id==='band'){let d=0,q=n;while(q.von!=null&&N[q.von].id==='band'&&d<230){q=N[q.von];d++}n.dist=d}
 return R.fl={v:R.v,b:bs,N,L}}
function inhalt(h,k,now=Date.now()){const v=roomOf(h).items[k],n=flows(h).N[k],r=total(n.in),c={...v.c},frei=Math.max(0,KISTE-total(c)),dt=r?Math.max(0,Math.min((now-(v.t||now))/6e4,frei/r)):0;
 for(const g in n.in)add(c,g,n.in[g]*dt);return c}
const kisten=h=>flows(h).L.filter(n=>n.id==='kiste');
const rund=c=>Object.fromEntries(Object.entries(c).map(([g,n])=>[g,Math.round(n*1000)/1000]).filter(q=>q[1]>0));
// Umbau: vorher festhalten, was bis jetzt in den Kisten liegt
function umbau(h,fn){const now=Date.now(),alt=Object.fromEntries(kisten(h).map(n=>[n.k,[JSON.stringify(rund(n.in)),inhalt(h,n.k,now)]]));fn();
 for(const n of kisten(h)){const a=alt[n.k];if(a&&a[0]!==JSON.stringify(rund(n.in))){const v=roomOf(h).items[n.k];setItem(h,n.k,{i:v.i,r:v.r,t:now,c:rund(a[1])})}}}
function leeren(h,p,nur){const now=Date.now(),s=stats[p],weg={};
 for(const n of kisten(h)){if(nur&&n.k!==nur)continue;const c=inhalt(h,n.k,now),v=roomOf(h).items[n.k];let was=0;for(const g in c){const z=Math.floor(c[g]+1e-6);if(z>0){was=1;add(weg,g,z);s.got['x'+g]=(s.got['x'+g]||0)+z;c[g]-=z}}
  if(was)setItem(h,n.k,{i:v.i,r:v.r,t:now,c:rund(c)})}
 const z=total(weg);if(z){s.got.fab=(s.got.fab||0)+z;jobWare(p,weg);savePlayer(p)}return weg}
const liste=c=>Object.entries(c).map(([g,n])=>Math.floor(n+1e-6)+' '+RES[g]).filter(t=>t[0]!=='0').join('  ');
function abholen(){const h=inFab();if(!h)return;const w=leeren(h,+mode);say(total(w)?'Abgeholt: '+liste(w):'Noch nichts fertig. Schaut später wieder vorbei!',2600);if(panel)drawPanel()}
function lage(h,n){const m=MACH[n.id];if(n.id==='kiste')return total(inhalt(h,n.k))>=KISTE-.01?'voll':'';if(!m)return'';
 if(m.in){const f=Object.keys(m.in).filter(g=>!(n.in[g]>0));if(f.length)return'es fehlt '+f.map(g=>WARE[g]).join(' und ')}return n.to.length?'':'vorn fehlt ein Förderband'}

// ---------- Fabrik: Bauen ----------
const frei1=(p,it)=>stock(it.id)>0||coins()>=it.p;
function zahle(p,it){const s=stats[p];if(stock(it.id)>0)s.spent['m:'+it.id]=(s.spent['m:'+it.id]||0)+1;else if(coins()>=it.p)s.spent.coin=(s.spent.coin||0)+it.p;else{say('Dafür fehlen euch Perlen: '+it.n+' kostet '+it.p+'.',2200);return false}savePlayer(p);return true}
const bandAt=(h,x,y)=>roomOf(h).items[x+'_'+y]?.i==='band';
function setzTeil(h,p,id,x,y,r){const it=itemOf(id),k=x+'_'+y;
 if(id==='band'&&bandAt(h,x,y)){if(roomOf(h).items[k].r!==r)umbau(h,()=>setItem(h,k,{i:id,r}));return true}
 if(!fits(h,it,x,y,r)){say('Hier passt es nicht hin.',1200);return false}if(!zahle(p,it))return false;
 umbau(h,()=>setItem(h,k,id==='kiste'?{i:id,r,t:Date.now(),c:{}}:{i:id,r}));return true}
function nimmTeil(h,p,k){const v=roomOf(h).items[k];if(!v)return;if(v.i==='kiste'){const w=leeren(h,p,k);if(total(w))say('Aus der Kiste: '+liste(w))}
 const s=stats[p];s.got['m:'+v.i]=(s.got['m:'+v.i]||0)+1;umbau(h,()=>setItem(h,k,null));savePlayer(p);return v}
function fabClick(h,p,m){deco.down=false;
 if(deco.rm){const k=itemAt(h,m);deco.down=true;if(k){nimmTeil(h,p,k);bar()}return}
 if(deco.id){if(!deco.cell)return;const{x,y}=deco.cell;if(setzTeil(h,p,deco.id,x,y,deco.r)){deco.down=deco.id==='band';deco.last=[x,y]}bar();return}
 const k=itemAt(h,m);if(k){const v=nimmTeil(h,p,k);deco.id=v.i;deco.r=v.r;decoMove(m);bar()}}
// mit gedrückter Maustaste: Bänder folgen der Bewegung, Abbauen räumt alles unter der Maus weg
function fabDrag(){const h=inFab(),p=+mode;if(!h||!deco?.down)return;
 if(deco.rm){if(deco.over){nimmTeil(h,p,deco.over);deco.over=null;bar()}return}
 if(deco.id!=='band'||!deco.cell||!deco.last)return;let[a,b]=deco.last,n=0;
 while((a!==deco.cell.x||b!==deco.cell.y)&&n++<20){const ex=deco.cell.x-a,ey=deco.cell.y-b,r=Math.abs(ex)>=Math.abs(ey)?(ex>0?1:3):(ey>0?0:2),x=a+DIR[r][0],y=b+DIR[r][1];
  if(bandAt(h,a,b))setzTeil(h,p,'band',a,b,r);if(!setzTeil(h,p,'band',x,y,r)){deco.down=false;break}a=x;b=y;deco.r=r}
 deco.last=[a,b];if(n)bar()}
function drehTeil(){const h=inFab();if(!h||!deco?.over)return;const k=deco.over,v=roomOf(h).items[k];if(v)umbau(h,()=>setItem(h,k,{...v,r:(v.r+1)&3}))}
function setRm(on){deco.rm=on;deco.id=null;deco.down=false;bar()}

// ---------- Leisten und Übersicht ----------
const knopf=(t,s,fn,on)=>el('button',{className:on?'p1':'',onclick(e){e.currentTarget.blur();fn()}},t,el('small',{},s));
const FABTEILE=()=>XITEMS.filter(i=>i.f);
function fabBar(){if(!deco)return[knopf('🔨 Bauen','Taste B',()=>setDeco(true)),knopf('🏭 Übersicht','Taste H',()=>openPanel('fab')),knopf('📦 Abholen','alle Kisten',abholen),...sozial(),knopf('🚪 Raus','oder zur Tür',()=>leaveHouse(+mode))];
 return[knopf('✅ Fertig','Esc',()=>setDeco(false)),knopf('🔄 Drehen','Taste R',turn),knopf('🧹 Abbauen','Taste X',()=>setRm(!deco.rm),deco.rm),
  ...FABTEILE().map(i=>{const n=stock(i.id);return el('button',{className:'mbt'+(deco.id===i.id?' p1':''),title:i.n+teilText(i),onclick(e){e.currentTarget.blur();deco.rm=false;hold(i.id)}},thumb(i.id),el('small',{},i.n),el('small',{className:n||coins()>=i.p?'':'rot'},n?'×'+n+' da':[i.p+' ',pearl()]))})]}
const mengen=o=>Object.entries(o).map(([g,n])=>n+' '+RES[g]).join(' + ');
const teilText=i=>{const m=MACH[i.id];return m?': '+(m.in?mengen(m.in)+' → ':'')+mengen(m.out)+' pro Minute':i.id==='weiche'?': teilt nach vorn, links und rechts auf':i.id==='kiste'?': sammelt '+KISTE+' Waren':''};
function fabView(){const h=inFab();if(!h)return[el('p',{className:'info'},'Geht zuerst in eine Fabrik.')];
 const F=flows(h),K=kisten(h),rein={},drin={};for(const n of K){for(const g in n.in)add(rein,g,n.in[g]);const c=inhalt(h,n.k);for(const g in c)add(drin,g,c[g])}
 const weh=F.L.map(n=>[n,lage(h,n)]).filter(q=>q[1]),dez=n=>(Math.round(n*10)/10).toLocaleString('de-AT'),r=total(rein);
 if(tab==='betrieb')return[...Object.entries(MACH).map(([id,m])=>row(thumb(id),m.n,m.job+' · '+(m.in?mengen(m.in)+' → ':'')+mengen(m.out)+' pro Minute'+(tempo(id)>1?' · +'+Math.round((tempo(id)-1)*100)+' % Tempo':''),el('span',{className:'geld'},m.p+' ',pearl())))];
 return[row('📦','In euren Kisten: '+Math.floor(total(drin)+1e-6)+' von '+K.length*KISTE,liste(drin)||'Noch leer',el('button',{className:'p1',onclick:abholen},'Alles abholen')),
  personalKopf('fabrik'),row('⏱️','Pro Minute',r?Object.entries(rein).map(([g,n])=>dez(n)+' '+RES[g]).join('  '):'Noch kommt nichts in einer Kiste an',''),
  el('p',{className:'info'},'Die Fabrik läuft weiter, auch wenn ihr nicht spielt, bis die Kisten voll sind.'),
  ...(weh.length?[el('h3',{},'Hier hakt es'),...weh.map(([n,t])=>row('❗',itemOf(n.id).n,t))]:[]),
  el('h3',{},'So baut ihr'),el('p',{className:'info'},'Betrieb aufstellen, vom gelben Pfeil aus ein Förderband ziehen (Maustaste gedrückt halten) und in eine Lagerkiste oder den nächsten Betrieb führen.')]}
Object.assign(TITLE,{fab:'🏭 Fabrik'});
// Hinweis für das, was vor der Figur steht
function dingHint(h,k){const v=roomOf(h).items[k],it=itemOf(v.i);if(it.h)return it.h;if(!it.f||v.i==='band'||v.i==='weiche')return'';const n=flows(h).N[k],l=lage(h,n);
 if(v.i==='kiste')return'E: Lagerkiste öffnen · '+Math.floor(total(inhalt(h,k))+1e-6)+' von '+KISTE;return it.n+(l?' · '+l:' · läuft')}
