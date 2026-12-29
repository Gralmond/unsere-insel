// Tierbewohner: Bounty und Mimsi. Wird vor dem Hauptskript geladen.
const TIERE={
 bounty:{n:'Bounty',art:'Border Collie',v:1.75,start:[15.5,16.5],lieb:['wood'],mag:['veg','brett'],liebT:'Stöckchen (Holz)',
  s:['Wuff! Ich habe heute schon dreimal die ganze Insel umrundet!','Soll ich etwas hüten? Schmetterlinge vielleicht?','Wirf ein Stöckchen! Bitte! Nur eins! Na gut, zwei!','Ich habe alle Steine gezählt. Dann bin ich umgefallen vor Glück.','Du riechst nach Abenteuer. Und ein bisschen nach Fisch.','Mimsi tut so, als würde sie mich nicht mögen. Ich weiß es besser.','Wenn du losläufst, laufe ich mit. Das ist ein Versprechen.'],
  nacht:'Ich passe nachts auf euch auf. Mit einem Auge. Das andere schläft.',lieblich:'EIN STÖCKCHEN! Das ist das beste Stöckchen der Welt!'},
 mimsi:{n:'Mimsi',art:'Schwarze Katze',v:1.05,start:[21.5,17.5],lieb:['fish','f:'],mag:['berry'],liebT:'Fisch',
  s:['Mrau. Du darfst mich jetzt bewundern.','Ich habe nicht geschlafen. Ich habe mit geschlossenen Augen nachgedacht.','Dieser Sonnenfleck gehört mir. Der da drüben auch.','Bounty ist laut. Aber warm. Das ist praktisch.','Angelst du heute noch? Ich frage für eine Freundin.','Ich könnte helfen. Aber ich sehe dir lieber zu.','Eure Insel gefällt mir. Ich bleibe. Sag es nicht weiter.'],
  nacht:'Nachts leuchten meine Augen. Praktisch, wenn man Fische beobachtet.',lieblich:'Fisch. Für mich. Du bist also doch klug. Schnurr.'}};
const HERZ=[10,30,60,100,160];
const HLOHN=[['80 Perlen',s=>s.got.coin=(s.got.coin||0)+80],['eine Muschellampe',s=>s.got['m:strand_lampe']=(s.got['m:strand_lampe']||0)+1],['300 Perlen',s=>s.got.coin=(s.got.coin||0)+300],['einen Teddybären',s=>s.got['m:kuschel_deko']=(s.got['m:kuschel_deko']||0)+1],['1000 Perlen',s=>s.got.coin=(s.got.coin||0)+1000]];
const fr=id=>sum('got','fr:'+id),herzen=id=>HERZ.filter(n=>fr(id)>=n).length;
const tier={};for(const id in TIERE)tier[id]={x:TIERE[id].start[0],z:TIERE[id].start[1],dx:0,dz:1,walk:0,wait:2,sit:0,go:null};
let tierMsg=0,tierSent=0,tierSatz='';
// Eine Person führt die Tiere, die andere sieht dieselben Bewegungen
const partnerDa=()=>mode&&remote[3-mode]&&Date.now()-remote[3-mode].seen<4000;
function tierPos(l){if(!Array.isArray(l))return;tierMsg=Date.now();Object.keys(TIERE).forEach((id,i)=>{const q=l[i];if(Array.isArray(q)&&q.length===6&&q.every(Number.isFinite)){const t=tier[id];t.net=q;if(Math.hypot(q[0]-t.x,q[1]-t.z)>4){t.x=q[0];t.z=q[1]}}})}
function tierStep(dt,free){if(!mode)return;const folgt=partnerDa()&&+mode===2&&Date.now()-tierMsg<5000,ich=chars[+mode];
 for(const id in tier){const t=tier[id],I=TIERE[id],spricht=panel==='tier'&&tab===id;
  if(folgt){if(!t.net)continue;const[x,z,dx,dz,w,s]=t.net,ex=x-t.x,ez=z-t.z,d=Math.hypot(ex,ez),k=Math.min(1,dt*(d>1?5:2.6));t.x+=ex*k;t.z+=ez*k;t.walk=w||d>.12?t.walk+dt*I.v*6:0;t.sit=s;if(d>.12){t.dx=ex/d;t.dz=ez/d}else{t.dx=dx;t.dz=dz}continue}
  if(!free(t.x,t.z)){ // zugebaut: nächster freier Platz
   let b=null;for(let r=1;r<14&&!b;r++)for(let a=0;a<12&&!b;a++){const x=t.x+Math.cos(a*.524)*r,z=t.z+Math.sin(a*.524)*r;if(free(x,z))b=[x,z]}if(b){t.x=b[0];t.z=b[1]}else[t.x,t.z]=I.start;t.go=null}
  if(spricht||t.halt>Date.now()){t.walk=0;t.go=null;t.wait=2;continue}
  if(t.go){const ex=t.go[0]-t.x,ez=t.go[1]-t.z,d=Math.hypot(ex,ez),s=I.v*dt;
   if(d<.15){t.go=null;t.wait=2+Math.random()*(id==='mimsi'?9:4);t.sit=Math.random()<(id==='mimsi'?.8:.45)?1:0;t.walk=0;continue}
   t.dx=ex/d;t.dz=ez/d;const nx=t.x+t.dx*s,nz=t.z+t.dz*s;if(free(nx+t.dx*.25,nz+t.dz*.25)){t.x=nx;t.z=nz;t.walk+=dt*I.v*6}else{t.go=null;t.wait=.4;t.walk=0}}
  else{t.walk=0;t.wait-=dt;if(t.wait>0)continue;t.sit=0;const px=ich.x/T,pz=ich.y/T,nah=!ich.room&&Math.hypot(px-t.x,pz-t.z);
   // Bounty läuft gern mit, Mimsi bleibt lieber für sich
   if(nah&&nah>1.6&&nah<11&&Math.random()<(id==='bounty'?.6:.15))t.go=[px+(Math.random()-.5)*2.4,pz+1+Math.random()];
   else{const a=Math.random()*6.283,r=1.5+Math.random()*4;t.go=[t.x+Math.cos(a)*r,t.z+Math.sin(a)*r]}}}
 if(partnerDa()&&!folgt&&Date.now()-tierSent>450){tierSent=Date.now();const f=v=>Math.round(v*100)/100;send('tiere',{l:Object.values(tier).map(t=>[f(t.x),f(t.z),f(t.dx),f(t.dz),t.walk>0?1:0,t.sit])})}}
function tierNah(c){if(c.room)return null;const x=c.x/T+c.dx*.5,z=c.y/T+c.dy*.5;let b=null,m=.95;for(const id in tier){const d=Math.hypot(tier[id].x-x,tier[id].z-z);if(d<m){m=d;b=id}}return b}
function anreden(id){const t=tier[id],c=chars[+mode],ex=c.x/T-t.x,ez=c.y/T-t.z,d=Math.hypot(ex,ez)||1;t.dx=ex/d;t.dz=ez/d;t.halt=Date.now()+4000;
 const I=TIERE[id];tierSatz=!fr(id)?'Hallo! Ich bin '+I.n+'. Ich wohne jetzt hier, wenn das für euch passt.':isNight()&&Math.random()<.3?I.nacht:I.s[Math.floor(Math.random()*I.s.length)];openPanel('tier',id)}
function mehrFr(p,id,n){const s=stats[p],a=herzen(id);s.got['fr:'+id]=(s.got['fr:'+id]||0)+n;const b=herzen(id);
 if(b>a&&!sum('got','fl:'+id+b)){s.got['fl:'+id+b]=1;HLOHN[b-1][1](s);setTimeout(()=>say('💛 '+TIERE[id].n+' hat euch noch lieber und schenkt euch '+HLOHN[b-1][0]+'!',5500),900)}}
function plaudern(p,id){const I=TIERE[id],s=stats[p];if(!count(p,'q'+id)){bump(p,'q'+id,1);mehrFr(p,id,3);
  const f=[['3 Holz','wood',3],['2 Steine','stone',2],['3 Obst','berry',3],['5 Würmer','b:wurm',5]][dice(today()+id+p,4)],k=f[1][1]===':'?f[1]:'x'+f[1];s.got[k]=(s.got[k]||0)+f[2];savePlayer(p);tierSatz='Schau, das habe ich heute für dich gefunden: '+f[0]+'!'}
 else{let n;do n=I.s[Math.floor(Math.random()*I.s.length)];while(n===tierSatz);tierSatz=n}drawPanel()}
function schenken(p,id,k){const I=TIERE[id];if(count(p,'g'+id)||have(k)<1)return;const lieb=I.lieb.some(q=>q===k||(q==='f:'&&k.startsWith('f:'))),mag=I.mag.includes(k);
 stats[p].spent[k]=(stats[p].spent[k]||0)+1;bump(p,'g'+id,1);mehrFr(p,id,lieb?7:mag?4:2);savePlayer(p);tierSatz=lieb?I.lieblich:mag?'Oh, das mag ich. Danke dir!':'Hm, interessant. Danke, ich hebe es auf.';drawPanel()}
function tierView(p){const id=tab,I=TIERE[id];if(!I)return[];const h=herzen(id),n=HERZ[h],src=window.tierBild?.(id),da=[...GOODS.map(([k,t])=>[k,t,RES[k]]),...FISH.map(f=>['f:'+f.id,f.n,pic(f)])].filter(q=>have(q[0])>0);
 return[el('div',{className:'garderobe'},src?el('img',{className:'spiegel',src,alt:I.n}):'',el('div',{className:'schrank'},
  el('p',{className:'info'},I.art+' · mag am liebsten '+I.liebT),el('div',{className:'sprech'},tierSatz),
  el('div',{className:'sterne'},'♥'.repeat(h)+'♡'.repeat(5-h)),el('small',{},n?'Noch '+(n-fr(id))+' Punkte bis zum nächsten Herz':'Beste Freunde!'),
  el('div',{className:'reihe'},el('button',{className:'p1',onclick:()=>plaudern(p,id)},'💬 Plaudern')),
  el('h3',{},'Etwas schenken'),count(p,'g'+id)?el('p',{className:'info'},'Heute hat '+I.n+' schon etwas von dir bekommen. Morgen wieder!'):da.length?el('div',{className:'faecher'},da.map(([k,t,i])=>fach(i,have(k),t,{onclick:()=>schenken(p,id,k)}))):el('p',{className:'info'},'Du hast gerade nichts zum Verschenken.')))]}
Object.assign(TITLE,{tier:'🐾 Tierbewohner'});
