# Wassertiere: jedes Bild vorhanden? Fangen, Lexikon, alle Museumssäle. Aufruf: tiertest.py [art,art]
import sys
from insel_test import *
ARTEN=(sys.argv[1] if len(sys.argv)>1 else 'forelle,abgrund').split(',')
def f(a):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True)
    ids=e('FISH.map(f=>f.id)');o=[i for i in ids if not os.path.exists(SPIEL+f'fische/{i}.webp')];u=[q for q in os.listdir(SPIEL+'fische') if q[:-5] not in ids];pruefe('jede Art hat ein Bild',not o,o or '');pruefe('kein Bild ohne Art',not u,u or '');pruefe('Kennungen eindeutig',len(set(ids))==len(ids),f'{len(ids)} Arten')
    for i in ARTEN:e("i=>{fishing[1]={};caught(1,FISH.find(f=>f.id===i),4)}",i);w(1800);bild(a,'fang_'+i)
    e("openPanel('lex')");w(2500);bild(a,'lexikon');e("i=>{lexAuf=i;drawPanel()}",ARTEN[0]);w(1200);bild(a,'lexikonseite');e('closePanel()')
    e("()=>{for(const f of FISH)stats[1].got['mu:'+f.id]=1;savePlayer(1)}")
    for q,h in(('fluss','99_98'),('teich','100_98'),('meer','101_98'),('tiefsee','102_98'),('boden','103_98')):e("h=>halleRein(1,h)",h);w(7000);bild(a,'saal_'+q)
los(f)
