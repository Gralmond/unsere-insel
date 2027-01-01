"""Prüfen, testen, Version erhöhen, hochladen und warten, bis alles online ist. Ein Befehl für alles:
  python3 werkzeug/veroeffentlichen.py "was sich geändert hat" [--tiere a,b] [--pad] [--test eigener_test.py] [--nur-pruefen]
--nur-pruefen testet schon vor dem Ok, ohne hochzuladen. Ist danach keine Datei mehr geändert worden, überspringt das Hochladen diese Tests.
Dauert etwa 2 bis 5 Minuten, nach --nur-pruefen etwa eine. Im Hintergrund starten oder mit langem Zeitlimit. Bricht beim ersten Fehler ab, dann ist nichts hochgeladen."""
import subprocess as sp,sys,re,os,time,json,hashlib
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(W);a=sys.argv[1:]
def opt(n):
    if n in a:i=a.index(n);v=a[i+1];del a[i:i+2];return v
def flag(n):
    if n in a:a.remove(n);return True
def lauf(*c,still=False):
    r=sp.run(c,capture_output=True,text=True);o=(r.stdout+r.stderr).strip()
    if o and not still:print('   '+o[-1500:].replace('\n','\n   '),flush=True)
    return r.returncode,o
def halt(t):print('ABGEBROCHEN:',t);sys.exit(1)
MERK='/tmp/insel-geprueft.json'
def stand(): # Fingerabdruck aller Dateien außer der Anleitung: gleicher Stand, gleiches Testergebnis
    h=hashlib.sha256()
    for f in sorted(set(sp.run(['git','ls-files','-z','-co','--exclude-standard'],capture_output=True,text=True).stdout.split('\0'))):
        if f and not f.endswith('.md') and os.path.isfile(f):h.update(f.encode()+b'\0'+hashlib.sha256(open(f,'rb').read()).digest())
    return h.hexdigest()
def gemerkt():
    try:return json.load(open(MERK))
    except (OSError,ValueError):return {}
tiere=opt('--tiere');eigen=opt('--test');pad=flag('--pad');nur=flag('--nur-pruefen')
if not a and not nur:halt('Bitte kurz beschreiben, was sich geändert hat.')
if lauf('git','branch','--show-current',still=True)[1]!='main':halt('nicht auf main')
lauf('git','fetch','-q','origin',still=True)
if lauf('git','rev-list','--count','HEAD..origin/main',still=True)[1]!='0':halt('Auf GitHub liegt schon etwas Neueres. Erst git pull.')
print('1 Code prüfen',flush=True)
if lauf('node','werkzeug/wo.cjs','--pruefen')[0]:halt('Fehler im Code')
g=lauf('git','status','--porcelain','-uall',still=True)[1].splitlines();dat=[q.split(maxsplit=1)[1].split(' -> ')[-1].strip('"') for q in g]
for f in dat:
    if os.path.isfile(f) and f.endswith(('.js','.cjs','.html','.py','.md','.json')) and re.search(r'sb_secret_\w{8}|eyJhbGciOi\w+\.\w{30}|ghp_\w{20}',open(f,encoding='utf8').read()):halt(f'{f} enthält einen geheimen Schlüssel')
    if re.search(r'echt\.json|\.env$',f):halt(f'{f} darf nicht ins öffentliche Projekt')
spiel=[f for f in dat if not f.startswith('werkzeug/') and not f.endswith('.md') and f!='.gitignore']
tests=([['grundtest.py']] if spiel or nur else [])+([['tiertest.py',tiere]] if tiere else [])+([['padtest.py']] if pad else [])+([[eigen]] if eigen else [])
for t in tests:
    name=' '.join(t);vor=stand()
    if not nur and gemerkt().get(name)==vor:print('2 Test',name,'ist für genau diesen Stand schon bestanden');continue
    print('2 Test',*t,flush=True)
    if lauf(sys.executable,'werkzeug/test/'+t[0],*t[1:])[0]:halt('Test '+t[0]+' ist durchgefallen')
    if stand()==vor:json.dump({**gemerkt(),name:vor},open(MERK,'w'))
    else:halt('Während des Tests wurde etwas geändert. Bitte noch einmal prüfen.')
if nur:print('GEPRÜFT: alles in Ordnung, nichts hochgeladen.');sys.exit()
if not dat:halt('Es gibt nichts Neues.')
i=open('index.html',encoding='utf8').read();alt=int(re.search(r'spiel\.js\?v=(\d+)',i)[1]);neu=alt
if spiel:
    neu=alt+1
    for f in('index.html','world.js'):
        t=open(f,encoding='utf8').read();open(f,'w',encoding='utf8').write(t.replace(f'?v={alt}',f'?v={neu}'))
lauf('node','werkzeug/wo.cjs','--liste',still=True);lauf('git','add','-A',still=True)
if lauf('git','-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-qm',(f'v{neu}: ' if spiel else '')+a[0])[0]:halt('Commit ging nicht')
if lauf('git','push','-q','origin','main')[0]:halt('Hochladen ging nicht, der Commit liegt aber bereit')
h=lauf('git','rev-parse','HEAD',still=True)[1];print('3 Hochgeladen, warte auf GitHub',flush=True)
for _ in range(60):
    time.sleep(10);r,o=lauf('gh','run','list','--limit','5','--json','headSha,status,conclusion',still=True)
    try:q=[x for x in json.loads(o) if x['headSha']==h]
    except ValueError:continue
    if q and q[0]['status']=='completed':
        if q[0]['conclusion']!='success':halt('GitHub meldet: '+q[0]['conclusion'])
        print(f'FERTIG: v{neu} ist online.'+(' Spielern sagen: Speichern und neu laden.' if spiel else ' Nur Werkzeuge, Spieler müssen nichts tun.'));sys.exit()
halt('GitHub braucht ungewöhnlich lange. Später mit gh run list nachsehen.')
