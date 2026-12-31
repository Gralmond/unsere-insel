// Briefe und kleine Geschenke füreinander, auch wenn der andere gerade nicht spielt. Wird vor dem Hauptskript geladen.
// Jeder Brief ist ein eigener Eintrag im Raum POST: Feld „Absender_Nummer“ → {s Text, a Anrede-Papier, d Zeit, k Ware, n Anzahl, o Versteck, g gelesen}
const POST='99_0',BRIEFMAX=60,PAPIER=[['Creme','#fff7e3','#8a6a3a','🌼'],['Rosa','#ffe6ee','#a8486a','💗'],['Himmel','#e3f3ff','#2f6a94','☁️'],['Minze','#e4f7e8','#2f7a52','🍀'],['Lavendel','#efe8ff','#6a4aa0','🪻'],['Sternennacht','#27305c','#ffe9a8','⭐']];
// Andenken gibt es nur als Geschenk
const ANDENKEN=[['rosen','Rosenstrauß',90],['plueschbaer','Plüschbär mit Herz',160],['schneekugel','Schneekugel',220,{tut:'schnee',h:'E: schütteln'}],['pralinen','Pralinenschachtel',70,{tut:'praline',h:'E: naschen'}],['spieluhr','Spieluhr',260,{ton:'spieluhr',h:'E: aufziehen'}],['herzkissen','Herzkissen',110]];
for(const[id,n,p,o]of ANDENKEN)ITEMS.push({id,n,set:'andenken',form:id,w:1,d:1,e:'',p:0,gp:p,c:null,pts:Math.round(p/8),...o});
Object.assign(STUT,{schnee:()=>['❄️ Es schneit über einer winzigen Insel. Zwei kleine Figuren halten sich an den Händen.','❄️ Schüttel, schüttel … jetzt schneit es Glitzer.'][Math.floor(Math.random()*2)],praline:()=>['🍫 Nougat! Die beste.','🍫 Marzipan. Auch gut.','🍫 Leer? Nein, da ist noch eine zweite Lage!'][Math.floor(Math.random()*3)]});
const andenken=id=>ITEMS.find(i=>i.id===id&&i.gp);
STADT.briefkasten.open=['post'];STADT.briefkasten.h='E: Post öffnen';
// nur saubere Einträge übernehmen, sie kommen vom Server
function briefGueltig(d){if(!d||typeof d!=='object'||!Number.isFinite(d.d))return null;const o=Array.isArray(d.o)&&[d.o[1],d.o[2]].every(Number.isFinite)&&(!d.o[0]||/^\d{1,3}_\d{1,2}$/.test(d.o[0]))?[d.o[0]||'',d.o[1],d.o[2]]:null,k=typeof d.k==='string'&&LKEY.test(d.k)&&infoVon(d.k)?d.k:'';
 return{s:String(d.s||'').slice(0,400),a:PAPIER[d.a]?d.a:0,d:d.d,...(k?{k,n:Math.max(1,Math.min(999,d.n|0))}:{}),...(o?{o}:{}),...(d.g?{g:1}:{})}}
const briefe=()=>Object.entries(rooms[POST]?.items||{}).map(([k,b])=>({key:k,von:+k[0],...b})).sort((a,b)=>b.d-a.d);
const anMich=()=>briefe().filter(b=>b.von===3-+mode),neuePost=()=>mode?anMich().filter(b=>!b.g):[];
const briefDatum=d=>new Date(d).toLocaleDateString('de-AT',{day:'numeric',month:'long'})+', '+new Date(d).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
const geschenkText=b=>{const q=infoVon(b.k);return(b.n>1?b.n+' × ':'')+q.n};

// ---------- Schreiben ----------
const leerBrief=()=>({s:'',a:1,k:'',n:1,o:0});let entwurf=leerBrief(),briefAuf='';
const SAETZE=['Ich denk an dich.','Hab dich lieb! 💛','Schau mal, was ich für dich habe!','Wartest du heute Abend auf mich?','Du fehlst mir auf der Insel.','Gute Nacht, schlaf schön. 🌙','Danke für den schönen Tag!'];
function briefSenden(p){const b=entwurf,s=b.s.trim(),I=eigen(POST).items,A=b.k&&b.k[0]==='m'&&andenken(b.k.slice(2)),c=chars[p];if(!s&&!b.k)return say('Schreib etwas oder leg ein Geschenk dazu.',2000);
 let nr=-1;for(let i=0;i<BRIEFMAX&&nr<0;i++)if(!I[p+'_'+i])nr=i;if(nr<0){const alt=briefe().filter(q=>q.von===p&&q.g).pop();if(!alt)return say('Es warten schon '+BRIEFMAX+' ungelesene Briefe. Lass '+chars[3-p].name+' erst lesen.',3500);nr=+alt.key.split('_')[1]}
 if(b.o&&(c.swim||c.leaving))return say('Zum Verstecken musst du an Land stehen.',2000);
 let n=0;if(b.k){if(A){if(coins()<A.gp)return say('Dafür habt ihr noch nicht genug Perlen.',2000);stats[p].spent.coin=(stats[p].spent.coin||0)+A.gp;n=1}else{n=nimmG(p,b.k,b.n);if(n<1)return say('Davon ist nichts mehr da.',1800)}savePlayer(p)}
 setItem(POST,p+'_'+nr,briefGueltig({s,a:b.a,d:Date.now(),...(n?{k:b.k,n}:{}),...(b.o?{o:[c.room||'',+(c.x/T).toFixed(1),+(c.y/T).toFixed(1)]}:{})}));
 entwurf=leerBrief();tab='aus';klangSpiel('ping');say(b.o?'🙈 Versteckt! '+chars[3-p].name+' bekommt einen Hinweis und darf suchen.':'💌 Abgeschickt! '+chars[3-p].name+(partnerDa()?' hat jetzt Post.':' findet ihn beim nächsten Spielen.'),4000);drawPanel()}
// ---------- Öffnen: Geschenke wandern sofort zum Empfänger, Möbel zum Einrichten ins gemeinsame Lager ----------
function briefOeffnen(p,key){const b=rooms[POST]?.items[key];if(!b||+key[0]===p)return;briefAuf=key;if(!b.g){const{o,...r}=b;setItem(POST,key,{...r,g:1});if(b.k){b.k[0]==='m'?getItem(p,itemOf(b.k.slice(2))):legP(p,b.k,b.n);savePlayer(p);klangSpiel('sieg')}else klangSpiel('ping')}if(panel==='post'){tab='ein';drawPanel()}else openPanel('post','ein')}
function briefZurueck(p,key){const b=rooms[POST]?.items[key];if(!b||b.g||+key[0]!==p)return;setItem(POST,key,null);if(b.k){const A=b.k[0]==='m'&&andenken(b.k.slice(2));if(A)stats[p].got.coin=(stats[p].got.coin||0)+A.gp;else legG(p,b.k,b.n);savePlayer(p)}entwurf={s:b.s,a:b.a,k:'',n:1,o:0};say('Zurückgeholt. Den Text findest du unter „Schreiben“.',3000);drawPanel()}
const ortText=o=>o[0]?(raumNr(o[0])>=0?'in einem Hotelzimmer':/house/.test(kindOf(o[0])||'')?'in einem Haus: '+wohntIn(tiles[o[0]]):'in einem Gebäude ('+(raumWelt(o[0])?'große Insel':'Hauptinsel')+')'):'draußen auf der '+(weltY(o[2])?'großen Insel':o[1]>38||o[2]>28?'Nebeninsel':'Hauptinsel');
const briefBlatt=(b,an)=>{const P=PAPIER[b.a];return el('div',{className:'brief',style:`--bp:${P[1]};--bt:${P[2]}`},el('span',{className:'bmarke'},P[3]),el('b',{},'Für '+chars[an].name),b.s?el('p',{},b.s):'',el('i',{},'Von '+chars[3-an].name))};
function postView(p){const F=chars[3-p].name,B=briefe();
 if(tab==='neu'){const b=entwurf,A=b.k&&b.k[0]==='m'&&andenken(b.k.slice(2)),P=PAPIER[b.a],ta=el('textarea',{maxLength:400,rows:5,value:b.s,placeholder:'Liebe Grüße an '+F+' …',oninput(){b.s=ta.value;zahl.textContent=b.s.length+' / 400'}}),zahl=el('small',{},b.s.length+' / 400');ta.id='briefI';
  const waehl=(k,i,n,t)=>fach(i,n,t,{on:b.k===k,onclick(){b.k=b.k===k?'':k;b.n=1;drawPanel()}}),L=alleWaren().filter(k=>gemein(k)>0),max=b.k&&!A?Math.min(99,gemein(b.k)):1;
  return[el('div',{className:'brief',style:`--bp:${P[1]};--bt:${P[2]}`},el('span',{className:'bmarke'},P[3]),el('b',{},'Für '+F),ta,zahl),
   el('div',{className:'reihe'},PAPIER.map((q,i)=>el('button',{className:i===b.a?'p1':'',onclick(){b.a=i;drawPanel()}},q[3]+' '+q[0]))),
   el('div',{className:'reihe saetze'},SAETZE.map(t=>el('button',{onclick(){b.s=(b.s?b.s.trim()+' ':'')+t;b.s=b.s.slice(0,400);drawPanel()}},t))),
   el('h3',{},'🎁 Etwas dazulegen'),b.k?row(infoVon(b.k).i(),(b.n>1?b.n+' × ':'')+infoVon(b.k).n,A?'Kostet '+A.gp+' Perlen':'Aus eurem Lager, danach gehört es '+F,...(max>1?[el('button',{onclick(){b.n=Math.max(1,b.n-1);drawPanel()}},'−'),el('button',{onclick(){b.n=Math.min(max,b.n+1);drawPanel()}},'+'),el('button',{onclick(){b.n=Math.min(max,b.n+10);drawPanel()}},'+10')]:[]),el('button',{onclick(){b.k='';drawPanel()}},'Entfernen')):el('p',{className:'info'},'Such dir etwas aus, oder schick nur den Brief.'),
   el('div',{className:'reihe mitte'},el('button',{className:b.o?'':'p1',onclick(){b.o=0;drawPanel()}},'📮 In den Briefkasten'),el('button',{className:b.o?'p1':'',onclick(){b.o=1;drawPanel()}},'🙈 Hier verstecken, wo ich stehe')),
   el('button',{className:'gross',onclick:()=>briefSenden(p)},'💌 Abschicken'),
   el('h3',{},'Kleine Andenken (gibt es nur als Geschenk)'),el('div',{className:'faecher'},ANDENKEN.map(([id,n,c])=>waehl('m:'+id,thumb(id),c+' P',n))),
   el('h3',{},'Aus dem gemeinsamen Lager'),el('div',{className:'faecher'},leer(L.map(k=>waehl(k,infoVon(k).i(),gemein(k),infoVon(k).n)),8))]}
 if(tab==='aus'){const l=B.filter(b=>b.von===p);return l.length?l.map(b=>row(b.k?'🎁':'✉️',b.s?b.s.slice(0,60)+(b.s.length>60?' …':''):geschenkText(b),briefDatum(b.d)+(b.k&&b.s?' · '+geschenkText(b):'')+(b.o?' · versteckt '+ortText(b.o):''),b.g?el('span',{className:'ok'},'✓ gelesen'):el('button',{onclick:()=>briefZurueck(p,b.key)},'Zurückholen'))):[el('p',{className:'info'},'Du hast '+F+' noch keinen Brief geschrieben.'),el('button',{className:'gross',onclick(){tab='neu';drawPanel()}},'✏️ Ersten Brief schreiben')]}
 const l=B.filter(b=>b.von!==p),auf=l.find(b=>b.key===briefAuf&&b.g);
 if(auf)return[briefBlatt(auf,p),auf.k?row(infoVon(auf.k).i(),'🎁 '+geschenkText(auf),auf.k[0]==='m'?'Steht beim Einrichten bereit (im Haus Taste B).':'Liegt in deinem privaten Inventar.'):'',el('p',{className:'info'},briefDatum(auf.d)),el('div',{className:'reihe mitte'},el('button',{onclick(){briefAuf='';drawPanel()}},'← Alle Briefe'),el('button',{className:'p1',onclick(){briefAuf='';tab='neu';drawPanel()}},'✏️ Antworten'))];
 if(!l.length)return[el('p',{className:'info'},'Noch keine Post von '+F+'. Schreib doch den ersten Brief!'),el('button',{className:'gross',onclick(){tab='neu';drawPanel()}},'✏️ Brief schreiben')];
 return l.map(b=>b.g?row(PAPIER[b.a][3],b.s?b.s.slice(0,60)+(b.s.length>60?' …':''):'🎁 '+geschenkText(b),briefDatum(b.d)+(b.k&&b.s?' · 🎁 '+geschenkText(b):''),el('button',{onclick(){briefAuf=b.key;drawPanel()}},'Lesen')):b.o?row('🙈','Ein versteckter Brief!','Er liegt '+ortText(b.o)+'. Such das Glitzern!',el('span',{className:'geld'},'suchen')):row('💌','Neuer Brief'+(b.k?' mit Geschenk':''),briefDatum(b.d),el('button',{className:'p1',onclick:()=>briefOeffnen(p,b.key)},'Öffnen')))}
Object.assign(TITLE,{post:'💌 Post'});LVIEW.post=postView;LTABS.post=[['ein','Bekommen'],['neu','✏️ Schreiben'],['aus','Geschrieben']];
// ---------- Versteckte Briefe in der Welt ----------
const versteckt=()=>rooms[POST]?briefe().filter(b=>b.o&&!b.g):[];
const postNah=c=>{if(!mode||c!==chars[+mode]||c.tool||c.sit||c.swim)return null;return versteckt().find(b=>b.von!==+mode&&b.o[0]===(c.room||'')&&Math.hypot(b.o[1]-c.x/T,b.o[2]-c.y/T)<1.1)||null};
// Knopf oben und Meldung, sobald neue Post da ist
let postAlt=null,postMein=null;
function postTakt(){const p=+mode;if(!p||!ready)return;const l=neuePost(),k=l.map(b=>b.key+b.d),B=$('postB'),t='💌'+(l.length?' '+l.length:'');if(B&&B.textContent!==t){B.textContent=t;B.classList.toggle('neuda',l.length>0)}
 const offen=briefe().filter(b=>b.von===p&&!b.g).map(b=>b.key+b.d),da=new Set(briefe().filter(b=>b.von===p).map(b=>b.key+b.d));
 if(postMein&&postMein.some(q=>!offen.includes(q)&&da.has(q)))say('💛 '+chars[3-p].name+' hat deinen Brief gelesen.',4000);postMein=offen;
 const neu=k.filter(q=>!postAlt?.includes(q));if(neu.length&&!(SP&&window.mini3d?.an())){const erst=!postAlt,v=l.some(b=>b.o&&neu.includes(b.key+b.d));setTimeout(()=>say(v?'🙈 '+chars[3-p].name+' hat etwas für dich versteckt! Einen Hinweis gibt es oben bei 💌.':'💌 Du hast Post von '+chars[3-p].name+'! Öffne sie oben mit 💌 oder Taste O.',7000),erst?4000:300);if(!erst)klangSpiel('ping')}postAlt=k}
setInterval(postTakt,1000);
