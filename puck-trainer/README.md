# Puck Trainer

Eigene Stickhandling-Trainings-App fürs iPhone. Die Kamera filmt den Boden, die App erkennt den Puck
(grün, gelb oder schwarz auf weißem Untergrund) und überträgt seine Position auf ein Spielfeld.

## Bedienung
1. **Bildquelle:** Kamera (Rückkamera), ein Video vom iPhone oder die Demo-Szene.
2. **Spielfläche:** Die 4 gelben Punkte auf die Ecken der Fläche ziehen. Die Linien dazwischen legen das Feld fest.
   Beim Ziehen zeigt eine Lupe die Ecke vergrößert. Die Position wird gespeichert.
3. **Puck:** Farbe wählen oder „Antippen“ und im Bild auf den Puck tippen (Farbe wird eingelernt).
   „Erkennung zeigen“ färbt alle erkannten Pixel pink, damit man die Empfindlichkeit einstellen kann.
4. **Spiele:**
   - **Strecke:** Der Puck wird über eine kurvige Eisbahn geführt, die immer schneller läuft.
     Goldmünzen = +1 Punkt. Ein Eishockeyspieler taucht auf und läuft auf den Puck zu – ausweichen!
     Erwischt man ihn, löst er sich auf und es gibt −1 Punkt. Pylonen und das Verlassen der Strecke
     (länger als ~1 s) kosten ein Leben, nach 3 Leben ist Schluss. Wird kein Puck erkannt, pausiert das Spiel.
     Im Demo-Modus steuert der Finger den Puck.
   - **Zieltest:** Rote Ziele anfahren, 30 Sekunden.

## Technik
- Eine einzige Datei `index.html`, ohne Abhängigkeiten. Läuft in Safari und lässt sich über „Teilen → Zum Home-Bildschirm“ wie eine App ablegen.
- Die Kamera funktioniert nur über **https** (z. B. GitHub Pages).
- Erkennung: Ausschnitt der Spielfläche → Farbklassifikation (HSV) → größter zusammenhängender Fleck → Glättung.
  Schwarz wird relativ zur Helligkeit des weißen Bodens erkannt, Schatten zählen dadurch nicht als Puck.
- Entzerrung: Perspektivische Transformation (Homographie) von den 4 Ecken auf das Rechteck-Spielfeld.
