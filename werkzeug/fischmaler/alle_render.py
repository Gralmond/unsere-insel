import base64,io,os,sys
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
from PIL import Image
ORT=os.path.dirname(os.path.abspath(__file__));z=ORT+'/../../fische';os.makedirs(z,exist_ok=True);tot=0
def lauf(ids):
  r=[]
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('file://'+ORT+'/neu.html');g.evaluate("window.FF=[]")
    for i in ids:
        try:u=g.evaluate("async id=>(await (ART[id]?malArt(id):malTier(id))).toDataURL()",i)
        except Exception as e:print(i,str(e)[:200],flush=True);continue
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));a=im.getchannel('A');W,H=im.size
        bb=a.point(lambda v:255 if v>24 else 0).getbbox()
        if bb[0]<1 or bb[1]<1 or bb[2]>W-1 or bb[3]>H-1:print('Rand',i,bb,(W,H),flush=True)
        w=max((bb[2]-bb[0])*1.04,(bb[3]-bb[1])*1.04*1.5,760);h=w/1.5;cx=(bb[0]+bb[2])/2;cy=(bb[1]+bb[3])/2
        im=im.transform((960,640),Image.AFFINE,(w/960,0,cx-w/2,0,h/640,cy-h/2),Image.BICUBIC).resize((480,320),Image.LANCZOS)
        im.save(f'{z}/{i}.webp',quality=84,method=6)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('file://'+ORT+'/neu.html');ids=g.evaluate("Object.keys(ART).concat(Object.keys(TIERF))")
ids=[i for i in ids if os.path.exists(f'{z}/{i}.webp') or len(sys.argv)>1]
if len(sys.argv)>1:ids=sys.argv[1].split(',')
ids=[i for i in ids if not i.startswith('fm_')][::-1]
if __name__=='__main__':
    with Pool(2) as P:P.map(lauf,[ids[k::2] for k in range(2)])
    print(sum(os.path.getsize(z+'/'+f) for f in os.listdir(z))//1024,'KB',len(os.listdir(z)),len(ids))
