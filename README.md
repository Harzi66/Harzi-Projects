# Harzi Projects – Website v0.1.0

Statische Website für Cloudflare Pages.

## Dateien
- `index.html` – Startseite
- `styles.css` – Dark-Design und responsive Layout
- `script.js` – mobiles Navigationsmenü und Jahreszahl
- `favicon.svg` – lokales Website-Icon
- `_headers` – Sicherheitsheader für Cloudflare Pages
- `impressum.html` / `datenschutz.html` – bewusst als auszufüllende Platzhalter angelegt

## Lokal testen
`index.html` direkt im Browser öffnen. Für einen lokalen HTTP-Test kann ein einfacher statischer Server verwendet werden.

## Veröffentlichung
1. Neues öffentliches GitHub-Repository `Harzi-Projects` anlegen.
2. Alle Dateien aus diesem Ordner in das Stammverzeichnis des Repositorys hochladen.
3. Bei Cloudflare Pages „Connect to Git“ auswählen und das Repository verbinden.
4. Framework preset: `None`; Build command leer lassen; Build output directory `/` (Projektstamm).
5. Nach dem ersten Deploy die von Cloudflare zugewiesene `*.pages.dev`-Adresse testen.
6. Vor öffentlicher Bewerbung Impressum und Datenschutzerklärung vollständig und korrekt ausfüllen.

## Pflegehinweise
- Der Client-Link zeigt auf die jeweils neueste stabile GitHub-Veröffentlichung.
- Die auf der Startseite angezeigte Client-Version ist ein statischer Text und muss bei einem neuen Release aktualisiert werden.
- Die Scriptkarten verweisen derzeit auf das zentrale Script-Repository. Einzelne Dateilinks und Installationsquellen können in einem späteren Schritt ergänzt werden.
- Die Browser-Erweiterungs-Store-Links werden ergänzt, sobald die offiziellen AMO-/Chrome-Web-Store-Adressen feststehen.

## Sicherheit
Die Website benötigt weder Backend noch Datenbank oder Login. `_headers` setzt eine restriktive Content Security Policy und weitere Browser-Sicherheitsheader. Vor dem Livegang die Website mit den tatsächlichen Cloudflare-Einstellungen testen.
