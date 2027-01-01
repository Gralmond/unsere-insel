# Zu zweit anmelden, laufen, alle Fenster öffnen, speichern und packen, am Ende einmal in normaler Grafik neu laden. Dauert etwa eine Minute.
# Die Fenster laufen in einfacher Grafik und ohne den zweiten Spieler, das ist dreimal so schnell. Das genaue Aussehen zeigt vorschau.py.
import os
os.environ.setdefault('GRAFIK','0')
from insel_test import *
FENSTER=['inv','bauen','karte','lex','day','erf','craft','kat','shop','fab','rat','hotel','gast','gard','museum','kunsth','album','post','pause']
def f(a,b):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True);spielen(b,2,'Ben');w(2000);bild(a,'welt')
    x=e('chars[1].x');a.keyboard.down('d');w(1200);a.keyboard.up('d');w(800);y=e('chars[1].x');pruefe('Figur läuft',y>x);pruefe('Partner sieht die Bewegung',abs(b.evaluate('chars[1].x')-y)<6)
    b.close()
    for k in FENSTER:
        e("k=>openPanel(k)",k);w(250);n=e("$('panelB').textContent.length");pruefe(f'Fenster {k}',n>20)
        bild(a,'fenster_'+k);e('closePanel()')
    pruefe('Spielstand packen und entpacken',e("""()=>{for(const f of FISH)caught(1,f,1);const s=clone(stats[1]),q=entpacke(packe(s)),o=x=>JSON.stringify(Object.entries(x).filter(y=>y[1]).sort());return o(s.rec)===o(q.rec)&&FISH.every(f=>(q.got['f:'+f.id]||0)-(q.spent['f:'+f.id]||0)===(s.got['f:'+f.id]||0)-(s.spent['f:'+f.id]||0))}"""))
    e("localStorage.setItem('insel-grafik','2')");a.reload();w(2500);e('guestMode()');w(700);a.fill('#name','Anna');a.click('[data-m="1"]');w(4000);pruefe('nach dem Neuladen ist die Stadt noch da',e("Object.values(tiles).filter(t=>t.k==='house').length")>=6);pruefe('normale Grafik ist an',e("localStorage.getItem('insel-grafik')")=='2');bild(a,'welt_normal')
los(f,2)
