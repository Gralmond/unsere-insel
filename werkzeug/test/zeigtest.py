"""Fisch aus dem Inventar herzeigen: Auswahl, Herumlaufen, live bei der anderen Person, Wegstecken, von selbst weg, ruhig in der Hand, Controller."""
from insel_test import *
def f(a,b):
    e=a.evaluate;E=b.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]&&partnerDa()",'Anna sieht Ben');warte(b,"partnerDa()",'Ben sieht Anna')
    for g in(a,b):g.evaluate("window.testDatum=new Date('2027-07-10T12:00')-Date.now();window.testZeit=10-Date.now()/6e4;0")
    F=e("(()=>{const l=[1,5,12,30,60,100].map(i=>FISH[i]);l.forEach((f,i)=>{caught(1,f,i%4);if(i%2)legP(1,'f:'+f.id,nimmG(1,'f:'+f.id,1))});delete held[1];savePlayer(1);return l.map(f=>f.id)})()")
    e("()=>{for(let x=38;x<48;x++)for(let y=64;y<72;y++)setTile(x,y,{k:'frei'});chars[1].x=42.5*T;chars[1].y=67.5*T;chars[1].dx=0;chars[1].dy=1;sofort=1}");E("()=>{chars[2].x=44*T;chars[2].y=67.5*T;chars[2].dx=0;chars[2].dy=1;sofort=1}")
    e("openPanel('inv','fisch')");pruefe('Verschieben bleibt',e("$('panelB').querySelectorAll('.fach').length")>0);e("[...$('panelB').querySelectorAll('.unter button')][1].click()");n=e("$('panelB').querySelectorAll('.zeigl .karte').length");pruefe('alle Fische zur Wahl, auch private',n>=6,str(n));a.wait_for_timeout(1500);bild(a,'zeig_wahl')
    i=F[4];vor=e(f"fischHab(1,'{i}')");e(f"zeigFisch(1,'{i}')");pruefe('hält den Fisch',e("FISH[held[1].i].id")==i and e('panel')is None);pruefe('Bestand unverändert',e(f"fischHab(1,'{i}')")==vor)
    warte(b,f"held[1]&&FISH[held[1].i].id==='{i}'",'Ben sieht den Fisch');a.wait_for_timeout(5500);pruefe('bleibt in der Hand',e("!!held[1]"));bild(a,'zeig_hand');bild(b,'zeig_partner')
    x=e('chars[1].x');a.bring_to_front();a.keyboard.down('a');a.wait_for_function(f'chars[1].x<{x}-60',timeout=15000);pruefe('läuft damit herum',e("!!held[1]"));a.keyboard.up('a')
    pruefe('Hinweis zum Wegstecken',warte(a,"$('hint').textContent.includes('Fisch wegstecken')",'Hinweis') is not False);a.keyboard.press('q');pruefe('Q steckt weg',e("!held[1]"));warte(b,"!held[1]",'Ben sieht es auch')
    e(f"zeigFisch(1,'{i}');pick(1,1)");warte(a,"!held[1]",'Werkzeug nehmen steckt weg');e("pick(1,0)")
    e(f"zeigFisch(1,'{i}');nimmG(1,'f:{i}',99);nimmP(1,'f:{i}',99)");warte(a,"!held[1]",'weggegebener Fisch verschwindet')
    e(f"zeigFisch(1,'{F[0]}');mach('winken')");pruefe('Geste macht die Hände frei',e("!held[1]"))
    e(f"caught(1,FISH[3],0)");pruefe('frischer Fang wie bisher',e("held[1].until<Infinity&&!held[1].zeig"));e('delete held[1]')
    # Controller
    e("""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}}}""");takt(a,False)
    def kn(i):e("i=>kn(i,true)",i);zeichne(a);e("i=>kn(i,false)",i);zeichne(a,2)
    kn(4);e("if(chatAuf)closeChat();pick(1,0);fischZeig=false;openPanel('inv','fisch')");zeichne(a,2);kn(7);pruefe('RT wechselt zu Herzeigen',e('fischZeig'));e("padAuf({e:$('panelB').querySelector('.zeigl .karte')})");kn(0);pruefe('A zeigt den Fisch',e('zeigtFisch(1)'));zeichne(a,2);kn(1);pruefe('B steckt ihn weg',not e('zeigtFisch(1)'))
    kn(15);pruefe('Gesten haben den Knopf',e("[...$('emos').querySelectorAll('button')].some(b=>b.textContent.includes('Fisch zeigen'))"));bild(a,'zeig_gesten')
los(f,2)
