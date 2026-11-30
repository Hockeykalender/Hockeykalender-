# Puck Trainer

Stickhandling-Trainings-App für Kinder und Jugendliche. Das iPhone filmt mit der Rückkamera den Boden,
die App erkennt den Puck (grün, gelb oder schwarz auf weißem Untergrund) und steuert damit Drills und Spiele.
Das Bild wird per AirPlay auf den Fernseher gespiegelt.

## Aufbau
1. **Kamera & Spielfläche** (einmalig einrichten)
   - Bildquelle: Kamera, Video vom iPhone oder Demo-Szene
   - Die 4 gelben Punkte auf die Ecken der Spielfläche ziehen (mit Lupe)
   - Puck-Farbe wählen oder per Antippen einlernen, Empfindlichkeit einstellen
   - Richtung prüfen: Puck nach rechts und nach vorne (Richtung TV) schieben, ggf. „Links/Rechts tauschen“ oder „Vorne/Hinten tauschen“
2. **Spielerprofile**: eigene Rekorde für jedes Kind
3. **Technik-Drills**
   - **Quick Hands** – Zone zu Zone, 30 s (eng/normal/weit, seitlich oder vor–zurück)
   - **Reaktion** – Pfeil erscheint, Puck sofort ins Feld, 10 Runden (4 oder 8 Richtungen), Kopf hoch!
   - **Achter** – Münzen auf der Acht der Reihe nach einsammeln, 45 s, mit Genauigkeit
4. **Spiele**
   - **Strecke** – Eisbahn, Münzen +1, Gegner berühren −1, Pylonen/Verlassen kosten Leben
   - **Zielscheiben** – möglichst viele Ziele in 30 s
   - **Penaltyschießen 3D** – Torwart täuschen, schneller Zug nach vorne = Schuss; Zielring zeigt grün = frei.
     Torwart-Stufen Leicht/Mittel/Profi, 5 Schüsse.

Ergebnisse mit 0–3 Sternen, Lob und Rekord pro Spieler. Sound läuft über AirPlay mit; „Ton an/aus“ im Spiel.
Im Demo-Modus steuert der Finger (bzw. die Maus) den Puck.

## Technik
- Reines HTML/JavaScript ohne Server. Läuft in Safari und lässt sich über „Teilen → Zum Home-Bildschirm“ wie eine App ablegen.
- Die Kamera funktioniert nur über **https** (z. B. GitHub Pages).
- Dateien: `index.html` (Oberfläche), `js/core.js` (Erkennung, Einrichtung, Profile, Sound, Spielablauf),
  `js/modes2d.js` (2D-Modi), `js/penalty3d.js` (3D-Spiel), `js/boot.js` (Menü),
  `js/three.min.js` (Three.js r149, MIT-Lizenz, siehe `js/three-LICENSE.txt`).
- Erkennung: Ausschnitt der Spielfläche → Farbklassifikation (HSV) → größter zusammenhängender Fleck → Glättung.
  Schwarz wird relativ zur Helligkeit des weißen Bodens erkannt.
- Entzerrung: Homographie von den 4 Ecken auf das Spielfeld (Seitenverhältnis 3:2, oben = vorne).
- Ein neuer Modus wird mit `PT.register({...})` angemeldet (siehe `js/modes2d.js`).
