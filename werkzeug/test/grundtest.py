# Zu zweit anmelden, laufen, alle Fenster öffnen, speichern und packen. Dauert etwa zwei Minuten.
from insel_test import *
FENSTER=['inv','bauen','karte','lex','day','erf','craft','kat','shop','fab','rat','hotel','gast','gard','museum','kunsth','album','post','pause']
def f(a,b):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True);spielen(b,2,'Ben');w(2000);bild(a,'welt')
    x=e('chars[1].x');a.keyboard.down('d');w(1200);a.keyboard.up('d');w(800);print('laufen:',x,'->',e('chars[1].x'),'| Partner sieht',b.evaluate('chars[1].x'))
    for k in FENSTER:
        e("k=>openPanel(k)",k);w(700);n=e("$('panelB').textContent.length");print(f'{k}:{n}' if n>20 else f'!! {k} ist leer ({n})',end='  ')
        bild(a,'fenster_'+k);e('closePanel()')
    print();print('packen verlustfrei:',e("""()=>{for(const f of FISH)caught(1,f,1);const s=clone(stats[1]),q=entpacke(packe(s)),o=x=>JSON.stringify(Object.entries(x).filter(y=>y[1]).sort());return o(s.rec)===o(q.rec)&&FISH.every(f=>(q.got['f:'+f.id]||0)-(q.spent['f:'+f.id]||0)===(s.got['f:'+f.id]||0)-(s.spent['f:'+f.id]||0))}"""))
los(f,2)
