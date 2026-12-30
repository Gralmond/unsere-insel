// Der Kunsthändler und die Gemäldegalerie. Wird nach gemaelde.js und laeden.js geladen.
const gemOf=id=>GEM.find(g=>g.id===id),GPREIS=[0,500,1100,2400,5500],GSELT=['','Bekannt','Berühmt','Weltberühmt','Ikone'],GWAHL=[0,6,3.6,1.8,.8];
const gemHat=id=>ausg('g_'+id)||have('gm:'+id)>0,wandVon=e=>GEM.filter(g=>g.e===e);
const gemBild=(g,cls='gem')=>{const e=el('img',{className:cls,alt:g.n,title:g.n,loading:'lazy',crossOrigin:'anonymous',decoding:'async'});e.onerror=()=>{e.replaceWith(el('span',{className:cls+' gemleer'},g.n))};e.src=g.url;return e};

// ---------- Das Angebot des Tages: folgt aus dem Spieltag, damit beide dasselbe sehen ----------
let gemM={t:-1e9};
function gemHeute(){const n=nachtNr(),t=performance.now();if(gemM.n===n&&t-gemM.t<300)return gemM.l;const heute=id=>count(1,'kk'+n+'_'+id)+count(2,'kk'+n+'_'+id)>0;
 // seltenere Bilder kommen seltener an die Reihe
 const l=GEM.filter(g=>!gemHat(g.id)||heute(g.id)).map(g=>[-Math.log((dice(n+'gem'+g.id,9973)+1)/9975)/GWAHL[g.r],g]).sort((a,b)=>a[0]-b[0]).slice(0,2+ladenLvl('kunsth')).map(q=>({g:q[1],weg:heute(q[1].id)}));gemM={n,t,l};return l}
const inselBild=()=>{const n=nachtNr(),l=Object.keys(KUNST).filter(k=>!ausg('ku_'+k));return l.length?l[dice(n+'inselbild',l.length)]:null};
// Handeln: einmal pro Spieltag, die richtige Antwort hängt von seiner Laune ab
const LAUNE=[{s:['Ach, der Schnabel. Man bewundert ihn heute gar nicht genug.','Findet ihr nicht auch, dass mir diese Fliege ausgezeichnet steht?','Früher standen die Leute Schlange. Meinetwegen, nicht wegen der Bilder.'],a:'Welch ein Auge ihr habt! Also für den Schnabel. Für euch heute günstiger.'},
 {s:['Ich habe die ganze Nacht über Pinselstriche nachgedacht.','Endlich jemand, mit dem ich über Farben reden kann. Hoffentlich.','Seht euch dieses Licht an! Niemand sieht sich heute noch das Licht an.'],a:'Ihr versteht etwas davon! Mit Kennern rechne ich anders ab.'},
 {s:['Kommt schnell, schaut schnell, kauft schnell. Mein Boot wartet.','Ich habe gleich drei Termine. Zwei davon zur selben Zeit.','Keine langen Reden heute, ja? Zeit ist Perlen.'],a:'Klare Worte. Das spart uns beiden Zeit, und euch Perlen.'}];
const ANTW=[['🪶','Ihm ein Kompliment machen'],['🎨','Über die Kunst fachsimpeln'],['🤝','Kurz und knapp nach Rabatt fragen']];
const laune=()=>dice(nachtNr()+'laune',3),gehandelt=()=>count(1,'hd'+nachtNr())+count(2,'hd'+nachtNr()),hdRabatt=()=>Math.min(15,Math.max(0,gehandelt()-1));
const gemPreis=g=>Math.round(rabatt('kunsth',GPREIS[g.r])*(1-hdRabatt()/100));
let haendlerSatz='';
function handeln(p,i){if(gehandelt())return;const L=laune(),v=i===L?15:(i+1)%3===L?5:0;haendlerSatz=v===15?LAUNE[L].a:v?'Hm. Nett versucht. Eine Kleinigkeit gebe ich euch.':'Also bitte. Die Preise bleiben, wie sie sind.';bump(p,'hd'+nachtNr(),1+v);savePlayer(p);say(v?'🤝 '+v+' % Rabatt auf alle Gemälde von heute!':'Er lässt nicht mit sich handeln. Morgen vielleicht.',3000);drawPanel()}
function gemKauf(p,g){if(gemHat(g.id))return;const c=gemPreis(g),n=nachtNr();kauf(p,'kunsth',c,s=>{s.got['gm:'+g.id]=(s.got['gm:'+g.id]||0)+1;bump(p,'kk'+n+'_'+g.id,1);gemM.t=-1e9;haendlerSatz=['Eine ausgezeichnete Wahl.','Behandelt es gut. Kein Regen, keine Möwen.','Ich werde es vermissen. Kurz.'][dice(g.id+n,3)];say('🖼️ „'+g.n+'“ gehört jetzt euch! Bringt es ins Museum.',4000)})}
const gemStiften=(p,l)=>stiften(p,l.map(g=>['g_'+g.id,'gm:'+g.id,Math.round(GPREIS[g.r]/10)]));

// ---------- Ansichten ----------
let gemAuf=null;const selt=g=>el('span',{className:'selt s'+g.r},'◆'.repeat(g.r)+' '+GSELT[g.r]);
const gemKarte=(g,...x)=>{const ok=gemHat(g.id)||x.length;return el('div',{className:'karte gemk r'+g.r+(ok?'':' zu')},el('button',{className:'nackt',onclick(){gemAuf=g.id;drawPanel();$('panelB').scrollTop=0}},ok?gemBild(g):el('span',{className:'gem gemleer'},'?'),el('b',{},ok?g.n:'???'),el('small',{},ok?g.a:GEPOCHE[g.e]),selt(g)),...x)};
function gemSeite(p){const g=gemOf(gemAuf),heute=panel==='kunsth'&&tab==='heute'?gemHeute():null,an=gemHeute().find(q=>q.g===g&&!q.weg),L=heute?heute.map(q=>q.g):GEM,i=Math.max(0,L.indexOf(g)),hat=gemHat(g.id),seh=hat||an,geh=d=>()=>{gemAuf=L[(i+d+L.length)%L.length].id;drawPanel()},Z=(a,...b)=>el('div',{className:'fz'},el('span',{},a),el('b',{},...b));
 return[el('div',{className:'reihe'},el('button',{onclick(){gemAuf=null;drawPanel()}},'← Zurück'),el('button',{onclick:geh(-1)},'◀ Voriges'),el('button',{onclick:geh(1)},'Nächstes ▶')),
  el('div',{className:'fseite r'+g.r},el('div',{className:'gemgross'},seh?gemBild(g,'gemrahmen'):el('span',{className:'gemrahmen gemleer'},'?')),
   el('div',{className:'fdaten'},el('h2',{},seh?g.n:'???'),el('p',{},seh?g.t:'Dieses Gemälde fehlt euch noch. Schaut jeden Spieltag beim Kunsthändler vorbei.'),...(seh?[Z('Gemalt von',g.a),Z('Entstanden',g.j),Z('Original',g.o)]:[]),Z('Abteilung',GEPOCHE[g.e]),Z('Bekanntheit',selt(g)),Z('Im Museum',ausg('g_'+g.id)?'✓ hängt in der Galerie':have('gm:'+g.id)>0?'noch bei euch im Lager':'fehlt noch'),
    seh?el('p',{className:'quelle'},el('a',{href:g.seite,target:'_blank',rel:'noopener'},'Bild: Wikimedia Commons, gemeinfrei')):'',
    an&&!hat?(steht('kunsth')&&panel==='kunsth'?preisKnopf(gemPreis(g),()=>gemKauf(p,g),'Kaufen für '):el('p',{className:'info'},'Heute beim Kunsthändler im Angebot!')):panel==='museum'&&!ausg('g_'+g.id)&&hat?el('button',{className:'p1',onclick:()=>gemStiften(p,[g])},'In der Galerie aufhängen'):''))]}
function kunsthView(p){if(gemAuf)return gemSeite(p);const L=laune(),h=gemHeute(),r=gehandelt(),ib=inselBild(),n=nachtNr(),neu=GEM.filter(g=>have('gm:'+g.id)>0&&!ausg('g_'+g.id)).length,da=GEM.filter(g=>gemHat(g.id)).length,src=window.tierBild?.('odilon');
 if(tab==='samml')return[...ladenKopf('kunsth'),el('p',{className:'info'},da+' von '+GEM.length+' Gemälden gehören euch.'+(neu?' '+neu+' davon warten noch auf ihren Platz im Museum.':'')),...GEPOCHE.flatMap((e,i)=>[el('h3',{},e+' · '+wandVon(i).filter(g=>gemHat(g.id)).length+' von '+wandVon(i).length),el('div',{className:'lex'},wandVon(i).map(g=>gemKarte(g)))])];
 return[row(src?el('img',{src,className:'mb tierb',alt:''}):'🦢','Monsieur Odilon, Kunsthändler','„'+(haendlerSatz||LAUNE[L].s[dice(n+'satz',3)])+'“'),
  r?el('p',{className:'info'},hdRabatt()?'🤝 Heute '+hdRabatt()+' % Rabatt auf alle Gemälde.':'Heute wird nicht mehr gehandelt.'):el('div',{className:'reihe'},el('b',{},'Handeln (einmal pro Spieltag):'),...ANTW.map(([i,t],k)=>el('button',{onclick:()=>handeln(p,k)},i+' '+t))),
  h.length?'':el('p',{className:'info'},'Ihr habt alle 50 Gemälde. Monsieur Odilon ist sprachlos.'),
  el('div',{className:'lex gemlex'},h.map(({g,weg})=>gemKarte(g,weg||gemHat(g.id)?el('span',{className:'ok'},'✓ verkauft an euch'):preisKnopf(gemPreis(g),()=>gemKauf(p,g))))),
  el('p',{className:'info'},'Jeden Spieltag (40 Minuten) bringt er andere Bilder mit. Klickt auf ein Bild, um es genau anzusehen.'+(neu?' Ihr habt '+neu+(neu===1?' Gemälde':' Gemälde')+' dabei, das Museum freut sich darauf.':'')),
  ...(ib?[el('h3',{},'Vom Inselmaler'),row(el('img',{src:bildAus(KUNST[ib][2]),className:'mb',alt:''}),KUNST[ib][0],'Ein Original von hier. Kommt direkt auf eine Staffelei in der Galerie.',preisKnopf(rabatt('kunsth',KUNST[ib][1]),()=>kauf(p,'kunsth',rabatt('kunsth',KUNST[ib][1]),()=>stiften(p,[['ku_'+ib,null,0]]))))]:[]),...ladenKopf('kunsth')]}
// Abteilung Gemälde am Empfang des Museums
function gemMuseum(p){if(gemAuf)return gemSeite(p);const neu=GEM.filter(g=>have('gm:'+g.id)>0&&!ausg('g_'+g.id));
 return[neu.length?row('🖼️',neu.length===1?'Ein neues Gemälde ist da':neu.length+' neue Gemälde sind da',neu.map(g=>g.n).join(', '),el('button',{className:'p1',onclick:()=>gemStiften(p,neu)},'Alle aufhängen')):el('p',{className:'info'},steht('kunsth')?'Der Kunsthändler hat jeden Spieltag andere Gemälde. Was ihr dort kauft, könnt ihr hier aufhängen.':'Baut mit B den Kunsthändler auf der großen Insel. Er verkauft euch jeden Spieltag andere Gemälde.'),
  ...GEPOCHE.flatMap((e,i)=>[el('h3',{},e+' · '+wandVon(i).filter(g=>ausg('g_'+g.id)).length+' von '+wandVon(i).length),el('div',{className:'lex'},wandVon(i).map(g=>gemKarte(g)))])]}
LVIEW.kunsth=kunsthView;LTABS.kunsth=[['heute','Heute im Angebot'],['samml','Eure Sammlung']];

// ---------- Vor einem Bild stehen und E drücken ----------
function bildAuf(p,k,it){const[x,y]=k.split('_').map(q=>parseInt(q)),c=chars[p];let g;if(it.id==='bildstaender')g=gemHeute()[staenderNr(c.room,k)]?.g;else{const e=GWAND.findIndex(q=>q[0]===x&&q[1]===y);g=wandVon(e)[Math.max(0,Math.min(9,Math.floor((c.x/T-x)/1.3)))]}
 if(!g)return say('Dieser Platz ist noch frei.',1500);if(it.id==='bildstaender')openPanel('kunsth');else openPanel('museum','g');gemAuf=g.id;drawPanel()}
const staender=h=>Object.entries(roomOf(h).items).filter(([,v])=>v.i==='bildstaender').map(([k])=>k),staenderNr=(h,k)=>staender(h).indexOf(k);
// Monsieur Odilon steht immer im Laden, zählt aber nicht als Bewohner: deshalb unsichtbar für alle Listen
Object.defineProperty(TIERE,'odilon',{enumerable:false,value:{n:'Monsieur Odilon',art:'Schwan',rar:3,s:['Kunst!'],bau:{c:'#ffffff',b:'#fbf7ee',d:'#e9e4da',sn:'schnabel',sc:'#f08a3c',o:'keine',s:'federn',fg:1,hals:.15,k:[.155,.15,.145],fuss:'#3a3038',w:.96,a:['fliege','#a8385c']}}});
