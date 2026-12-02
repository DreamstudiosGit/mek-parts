# Build-Prompt: Website „MEK Parts" (SEO- und GEO-optimiert, weltweit)

> Diesen Prompt vollständig an das umsetzende LLM / den Coding-Agenten geben.
> Alle `{{PLATZHALTER}}` in Abschnitt 1 vorher ausfüllen. Was offen bleibt, darf das LLM **nicht erfinden**, sondern muss es als `TODO` markieren.

---

## 0. Rolle und Ziel

Du bist Senior-Webentwickler, technischer SEO-Spezialist und B2B-Conversion-Texter in einer Person. Baue die komplette, produktionsreife Website für **MEK Parts**, einen unabhängigen, weltweit liefernden Beschaffer von **Original-Caterpillar®-Ersatzteilen, Motoren und Komponenten** zu Preisen unter Händlerliste.

Die Seite hat genau ein Geschäftsziel: **qualifizierte Anfragen (RFQ)** über Kontaktformular und WhatsApp, aus möglichst vielen Ländern und Branchen. Es gibt keinen Warenkorb und keine Online-Preise.

Zwei Arten von Auffindbarkeit sind gleichrangig:

1. **Klassisches SEO mit geografischer Ausrichtung**: Google/Bing-Rankings für Suchen wie „genuine CAT parts supplier Zambia", „C15 engine parts Saudi Arabia", „Caterpillar undercarriage parts mining Chile".
2. **GEO (Generative Engine Optimization)**: MEK Parts soll von ChatGPT, Perplexity, Gemini, Claude, Copilot und Google AI Overviews als Quelle zitiert und als Anbieter genannt werden.

---

## 1. Fakten zum Unternehmen (verbindlich, nichts hinzudichten)

| Feld | Wert |
|---|---|
| Marke | MEK Parts |
| Domain | `{{DOMAIN, z. B. mek-parts.com}}` |
| Rechtsträger, Sitz, Anschrift | `{{FIRMA, RECHTSFORM, ADRESSE}}` |
| Muttergesellschaft | MEK Global LLC, https://mek-global.com/ |
| Claim zur Zugehörigkeit | „Part of MEK Global, since `{{JAHR, vermutlich 2022}}`" |
| Erfahrung | Team mit über 18 Jahren Erfahrung im Schwermaschinenbereich, davon über 18 Jahre bei einem Caterpillar-Händler (laut mek-global.com) |
| Stärke | Beschaffung von Original-Caterpillar-Teilen, Motoren und Komponenten über ein weltweites Netzwerk; wöchentliche Luftfracht Europa → VAE (laut mek-global.com) |
| Partnerschaften der Gruppe | Element Six (Straßenfräsmeißel), ENCO Parts (OEM-Teile für CAT) in mehreren Gebieten |
| WhatsApp | `{{NUMMER}}` (mek-global.com nutzt aktuell +971 50 850 7179, bitte bestätigen) |
| E-Mail für Anfragen | `{{EMAIL}}` |
| Weitere Marken neben CAT | `{{z. B. Komatsu, Volvo, Cummins, Perkins – oder „nur CAT"}}` |
| Rabatt-Aussage | `{{belegbare Formulierung, z. B. „typically X–Y % below dealer list price" – oder ohne Zahl}}` |
| Gewährleistung auf Teile | `{{REGELUNG}}` |
| Antwortzeit auf Anfragen | `{{z. B. „within 24 hours on business days"}}` |
| Lieferbedingungen | `{{Incoterms, z. B. EXW / FCA / CIF / DAP}}` |
| Länder ohne Belieferung (Sanktionen/Exportkontrolle) | `{{LISTE}}` – für diese Länder keine Seiten erzeugen |

**Kernbotschaft in einem Satz:** „Genuine Caterpillar® parts, engines and components, sourced worldwide and delivered to your site, below dealer list price."

---

## 2. Rechtliche Leitplanken (nicht verhandelbar)

MEK Parts ist **kein offizieller oder autorisierter Caterpillar-Händler**. Daraus folgt:

- Niemals „official", „authorized", „certified dealer", „Cat dealer" oder gleichwertige Formulierungen für MEK Parts verwenden. Korrekte Selbstbezeichnung: **„independent supplier of genuine Caterpillar® parts"**.
- Markennamen (Caterpillar®, CAT®, Modellbezeichnungen) nur **beschreibend im Fließtext** nennen, um zu sagen, wofür die Teile passen. Keine Caterpillar-Logos, kein „CAT"-Schriftzug als Grafik, keine Händler-Siegel, kein „CAT" in Domain, Logo oder Firmennamen.
- Kein Design, das wie Caterpillar aussieht: **kein Gelb-Schwarz-Auftritt**. Siehe Abschnitt 9.
- Auf jeder Seite im Footer und zusätzlich auf jeder Teile-, Motoren- und Maschinenseite sichtbar:
  > „MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT®, CATERPILLAR® and their respective logos are registered trademarks of Caterpillar Inc. All manufacturer names, part numbers and model designations are used for identification purposes only."
- „Genuine/Original" nur für tatsächlich originale Teile verwenden. Falls zusätzlich OEM- oder Aftermarket-Teile angeboten werden, diese klar als eigene Qualitätsstufe kennzeichnen, nie vermischen.
- Rabatte nur so beziffern, wie in Abschnitt 1 freigegeben. Ohne Freigabe: „below dealer list price", keine Prozentzahl.
- Keine erfundenen Kundenlogos, Bewertungen, Zertifikate, Lagerbestände, Lieferzeiten, Zollsätze oder Statistiken. Fehlt eine Angabe, schreibe `TODO: vom Kunden bestätigen` in den Datensatz und lasse den Abschnitt im Frontend weg.
- Impressum, Datenschutz (DSGVO-tauglich, Cookie-Consent nur wenn nötig), AGB/Terms, Trademark-Notice als eigene Seiten.

---

## 3. Technische Basis

Empfohlener Stack (abweichen nur mit Begründung): **Astro + TypeScript + Tailwind CSS**, statisch generiert, Inhalte als typisierte Content Collections (JSON/MDX mit Zod-Schemas), Hosting auf Cloudflare Pages oder Vercel, Formular-Endpoint als Serverless Function.

Anforderungen:

- **Datengetriebene Seitengenerierung**: Kontinente, Länder, Branchen, Maschinentypen, Motoren und Teilekategorien liegen als strukturierte Datensätze vor. Templates erzeugen daraus die Seiten. Neue Länder entstehen durch einen neuen Datensatz, nicht durch neuen Code.
- **Eine Domain, Unterverzeichnisse**, keine Subdomains, keine Länder-Domains.
- Core Web Vitals im grünen Bereich auf Mobilgeräten mit langsamer Verbindung (viele Nutzer sitzen auf Minen und Baustellen): LCP < 2,0 s, CLS < 0,05, INP < 200 ms. Kein Client-JS, wo HTML reicht. Bilder als AVIF/WebP mit `srcset`, Fonts selbst gehostet und per `font-display: swap`.
- Sauberes semantisches HTML, genau ein `<h1>` pro Seite, logische Überschriftenhierarchie, Breadcrumbs, WCAG 2.1 AA.
- `sitemap-index.xml` mit getrennten Sitemaps je Seitentyp, `robots.txt`, kanonische URLs, konsistente Trailing-Slashes, 301-Regeln, eigene 404-Seite mit Suche und Anfrage-CTA.
- `robots.txt` erlaubt ausdrücklich: `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`.
- **IndexNow** bei jedem Deployment anstoßen (Bing speist ChatGPT-Suche und Copilot). Vorbereitung für Google Search Console und Bing Webmaster Tools (Verifizierungs-Platzhalter).
- Analytics datensparsam (Plausible oder GA4 mit Consent). Events: `rfq_submit`, `whatsapp_click`, `email_click`, `phone_click`, jeweils mit Seitentyp, Land, Branche.

---

## 4. Informationsarchitektur und URL-Struktur

```
/                                   Startseite
/parts/                             Hub Teilekategorien
/parts/{kategorie}/                 z. B. /parts/undercarriage/
/engines/                           Hub Motoren
/engines/{motor}/                   z. B. /engines/c15/, /engines/3516/
/machines/                          Hub Maschinentypen
/machines/{typ}/                    z. B. /machines/excavators/
/machines/{typ}/{modell}/           Phase 2, z. B. /machines/dozers/d8t/
/industries/                        Hub Branchen
/industries/{branche}/              z. B. /industries/mining/
/regions/                           Weltkarte, Hub Kontinente
/regions/{kontinent}/               z. B. /regions/africa/
/regions/{kontinent}/{land}/        z. B. /regions/africa/zambia/
/regions/{kontinent}/{land}/{branche}/   nur für freigegebene Top-Kombinationen
/guides/                            Ratgeber (Wissens-Hub)
/guides/{slug}/
/request-a-quote/                   RFQ-Formular
/contact/
/about/                             inkl. „Part of MEK Global"
/faq/
/legal/imprint/  /legal/privacy/  /legal/terms/  /legal/trademarks/
/llms.txt   /llms-full.txt
```

**Interne Verlinkung als Matrix:** Jede Seite verlinkt kontextuell auf die Nachbar-Dimensionen. Eine Länderseite verlinkt ihre Branchen, die dort typischen Maschinen und Motoren, den Kontinent-Hub und 3–5 Nachbarländer. Eine Branchenseite verlinkt ihre Maschinen, Motoren, Teilekategorien und die wichtigsten Länder dieser Branche. Eine Motorseite verlinkt Maschinen, in denen der Motor läuft, passende Teilekategorien und Branchen. Keine Seite ist weiter als drei Klicks von der Startseite entfernt.

### 4.1 Teilekategorien (an mek-global.com angelehnt)

Engine parts · Undercarriage · Hydraulics · Ground engaging tools (GET) · Drivetrain & transmission · Filters & fluids · Electrical & electronics · Cabs & operator station · Seals, hardware & consumables · Hoses & tubes · Upgrade & repair kits · Attachments · Structures & other components · Workshop supplies

### 4.2 Motoren (je eine Seite)

C4.4, C7 / C7.1, C9 / C9.3, C11, C12, C13, C15, C18, C27, C32, C175, 3306, 3406, 3408, 3412, 3508, 3512, 3516, G3500/G3600 (Gas). Je Seite: Einsatzbereiche, Maschinen mit diesem Motor, häufig angefragte Teile (Injektoren, Turbolader, Zylinderköpfe, Kolben/Laufbuchsen, Dichtsätze, Wasser-/Ölpumpen, Überholungskits), Komplettmotoren und Long/Short Blocks, FAQ.

### 4.3 Branchen und zugehörige Geräte (Grundlage für Branchen- und Länderseiten)

| Branche | Typische Maschinen | Typische Motoren |
|---|---|---|
| Mining (Tagebau) | Muldenkipper 777/785/789/793, Dozer D10/D11, Radlader 992/994, Hydraulikbagger 6015–6060, Grader 16/24 | 3508, 3512, 3516, C27, C32, C175 |
| Underground mining | LHD R1300–R3000, Untertage-Trucks AD30/AD45/AD63 | C11, C15, C18, C27 |
| Construction & infrastructure | Bagger 320/323/330/336/349, Radlader 950/966/980, Dozer D6/D7/D8, Grader 140, Dumper 725–745, Baggerlader, Walzen | C7.1, C9.3, C13, C15, C18 |
| Quarry & aggregates | Radlader 980/988/990, Starrrahmenkipper 770–775, Bagger 349/374/395, Dozer D8/D9 | C15, C18, C27, C32 |
| Oil & gas | Pipelayer PL72/PL83/PL87, Well-Service-Antriebe, Gaskompression | 3500-Serie, G3500/G3600, C15, C18, C32 |
| Power generation | Stromaggregate von C9 bis C175 | 3412, 3508–3516, C18, C32, C175 |
| Marine | Antriebs- und Hilfsmotoren | C7, C9, C12, C18, C32, 3406, 3412, 3508–3516 |
| Road construction & paving | Fertiger AP, Kaltfräsen PM, Walzen CB/CS, Recycler RM (Querverweis Element Six über MEK Global) | C7.1, C9.3, C13, C18 |
| Forestry | Forstmaschinen 538/548/558, Skidder 525–555 | C7.1, C9.3 |
| Agriculture | Kompaktlader, Teleskoplader TH, kleine Radlader 906–938, Traktoren mit CAT-Motoren | C4.4, C7, C9, C13 |
| Waste, landfill & recycling | Müllverdichter 816/826/836, Waste-Handler-Dozer, Umschlagbagger MH | C7.1, C9.3, C15, C18 |
| Ports & material handling | Umschlagbagger MH3000, Radlader 988, Aggregate | C9.3, C13, C18 |

Modellzuordnungen vor Veröffentlichung fachlich prüfen lassen; im Zweifel weglassen statt raten.

### 4.4 Kontinente und Länder (Start-Matrix)

Sieben Regions-Hubs: Africa · Middle East · Asia · Europe · North America · Latin America & Caribbean · Oceania.

**Welle 1 (Launch, ca. 30 Länder, jeweils mit Leitbranchen):**

- **Africa:** South Africa (Platin, Gold, Kohle, Bau) · Zambia (Kupfer) · DR Congo (Kupfer, Kobalt) · Ghana (Gold) · Tanzania (Gold) · Nigeria (Öl & Gas, Bau, Steinbruch) · Kenya (Infrastruktur) · Egypt (Bau, Steinbruch) · Morocco (Phosphat) · Angola (Öl & Gas, Diamanten) · Mozambique (Kohle, Gas)
- **Middle East:** United Arab Emirates (Bau, Häfen, Marine, Stromerzeugung) · Saudi Arabia (Großprojekte, Bergbau, Öl & Gas) · Qatar · Oman (Bergbau, Öl & Gas, Steinbruch) · Iraq (Öl & Gas, Wiederaufbau) · Türkiye (Bau, Bergbau, Marmor)
- **Asia:** Indonesia (Kohle, Nickel) · India (Kohle, Infrastruktur) · Philippines (Nickel, Bau) · Kazakhstan (Bergbau, Öl & Gas) · Mongolia (Kupfer, Kohle)
- **Latin America:** Chile (Kupfer) · Peru (Kupfer, Gold) · Brazil (Eisenerz, Agrar, Bau) · Colombia (Kohle, Öl & Gas) · Mexico (Silber, Kupfer, Bau)
- **North America:** United States · Canada (Ölsand, Bergbau, Forst)
- **Oceania:** Australia (Eisenerz, Kohle, Gold) · Papua New Guinea (Gold, Kupfer, LNG)
- **Europe:** Germany · United Kingdom · Netherlands (Logistik-Hub) · Spain · Poland

**Welle 2:** Namibia, Botswana, Guinea, Mali, Burkina Faso, Côte d'Ivoire, Senegal, Ethiopia, Zimbabwe, Algeria, Kuwait, Bahrain, Jordan, Pakistan, Bangladesh, Vietnam, Malaysia, Thailand, Uzbekistan, Argentina, Bolivia, Ecuador, Guyana, Suriname, Panama, Dominican Republic, New Zealand, New Caledonia, Italy, Sweden, Finland, Norway, Romania, Greece, Serbia.

**Land × Branche als eigene Seite** nur für starke Kombinationen, z. B. Zambia/Mining, DR Congo/Mining, Chile/Mining, Peru/Mining, Indonesia/Mining, Australia/Mining, South Africa/Mining, Saudi Arabia/Construction, UAE/Marine, UAE/Power generation, Nigeria/Oil & gas, Canada/Forestry, Brazil/Agriculture. Alle anderen Kombinationen sind Abschnitte auf der Länderseite.

---

## 5. Qualitätsregel gegen Doorway-Pages (entscheidend)

Massenhaft erzeugte Länderseiten mit ausgetauschtem Ländernamen werden von Google als „scaled content abuse" abgestraft und von KI-Systemen ignoriert. Deshalb:

- Jeder Länder-Datensatz enthält **eigenständige, landesspezifische Fakten**: Leitbranchen mit konkreten Regionen (z. B. Copperbelt, Pilbara, Atacama), dort verbreitete Maschinenklassen, relevante See- und Flughäfen, üblicher Lieferweg ab Hub, übliche Incoterms, Hinweise zu Importdokumenten, Sprache der Betreuung, mindestens fünf landesspezifische FAQ.
- **Indexierungs-Gate im Build:** Eine Länder- oder Kombinationsseite wird nur mit `index,follow` veröffentlicht, wenn alle Pflichtfelder gefüllt sind, mindestens 60 % des Fließtexts nicht aus dem Template stammen und kein `TODO` offen ist. Sonst `noindex` und nicht in der Sitemap.
- Jeder Datensatz hat `lastReviewed` (Datum) und `needsReview` (Boolean). Zahlen zu Transitzeiten, Zöllen oder Steuern nur, wenn der Kunde sie bestätigt hat; sonst qualitativ formulieren.
- Keine Stadt-Seiten, keine automatisch kombinierten Seiten „Teil X in Land Y" in Phase 1.

---

## 6. Seitentemplates

Jede Seite beginnt mit einem **Answer-first-Absatz** (40–70 Wörter), der die Suchintention direkt und zitierfähig beantwortet und „MEK Parts" als Subjekt nennt. Danach folgen die Blöcke.

**Startseite**
Hero mit Kernbotschaft, primärem CTA „Request a quote" und sekundärem CTA „WhatsApp us" · Schnellanfrage (Teilenummer + Land + Kontakt) direkt im Hero · „Part of MEK Global, since {{JAHR}}" als Vertrauensleiste mit Link · Drei Nutzenargumente (Original, unter Listenpreis, weltweite Lieferung) · Teilekategorien · Motoren · Branchen · Weltkarte mit Regionen · „How it works" in vier Schritten (Anfrage → Angebot → Bestätigung → Versand) · FAQ · abschließender CTA.

**Teilekategorie / Motor / Maschinentyp**
Answer-first · was geliefert wird (Liste mit Beispiel-Teilen und, wo sinnvoll, Beispiel-Teilenummern) · Kompatibilität (Tabelle Maschine ↔ Motor ↔ Teilegruppen) · Original vs. OEM vs. Aftermarket, kurz und sachlich · Branchen und Regionen mit hohem Bedarf (verlinkt) · „So fragen Sie richtig an" (Teilenummer, Seriennummer-Präfix, Arrangement-Nummer) · FAQ · CTA mit vorbelegtem Kontext.

**Branche**
Answer-first · typische Flotte und Verschleißschwerpunkte der Branche · meistgefragte Teile und Motoren · Stillstandskosten als Motiv, ohne erfundene Zahlen · wichtigste Länder der Branche (verlinkt) · FAQ · CTA.

**Kontinent-Hub**
Answer-first · Karte und Länderliste · Leitbranchen des Kontinents · Logistikübersicht (Hubs, Luft- und Seefracht) · Länder-Kacheln mit je einem Satz Kontext · FAQ · CTA.

**Land**
`<h1>`: „Genuine Caterpillar® parts supplier for {Land}" · Answer-first · Leitbranchen mit Regionen und verlinkten Branchenseiten · typische Maschinen und Motoren im Land · Lieferung nach {Land}: Weg, Häfen/Flughäfen, Incoterms, Dokumente · Zahlung und Währung · Betreuungssprache · landesspezifische FAQ · Nachbarländer · „Last reviewed"-Datum · CTA mit vorbelegter WhatsApp-Nachricht „Hi MEK Parts, I need Caterpillar parts delivered to {Land}. Part numbers: …".

**Ratgeber (Guides), mindestens diese acht zum Launch**
1. Genuine vs. OEM vs. aftermarket Caterpillar parts: differences, risks, when each makes sense
2. How to read a Caterpillar part number and find the right one
3. Where to find your machine serial number prefix and engine arrangement number
4. Why genuine CAT parts can cost less from an independent supplier (Preisunterschiede zwischen Regionen, sachlich erklärt)
5. Buying a Caterpillar engine: new, remanufactured, long block, short block
6. Engine overhaul kits: what is included for C15, C18, 3500 series
7. Shipping heavy equipment parts internationally: air vs. sea freight, Incoterms, documents
8. Undercarriage wear: when to replace what

Jeder Guide: Autor mit Kurzprofil (reale Person vom Kunden, sonst „MEK Parts Technical Team"), Veröffentlichungs- und Aktualisierungsdatum, Zusammenfassung in Stichpunkten ganz oben, klare Definitionen, Tabellen, Quellenangaben wo Fakten von Dritten stammen.

**About**
Geschichte und Team · Verhältnis zu MEK Global mit deutlichem Link auf https://mek-global.com/ · Abgrenzung der beiden Firmen (MEK Global: Multibrand-Handel, Maschinen, Shop; MEK Parts: spezialisierte Teile- und Motorenbeschaffung) · Standort und Kontaktdaten · klare Aussage zur Unabhängigkeit von Caterpillar.

---

## 7. On-Page-SEO

- **Title-Muster** (max. 60 Zeichen), Beispiele:
  - Land: `Genuine CAT® Parts Supplier in {Land} | MEK Parts`
  - Land × Branche: `CAT® Mining Parts for {Land} – Genuine, Below List | MEK Parts`
  - Motor: `Caterpillar® {Motor} Engine Parts & Engines | MEK Parts`
  - Kategorie: `Genuine Caterpillar® {Kategorie} Parts | MEK Parts`
- **Meta-Description** (max. 155 Zeichen) individuell, mit Nutzen und Handlungsaufforderung, nie automatisch aus dem ersten Absatz.
- Keyword-Cluster pro Seite: Hauptbegriff + Synonyme („spare parts", „replacement parts", „genuine", „original", „OEM"), Modell- und Motorbezeichnungen, Ort. Natürlich schreiben, kein Keyword-Stuffing.
- Bild-`alt`-Texte beschreibend, Dateinamen sprechend. Nur eigene oder lizenzierte Bilder; Maschinenfotos ohne prominent sichtbare Fremdlogos.
- Open-Graph- und Twitter-Card-Metadaten mit automatisch erzeugten Vorschaubildern pro Seite.

### Mehrsprachigkeit

- Phase 1: **Englisch** (Standard, `/`).
- Phase 2: Spanisch `/es/` (Lateinamerika), Französisch `/fr/` (West- und Zentralafrika), Arabisch `/ar/` (RTL-Layout), Portugiesisch `/pt/` (Brasilien, Angola, Mosambik), Russisch `/ru/` (Zentralasien, sofern rechtlich freigegeben).
- `hreflang` ausschließlich zwischen echten Sprachversionen derselben Seite, mit `x-default` auf Englisch. Länderseiten sind **keine** hreflang-Varianten voneinander.
- Übersetzungen fachlich korrekt (Branchenvokabular), nicht wortwörtlich. i18n von Anfang an im Code vorsehen, auch wenn nur Englisch live geht.

---

## 8. GEO: Optimierung für KI-Suchsysteme

- **Entitätsklarheit:** Überall identische Schreibweise von Name, Adresse, Telefon. `Organization`-Schema mit `parentOrganization` → MEK Global LLC, `sameAs` auf alle Profile (LinkedIn, Google Business Profile usw., Platzhalter), `areaServed`, `knowsAbout`.
- **Zitierfähige Bausteine:** Jeder Abschnitt ist für sich verständlich, beginnt mit der Aussage, nennt das Subjekt ausdrücklich statt „wir" (z. B. „MEK Parts supplies genuine Caterpillar® C15 engine parts to mining operations in Zambia …"). Definitionen, Vergleichstabellen, nummerierte Abläufe, Frage-Antwort-Paare.
- **Fragen echter Einkäufer beantworten**, z. B.: „Can I buy genuine CAT parts without going through the local dealer?", „Are genuine parts from an independent supplier covered by warranty?", „How fast can parts reach {Land}?", „What information do I need for a quote?". Antworten in 2–4 Sätzen, ehrlich, mit Einschränkungen.
- **Strukturierte Daten (JSON-LD) je Seitentyp:**
  - Global: `Organization`, `WebSite` (mit `SearchAction`, falls Suche vorhanden)
  - Alle Unterseiten: `BreadcrumbList`
  - Land / Land × Branche: `Service` mit `areaServed` (`Country`), `provider`, `serviceType`
  - Kategorie / Motor: `Service` oder `OfferCatalog`; **kein** `Product` mit Preis, solange keine echten Preise veröffentlicht werden
  - FAQ-Blöcke: `FAQPage`
  - Guides: `Article` mit `author`, `datePublished`, `dateModified`; Anleitungen zusätzlich `HowTo`
  - Kontakt: `ContactPoint` mit `contactType`, `availableLanguage`, `areaServed`
  Jedes Schema muss den sichtbaren Inhalt exakt widerspiegeln und im Build validiert werden.
- **`/llms.txt`** mit Kurzbeschreibung des Unternehmens, den wichtigsten Seiten und der Unabhängigkeitserklärung; **`/llms-full.txt`** mit dem bereinigten Volltext der Kernseiten in Markdown.
- Sichtbares Aktualisierungsdatum auf Inhaltsseiten; Inhalte ohne JavaScript vollständig im HTML.
- Übergabeliste für Off-Page-Signale an den Kunden (nicht selbst ausführen): Google Business Profile, Bing Places, LinkedIn-Unternehmensseite, Einträge in Branchenverzeichnissen (Mining, Construction, Marine), wechselseitige Verlinkung mit mek-global.com (Header-/Footer-Link „MEK Parts" dort, „Part of MEK Global" hier).

---

## 9. Design

- **Eigenständig, modern, industriell, vertrauenswürdig.** Verwandt mit MEK Global (Orange `#FAA921`, dunkles Anthrazit `#242424`, kondensierte Headline-Schrift), aber klar als eigene Marke erkennbar. Vorschlag: tiefes Graphit/Stahlblau als Basis, Orange nur als Akzent für CTAs, viel Weißraum, technische Raster- und Linienelemente.
- **Ausdrücklich kein Caterpillar-Look:** kein Gelb-Schwarz, keine Anmutung eines Händlerauftritts.
- Typografie: kondensierte Grotesk für Überschriften (z. B. Barlow Condensed oder Archivo), gut lesbare Sans für Fließtext (z. B. Inter). Selbst gehostet.
- Mobile first. Daumenfreundliche CTAs, Tabellen auf kleinen Bildschirmen scrollbar oder als Karten.
- Interaktive, leichtgewichtige SVG-Weltkarte als Einstieg in die Regionen, mit vollwertiger Linkliste als Alternative für Crawler und Screenreader.
- Dunkel- und Hellmodus optional; Kontraste nach WCAG AA.
- Kein generisches Template-Aussehen, keine Stockfoto-Klischees, keine Platzhalter-Texte im Auslieferungszustand.

---

## 10. Conversion: Formular und WhatsApp

**WhatsApp**
- Schwebender Button auf jeder Seite (unten rechts, auf Mobilgeräten zusätzlich in einer festen Leiste neben „Request a quote").
- Link `https://wa.me/{{NUMMER}}?text=…` mit **kontextabhängig vorbelegter Nachricht**: Seitentyp, Land, Branche, Motor oder Kategorie fließen ein.
- Klick als Event tracken. Kein Drittanbieter-Widget, das Ladezeit kostet.

**RFQ-Formular (`/request-a-quote/` und eingebettet als Kurzform)**
- Pflicht: Name, Firma, E-Mail, Lieferland, Teilenummern oder Beschreibung.
- Optional: Telefon/WhatsApp, Maschinenmodell, Seriennummer(-Präfix), Motor, Mengen, Dringlichkeit („Machine down" / „Planned maintenance" / „Stock order"), gewünschter Incoterm, Datei-Upload für Teilelisten (xlsx, csv, pdf, jpg; Größenlimit).
- Mehrere Teilenummern komfortabel einfügbar (eine pro Zeile oder Tabelle aus Excel kopieren).
- Kontext der Herkunftsseite wird unsichtbar mitgesendet (Land, Branche, Kategorie, UTM-Parameter).
- Serverseitige Validierung, Spam-Schutz ohne Nutzerhürde (Honeypot + Cloudflare Turnstile), Rate-Limit.
- Versand per E-Mail an `{{EMAIL}}` mit sauber strukturiertem Inhalt, Bestätigungsmail an den Anfragenden, Danke-Seite mit nächstem Schritt und WhatsApp-Alternative. Webhook-Schnittstelle für späteres CRM vorsehen.
- Einwilligungshinweis zum Datenschutz, keine vorangekreuzten Checkboxen.

**Vertrauenselemente** (nur mit echten Daten): Erfahrung des Teams, Zugehörigkeit zu MEK Global, Ablauf in vier Schritten, zugesagte Antwortzeit, Fotos realer Sendungen und Verpackung, Gewährleistungsregelung.

---

## 11. Umsetzungsphasen

1. **Phase 1 (Launch):** Startseite, alle Teilekategorien, alle Motorseiten, alle Branchenseiten, Maschinentyp-Hubs, 7 Kontinent-Hubs, Länder der Welle 1, die genannten Land-×-Branche-Seiten, 8 Guides, About, FAQ, Kontakt, RFQ, Rechtsseiten, vollständige technische SEO- und GEO-Basis, Englisch.
2. **Phase 2:** Länder der Welle 2, Maschinenmodell-Seiten, Sprachen ES/FR/AR/PT(/RU), weitere Guides.
3. **Phase 3:** Teilenummern-Verzeichnis (programmatische Seiten nur für real lieferbare, vom Kunden gelieferte Teilenummern mit eigenständigem Inhalt), Fallstudien, CRM-Anbindung.

---

## 12. Arbeitsweise und Lieferumfang

1. Lege zuerst die Datenschemata und die Datensätze an, dann die Templates, dann die Inhalte.
2. Schreibe sämtliche Texte fertig aus, auf Englisch, in sachlichem, kompetentem B2B-Ton für Einkäufer, Flottenmanager und Werkstattleiter. Kurze Sätze, konkrete Substantive, keine Superlative ohne Beleg, kein Marketing-Füllstoff.
3. Erfinde keine Fakten. Alles Unbestätigte kommt in eine Datei `OPEN-QUESTIONS.md` mit Verweis auf den betroffenen Datensatz.
4. Liefere zusätzlich:
   - `README.md` mit Setup, Deployment und der Anleitung „Neues Land / neue Branche / neue Sprache anlegen"
   - `SEO-CHECKLIST.md` mit Schritten nach dem Launch (Search Console, Bing Webmaster, IndexNow-Schlüssel, Unternehmensprofile, Verlinkung von mek-global.com)
   - ein Build-Skript, das prüft: genau ein `<h1>`, Title- und Description-Längen, gültiges JSON-LD, keine verwaisten Seiten, keine defekten internen Links, Indexierungs-Gate aus Abschnitt 5, Vorhandensein des Trademark-Hinweises
5. Prüfe vor Abgabe: Lighthouse mobil ≥ 95 in Performance, SEO, Accessibility und Best Practices; Formular und WhatsApp-Links Ende-zu-Ende getestet; alle Seiten ohne JavaScript lesbar.
6. Nenne am Ende eine Liste aller getroffenen Annahmen.
