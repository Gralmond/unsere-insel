# Unsere Insel: Anleitung für neue Chats

Gemütliches 3D-Inselspiel für genau zwei Personen, jede am eigenen Gerät, live zusammen. Eine spielt am Steam Deck mit Controller.
Spieladresse: https://gralmond.github.io/unsere-insel/ · Jeder Push auf `main` geht sofort an die Spieler.

## So arbeiten wir
- Auf Deutsch antworten, kurz und ohne Fachbegriffe. Die Auftraggeber programmieren nicht; die Technik ist deine Sache.
- Auch alle Texte im Spiel sind auf Deutsch, freundlich und mit leisem Humor.
- Neue Ideen erst als Liste oder Bild vorschlagen, kleine klare Wünsche einfach umsetzen. Bei Geschmacksfragen zwei bis fünf gezeichnete Varianten zeigen.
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
- Zeilen sind oft sehr lang. Immer mit `grep -n … | cut -c1-300` suchen, nie ganze Dateien ausgeben.

## Speicherregeln
- Eine Tabelle mit Pfad und Inhalt. Erlaubte Pfade: `tiles|land/NN_NN`, `players/p1|p2`, `rooms/NN_NN(/NN_NN[rw]?)?`. Spieler unter 16000 Zeichen, alles andere unter 2000.
- Ohne neue Tabellen auskommen: Post liegt im Raum `99_0`, das Fotoalbum in `99_1`.
- `FISHNR`, `GEM` und die Schlüssel von `FOSS` nur **hinten** ergänzen, weil Spielstände Nummern daraus speichern. Entfernte Wassertiere bekommen `weg=1` und behalten ihren Platz (Beispiel `fledermf`). Beim Umbenennen die Kennung lassen (Beispiel `abgrund` = Sternenmanta).

## Ändern und veröffentlichen
1. Ändern, dann prüfen: klassische Dateien mit `node --check datei.js`, Module mit `node --input-type=module --check < datei.js`.
2. Testen (unten) und die Bilder wirklich ansehen.
3. Versionsnummer erhöhen, sonst sehen die Spieler alte Dateien: `sed -i 's/?v=61/?v=62/g' index.html world.js` (aktuelle Nummer vorher nachsehen).
4. Commit mit `vNN: was sich geändert hat`, Push auf `main`. Warten, bis `gh run list --limit 1` für diesen Commit `success` zeigt. Das dauert 1 bis 6 Minuten. Die neuen Adressen vorher nicht aufrufen, sonst merkt sich der Zwischenspeicher zehn Minuten lang den alten Stand.

## Testen
`cd werkzeug/test && python3 grundtest.py` (braucht Python mit Playwright). Bilder landen in `/tmp/insel-test`.
- `grundtest.py`: zwei Spieler, laufen, alle Fenster, Packen der Spielstände. Vor jeder Veröffentlichung.
- `tiertest.py forelle,hai`: Bilder aller Wassertiere, Fang, Lexikon, Museumssäle.
- `padtest.py`: Controller und Steam Deck. Bei Änderungen an Menüs oder Steuerung.
- Eigene Tests mit `from insel_test import *` bauen. Zum Festhalten von Zeit und Wetter: `window.testZeit`, `testUhr`, `testDatum`, `testWetter`.
- Der Testbrowser rechnet ohne Grafikkarte und ist langsam: großzügig warten, lange Läufe im Hintergrund starten. Nicht prüfbar: echter Ton, echtes Steam Deck, echte Bildrate.

## Wassertiere malen
In `werkzeug/fischmaler/` liegen `arten*.js` (Fische als Maßtabelle: Körperform, Flossen, Kiemen, Maul), `bau.js`/`maler2.js` (malen sie) und `tier*.js` (alles andere, mit dem Malkasten `Kit`). `python3 alle_render.py id1,id2` schreibt die Bilder nach `fische/`, ohne Angabe alle (etwa zehn Minuten). Stil: zu 80 % realistisch, Blick nach links, richtiger Körperbau, keine aufgemalten Gesichter.

## Geschmack
Gemütlich, rund, warm, sauber. Nichts verwelkt, niemand wird bestraft. Gemocht: kleine Überraschungen zu zweit. Verworfen: grüner Schimmer um Tiere, zu cartoonhafte Fische, bemalte Böden unter Schnee, Gesichter auf Muscheln, Insekten und Vögel zum Fangen.

## Offen
- Später: Passwort ändern im Bereich „Konto“. Ferner Traum: Veröffentlichung auf Steam.
