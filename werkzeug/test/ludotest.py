"""Ab nach Hause!: ganze Runde zu zweit mit zwei Tieren (beide Geräte rechnen dasselbe), verlorene Nachrichten, Aussteigen, allein gegen Tiere mit dem Controller."""
from insel_test import *
SCHNELL="window.eil=setInterval(()=>{if(SP?.k!=='ludo')return;SP.bis=SP.bis?1:0;if(SP.rollt)SP.rollt=1;BRETT.ludoTakt()},25);0"
SELBST="window.selbst=setInterval(()=>{if(SP?.k!=='ludo'||SP.fertig||SP.reihe||SP.lauf||SP.rollt||SP.S.wer!==SP.platz)return;const L=LUDO.darf(SP.S);SP.S.wurf?L.length>1&&document.querySelector('.lkann')?.click():document.querySelector('.lwurf')?.click()},40);0"
def f(a,b):
    e=a.evaluate;E=b.evaluate;spielen(a,1,'Anna',True);spielen(b,2,'Ben');warte(a,"remote[2]&&partnerDa()",'Anna sieht Ben');warte(b,"partnerDa()",'Ben sieht Anna');takt(a,False);takt(b,False)
    e("ludoArt=1;openPanel('spiel','ludo')");w=a.wait_for_timeout;w(800);bild(a,'ludo_wahl');e("fragen('ludo')");warte(b,"$('einlad').style.display==='flex'",'Einladung');E("$('einlad').querySelector('.p1').click()");warte(a,"SP?.k==='ludo'",'Anna im Spiel');warte(b,"SP?.k==='ludo'",'Ben im Spiel')
    pruefe('gleiche Plätze',e("[0,1,2,3].map(p=>BRETT.ludoName(p)).join()")==E("[0,1,2,3].map(p=>BRETT.ludoName(p)).join()"),e("[0,1,2,3].map(p=>BRETT.ludoName(p)).join()"))
    for g in(a,b):g.evaluate(SCHNELL);g.evaluate(SELBST)
    warte(a,"SP.S.pos.flat().filter(v=>v>=0).length>=4",'Figuren unterwegs',90)
    # Nachrichten gehen verloren
    e("window.echt=send;send=(x,y)=>{if(x!=='spiel')echt(x,y)};0");w(2500);e("send=echt;0");warte(b,f"SP.S.n>{E('SP.S.n')}+5",'nach Funkloch geht es weiter',30)
    e("clearInterval(eil);clearInterval(selbst);0");w(900);bild(a,'ludo_brett');e(SCHNELL);e(SELBST)
    warte(a,'SP.fertig','Runde zu Ende bei Anna',240);warte(b,'SP.fertig','Runde zu Ende bei Ben',30)
    pruefe('beide haben denselben Endstand',e("JSON.stringify([SP.S.pos,SP.S.sieger,SP.S.n])")==E("JSON.stringify([SP.S.pos,SP.S.sieger,SP.S.n])"));bild(b,'ludo_ende')
    for g in(a,b):g.evaluate("clearInterval(eil);clearInterval(selbst);spielEnde(true)")
    # Ben steigt aus: ein Tier übernimmt
    takt(a,True);takt(b,True);warte(a,'partnerDa()','Anna sieht Ben wieder');takt(a,False);takt(b,False)
    e("fragen('ludo')");warte(b,"$('einlad').style.display==='flex'",'zweite Einladung');E("$('einlad').querySelector('.p1').click()");warte(a,"SP?.k==='ludo'&&!SP.fertig",'zweite Runde');warte(b,"SP?.k==='ludo'",'zweite Runde Ben');E("spielEnde(true)");warte(a,"SP.wer[2]!=='p'",'Tier übernimmt');n=e('SP.S.n');e(SCHNELL);e(SELBST);warte(a,f'SP.S.n>{n}+12','Runde geht ohne Ben weiter',40);e("clearInterval(eil);clearInterval(selbst);spielEnde(true)")
    # Controller: würfeln und ziehen nur mit A und Steuerkreuz
    a.bring_to_front();e("""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}}}""")
    def kn(i):e("i=>kn(i,true)",i);zeichne(a);e("i=>kn(i,false)",i);zeichne(a,2)
    kn(13);e("closeChat();ludoArt=2;spielStart('ludo','bounty')");e("Object.assign(SP.S,{wer:SP.platz,wurf:0,pos:[[3,12,-1,40],[],[5,-1,-1,-1],[]]});SP.zeig=SP.S.pos.map(m=>m.slice());SP.bis=1;drawPanel()");w(400);zeichne(a,3)
    pruefe('Zeiger steht auf Würfeln',e("!!padUnter()?.closest('.lwurf')"));kn(0);warte(a,'SP.S.n===1','gewürfelt')
    e("SP.S={...SP.S,wer:SP.platz,wurf:2};SP.letzter={p:0,w:2};SP.rollt=0;SP.lauf=null;SP.bis=1;drawPanel()");w(500);zeichne(a,3);pruefe('drei Figuren zur Wahl, auch die im Ziel',e("document.querySelectorAll('.lkann').length")==3,str(e("document.querySelectorAll('.lkann').length")));pruefe('Zeiger springt zur Figur',e("!!padUnter()?.closest('.lkann')"));bild(a,'ludo_pad');vor=e("JSON.stringify(SP.S.pos)");kn(0);pruefe('Figur gezogen',e("JSON.stringify(SP.S.pos)")!=vor)
los(f,2)
