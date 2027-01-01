# Controller und Steam Deck (1280x800): Anmelden, laufen, Karte, Inventar, Bauen, Pause
from insel_test import *
PAD="""()=>{window.G={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0})),timestamp:1};navigator.getGamepads=()=>[G];window.kn=(i,v)=>{G.buttons[i]={pressed:v,value:+v}};dispatchEvent(new Event('gamepadconnected'))}"""
def f(a):
    e=a.evaluate;w=a.wait_for_timeout;spielen(a,1,'Anna',True);e(PAD)
    def kn(i):e("i=>kn(i,true)",i);w(160);e("i=>kn(i,false)",i);w(900)
    x=e('chars[1].x');e('G.axes=[1,0,0,0]');w(1500);e('G.axes=[0,0,0,0]');pruefe('laufen mit dem Stick',e('chars[1].x')>x)
    for n,i in(('karte',12),('inv',3),('bauen',2),('pause',9)):kn(i);pruefe('Knopf öffnet '+n,e('panel')==n);bild(a,'pad_'+n);kn(1);e('closePanel()')
los(f)
