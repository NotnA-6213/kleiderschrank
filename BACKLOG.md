# Backlog: Kleiderschrank

## Als Nächstes (in dieser Reihenfolge)

1. [ ] App-Name: prägnante Kurzform wie Fitly, OutFitly oder WearMe. Vorher prüfen, ob der Name in den App Stores, als Marke und als Webadresse frei ist. Betrifft App-Symbol, Startbildschirm, Anleitung und Sicherungsdatei; am besten zusammen mit dem Logo entscheiden. Kommt nach den Stilen, muss aber feststehen, bevor die App an viele weitergegeben wird
2. [ ] Startbildschirm bei jedem Öffnen: kurze gezeichnete Animation im Sketchnote-Stil (etwa 1 Sekunde, Tippen überspringt), Logo und Farben passend zum Stil, mit dem App-Namen. Als Zeichnung in der App statt als Videodatei, damit sie offline und ohne Ladezeit läuft. „Bewegung reduzieren“ am Handy beachten
3. [ ] Verkaufsfotos: bei Teilen zum Verkauf mehrere eigene Fotos aufnehmen, nur unter „Verkaufen“ und in der Anzeige sichtbar, auch bei Bundles und in der Sicherung. Alle zusammen teilen oder in der Fotos-App sichern, um sie in Vinted auszuwählen. Nach dem Verkauf anbieten, sie zu löschen (Speicherplatz). Dazu Tipps mit gezeichneten Beispielbildern im Sketchnote-Stil (vorne, hinten, Etikett, Mängel)
4. [ ] „Posen für Klamotten“: witzige gezeichnete Vorlagen, wie man Teile zum Fotografieren hinlegt (z. B. ein Ärmel in die Hüfte, der andere winkt), passend zum Kleidungsstück und zum Thema (Alltag, Sport rennend, Business elegant). Teil 1: Vorlagen beim Einlesen zeigen. Teil 2: gestrichelter Umriss im Kamerabild, braucht eine eigene Kamera in der App; vorher klären, wie der Hintergrund dann wegkommt (Ausschneiden geht bisher nur über die Fotos-App)
5. [ ] Prüfen: Kleidung wie getragen zeigen statt flach. Stufe 1: gezeichnete Puppe hinter dem Outfit mit etwas Schatten. Stufe 2: Vorder- und Rückseite umdrehen (braucht ein Foto von hinten). Stufe 3: echter 3D-Look oder 360-Grad-Drehung, vermutlich nur mit KI-Dienst; Datenschutz, Kosten und Lizenz klären
6. [ ] Auf einem echten Android-Handy testen (Installieren, Kamera, Galerie, Sicherung erstellen und laden, Offline, Zurück-Geste, „Vinted öffnen“, Update)
7. [ ] Fotos freistellen, Stufe 2 (nur falls Stufe 1 zu umständlich ist): automatisch in der App per KI-Modell, braucht eine Bibliothek und etwa 40 MB Download, vorher Lizenz und Speicher auf dem iPhone prüfen
8. [ ] Shopping-Modus: in der Umkleide ein Teil fotografieren, ausschneiden und mit dem eigenen Schrank kombinieren, ohne es fest einzulesen. Danach „Gekauft“ (kommt in den Schrank) oder „Verwerfen“. Zuerst mit „Ausschnitt einfügen“; schneller wird es mit dem automatischen Freistellen
9. [ ] Urheberrecht prüfen: Code, Schriften, Zeichnungen, Wetterdienst (Nennung, Nutzungsbedingungen), Name und Links von Vinted, alte Entwürfe in design/. Eigene Lizenz fürs Repo festlegen. Vor den App Stores erledigen
10. [ ] Sicherheit, zweite Runde ganz am Ende: die fertige App noch einmal komplett prüfen, erst danach ist sie bereit für die App Stores
11. [ ] Später vielleicht: Google Play Store und Apple App Store. Nötig wären Entwicklerkonten (volljährig), Datenschutzerklärung, eigener Name, feste Webadresse; Google verlangt 12 Tester für 14 Tage, Apple mehr als eine verpackte Webseite. Eine echte iPhone-App könnte Apple Wetter statt Open-Meteo nutzen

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
- [x] Accessoires: Art bei Extras (Kopf, Schmuck, Tasche, Sonstiges), mehrere pro Outfit, Uhr und Rucksack als Beispiele
- [x] Oberteil und Hose im Outfit-Bild: Saum und Bund werden gemessen, Breite und Mitte passen zusammen
- [x] Länge bei Hosen und Röcken (lang, knielang, kurz), eigene Kategorie Röcke: kurze Teile bleiben im Outfit-Bild kurz, die Schuhe stehen auf Fußhöhe
- [x] Anleitung mit Bildern: Begrüßung im Buntstift-Stil, vier Sketchnotes, dazu kleine Zeichnungen zum Ausschneiden und zur Sicherung
- [x] Design-Stile „Schlicht“, „Street“ und „Pop“ in den Einstellungen, Kleiderbügel passt sich an
- [x] Lieblingsteile: Herz auf der Detailseite, Auswahl „Favoriten“ im Schrank
- [x] Maße für den Verkauf: freiwillige Felder in der Anzeige, kommen von selbst in die Beschreibung, auch bei Bundles
- [x] Sicherheit, erste Runde: Schutzregel gegen fremde Skripte, manipulierte Sicherungsdateien und Adressen abgefangen, Datenverbindungen geprüft
- [x] Wetter und Datenschutz: Stadtname vor Standort, klarer Hinweis, was gesendet wird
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
