# CCM Sale-Wächter

Prüft zweimal täglich (ca. 07:41 und 17:41 Uhr) den kompletten Ausverkauf auf
https://ccmhockey.com/de-de/ausverkauf und schickt eine Push-Nachricht aufs iPhone,
wenn es **neue Artikel** oder **niedrigere Preise** gibt. Torwart-Ausrüstung wird
ausgelassen. Läuft bei GitHub, kein Computer nötig.

Mit dem Hockeykalender (Webseite) hat dieser Ordner nichts zu tun.

## Einrichten am iPhone (einmalig)
1. App **ntfy** aus dem App Store laden.
2. In der App auf **+** tippen und den Kanal `ccm-sale-c78e3pkn9cisa1` abonnieren
   (Server: ntfy.sh, unverändert lassen).
3. Erster Test: auf GitHub im Repo **Actions → CCM Sale-Wächter → Run workflow**.
   Nach 2–3 Minuten kommt „CCM-Wächter läuft“ mit der Zahl der erfassten Artikel.

## Gut zu wissen
- Beim ersten Lauf wird nur der Stand gespeichert (`state.json`), gemeldet wird erst ab dem zweiten Lauf.
- Ausgeschlossene Wörter stehen in `config.json` (`ausschluss_woerter`).
- Klappt das Lesen der Seite nicht, kommt eine Warnung per Push. Ein Bild der Seite liegt dann im Lauf unter „Artifacts“.
- Anderer, geheimer Kanal: neuen Namen in ntfy abonnieren und als Secret `NTFY_TOPIC`
  im Repo hinterlegen (Settings → Secrets and variables → Actions). Das Secret hat Vorrang vor `config.json`.
- Zum Testen ohne Push: `NTFY_DRY_RUN=1 python watcher.py`.
