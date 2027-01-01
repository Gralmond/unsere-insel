"""Mühle: zu zweit (Setzen, Mühle, Wegnehmen, verlorene Nachricht, Ende), gegen ein Tier, Springen, Zug zurück, Controller."""
from insel_test import *
def f(a,b):
    e=a.evaluate;E=b.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]&&partnerDa()",'Anna sieht Ben');warte(b,"partnerDa()",'Ben sieht Anna');takt(a,False);takt(b,False)
    e("openPanel('spiel','muehle')");w(700);bild(a,'muehle_wahl');e("fragen('muehle')");warte(b,"$('einlad').style.display==='flex'",'Einladung');E("$('einlad').querySelector('.p1').click()");warte(a,"SP?.k==='muehle'",'Anna im Spiel');warte(b,"SP?.k==='muehle'",'Ben im Spiel')
    h,d=(a,b) if e('SP.ich')==1 else (b,a)
    def tipp(g,o,*p):
        n=g.evaluate('SP.hist.length');g.evaluate("l=>l.forEach(i=>document.querySelectorAll('.mpunkt')[i].click())",list(p));warte(o,f'SP.hist.length==={n+1}',f'Zug {p} kommt an')
    d.evaluate("document.querySelectorAll('.mpunkt')[5].click()");pruefe('nicht am Zug',d.evaluate('SP.hist.length')==0)
    tipp(h,d,0);tipp(d,h,8);tipp(h,d,1);tipp(d,h,9);h.evaluate("document.querySelectorAll('.mpunkt')[2].click()");pruefe('Mühle fragt nach dem Stein',h.evaluate("SP.nimm?.length")==2 and h.evaluate("document.querySelectorAll('.mpunkt.nimm').length")==2);bild(h,'muehle_nimm')
    h.evaluate("document.querySelectorAll('.mpunkt')[2].click()");pruefe('Zug lässt sich überlegen',h.evaluate("!SP.nimm&&SP.hist.length")==4)
    # Nachricht geht verloren und kommt von selbst nach
    h.evaluate("window.echt=send;send=()=>{};0");h.evaluate("[2,8].forEach(i=>document.querySelectorAll('.mpunkt')[i].click())");w(2300);pruefe('Zug ging verloren',d.evaluate('SP.hist.length')==4);h.evaluate("send=window.echt;0");warte(d,'SP.hist.length===5','kommt nach');pruefe('Stein ist weg',d.evaluate('SP.z.b[8]')==0)
    # Ziehphase und Ende: heller Stein schließt die Mühle, dunkel hat nur noch zwei
    for g in(a,b):g.evaluate("SP.z={b:[1,1,0,1,0,0,0,0,-1,0,0,-1,0,-1,0,0,0,0,0,0,0,0,1,0],w:1,r:[0,0],h:0};SP.dran=SP.ich>0?1:2;drawPanel()")
    h.evaluate("document.querySelectorAll('.mpunkt')[3].click()");pruefe('Ziele nur entlang der Linien',h.evaluate("document.querySelectorAll('.mpunkt.ziel').length")==2,str(h.evaluate("document.querySelectorAll('.mpunkt.ziel').length")))
    h.evaluate("[2,8].forEach(i=>document.querySelectorAll('.mpunkt')[i].click())");warte(h,'SP.fertig','Ende hell');warte(d,'SP.fertig','Ende dunkel');pruefe('Sieg gezählt',h.evaluate("stats[+mode].got['sg:muehle']")==1 and not d.evaluate("stats[+mode].got['sg:muehle']"));bild(d,'muehle_ende')
    for g in(a,b):g.evaluate('spielEnde(true)')
    # allein mit dem Controller
    a.bring_to_front();e("""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}}}""")
    def kn(i):e("i=>kn(i,true)",i);zeichne(a);e("i=>kn(i,false)",i);zeichne(a,2)
    kn(13);e("closeChat();schachStufe=2;spielStart('muehle','bounty',2)");zeichne(a,2);e("padAuf({e:document.querySelectorAll('.mpunkt')[0]})");kn(15);pruefe('Steuerkreuz geht zum nächsten Punkt',e("padUnter()?.closest('.mpunkt')===document.querySelectorAll('.mpunkt')[1]"));kn(0);warte(a,'SP.hist.length===2','Bounty setzt');pruefe('Steine liegen',e('SP.z.b[1]')==1 and e("SP.z.b.filter(f=>f<0).length")==1)
    # jeder Punkt ist mit dem Steuerkreuz erreichbar
    pruefe('alle 24 Punkte erreichbar',e("""()=>{const P=[...document.querySelectorAll('.mpunkt')],da=new Set([0]),q=[0];while(q.length){const i=q.shift();for(const d of[[0,1],[0,-1],[1,0],[-1,0]]){padAuf({e:P[i]});padSprung('panel',...d);const j=P.indexOf(padUnter()?.closest('.mpunkt'));if(j>=0&&!da.has(j)){da.add(j);q.push(j)}}}return da.size}""")==24)
    e("BRETT.zurueckM()");pruefe('Zug zurück',e('SP.hist.length')==0)
    e("SP.z={b:[1,0,0,0,1,0,0,0,-1,-1,0,0,0,-1,-1,0,1,0,0,0,0,0,0,0],w:1,r:[0,0],h:0};SP.dran=1;drawPanel();document.querySelectorAll('.mpunkt')[0].click()");pruefe('mit drei Steinen springen',e("document.querySelectorAll('.mpunkt.ziel').length")==17,str(e("document.querySelectorAll('.mpunkt.ziel').length")))
los(f,2)
