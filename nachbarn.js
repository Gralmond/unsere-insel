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
const DACH=['rotes','blaues','oranges','lila','grünes'],dachVon=h=>{const[x,y]=h.split('_').map(Number);return DACH[Math.floor(rnd(x,y)*5)]+' Dach'+(y<11?' im Norden':y>17?' im Süden':'')};
const kurzInfo=id=>{const I=TIERE[id];return I.art+' · '+PERS[I.pers].n+' · '+HOBBY[I.hobby].i+' '+HOBBY[I.hobby].n+' · liebt '+I.liebT};
function wohnView(){const w=meineWelt(),frei=freieHaeuser(),da=dabei().slice().sort((a,b)=>(weltVon(b)===w)-(weltVon(a)===w)),bew=bewerber().filter(id=>!bekannt(id)&&!da.includes(id)),alt=Object.keys(TIERE).filter(id=>(bekannt(id)||kennt(id)&&frei.some(h=>weltY(+h.split('_')[1])))&&!da.includes(id)&&!bew.includes(id));
 const wahl=(id,l,fn)=>wohnView.w===id?[el('div',{className:'reihe'},l.map(h=>el('button',{onclick(){wohnView.w=null;fn(id,h)}},'🏠 '+inselName(h)+' · '+dachVon(h))))]:[],auf=(id,l,fn,t)=>el('button',{className:t==='Einziehen'?'p1':'',onclick(){if(l.length<2)return fn(id,l[0]);wohnView.w=wohnView.w===id?null:id;drawPanel()}},wohnView.w===id?'Abbrechen':t);
 const zeile=id=>{const f=freundDa(id),l=frei.filter(h=>weltY(+h.split('_')[1])?kennt(id):bekannt(id)||bewerber().includes(id));return row(bildSpaeter(id),TIERE[id].n,kurzInfo(id)+(f?' · 💛 Freundschaft mit '+TIERE[f].n:''),schild(id),l.length?auf(id,l,einziehen,'Einziehen'):el('span',{className:'zu'},'kein Haus frei'),...(l.length>1?wahl(id,l,einziehen):[]))};
 const nf=freieHaeuser(w).length;
 return[el('p',{className:'info'},frei.length?el('b',{},(nf===1?'Ein Haus':nf+' Häuser')+' hier frei'+(frei.length>nf?', '+(frei.length-nf)+' auf der anderen Insel':'')+'.'):'Gerade ist kein Haus frei. Baut ein neues Haus oder stellt bei einem „Noch frei“ ein, damit jemand einziehen kann.'),
  w?el('p',{className:'info'},'Auf die große Insel darf jeder ziehen, den ihr schon gesehen habt, zum Beispiel im Hotel oder im Stadtcafé. Jeder bringt ein oder zwei Möbel mit und verrät, wie es eingerichtet sein soll. Die Wünsche seht ihr im Haus mit H.'):'',
  el('h3',{},'Eure Nachbarn'),da.length?el('p',{className:'info'},'Tagsüber stehen Angestellte in ihrem Gebäude, nachts haben sie frei. Der Vorteil gilt immer und wächst mit Herzen, Seltenheit und wenn die beste Freundin oder der beste Freund auch hier wohnt.'):'',
  ...(da.length?da.map(id=>{const h=hausVon(id),W=weltVon(id)&&wunschStand(h);return row(bildSpaeter(id),TIERE[id].n+' '+'♥'.repeat(herzen(id))+'♡'.repeat(5-herzen(id)),inselName(h)+' · '+jobText(id)+(W?W.fertig?' · 🏡 Zuhause nach Wunsch':' · 🛋️ '+W.z.filter(q=>q[1]).length+' von '+W.z.length+' Wünschen':'')+(freundDa(id)?' · 💛 '+TIERE[freundDa(id)].n:''),jobWahl(id),frei.length?auf(id,frei,umziehen,'Umziehen'):'',el('button',{onclick(e){if(e.currentTarget.dataset.ja)ausziehen(id);else{e.currentTarget.dataset.ja=1;e.currentTarget.textContent='Wirklich?'}}},'Ausziehen'),...(frei.length>1?wahl(id,frei,umziehen):[]))}):[el('p',{className:'info'},'Noch wohnt niemand hier.')]),
  el('h3',{},'Neue Bewerbungen'),el('p',{className:'info'},'Jeden Spieltag stellen sich andere vor. Seltene kommen nicht oft!'),...(bew.length?bew.map(zeile):[el('p',{className:'info'},'Heute niemand Neues. Schaut morgen wieder vorbei.')]),
  ...(alt.length?[el('h3',{},'Alte Bekannte'),el('p',{className:'info'},'Wer schon einmal hier gewohnt hat oder euch ein Herz geschenkt hat, kann jederzeit einziehen.'),...alt.map(zeile)]:[]),
  el('p',{className:'info'},'Alle '+Object.keys(TIERE).length+' Bewohner findet ihr im Lexikon unter „Bewohner“.')]}

// ---------- Lexikon: Bewohneralbum ----------
// wen man gesehen hat, der darf auf die große Insel
function gesehen(l){const s=stats[+mode];let neu=0;if(!s)return;for(const id of l)if(TIERE[id]&&!sum('got','se:'+id)){s.got['se:'+id]=1;neu=1}if(neu)savePlayer(+mode)}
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
 const S=SIZES[g]||SIZES[0],s=I.stil,W=S.w,l=[[s+'_bett',0,0],[s+'_regal',W-2,0],[s+'_lampe',W-1,0],[s+'_tisch',W-1,2],[s+'_stuhl',W-2,2,1],[s+'_teppich',2,2],[s+'_deko',0,S.d-2],['pflanze',W-1,S.d-1],[s+'_bild',1,0]];
 l.push(...{a:[['aquarium',1,0]],k:[['herd',1,0],['kuehl',2,0]],g:[['pflanze',1,0],['pflanze',2,0],['pflanze',0,S.d-1]],m:[['retro_deko',1,0],['tv',2,0]]}[I.hobby]);if(W>6)l.push([s+'_sofa',W-3,S.d-2,0],['kamin',4,0]);
 return wohnMerk[k]={cfg:{w:TAP[s][dice(id+'tap',3)],f:BOD[s][dice(id+'bod',2)],b:id},items:setz(l),S}}
// nachts schlafen die meisten zu Hause
const schlaeft=id=>{const m=jetztM();return m>=27&&m<38&&dice(nachtNr()+'schlaf'+id,100)<PERS[TIERE[id].pers].schlaf};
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
