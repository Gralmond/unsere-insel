"""Menüs (Pause, Bauen, Inventar, Hauptmenü) nur mit dem Controller am Steam Deck (1280x800): Reiter, zweite Reihe, Regler, Schalter, Zurück, und alle bisherigen Funktionen sind noch da."""
from insel_test import *
PAD="""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}};dispatchEvent(new Event('gamepadconnected'))}"""
def f(a):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True)
    e("mySlot=1");e(PAD)
    # bildgenau drücken: kein Knopfdruck geht zwischen zwei Bildern verloren
    takt(a,False)
    def kn(i,t=0):e("i=>kn(i,true)",i);zeichne(a);e("i=>kn(i,false)",i);zeichne(a,2)
    kn(13)
    if e('chatAuf'):kn(1)
    text=lambda:e("$('panelB').textContent")
    def zu(reiter):
        for _ in range(12):
            if e('tab')==reiter:return True
            kn(5)
        return pruefe('Reiter '+reiter+' mit RB erreichbar',False)
    def hin(js,was,richtung=(13,15,12,14)):
        # mit dem Steuerkreuz bis zum gesuchten Knopf: prüft, dass es einen Weg gibt
        ok=e("""js=>{const z=(0,eval)(js);if(!z)return'fehlt';const k=e=>e?.closest?.('button,input,select'),sieh=new Set,st=[[pad.x,pad.y]];
          const key=()=>{const t=k(padUnter());return t};let n=0;const start=key();const wege=[[start,pad.x,pad.y]];sieh.add(start);
          while(wege.length&&n++<400){const[t,x,y]=wege.shift();if(t===z){padAuf({e:z});return''}
            for(const d of[[0,1],[1,0],[0,-1],[-1,0]]){if(t?.type==='range'&&d[0])continue;t?.scrollIntoView?.({block:'nearest'});padZeig(x,y,true);if(t){const r=t.getBoundingClientRect();padZeig(r.left+r.width/2,r.top+r.height/2,true)}padSprung('panel',...d);const q=key();if(q&&!sieh.has(q)){sieh.add(q);wege.push([q,pad.x,pad.y])}}}
          return'kein Weg'}""",js)
        return pruefe(was+' mit dem Steuerkreuz erreichbar',ok=='',ok)
    K=lambda t:"[...$('panel').querySelectorAll('button')].find(b=>b.textContent.includes('"+t+"'))"
    kn(9,1200);pruefe('Pause offen',e('panel')=='pause');w(300);bild(a,'menue_pause')
    for t in('Weiterspielen','Jetzt speichern','Speichern und neu laden','Einladungslink','Zum Hauptmenü'):hin(K(t),t)
    zu('ton');hin("$('panelB').querySelector('input[type=range]')",'Musikregler');v=e('laut.m');kn(14);pruefe('Regler verstellt die Musik',e('laut.m')<v)
    zu('grafik');hin(K('Schnee'),'Schneeschalter');s=e('schneeAn()');kn(0);pruefe('Schnee umgeschaltet',e('schneeAn()')!=s);kn(0);pruefe('und zurück',e('schneeAn()')==s)
    hin(K('Kleine Karte'),'Kleine Karte');s=e('miniAn');kn(0);pruefe('Karte umgeschaltet',e('miniAn')!=s);kn(0)
    hin(K('Akku'),'Akku');kn(0);pruefe('Akku sparen an',e("localStorage.getItem('insel-akku')")=='1');hin(K('Akku'),'Akku');kn(0)
    hin(K('Niedrig'),'Qualität');kn(0);pruefe('Qualität umgestellt',e("localStorage.getItem('insel-grafik')")=='1');e("wertAendern(OPT().querySelector('#gfx'),'2')");w(300);bild(a,'menue_grafik')
    zu('anzeige');hin("$('panelB').querySelectorAll('input[type=range]')[1]",'Größe Leisten')
    for t in('Normale Größe','Automatisch'):hin(K(t),t)
    zu('steuer');pruefe('zeigt von selbst die Controllerhilfe','Linker Stick' in text());kn(7);pruefe('RT wechselt zur Tastatur','WASD' in text());w(300);bild(a,'menue_steuerung')
    zu('konto')
    for t in('Ändern','Abmelden','Insel zurücksetzen'):hin(K(t),t)
    kn(1)
    pruefe('B schließt',e('panel') is None)
    kn(2,1000);pruefe('Bauen offen',e('panel')=='bauen')
    for t in e('BAUTABS.map(q=>q[0])'):
        zu(t);pruefe('Bauen '+t+' hat Auswahl',e("$('panelB').querySelectorAll('.karte').length")>0);hin(K('Entfernen'),'Entfernen in '+t)
    zu('boden');k=e('bodenKat');kn(7);pruefe('RT wechselt die Bodenart',e('bodenKat')!=k);hin(K('Rand:'),'Rand');kn(0);pruefe('Ränder klappen auf','Ziegelkante' in text());hin(K('Ziegelkante'),'Ziegelkante');kn(0);pruefe('Rand gewählt',e('bodenE')>=0);e('bodenE=-1')
    hin("$('panelB').querySelector('.frage')",'Erklärung');kn(0);pruefe('Erklärung klappt auf','Perlen pro Feld' in text());kn(0);w(300);bild(a,'menue_bauen')
    hin("$('panelB').querySelectorAll('.karte')[3]",'Karte');kn(0);pruefe('Karte gewählt, Fenster zu',e('panel') is None and e('chars[1].tool')>0);e('pick(1,0)');w(300)
    kn(3,1000);pruefe('Inventar offen',e('panel')=='inv');zu('alles');hin("$('panelB').querySelector('button.fach')",'Fach');n=e("privat(1,'wood')");kn(0);pruefe('A verschiebt ein Stück',e("privat(1,'wood')")==n+1);w(300);bild(a,'menue_inventar')
    for t in('Köder und Rute','Möbelkatalog','Privat'):hin(K(t),t)
    zu('kleid');hin(K('Garderobe öffnen'),'Garderobe');kn(1);pruefe('B schließt das Inventar',e('panel') is None)
    # Garderobe, Post, Lexikon, Beruf
    auf=lambda k:(e("k=>openPanel(k)",k),zeichne(a,2),pruefe(k+' hat die Leiste links',e("document.querySelector('.fenster').classList.contains('menue')&&$('panelN').childElementCount>1")))
    e("Object.assign(stats[1].got,{'k:t1':1});caught(1,FISH[0],1);stats[1].job=null")
    auf('gard');hin(K('Zöpfe'),'Frisur');kn(0);pruefe('Frisur gewechselt',e('chars[1].look.h')==2);hin(K('Anziehen wie'),'Partnerlook')
    for s in'olutgb':zu(s);pruefe('Garderobe '+s+' zeigt etwas',len(text())>10)
    zu('o');hin(K('Anziehen'),'Anziehen');o=e('chars[1].look.o||0');kn(0);pruefe('Oberteil gewechselt',(e('chars[1].look.o||0'))!=o)
    auf('post');hin(K('Brief schreiben'),'Brief schreiben');kn(0);pruefe('Schreiben offen',e('tab')=='neu')
    for s in('Abschicken','verstecken','Himmel'):hin(K(s),s)
    hin("$('briefI').closest('.brief')&&$('panelB').querySelectorAll('.saetze button')[0]",'Satz');kn(0);pruefe('Satz übernommen',len(e('entwurf.s'))>3);e("entwurf.s=''");zu('aus')
    auf('lex');hin("$('panelB').querySelector('.fkarte')",'Fisch');kn(0);pruefe('Fischseite offen',e('lexAuf')==e('FISH[0].id') or bool(e('lexAuf')));w(300);bild(a,'menue_fisch');kn(5);pruefe('RB führt von der Fischseite zur nächsten Gruppe',not e('lexAuf') and e('tab')=='r')
    for s in('t','m','x','b','garten','leute'):zu(s);pruefe('Lexikon '+s,len(text())>20)
    auf('job');pruefe('ohne Beruf gleich die Auswahl',e('tab')=='alle');hin("$('panelB').querySelectorAll('.ware button')[1]",'Annehmen');kn(0);pruefe('Beruf angenommen, zeigt Mein Beruf',bool(e('stats[1].job')) and e('tab')=='mein' and 'Aufträge' in text());hin(K('Liefern'),'Liefern');e('closePanel()')
    # alle übrigen Fenster: RB einmal reihum, jeder Bereich zeigt etwas und nichts ragt seitlich heraus
    for k in('heute','erf','kat','bag','shop','rat','hotel','mode','moebelhaus','angler','museum','forscher','kunsth','job','post','lex','gard'):
        e("k=>openPanel(k)",k);zeichne(a,2);n=e("$('panelN').childElementCount");pruefe(k+' hat eine Leiste links',n>1);da=set()
        for _ in range(n):
            da.add(e("panel+'/'+tab"));pruefe(k+' '+e("panel+'/'+tab")+' passt hinein',len(text())>10 and e("$('panelB').scrollWidth-$('panelB').clientWidth")<2 and e("$('panelN').querySelectorAll('.p1').length")==1);kn(5)
        pruefe(k+' alle Bereiche erreicht',len(da)==n,str(da) if len(da)!=n else '');kn(1);pruefe(k+' mit B zu',e('panel') is None)
    for k in('album','karte','cafe','gaertnerei','restaurant','musik','craft','truhe'):
        if k=='truhe':e("kasten={x:60,y:62};setTile(60,62,{k:'truhe',c:{wood:3}})")
        e("k=>openPanel(k)",k);zeichne(a,2);pruefe(k+' ohne Leiste, passt hinein',len(text())>10 and e("document.querySelector('.fenster').classList.contains('ohne')&&$('panelB').scrollWidth-$('panelB').clientWidth<2"));kn(1)
    # Hauptmenü mit erfundenem Konto
    e("()=>{localStorage.setItem('konten',JSON.stringify({'anna@test':{island,slot:1}}));sessionStorage.setItem('ich','anna@test')}");a.reload()
    warte(a,"!$('s-home').hidden&&!$('playB').disabled",'Hauptmenü mit Konto');e(PAD);takt(a,False);kn(13);e("padErst('start')")
    an=lambda:e("padUnter()?.closest('button')?.id")
    pruefe('Zeiger steht auf Spielen',an()=='playB',an());kn(15);pruefe('rechts davon Steuerung',an()=='helpB',an());kn(0);pruefe('Steuerung offen',not e("$('s-help').hidden"))
    pruefe('Controllerhilfe zuerst','Linker Stick' in e("$('s-help').textContent"));pruefe('ohne Scrollen',e("$('menuKarte').scrollHeight-$('menuKarte').clientHeight")<3);bild(a,'menue_haupt')
    kn(12);pruefe('hoch zur Auswahl',e("!!padUnter()?.closest('#s-help button')"));kn(1);pruefe('B schließt die Karte',e("$('s-help').hidden"))
    e("padErst('start')");kn(14);pruefe('links davon Einladen',an()=='inviteB',an());kn(14);pruefe('dann Figur',an()=='lookB',an());kn(0);pruefe('Figur offen',not e("$('s-look').hidden"));kn(1)
    e("padErst('start')");kn(0);warte(a,'+mode===1','Spielen startet das Spiel')
los(f)
