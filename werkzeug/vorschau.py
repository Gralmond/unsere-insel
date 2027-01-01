"""Bilder vom Spiel machen, ohne einen Test zu schreiben. Jede Szene ist ein Text aus einem Ort und beliebigen Zusätzen:
  python3 werkzeug/vorschau.py "aussen:hotel nacht" "innen:hotel" "fenster:lex" "stadt regen" [--vergleich] [--js "code"]
Ort:      insel · stadt · 42,70 (Feld) · aussen:GEBÄUDE · innen:GEBÄUDE · innen:bounty (Bewohner) · innen:fische (Museumssaal) · fenster:NAME oder fenster:NAME/REITER · menue (nur als letzte Szene)
Zusätze:  morgen mittag abend nacht · sonne regen nebel · sommer schnee silvester · nah weit      (ohne Angabe: mittag sonne sommer)
GEBÄUDE ist die Kennung (moebelhaus, cafe …) oder der Name im Spiel ohne Leerzeichen. Alles steht auf einer erfundenen Insel, nie auf der echten.
--vergleich zeigt links den veröffentlichten Stand und rechts den neuen. --js läuft vor jeder Szene (für Sonderfälle).
Ergebnis: /tmp/insel-test/blatt_vorschau.jpg, Einzelbilder in voller Größe daneben (v01.png, mit --vergleich auch v01_vorher.png)."""
import os,sys,re,subprocess as sp,tempfile
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,W+'/werkzeug/test')
a=sys.argv[1:];alt=os.environ.get('VORHER')
verg='--vergleich' in a;a=[q for q in a if q!='--vergleich'];js=''
if '--js' in a:i=a.index('--js');js=a[i+1];del a[i:i+2]
if not a or a[0] in('-h','--help'):print(__doc__);sys.exit()
ZEIT={'morgen':1.5,'mittag':10,'abend':19.2,'nacht':30};WETTER=('sonne','regen','nebel');DATUM={'sommer':'2027-07-10T12:00','schnee':'2027-01-01T12:00','silvester':'2026-12-31T23:57'};ZOOM={'nah':-5,'weit':5}
def zerlege(s):
    z={'ort':'','zeit':'mittag','wetter':'sonne','datum':'sommer','zoom':0}
    for w in s.split():
        k=w.lower()
        if k in ZEIT:z['zeit']=k
        elif k in WETTER:z['wetter']=k
        elif k in DATUM:z['datum']=k
        elif k in ZOOM:z['zoom']=ZOOM[k]
        elif re.fullmatch(r'insel|stadt|menue|menü|\d+,\d+|(aussen|außen|innen|fenster):\S+',k) and not z['ort']:z['ort']=w.replace('außen:','aussen:').replace('menü','menue')
        else:sys.exit(f'„{w}“ verstehe ich nicht.\n\n'+__doc__)
    z['ort']=z['ort'] or 'insel';return z
szenen=[zerlege(s) for s in a]
# Spiel so einstellen und die Figur hinstellen. Gibt einen Fehlertext zurück, wenn es den Ort nicht gibt.
STELLE=r"""async([z,m,d,js])=>{const warte=t=>new Promise(r=>setTimeout(r,t)),c=chars[1],geh=(x,y,dy=1)=>{c.x=x*T;c.y=y*T;c.dx=0;c.dy=dy;sofort=1};
 closePanel();window.testZeit=m-Date.now()/6e4;window.testWetter=z.wetter;window.testDatum=new Date(d)-Date.now();
 if(c.room){c.room='';c.sit=0;c.leaving=false}
 for(let x=56;x<63;x++)for(let y=60;y<70;y++)setTile(x,y,{k:'frei'});
 if(js)await(0,eval)('(async()=>{'+js+'})()');
 const[art,was]=z.ort.split(':'),norm=s=>String(s).toLowerCase().replace(/[\s-]/g,'');
 if(art==='insel'){geh(...window.startOrt);return}
 if(art==='stadt'){geh(42.5,67.5);return}
 if(/^\d/.test(art)){geh(...art.split(',').map(q=>+q+.5));return}
 if(art==='fenster'){const[k,t]=was.split('/');geh(42.5,67.5);openPanel(k,t);await warte(300);return $('panelB').textContent.length||$('panelB').querySelector('canvas,img')?'':'Fenster '+k+' ist leer oder unbekannt'}
 const saal=Object.keys(HALLE).find(h=>h===was||norm(HALLE[h].n)===norm(was));if(saal){halleRein(1,saal);return}
 const tier=Object.keys(TIERE).find(i=>i===norm(was)||norm(TIERE[i].n)===norm(was)),t=TOOLS.find(q=>q.k===was)||TOOLS.find(q=>norm(q.n)===norm(was)||q.k==='museumg'&&was==='museum');
 if(!tier&&!(t&&BIG.includes(t.k)))return'Gebäude „'+was+'“ gibt es nicht. Möglich: '+TOOLS.filter(q=>BIG.includes(q.k)).map(q=>q.k).join(' ');
 // Bewohner richten sich nur auf der Hauptinsel selbst ein
 const X=tier?Math.floor(window.startOrt[0])-1:58,Y=tier?Math.floor(window.startOrt[1])-5:63;if(tier)for(let x=X-2;x<X+5;x++)for(let y=Y-1;y<Y+7;y++)setTile(x,y,{k:'frei'});
 setTile(X,Y,tier?{k:'house',b:tier}:t.k==='house'?{k:'house',o:1}:{k:t.k});
 geh(X+1,Y+4.5);if(art==='innen'){await warte(400);enterHouse(1,X,Y)}}"""
if verg and not alt:
    sp.run(['git','-C',W,'fetch','-q','origin','main']);tmp=tempfile.TemporaryDirectory()
    q=sp.run(['git','-C',W,'archive','origin/main'],capture_output=True,check=True).stdout;sp.run(['tar','-x','-C',tmp.name],input=q,check=True)
    vor=sp.Popen([sys.executable,os.path.abspath(__file__),*a,*(['--js',js] if js else [])],env={**os.environ,'SPIEL':tmp.name,'VORHER':'1'},stdout=sp.PIPE,text=True)
import insel_test as I
def f(g):
    e=g.evaluate;e("$('col').value='#5b8def'");I.spielen(g,1,'Anna',True);e("window.startOrt=[chars[1].x/T,chars[1].y/T]");stand=0
    for n,z in enumerate(szenen,1):
        name=f'v{n:02d}'+('_vorher' if alt else '')
        if z['ort']=='menue':
            e("logout()");g.wait_for_timeout(4000)
            e("([m,d])=>{window.testUhr=m;window.testDatum=new Date(d)-Date.now()}",[{'morgen':7,'mittag':12,'abend':20.5,'nacht':23}[z['zeit']],DATUM[z['datum']]]);g.wait_for_timeout(5000)
            if z is not szenen[-1]:I.pruefe('menue muss die letzte Szene sein',False)
        else:
            q=e(STELLE,[z,ZEIT[z['zeit']],DATUM[z['datum']],js])
            if q:I.pruefe(q,False);continue
            g.mouse.move(640,400)
            for _ in range(abs(z['zoom']-stand)):g.mouse.wheel(0,100 if z['zoom']>stand else -100);g.wait_for_timeout(30)
            stand=z['zoom'];g.wait_for_timeout(2500 if z['ort'].startswith('fenster') else 3500)
        I.bild(g,name)
    if alt:I._bilder.clear()
    elif verg:
        vor.wait();l=I._bilder[:];I._bilder.clear();I.SPALTEN[0]=2
        for q in l:
            if os.path.exists(I.BILDER+q+'_vorher.png'):I._bilder.append(q+'_vorher')
            else:I.pruefe('Vorher-Bild zu '+q+' fehlt',False)
            I._bilder.append(q)
    for n,s in enumerate(a,1):
        if not alt:print(f'  v{n:02d} = {s}')
for q in os.listdir(I.BILDER):
    if re.fullmatch(r'v\d\d(_vorher)?\.png',q) and ('_vorher' in q)==bool(alt):os.remove(I.BILDER+q)
I.los(f)
