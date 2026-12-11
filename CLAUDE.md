# Kunden-Website

Dieses Projekt ist die Website für einen externen Kunden, nicht für BMWeb selbst.

## Bevor du etwas baust

Wenn noch kein Abschnitt „Kunde“ unten ausgefüllt ist, frag zuerst nach:
- Name des Kunden bzw. der Firma
- Was das Unternehmen macht und wer die Zielgruppe ist
- Welche Seiten die Website braucht (z. B. Start, Leistungen, Über uns, Kontakt)
- Vorhandenes Logo, Farben oder Schriften
- Sprache(n) der Website

Trag die Antworten dann unten unter „Kunde“ ein, damit spätere Chats sie kennen.

## Werkzeuge

- **UI/UX Pro Max** (Skill in `.claude/skills/ui-ux-pro-max`): für Design-Entscheidungen
  wie Farben, Schriften, Layout und Barrierefreiheit verwenden.
- **21st** (MCP-Server in `.mcp.json`): für fertige UI-Bausteine verwenden.
  Der API-Schlüssel wird von der Cloud-Umgebung **BMWeb** mitgeschickt,
  er gehört nie in dieses Repository.
- **find-skills** (Skill in `.claude/skills/find-skills`): **immer zuerst verwenden**, bevor
  du eine neue Aufgabe angehst (z. B. „wie mache ich X“, neue Funktion, neues Werkzeug,
  Deployment, Tests, SEO, Formulare). Prüfe damit, ob es einen passenden, gut bewerteten
  Skill gibt, und schlag ihn dem Nutzer vor, statt alles von Grund auf selbst zu bauen.

## Zusammenarbeit

- Den Nutzer (Bleron) **duzen**, nicht siezen.

## Kunde

- **Name:** Malergeschäft Stefan Metzger (Einmannbetrieb, Inhaber Stefan Metzger)
- **Ort:** 8626 Ottikon bei Gossau ZH · Telefon 079 446 42 83 · Strasse/E-Mail noch offen
- **Angebot:** Malerarbeiten innen und aussen, Fassadenrenovationen, Tapezieren, Spritzarbeiten,
  dekorative Maltechniken, Farbberatung, Gipserarbeiten (mit Partnerbetrieben)
- **Zielgruppe:** Privatkundschaft und Liegenschaftsbesitzer im Zürcher Oberland
- **Seiten:** Onepager (Start, Malerarbeiten, Über mich, Vorher/Nachher, Bildergalerie, Links, Kontakt)
  plus Impressum, Datenschutz, 404
- **Marke:** Farben Weinrot `#8c3540`, Papier `#faf6ec`, Tinte `#201f1b`; Schriften Bodoni Moda
  (Titel), DM Sans (Text), Caveat (Bildlegenden), alle lokal; Logo = Maler-Figur + Signet
- **Sprache:** Deutsch (Schweiz, `de-CH`, „ss“ statt „ß“)
- **Recht:** nDSG (CH) und DSGVO (DE/AT); keine Cookies, kein Tracking
- **Alte Website:** Jimdo Creator (maler-metzger.ch), Originalvorlage in `original/`
- **Neue Website:** statisch im Ordner `website/`, gedacht für Apache-Hosting mit PHP (Formular)
