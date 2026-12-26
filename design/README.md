# Design-Entwürfe Kleiderschrank-App

Klickbare Entwürfe für die Hauptscreens. Aktueller Stand ist **Atelier 2**,
„Matchday“ und „Atelier“ sind die beiden ersten Looks.
Sie sind **Vorlage**, nicht der Code der App: Die App wird später neu und
schlanker gebaut, diese Dateien zeigen nur, wie sie aussehen soll.

## Ansehen

- In VS Code: Rechtsklick auf `design/index.html` → **Open with Live Server**
- Online (nach dem Pushen): `https://BENUTZERNAME.github.io/kleiderschrank/design/`
- Einzelne Screens öffnen sich auch direkt, z. B. `design/atelier/schrank.html`
- Dunkelmodus direkt aufrufen: `design/atelier/schrank.html?theme=Dunkel`

## Inhalt

| Ordner / Datei | Inhalt |
| --- | --- |
| `index.html` | Übersicht aller Screens |
| `atelier-2/` | **Aktueller Stand:** alle neun Screens und das App-Symbol |
| `matchday/` | Look „Matchday Night“: dunkel, Blau als Akzent |
| `atelier/` | Look „Atelier“: hell und dunkel umschaltbar, Rot als Akzent |
| `screenshots/` | Alle Screens als Bild, zum Anhängen im Copilot-Chat |
| `support.js` | Kleine Hilfsdatei, damit die Entwürfe im Browser laufen. Nicht für die App verwenden. |

## Atelier 2

Nur fürs Handyformat. Die App wird auf dem iPhone in Safari geöffnet und dann
über „Zum Home-Bildschirm“ als Symbol abgelegt.

1. **Schrank:** Suche, Kategorien mit Anzahl, Filter für Farbe, Saison und Status
2. **Detailseite:** Bearbeiten, Verkaufen, Kombinieren, Löschen mit „Rückgängig“
3. **Anleitung:** drei Karten (Home-Bildschirm, erstes Foto, Sicherung)
4. **Einstellungen:** Sicherung, Hell/Dunkel, Wetter-Standort, Hilfe
5. **Outfits:** Reihen zum Wischen, „Jacke dazu“, Würfel, gemerkte Outfits
6. **Verkaufen:** Teile zum Verkauf, dazu Vorschläge, was lange nicht getragen wurde
7. **Anzeige:** Preisregler, Zustand, Titel und Text zum Kopieren, als verkauft eintragen
8. **Neues Teil / Bearbeiten:** Foto aufnehmen oder auswählen und Angaben ergänzen
9. **Bilanz:** Gewinn oder Verlust, Wert des Schranks, verkaufte Teile

Farben und Schriften wie „Atelier“ (Tabelle unten), mit diesen Regeln:

- Rot `--acc` nur für „Verkaufen“ und den Plus-Button, Hauptbuttons in `--ink`
- Fotos im Format 4:5 auf ruhiger Fläche `--photo` (hell `#E9E6DF`, dunkel `#44444D`)
- Navigation immer mit Beschriftung, jeder Unterscreen mit eigener Zurück-Taste
- Abstand zu Kamera-Aussparung und Home-Balken über `env(safe-area-inset-…)`

Eigene Fotos und Änderungen lassen sich ausprobieren, sie gelten aber nur, bis der
Tab oder die App geschlossen wird. Beispielkleidung, Wetter, Sicherung und
Speicherangabe sind Attrappen, der Preisvorschlag ist einfach 80 % vom Kaufpreis.

Nach Änderungen an `style.css` oder `shared.js` die Nummer `?v=…` in allen
HTML-Dateien erhöhen, sonst zeigt das iPhone noch einige Minuten den alten Stand.

Zum Testen in der Adresse: `?theme=Dunkel`, `schrank.html?app=1` (Ansicht wie
nach dem Start über das Symbol), `anleitung.html?karte=2`,
`outfits.html?ansicht=gemerkt`.

## Die vier Screens der ersten Entwürfe

1. **Mein Schrank:** Übersicht als Kachel-Raster, Filter nach Kategorie, Navigation unten, Kamera-/Plus-Button
2. **Teil erfassen:** Foto, erkannte Farben, Kategorie, Größe, Preis, Status „Behalten / Verkaufen“
3. **Kombinieren:** Outfit aus Oberteil, Hose, Schuhen; Wetterhinweis; „Überrasch mich“
4. **Anzeige vorbereiten:** Titel und Beschreibung zum Kopieren, Preisvorschlag, Gewinn/Verlust

## Design-Werte

### Look „Atelier“

| Rolle | Hell | Dunkel |
| --- | --- | --- |
| Hintergrund `--bg` | `#F4F3EF` | `#101012` |
| Karte `--card` | `#FFFFFF` | `#1B1B1F` |
| Karte 2 `--card2` | `#ECEAE4` | `#26262B` |
| Linie `--line` | `#E1DED6` | `#2F2F35` |
| Text `--ink` | `#16161A` | `#F4F3EF` |
| Text leise `--mute` | `#5F5E66` | `#A9A8B0` |
| Akzent `--acc` | `#C8363C` | `#FF6E6A` |
| Text auf Akzent `--onacc` | `#FFFFFF` | `#1A0B0B` |

- Schriften: Überschriften **Bricolage Grotesque** (800), Text **Inter** (400–600)
- Formen: Buttons als Pillen (`border-radius: 999px`), Karten 20–28 px Rundung
- Hell/Dunkel: über CSS-Variablen; in der App zusätzlich `prefers-color-scheme` beachten und die Wahl speichern

### Look „Matchday Night“

| Rolle | Wert |
| --- | --- |
| Hintergrund | `#0E0F13` |
| Karte | `#181A21` |
| Linie | `#2C303B` |
| Text | `#F2F3F5` |
| Text leise | `#A3A8B5` |
| Akzent | `#3563F0` |
| Signal „Verkaufen“ | `#FF9AAA` auf `#2A1218` |

- Schriften: Überschriften **Space Grotesk** (700), Text **Inter**
- Formen: Karten 18 px, Buttons 12–18 px Rundung

### Für beide Looks

- Handy zuerst: Breite 390 px als Referenz, Seitenabstand 20 px
- Tippflächen mindestens 44 × 44 px
- Icons als Linien-SVG, keine Emojis
- Keine Vereinslogos oder Markennamen im Design (Markenrecht)

## Entwurf: Design-Stile „Street“ und „Pop“

Ordner `stile/`: Schrank, Outfits, Kleiderbügel und App-Symbol in drei Stilen, jeweils hell und dunkel.

- `stile.css` überschreibt nur Farben, Schriften, Rahmen und Rundungen, der Rest kommt aus `css/style.css` der App.
- `screens.js` ist eine Momentaufnahme der App mit den Beispielen. Wechselt die App ihr Aussehen, ändert sich der Aufbau hier nicht mit.
- Schriften: „Street“ nutzt Anton, „Pop“ Baloo 2 und Nunito. Im Entwurf kommen sie von Google, in der App müssen sie nach `fonts/`.
- Neon ist auf hellem Grund als Schrift nicht lesbar, deshalb steht es dort nur als Fläche.

## Entwurf: Anleitung mit Zeichnungen

Ordner `anleitung/`: Vorschlag für die neue Anleitung mit einem Begrüßungsbild im Buntstift-Stil und vier klaren Sketchnotes (saubere Linien, grauer Schatten, Rot nur für Wichtiges). `sketch.js` zeichnet Buchstaben und Schatten und bedient die Karten. `stile.html` zeigt den Vergleich der beiden Zeichenstile. Der Akzent kommt aus `css/style.css` der App.

## So nutzt du das mit Copilot

1. Screenshot aus `screenshots/` in den Copilot-Chat ziehen.
2. Prompt, zum Beispiel:
   > Baue Issue #1 im Stil von diesem Screenshot. Nutze die Farben und
   > Schriften aus `design/README.md`, Look „Atelier“. Erstelle zuerst einen
   > Plan und ändere noch nichts.
3. Plan prüfen, freigeben, Ergebnis mit dem Entwurf vergleichen.

Tipp: In `.github/copilot-instructions.md` eine Zeile ergänzen:
`Design-Vorgaben stehen in design/README.md, verwende den Look „Atelier“.`

## Startbildschirm (Entwurf)
Ordner `start/`: kurze Animation beim Öffnen (1,3 Sekunden, Tippen überspringt) in allen drei Stilen. Adresse: `?stil=schlicht|street|pop&modus=light|dark`, mit `&halt=1` bleibt das fertige Bild stehen. Farben und Schriften kommen aus dem CSS der App. Bei „Bewegung reduzieren“ erscheint ein ruhiges Bild.

## Posen für Klamotten (Entwurf)
Ordner `posen/`: je drei Posen für Oberteil, Hose und Schuhe zu Alltag, Sport und Business, dazu was man vermeiden sollte und eine Vorschau als Outfit. Adresse: `?teil=top|pants|shoes|outfit&thema=daily|sport|business&pose=0|1|2&stil=plain|street|pop&modus=light|dark`. Ärmel und Beine sind Linien aus wenigen Punkten in `posen.js`, neue Posen brauchen nur andere Punkte. Regeln aus dem Test: Schuhe müssen sich berühren, sonst schneidet das iPhone nur einen aus. Lange Hosen höchstens zwei Drittel so breit wie hoch, sonst hält die App sie für kurz.

## Kleidung wie getragen (Entwurf)
Ordner `puppe/`: gezeichnete Puppe hinter dem Outfit-Bild, dazu Schatten auf dem Stoff. Nutzt die Anordnung und die Beispielteile der App, braucht deshalb einen Server (Live Server oder GitHub Pages) und speichert nichts. Adresse: `?puppe=none|mannequin|sketched&outfit=0..4&schatten=0|1&stil=plain|street|pop&modus=light|dark`. Hals, Ärmel und Beine misst `messen.js` am Umriss des Ausschnitts, eigene Ausschnitte lassen sich auf der Seite testen (sie werden nicht gespeichert). Bekannte Lücken: Bei stark angewinkelten Ärmeln (Hand auf der Brust, beide Arme oben) sitzt die Hand am Ellenbogen. Schuhe sind noch von Hand eingetragen (`SHOES`).
