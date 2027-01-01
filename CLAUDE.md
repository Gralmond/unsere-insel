# Unsere Insel: Anleitung für neue Chats

Gemütliches 3D-Inselspiel für genau zwei Personen, jede am eigenen Gerät, live zusammen. Eine spielt am Steam Deck mit Controller.
Spieladresse: https://gralmond.github.io/unsere-insel/ · Jeder Push auf `main` geht sofort an die Spieler.

## So arbeiten wir
- Auf Deutsch antworten, kurz und ohne Fachbegriffe. Die Auftraggeber programmieren nicht; die Technik ist deine Sache.
- Auch alle Texte im Spiel sind auf Deutsch, freundlich und mit leisem Humor.
- Neue Ideen erst als Liste oder Bild vorschlagen, kleine klare Wünsche einfach umsetzen. Bei Geschmacksfragen zwei bis fünf gezeichnete Varianten zeigen.
- **Erst Bild, dann Ok, dann hochladen.** Jede Änderung am Spiel zuerst nur hier umsetzen, ein Bild schicken (`vorschau.py`, am besten mit `--vergleich`) und auf das Ok warten. Was man nicht sieht (Töne, Abläufe), kurz beschreiben und genauso warten. Ein Ok gilt nur für das Gezeigte.
- Nach einer Veröffentlichung immer sagen: Menü (Esc, am Deck ☰) → „🔄 Speichern und neu laden“.

## Niemals
- Andere Supabase-Projekte anfassen. Nur `mepzhecipgefryluhidv` gehört zum Spiel, und dort nur lesen.
- Inseldaten der Spieler ändern oder die Datenbank umbauen, ohne dass sie ausdrücklich zugestimmt haben.
- Nach Passwörtern fragen oder welche eintippen. Konten legen die Spieler selbst an.
- Echte Inseldaten, Namen, Mailadressen oder Schlüssel in dieses Repo legen. Es ist öffentlich.
- Bekannte Figuren oder Marken nachzeichnen. Alles ist selbst entworfen.

## Aufbau
Reines JavaScript ohne Bauschritt, dazu Three.js in `lib/`. Jede Datei sagt in der ersten Zeile, wofür sie da ist: `head -1 *.js`.
- `index.html`: Aussehen (CSS), Anmeldung, Speichern, Live-Verbindung, Spielregeln, Hauptschleife.
- Klassische Skripte (fast alle) teilen sich **einen** Namensraum: Ein doppelter `const` auf oberster Ebene legt das Spiel lahm. Vor neuen Namen suchen. Was vor dem Hauptskript lädt, darf `$`, `T` usw. erst innerhalb von Funktionen benutzen.
- Module (`import`): `world.js`, `modelle*.js`, `moebel.js`, `museum3d.js`, `spiele3d.js`, `kleider.js`. `world.js` zeichnet alles, die `modelle*.js` liefern nur Formen.
- Tiere im Wasser: Daten in `spiel.js` (alte) und `fische.js` (neue, `N(...)`), Bilder in `fische/ID.webp`, gemalt mit `werkzeug/fischmaler/`.
- Wichtige Namen: `tiles` (Felder), `rooms` (Räume), `chars` (Figuren 1 und 2), `stats` (Besitz: `got` minus `spent`), `mode` (wer bin ich), `T` (Feldgröße), `openPanel/drawPanel/closePanel`, `setTile`, `setItem`, `pay`, `bump`, `savePlayer`, `note`.
- Zeilen sind oft sehr lang. Nie ganze Dateien ausgeben, sondern `wo.cjs` benutzen (siehe unten) oder `grep -n … | cut -c1-300`.

## Speicherregeln
- Eine Tabelle mit Pfad und Inhalt. Erlaubte Pfade: `tiles|land/NN_NN`, `players/p1|p2`, `rooms/NN_NN(/NN_NN[rw]?)?`. Spieler unter 16000 Zeichen, alles andere unter 2000.
- Ohne neue Tabellen auskommen: Post liegt im Raum `99_0`, das Fotoalbum in `99_1`.
- `FISHNR`, `GEM` und die Schlüssel von `FOSS` nur **hinten** ergänzen, weil Spielstände Nummern daraus speichern. Entfernte Wassertiere bekommen `weg=1` und behalten ihren Platz (Beispiel `fledermf`). Beim Umbenennen die Kennung lassen (Beispiel `abgrund` = Sternenmanta).

## Stellen finden (statt Dateien zu lesen)
- `node werkzeug/wo.cjs NAME …` zeigt die ganze Definition, lesbar umbrochen, und alle Stellen, die sie benutzen.
- `node werkzeug/wo.cjs --suche wort` findet Namen, `--datei garten.js` listet eine Datei auf.
- `grep wort werkzeug/WEGWEISER.md` zeigt, welche Datei zuständig ist.

## Ändern und veröffentlichen
1. Ändern. Zwischendurch prüfen: `node werkzeug/wo.cjs --pruefen` (Schreibfehler und doppelte Namen, zwei Sekunden).
2. `python3 werkzeug/test/schnelltest.py` (15 Sekunden) startet das Spiel und öffnet die Fenster, die zu den geänderten Dateien gehören. Ersetzt den Grundtest nicht.
3. Bild machen mit `vorschau.py` (siehe unten), ansehen, schicken und auf das Ok warten. **Direkt nach dem Schicken, ohne auf das Ok zu warten,** `python3 werkzeug/veroeffentlichen.py --nur-pruefen` laufen lassen (mit denselben Zusätzen wie später beim Hochladen). Es lädt nichts hoch. Danach nichts mehr ändern, sonst wird neu getestet. Einen eigenen Test nur schreiben, wenn ein Ablauf geprüft werden muss.
4. Nach dem Ok: `python3 werkzeug/veroeffentlichen.py "was sich geändert hat"` erledigt den Rest: prüfen, Grundtest, Versionsnummer, Commit, Hochladen, warten. Dazu `--tiere forelle,hai` bei Wassertieren, `--pad` bei Menüs oder Steuerung, `--test mein_test.py` für eigene Tests in `werkzeug/test/`. Schon bestandene Tests überspringt es, solange sich nichts geändert hat. Dauert 1 bis 3 Minuten, also mit langem Zeitlimit oder im Hintergrund starten.
5. Bei Fehlern wird nichts hochgeladen. Neue Adressen (`?v=NN`) nie vorher aufrufen, sonst merkt sich der Zwischenspeicher zehn Minuten den alten Stand.

## Vorschau
`python3 werkzeug/vorschau.py "aussen:hotel nacht" "innen:cafe" "fenster:lex" "stadt schnee weit" --vergleich`
Eine Szene ist ein Ort (`insel`, `stadt`, `42,70`, `aussen:`/`innen:` Gebäude oder Bewohner, `fenster:NAME/REITER`, `menue`) plus Zeit, Wetter, Jahreszeit, `nah`/`weit`. `--vergleich` stellt den veröffentlichten Stand links daneben, `--js "code"` stellt Sonderfälle her. Alle Möglichkeiten: ohne Angaben starten. Meist reichen ein oder zwei Szenen. Etwa 6 Sekunden je Szene, Ergebnis in `/tmp/insel-test/blatt_vorschau.jpg`, dem Nutzer bei Bedarf die großen Einzelbilder `v01.png` schicken.

## Testen
Tests liegen in `werkzeug/test/` (Python mit Playwright), prüfen selbst und enden mit `ERGEBNIS: …`. Bilder landen in `/tmp/insel-test`. Nur das kleine Sammelbild `blatt_*.jpg` ansehen, Einzelbilder nur bei Verdacht.
- `grundtest.py`: zwei Spieler, laufen, alle Fenster, Packen der Spielstände, Neuladen (25 Sekunden).
- `tiertest.py forelle,hai`: Bilder aller Wassertiere, Fang, Lexikon, Museumssäle.
- `padtest.py`: Controller und Steam Deck.
- Eigene Tests mit `from insel_test import *`, `spielen(...)`, `pruefe(was, ok)`, `bild(seite, name)`, `los(f, 2)`. Statt fester Wartezeiten `warte(seite, 'bedingung', 'was')` nehmen; `takt(seite, False)` hält das Zeichnen an und `zeichne(seite)` macht ein einzelnes Bild, das spart die meiste Zeit. Zeit und Wetter festhalten: `window.testZeit`, `testUhr`, `testDatum`, `testWetter`.
- Der Testbrowser rechnet ohne Grafikkarte und ist langsam: auf Ereignisse warten, nicht auf Sekunden. Nicht prüfbar: echter Ton, echtes Steam Deck, echte Bildrate.

## Wassertiere malen
In `werkzeug/fischmaler/` liegen `arten*.js` (Fische als Maßtabelle: Körperform, Flossen, Kiemen, Maul), `bau.js`/`maler2.js` (malen sie) und `tier*.js` (alles andere, mit dem Malkasten `Kit`). `python3 alle_render.py id1,id2` schreibt die Bilder nach `fische/`, ohne Angabe alle (etwa zehn Minuten). Stil: zu 80 % realistisch, Blick nach links, richtiger Körperbau, keine aufgemalten Gesichter.

## Geschmack
Gemütlich, rund, warm, sauber. Nichts verwelkt, niemand wird bestraft. Gemocht: kleine Überraschungen zu zweit. Verworfen: grüner Schimmer um Tiere, zu cartoonhafte Fische, bemalte Böden unter Schnee, Gesichter auf Muscheln, Insekten und Vögel zum Fangen.

## Offen
- Später: Passwort ändern im Bereich „Konto“. Ferner Traum: Veröffentlichung auf Steam.
