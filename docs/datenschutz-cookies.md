# Datenschutz und Cookies – Anforderungen und Stand

Stand: 5. Dezember 2026. Keine Rechtsberatung; die Prüfung durch eine portugiesische Fachperson steht noch aus (`OPEN-QUESTIONS.md` #14).

## Ergebnis

- **Kein Cookie-Banner nötig**, solange nur unbedingt erforderliche Cookies gesetzt werden. Eine Einwilligung verlangt Art. 5 Abs. 3 Richtlinie 2002/58/EG (Portugal: Art. 5 Lei n.º 41/2004) nur für nicht unbedingt erforderliche Speicher- und Zugriffsvorgänge. Die Website selbst setzt keine Cookies; Cloudflare kann Sicherheitscookies setzen, die in der Datenschutzerklärung aufgeführt sind (siehe unten).
- **Informationspflichten bestehen trotzdem** (Art. 13 und 21 DSGVO), weil Server-Logs, Anfrageformular, E-Mail und WhatsApp personenbezogene Daten betreffen.
- **Keine Einwilligungs-Checkbox im Formular:** Die Verarbeitung stützt sich auf Art. 6 Abs. 1 lit. b, c und f DSGVO, nicht auf Einwilligung.
- Maßgeblich ist wegen des Sitzes auf Madeira die DSGVO mit portugiesischem Recht; Aufsicht ist die CNPD.

## Pflichtangaben und Umsetzung

| Angabe | Grundlage | Wo |
|---|---|---|
| Verantwortlicher, Kontakt | Art. 13 Abs. 1 a | Datenschutz „Controller“ |
| Datenschutzbeauftragter | Art. 13 Abs. 1 b (nur falls benannt) | nicht angegeben, siehe `OPEN-QUESTIONS.md` #21 |
| Zwecke, Rechtsgrundlagen, berechtigte Interessen | Art. 13 Abs. 1 c, d | „Server log files“, „Quote form“, „E-mail, telephone and WhatsApp“ |
| Empfänger | Art. 13 Abs. 1 e | „Recipients“ |
| Drittlandübermittlung, Garantien, Kopie | Art. 13 Abs. 1 f | „Transfers outside the EEA“ |
| Speicherdauer | Art. 13 Abs. 2 a | „How long data is kept“ |
| Betroffenenrechte, Widerruf, Beschwerde | Art. 13 Abs. 2 b–d, Art. 77 | „Your rights“ |
| Widerspruchsrecht, getrennt und hervorgehoben | Art. 21 Abs. 4 | „Your right to object“ (eigener Kasten) |
| Pflicht zur Bereitstellung, Folgen | Art. 13 Abs. 2 e | „Quote form“ |
| Automatisierte Entscheidungen | Art. 13 Abs. 2 f | „Security and automated decisions“ |
| Hinweis bei der Erhebung | Art. 13 Abs. 1 | unter dem Formular, bei WhatsApp im Formular, auf der Kontaktseite |
| Cookie-Information | Transparenz; Art. 5 Lei n.º 41/2004 | „Cookies and similar technologies“, Footer-Link „Cookies“ |
| Anbieterkennzeichnung | Art. 10 DL 7/2004, Art. 171 CSC | Impressum (Registerbehörde fehlt noch) |

## Hosting: Hostinger, Server in Deutschland

Anbieter und Standort laut Angabe von MEK Parts (5. Dezember 2026). Aus Hostingers eigenen Seiten:

- Vertragsgesellschaft für Kunden in der EU: Hostinger International Ltd., 61 Lordou Vironos str., 6023 Larnaca, Zypern (AGB Abschnitt 2, DPA).
- Der AV-Vertrag (DPA, zuletzt geändert 27. November 2026) ist laut AGB „if applicable“ per Verweis Bestandteil; VPS-Dienste sind darin erfasst.
- Für Übermittlungen in Länder ohne Angemessenheitsbeschluss sieht das DPA (Abschnitt 9) die Standardvertragsklauseln Module 2 und 3 vor.
- Unterauftragnehmer stehen in Anhang 3, u. a. AWS EMEA, Google Cloud EMEA, Cloudflare.
- Nach Vertragsende werden Kundendaten laut DPA (Abschnitt 11) nach 30 Tagen gelöscht.
- Hostinger nennt Rechenzentren in Deutschland; den Standort des konkreten Servers im hPanel kontrollieren.

Die Aufbewahrung der Server-Logs (14 Tage) stellt Hostinger damit nicht sicher; sie ist auf dem eigenen Server in Coolify/Traefik einzurichten (`OPEN-QUESTIONS.md` #11).

## Cloudflare (Sicherheit und Cache)

Eingesetzt laut Angabe von MEK Parts (5. Dezember 2026). Cloudflare, Inc. ist Auftragsverarbeiter; das DPA ist laut Self-Serve Subscription Agreement (Abschnitt 6.1) per Verweis Vertragsbestandteil. Übermittlungen in die USA: EU-US Data Privacy Framework, ersatzweise Standardvertragsklauseln (DPA Abschnitt 6).

### Cookies ohne Einwilligung

Die Art.-29-Datenschutzgruppe (WP194, Abschnitt 3.3) erstreckt die Ausnahme auf Cookies, die gezielt die Sicherheit des vom Nutzer angeforderten Dienstes erhöhen; nicht erfasst ist die Sicherheit anderer Websites oder Drittdienste. Die Stellungnahme ist nicht bindend. Cloudflare selbst stuft die Cookies seiner Liste als unbedingt erforderlich ein.

In der Datenschutzerklärung aufgeführt:

| Cookie | Ausgelöst durch | Laufzeit |
|---|---|---|
| `__cf_bm` | Bot Fight Mode / Bot Management | 30 Minuten Inaktivität |
| `cf_clearance` | Challenge-Seiten, JavaScript Detections | Standard 30 Minuten („Challenge Passage“) |
| `cf_chl_rc_i`, `cf_chl_rc_ni`, `cf_chl_rc_m` | Challenge Platform | nicht angegeben |

Wird eine dieser Funktionen eingeschaltet, muss die Liste (`CLOUDFLARE_COOKIES` in `src/app/legal/privacy/page.tsx`) ergänzt werden: Rate-Limiting-Regel mit `cf.unique_visitor_id` (`_cfuvid`), Load Balancer (`__cflb`), Always Online (`cf_ob_info`, `cf_use_ob`), Waiting Room (`__cfwaitingroom`).

### Einstellungen im Cloudflare-Dashboard

| Einstellung | Soll | Grund |
|---|---|---|
| Email Address Obfuscation | **aus** (ist ab Anmeldung an) | schreibt E-Mail-Adressen im HTML um und fügt ein Skript ein; Adressen sollen auch ohne JavaScript lesbar sein |
| Web Analytics / RUM, automatisches Setup | **aus** | fügt ein Mess-Skript ein; die Datenschutzerklärung sagt, dass keine Analyse stattfindet (die Content-Security-Policy der Seite blockiert das externe Skript zusätzlich) |
| Rocket Loader | aus | verändert die Skripte der Seite |
| Bot Fight Mode | nach Bedarf | ist er an, entstehen Cookies auch bei normalen Besuchen; JavaScript Detections läuft dann zwingend mit |
| Challenge Passage | 30 Minuten | so in der Datenschutzerklärung |
| SSL/TLS-Modus | Full (strict) | auch die Strecke Cloudflare → Server verschlüsselt und geprüft |

### Badge

`public/images/badges/protected-by-cloudflare.png` ist das offizielle Web-Badge aus dem Cloudflare Press Kit, unverändert. Die Markenrichtlinie erlaubt diese Badges; andere Verwendung des Logos braucht eine schriftliche Genehmigung.

## Technischer Nachweis (lokaler Produktions-Build ohne Cloudflare, 5. Dezember 2026)

Edge headless, 12 Seiten plus Suche, clientseitiger Seitenwechsel und Formularversand: kein `Set-Cookie`-Header, keine Cookies, kein localStorage, sessionStorage, IndexedDB, Cache Storage oder Service Worker; alle Anfragen gingen an den eigenen Server. Umami war dabei nicht aktiviert. Der Live-Server mit vorgeschaltetem Proxy ist noch zu prüfen (`OPEN-QUESTIONS.md` #22).

## Damit die Seite cookiefrei bleibt

`npm run check:site` meldet Cookie- und Speicher-APIs in `src/` sowie Ressourcen von fremden Servern in den gebauten Seiten. Nicht ohne neue Prüfung einbauen:

- Google Analytics, Tag Manager, Meta-Pixel, LinkedIn Insight
- eingebettete YouTube-/Vimeo-Videos, Google Maps, Social-Media-Widgets
- reCAPTCHA oder andere externe CAPTCHAs, Chat- und WhatsApp-Widgets
- Schriften oder Skripte von fremden Servern (CDN)
- Proxy- oder CDN-Dienste, die eigene Cookies setzen
- Sprach- oder Einstellungsspeicher im Browser (dann prüfen, ob unbedingt erforderlich, und Datenschutzerklärung anpassen)

**Umami** ist optional und ausgeschaltet. Es setzt keine Cookies, liest aber Angaben im Browser aus; ob das eine Einwilligung braucht, vor dem Einschalten prüfen lassen.

## Quellen

Direkt gelesen:
- WhatsApp Privacy Policy (EEA), gültig ab 2. Dezember 2026: https://www.whatsapp.com/legal/privacy-policy-eea
- Hostinger, AGB (Stand 29. September 2026): https://www.hostinger.com/legal/universal-terms-of-service-agreement
- Hostinger, Data Processing Addendum (Stand 27. November 2026): https://www.hostinger.com/legal/dpa
- Hostinger, Rechenzentrumsstandorte: https://www.hostinger.com/technology
- Cloudflare, Cookies: https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/
- Cloudflare, Challenge Passage: https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/challenge-passage/
- Cloudflare, Customer DPA (Version 6.4): https://www.cloudflare.com/cloudflare-customer-dpa/
- Cloudflare, Self-Serve Subscription Agreement: https://www.cloudflare.com/terms/
- Cloudflare, Markenrichtlinie und Press Kit: https://www.cloudflare.com/trademark/ , https://www.cloudflare.com/press-kit/
- Cloudflare, Email Address Obfuscation: https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/
- Cloudflare, JavaScript Detections: https://developers.cloudflare.com/cloudflare-challenges/challenge-types/javascript-detections/
- Cloudflare, Web Analytics: https://developers.cloudflare.com/web-analytics/get-started/
- Art.-29-Datenschutzgruppe, Stellungnahme 04/2012 (WP194): https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf

Nur über Suchtreffer bestätigt (Originalseiten beim Abruf nicht erreichbar – bei der Rechtsprüfung am Wortlaut kontrollieren):
- Lei n.º 41/2004 (i. d. F. Lei n.º 46/2012): https://diariodarepublica.pt/dr/detalhe/lei/41-2004-480710
- Decreto-Lei n.º 7/2004, Art. 10: https://diariodarepublica.pt/dr/detalhe/decreto-lei/7-2004-240775
- Código das Sociedades Comerciais, Art. 171: https://informador.pt/legislacao/lexit/codigos/direito-comercial/codigo-das-sociedades-comerciais/titulo-i-parte-geral-2/capitulo-xiv-publicidade-de-actos-sociais/artigo-171-o-mencoes-em-actos-externos/
- Aufbewahrung 10 Jahre, Art. 52 CIVA: https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/pages/iva52.aspx
- CNPD, Anschrift: https://www.gov.pt/entidades/comissao-nacional-de-protecao-de-dados
- EU-US Data Privacy Framework, Rechtsmittel C-703/25 P anhängig: https://www.wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law/20251201-european-court-of-justice-to-review-challenge-to-eu-us-data-privacy-framework
- Angemessenheitsbeschlüsse der Kommission (VAE in den Treffern nicht aufgeführt): https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en

Die Artikel der DSGVO (Verordnung (EU) 2016/679, https://eur-lex.europa.eu/eli/reg/2016/679/oj) wurden nicht erneut abgerufen.
