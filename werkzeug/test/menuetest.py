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
