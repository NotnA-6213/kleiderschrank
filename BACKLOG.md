# Backlog: Kleiderschrank

## Als Nächstes (in dieser Reihenfolge)

1. [ ] Posen, Teil 2: gestrichelter Umriss der gewählten Pose im Kamerabild. Braucht eine eigene Kamera in der App; vorher klären, wie der Hintergrund dann wegkommt (Ausschneiden geht bisher nur über die Fotos-App), am besten zusammen mit „Fotos freistellen, Stufe 2“
2. [ ] Kleidung wie getragen, nächste Stufen: Vorder- und Rückseite umdrehen (braucht ein Foto von hinten); 3D-Look mit 360 Grad nur, wenn es ohne fremden KI-Dienst geht
3. [ ] Auf einem echten Android-Handy testen (Installieren, Kamera, Galerie, Sicherung erstellen und laden, Offline, Zurück-Geste, „Vinted öffnen“, Update)
4. [ ] Fotos freistellen, Stufe 2 (nur falls Stufe 1 zu umständlich ist): automatisch in der App per KI-Modell, braucht eine Bibliothek und etwa 40 MB Download, vorher Lizenz und Speicher auf dem iPhone prüfen
5. [ ] Shopping-Modus: in der Umkleide ein Teil fotografieren, ausschneiden und mit dem eigenen Schrank kombinieren, ohne es fest einzulesen. Danach „Gekauft“ (kommt in den Schrank) oder „Verwerfen“. Zuerst mit „Ausschnitt einfügen“; schneller wird es mit dem automatischen Freistellen
6. [ ] Urheberrecht prüfen: Code, Schriften, Zeichnungen, Wetterdienst (Nennung, Nutzungsbedingungen), Name und Links von Vinted, alte Entwürfe in design/. Eigene Lizenz fürs Repo festlegen. Vor den App Stores erledigen
7. [ ] Sicherheit, zweite Runde ganz am Ende: die fertige App noch einmal komplett prüfen, erst danach ist sie bereit für die App Stores
8. [ ] Endgültiger App-Name: vorläufig heißt die App „WearMe“, im App Store gibt es den Namen aber schon. Vor einer Veröffentlichung Stores, Marken und Webadresse prüfen; Ersatz ohne Treffer war bisher „WearShuffle“
9. [ ] Später vielleicht: Google Play Store und Apple App Store. Nötig wären Entwicklerkonten (volljährig), Datenschutzerklärung, eigener Name, feste Webadresse; Google verlangt 12 Tester für 14 Tage, Apple mehr als eine verpackte Webseite. Eine echte iPhone-App könnte Apple Wetter statt Open-Meteo nutzen

## Neue App im Look „Atelier 2“

- [x] Alle Screens gebaut: Schrank, Detail, Einlesen, Outfits, Verkaufen, Anzeige, Bilanz, Einstellungen, Anleitung
- [x] Speicher auf IndexedDB umgestellt, Daten der alten App werden einmalig übernommen
- [x] Sicherung erstellen und laden
- [x] Startet als App mit Symbol und ohne Internet
- [x] Auf einem echten iPhone getestet (Kamera, Sicherung in „Dateien“, Abstände, Standort)
- [x] Schriften lokal ins Projekt gelegt, statt sie von Google zu laden
- [x] Fotos freistellen, Stufe 1: Ausschnitt aus der Fotos-App einfügen, einheitliche Fläche für hell und dunkel
- [x] An die Sicherung erinnern, wenn neue Teile noch nicht gesichert sind
- [x] Vinted-Guthaben auf der Bilanz-Seite von Hand eintragen, auch in der Sicherung
- [x] Wetter auch auf der Startseite (Schrank), Tipp darauf öffnet Outfits
- [x] „Vinted öffnen“ und App-Store-Link auf der Anzeige-Seite und bei Verkaufen
- [x] Auf dem iPhone getestet: „Vinted öffnen“ funktioniert aus der App mit Symbol
- [x] Bundles, Teil 1: mehrere Teile (z. B. drei T-Shirts) zusammenstellen, gemeinsame Vinted-Anzeige mit Gesamtpreis, auch in der Sicherung
- [x] Bundles, Teil 2: einmal den Gesamtpreis eintragen, alle Teile gelten als verkauft, die Bilanz zeigt einen Eintrag (Gesamtpreis minus alle Kaufpreise)
- [x] Fehlender Kaufpreis: beim Verkauf und in der Bilanz nachfragen (ungefähr, „Schon lange her“ mit 0 € oder offen lassen)
- [x] Für Android vorbereitet: Anleitung, Hinweise, Sicherung, Play-Store-Link und App-Symbol
- [x] Outfits, Schritt 1: T-Shirt unter Hoodie oder Pullover (Drunter, Drüber, Beides)
- [x] Outfits, Schritt 2: ganzes Outfit als Bild, auch bei gemerkten Outfits und beim Teilen
- [x] Outfits, Schritt 3: Teile festhalten, Würfel achtet auf Wetter, Farben und lange nicht Getragenes
- [x] Beispiele erweitert, damit sich Lagen, Würfel, Bundles und alle Arten von Verkäufen damit testen lassen
- [x] Größenverhältnisse im Outfit-Bild: Oberteile, Hosen und Schuhe passen zueinander
- [x] Outfits wahlweise „Als Bild“ oder „Als Reihen“ kombinieren
- [x] Seite „Funktionen und Ideen“ in den Einstellungen: Neues, Funktionen, häufige Fragen, Ideen. Wird mit jedem Update gepflegt (`js/features.js`)
- [x] Mehrere Jahreszeiten pro Teil, sieben neue Farben, Farbe durch Antippen des Fotos übernehmen
- [x] Oberteile in „Shirts“ und „Pullis“ mit Arten aufgeteilt, Sortierhilfe für vorhandene Teile
- [x] Puppe auch bei gemerkten Outfits und im Bild zum Teilen
- [x] Puppe als dritte Darstellung bei Outfits, Schuhe als einzelner Schuh oder Paar angeben
- [x] Accessoires: Art bei Extras (Kopf, Schmuck, Tasche, Sonstiges), mehrere pro Outfit, Uhr und Rucksack als Beispiele
- [x] Oberteil und Hose im Outfit-Bild: Saum und Bund werden gemessen, Breite und Mitte passen zusammen
- [x] Länge bei Hosen und Röcken (lang, knielang, kurz), eigene Kategorie Röcke: kurze Teile bleiben im Outfit-Bild kurz, die Schuhe stehen auf Fußhöhe
- [x] Anleitung mit Bildern: Begrüßung im Buntstift-Stil, vier Sketchnotes, dazu kleine Zeichnungen zum Ausschneiden und zur Sicherung
- [x] Design-Stile „Schlicht“, „Street“ und „Pop“ in den Einstellungen, Kleiderbügel passt sich an
- [x] Lieblingsteile: Herz auf der Detailseite, Auswahl „Favoriten“ im Schrank
- [x] Maße für den Verkauf: freiwillige Felder in der Anzeige, kommen von selbst in die Beschreibung, auch bei Bundles
- [x] Sicherheit, erste Runde: Schutzregel gegen fremde Skripte, manipulierte Sicherungsdateien und Adressen abgefangen, Datenverbindungen geprüft
- [x] Wetter und Datenschutz: Stadtname vor Standort, klarer Hinweis, was gesendet wird
- [x] Vorläufiger App-Name „WearMe“ (steht in `js/device.js`, `index.html` und `manifest.webmanifest`)
- [x] Startbildschirm: kurze gezeichnete Animation beim Öffnen, passend zum Stil
- [x] Verkaufsfotos, Schritt 1: fünf Felder mit gezeichneten Tipps in der Anzeige, auch in der Sicherung
- [x] Verkaufsfotos, Schritt 2: alle auf einmal sichern, auch beim Bundle, und nach dem Verkauf löschen
- [x] Schuhe im Outfit-Bild immer etwa gleich groß, egal ob ein Schuh von der Seite oder ein Paar von oben fotografiert ist
- [x] Posen, Teil 1: gezeichnete Vorlagen beim Einlesen für Alltag, Sport und Business, mit Hinweis, dass sich Schuhe berühren müssen
- [ ] Symbol auf dem Home-Bildschirm passend zum Stil: auf iPhone und Android testen, was beim Hinzufügen geht

# Backlog der alten Oberfläche (durch die neue App ersetzt)

## Priorität 1 - Basisbedienbarkeit und Barrierefreiheit

- [x] Desktop- und Mobile-Navigation als Tabs mit ARIA-Zuständen auszeichnen
- [x] Modals mit Escape-Schluss, Fokusmanagement und Hintergrundsperre verbessern
- [x] Dynamische Statusmeldungen und Filterergebnisse als Live-Regions bereitstellen
- [x] Icon-only-Buttons mit aussagekräftigen `aria-label`-Attributen ergänzen
- [x] Builder-Auswahlkarten mit ausgewähltem Zustand und Tastaturmerkmalen versehen
- [x] Mobile Kleidungs-Grid auf kleinen Displays in einer Spalte anzeigen

## Priorität 2 - Mobile Filter und Builder

- [ ] Filterleiste auf kleinen Displays einklappbar machen
- [ ] Aktive Filter als deutlichere Chips darstellen
- [ ] Mobile Builder-Vorschau kompakter und leichter erreichbar gestalten
- [x] Mindestumfang für speicherbare Outfits klar kommunizieren
- [ ] Aktive Filter- und Builder-Zustände visuell konsistenter darstellen

## Priorität 3 - Inhaltliche Klarheit

- [ ] Outfit-Vorschau auf Karten-Layouts mit vielen Teilen optimieren
- [ ] Löschaktionen aus Kartendesigns zugänglicher und weniger versehentlich bedienbar machen
- [ ] Primäre und sekundäre Aktionen visuell eindeutiger priorisieren
- [ ] Naming, Saison- und Anlassangaben für Mobile lesbarer gestalten
- [ ] Tailwind-Klassennamen auf tatsächliche CDN-Unterstützung prüfen

## Umsetzungsfortschritt

- Backlog angelegt
- Phase 1 wird direkt in `index.html` umgesetzt
