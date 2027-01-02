// ---------- Controller: übersetzt Knöpfe in Tasten und einen eigenen Zeiger ----------
let padAn=false,padTyp='x';
const PADK={x:['A','B','X','Y','LB','RB','LT','RT','⧉','☰'],p:['✕','○','□','△','L1','R1','L2','R2','Create','Options'],n:['B','A','Y','X','L','R','ZL','ZR','−','+']};
const padK=i=>PADK[padTyp][i];
const pad={x:0,y:0,da:false,zuletzt:0,vor:[],halt:{},ziel:null,ueberC:false,druck:null,rast:{},kontext:'',beob:null,blick:0,nr:-1,t:0};
const PZ=el('div',{id:'padzeiger',hidden:true}),PL=el('div',{id:'padleiste',hidden:true});document.body.append(PZ,PL);
const padTaste=(c,an=true)=>dispatchEvent(new KeyboardEvent(an?'keydown':'keyup',{code:c,bubbles:true,cancelable:true})),padTipp=c=>{padTaste(c);padTaste(c,false)};
const padHalt=(c,an)=>{if(!!pad.halt[c]===an)return;pad.halt[c]=an;keys[c]=an};
const padMaus=(art,z,o={})=>z?.dispatchEvent(new (art.startsWith('pointer')?PointerEvent:MouseEvent)(art,{clientX:pad.x,clientY:pad.y,bubbles:!/enter|leave/.test(art),cancelable:true,view:window,...o}));
const padUnter=()=>document.elementFromPoint(pad.x,pad.y);
function padLeave(){if(pad.ueberC){pad.ueberC=false;padMaus('pointerleave',$('c'))}}
function padWeg(){if(!pad.da)return;pad.da=false;PZ.hidden=true;pad.ziel?.classList.remove('padziel');pad.ziel=null;drueber=null;padLeave();aim=null}
function padZeig(x,y,still){PZ.classList.toggle('still',!!still);pad.x=Math.max(2,Math.min(innerWidth-3,x));pad.y=Math.max(2,Math.min(innerHeight-3,y));pad.da=true;pad.zuletzt=performance.now();PZ.hidden=false;PZ.style.transform=`translate(${pad.x}px,${pad.y}px)`}
function padAus(){if(!padAn)return;for(const c in pad.halt)padHalt(c,false);if(pad.druck)padLos();padWeg();padAn=false;document.body.classList.remove('pad');PL.hidden=true;if(mode)bar();pad.kontext=''}
addEventListener('pointermove',e=>{if(e.isTrusted&&(Math.abs(e.movementX)+Math.abs(e.movementY)>3||e.pointerType==='touch'))padAus()},true);
addEventListener('pointerdown',e=>{if(e.isTrusted)padAus()},true);
addEventListener('blur',()=>pad.blur=true);addEventListener('focus',()=>pad.blur=false);
const padDialog=()=>document.querySelector('dialog[open]'),padSicht=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none';
// voll: der linke Stick führt den Zeiger; nav: das Steuerkreuz springt von Knopf zu Knopf
const padOrt=()=>padDialog()?'dialog':!mode?'start':FM?'foto':SP&&window.mini3d?.an()?SP.fertig?'ende':'spiel':panel?'panel':chatAuf?'chat':plan?'plan':deco?'deco':emoMenu?'emo':KF?'kaffee':padSicht($('einlad'))?'einlad':'welt';
const PVOLL=['dialog','start','spiel','ende','panel'];
function padZiele(o){const w=o==='dialog'?padDialog():o==='start'?$('start'):o==='spiel'||o==='ende'?$('spielhud'):o==='panel'?$('panel'):o==='emo'?$('emos'):o==='foto'?$('fotohud'):o==='kaffee'?$('kaffee'):o==='einlad'?$('einlad'):$('bar');
 return[...w.querySelectorAll('button,input,select,a[href],[role=button]')].filter(e=>!e.disabled&&(e.checkVisibility?e.checkVisibility():e.offsetParent)).map(e=>{const r=e.getBoundingClientRect();return{e,x:r.left+r.width/2,y:r.top+r.height/2,r}}).filter(q=>q.r.width>2)}
function padAuf(q){q.e.scrollIntoView?.({block:'nearest',inline:'nearest'});const r=q.e.getBoundingClientRect();padZeig(r.left+r.width/2,r.top+r.height/2,true)}
function padSprung(o,dx,dy){const l=padZiele(o);if(!l.length)return;if(!pad.da)return padErst(o);const t=padUnter()?.closest?.('button,input,select,a[href],[role=button]');
 if(t?.type==='range'&&dx){t.value=+t.value+dx*(+t.dataset.schritt||+t.step||1);t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));return}
 if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))document.activeElement.blur();
 // manche Bretter bestimmen selbst, wohin es geht (Mühle: entlang der Linien)
 const eig=t?.padNach?.(dx,dy);if(eig)return padAuf({e:eig});
 let b=null,bw=1e9;const R=t?t.getBoundingClientRect():{left:pad.x,right:pad.x,top:pad.y,bottom:pad.y};
 for(const q of l){if(q.e===t)continue;const vor=dx?(q.x-pad.x)*dx:(q.y-pad.y)*dy;if(vor<4||t&&dy&&q.y>R.top&&q.y<R.bottom)continue;const q1=dx?Math.max(0,q.r.top-R.bottom,R.top-q.r.bottom):Math.max(0,q.r.left-R.right,R.left-q.r.right),mitte=dx?Math.abs(q.y-pad.y):Math.abs(q.x-pad.x),w=vor+q1*3+mitte*.35;if(w<bw){bw=w;b=q}}
 if(b)padAuf(b)}
function padErst(o){if(o==='spiel')return padZeig(innerWidth/2,innerHeight*.55);const l=padZiele(o),q=o==='start'?l.find(q=>q.e.id==='playB')||l[0]:o==='panel'?l.find(q=>q.e.closest('#panelB'))||l[0]:l.find(q=>q.e.classList.contains('p1'))||l[0];if(q)padAuf(q);else padZeig(innerWidth/2,innerHeight/2)}
const PFARB={col:['#ff8a5c','#e8505b','#ff7fb0','#b07cf0','#5c93ee','#29c5d8','#4fc27a','#f2c53d','#8a6a4f','#f4f4f4','#3a3f55'],hc:['#161413','#3c2f2a','#8a4b2d','#b8743c','#e8b04a','#f4dfa0','#c8473d','#ff8fb3','#8c6be0','#4aa3d8','#b9bcc6'],sk:['#ffe6d0','#ffd9b8','#f8cfa0','#e0a878','#c08552','#96603a','#6b4228']};
function padKlick(z){const e=z?.closest?.('button,input,select,a[href],[role=button],label,summary')||z;if(!e||e.disabled)return;
 if(e.tagName==='SELECT'){e.selectedIndex=(e.selectedIndex+1)%e.options.length;for(const a of['input','change'])e.dispatchEvent(new Event(a,{bubbles:true}));return}
 if(e.type==='color'){const l=PFARB[e.id]||PFARB.col;e.value=l[(l.indexOf(e.value)+1)%l.length];for(const a of['input','change'])e.dispatchEvent(new Event(a,{bubbles:true}));return}
 if(e.type==='range')return;if(e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&!/checkbox|radio|button|submit/.test(e.type)){e.focus();return}
 e.click()}
function padDrueck(o){if(o==='foto'&&(!pad.da||padUnter()===$('c')))return fotoKnips();if(o==='chat')return void $('chat').requestSubmit();
 const z=pad.da&&padUnter();if(PVOLL.includes(o)||o==='foto'||z&&z!==$('c')||['plan','deco'].includes(o)&&z||z&&chars[+mode].tool&&!myRoom()){const zieh=z===$('c')||z===$('spielflaeche')||!!z?.closest?.('.um,[data-liste]')||!z?.closest?.('input,select');pad.druck={art:'maus',z,x:pad.x,y:pad.y};if(z&&zieh)padMaus('pointerdown',z,{button:0,buttons:1,pointerId:1,isPrimary:true});return}
 if(['emo','kaffee','einlad'].includes(o)&&!pad.da&&!(o==='kaffee'&&KF?.a?.length===1))return padErst(o);
 pad.druck={art:'taste'};pad.halt.KeyE=true;padTaste('KeyE')}
function padLos(){const d=pad.druck;pad.druck=null;if(!d)return;if(d.art==='taste'){pad.halt.KeyE=false;return padTaste('KeyE',false)}
 const z=padUnter();padMaus('pointerup',z||document.body,{button:0,pointerId:1,isPrimary:true});if(z&&z!==$('c')&&z!==$('spielflaeche')&&Math.hypot(pad.x-d.x,pad.y-d.y)<14)padKlick(z)}
function padZurueck(o){if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)&&o!=='chat')return document.activeElement.blur();
 if(o==='dialog')return padDialog().close();if(o==='start'){if(!$('s-home').hidden)screen('home');return}
 if(o==='welt'){const c=chars[+mode];if(c.room)return;return padTipp(c.tool?'Escape':'KeyF')}padTipp('Escape')}
function padReiter(d){const l=[...$('panelN').querySelectorAll('button')].filter(b=>!b.disabled);if(!l.length)return;const i=l.findIndex(b=>b.classList.contains('p1')||b.classList.contains('an')||b.getAttribute('aria-selected')==='true');l[(i+d+l.length)%l.length].click();requestAnimationFrame(()=>panel&&padErst('panel'))}
// LT und RT wechseln die zweite Reihe (Straße, Gehweg … oder Tastatur, Controller)
const padUnterl=()=>[...$('panelB').querySelectorAll('.unter>button:not(.frage,.auf)')];
function padUnterreiter(d){const l=padUnterl(),i=l.findIndex(b=>b.classList.contains('p1'));if(!l.length)return;l[(i+d+l.length)%l.length].click();$('panelB').scrollTop=0;requestAnimationFrame(()=>{const b=panel&&padUnterl().find(b=>b.classList.contains('p1'));if(b)padAuf({e:b})})}
function padWerkzeug(d){const p=+mode,c=chars[p];if(c.room||c.swim)return;const l=SLOTS.filter(Number.isInteger);pick(p,l[(Math.max(0,l.indexOf(c.tool))+d+l.length)%l.length]);say(c.tool?TOOLS[c.tool].i+' '+toolName(TOOLS[c.tool]):'✋ Hand',900)}
const padDreht=()=>['fence','deko','boden'].includes(TOOLS[chars[+mode].tool].k);
function padExtra(){const c=chars[+mode];return c.room?'KeyH':hausNah(c)?'KeyH':!c.swim&&!c.tool&&amWasser(c)?'KeyN':'KeyJ'}
const padZoom=d=>$('c').dispatchEvent(new WheelEvent('wheel',{deltaY:d,cancelable:true}));
function padKnopf(i,o){
 if(i===0)return padDrueck(o);if(i===1&&o==='welt'&&zeigtFisch(+mode))return fischWeg(+mode);if(i===1)return padZurueck(o);
 if(i===9){if(o==='welt'||o==='plan'||o==='deco')return void openPanel('pause');if(o!=='start')padZurueck(o);return}
 if(i>=12&&i<=15){if(o==='welt')return i===12?padTipp('KeyM'):i===13?padTipp('KeyT'):i===14?padTipp(padExtra()):padTipp('KeyC');const d=[[0,-1],[0,1],[-1,0],[1,0]][i-12];if(o!=='chat')padSprung(o,...d);return}
 if(o==='panel'){if(i===4||i===5)padReiter(i===4?-1:1);if(i===6||i===7)padUnterreiter(i===6?-1:1);if(i===3&&drueber)padTipp('KeyR');return}
 if(o==='plan'){if(i===2)padTipp('KeyR');if(i===3)padTipp('KeyX'),chars[+mode].tool!==9&&pick(+mode,9);if(i===4||i===5)padZoom(i===4?1:-1);if(i===6)padTipp('KeyF');if(i===8)padTipp('KeyZ');return}
 if(o==='foto'){if(i===4||i===5)fotoZoom(i===4?1.12:.89);if(i===2)fotoBlick();return}
 if(o==='deco'){if(i===2)padTipp('KeyR');if(i===3)padTipp('KeyX');if(i===4||i===5)padZoom(i===4?1:-1);return}
 if(PVOLL.includes(o)||o==='chat')return;
 if(i===2)padTipp(padDreht()&&!myRoom()?'KeyR':'KeyB');if(i===3)padTipp('KeyI');if(i===4||i===5)padWerkzeug(i===4?-1:1);if(i===6)padTipp('KeyF');if(i===8)padTipp('KeyU');
 if(i===11){pad.zoom=((pad.zoom??1)+1)%3;for(let n=0;n<10;n++)padZoom(-1);for(let n=0;n<[0,4,9][pad.zoom];n++)padZoom(1)}}
// Hinweise zeigen die Knöpfe des Controllers statt der Tasten
window.padHint=t=>!padAn?t:t.replace(/(^|· )([EHNFRQ]): /g,(_,a,k)=>a+'['+({E:padK(0),H:'◀',N:'◀',F:padK(1),R:padK(2),Q:padK(1)})[k]+'] ');
const PTIPP={start:[[0,'Auswählen'],[1,'Zurück']],dialog:[[0,'Auswählen'],[1,'Zurück']],panel:[[0,'Auswählen'],[1,'Zu'],['4+5','Reiter']],spiel:[[0,'Los (Golf: halten, ziehen, loslassen)'],[1,'Beenden']],ende:[[0,'Auswählen']],plan:[[0,'Setzen'],[1,'Zurück'],[2,'Drehen'],[3,'Weg damit'],['4+5','Zoom'],[8,'Rückgängig']],deco:[[0,'Setzen'],[1,'Zurück'],[2,'Drehen'],[3,'Einlagern']],foto:[['L','Kamera drehen'],['4+5','Zoom'],[0,'Foto machen'],[2,'Zur Kamera schauen'],['✚','Knöpfe'],[1,'Fertig']],emo:[['✚','Wählen'],[0,'Machen'],[1,'Zu']],chat:[[0,'Senden'],[1,'Zu']]};
function padLeiste(o){const c=chars[+mode],l=o==='panel'?[...PTIPP.panel.filter(q=>q[0]!=='4+5'||$('panelN').childElementCount),...(padUnterl().length?[['6+7','Auswahl']]:[])]:o==='welt'&&fishing[+mode]?[[0,'Beim Biss drücken, dann halten']]:PTIPP[o]||(c?.room?[[0,'Benutzen'],[2,'Einrichten'],[3,'Inventar']]:c?.tool?[[0,'Machen'],[1,'Weglegen'],...(padDreht()?[[2,'Drehen']]:[]),['4+5','Werkzeug']]:[[0,'Benutzen'],[1,c?.swim?'Tauchen':'Springen'],[2,'Bauen'],[3,'Inventar'],['4+5','Werkzeug'],[7,'Rennen']]);
 const s=l.map(([i,t])=>(i==='4+5'?padK(4)+' '+padK(5):i==='6+7'?padK(6)+' '+padK(7):typeof i==='number'?padK(i):i)+'|'+t).join('~');if(s===pad.leiste&&!PL.hidden)return;pad.leiste=s;PL.hidden=false;PL.replaceChildren(...s.split('~').map(q=>{const[k,t]=q.split('|');return el('span',{},el('kbd',{},k),t)}))}
// Beschriftungen in der unteren Leiste: Controller statt Tastatur
function padBeschrift(){const M=plan||deco?{X:3,R:2,Z:8,F:6}:{I:3,B:2,R:2,X:'',Y:'',F:6,T:'✚▼',C:'✚▶',H:'✚◀'};for(const e of $('bar').querySelectorAll('small')){if(e.dataset.pad)continue;e.dataset.pad=1;const t=e.textContent,m=/^Taste ([A-Z])/.exec(t),v=m?M[m[1]]:t==='Esc'?1:null;if(v!=null&&!e.children.length)e.textContent=t.replace(/^(Taste [A-Z]|Esc)/,typeof v==='number'?padK(v):v)}}
// Manche Browser unter Linux (Steam Deck) liefern Controller ungeordnet: auf die übliche Belegung umrechnen
function padNorm(g){if(g.mapping==='standard'||g.axes.length<6)return g;const B=i=>g.buttons[i]||{pressed:false,value:0},A=i=>g.axes[i]||0,K=v=>({pressed:v>.4,value:Math.max(0,v)}),T1=i=>K(Math.abs(A(i))<.001?0:(A(i)+1)/2);
 const kreuz=g.axes.length>=8?[K(-A(7)),K(A(7)),K(-A(6)),K(A(6))]:[B(11),B(12),B(13),B(14)];
 return{id:g.id,index:g.index,connected:g.connected,mapping:'standard',vibrationActuator:g.vibrationActuator,axes:[A(0),A(1),A(3),A(4)],buttons:[B(0),B(1),B(2),B(3),B(4),B(5),T1(2),T1(5),B(6),B(7),B(9),B(10),...kreuz,B(8)]}}
function padBild(ts){requestAnimationFrame(padBild);const dt=Math.min(.05,(ts-pad.t)/1000);pad.t=ts;
 if(document.hidden||pad.blur&&!document.hasFocus())return padAus();
 let g=null;for(const q0 of navigator.getGamepads?.()||[]){if(!q0?.connected)continue;const q=padNorm(q0);const reg=q.buttons.some(b=>b.pressed)||q.mapping==='standard'&&q.axes.slice(0,4).some(a=>Math.abs(a)>.5);if(reg||q.index===pad.nr&&!g)g=q;if(reg)break}
 if(!g){if(pad.nr>=0){pad.nr=-1;padAus();if(mode)say('🎮 Controller getrennt',2000)}return}
 const reg=g.buttons.some(b=>b.pressed)||g.axes.slice(0,4).some(a=>Math.abs(a)>.5);
 if(!padAn){if(!reg){pad.vor=[];return}padAn=true;padTyp=/054c|playstation|dualshock|dualsense|sony/i.test(g.id)?'p':/057e|nintendo|joy-con|pro controller/i.test(g.id)?'n':'x';document.body.classList.add('pad');if(pad.nr!==g.index&&mode)say('🎮 Controller verbunden! Alle Knöpfe stehen im Pausenmenü.',3500);pad.nr=g.index;pad.vor=g.buttons.map(b=>b.pressed);pad.geweckt=1}
 const b=i=>!!g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.4);
 let o=padOrt();
 if(o!==pad.kontext){const alt=pad.kontext;pad.kontext=o;for(const c of['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])padHalt(c,false);if(PVOLL.includes(o)||o==='emo')padErst(o);else if(o==='plan'||o==='deco')padZeig(innerWidth/2,innerHeight/2);else if(PVOLL.includes(alt)||['plan','deco','emo','chat','foto'].includes(alt))padWeg()}
 const tot=(x,y)=>{const m=Math.hypot(x||0,y||0);return m<.22?[0,0,0]:[x/m,y/m,Math.min(1,(m-.22)/.7)]},L=tot(g.axes[0],g.axes[1]),R=tot(g.axes[2],g.axes[3]),voll=PVOLL.includes(o);
 // laufen
 const lauf=!voll&&o!=='chat'&&L[2]>.12;padHalt('KeyA',lauf&&L[0]<-.38);padHalt('KeyD',lauf&&L[0]>.38);padHalt('KeyW',lauf&&L[1]<-.38);padHalt('KeyS',lauf&&L[1]>.38);padHalt('ShiftLeft',!voll&&(b(7)||b(10)));
 // Zeiger und Blättern
 const Z=voll?L:R;if(Z[2]){if(!pad.da)padZeig(innerWidth/2,innerHeight/2);const v=innerHeight*1.35*Z[2]*Z[2]*dt*(1+.0*Z[2]);padZeig(pad.x+Z[0]*v,pad.y+Z[1]*v)}
 if(voll&&R[2]){let e=pad.da&&padUnter();while(e&&e!==document.body&&!(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY)))e=e.parentElement;(e&&e!==document.body?e:$('panelB'))?.scrollBy(0,R[1]*R[2]*innerHeight*1.6*dt)}
 if(pad.da&&o==='welt'&&!chars[+mode].tool&&ts-pad.zuletzt>2500)padWeg();
 if(pad.da){const e=padUnter(),k=e?.closest?.('button,input,select,a[href],[role=button]')||null;if(k!==pad.ziel){pad.ziel?.classList.remove('padziel');pad.ziel=k;if(k){k.classList.add('padziel');padMaus('mouseenter',k)}}
  if(e===$('c')){pad.ueberC=true;padMaus('pointermove',e)}else{padLeave();if(e)padMaus(e===$('spielflaeche')||pad.druck?'pointermove':'mousemove',e)}}
 // Knöpfe
 for(let i=0;i<Math.min(17,g.buttons.length);i++){const an=b(i),war=!!pad.vor[i];pad.vor[i]=an;if(an&&!war){if(i>=12)pad.rast[i]=ts+380;padKnopf(i,o);o=padOrt()}else if(an&&i>=12&&i<=15&&ts>pad.rast[i]&&o!=='welt'){pad.rast[i]=ts+110;padKnopf(i,o)}else if(!an&&war&&i===0)padLos()}
 // kurzes Brummen, wenn ein Fisch anbeißt
 const f=mode&&fishing[+mode];if(f&&!f.reel&&f!==pad.beob&&Date.now()>=f.at){pad.beob=f;g.vibrationActuator?.playEffect?.('dual-rumble',{duration:260,strongMagnitude:.5,weakMagnitude:.8})?.catch?.(()=>{})}
 PL.dataset.ort=padOrt();padLeiste(PL.dataset.ort);if(mode)padBeschrift()}
requestAnimationFrame(padBild);
const PADHILFE=()=>[['Linker Stick','laufen, in Menüs den Zeiger bewegen'],[padK(7)+' halten','rennen'],[padK(0),'benutzen, angeln, reden, auswählen'],[padK(1),'springen, schwimmen, tauchen · in Menüs: zurück'],[padK(2),'Baumenü, im Haus einrichten · mit Zaun oder Deko: drehen'],[padK(3),'Inventar'],[padK(4)+' / '+padK(5),'Werkzeug wechseln, in Menüs den Reiter'],[padK(6)+' / '+padK(7),'in Menüs die zweite Reihe wechseln'],['Rechter Stick','Zeiger: Feld aussuchen oder Knöpfe anklicken · in Menüs blättern'],['✚ Kreuz','▲ Karte · ▼ Chat · ▶ Gesten · ◀ Aufgaben, am Wasser Köder, am Haus Fassade'],['In Menüs ✚','von Knopf zu Knopf springen, Regler verstellen'],[padK(6),'Farbe wechseln (Deko)'],[padK(8),'Heute-Fenster, im Stadtplaner rückgängig'],[padK(9),'Pausenmenü'],['Rechten Stick drücken','näher heran oder weiter weg']];
hilfeKarte();
