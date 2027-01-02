// Gemeinsames und privates Inventar, Truhen und Lagerkisten. Wird vor dem Hauptskript geladen.
// Privates liegt in stats[p].pr; was dort liegt, zählt nicht zum gemeinsamen Vorrat.
const LKEY=/^(f:|b:|m:)?[a-z0-9_]{1,30}$/;
const saubereWare=c=>Object.fromEntries(Object.entries(c&&typeof c==='object'?c:{}).filter(([k,n])=>LKEY.test(k)&&infoVon(k)&&Number.isInteger(n)&&n>0&&n<1e6).slice(0,60));
const infoVon=k=>{const g=GOODS.find(q=>q[0]===k);if(g)return{n:g[1],i:()=>warenBild(k),a:/^(g_|bl_)/.test(k)?'garten':'vorrat'};const id=k.slice(2);
 if(k[0]==='f'){const f=fishOf(id);return f&&{n:f.n,i:()=>pic(f),a:'fisch'}}if(k[0]==='b'){const b=BAITS.find(q=>q.id===id&&q.p);return b&&{n:b.n,i:()=>b.i,a:'koeder'}}if(k[0]==='m'){const i=itemOf(id);return i&&(i.f||ITEMS.includes(i))?{n:i.n,i:()=>thumb(id),a:'moebel'}:null}return null};
const alleWaren=()=>alleWaren.l=alleWaren.l||[...GOODS.map(q=>q[0]),...FISH.map(f=>'f:'+f.id),...BAITS.filter(b=>b.p).map(b=>'b:'+b.id),...ITEMS.map(i=>'m:'+i.id),...XITEMS.filter(i=>i.f).map(i=>'m:'+i.id)];
const gemein=k=>k[0]==='m'&&k[1]===':'?stock(k.slice(2)):Math.max(0,have(k)),privat=(p,k)=>stats[p].pr?.[k]||0;
const nimmG=(p,k,n)=>{n=Math.min(n,gemein(k));if(n>0)stats[p].spent[k]=(stats[p].spent[k]||0)+n;return n},legG=(p,k,n)=>{if(n>0)stats[p].got['x'+k]=(stats[p].got['x'+k]||0)+n};
const nimmP=(p,k,n)=>{const s=stats[p],r=s.pr=s.pr||{};n=Math.min(n,r[k]||0);if(n>0&&!(r[k]-=n))delete r[k];return n},legP=(p,k,n)=>{const r=stats[p].pr=stats[p].pr||{};if(n>0)r[k]=(r[k]||0)+n};
// frisch Gesammeltes auf Wunsch gleich ins private Inventar
const neuesPrivat=(p,k,n)=>{if(stats[p].pz)legP(p,k,nimmG(p,k,n))};

// ---------- Behälter: Truhe im Haus, Truhe draußen, Lagerkiste in der Fabrik ----------
let kasten=null; // {h,k} im Raum oder {x,y} draußen
const kDing=()=>kasten&&(kasten.h?roomOf(kasten.h).items[kasten.k]:tiles[kasten.x+'_'+kasten.y]);
const istLager=()=>kDing()?.i==='kiste',istKasten=()=>{const d=kDing();return!!d&&(d.i==='truhe'||d.k==='truhe'||d.i==='kiste')};
const kInhalt=()=>{const d=kDing();if(!d)return{};if(istLager()){const c=inhalt(kasten.h,kasten.k);return Object.fromEntries(Object.entries(c).map(([g,n])=>[g,Math.floor(n+1e-6)]).filter(q=>q[1]>0))}return saubereWare(d.c)};
function kSetz(c){const d=kDing();if(!d)return;if(kasten.h)setItem(kasten.h,kasten.k,{...d,c});else setTile(kasten.x,kasten.y,{...d,c})}
function truheAuf(ref){kasten=ref;openPanel('truhe')}
function truheLeeren(p,c){const w=saubereWare(c);for(const k in w)legG(p,k,w[k]);return Object.keys(w).length}
let zielP=false; // Gegenseite der Truhe: gemeinsam oder privat
function ausKasten(p,k,n){const c=kInhalt();n=Math.min(n,c[k]||0);if(n<=0)return;
 if(istLager()){const d=kDing(),r=inhalt(kasten.h,kasten.k);r[k]-=n;setItem(kasten.h,kasten.k,{i:d.i,r:d.r,t:Date.now(),c:rund(r)});stats[p].got.fab=(stats[p].got.fab||0)+n;jobWare(p,{[k]:n})}
 else{if(!(c[k]-=n))delete c[k];kSetz(c)}
 zielP?legP(p,k,n):legG(p,k,n)}
function inKasten(p,k,n){if(istLager())return say('Lagerkisten füllt nur die Fabrik.',1500);const c=kInhalt();if(!c[k]&&Object.keys(c).length>=40)return say('Die Truhe ist voll. Mehr als 40 Sorten passen nicht hinein.',2000);
 n=zielP?nimmP(p,k,n):nimmG(p,k,n);if(n>0){c[k]=(c[k]||0)+n;kSetz(c)}}

// ---------- Fächer: Klick oder E ein Stück, Umschalt-Klick oder R alles ----------
let drueber=null;
const wFach=(k,n,fn)=>{const q=infoVon(k),e=fach(q.i(),n,q.n,{onclick:ev=>fn(ev.shiftKey?n:1)});e.onmouseenter=()=>drueber=alles=>fn(alles?1e9:1);e.title=q.n+' · Klick oder E: eins, Umschalt-Klick oder R: alle';return e};
function seite(titel,holt,fn,a){const l=alleWaren().filter(k=>(!a||a==='alles'||infoVon(k).a===a)&&holt(k)>0);return el('div',{className:'halb'},el('h3',{},titel),el('div',{className:'faecher'},leer(l.map(k=>wFach(k,holt(k),fn(k))),8)))}
const schieb=(p,fn)=>k=>n=>{fn(k,n);savePlayer(p);drawPanel()};
const TASTEN=()=>el('p',{className:'info'},'Klick oder ',el('kbd',{},padAn?padK(0):'E'),' verschiebt ein Stück, ',el('kbd',{},padAn?padK(3):'R'),padAn?' alle.':' oder Umschalt-Klick alle.');
function invZwei(p){const zu=stats[p].pz;
 if(tab==='fisch'&&fischZeig)return zeigView(p);return[tab==='fisch'?fischModus():'',el('div',{className:'kopfz'},TASTEN(),hilfeKnopf()),hilfe('Bauen, Werkbank und Aufträge nutzen das gemeinsame Inventar. Dein privates sieht und benutzt nur du.'),el('div',{className:'zwei'},seite('🏝️ Gemeinsam',gemein,schieb(p,(k,n)=>legP(p,k,nimmG(p,k,n))),tab),seite('🔒 Privat ('+chars[p].name+')',k=>privat(p,k),schieb(p,(k,n)=>legG(p,k,nimmP(p,k,n))),tab)),
  el('div',{className:'reihe'},el('span',{},'Neu Gesammeltes kommt in:'),...[[0,'🏝️ Gemeinsam'],[1,'🔒 Privat']].map(([v,t])=>el('button',{className:!!zu===!!v?'p1':'',onclick(){stats[p].pz=v;savePlayer(p);drawPanel()}},t)),el('span',{className:'nachrechts'}),
  tab==='koeder'||tab==='alles'?el('button',{onclick:()=>openPanel('bag')},'🎣 Köder und Rute wählen'):'',tab==='moebel'||tab==='alles'?el('button',{onclick:()=>openPanel('kat')},'📚 Möbelkatalog'):'',(tab==='moebel'||tab==='alles')&&myRoom()&&!festRoom(myRoom())?el('button',{onclick(){closePanel();setDeco(true)}},'🛋️ Hier einrichten'):'')]}
function truheView(p){if(!istKasten()){return[el('p',{className:'info'},'Diese Truhe steht nicht mehr hier.')]}
 const L=istLager(),c=kInhalt(),alles=()=>{for(const k in c)ausKasten(p,k,1e9);savePlayer(p);drawPanel()};
 return[TASTEN(),el('div',{className:'reihe'},el('span',{},'Rechte Seite:'),...[[false,'🏝️ Gemeinsam'],[true,'🔒 Privat']].map(([v,t])=>el('button',{className:zielP===v?'p1':'',onclick(){zielP=v;drawPanel()}},t)),el('button',{disabled:!Object.keys(c).length,onclick:alles},'Alles nehmen')),
  el('div',{className:'zwei'},seite(L?'📦 Lagerkiste · '+total(c)+' von '+KISTE:'🧰 Truhe',k=>c[k]||0,schieb(p,(k,n)=>ausKasten(p,k,n))),
   zielP?seite('🔒 Privat',k=>privat(p,k),schieb(p,(k,n)=>inKasten(p,k,n))):seite('🏝️ Gemeinsam',gemein,schieb(p,(k,n)=>inKasten(p,k,n)))),
  L?el('p',{className:'info'},'Die Fabrik füllt diese Kiste von selbst nach.'):'']}
// Privates im Laden verkaufen
function privatVerkauf(p){const l=[...GOODS.map(q=>[q[0],q[2]]),...FISH.map(f=>['f:'+f.id,f.p])].filter(q=>privat(p,q[0])>0);if(!l.length)return[];const h=hot();
 return[el('h3',{},'Aus deinem privaten Inventar'),...l.map(([k,c0])=>{const n=privat(p,k),q=infoVon(k),c=Math.round(c0*(h.includes(k)?2:1)*(k==='bier'?brauPreis(p):1)),los=m=>{const z=nimmP(p,k,m),s=stats[p],g=mitPlus('shop',z*c);s.got.coin=(s.got.coin||0)+g;s.got.sold=(s.got.sold||0)+g;bump(p,'sell',g);savePlayer(p);say('Verkauft: +'+g+' Perlen',1500);drawPanel()};
  return row(q.i(),[q.n+' × '+n,fehltM(k)],c+' Perlen pro Stück',el('button',{onclick:()=>los(1)},'1 verkaufen'),el('button',{className:'p1',onclick:()=>los(n)},'Alle +'+mitPlus('shop',n*c)+' ',pearl()))})]}
Object.assign(TITLE,{truhe:'🧰 Truhe'});
