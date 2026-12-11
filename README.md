# Website Malergeschäft Stefan Metzger

Neue Website für **maler-metzger.ch** (bisher Jimdo). Reine HTML/CSS/JS-Seite ohne Baukasten,
ohne Cookies und ohne Tracking. Das Kontaktformular braucht PHP.

## Ordner

| Ordner / Datei | Inhalt |
|---|---|
| `website/` | **Das ist die Website.** Dieser Ordnerinhalt kommt auf den Server (ins Webroot, z. B. `public_html/` oder `www/`). |
| `website/index.html` | Startseite (Onepager) |
| `website/impressum/`, `website/datenschutz/` | Rechtliche Seiten (Platzhalter gelb markiert) |
| `website/404.html` | Fehlerseite |
| `website/anfrage.php` | Versand des Kontaktformulars per E-Mail |
| `website/.htaccess` | HTTPS, Sicherheits-Header, Caching, Weiterleitungen (Apache) |
| `website/css`, `js`, `img`, `fonts` | Gestaltung, Bedienung, Bilder (AVIF + WebP), Schriften (lokal) |
| `original/` | Ursprüngliche Designvorschau (eine Datei), nur zum Vergleich, **nicht hochladen** |
| `praesentation/` | PDF-Vorschau («Vorschau Maler Metzger.pdf») für den Kunden (Vorher/Nachher, Vorteile, QR-Code), **nicht hochladen** |

## Vor dem Livegang ausfüllen

1. **`website/anfrage.php`** oben: `RECIPIENT` (Empfänger-E-Mail) und ggf. `SENDER`
   (muss eine Adresse der eigenen Domain sein, z. B. `website@maler-metzger.ch`).
   Solange `PLATZHALTER` drin steht, verschickt das Formular nichts und verweist aufs Telefon.
2. **Impressum und Datenschutz:** alle gelb markierten `[PLATZHALTER …]` ersetzen
   (Strasse, E-Mail, Rechtsform, UID/MWST, Hoster, Speicherdauer, Datum).
   Danach in beiden Dateien nach `todo` suchen: es darf nichts mehr übrig sein.
3. **Bildrechte klären** (siehe unten) und im Impressum den Bildnachweis ergänzen.

## Vorschau auf GitHub Pages

Die Website liegt im Ordner `website/`, nicht im Hauptordner. Deshalb zeigt GitHub Pages mit der
Einstellung „Deploy from a branch“ nur diese README-Datei an. Richtig einstellen (einmalig):

**Settings → Pages → Build and deployment → Source: „GitHub Actions“** wählen.

Danach veröffentlicht `.github/workflows/pages.yml` bei jeder Änderung auf `main` automatisch den
Ordner `website/` (Adresse: `https://bleron131.github.io/StefanMetzger/`). Unter „Actions“ sieht man,
ob es geklappt hat. Das Kontaktformular funktioniert dort nicht (GitHub kann kein PHP); es zeigt
dann den Hinweis, anzurufen.

Die Vorschau ist für Google gesperrt: Beim Veröffentlichen setzt der Workflow auf allen Seiten
`noindex`. Die Dateien in `website/` selbst bleiben unverändert, damit die echte Website später normal
bei Google erscheint.

## Hosting

Gedacht für **Apache mit PHP 8.1+** (bei Schweizer Hostern wie Hostpoint, Infomaniak, cyon,
METANET Standard). Einfach den *Inhalt* von `website/` per FTP/SFTP hochladen, inkl. der
versteckten Datei `.htaccess`.

- **Ohne PHP** (z. B. Netlify, GitHub Pages): Seite funktioniert, Formular nicht. Dann einen
  datenschutzfreundlichen Formulardienst mit Server in CH/EU einbinden oder das Formular
  durch Telefon/E-Mail ersetzen und die Datenschutzerklärung anpassen.
- **Nginx statt Apache:** `.htaccess` wird ignoriert. Die Header und Weiterleitungen daraus
  müssen in die Nginx-Konfiguration übernommen werden. Die CSP steht zusätzlich als
  `<meta>`-Tag in jeder Seite und wirkt auch ohne Server-Header.
- **E-Mail-Versand:** PHP `mail()` nutzt den Mailserver des Hosters. Prüfen, ob SPF/DKIM für die
  Domain eingerichtet sind, sonst landen Anfragen im Spam. Falls der Hoster `mail()` sperrt,
  SMTP mit TLS verwenden.

## Umzug von Jimdo

1. Neue Website beim Hoster hochladen und über eine Test-Adresse prüfen.
2. Domain `maler-metzger.ch` auf den neuen Hoster zeigen lassen (DNS) und SSL-Zertifikat
   (Let's Encrypt) aktivieren.
3. Die alten Jimdo-Adressen (`/malerarbeiten/`, `/über-mich/`, `/kontakt/` …) werden per
   `.htaccess` automatisch auf die neuen Abschnitte umgeleitet (wichtig für Google).
4. In der Google Search Console die neue `sitemap.xml` einreichen.
5. Jimdo-Vertrag erst kündigen, wenn alles läuft. E-Mail-Postfächer, die evtl. bei Jimdo
   liegen, vorher umziehen.

## Rechtliches (Stand der Umsetzung)

- Keine Cookies, kein localStorage, kein Tracking, keine eingebetteten Dienste (geprüft im Browser).
  Deshalb **kein Cookie-Banner nötig**.
- Schriften lokal (SIL Open Font License, Lizenztexte in `website/fonts/`).
- Facebook und Partner sind nur normale Links. Es werden keine Daten übertragen, bevor jemand klickt.
- Formular: Spamschutz ohne Google reCAPTCHA (Honeypot, Mindestzeit, Limit pro IP als Hash, 1 h).
- **Offen:** Die Maler-Figur im Logo und die Bilder Spritzarbeiten, Wohnraum mit Treppe
  (Dekorative Maltechniken), Farbfächer (Farbberatung) und Kelle (Gipserarbeiten) wirken wie
  Stock-Fotos/Clipart. Lizenz nachweisen oder durch eigene Fotos ersetzen.

## Änderungen testen

Lokal mit PHP: `php -S 127.0.0.1:8080 -t website` und im Browser `http://127.0.0.1:8080` öffnen.
Ergebnis der letzten Prüfung: Lighthouse 100/100/100/100 (Handy und Desktop), 0 Fehler in
axe (WCAG 2.2 AA) auf allen Seiten.

Nach Änderungen an CSS oder JS die Versionsnummer `?v=…` in den HTML-Dateien erhöhen, damit
Besucher nicht die alte Version aus dem Cache sehen.
