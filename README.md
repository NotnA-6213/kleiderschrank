# WearMe
Digitaler Kleiderschrank fürs Handy: Teile fotografieren, Outfits kombinieren, Aussortiertes verkaufen.

Kleidung, Fotos, Outfits und Verkäufe bleiben auf dem Gerät (IndexedDB). Es gibt kein Konto und keinen eigenen Server. Nur wer das Wetter einschaltet, sendet den eingetippten Ort oder den auf etwa 10 km gerundeten Standort an [Open-Meteo](https://open-meteo.com/), dabei ist wie bei jeder Webseite auch die IP-Adresse sichtbar. Die App selbst und ihre Updates kommen von GitHub Pages.

## Benutzen (iPhone)
1. Seite in Safari öffnen, dann Teilen → „Zum Home-Bildschirm“.
2. Ab dann nur noch über das Symbol öffnen. Safari und das Symbol haben getrennte Speicher.
3. Ab und zu unter Einstellungen „Sicherung erstellen“ und die Datei in „Dateien“ ablegen, am besten in iCloud Drive. Der Schrank erinnert daran, wenn 5 neue Teile ungesichert sind oder eines seit 14 Tagen. Wer das Symbol löscht, löscht auch die Daten.

## Benutzen (Android, noch nicht auf einem echten Handy getestet)
1. Seite in Chrome öffnen, dann „⋮“ → „Zum Startbildschirm hinzufügen“ oder „App installieren“. Browser und Symbol teilen sich den Speicher.
2. „Sicherung erstellen“ legt die Datei in „Downloads“ ab. Von dort am besten in Google Drive kopieren. Wer in Chrome die Websitedaten löscht, löscht auch den Schrank.
3. Hintergrund entfernen klappt nur, wenn die Galerie-App Motive ausschneiden und kopieren kann.

## Gut zu wissen
Beim ersten Start liegen Beispiele im Schrank: 19 Teile, vier Outfits, ein Bundle und ein paar Verkäufe. Damit lassen sich fast alle Funktionen ausprobieren, nur fürs Einlesen, Ausschneiden und die Erinnerung an die Sicherung braucht man eigene Teile. Unter Einstellungen → „Alle Beispiele löschen“ verschwinden sie auf einmal, eigene Teile bleiben. Dort lassen sie sich auch wieder laden.

Kategorien: Oberteile teilen sich in „Shirts“ (T-Shirt, Tanktop, Trikot, Longsleeve, Hemd/Bluse) und „Pullis“ (Hoodie, Pullover, Zipper). Die Art ist freiwillig und filtert im Schrank in einer zweiten Zeile. Teile aus älteren Versionen ordnet die App selbst ein. Was nicht eindeutig ist, fragt die Sortierhilfe (Hinweis im Schrank oder Einstellungen → „Oberteile sortieren“), bis dahin bleibt es unter „Oberteile“.

Jahreszeiten: Ein Teil kann zu mehreren passen, alle vier heißen „Ganzjährig“. Der Filter „Sommer“ zeigt alles, was im Sommer passt, „Ganzjährig“ nur, was immer passt.

Farben: 16 feste Farben und „Bunt“. „Farbe vom Foto nehmen“ sucht beim Einlesen die ähnlichste Farbe zu der Stelle, die man antippt. Neue Farben in `COLORS` (`js/store.js`) und mit typischen Stoffen in `FABRICS` (`js/color-pick.js`) eintragen.

Posen: Beim Einlesen zeigt „Wie hinlegen?“ gezeichnete Vorlagen für Oberteile, Hosen, Röcke und Schuhe, je nach Anlass für Alltag, Sport oder Business. „So lege ich es hin“ stellt auch die passende Kategorie ein. Schuhe müssen sich auf dem Foto berühren, sonst schneidet das Handy nur einen aus.

Hintergrund entfernen (iPhone ab iOS 16): Teil mit der Kamera-App fotografieren, in der Fotos-App den Finger darauf halten und „Kopieren“ wählen, dann in der App beim Einlesen auf „Ausschnitt einfügen“ tippen. Mit „Foto aufnehmen“ in der App geht das nicht, weil das Foto nicht in der Fotos-App landet. Ein durchsichtiges Bild lässt sich auch über „Aus Fotos wählen“ nehmen.

Anleitung: fünf Bilder beim ersten Start und unter Einstellungen → „So geht’s“, ausführliche Schritte hinter „Genauer erklärt“. Läuft die App schon über das Symbol, entfällt das Bild zum Hinzufügen. Kleine Zeichnungen zum Ausschneiden (beim Einlesen) und zur Sicherung (Einstellungen) erscheinen, bis es einmal geklappt hat.

Anprobe: Für Teile im Laden, die man noch nicht gekauft hat (Outfits → „Anprobe“ oder beim Einlesen „Noch nicht gekauft?“). Foto oder Ausschnitt, Kategorie und auf Wunsch der Preis reichen, die Farbe erkennt die App. Beim Kombinieren ist das Teil festgehalten, der Würfel sucht den Rest aus dem Schrank. „Gekauft“ legt es in den Schrank, „Verwerfen“ löscht es. Bis dahin steht `trying: true` am Teil: Es fehlt in Schrank, Verkaufen und Bilanz, und Outfits damit lassen sich noch nicht merken. In der Sicherung ist es dabei.

Funktionen und Ideen: Einstellungen → „Funktionen und Ideen“ zeigt, was neu ist, was die App kann, häufige Fragen und was noch kommen könnte.

Stil: Unter Einstellungen → „Stil“ wechselt man jederzeit zwischen „Schlicht“, „Street“ und „Pop“, jeweils hell oder dunkel. Das ändert nur das Aussehen. Das Symbol auf dem Home-Bildschirm bleibt, wie es beim Hinzufügen war.

Outfits: Oben liegt das ganze Outfit als Bild, unten wischt man durch die Alternativen für das angetippte Teil. „Reihen“ zeigt stattdessen alle Plätze untereinander, jeden mit eigener Wischreihe. „Puppe“ zeigt das Outfit wie getragen: gezeichneter Körper hinter den Teilen, Schatten auf dem Stoff, Kopfbedeckung auf dem Kopf. Hals, Ärmel und Beine misst die App am Umriss, deshalb braucht die Puppe Oberteil und Unterteil als Ausschnitt; ist ein Ärmel nicht eindeutig, fehlt dort die Hand. Bei Schuhen gibt man an, ob ein Schuh oder ein Paar auf dem Foto ist, ein einzelner wird gespiegelt. Gemerkte Outfits und das Bild zum Teilen richten sich nach der gewählten Darstellung: bei „Puppe“ mit Puppe, sonst flach. Die App merkt sich die gewählte Darstellung. „Shirt drunter“ legt ein T-Shirt unter Hoodie oder Pullover, es schaut unten heraus. Die Größen im Bild richten sich nach echten Kleidungslängen, am besten passt es mit Ausschnitten ohne Hintergrund. Dort misst die App Saum und Hosenbund und richtet das Oberteil danach aus. Bei Hosen und Röcken gibt man die Länge an (lang, knielang, kurz), damit kurze Teile kurz bleiben. Was drunter und was drüber passt, ergibt sich aus Kategorie und Art. Extras haben eine Art (Kopf, Schmuck, Tasche, Sonstiges), von jeder passt eins ins Outfit. „Festhalten“ schützt ein Teil vor dem Würfel. Der Würfel bevorzugt lange nicht Getragenes und höchstens eine kräftige Farbe. Ist das Wetter eingeschaltet, nimmt er bei Kälte oder Regen eine Jacke dazu und lässt bei Wärme den Hoodie weg.

Das Vinted-Guthaben auf der Bilanz-Seite trägt man von Hand ein. „Vinted öffnen“ ist ein normaler Link, die App überträgt dabei keine Daten an Vinted.

Favoriten: Auf der Detailseite legt das Herz am Foto ein Teil zu den Lieblingsteilen. Sobald es welche gibt, steht im Schrank neben „Alle“ die Auswahl „Favoriten“.

Maße: In der Anzeige lassen sich freiwillig Maße in cm eintragen, je nach Kategorie andere. Unter jedem Feld steht, wo man misst. Die Maße stehen dann von selbst in der Beschreibung, jedes in einer eigenen Zeile, bei Bundles kurz hinter jedem Teil. Selbst geschriebener Text bleibt dabei erhalten.

Verkaufsfotos: In der Anzeige gibt es fünf freiwillige Felder (Vorne, Hinten, Etikett, Mängel, Angezogen), Zeichnungen zeigen, was darauf gehört. Die Fotos erscheinen nur beim Verkaufen und kommen mit in die Sicherung. „Alle Fotos sichern“ gibt sie gesammelt weiter (iPhone: Teilen-Menü → „Bilder sichern“, Android: „Downloads“), auch beim Bundle. Löschen lassen sie sich beim Eintragen des Verkaufs oder später in der Bilanz.

Bundles: Unter Verkaufen → „Bundle erstellen“ mehrere Teile auswählen, zum Beispiel drei T-Shirts, und mit einem Gesamtpreis als eine Anzeige kopieren. Nach dem Verkauf trägt man einmal den Gesamtpreis ein. In der Bilanz steht das Bundle als ein Eintrag.

Fehlt beim Verkauf ein Kaufpreis, fragt die App danach: ungefähr eintragen, „Schon lange her“ (rechnet mit 0 €) oder leer lassen. Leer zählt der Verkauf nur zu „Eingenommen“, der Gewinn bleibt offen. Später ändern: in der Bilanz auf den Eintrag tippen.

## Entwickeln
Ohne Bibliotheken und ohne Build. `index.html` mit Live Server öffnen (per Doppelklick geht es nicht, weil die App JavaScript-Module nutzt).

| Datei | Aufgabe |
|---|---|
| `js/app.js` | Start, meldet alle Screens an |
| `js/splash.js`, `css/splash.css` | Startbildschirm beim Öffnen, 1,3 Sekunden, Antippen überspringt |
| `js/router.js` | Wechsel zwischen den Screens (`#/schrank`, `#/teil/…`) |
| `js/store.js` | Speichern, Laden, Sicherung, Übernahme aus der alten App |
| `js/examples.js` | Beispielteile und -outfits für den ersten Start |
| `js/photo.js` | Fotos verkleinern, Ausschnitte erkennen und einfügen |
| `js/device.js` | erkennt iPhone oder Android, für passende Texte und Links |
| `js/poses.js` | Posen-Vorlagen beim Einlesen: Zeichnungen, Knopf und Panel |
| `js/sketches.js` | Zeichnungen für Anleitung und Hilfen: Begrüßung im Buntstift-Stil, sonst klare Sketchnotes |
| `js/photo-input.js` | Ausschnitt einfügen, für Einlesen und Anprobe |
| `js/reminder.js` | Erinnerung an die Sicherung |
| `js/outfit.js` | Regeln für Outfits: Lagen, Anordnung im Bild, Würfel |
| `js/types.js` | Arten von Shirts und Pullis, drunter oder drüber, Einsortieren alter Teile |
| `js/seasons.js` | Jahreszeiten eines Teils |
| `js/color-pick.js` | Farbe durch Antippen des Fotos bestimmen |
| `js/features.js` | Texte der Seite „Funktionen und Ideen“ |
| `js/offer.js` | Bausteine für Anzeigen: Preisregler, Zustand, Maße, Texte zum Kopieren |
| `js/sale-photos.js` | Verkaufsfotos in der Anzeige: Felder, Tipps, Aufnehmen und Löschen |
| `js/ui.js` | Bausteine: Symbole, Chips, Meldungen, Zahlen |
| `js/shape.js` | Misst Saum und Hosenbund, damit Outfits im Bild zusammenpassen |
| `js/weather.js`, `js/share.js` | Wetter, Outfit als Bild |
| `js/doll.js`, `js/doll-measure.js` | Puppe zeichnen, Hals, Ärmel und Beine im Ausschnitt finden |
| `js/screens/` | ein Screen je Datei, `sell.js` enthält Verkaufen, Anzeige und Bilanz, `bundle.js` die Bundles, `tryon.js` die Anprobe |
| `js/looks.js`, `css/looks.css` | Stile „Street“ und „Pop“: Logos, Farben, Schriften, Formen |
| `css/style.css` | Aufbau aller Screens und der Stil „Schlicht“ |
| `fonts/` | Schriften samt Lizenzen (SIL Open Font License) |
| `sw.js` | legt die App für den Offline-Start auf dem Handy ab |

**Sicherheit:** In `index.html` steht eine Schutzregel (Content-Security-Policy). Der Browser führt damit nur eigene Skripte aus und verbindet sich nur mit dem Wetterdienst. Ein neuer Dienst muss dort eingetragen werden. Skripte und `onclick` direkt im HTML funktionieren deshalb nicht, auch das automatische Neuladen von Live Server nicht: nach Änderungen selbst neu laden. Texte vom Nutzer immer mit `escapeHtml` einsetzen, Daten aus Sicherungsdateien immer durch `cleanItem` und Co. in `store.js` schicken.

**Vor jedem Push nach Änderungen an der App:** in `sw.js` die `VERSION` um 1 erhöhen, sonst sehen Handys weiter die alte Version. Neue Dateien dort auch in `FILES` eintragen. Welche Version auf einem Handy läuft, steht in der App unter Einstellungen → „Über WearMe“; daneben gibt es „Nach Update suchen“.

**Bei jedem Update auch `js/features.js` pflegen:** Neues oben in `NEWS` eintragen (gleiche Nummer wie `VERSION`), `FEATURES` und `QUESTIONS` anpassen und Umgesetztes aus `IDEAS` streichen. Neue Ideen aus dem Backlog kommen dort dazu.

Neue Screens in allen drei Stilen ansehen, hell und dunkel. Farben dafür immer über die Variablen (`--ink`, `--card`, `--acc` …) setzen.

Auf `localhost` ist der Offline-Betrieb aus, damit Änderungen sofort sichtbar sind. Mit `?offline` in der Adresse lässt er sich testen.

Die Designentwürfe liegen in [design/](design/README.md).
