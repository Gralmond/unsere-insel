# Zu zweit anmelden, laufen, alle Fenster öffnen, speichern und packen, am Ende einmal in normaler Grafik neu laden. Dauert etwa 25 Sekunden.
# Schnell, weil er nie feste Sekunden wartet (warte) und die 3D-Insel hinter den Fenstern nur auf Abruf zeichnet (takt, zeichne). Das genaue Aussehen zeigt vorschau.py.
import os
os.environ.setdefault('GRAFIK','0')
from insel_test import *
FENSTER=['inv','bauen','karte','lex','day','erf','craft','kat','shop','fab','rat','hotel','gast','gard','museum','kunsth','album','post','pause']
def f(a,b):
    e=a.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]&&chars[2].name==='Ben'",'Anna sieht Ben');warte(b,"remote[1]&&chars[1].name==='Anna'",'Ben sieht Anna');takt(b,False);bild(a,'welt')
    x=e('chars[1].x');a.keyboard.down('d');warte(a,f'chars[1].x>{x}+T/2','Figur läuft',20);a.keyboard.up('d');y=e('chars[1].x');warte(b,f'remote[1].x>{x}+T/4','Partner sieht die Bewegung',20)
    b.close();takt(a,False)
    for k in FENSTER:
        e("k=>openPanel(k)",k);zeichne(a);e('drawPanel()');pruefe(f'Fenster {k}',e("$('panelB').textContent.length")>20)
        bild(a,'fenster_'+k);e('closePanel()')
    pruefe('Spielstand packen und entpacken',e("""()=>{for(const f of FISH)caught(1,f,1);const s=clone(stats[1]),q=entpacke(packe(s)),o=x=>JSON.stringify(Object.entries(x).filter(y=>y[1]).sort());return o(s.rec)===o(q.rec)&&FISH.every(f=>(q.got['f:'+f.id]||0)-(q.spent['f:'+f.id]||0)===(s.got['f:'+f.id]||0)-(s.spent['f:'+f.id]||0))}"""))
    e("localStorage.setItem('insel-grafik','2')");a.reload();gast(a);spielen(a,1,'Anna');pruefe('nach dem Neuladen ist die Stadt noch da',e("Object.values(tiles).filter(t=>t.k==='house').length")>=6);pruefe('normale Grafik ist an',e("localStorage.getItem('insel-grafik')")=='2');takt(a,False);bild(a,'welt_normal')
los(f,2)
