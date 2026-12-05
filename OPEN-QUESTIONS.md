# Offene Punkte vor dem Livegang

Diese Angaben konnten nicht belegt werden und wurden deshalb **nicht erfunden**. Bitte in `src/config/site.ts` eintragen. Solange ein Pflichtwert fehlt, zeigen Impressum und Datenschutzerklärung sichtbar „[to be completed]“.

## Geklärt
- **Sitz:** Madeira, Portugal (EU) — eingetragen; Impressum, Datenschutz (Aufsicht: CNPD), Strukturdaten und Globus nutzen ihn.
- **Logo:** MEK-Zeichen aus dem Original von mek-global.com, vektorisiert, mit „PARTS“ statt „GLOBAL TRADING“; Farben Petrolblau `#16394D` und Bernstein `#FAA921`.

- **Ansprechpartner:** Michael Warmers, International Sales Manager — mit kleinem Porträt (176 px, nicht vergrößerbar) auf Startseite, im Anfrage-Band, auf Detailseiten und der Kontaktseite.

- **Firmendaten im Impressum:** MEK PARTS, UNIPESSOAL LDA (Zona Franca da Madeira), Rua Nova de São Pedro 54, 9000-048 Funchal; NIPC/NIF 519594525, USt-ID PT519594525, Stammkapital 5.000 EUR, CAE 46630-R4.

- **Hosting:** Server bei Hostinger in Deutschland — eingetragen. Vertragsgesellschaft für EU-Kunden laut Hostinger-AGB (Abschnitt 2): Hostinger International Ltd., Larnaka (Zypern); der AV-Vertrag (DPA) ist per Verweis Teil der AGB. Quellen in `docs/datenschutz-cookies.md`.

## Noch offen
| # | Punkt | Wo eintragen |
|---|---|---|
| 3 | **Registerbehörde** (z. B. Conservatória do Registo Comercial Privativa da Zona Franca da Madeira) | `site.legal.registryAuthority` |
| 4 | **Geschäftsführung** (Gerente) für Impressum und „Responsible for content“ | `site.legal.representedBy` |
| 5 | **Seit wann gehört MEK Parts zu MEK Global?** | `site.parent.since` (aktuell 2022) |
| 6 | **WhatsApp-Nummer und E-Mail** von MEK Parts bestätigen (aktuell MEK-Global-Nummer +971 50 850 7179, info@mek-parts.com) | `.env` / `site.contact` |
| 7 | **Domain** | `NEXT_PUBLIC_SITE_URL` |
| 8 | **Hostinger-Konto prüfen**: Läuft der Vertrag auf MEK PARTS, UNIPESSOAL LDA (sonst gilt der AV-Vertrag nicht für MEK Parts)? Nennt die Rechnung Hostinger International Ltd.? DPA als PDF ablegen. | Hostinger hPanel |
| 9 | **Datenübermittlung an MEK Global (VAE)**: Werden Anfragen gemeinsam bearbeitet? Dann Standardvertragsklauseln (Art. 46 DSGVO) abschließen — die VAE haben keinen Angemessenheitsbeschluss. Bis dahin stützt sich die Datenschutzerklärung auf Art. 49 Abs. 1 b/c; diese Ausnahmen tragen eine regelmäßige Zusammenarbeit in der Regel nicht. | Vertrag, danach `site.legal.parentSccSigned: true` |
| 10 | **Livro de Reclamações**: Link ist gesetzt. Prüfen, ob MEK Parts registrierungspflichtig ist (bei reinem B2B ggf. nicht). | Rechtsprüfung |
| 11 | **Server-Log-Aufbewahrung** max. 14 Tage einstellen (so in der Datenschutzerklärung) | Coolify/Traefik |
| 12 | **Rabattaussage**: „below dealer list price“ ohne Prozentzahl — belegbare Zahl vorhanden? | Startseite, FAQ |
| 13 | **Export-Compliance**: interne Prüfung von Endverwendung/„No-Russia-Klausel“ bei Hochrisiko-Ländern (z. B. Zentralasien, Kaukasus, Türkiye, VAE) festlegen | Prozess |
| 15 | **Persönliche Kontaktdaten des Ansprechpartners** (Michael Warmers, International Sales Manager): E-Mail und WhatsApp-Nummer. Bis dahin zeigt der Kontaktblock die allgemeine Adresse und Nummer. | `.env`: `NEXT_PUBLIC_CONTACT_PERSON_EMAIL`, `NEXT_PUBLIC_CONTACT_PERSON_WHATSAPP` (nur Ziffern, z. B. 351…) |
| 16 | **FAQ-Annahmen prüfen**: 11 Antworten auf /faq/ beruhen auf Annahmen (Garantie, Rückgabe, Zahlung, Sprachen, Rabatte, Express, Rahmenverträge) | `docs/faq-annahmen.md` |
| 14 | **Rechtliche Prüfung** von Impressum, Datenschutz, Nutzungsbedingungen durch eine portugiesische Fachperson | — |
| 17 | **Kapitalangaben** (Art. 171 CSC): Ist das Stammkapital von 5.000 EUR voll eingezahlt? Abweichendes eingezahltes Kapital bzw. Eigenkapital laut letzter Bilanz, falls höchstens halb so hoch wie das Stammkapital, gehören ins Impressum. Vor Aktivieren von `RFQ_SEND_CONFIRMATION` auch die Firmenangaben in die Bestätigungsmail aufnehmen. | Impressum, `api/rfq/route.ts` |
| 18 | **E-Mail-/SMTP-Anbieter** (auch Hostinger?): AV-Vertrag (Art. 28 DSGVO); bei Verarbeitung außerhalb des EWR Garantien prüfen | Vertrag |
| 19 | **WhatsApp**: Wer nutzt die VAE-Nummer, mit welcher App? Zugriff auf das Adressbuch des Geräts abschalten bzw. prüfen. | Prozess |
| 20 | **Löschroutine** passend zur Datenschutzerklärung: Anfragen ohne Auftrag nach 24 Monaten, Buchhaltungsunterlagen nach 10 Jahren | Postfach / Prozess |
| 21 | **Intern**: Verzeichnis der Verarbeitungstätigkeiten (Art. 30 DSGVO) anlegen; prüfen, ob ein Datenschutzbeauftragter nötig ist (Art. 37) — falls benannt, Kontakt in die Datenschutzerklärung | Prozess |
| 22 | **Nach dem Deployment**: Welche Cookies setzt die Live-Seite hinter Cloudflare tatsächlich? Mit der Liste in der Datenschutzerklärung abgleichen. | Browser-Entwicklertools |
| 23 | **Cloudflare-Einstellungen**: Email Address Obfuscation aus, Web Analytics aus, Rocket Loader aus, SSL/TLS „Full (strict)“, Challenge Passage 30 Minuten; Bot Fight Mode bewusst entscheiden. Details in `docs/datenschutz-cookies.md`. | Cloudflare-Dashboard |
| 24 | **Anfrage-Limit hinter Cloudflare** (bei geringem Aufkommen nicht dringend, Code unverändert): Gezählt wird vermutlich die Cloudflare-Adresse statt des Besuchers (Limit 6 Anfragen je 10 Minuten). Falls echte Kunden abgewiesen werden: `CF-Connecting-IP` erst auswerten, wenn nur die eigene Cloudflare-Zone den Server erreicht (Authenticated Origin Pulls mit eigenem Zertifikat oder Cloudflare Tunnel). Eine Prüfung auf Cloudflare-Netze allein reicht nicht, weil der Header über Worker fälschbar sein kann. Optional ohne Code: Rate-Limiting-Regel (Zählung je IP) in Cloudflare für `/api/rfq/`. | `src/app/api/rfq/route.ts`, Cloudflare-Dashboard |

## Hinweis zu MEK Global
Auf mek-global.com sollte im Gegenzug ein Link auf MEK Parts gesetzt werden (Header/Footer „MEK Parts – genuine Cat parts“).
