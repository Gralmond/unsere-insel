# Für zwischendurch: startet das Spiel, läuft ein Stück und öffnet nur die Fenster, die zu den geänderten Dateien gehören.
# Aufruf: schnelltest.py            (sieht selbst nach, was seit der letzten Veröffentlichung geändert wurde)
#         schnelltest.py hotel,lex  (genau diese Fenster)
# Ersetzt den Grundtest nicht: vor dem Hochladen läuft immer der große.
import os,sys,subprocess as sp
os.environ.setdefault('GRAFIK','0')
from insel_test import *
ZU={'angeln':'lex','fische':'lex','beruf':'fab','werk':'fab shop rat','bewohner':'rat gast','nachbarn':'rat album','erfolge':'erf day','spiel':'shop lex day','forscher':'museum','foto':'album','garten':'bauen lex','gemaelde':'kunsth museum','kunst':'kunsth museum','haus':'craft kat','hotel':'hotel gast','insel':'rat gard','kleider':'gard','karte':'karte bauen','laeden':'museum shop','menu':'pause inv bauen','post':'post','sichern':'pause','stadt':'bauen','wege':'bauen','boden':'bauen','stile':'kat','truhe':'inv','welt':'rat karte'}
if len(sys.argv)>1:F=sys.argv[1].split(',')
else:
    d=sp.run(['git','-C',SPIEL,'status','--porcelain'],capture_output=True,text=True).stdout.splitlines();F=[]
    for q in d:F+=ZU.get(os.path.basename(q[3:]).split('.')[0],'').split()
    F=list(dict.fromkeys(F)) or ['inv','bauen','pause']
def f(a):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True)
    x=e('chars[1].x');a.keyboard.down('d');w(900);a.keyboard.up('d');pruefe('Figur läuft',e('chars[1].x')>x)
    for k in F:e("k=>openPanel(k)",k);w(250);pruefe(f'Fenster {k}',e("$('panelB').textContent.length")>20);e('closePanel()')
    w(800);bild(a,'schnell');print('  geprüft:',', '.join(F))
los(f,1,(800,500))
