# Wegweiser (automatisch erzeugt mit `node werkzeug/wo.cjs --liste`)

Je Datei: Zweck, dann Funktionen und Tabellen (ab drei Zeichen). Nicht ganz lesen, sondern mit `grep` oder `node werkzeug/wo.cjs NAME` suchen.

**angeln.js** Angeln: Ruten, Köder, Seltenheit, Stufen, Einholen und das Lexikon.
BAITS RODS koederOf ruteOf hatRute rodOf baitOf FINFO passtFisch pickFish stufeZiehen hook endReel reelStep praemie zeitZu caught fischHab zeigWerte zeigFisch zeigtFisch fischWeg haltStep fischModus zeigView recOf bagView punkteQ fangZeit lexView fischSeite rutenReihe z36 packe entpacke

**beruf.js** Berufe: Stufen, Aufträge, Vorteile in der Fabrik und beim Sammeln.
JOBS jobAb lvlVon jobXpOf jobLvl tempo tempoSig handPlus brauPreis alleFab jobXp jobHand jobWare setJob auftraege liefern vorteil jobView

**bewohner.js** 49 weitere Bewohner: Steckbriefe und Bauplan.
STECK PERS HOBBY STAMM liebCode ausSteckbrief

**boden.js** Gemalter Boden: eigene Ebene unter allen Gebäuden und Möbeln. Muster werden hier gezeichnet, world.js legt sie auf das Gelände.
RAND bton bfl korn stein linie asphalt marke reihen raster2 fisch natur2 bstern bherz bblume blatt streu textB BODEN bKachel bodenBlatt bodenBild bodenGueltig landDoc setBoden bodenNeu bodenGleich malen bRang bodenDaten bodenKarten BTOOL bodenZahl

**erfolge.js** Erfolge nach Gruppen, das Fenster „Heute“, der Sammler und die Lautstärke.
anteil zahl gemMus fischBek stufeAb freunde ladenVoll steht2 spieleSum fangSum ERFOLGE erfAlle erfDa erfOk erfOffen erfHolen KOMP kompFertig kompDa kompHolen balken erfView heuteView hatSammler sammlerReihe sammeln lautZiel lautSetzen lautView

**fest.js** Silvester auf der Insel: Countdown, Feuerwerk, Schnee, Wunderkerzen. Richtet sich nach der echten Uhr.
festJetzt fest schneeAn schneeWahl festRest schauAn raketeLos schauTakt eigeneRakete raketeNetz knallTon himmelAn restText festTakt festGabe

**fische.js** Wassertiere: Daten der neueren Arten, die sechs Stufen und der Rahmen um die Bilder. Die Bilder selbst liegen in fische/ID.webp.
neu fischMass STUFEN sternS stufenTeile svgBild fischUrl fischNochmal fischRahmen fischVor

**forscher.js** Archäologie: Funde von fünf Orten, Forscherzelt mit Dr. Tilda Tunnel, Dinosaal und Schatzkammer.
DINOS SCHATZ ORTE FGR ortFunde foHat foFehlt foDoppelt alleDoppelt grabAlle grabOrte grabNah zufall fundGeben fundText graben TSATZ kisteDa vaseKleben alleFunde knolleAuf KIPREIS DPREIS kisteAuf doppelteWeg doppeltVerkaufen tauschen WERKZ fImg grau fundKarte fundGruppen grabZeile forscherView fossMuseum

**foto.js** Fotomodus und Album: Kamera frei drehen, Posen, Filter, Rahmen; Bilder werden gemeinsam gespeichert und lassen sich aufhängen.
FFILTER fotoText albumGueltig fotos fotoVon fotoStart fotoEnde fotoBlick fotoZoom fotoDreh fotoTaste fotoSchritt fotoFeld fotoMal fotoRahmen fotoPose klick fotoKnips fotoMach fotoLaden fotoSichern fotoWeg rahmenMalen albumFotoView fotoNetz

**garten.js** Garten: Gemüse in vielen Sorten, Gießen, Blumen zum Züchten. Nichts verwelkt, Gegossenes wächst doppelt so schnell.
GEMUESE BFARBE blId blTeil sorte saat blumBild beetBildE warenBild gartenInit gartenZahl farbBits farbDa farbZahl zuchtZahl sorteFrei sprenger nassSeit wuchs reif restMs restZeit beetForm regnet neuBeet kanne giessen kannenReihe ernten zucht beetAct beetHint saatKlick saatKost saatNimm gartenKarten gartenKopf gartenLex rezFrei

**gemaelde.js** 50 echte, gemeinfreie Gemälde. Die Bilder liegen bei Wikimedia Commons.
GEM

**haus.js** Häuser von innen: Möbel, Katalog, Werkbank, Einrichten.
SHAPES NAMES ITEMS itemOf stock everHad WALLS FLOORS eigen roomOf sizeOf applyRoom setItem setCfg dims platzVon platzHalb platzKey halbFelder halbFeld occ fits inRoomFree myRoom ownerText wohntIn blink enterHouse leaveHouse actIn standUp setDeco hold decoMove itemAt decoClick turn setCount checkSets score stars thumb ladenDa hotelLaden zumLaden roomBar costText getItem buyBtn swatch homeView katView craftView offer furnView hint

**hotel.js** Mitarbeiter in den Gebäuden, Hotel mit Gästen.
ARBEIT werArbeitet jobVon steht weltVon plus mitPlus modePreis amDienst draussenTiere anstellen jobWahl jobText personalKopf gastRaum raumNr hotelOrt HZK zimmerDa zimmerZahl nachtNr zimmerAlle bezugsfertig sterneVon zimmerPreis proNacht kasse kasseLeeren GAESTE wesen gaesteHeute wunschVon wunschKey wunschOk wunschHat erfuellen gastSatz gastView zimmerKauf hotelView raumWechsel zimmerRein HOTELRAUM freiePlatz drinnen nahDrin anredenDrin begruessen

**insel.js** Inselstufen, neue Gebiete, Gelände formen, Kleidung.
AREAS inArea baseLand land zone sea solid groundAt landCheck setLand shape undoLand LEVELS lvl worth points ascend islandMap ratView costOf toolOf BSUB CLOTHES cloth ownsC istFarbe eigenFarben hexHsl hslHex farbRegler cleanLook wear kleidBild clothView

**kaffee.js** Tiere laden zum Kaffee nach Hause ein. Fehlen Tisch und zwei Sessel, bitten sie erst darum.
istTisch istSitz sitzPlaetze tischeIn kaffeeStand kaffeeOk einladerVon kfKey laedtEin kaffeeIn kaffeeNetz einladungBox kaffeeCheck KFRAGEN kaffeeStart kaffeeBox kaffeeFrage kaffeeFertig kaffeeEnde

**karte.js** Zäune, Karte (klein und groß) und Stadtplaner.
zaunDarf zaunMaske zaunDrehen dachNr KGEB karteBild imBild kOrt kwelt grosseKarte karteFiguren karteView miniKarte miniWahl planerDa planStart planEnde planBasis felder planK planPasst drinWer versetzen museumUmzug planSchritt planAblegen planKlick planAct planZurueck kannFlaeche planFelder planFlaeche planTaste planBar planView bodenSrc toolName dekoInfo tabVon

**kleider.js** 3D-Formen der neuen Kleidung. Alles sitzt an der Figur aus world.js.
kleidung

**kunst.js** Der Kunsthändler und die Gemäldegalerie.
gemOf gemHat wandVon gemBild gemHeute inselBild LAUNE laune gehandelt hdRabatt gemPreis handeln gemKauf gemStiften selt gemKarte gemSeite kunsthView gemMuseum bildAuf staender staenderNr

**laeden.js** Die Läden der großen Insel, das Museum, Ausgrabungen, Gartenpflanzen und Musik.
LADEN ladenLvl ladenName umsatz kauf rabatt preisKnopf abStufe ladenKopf FSAAL LRAUM ladenRaum HALLE MUSRAUM museumRaum halleRein mPreis offeneWuensche moebelhausView luftMax fischPreis anglerView lokalBlock seMarke nochNeu sitze lokale imLokal lokalGaeste flottK cafeView PFL dekoDa gaertnereiView dekoKarten REZ zutText zutHat nimmZutat bestellungen bestOk restaurantView LIED tonHz stufe ton akAn musikStopp spielLied klang liedDa spieltGerade musikNetz publikum freiHier konzertStart musikView FOSS KUNST ausg MUSEUMMAX museumZahl stiften bildAus museumView LTABS

**leben.js** Tageszeit, Wetter, Schwimmen und Tauchen, Gesten und Chat.
jetztM echtM isNight nachtK wetterIn wetter wetterK uhr zeitText zeitTitel hatAnzug springen tauchen wasserAct meeresGrund grundOrt tierImWasser luftStep wasserHint amWasser EMOS emoOf ruf emoStart imBett mach zeigEmos openChat closeChat chatZeig malVerlauf sendeChat vonAnderem lebenKanal sozial

**ludo.js** „Ab nach Hause!“: Würfel-Laufspiel in der Spielhalle für zwei bis vier, mit Tieren als Mitspielern. Eigenes Brett und eigener Name. Gehört zu BRETT au
LBAHN LUDO ludoZahl ludoWahl figurL wuerfelBild

**menu.js** Hauptmenü mit Anmeldung, Pausenmenü, Inventar und Baumenü.
mail screen menuKarte menuTakt menuZu note FEHLER boot showLogin guestMode login loggedIn joinScreen join logout newCode setIsland fillLook play copyLink setupMenu askReset istBreit groesseAn groesseSetzen groesseView OPT inGruppe RICON reiterBild reiterKnoepfe menueTab hilfeKnopf hilfe unter schalter wertAendern PAUSE pauseView KEYS keysHelp hilfeKarte fach leer invView BINFO bauFuss bauMenu bauTeile outBar

**modelle10.js** Formt die Steine der Wege: einzelne, abgerundete Steine, die am Wegrand weich auslaufen.
zuf zellen eck schnitt rund wegSteine

**modelle11.js** Formen für den Garten: Beete mit Gemüse und Blumen in vier Wachstumsstufen, einzelne Blüten, Rasensprenger.
modell11

**modelle2.js** 3D-Modelle für Laden, Rathaus, Fabrik und Tiere. Vorderseite zeigt nach +z, Ursprung in der Mitte der Grundfläche.
modell2 waren gefaerbt tierTeile

**modelle3.js** Baukasten für Bewohner: setzt aus einem Steckbrief Körper, Kopf, Ohren, Schnauze, Schwanz und Schmuck zusammen.
baukasten

**modelle4.js** 3D-Modelle der großen Insel: Läden, Museum, Gartenpflanzen, Instrumente und Fossilien. Vorderseite zeigt nach +z.
satz modell4 gebaeude4 deko4 foss4

**modelle5.js** 3D-Formen der Stilwelten: jede Form wird aus dem Baukasten eines Stils zusammengesetzt (Farben, Füße, Zierkante, Emblem, Stoffmuster).
modell5

**modelle6.js** 3D-Formen für Stadt, Natur, Zäune und Hausfassaden. Vorderseite zeigt nach +z, Fahrzeuge fahren nach +x.
hell modell6

**modelle7.js** 3D-Formen der Freizeitgebäude: Minigolf, Bowling, Modehaus, Spielhalle. Vorderseite zeigt nach +z.
satz pin modell7 gebaeude7

**modelle8.js** Funde aus dem Forscherzelt: fünf Dinoskelette in je vier Teilen, alte Schätze, Vasen und Funde von Strand, Wald und Meeresgrund. Dazu das Zelt selbst 
satz fund8 zeltHaus stelle8

**modelle9.js** Formen für Post und Andenken. Vorderseite zeigt nach +z.
modell9

**moebel.js** 3D-Modelle der Möbel. Vorderseite zeigt nach +z, Ursprung in der Mitte der Grundfläche.
PAL modell

**muehle.js** Mühle in der Spielhalle: Regeln, Tiergegner in drei Stärken (gleiche Einstellung wie beim Schach), Brett und Züge zu zweit. Gehört zu BRETT aus spiele
MUEHLE steinBild

**museum3d.js** Das Naturkundemuseum: Gebäude in groß (4x4 Felder) und klein (2x2), Einrichtung und feste Ausstattung der vier Säle. Vorderseite zeigt nach +z.
satz museumHaus kunstHaus museumMoebel museumDeko

**nachbarn.js** Leben der Bewohner: Bewerbungen, Freundschaften, Wohnungen, Tätigkeiten und Album.
bekannt freundDa bonusVon ziehe bewerber schild bildSpaeter male dachVon kurzInfo wohnTab istWohnTab darfHin verfuegbar hinziehen ziehbar umzugKarte umzugView wohnView gesehen kennt albumView satzVon herzGabe steckbrief wohnung schlaeft bettPlatz wasserNah vorhaben

**pad.js** ---------- Controller: übersetzt Knöpfe in Tasten und einen eigenen Zeiger ----------
padK padTaste padTipp padHalt padMaus padUnter padLeave padWeg padZeig padAus padDialog padSicht padOrt padZiele padAuf padSprung padErst PFARB padKlick padDrueck padLos padZurueck padReiter padUnterl padUnterreiter padWerkzeug padDreht padExtra padZoom padKnopf PTIPP padLeiste padBeschrift padNorm padBild PADHILFE

**post.js** Briefe und kleine Geschenke füreinander, auch wenn der andere gerade nicht spielt.
PAPIER ANDENKEN andenken briefGueltig briefe anMich neuePost briefDatum geschenkText leerBrief SAETZE briefSenden briefOeffnen briefZurueck ortText briefBlatt postView versteckt postNah postTakt

**schach.js** Schach in der Spielhalle: alle Regeln, der Tiergegner in drei Stärken, Brett und Züge zu zweit. Gehört zu BRETT aus spiele.js.
SCHACH SFIGUR figur figurBildS schachStufen

**sichern.js** Speichern von Hand, Abgleich mit dem Server und Aufräumen von Dingen, die übereinander gebaut wurden.
offenN warte leerWarten gleich hierStand sichern sichernNeu sichernView wirr entwirren wirrHinweis

**spiel.js** Spielinhalte: Fische, Köder, Ruten, Supermarkt, Lexikon, Tagesaufgaben.
FISHNR fishOf waterAt savePlayer known fishStock pearl pic money openPanel closePanel drawPanel snap coins today dice hot sell buy row fehltM sellView buyView TEAM BOTH aufStufe aufLohn aufZahl tasks dayOf count isDone reached bump checkDay dayView

**spiele.js** Freizeitgebäude und Minispiele zu zweit: Minigolf, Bowling, Modenschau, Vier gewinnt, Memory. 3D-Teil in spiele3d.js.
FREIZEIT SPIELE FRAUM freizeitRaum FPLATZ freizeitGaeste gegName spSend fragen einladungZeigen spielNetz gegWeg spielStart spielEnde spielLohn spielFertig klangSpiel spielHud spielView BRETT brettKopf aufgeben MOTTO mottoVon juryVon juryPunkte schauStart schauFertig schauWeiter schauGelaufen schauStimme schauWertung schauView

**spiele3d.js** 3D-Minispiele: Minigolf, Bowling und Laufsteg. Eigene Szenen, gezeichnet mit demselben Renderer. x nach rechts, z nach vorn.
macheSpiele

**stadt.js** Stadt und Natur zum Aufstellen: Laternen, Bänke, Fahrzeuge, Schilder, Bäume, Steine. Formen in modelle6.js.
FARBEN VORN STADT wuerfel schneller hupton stadtKarten ZART zaunArt zaunKarten fassadeView SPLATZ stadtId LICHTY farbeWeiter zaunKlick hausNah

**stile.js** Stilwelten: 50 Möbel in 15 Stilen und dazu Sonderstücke. Die 3D-Formen stehen in modelle5.js.
STILW SFORM SEXTRA merkeStil hatteStil stilHeute stileOffen stilPreis stilKauf stilView checkStil STUT benutzen dekoIt dekoName dekoArt istDeko dekoTausch basis dekoDurch aussenNah sitzOrt setzen aussenAct

**tiere.js** Tierbewohner: Bounty und Mimsi.
TIERE hausVon freieHaeuser dabei vorHaus einziehen umziehen ausziehen herzen partnerDa tierPos tierStep tierNah anreden mehrFr plaudern schenken tierView

**truhe.js** Gemeinsames und privates Inventar, Truhen und Lagerkisten.
saubereWare infoVon alleWaren gemein privat nimmG legG nimmP legP neuesPrivat kDing istLager istKasten kInhalt kSetz truheAuf truheLeeren ausKasten inKasten wFach seite schieb TASTEN invZwei truheView privatVerkauf

**wege.js** Wege: Arten, Auswahl und welche Felder zusammenwachsen. Die Steine formt modelle10.js.
WART wegArt wegKost wegAuf wegKlick wegeAlle wegKarten wegZeile eckDaten

**welt.js** Zwei Inseln auf einer Karte: oben die Hauptinsel mit Nebeninseln, unten die große Insel.
weltY regVon raumWelt meineWelt gross seen2 mitteVon grossFrei anB bootNah reisen LEVELS2 lvl2 imEinsatz wohntGross gluecklich worth2 points2 ascend2 ratView2 bootZeile wuensche mitbringsel wunschStand wunschCheck wunschListe bringtMit inselName

**werk.js** Innenräume von Supermarkt und Rathaus, Ladenstufen, Fabrik mit Förderbändern.
kindOf SHOPS shopLvl setz EINR RATRAUM MODERAUM festRoom XWALLS shopPaid shopKopf abLaden MACH XITEMS inFab add total flows inhalt kisten rund umbau leeren liste abholen lage frei1 zahle bandAt setzTeil nimmTeil fabClick fabDrag drehTeil setRm knopf FABTEILE fabBar mengen teilText fabView dingHint

**world.js** 3D-Darstellung der Insel. Spielregeln und Speichern stehen in index.html.
smooth CURVED curved moveSun mask masks sample heightAt bLen bArc bridgeY isSteg floorAt groundY stegFuss standAt weich tex bodenAn kleeTex noiseTex netzTex sky build kugel ball cyl box clay join stamm fuesse punkt laubG laub wedel treeOf orange rundum fruechte bloom stone cosmee fieldGeo beetG hausBau hausG disk LIEGT toy mesh showBridges placeTufts schlank imBild bund bundNetz buendeln zaunG look wegBau rampenBau sync FACE HAIR lathe tone haarUnterHut makeChar blobMat naht hslVon faerben figure toScreen putTag ladeTex fischBild strahlG fangBild schwimmPose emoPose animate marker mischL malL lichtKreise regen drawWetter schatten drawMeer imWasser unterWasser flies drehQ eulQ laubK mantel astK holzK birkF topfB straehnen bluetenB ZIERB mixF kuppel auf ballB rose halm gefiedert ranken BUSCHB furn fotoMesh furnMesh pattern drawShell put roomSync viele drawFab makeTier PROP propTier poseTier drawTiere fossG bildTex flaeche gemTex drawAusstellung rissG drawGraben POF drawGarten drawPost drawDeco pickPoint takeAim fitsHere buildPreview raster planBild val menuFigure FWK flocken drawFest KERZE menuFiguren menuPose menuKamera fotoImWeg walkable draussen groesseBild drawKaffee frame fps mini3d

**index.html** Anmeldung, Speichern, Live-Verbindung, Regeln, Hauptschleife
TOOLS GOALS rnd riverX pond BRIDGES inB bridgeAt onBridge bridgeSite fruity ground naturalAt natural blank chars sum have mine say kompakt save epOf kern newStart resetIsland weiter flush send apply setLook setTile give pay clone thing spots front target act pick bar slot hud startGame ladeAlles load connect
