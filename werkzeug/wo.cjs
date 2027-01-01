// Wegweiser durch den Code. Zeigt genau die gesuchte Stelle statt ganzer Dateien.
//   node werkzeug/wo.cjs NAME [NAME ...]   Definition (ganzer Text, hübsch umbrochen wenn lang) und alle Stellen, die NAME benutzen
//   node werkzeug/wo.cjs --datei garten.js alle Namen einer Datei mit Zeile und Länge
//   node werkzeug/wo.cjs --suche wort      Namen, die „wort“ enthalten
//   node werkzeug/wo.cjs --liste           schreibt werkzeug/WEGWEISER.md neu
//   node werkzeug/wo.cjs --pruefen         Schreibfehler und doppelte Namen in allen Dateien
if(!process.execArgv.includes('--expose-internals')){const r=require('child_process').spawnSync(process.execPath,['--expose-internals','--no-warnings',__filename,...process.argv.slice(2)],{stdio:'inherit'});process.exit(r.status)}
const fs=require('fs'),path=require('path'),acorn=require('internal/deps/acorn/acorn/dist/acorn'),W=path.join(__dirname,'..');
const html=fs.readFileSync(W+'/index.html','utf8'),klassisch=[...html.matchAll(/<script src="\.\/(\w+\.js)/g)].map(m=>m[1]);
const teile=fs.readdirSync(W).filter(f=>f.endsWith('.js')).map(f=>({f,t:fs.readFileSync(W+'/'+f,'utf8'),ab:1,modul:!klassisch.includes(f)}));
// das große Skript in index.html
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))teile.push({f:'index.html',t:m[1],ab:html.slice(0,m.index).split('\n').length,modul:false});
const fehler=[],alle=[];
const namen=p=>!p?[]:p.type==='Identifier'?[p.name]:p.type==='ObjectPattern'?p.properties.flatMap(q=>namen(q.value||q.argument)):p.type==='ArrayPattern'?p.elements.flatMap(namen):p.type==='AssignmentPattern'?namen(p.left):[];
for(const d of teile){let a;try{a=acorn.parse(d.t,{ecmaVersion:'latest',sourceType:d.modul?'module':'script',locations:true})}catch(e){fehler.push(`${d.f}:${(e.loc?.line||1)+d.ab-1} ${e.message}`);continue}
 const neu=(n,k,art)=>alle.push({n,f:d.f,z:k.loc.start.line+d.ab-1,l:k.end-k.start,s:d.t.slice(k.start,k.end),art,modul:d.modul});
 const geh=b=>{for(let k of b){if(k.type==='ExportNamedDeclaration'&&k.declaration)k=k.declaration;if(k.type==='FunctionDeclaration'||k.type==='ClassDeclaration')neu(k.id.name,k,'f');else if(k.type==='VariableDeclaration')for(const v of k.declarations)for(const n of namen(v.id))neu(n,v,/Function/.test(v.init?.type||'')?'f':k.kind==='let'?'let':'w');
  else if(k.type==='ExpressionStatement'&&k.expression.type==='CallExpression'&&/Function/.test(k.expression.callee.type)&&k.expression.callee.body.type==='BlockStatement')geh(k.expression.callee.body.body)}};geh(a.body)}
// doppelte Namen: alle klassischen Skripte teilen sich einen Namensraum
{const d=teile.filter(q=>!q.modul),r=[...klassisch.map(f=>d.find(q=>q.f===f)),...d.filter(q=>q.f==='index.html')].filter(Boolean),da={};for(const q of r){let a;try{a=acorn.parse(q.t,{ecmaVersion:'latest'})}catch{continue}for(const k of a.body){const l=k.type==='VariableDeclaration'&&k.kind!=='var'?k.declarations.flatMap(v=>namen(v.id)):k.type==='FunctionDeclaration'||k.type==='ClassDeclaration'?[k.id.name]:[];for(const n of l){if(da[n])fehler.push(`doppelter Name ${n}: ${da[n]} und ${q.f}`);da[n]=q.f}}}}
const[erst,...rest]=process.argv.slice(2);
if(erst==='--pruefen'){console.log(fehler.length?fehler.join('\n'):`${teile.length} Skripte in Ordnung, keine doppelten Namen`);process.exit(fehler.length?1:0)}
if(erst==='--datei'){for(const q of alle.filter(q=>q.f===rest[0]))console.log(`${q.z}\t${q.n}\t${q.l}`);process.exit()}
if(erst==='--suche'){for(const q of alle.filter(q=>q.n.toLowerCase().includes(rest[0].toLowerCase())))console.log(`${q.f}:${q.z}  ${q.n}  ${q.s.slice(0,110).replace(/\n/g,' ')}`);process.exit()}
if(erst==='--liste'){let o='# Wegweiser (automatisch erzeugt mit `node werkzeug/wo.cjs --liste`)\n\nJe Datei: Zweck, dann Funktionen und Tabellen (ab drei Zeichen). Nicht ganz lesen, sondern mit `grep` oder `node werkzeug/wo.cjs NAME` suchen.\n';
 for(const d of teile){const k=d.t.match(/^\s*\/\/ ?(.*)/)?.[1]?.replace(/ Wird (vor|nach) .*geladen\.?/,'').slice(0,150)||'',l=[...new Set(alle.filter(q=>q.f===d.f&&q.n.length>2&&(q.art==='f'||q.l>200)).map(q=>q.n))];o+=`\n**${d.f}** ${d.f==='index.html'?'Anmeldung, Speichern, Live-Verbindung, Regeln, Hauptschleife':k}\n${l.join(' ')}\n`}fs.writeFileSync(__dirname+'/WEGWEISER.md',o);console.log('WEGWEISER.md',o.length,'Zeichen');process.exit()}
const huebsch=s=>{if(s.length<260)return s;const P=['prettier',path.join(process.execPath,'../../lib/node_modules/prettier')];const{spawnSync}=require('child_process');const v=/^(async )?function|^class/.test(s)?s:'const '+s;const r=spawnSync('prettier',['--parser','babel','--print-width','170','--single-quote'],{input:v,encoding:'utf8'});return r.status===0?r.stdout.trim():s};
for(const n of[erst,...rest].filter(Boolean)){const d=alle.filter(q=>q.n===n);if(!d.length){console.log(`„${n}“ nicht gefunden. Ähnlich: ${[...new Set(alle.filter(q=>q.n.toLowerCase().includes(n.toLowerCase())).map(q=>q.n))].slice(0,12).join(' ')}`);continue}
 for(const q of d){const t=huebsch(q.s);console.log(`\n== ${q.f}:${q.z} ${n}\n${t.length>5000?t.slice(0,5000)+`\n… gekürzt (${q.l} Zeichen)`:t}`)}
 const re=new RegExp('(?<![\\w$.])'+n.replace(/\$/g,'\\$')+'(?![\\w$])','g'),b={};for(const k of teile)k.t.split('\n').forEach((z,i)=>{const c=(z.match(re)||[]).length;if(c)(b[k.f]=b[k.f]||[]).push(i+k.ab)});console.log('benutzt in: '+Object.entries(b).map(([f,l])=>f+':'+l.slice(0,8).join(',')+(l.length>8?' …('+l.length+')':'')).join('  '))}
