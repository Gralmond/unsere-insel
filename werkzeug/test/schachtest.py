"""Schach: gegen ein Tier und zu zweit spielen, Regeln im Brett, Controller, Remis, Aufgeben, verlorene Nachricht. Die Regeln selbst rechnet der Test mit bekannten Zugzahlen nach."""
from insel_test import *
def f(a,b):
    e=a.evaluate;E=b.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]&&partnerDa()",'Anna sieht Ben');warte(b,"partnerDa()",'Ben sieht Anna')
    pruefe('Zugzahlen stimmen',e("(()=>{const p=(z,t)=>{const l=SCHACH.zuege(z);return t===1?l.length:l.reduce((s,m)=>s+p(SCHACH.zieh(z,m),t-1),0)};return p(SCHACH.start(),3)})()")==8902)
    takt(a,False);takt(b,False)
    # zu zweit: Einladung, Schäfermatt
    e("openPanel('spiel','schach')");bild(a,'schach_wahl');pruefe('Leiste mit allen Tischspielen',e("$('panelN').childElementCount===BSPIEL.length"))
    e("fragen('schach')");warte(b,"$('einlad').style.display==='flex'",'Einladung kommt an');E("$('einlad').querySelector('.p1').click()");warte(a,"SP?.k==='schach'",'Spiel beginnt bei Anna');warte(b,"SP?.k==='schach'",'Spiel beginnt bei Ben')
    w,s=(a,b) if e('SP.ich')==1 else (b,a);pruefe('verschiedene Farben',w.evaluate('SP.ich')==1 and s.evaluate('SP.ich')==-1)
    def zug(g,o,von,nach):
        n=g.evaluate('SP.hist.length');g.evaluate("([v,n])=>{const q=t=>'abcdefgh'.indexOf(t[0])+(8-t[1])*8;BRETT.tipp(q(v));BRETT.tipp(q(n))}",[von,nach]);warte(o,f'SP.hist.length==={n+1}',von+nach+' kommt an')
    s.evaluate("BRETT.tipp(12)");pruefe('nicht am Zug: nichts passiert',s.evaluate('SP.wahl')==-1)
    zug(w,s,'e2','e4');zug(s,w,'e7','e5');zug(w,s,'f1','c4');zug(s,w,'b8','c6')
    w.evaluate("BRETT.tipp(60)");pruefe('König kann nicht über Figuren',w.evaluate("document.querySelectorAll('.feld.ziel').length")==2);w.evaluate("BRETT.tipp(60)")
    # verlorene Nachricht: kommt von selbst noch einmal
    w.evaluate("window.alteSend=send;send=()=>{};0");w.evaluate("BRETT.tipp(59);BRETT.tipp(31)");w.wait_for_timeout(2300);pruefe('Zug ging verloren',s.evaluate('SP.hist.length')==4);w.evaluate("send=window.alteSend;0");warte(s,'SP.hist.length===5','Zug wird nachgeschickt')
    s.evaluate("spSend({a:'remis'});SP.gefragt=1");warte(w,'SP.angebot','Remisangebot kommt an');bild(w,'schach_remis');w.evaluate("[...document.querySelectorAll('.hilfe button')][1].click()");warte(s,'!SP.gefragt','Ablehnung kommt an')
    zug(s,w,'g8','f6');w.evaluate("BRETT.tipp(31);BRETT.tipp(13)");warte(s,'SP.fertig','Matt kommt an');warte(w,'SP.fertig','Matt')
    pruefe('Sieg und Niederlage gezählt',w.evaluate("stats[+mode].got['sg:schach']")==1 and not s.evaluate("stats[+mode].got['sg:schach']") and s.evaluate("stats[+mode].got['sn:schach']")==1);pruefe('alle Figuren sichtbar, auch der bedrohte König',s.evaluate("(()=>{const l=[...document.querySelectorAll('.feld img')];return l.length===SP.z.b.filter(Boolean).length&&l.every(i=>{const r=i.getBoundingClientRect(),f=i.parentElement.getBoundingClientRect();return r.width>f.width*.7&&r.left>=f.left&&r.right<=f.right+1})&&!!document.querySelector('.feld.bedroht img')})()"));bild(s,'schach_matt')
    for g in(a,b):g.evaluate('spielEnde(true)')
    # gegen ein Tier, nur mit dem Controller
    e("""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}}}""")
    a.bring_to_front()
    def kn(i):e("i=>kn(i,true)",i);zeichne(a);e("i=>kn(i,false)",i);zeichne(a,2)
    for st in(0,2):
        e("s=>{schachStufe=s;spielStart('schach','bounty',2)}",st);zeichne(a,2);kn(13) if not e('padAn') else None
        pruefe('Anna beginnt mit Weiß',e('SP.ich')==1 and e('SP.dran')==1)
        e("padAuf({e:document.querySelectorAll('.feld')[52]})");kn(0);pruefe('Bauer gewählt',e('SP.wahl')==52,str(e('SP.wahl')));kn(12);kn(12);pruefe('zwei Felder hoch',e("padUnter()===document.querySelectorAll('.feld')[36]"))
        if st:bild(a,'schach_wahlfeld')
        kn(0);warte(a,'SP.hist.length===2',"Bounty zieht");pruefe('Bounty zieht regelgerecht',e("SCHACH.zuege(SP.hist[1]).includes(SP.zug)"))
        if st:bild(a,'schach_brett')
        e("BRETT.zurueck()");pruefe('Zug zurück',e('SP.hist.length')==0);e('spielEnde(true)')
    # Umwandlung, Patt, en passant, Rochade
    e("spielStart('schach','bounty',2)");e("SP.z={b:Array(64).fill(0),w:1,r:0,e:-1,h:0};SP.z.b[9]=1;SP.z.b[60]=6;SP.z.b[31]=-6;SP.z.b[40]=-4;drawPanel();BRETT.tipp(9);BRETT.tipp(1)");pruefe('Umwandlung fragt nach',e('SP.umw.length')==4);bild(a,'schach_umwandlung')
    e("document.querySelectorAll('.sumw')[1].click()");pruefe('Springer gewählt',e('SP.z.b[1]')==2);e('spielEnde(true)')
    e("spielStart('schach','bounty',2);[...document.querySelectorAll('.sknopf button')].find(b=>b.textContent.includes('Aufgeben')).click()");pruefe('Aufgeben am Anfang sofort',e('SP')is None)
los(f,2)
