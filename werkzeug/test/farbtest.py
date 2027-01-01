# Eigene Farben für Hut, Hose und Schuhe: Regler ziehen, Partner sieht es, bleibt nach dem Neuladen, Zurücksetzen.
import os
os.environ.setdefault('GRAFIK','0')
from insel_test import *
def f(a,b):
    e=a.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]",'Ben ist da')
    e("""()=>{for(const c of CLOTHES)if(c.p)stats[1].got['k:'+c.s+c.id]=1;savePlayer(1);wear({t:'fischer',l:'jeans',u:'sneaker'});openPanel('gard','t')}""");takt(a,False);zeichne(a);a.wait_for_timeout(1500);bild(a,'hut_original')
    # Oberteile: der Pulli nimmt die Grundfarbe, die Jeansjacke bekommt eine eigene
    for o,was in((0,"chars[1].col"),(9,"chars[1].look.oc")):
        e("o=>{wear({o});tab='o';drawPanel()}",o);vor=e(was+"||''");bv=e("document.querySelector('.spiegel').src")
        e("()=>{const r=document.querySelector('.farbzug');r.value=300;r.dispatchEvent(new Event('input',{bubbles:true}))}");a.wait_for_timeout(300);zeichne(a);a.wait_for_timeout(200)
        pruefe(f'Oberteil {o} ändert sich beim Ziehen',e("document.querySelector('.spiegel').src")!=bv);e("()=>document.querySelector('.farbzug').dispatchEvent(new Event('change',{bubbles:true}))")
        pruefe(f'Oberteil {o} gespeichert',e(was)!=vor and e("istFarbe("+was+")"));a.wait_for_timeout(1200);bild(a,f'oberteil_{o}')
    for s,k,h in(('t','tc',330),('l','lc',130),('u','uc',45)):
        e("s=>{tab=s;drawPanel()}",s)
        vor=e("document.querySelector('.spiegel').src")
        e("h=>{const r=document.querySelector('.farbzug');r.value=h;r.dispatchEvent(new Event('input',{bubbles:true}))}",h);a.wait_for_timeout(300);zeichne(a);a.wait_for_timeout(200)
        pruefe('Bild ändert sich beim Ziehen: '+k,e("document.querySelector('.spiegel').src")!=vor)
        pruefe('beim Ziehen wird noch nichts gespeichert: '+k,not e("k=>chars[1].look[k]||''",k))
        e("()=>{const r=document.querySelector('.farbzug');r.dispatchEvent(new Event('change',{bubbles:true}))}");pruefe('gespeichert: '+k,e("k=>istFarbe(chars[1].look[k])",k))
        a.wait_for_timeout(1200);bild(a,'regler_'+s)
    e("()=>{tab='stil';drawPanel()}");a.wait_for_timeout(300);bild(a,'aussehen');e('closePanel()');takt(a,True)
    l=e('chars[1].look');warte(b,"chars[1].look.tc==='%s'&&chars[1].look.lc==='%s'&&chars[1].look.uc==='%s'"%(l['tc'],l['lc'],l['uc']),'Partner sieht die Farben',20)
    a.reload();gast(a);pruefe('Farben beim Anmelden noch da',e("extra.tc")==l['tc']);spielen(a,1,'Anna');pruefe('Farben nach dem Neuladen noch da',e("chars[1].look.uc")==l['uc'])
    e("()=>{openPanel('gard','t')}");a.wait_for_timeout(300);a.click('.farbkasten button');pruefe('Originalfarbe setzt zurück',e("!chars[1].look.tc"))
    e("()=>wear({tc:hslHex(100,60,50)})");a.wait_for_timeout(200)
    for i in range(3):e("()=>{if(!window.__p){const r=document.querySelector('.farbzug').getBoundingClientRect();pad.da=1;pad.x=r.left+r.width/2;pad.y=r.top+r.height/2;window.__p=1;window.__h=+document.querySelector('.farbzug').value}padSprung('panel',1,0)}");a.wait_for_timeout(150)
    pruefe('Steuerkreuz verstellt den Farbton dreimal',e("Math.abs(+document.querySelector('.farbzug').value-Math.min(355,__h+45))<7"),e("[__h,document.querySelector('.farbzug').value]"));e('pad.da=0')
    e("()=>wear({tc:'kaputt'})");pruefe('ungültige Farbe wird ignoriert',e("!chars[1].look.tc"));pruefe('Farbumrechnung',e("['#4a78b8','#ffffff','#101010','#c8473d'].every(x=>{const y=hslHex(...hexHsl(x));return[1,3,5].every(i=>Math.abs(parseInt(x.slice(i,i+2),16)-parseInt(y.slice(i,i+2),16))<5)})"))
los(f,2)
