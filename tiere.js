// Tierbewohner: Bounty und Mimsi. Wird vor dem Hauptskript geladen.
const TIERE={
 bounty:{n:'Bounty',art:'Border Collie',v:1.75,lieb:['wood'],mag:['veg','brett'],liebT:'Stöckchen (Holz)',
  s:['Wuff! Ich habe heute schon dreimal die ganze Insel umrundet!','Soll ich etwas hüten? Schmetterlinge vielleicht?','Wirf ein Stöckchen! Bitte! Nur eins! Na gut, zwei!','Ich habe alle Steine gezählt. Dann bin ich umgefallen vor Glück.','Du riechst nach Abenteuer. Und ein bisschen nach Fisch.','Mimsi tut so, als würde sie mich nicht mögen. Ich weiß es besser.','Wenn du losläufst, laufe ich mit. Das ist ein Versprechen.'],
  nacht:'Ich passe nachts auf euch auf. Mit einem Auge. Das andere schläft.',lieblich:'EIN STÖCKCHEN! Das ist das beste Stöckchen der Welt!'},
 mimsi:{n:'Mimsi',art:'Schwarze Katze',v:1.05,lieb:['fish','f:'],mag:['berry'],liebT:'Fisch',
  s:['Mrau. Du darfst mich jetzt bewundern.','Ich habe nicht geschlafen. Ich habe mit geschlossenen Augen nachgedacht.','Dieser Sonnenfleck gehört mir. Der da drüben auch.','Bounty ist laut. Aber warm. Das ist praktisch.','Angelst du heute noch? Ich frage für eine Freundin.','Ich könnte helfen. Aber ich sehe dir lieber zu.','Eure Insel gefällt mir. Ich bleibe. Sag es nicht weiter.'],
  nacht:'Nachts leuchten meine Augen. Praktisch, wenn man Fische beobachtet.',lieblich:'Fisch. Für mich. Du bist also doch klug. Schnurr.'}};
Object.assign(TIERE,{
 jessie:{n:'Jessie',art:'Weißer Pudel',v:1.35,treu:.35,ruhe:.5,lieb:['berry'],mag:['bier','veg'],liebT:'Obst',
  s:['Oh, hallo! Sitzt meine Frisur? Sei ehrlich. Aber nett.','Ich habe heute schon zweimal meine Pompons gezählt. Alle da!','Der Wind hier ist eine Katastrophe für meine Locken.','Der Kleiderladen und ich, wir verstehen uns.','Man kann nie zu viele Schleifen besitzen.','Bounty ist süß. Aber hat er je einen Kamm gesehen?','Du siehst heute zauberhaft aus. Fast so wie ich.'],
  nacht:'Schönheitsschlaf ist kein Witz. Ich stehe trotzdem hier, deinetwegen.',lieblich:'Obst! Gut für den Glanz. Du hast Geschmack!'},
 wolke:{n:'Wolke',art:'Weißes Schaf',v:.95,treu:.2,ruhe:.8,lieb:['veg'],mag:['berry','brett'],liebT:'Möhren',
  s:['Mäh. Das heißt heute: Ich bin zufrieden.','Ich zähle abends Menschen, um einzuschlafen. Ihr seid nur zwei. Reicht mir.','Von oben sehe ich aus wie eine Wolke. Von unten auch.','Möhrenfelder schaue ich nur an. Ehrenwort.','Wenn es regnet, werde ich dreimal so groß.','Ich habe nachgedacht. Dann habe ich weitergekaut.','Ganz ruhig heute. Genau richtig.'],
  nacht:'Nachts bin ich gut zu sehen. Falls ihr eine Lampe braucht: mäh.',lieblich:'Eine Möhre. Eine ganze Möhre. Mäh ist gar kein Ausdruck.'},
 taro:{n:'Taro',art:'Shiba Inu',v:1.6,treu:.4,ruhe:.5,lieb:['fish','f:'],mag:['wood','brett'],liebT:'Fisch',
  s:['Ich komme, wenn ich will. Zufällig wollte ich gerade.','Dieser Weg wurde von mir geprüft. Note: ausreichend.','Ich habe nicht gebellt. Das war eine Meinung.','Mimsi und ich schweigen uns an. Wir sind beste Freunde.','Mein Schwanz ist nicht gekringelt. Er ist kunstvoll.','Heute bewache ich nichts. Das aber sehr gründlich.','Darfst du mich streicheln? Reich zuerst den Antrag ein.'],
  nacht:'Der Mond schuldet mir noch einen Knochen.',lieblich:'Fisch. Antrag auf Freundschaft: bewilligt.'},
 frida:{n:'Frida',art:'Ente',v:1.2,treu:.5,ruhe:.35,lieb:['berry'],mag:['veg','fish'],liebT:'Obst',
  s:['Quak! Ich wollte nur sagen: quak!','Regen? Das nennt ihr schlechtes Wetter? Ich nenne es Wellness!','Meine Gummistiefel sind nur Mode. Ich bin ja wasserdicht.','Ich schwimme schneller als ihr. Wollen wir wetten? Quak!','Heute watschle ich mal links herum um den Teich.','Habt ihr Brotkrumen? Ich frage nur. Ganz allgemein.','Tauchen ist einfach: Kopf runter, Popo hoch!'],
  nacht:'Nachts quake ich leiser. Quak. Siehst du?',lieblich:'Obst! Quak quak quak! Das heißt danke, danke, danke!'},
 orbit:{n:'Sir Orbit',art:'Vornehmer Außerirdischer',v:1.1,treu:.3,ruhe:.6,lieb:['bier'],mag:['ziegel','stone','berry'],liebT:'Inselbräu',
  s:['Guten Tag, verehrte Inselbewohner. Darf ich sagen, wie reizend Sie heute leuchten?','Auf meinem Planeten verbeugt man sich vor Bäumen. Ich halte daran fest.','Verzeihen Sie die Störung. Ich bewundere lediglich Ihre Laterne.','Ihre Gravitation ist ausgesprochen höflich. Man bleibt gern.','Ich habe drei Galaxien bereist. Nirgends war der Tee so nah am Meer.','Nach Ihnen. Nein, bitte, ich bestehe darauf.','Sollte ich je stören, genügt ein dezentes Räuspern.'],
  nacht:'Der helle Punkt dort oben? Meine Tante. Sie lässt herzlich grüßen.',lieblich:'Inselbräu! Sie sind zu gütig. Ich erhebe mein Glas auf Sie.'}});
Object.assign(TIERE.bounty,{treu:.6,ruhe:.45});Object.assign(TIERE.mimsi,{treu:.15,ruhe:.8});
// ---------- Wer wohnt wo: der Name steht am Haus ----------
const hausVon=id=>ix().haus[id];
const freieHaeuser=w=>w==null?ix().frei:ix().frei.filter(h=>weltY(+h.split('_')[1])===w);
let daT=0;const dabei=()=>ix().alle;
const vorHaus=id=>{const[x,y]=(hausVon(id)||'18_12').split('_').map(Number);return[x+1,y+2.45]};
function einziehen(id,h){if(hausVon(id)||!freieHaeuser().includes(h)||!darfHin(id,weltY(+h.split('_')[1])))return;const[x,y]=h.split('_').map(Number);alleFab(()=>setTile(x,y,{...tiles[h],o:0,b:id}));daT=0;{const s=stats[+mode];if(s){s.got['wo:'+id]=1;savePlayer(+mode)}}const t=tier[id];[t.x,t.z]=[x+1,y+2.45];t.go=null;t.wait=3;t.net=null;bringtMit(+mode,id,h);say('🏡 '+TIERE[id].n+' zieht ein! Sagt doch gleich Hallo.',4000);drawPanel()}
function umziehen(id,h){const alt=hausVon(id);if(!alt||!freieHaeuser().includes(h))return;const[x,y]=alt.split('_').map(Number),[u,v]=h.split('_').map(Number),{b,j,...r}=tiles[alt],w=weltY(y)===weltY(v);
 alleFab(()=>{setTile(x,y,r);setTile(u,v,{...tiles[h],o:0,b:id,...(w&&j?{j}:{})})});daT=0;const t=tier[id];[t.x,t.z]=[u+1,v+2.45];t.go=t.plan=null;t.wait=3;if(weltY(v))bringtMit(+mode,id,h);say('📦 '+TIERE[id].n+' zieht um: '+inselName(h)+'.',3500);drawPanel()}
function ausziehen(id){const h=hausVon(id);if(!h)return;const[x,y]=h.split('_').map(Number),{b,j,...r}=tiles[h];alleFab(()=>setTile(x,y,r));daT=0;say(TIERE[id].n+' packt die Koffer und kommt gern wieder zu Besuch.',3500);drawPanel()}
Object.assign(TIERE,ausSteckbrief());
for(const id in STAMM){const[pe,ho,st,rar,fr]=STAMM[id];Object.assign(TIERE[id],{pers:pe,hobby:ho,stil:st,rar,freund:fr,stamm:1})}
const HERZ=[10,30,60,100,160];
const fr=id=>sum('got','fr:'+id),herzen=id=>HERZ.filter(n=>fr(id)>=n).length;
const tier={};for(const id in TIERE)tier[id]={x:18,z:15,dx:0,dz:1,walk:0,wait:2,sit:0,go:null};
let tierMsg=0,tierSent=0,tierSatz='';
// Eine Person führt die Tiere, die andere sieht dieselben Bewegungen
const partnerDa=()=>mode&&remote[3-mode]&&Date.now()-remote[3-mode].seen<4000;
function tierPos(l){if(!Array.isArray(l))return;tierMsg=Date.now();l.slice(0,60).forEach(z=>{if(!Array.isArray(z)||!tier[z[0]])return;const q=z.slice(1);if(q.length===7&&q.every(Number.isFinite)){const t=tier[z[0]];t.net=q;if(Math.hypot(q[0]-t.x,q[1]-t.z)>4){t.x=q[0];t.z=q[1]}}})}
function tierStep(dt,draussenFrei){if(!mode)return;const free=(x,z)=>{const k=thing(Math.floor(x),Math.floor(z))?.k;return k!=='field'&&draussenFrei(x,z)};const folgt=partnerDa()&&+mode===2&&Date.now()-tierMsg<5000,ich=chars[+mode];
 for(const id of draussenTiere()){const t=tier[id],I=TIERE[id],spricht=panel==='tier'&&tab===id;
  {const hs=hausVon(id);if(t.haus!==hs){t.haus=hs;const v=vorHaus(id);t.x=v[0]+(Math.random()-.5)*.9;t.z=v[1]+Math.random()*.5;t.dx=0;t.dz=1;t.go=t.plan=t.net=null;t.walk=0;t.sit=0;t.wait=1+Math.random()*5}} // beim Laden und nach einem Umzug: vor der eigenen Haustür
  if(folgt){if(!t.net)continue;const[x,z,dx,dz,w,s,ak]=t.net,ex=x-t.x,ez=z-t.z,d=Math.hypot(ex,ez),k=Math.min(1,dt*(d>1?5:2.6));t.x+=ex*k;t.z+=ez*k;t.walk=w||d>.12?t.walk+dt*I.v*6:0;t.sit=s;t.akt=w?0:ak|0;if(d>.12){t.dx=ex/d;t.dz=ez/d}else{t.dx=dx;t.dz=dz}continue}
  if(!free(t.x,t.z)){ // zugebaut: nächster freier Platz
   let b=null;for(let r=1;r<14&&!b;r++)for(let a=0;a<12&&!b;a++){const x=t.x+Math.cos(a*.524)*r,z=t.z+Math.sin(a*.524)*r;if(free(x,z))b=[x,z]}if(b){t.x=b[0];t.z=b[1]}else[t.x,t.z]=vorHaus(id);t.go=null}
  if(spricht||t.halt>Date.now()){t.walk=0;t.go=t.plan=null;t.akt=0;t.wait=2;continue}
  if(t.go){const ex=t.go[0]-t.x,ez=t.go[1]-t.z,d=Math.hypot(ex,ez),s=I.v*dt;
   if(d<.15){if(t.plan){const q=t.plan;t.go=t.plan=null;t.walk=0;t.akt=q.akt;t.wait=q.d;t.sit=0;t.dx=q.dx;t.dz=q.dz;const f=q.zu&&tier[q.zu];if(f&&!f.go&&!(f.halt>Date.now())){f.akt=q.akt;f.wait=q.d;f.sit=0;f.dx=1;f.dz=.35}continue}t.go=null;t.wait=2+Math.random()*(2+I.ruhe*9);t.sit=Math.random()<I.ruhe?1:0;t.walk=0;continue}
   t.dx=ex/d;t.dz=ez/d;const nx=t.x+t.dx*s,nz=t.z+t.dz*s;if(free(nx+t.dx*.25,nz+t.dz*.25)){t.x=nx;t.z=nz;t.walk+=dt*I.v*6}else{t.go=t.plan=null;t.wait=.4;t.walk=0}}
  else{t.walk=0;t.wait-=dt;if(t.wait>0)continue;t.sit=0;t.akt=0;if(!t.gerade&&vorhaben(id,t,free)){t.gerade=1;continue}t.gerade=0;const px=ich.x/T,pz=ich.y/T,nah=!ich.room&&Math.hypot(px-t.x,pz-t.z);
   // Bounty läuft gern mit, Mimsi bleibt lieber für sich
   if(nah&&nah>1.6&&nah<11&&Math.random()<I.treu)t.go=[px+(Math.random()-.5)*2.4,pz+1+Math.random()];
   else{const hv=vorHaus(id);if(Math.hypot(hv[0]-t.x,hv[1]-t.z)>12&&Math.random()<.6){const w=Math.atan2(hv[1]-t.z,hv[0]-t.x)+(Math.random()-.5)*1.4;t.go=[t.x+Math.cos(w)*4,t.z+Math.sin(w)*4];continue}const a=Math.random()*6.283,r=1.5+Math.random()*4;t.go=[t.x+Math.cos(a)*r,t.z+Math.sin(a)*r]}}}
 if(partnerDa()&&!folgt&&Date.now()-tierSent>450){tierSent=Date.now();const f=v=>Math.round(v*100)/100;send('tiere',{l:draussenTiere().filter(id=>weltY(tier[id].z)===weltY(chars[3-mode].room?raumWelt(chars[3-mode].room)*60:chars[3-mode].y/T)).map(id=>[id,tier[id]]).map(([id,t])=>[id,f(t.x),f(t.z),f(t.dx),f(t.dz),t.walk>0?1:0,t.sit,t.akt|0])})}}
function tierNah(c){if(c.room)return null;const x=c.x/T+c.dx*.5,z=c.y/T+c.dy*.5;let b=null,m=.95;for(const id of draussenTiere()){const d=Math.hypot(tier[id].x-x,tier[id].z-z);if(d<m){m=d;b=id}}return b}
function anreden(id){const t=tier[id],c=chars[+mode],ex=c.x/T-t.x,ez=c.y/T-t.z,d=Math.hypot(ex,ez)||1;t.dx=ex/d;t.dz=ez/d;t.halt=Date.now()+4000;
 const I=TIERE[id];tierSatz=!fr(id)?'Hallo! Ich bin '+I.n+'. Ich wohne jetzt hier, wenn das für euch passt.':isNight()&&Math.random()<.3?I.nacht:satzVon(id);openPanel('tier',id)}
function mehrFr(p,id,n){const s=stats[p],a=herzen(id);alleFab(()=>{s.got['fr:'+id]=(s.got['fr:'+id]||0)+n;plusT=0});const b=herzen(id); if(b>a){{const g=herzGabe(id,b);g[1](s);mehrFr.g=g[0]}setTimeout(()=>say('💛 '+TIERE[id].n+' hat euch noch lieber und schenkt euch '+herzGabe(id,b)[0]+'!',5500),900)}}
function plaudern(p,id){const I=TIERE[id],s=stats[p];if(!count(p,'q'+id)){bump(p,'q'+id,1);mehrFr(p,id,3+(freundDa(id)?2:0));
  const f=HOBBY[I.hobby].gabe,k=f[1];s.got[k]=(s.got[k]||0)+f[2];savePlayer(p);tierSatz={a:'Vom Angeln übrig. Für dich: ',k:'Frisch aus meiner Küche: ',g:'Aus meinem Garten, nur für dich: ',m:'Ich habe Straßenmusik gemacht. Dein Anteil: '}[I.hobby]+f[0]+'!'}
 else tierSatz=satzVon(id);drawPanel()}
function schenken(p,id,k){const I=TIERE[id];if(count(p,'g'+id)||have(k)<1)return;const lieb=I.lieb.some(q=>q===k||(q==='f:'&&k.startsWith('f:')||q==='veg'&&k.startsWith('g_'))),mag=I.mag.includes(k)||k.startsWith('bl_')||k.startsWith('g_')&&I.mag.includes('veg');
 stats[p].spent[k]=(stats[p].spent[k]||0)+1;bump(p,'g'+id,1);mehrFr(p,id,lieb?7:mag?4:2);savePlayer(p);tierSatz=lieb?I.lieblich:mag?'Oh, das mag ich. Danke dir!':'Hm, interessant. Danke, ich hebe es auf.';drawPanel()}
function tierView(p){const id=tab,I=TIERE[id];if(!I)return[];const h=herzen(id),n=HERZ[h],src=window.tierBild?.(id),da=[...GOODS.map(([k,t])=>[k,t,have(k)>0?warenBild(k):'']),...FISH.filter(f=>have('f:'+f.id)>0).map(f=>['f:'+f.id,f.n,pic(f)])].filter(q=>have(q[0])>0);
 return[el('div',{className:'garderobe'},src?el('img',{className:'spiegel',src,alt:I.n}):'',el('div',{className:'schrank'},
  el('p',{className:'info'},el('b',{},I.n),' · '+I.art),steckbrief(id),el('div',{className:'sprech'},tierSatz),einladungBox(p,id),
  el('div',{className:'sterne'},'♥'.repeat(h)+'♡'.repeat(5-h)),el('small',{},n?'Noch '+(n-fr(id))+' Punkte bis zum nächsten Herz':'Beste Freunde!'),
  el('div',{className:'reihe'},el('button',{className:'p1',onclick:()=>plaudern(p,id)},'💬 Plaudern')),
  el('h3',{},'Etwas schenken'),count(p,'g'+id)?el('p',{className:'info'},'Heute hat '+I.n+' schon etwas von dir bekommen. Morgen wieder!'):da.length?el('div',{className:'faecher'},da.map(([k,t,i])=>fach(i,have(k),t,{onclick:()=>schenken(p,id,k)}))):el('p',{className:'info'},'Du hast gerade nichts zum Verschenken.')))]}
Object.assign(TITLE,{tier:'🐾 Tierbewohner'});
