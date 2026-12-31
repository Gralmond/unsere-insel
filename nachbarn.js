// Leben der Bewohner: Bewerbungen, Freundschaften, Wohnungen, Tätigkeiten und Album. Wird vor dem Hauptskript geladen.
const bekannt=id=>!!(TIERE[id].stamm||herzen(id)>0||sum('got','wo:'+id)>0);
const freundDa=id=>{const f=TIERE[id].freund;return f&&hausVon(f)?f:null};
const bonusVon=(id,k)=>ARBEIT[k].g(herzen(id))+RAR[TIERE[id].rar].b+(freundDa(id)?2:0);
// gewichtete, für beide gleiche Auswahl
function ziehe(l,keim){const ges=l.reduce((a,id)=>a+(RAR[TIERE[id]?.rar||1].w),0);let z=dice(keim,1e6)/1e6*ges;for(const id of l)if((z-=RAR[TIERE[id]?.rar||1].w)<0)return id;return l[l.length-1]}
function bewerber(n=nachtNr()){const l=[];for(let i=0;i<6;i++)l.push(ziehe(STECK.map(q=>q[0]).filter(id=>!l.includes(id)),n+'bewerbung'+i));return l}
const schild=id=>{const r=RAR[TIERE[id].rar];return el('span',{className:'rar',style:'background:'+r.f},r.n)};
// Bilder nacheinander zeichnen, damit das Fenster sofort aufgeht
const schlange=[];function bildSpaeter(id,cls='mb tierb',fn=window.tierBild){const e=el('img',{className:cls,alt:''});e.src=fn?.fertig?.(id)||'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';if(!fn?.fertig?.(id)){schlange.push([e,id,fn]);if(schlange.length===1)setTimeout(male,30)}return e}
function male(){const t=performance.now();while(schlange.length&&performance.now()-t<14){const q=schlange[0];if(q[0].isConnected)q[0].src=q[2]?.(q[1])||'';schlange.shift()}if(schlange.length)setTimeout(male,12)}

// ---------- Rathaus: Bewohner ----------
const DACH=['rotes','blaues','oranges','lila','grünes'],dachVon=h=>{const[x,y]=h.split('_').map(Number);return DACH[dachNr(x,y)]+' Dach'+(y<11?' im Norden':y>17?' im Süden':'')};
const kurzInfo=id=>{const I=TIERE[id];return I.art+' · '+PERS[I.pers].n+' · '+HOBBY[I.hobby].i+' '+HOBBY[I.hobby].n+' · liebt '+I.liebT};
// Jede Insel hat ihr eigenes Fenster (w: 0 Basisinseln, 1 große Insel) mit Umzugskarte und Nachbarliste
const WTAB=['bewohner','bewohner2'],wohnTab=(w=meineWelt())=>WTAB[w&&grossFrei()?1:0],istWohnTab=()=>panel==='rat'&&WTAB.includes(tab);
const umzug={ansicht:'karte',id:null,top:0,zieht:0};
// wer darf auf diese Insel ziehen: heutige Bewerbungen, Bekannte, auf die große Insel auch alle, die ihr schon gesehen habt
const darfHin=(id,w)=>!!hausVon(id)||bekannt(id)||bewerber().includes(id)||!!w&&kennt(id);
function verfuegbar(w){const alle=Object.keys(TIERE),neu=bewerber(),frei=alle.filter(id=>!hausVon(id)&&darfHin(id,w));
 return[['Heute neu',frei.filter(id=>neu.includes(id)&&!bekannt(id))],['Schon bekannt',frei.filter(id=>!neu.includes(id)||bekannt(id))],[w?'Wohnt auf den Basisinseln':'Wohnt auf der großen Insel',grossFrei()?dabei().filter(id=>weltVon(id)!==w):[]]].filter(q=>q[1].length)}
function hinziehen(id,h){umzug.id=null;const w=weltY(+h.split('_')[1]);if(!freieHaeuser(w).includes(h)||!darfHin(id,w))return drawPanel();hausVon(id)?umziehen(id,h):einziehen(id,h)}
// Ziehen mit der Maus oder dem Finger; ein kurzer Klick wählt aus
function ziehbar(e,id,w){e.style.touchAction='none';e.ondragstart=()=>false;
 e.onpointerdown=v=>{if(v.button)return;v.preventDefault();const x0=v.clientX,y0=v.clientY;let g=null,ziel=null;umzug.zieht=1;
  const wohin=q=>{const u=document.elementFromPoint(q.clientX,q.clientY)?.closest?.('[data-haus],[data-liste]');return u&&(u.dataset.haus?freieHaeuser(w).includes(u.dataset.haus):hausVon(id)&&weltVon(id)===w)?u:null};
  const zieh=q=>{if(!g){if(Math.hypot(q.clientX-x0,q.clientY-y0)<6)return;g=el('div',{className:'zieher'},bildSpaeter(id,''),el('b',{},TIERE[id].n));document.body.append(g);e.classList.add('weg2')}
   g.style.transform=`translate(${q.clientX}px,${q.clientY}px)`;const u=wohin(q);if(u!==ziel){ziel?.classList.remove('ziel');ziel=u;u?.classList.add('ziel')}};
  const ende=q=>{removeEventListener('pointermove',zieh);removeEventListener('pointerup',ende);removeEventListener('pointercancel',ende);umzug.zieht=0;const kurz=!g&&q.type==='pointerup';g?.remove();e.classList.remove('weg2');ziel?.classList.remove('ziel');
   if(!panel)return;if(kurz){umzug.id=umzug.id===id?null:id;return drawPanel()}if(ziel&&q.type==='pointerup'){umzug.id=null;return ziel.dataset.haus?hinziehen(id,ziel.dataset.haus):ausziehen(id)}drawPanel()};
  addEventListener('pointermove',zieh);addEventListener('pointerup',ende);addEventListener('pointercancel',ende)};
 e.onkeydown=v=>{if(v.code==='Enter'||v.code==='Space'){v.preventDefault();v.stopPropagation();umzug.id=umzug.id===id?null:id;drawPanel()}};return e}
// Kartenausschnitt mit allen Häusern dieser Insel
function umzugKarte(w,info){const Q=REG[w],b=karteBild(w),H=Object.keys(tiles).filter(h=>tiles[h].k==='house'&&weltY(+h.split('_')[1])===w).map(h=>[h,...h.split('_').map(Number)]),V=1.4;
 let x0=Math.min(...H.map(q=>q[1]))-3,x1=Math.max(...H.map(q=>q[1]))+5,y0=Math.min(...H.map(q=>q[2]))-3,y1=Math.max(...H.map(q=>q[2]))+5;const bw=Math.min(Q.x1,Math.max(20,x1-x0,(y1-y0)*V)),bh=Math.min(Q.y1-Q.y0,Math.max(bw/V,y1-y0));
 x0=Math.max(0,Math.min(Q.x1-bw,(x0+x1-bw)/2));y0=Math.max(Q.y0,Math.min(Q.y1-bh,(y0+y1-bh)/2));
 const c=el('canvas',{width:Math.round(bw*24),height:Math.round(bh*24)}),g=c.getContext('2d');g.drawImage(b,x0*KZ,(y0-Q.y0)*KZ,bw*KZ,bh*KZ,0,0,c.width,c.height);
 const box=el('div',{className:'karte2 umkarte',style:`--v:${(bw/bh).toFixed(3)}`},c),frei=freieHaeuser(w),kann=umzug.id&&darfHin(umzug.id,w);
 for(const[h,x,y]of H){const t=tiles[h],I=TIERE[t.b],f=frei.includes(h),txt=I?wohntIn(t)+' · '+jobText(t.b)+' · zum Umziehen in ein freies Haus oder in die Liste ziehen':f?'Freies Haus · '+dachVon(h):wohntIn(t)+' · im Haus mit H auf „Noch frei“ stellen, damit ein Tier einziehen kann';
  const e=el('button',{className:'pin um '+(I?'wer':f?'frei':'eigen')+(I&&umzug.id===t.b?' an':'')+(f&&kann?' lockt':''),ariaLabel:txt,style:`left:${(x+1-x0)/bw*100}%;top:${(y+1-y0)/bh*100}%`,onmouseenter:()=>info.textContent=txt},I?bildSpaeter(t.b,''):f?'🏠':'💛',el('span',{},I?I.n:f?'frei':t.o===3?'Ihr beide':chars[t.o]?.name||''));
  if(I)ziehbar(e,t.b,w);else if(f){e.dataset.haus=h;e.onclick=()=>umzug.id?hinziehen(umzug.id,h):info.textContent='Wählt rechts ein Tier aus oder zieht es hierher.'}else e.onclick=()=>info.textContent=txt;box.append(e)}
 return box}
function umzugView(w){const frei=freieHaeuser(w).length,G=verfuegbar(w),s=umzug.id,da=s&&hausVon(s)&&weltVon(s)===w,info=el('p',{className:'info karteinfo'},s?da?TIERE[s].n+' ist ausgewählt: Klickt auf ein freies Haus oder rechts auf „Ausziehen lassen“.':TIERE[s].n+' ist ausgewählt: Klickt auf ein freies Haus.':frei?'Zieht ein Tier aus der Liste in ein grünes Haus. Zurück in die Liste gezogen, zieht es wieder aus.':'Gerade ist hier kein Haus frei. Baut ein neues, oder zieht jemanden in die Liste zurück.');
 const l=el('div',{className:'umliste'},el('div',{className:'umkopf'},el('b',{},'Verfügbare Tiere'),da?el('button',{className:'p1',onclick(){umzug.id=null;ausziehen(s)}},'👋 '+TIERE[s].n+' ausziehen lassen'):el('small',{},'Hierher ziehen = ausziehen')),
  ...G.flatMap(([t,L])=>[el('h3',{},t),...L.map(id=>{const I=TIERE[id],f=freundDa(id);return ziehbar(el('div',{className:'tierchip'+(s===id?' an':''),tabIndex:0,role:'button',title:kurzInfo(id)},bildSpaeter(id,''),el('div',{},el('b',{},I.n),el('small',{},I.art+(w?' · '+STILE[I.stil]:'')+(f?' · 💛 '+TIERE[f].n:''))),schild(id)),id,w)})]),G.length?'':el('p',{className:'info'},'Heute sucht niemand ein Zuhause. Schaut morgen wieder vorbei.'));
 l.dataset.liste=1;l.onscroll=()=>{if(l.isConnected)umzug.top=l.scrollTop};setTimeout(()=>l.scrollTop=umzug.top);
 const hat=Object.keys(tiles).some(h=>tiles[h].k==='house'&&weltY(+h.split('_')[1])===w);
 return[el('div',{className:'umzug'},el('div',{className:'umlinks'},hat?umzugKarte(w,info):el('p',{className:'info'},'Auf dieser Insel steht noch kein Haus.'),info),l)]}
function wohnView(){const w=tab===WTAB[1]?1:0,frei=freieHaeuser(w).length,da=dabei().filter(id=>weltVon(id)===w),ges=Object.keys(tiles).filter(h=>tiles[h].k==='house'&&weltY(+h.split('_')[1])===w).length,A=(k,n)=>el('button',{className:umzug.ansicht===k?'p1':'',onclick(){umzug.ansicht=k;umzug.id=null;drawPanel();$('panelB').scrollTop=0}},n);
 const kopf=el('div',{className:'reihe umtop'},A('karte','🗺️ Einziehen und umziehen'),A('liste','💼 Nachbarn und Arbeit'),el('span',{className:'info'},el('b',{},frei===1?'1 Haus frei':frei?frei+' Häuser frei':'Kein Haus frei'),' · '+da.length+(da.length===1?' Bewohner':' Bewohner')+' · '+ges+(ges===1?' Haus':' Häuser')+' insgesamt'));
 if(umzug.ansicht==='karte')return[kopf,...umzugView(w)];
 return[kopf,w?el('p',{className:'info'},'Auf die große Insel darf jeder ziehen, den ihr schon gesehen habt, und wer sich heute bewirbt. Jeder bringt ein oder zwei Möbel mit und verrät, wie es eingerichtet sein soll. Die Wünsche seht ihr im Haus mit H.'):'',
  da.length?el('p',{className:'info'},'Tagsüber stehen Angestellte in ihrem Gebäude, nachts haben sie frei. Der Vorteil gilt immer und wächst mit Herzen, Seltenheit und wenn die beste Freundin oder der beste Freund auch hier wohnt.'):'',
  ...(da.length?da.map(id=>{const h=hausVon(id),W=w&&wunschStand(h);return row(bildSpaeter(id),TIERE[id].n+' '+'♥'.repeat(herzen(id))+'♡'.repeat(5-herzen(id)),(w?'':inselName(h)+' · ')+jobText(id)+(W?W.fertig?' · 🏡 Zuhause nach Wunsch':' · 🛋️ '+W.z.filter(q=>q[1]).length+' von '+W.z.length+' Wünschen':'')+(freundDa(id)?' · 💛 '+TIERE[freundDa(id)].n:''),jobWahl(id),el('button',{onclick(){umzug.ansicht='karte';umzug.id=id;drawPanel();$('panelB').scrollTop=0}},'Umziehen'),el('button',{onclick(e){if(e.currentTarget.dataset.ja)ausziehen(id);else{e.currentTarget.dataset.ja=1;e.currentTarget.textContent='Wirklich?'}}},'Ausziehen'))}):[el('p',{className:'info'},'Hier wohnt noch niemand.')]),
  el('p',{className:'info'},'Alle '+Object.keys(TIERE).length+' Bewohner findet ihr im Lexikon unter „Bewohner“.')]}

// ---------- Lexikon: Bewohneralbum ----------
// wen man gesehen hat, der darf auf die große Insel
function gesehen(l){const s=stats[+mode];let neu=0;if(!s)return;for(const id of l)if(TIERE[id]&&!sum('got','se:'+id)){s.got['se:'+id]=kennt(id)?1:seMarke();neu=1}if(neu)savePlayer(+mode)}
const kennt=id=>sum('got','se:'+id)>0||bekannt(id)&&!TIERE[id].stamm||fr(id)>0||!!hausVon(id);
function albumView(){const l=Object.keys(TIERE).sort((a,b)=>kennt(b)-kennt(a)||TIERE[a].rar-TIERE[b].rar),k=l.filter(kennt).length;
 return[el('div',{className:'balken'},el('span',{style:'width:'+k/l.length*100+'%'}),el('b',{},k+' von '+l.length+' kennengelernt')),
  el('div',{className:'lex'},l.map(id=>{const I=TIERE[id],da=kennt(id),b=bildSpaeter(id,'albumb'+(da?'':' dunkel'));return el('div',{className:'karte',style:'border-color:'+RAR[I.rar].f},b,el('b',{},da?I.n:'???'),schild(id),el('small',{},da?I.art:'Noch nicht getroffen'),da?el('small',{},PERS[I.pers].n+' · '+HOBBY[I.hobby].n):'',da?el('small',{},'Liebt '+I.liebT+' · Freundschaft: '+TIERE[I.freund].n):'',da?el('small',{className:'herzchen'},'♥'.repeat(herzen(id))+'♡'.repeat(5-herzen(id))):'')}))]}

// ---------- Gespräche ----------
function satzVon(id){const I=TIERE[id],h=herzen(id),f=freundDa(id),l=[...I.s];if(h>=3)l.push(...PERS[I.pers].h,...PERS[I.pers].h);
 if(f)l.push(TIERE[f].n+' wohnt auch hier! Schöner geht es gar nicht.','Heute treffe ich mich mit '+TIERE[f].n+'. Wir haben Pläne. Große. Kleine auch.');else if(I.freund&&h>=2)l.push('Kennt ihr '+TIERE[I.freund].n+'? Wir verstehen uns ohne Worte. Wäre das nicht ein toller Nachbar?');
 if(wetter()==='regen')l.push('Es regnet! '+{s:'Dann ist wenigstens niemand draußen. Außer dir. Schön.',f:'Pfützen! Wer zuerst reinspringt, gewinnt!',p:'Kein schlechtes Wetter, nur langsame Beine!',v:'Jeder Tropfen klingt ein bisschen anders.'}[I.pers]);if(wetter()==='nebel')l.push('Im Nebel sieht die Insel aus wie ein halb fertiger Traum.');
 let n;do n=l[Math.floor(Math.random()*l.length)];while(n===tierSatz&&l.length>1);return n}
const HGABE=[['80 Perlen',(s)=>s.got.coin=(s.got.coin||0)+80],null,['300 Perlen',(s)=>s.got.coin=(s.got.coin||0)+300],null,['1000 Perlen',(s)=>s.got.coin=(s.got.coin||0)+1000]];
function herzGabe(id,b){const g=HGABE[b-1];if(g)return g;const i=itemOf(TIERE[id].stil+(b===2?'_lampe':'_deko'));return['ein Möbel aus der eigenen Wohnung ('+i.n+')',s=>s.got['m:'+i.id]=(s.got['m:'+i.id]||0)+1]}
function steckbrief(id){const I=TIERE[id];return el('div',{className:'steck'},schild(id),el('span',{},'🎭 '+PERS[I.pers].n),el('span',{},HOBBY[I.hobby].i+' '+HOBBY[I.hobby].n),el('span',{},'🏠 Stil '+STILE[I.stil]),el('span',{},'🎁 '+I.liebT),I.freund?el('span',{},'💛 '+TIERE[I.freund].n+(freundDa(id)?' (wohnt hier)':'')):'',jobVon(id)?el('span',{},ARBEIT[jobVon(id)].i+' '+ARBEIT[jobVon(id)].n):'')}

// ---------- Eigene Wohnung: erscheint, solange ihr dort keine eigenen Möbel stehen habt ----------
const TAP={strand:['streifen','creme','minze'],wald:['blatt','creme','minze'],retro:['retro','creme','streifen'],kuschel:['punkte','creme','nacht']},BOD={strand:['sand','hell'],wald:['holz','gras'],retro:['schach','holz'],kuschel:['rot','hell']};
const wohnMerk={};
function wohnung(h){const id=tiles[h]?.b,I=TIERE[id];if(!I||weltY(+h.split('_')[1])||Object.keys(rooms[h]?.items||{}).length)return null;const g=(rooms[h]?.cfg.s|0),k=id+g;if(wohnMerk[k])return wohnMerk[k];
 const S=SIZES[g]||SIZES[0],s=I.stil,W=S.w,l=[[s+'_bett',0,0],[s+'_regal',W-2,0],[s+'_lampe',W-1,0],[s+'_tisch',W-1,2],[s+'_stuhl',W-2,2,1],[s+'_stuhl',W-1,3,2],[s+'_teppich',2,2],[s+'_deko',0,S.d-2],['pflanze',W-1,S.d-1],[s+'_bild',1,0]];
 l.push(...{a:[['aquarium',1,0]],k:[['herd',1,0],['kuehl',2,0]],g:[['pflanze',1,0],['pflanze',2,0],['pflanze',0,S.d-1]],m:[['retro_deko',1,0],['tv',2,0]]}[I.hobby]);if(W>6)l.push([s+'_sofa',W-3,S.d-2,0],['kamin',4,0]);
 return wohnMerk[k]={cfg:{w:TAP[s][dice(id+'tap',3)],f:BOD[s][dice(id+'bod',2)],b:id},items:setz(l),S}}
// nachts schlafen die meisten zu Hause
const schlaeft=id=>{if(fest().nacht)return false;const m=jetztM();return m>=27&&m<38&&dice(nachtNr()+'schlaf'+id,100)<PERS[TIERE[id].pers].schlaf};
function bettPlatz(h){for(const[k,v]of Object.entries(roomOf(h).items)){const it=itemOf(v.i);if(!/bett$/.test(it.form||''))continue;const[x,y]=k.split('_').map(Number),[w,d]=dims(it,v.r),q=v.r*H2;return{x:x+w/2+Math.sin(q)*.62,z:y+d/2+Math.cos(q)*.62,dx:Math.sin(q),dz:Math.cos(q)}}return null}
const H2=Math.PI/2;

// ---------- Tätigkeiten draußen ----------
const TUT=['','tanzt','liest','spielt','macht Musik','angelt','gärtnert','kocht','macht ein Nickerchen'],TUTE=['','🎵','📖','⚽','🎶','🎣','🌱','🍳','💤'];
const wasserNah=(x,z)=>ground(Math.floor(x),Math.floor(z))==='water';
function vorhaben(id,t,free){const I=TIERE[id],r=Math.random(),dauer=8+Math.random()*7,hier=a=>{t.akt=a;t.wait=dauer;t.sit=a===2||a===8?1:0;return true};
 if(I.freund&&r<.24&&draussenTiere().includes(I.freund)){const f=tier[I.freund];if(!f.go&&Math.hypot(f.x-t.x,f.z-t.z)<16&&free(f.x+.95,f.z)){t.go=[f.x+.95,f.z];t.plan={akt:Math.random()<.6?1:3,d:9,zu:I.freund,dx:-1,dz:.35};return true}}
 if(r<.5){const a=HOBBY[I.hobby].akt;if(a===4||a===7)return hier(a);
  for(let n=0;n<46;n++){const w=Math.random()*6.283,d=1+Math.random()*9,x=t.x+Math.cos(w)*d,z=t.z+Math.sin(w)*d;if(!free(x,z)||onBridge(x,z))continue;
   for(const[ex,ez]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+ex*(a===5?1.25:.9),v=z+ez*(a===5?1.25:.9),k=thing(Math.floor(u),Math.floor(v))?.k;if(a===5?wasserNah(u,v):k==='field'||k==='flower'){t.go=[x,z];t.plan={akt:a,d:12,dx:ex,dz:ez};return true}}}}
 if(r<.72)return hier({s:2,v:Math.random()<.5?2:8,p:Math.random()<.7?3:1,f:Math.random()<.5?1:3}[I.pers]);return false}
