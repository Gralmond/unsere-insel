# Möbel auf halben Feldern: setzen, Überlappung, aufnehmen, sitzen, Speichern und Neuladen, zweiter Spieler, alte Möbel, Fabrik bleibt auf ganzen Feldern
import os
os.environ.setdefault('GRAFIK','0')
from insel_test import *
def f(a,b):
    e=a.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben')
    e("""()=>{for(let x=58;x<62;x++)for(let y=60;y<68;y++)setTile(x,y,{k:'frei'});setTile(58,61,{k:'house',o:1});
      window.I=f=>ITEMS.find(f).id;window.STUHL=I(i=>i.sit&&i.w===1&&i.d===1&&!i.e);window.BREIT=I(i=>!i.e&&!i.f&&i.w===2&&i.d===1&&!i.zi);window.BILD=I(i=>i.e==='w'&&i.w===1);window.TEP=I(i=>i.e==='r');
      for(const i of[STUHL,BREIT,BILD,TEP])stats[1].got['m:'+i]=9;savePlayer(1);enterHouse(1,58,61)}""")
    warte(a,"chars[1].room==='58_61'",'im Haus');a.wait_for_timeout(600);e("window.HAUS='58_61'")
    setz=lambda i,x,z:e("([i,x,z])=>{if(!deco)setDeco(true);if(deco.id!==i)hold(i);const it=itemOf(i);decoClick({x,z,wx:x,wall:it.e==='w'});return deco.cell}",[i,x,z])
    teile=lambda:e("JSON.parse(JSON.stringify(roomOf(HAUS).items))")
    ids=e("[STUHL,BREIT,BILD,TEP]")
    # alte Möbel ohne Zusatz bleiben auf ganzen Feldern
    e("setItem(HAUS,'0_1',{i:STUHL,r:0})");pruefe('altes Möbel steht wie bisher',e("platzVon('0_1',roomOf(HAUS).items['0_1']).join()")=='0,1')
    setz(ids[0],2.02,1.97);t=teile();pruefe('Stuhl auf halbem Feld',t.get('1_1',{}).get('h')==3,str(t))
    setz(ids[0],2.5,2.0);pruefe('überlappt nicht',len(teile())==2)
    setz(ids[0],3.02,1.97);pruefe('direkt daneben passt',teile().get('2_1',{}).get('h')==3)
    setz(ids[1],4.9,1.5);pruefe('breites Möbel',e("Object.entries(roomOf(HAUS).items).some(([k,v])=>v.i===BREIT&&platzVon(k,v)[0]===4)"),str(teile()))
    setz(ids[2],2.0,0);pruefe('Bild an der Wand auf halbem Feld',teile().get('1_0w',{}).get('h')==1)
    setz(ids[3],2.3,3.2);n=len(teile());pruefe('Teppich liegt',n==6,str(n))
    setz(ids[0],3.0,4.4);pruefe('Platz vor der Tür bleibt frei',len(teile())==n)
    e("()=>{const S=sizeOf(HAUS);window.ok=Object.entries(roomOf(HAUS).items).every(([k,v])=>{const it=itemOf(v.i),[x,y]=platzVon(k,v),[w,d]=dims(it,v.r);return x>=0&&x+w<=S.w&&(it.e==='w'||y+d<=S.d)})}");pruefe('alles im Raum',e('ok'))
    a.wait_for_timeout(700);a.wait_for_timeout(300)
    pruefe('zweiter Spieler sieht dasselbe',warte(b,"(rooms['58_61']?.items['1_1']?.h)===3",'Abgleich'));pruefe('Räume gleich',b.evaluate("JSON.stringify(Object.entries(rooms['58_61'].items).sort())")==e("JSON.stringify(Object.entries(rooms[HAUS].items).sort())"))
    e("hold(null)");e("decoMove({x:2,z:2})");pruefe('Mitte getroffen',e("deco.over")=='1_1');bild(a,'moebel')
    e("decoClick({x:2.4,z:2.4})");pruefe('aufnehmen',e("deco.id===STUHL")and'1_1'not in teile());e("decoClick({x:2.02,z:1.97})");pruefe('wieder hingestellt',teile().get('1_1',{}).get('h')==3)
    e("setDeco(false)")
    e("()=>{const c=chars[1];c.x=2*T;c.y=2.95*T;c.dx=0;c.dy=-1;actIn(1)}");pruefe('sitzt mittig auf dem Stuhl',e("chars[1].sit&&Math.abs(chars[1].x/T-2)<.1&&Math.abs(chars[1].y/T-2)<.1"))
    e("standUp(chars[1])");pruefe('neben dem Stuhl ist frei, darauf nicht',e("inRoomFree(HAUS,1.25,2)&&!inRoomFree(HAUS,1.75,2)"))
    pruefe('nichts gilt als übereinander',e("wirr().moebel.length")==0)
    vor=e("JSON.stringify(Object.entries(rooms[HAUS].items).sort())");a.wait_for_timeout(1500);a.reload();gast(a)
    pruefe('nach dem Neuladen unverändert',e("JSON.stringify(Object.entries(rooms['58_61'].items).sort())")==vor)
    # Fabrik: ganze Felder, Waren fließen wie bisher vom Betrieb übers Band in die Kiste
    spielen(a,1,'Anna')
    e("""()=>{for(let x=58;x<62;x++)for(let y=70;y<76;y++)setTile(x,y,{k:'frei'});setTile(58,71,{k:'fabrik'});const F='58_71',m=Object.keys(MACH).find(k=>!MACH[k].in),s=itemOf(m).w;window.MA=m;setItem(F,'2_2',{i:m,r:1});setItem(F,(2+s)+'_2',{i:'band',r:1});setItem(F,(3+s)+'_2',{i:'band',r:1});setItem(F,(4+s)+'_2',{i:'kiste',r:0,t:Date.now(),c:{}});window.KI=(4+s)+'_2';enterHouse(1,58,71)}""")
    warte(a,"chars[1].room==='58_71'",'in der Fabrik');a.wait_for_timeout(500)
    pruefe('Waren kommen in der Kiste an',e("Object.keys(flows('58_71').N[KI].in).length>0"))
    e("()=>{setDeco(true);hold('band');decoMove({x:9.1,z:6.9})}");pruefe('Fabrik rastet auf ganzen Feldern',e("deco.cell.x%1===0&&deco.cell.y%1===0"))
los(f,2,(1000,640))
