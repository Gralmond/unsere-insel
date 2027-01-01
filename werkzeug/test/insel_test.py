"""Testgerüst: startet das Spiel in einem unsichtbaren Browser mit erfundener Insel, ohne Internet und ohne echte Daten.
Benutzung:  from insel_test import *;  def f(a,b): ...;  los(f, 2, (1280,800))
Jeder Test prüft selbst mit pruefe(was, ok) und endet mit Fehlercode 1, wenn etwas nicht stimmt.
Bilder landen in $BILDER (Vorgabe /tmp/insel-test), alle zusammen klein in blatt_TEST.jpg. Einzelbilder nur bei Verdacht ansehen."""
import os,sys,math
from PIL import Image,ImageDraw,ImageStat
from playwright.sync_api import sync_playwright
HIER=os.path.dirname(os.path.abspath(__file__));SPIEL=os.path.normpath(os.environ.get('SPIEL',HIER+'/../..'))+'/'
BILDER=os.environ.get('BILDER','/tmp/insel-test')+'/';os.makedirs(BILDER,exist_ok=True)
# Ersatz für Supabase: speichert nur im Testbrowser, zwei Fenster reden über BroadcastChannel miteinander
FAKE=r"""window.supabase={createClient(){const K=()=>JSON.parse(localStorage.getItem('konten')||'{}'),me=()=>sessionStorage.getItem('ich');return{removeChannel:async()=>{},auth:{getSession:async()=>({data:{session:me()?{user:{email:me()}}:null}}),signInWithPassword:async({email,password})=>{if(password!=='geheim123')return{error:{message:'Invalid login credentials'}};sessionStorage.setItem('ich',email);return{}},signOut:async()=>sessionStorage.removeItem('ich'),updateUser:async()=>({})},rpc(f,a){if(f!=='load_island')return this.rpc1(f,a);const q={v:'',gt(c,v){q.v=v;return q},order(){q.o=1;return q},limit(){return q},then(ok,no){return new Promise(r=>setTimeout(()=>{let l=Object.entries(JSON.parse(localStorage.getItem('fake')||'{}')).map(([path,data])=>({path,data}));if(q.o)l.sort((x,y)=>x.path<y.path?-1:1);l=l.filter(x=>x.path>q.v).slice(0,1000);r({data:l})},20)).then(ok,no)}};return q},rpc1:async(f,a)=>{const k=K();if(f==='my_island')return{data:k[me()]?[k[me()]]:[]};if(f==='join_island'){if(Object.values(k).some(q=>q.island===a.p_island&&q.slot===a.p_slot))return{error:{message:'SCHON_VERGEBEN'}};k[me()]={island:a.p_island,slot:a.p_slot};localStorage.setItem('konten',JSON.stringify(k));return{}}if(f==='island_info'){const d=JSON.parse(localStorage.getItem('fake')||'{}');return{data:[1,2].map(s=>({slot:s,name:d['players/p'+s]?.name||null,taken:Object.values(k).some(q=>q.island===a.p_island&&q.slot===s)}))}}const db=JSON.parse(localStorage.getItem('fake')||'{}');
if(f==='load_island')return{data:Object.entries(db).map(([path,data])=>({path,data}))};
a.p_data?db[a.p_path]=a.p_data:delete db[a.p_path];localStorage.setItem('fake',JSON.stringify(db));return{}},
channel(n){const b=new BroadcastChannel(n),h={};const c={on(t,f,cb){h[f.event]=cb;return c},send(m){b.postMessage(m)},
subscribe(cb){b.onmessage=e=>h[e.data.event]({payload:e.data.payload});setTimeout(()=>cb('SUBSCRIBED'),50);return c}};return c}}}}"""
# macht aus der leeren Insel eine kleine Stadt mit viel Geld (Figur 1)
STADT=r"""()=>{const s=stats[1];Object.assign(s.got,{coin:900000,wood:20000,stone:20000,berry:500,veg:500,brett:9000,ziegel:9000,'st:2':1,'st:3':1,'st:4':1,'gs:2':1,'gs:3':1,'gs:4':1,'gs:5':1,'area:ost':1,'area:sued':1,'area:insel':1});savePlayer(1);window.testWetter='sonne';window.testZeit=5-(Date.now()/6e4)%40;
 for(let x=26;x<64;x++)for(let y=60;y<82;y++)if(natural(x,y))setTile(x,y,{k:'frei'});
 const B=(x,y,b,r,q)=>{const d={b};if(r)d.r=r;if(q!==undefined)d.q=q;bodenmap[x+'_'+y]=d};
 for(let x=30;x<56;x++){for(const y of[67,71])B(x,y,'platte4');B(x,68,'randl',1);B(x,69,x%8===5?'dreissig':'mitte',1);B(x,70,'randl',3)}
 for(let y=60;y<67;y++){B(41,y,'randl',0);B(42,y,'mittegelb',0);B(43,y,'randl',2);B(40,y,'platteb');B(44,y,'platteb')}
 for(const y of[67])for(const x of[41,42,43])B(x,y,'asphalt');for(const y of[68,69,70])B(38,y,'zebra');B(35,69,'gully');B(50,70,'park');B(51,70,'park');
 for(let x=46;x<53;x++)for(let y=62;y<66;y++)B(x,y,'schiefer');B(48,63,'schieferb');B(50,64,'schieferb',1);
 for(let x=31;x<38;x++)for(let y=61;y<65;y++)B(x,y,'diag');for(let x=30;x<36;x++)B(x,73,'rot',0);B(33,73,'rad');for(let x=30;x<36;x++)B(x,75,'erde');B(35,76,'erde');for(let x=38;x<44;x++)B(x,74,'tritt');for(let x=46;x<50;x++)for(let y=73;y<77;y++)B(x,y,(x+y)%2?'galaxie':'galaxie');for(let x=52;x<55;x++)for(let y=73;y<76;y++)B(x,y,'kopfw');B(40,76,'herzen');B(42,76,'kreis');
 bodenV++;
 const D=(x,y,d,r=0,f=0)=>setTile(x,y,{k:dekoArt(d,r),d,...(r?{r}:{}),...(f?{f}:{})});
 D(31,68,'auto',0);D(45,70,'bulli',2);D(42,62,'taxi',1);D(41,64,'cabrio',3);D(52,68,'eiswagen',0);D(48,68,'fahrrad');
 for(const x of[32,36,46,54]){D(x,67,'gaslaterne');D(x,71,'bogenlampe')}D(37,67,'ampel');D(39,71,'fussampel');D(33,71,'parkbank',2);D(48,71,'eisenbank',2);D(51,67,'telefonzelle');D(45,67,'briefkasten');D(34,67,'muelleimer');D(49,67,'hydrant');D(44,65,'getraenke');
 D(49,62,'springbrunnen');D(47,62,'blumenvase');D(52,62,'blumenvase');D(46,65,'bistro');D(32,62,'schirmtisch');D(35,62,'schirmtisch',0,1);D(37,63,'uhr');D(31,61,'kuebelbaum');
 [['b_birke',30,65],['b_weide',38,65],['b_ahorn',45,61],['b_zypresse',53,61],['b_zypresse',53,64],['hortensie',47,66],['hortensie',49,66],['tulpen',50,66],['fels1',52,72],['b_tanne',56,72],['b_kugel',38,72]].forEach(([d,x,y])=>D(x,y,d));
 for(let x=46;x<53;x++)if(x!==49)setTile(x,61,{k:'fence',a:'eisen'});for(let y=62;y<65;y++){setTile(45,y,{k:'fence',a:'hecke'})}
 [[1,2,31,59],[2,0,33,59],[3,4,35,59],[4,3,37,59],[5,1,47,59],[1,3,49,59]].forEach(([m,f,x,y],i)=>setTile(x,y,{k:'house',m,f,w:i+1,u:i}));
 for(let x=30;x<36;x++)setTile(x,77,{k:'fence',a:['weiss','mauer','ziegel'][Math.floor((x-30)/2)]})}"""
TYP={'html':'text/html','js':'text/javascript','webp':'image/webp','css':'text/css'}
# Bildtakt in der Hand des Tests: takt(g,False) hält das Zeichnen an (spart fast die ganze Rechenzeit), zeichne(g) macht dann gezielt ein Bild.
TAKT=r"""(()=>{const o=window.requestAnimationFrame.bind(window);let q=[],an=true,vor=0;window.__n=0;
const ruf=f=>o(t=>{window.__n++;f(t)});window.requestAnimationFrame=f=>an?ruf(f):(q.push(f),0);
window.__takt=v=>{an=v;if(v)q.splice(0).forEach(ruf)};
window.__zeichne=()=>new Promise(ok=>o(t=>{vor=Math.max(t,vor+70);window.__n++;try{q.splice(0).forEach(f=>f(vor))}finally{ok()}}))})()"""
def takt(g,an):g.evaluate('v=>__takt(v)',an)
def zeichne(g,n=1):
    for _ in range(n):g.evaluate('__zeichne()')
def warte(g,js,was,sek=25):
    # wartet genau so lange wie nötig statt fester Sekunden
    try:g.wait_for_function(js,polling=40,timeout=sek*1000);return True
    except Exception:return pruefe(was+' (nach %d Sekunden nicht)'%sek,False)
_bilder=[];_falsch=[];SPALTEN=[0]
def pruefe(was,ok,mehr=''):
    if not ok:_falsch.append(was)
    if not ok or mehr:print('  ok ' if ok else '  FALSCH ',was,mehr,flush=True)
    return ok
def los(fn,n=1,groesse=(1280,800)):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=b.new_context(viewport={'width':groesse[0],'height':groesse[1]});fehler=[];ctx.add_init_script(TAKT);ctx.add_init_script("localStorage.getItem('insel-grafik')||localStorage.setItem('insel-grafik','"+os.environ.get('GRAFIK','2')+"')")
        def datei(r):
            f=r.request.url.split('insel.test/')[1].split('#')[0].split('?')[0] or 'index.html'
            if not os.path.exists(SPIEL+f):fehler.append('fehlt: '+f);return r.fulfill(status=404,body='')
            r.fulfill(path=SPIEL+f,content_type=TYP.get(f.rsplit('.',1)[-1],'application/octet-stream'))
        ctx.route('http://insel.test/**',datei);ctx.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(body=FAKE,content_type='application/javascript'));ctx.route('https://upload.wikimedia.org/**',lambda r:r.abort())
        pg=[]
        for i in range(n):
            g=ctx.new_page();g.set_default_timeout(120000);g.on('pageerror',lambda e:fehler.append('JS: '+str(e)+' '+str(e.stack)[:400]))
            g.on('console',lambda m:m.type=='error' and 'WebGL' not in m.text and 'ERR_FAILED' not in m.text and fehler.append(m.text[:500]))
            g.goto('http://insel.test/' if not pg else pg[0].url);gast(g);pg.append(g)
        try:fn(*pg)
        except Exception as e:_falsch.append('Abbruch: '+str(e)[:300]);print('  ABBRUCH',str(e)[:300])
        finally:
            b.close();l=list(dict.fromkeys(fehler))[:10];blatt()
            print('ERGEBNIS: alles in Ordnung' if not l and not _falsch else 'ERGEBNIS: FEHLER\n  '+'\n  '.join(l+_falsch))
    sys.exit(1 if l or _falsch else 0)
def blatt():
    if not _bilder:return
    n=len(_bilder);c=SPALTEN[0] or min(5,math.ceil(math.sqrt(n)));w=1500//max(c,2);g=Image.open(BILDER+_bilder[0]+'.png');h=w*g.height//g.width;im=Image.new('RGB',(w*c,(h+14)*math.ceil(n/c)),(30,34,50));d=ImageDraw.Draw(im)
    for k,q in enumerate(_bilder):im.paste(Image.open(BILDER+q+'.png').convert('RGB').resize((w,h),Image.LANCZOS),(k%c*w,k//c*(h+14)+14));d.text((k%c*w+4,k//c*(h+14)+1),q,fill=(255,255,255))
    z=BILDER+'blatt_'+os.path.basename(sys.argv[0]).replace('.py','')+'.jpg';im.save(z,quality=82);print('Sammelbild:',z)
def bild(g,name):
    g.screenshot(path=BILDER+name+'.png');_bilder.append(name)
    if max(ImageStat.Stat(Image.open(BILDER+name+'.png').convert('L')).stddev)<6:pruefe('Bild '+name+' ist leer oder einfarbig',False)
def gast(g):warte(g,"__n>0&&!$('s-login').hidden",'Hauptmenü erscheint');g.evaluate('guestMode()');warte(g,'ready','Insel lädt');takt(g,False)
def spielen(g,platz,name,stadt=False):
    g.fill('#name',name);g.click(f'[data-m="{platz}"]');warte(g,'+mode==%d'%platz,'Spiel startet')
    takt(g,True)
    if stadt:g.evaluate(STADT)
    n=g.evaluate('__n');warte(g,f'__n>{n}+2','Insel wird gezeichnet')
