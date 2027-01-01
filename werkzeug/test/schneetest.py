"""Schneeschalter im Menü: schaltet um, merkt sich die Wahl, und an Neujahr schneit es von selbst."""
from insel_test import *
def f(a):
    spielen(a,1,'Anna',True);e=a.evaluate
    tag=lambda d:e("d=>{window.testDatum=new Date(d)-Date.now();festM.t=-1e9}",d)
    knopf=lambda:e("(()=>{const b=[...$('panelB').querySelectorAll('button')].find(b=>b.textContent.includes('Schnee'));b.click();return [...$('panelB').querySelectorAll('button')].find(b=>b.textContent.includes('Schnee')).textContent})()")
    tag('2027-07-10T12:00');e("openPanel('pause','grafik')");pruefe('im Sommer ohne Schnee',not e('schneeAn()'))
    pruefe('Knopf schaltet an','an' in knopf() and e('schneeAn()'));e("[...$('panelB').querySelectorAll('button')].find(b=>b.textContent.includes('Schnee')).scrollIntoView({block:'center'})");bild(a,'schnee_menue')
    e("closePanel()");a.wait_for_timeout(2500);bild(a,'schnee_an')
    pruefe('gemerkt',e("localStorage.getItem('insel-schnee')")=='an')
    e("openPanel('pause','grafik')");pruefe('Knopf schaltet aus',knopf().endswith('aus') and not e('schneeAn()'))
    pruefe('wieder von selbst',e("localStorage.getItem('insel-schnee')")=='')
    e("closePanel()");a.wait_for_timeout(2500);bild(a,'schnee_aus')
    tag('2027-01-01T12:00');pruefe('an Neujahr von selbst',e('schneeAn()'))
    e("openPanel('pause','grafik')");knopf();pruefe('auch an Neujahr abschaltbar',not e('schneeAn()'))
los(f)
