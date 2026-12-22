# MEK Parts – Website

Website von **MEK Parts**: unabhängiger Lieferant von Original-Cat®-Ersatzteilen, Motoren und Komponenten, Teil der MEK Global LLC.

- **Stack:** Next.js 16 (App Router, statisch vorgerendert), React 19, Tailwind CSS 4, TypeScript, zod
- **Hosting:** Docker-Image (Next.js `standalone`) für Coolify oder jeden anderen Docker-Host
- **Inhalte:** JSON-Dateien in `content/`, jede Aussage mit Quelle, beim Build gegen Schemas geprüft
- **DSGVO:** keine eigenen Cookies (nur technisch notwendige Cloudflare-Sicherheitscookies, ohne Banner), kein Tracking, Schriften selbst gehostet, keine Drittanbieter-Skripte, WhatsApp nur als Link. Anforderungen und Regeln: `docs/datenschutz-cookies.md`

---

## Lokal starten

```bash
npm install
cp .env.example .env.local      # Öffentliche Website-Konfiguration eintragen
npm run dev                     # http://localhost:3000
```

Qualitätsprüfungen:

```bash
npm run validate:content   # alle Inhaltsdateien gegen die Schemas prüfen
npm run typecheck
npm run lint
npm run build
npm run check:site         # nach dem Build: H1, Title/Description, JSON-LD, Markenhinweis, interne Links, verwaiste Seiten, keine Cookies/Fremdressourcen
```

---

## Deployment mit Coolify

1. Repository in ein Git-Repo pushen (GitHub, GitLab, Gitea …).
2. In Coolify: **New Resource → Application → (Repo wählen) → Build Pack: Dockerfile**.
3. **Port:** `3000` (Ports Exposes).
4. **Domain** eintragen, z. B. `https://mek-parts.com` (Coolify erzeugt das Let's-Encrypt-Zertifikat).
5. **Environment Variables** aus `.env.example` anlegen:
   - `NEXT_PUBLIC_*` als **Build Variable** markieren (werden beim Build in die statischen Seiten geschrieben).
   - `INDEXNOW_KEY` ist eine Laufzeitvariable.
6. **Health Check:** Pfad `/robots.txt` (ist zusätzlich im Dockerfile hinterlegt).
7. Optional **Post-deployment command:** `node scripts/indexnow.mjs` – meldet geänderte URLs an IndexNow (Bing/ChatGPT-Suche, Copilot, Yandex). Am Tag des Livegangs einmal `node scripts/indexnow.mjs --all` ausführen.
8. Deploy. Der Build bricht ab, wenn eine Inhaltsdatei ungültig ist – so geht nie fehlerhafter Inhalt live.

**Angebotsanfragen:** Das Formular erstellt den E-Mail-Entwurf im Browser. Kunden senden ihn aus ihrem eigenen Mailkonto und fügen dort Dateien hinzu. `NEXT_PUBLIC_RFQ_EMAIL` ist die optionale Empfängeradresse für Angebote und verwendet standardmäßig die allgemeine Kontaktadresse. Beim Umstieg kann der bisherige Empfänger aus `RFQ_TO` dort als Build-Variable eingetragen werden. Die Spam- und Anhangsfilter liegen im empfangenden Postfach.

**IndexNow (optional):** Einen frischen Schlüssel mit `openssl rand -hex 16` erzeugen und als `INDEXNOW_KEY` setzen. Bei einer bestehenden Installation den alten Schlüssel beim Umstieg ersetzen.

**Analytics (optional):** Eine unterstützte Umami-Version mit `data-before-send` selbst auf Coolify installieren, dann `NEXT_PUBLIC_UMAMI_SRC` (z. B. `https://stats.mek-parts.com/script.js`) und `NEXT_PUBLIC_UMAMI_WEBSITE_ID` setzen. Der Filter entfernt URL-Parameter aus Seitenaufrufen und Referrern und überspringt das Angebotsformular und die Danke-Seite.

---

## Projektstruktur

```
content/                 Inhalte als JSON (eine Datei pro Seite)
  engines/  machines/  categories/  industries/
  continents/  countries/  combos/  guides/
src/
  app/                   Seiten und Routen (App Router)
    regions/[continent]/[country]/[industry]   Kontinent → Land → Land × Branche
    og/[...path]/        Social-Preview-Bilder je Seite (beim Build erzeugt)
    llms.txt, llms-full.txt, search-index.json, sitemap.ts, robots.ts
  components/            UI-Bausteine
  config/site.ts         ZENTRALE FIRMENDATEN (Impressum, Kontakt, MEK Global)
  lib/content/
    taxonomy.ts          Liste aller Länder, Branchen, Motoren, Maschinentypen, Kategorien
    schema.ts            zod-Schemas inkl. Wortgrenzen und Verbotsliste („authorized dealer“ …)
    load.ts              Lader + Querverweise
scripts/
  validate-content.ts    Schema-Prüfung der Inhalte
  check-site.mjs         Post-Build-Qualitätsprüfung
  indexnow.mjs           URL-Meldung an IndexNow
docs/research-brief.md   Regeln für Recherche und Texte (Quellenpflicht, Rechtliches, Stil)
```

---

## Bilder, Video und Effekte

- **Interaktiver 3D-Globus im Hero** (`src/components/globe/`): three.js-Szene mit Landpunkten, Lichtwelle vom VAE-Hub, Routen zu allen Länderseiten, Hover-Karten (Motion) und Klick zur Länderseite. Daten entstehen beim Build (`/globe-points.bin`, `/globe-meta.json`) – neue Länderseiten erscheinen automatisch. three.js wird erst nach dem Seitenaufbau geladen; nur ab 1024 px, mit WebGL und ohne „reduzierte Bewegung“. Sonst wird das Hero-Video bzw. sein Standbild gezeigt.
- **Hero-Video** (`public/media/hero-routes.*`), Rückfall für den Globus: wird aus Code gerendert – Weltkarte, Drehkreuz VAE, Luftfracht-Lane Europa→VAE, Routen zu allen Länderseiten. Nach neuen Länderseiten neu erzeugen:
  `npm run render:video` (nutzt das mitinstallierte ffmpeg; ~1 Minute). Es startet nur, wenn der Besucher keine reduzierte Bewegung eingestellt hat und nicht im Datensparmodus ist; sonst erscheint das Standbild.
- **Keine technischen Zeichnungen:** Die erzeugten Konstruktionszeichnungen haben die strenge Abnahme (drei unabhängige Prüfer, ≥ 8/10) nicht bestanden und wurden auf Wunsch verworfen. Sie liegen unveröffentlicht in `.research/archive-illustrations/` (nicht in Git, nicht im Docker-Image).
- **Scroll-Effekte**: reines CSS (scroll-driven animations) – Einblenden, Zähler, Hero-Parallaxe, Header-Schatten, Fortschrittslinie. Browser ohne Unterstützung zeigen alles sofort statisch; bei `prefers-reduced-motion` ist jede Bewegung aus.

---

## Inhalte pflegen

### Neues Land anlegen
1. In `src/lib/content/taxonomy.ts` in `COUNTRIES` eintragen (`slug`, `name`, `iso2`, `continent`).
2. In `src/components/world-map.tsx` den ISO-Zahlencode in `ISO_NUMERIC` ergänzen (für die Karte).
3. `content/countries/<slug>.json` nach dem Schema `CountrySchema` anlegen – Regeln in `docs/research-brief.md`.
4. `npm run validate:content` → Build → fertig. Seite, Sitemap, Suche, llms.txt, Karte und Verlinkung entstehen automatisch.

### Marktdaten auf Länderseiten (Pilot: Portugal)
Außenhandel (Eurostat Comext), Bau- und Bergbauindikatoren, Projektregister, Einfuhrregeln und belegte Cat-Nachweise je Land. Die Statistiken liegen versioniert unter `content/market/` und werden nur per Skript importiert (`npm run market:trade -- <land>`, `npm run market:indicators -- <land>`); die Seiten rufen keine fremde API auf. Die redaktionelle Analyse steht in `content/market/countries/<land>.json` und entsteht in drei Schritten: Recherche, unabhängige Prüfung jeder Quelle, Sprachdurchgang. Ablauf, Prüfungen, Lizenzen und das Anlegen weiterer Länder: `docs/market-data.md`; Briefings für Recherche und Prüfung: `docs/market-research-brief.md`. Methodik-Seite der Website: `/market-data/`.

### Neue Land-×-Branche-Seite
In `COMBOS` (taxonomy.ts) eintragen und `content/combos/<land>--<branche>.json` anlegen.

### Neue Branche / Motor / Maschinentyp / Kategorie / Ratgeber
Analog: Taxonomie ergänzen, JSON-Datei anlegen, validieren.

### Maschinen-Referenz: Modellfamilie, Modellgeneration, Teilenummern
Die Referenz („Model histories“, Teilenummern-Register, Seriennummern-Präfix-Suche) braucht **keinen** Eintrag in der Taxonomie – eine neue Datei ist eine neue Seite.

| Datei | Seite | Inhalt |
|---|---|---|
| `content/families/cat-320.json` | `/machines/excavators/cat-320/` | Modellreihe: Meilensteine, Fakten, FAQ, offene Punkte |
| `content/models/320d.json` | `/machines/excavators/cat-320/320d/` | Generation: Baujahre, Motoren, Seriennummern-Präfixe, technische Daten, Änderungen zum Vorgänger, belegte Teilenummern |
| – (wird abgeleitet) | `/part-numbers/1r-1808/` | Teilenummer mit allen Generationen, für die sie belegt ist |
| – (wird abgeleitet) | `/serial-number-prefixes/` | alle belegten Präfixe mit Modellgeneration |

- Schema mit Kommentar zu jedem Feld: `src/lib/content/kb-schema.ts`. Lader und abgeleitete Indizes: `src/lib/content/kb.ts`.
- Eine Teilezuordnung steht **einmal**, in der Modelldatei unter `parts`, mit ihrer Quelle. Das Register, die Präfix-Suche, der Generationenvergleich und die Teile-Matrix der Familie entstehen daraus beim Build.
- Recherche-Regeln: `docs/kb-research-brief.md`. Kurz: keine Zahl, kein Präfix und keine Teilenummer ohne geöffnete Quelle; fehlt ein Beleg, bleibt das Feld leer und der Punkt kommt in `dataGaps` (wird auf der Seite als „What could not be verified“ gezeigt).
- `demand` trennt belegte Nachfrage von Erfahrungswissen: `scheduled` (Wartungsplan/PM-Kit), `documented` (Quelle belegt die Nachfrage), `typical` (typisches Verschleiß- oder Reparaturteil – Nummer belegt, Häufigkeit angenommen).
- Prüfen: `npm run validate:content` (Schema plus Querprüfungen: Familie vorhanden, Vorgänger/Nachfolger auflösbar, Präfixe der Teile auf der Modellseite belegt).
- Stand Dezember 2026: zwanzig Modellfamilien (320, 336, 305 CR, 313, 950, 966, 930, 938, D6, D6N, D8, D5K, 420, 777, 730, 740, 140, 259, 262, 299). Welche Caterpillar-Unterlage die Teilenummern welcher Generation trägt, steht in `docs/kb-parts-sources.md`. Jede wurde nach der Recherche von einem zweiten Prüfer gegen die geöffneten Quellen kontrolliert; die dabei verschärften Regeln stehen in Abschnitt 7 des Recherche-Briefings (Baujahre nur mit Beleg, Vorgänger/Nachfolger nur, wenn eine Quelle das Paar nennt, verschobene Tabellenzeilen werden weggelassen).
- Quellen für Teilenummern: `docs/kb-parts-sources.md` (Caterpillars vollständige Liste der Parts Reference Guides mit PDF-Adressen, Generationen ohne Guide, weitere Caterpillar-Dokumente). Das Filterhandbuch von 2015 wird per Skript gelesen (`scripts/filter-guide-parse.py`, `scripts/filter-guide-stage.py`); die Entwürfe werden vor dem Einspielen Seite für Seite gegen das PDF geprüft.
- PDF-Tabellen lesen: `python -I scripts/pdfpage.py info|text|png …` (braucht `pypdfium2`). Tabellen mit Teilenummern immer als Bild rendern und ansehen, nicht nur den extrahierten Text verwenden.
- `KB_SKIP_INVALID=1 npm run build` überspringt ungültige Referenz-Dateien für eine Vorschau. Für die Veröffentlichung immer ohne diese Variable bauen.

### Grundregeln für Inhalte
- Jede Zahl, jeder Name, jede Modell-Motor-Zuordnung braucht eine Quelle (`source`), die man selbst geöffnet hat. Keine Wikipedia.
- Über MEK Parts nur die freigegebenen Aussagen (siehe `docs/research-brief.md`, Abschnitt 1).
- Niemals „authorized/official dealer“ – der Validator lehnt solche Formulierungen ab.
- `lastReviewed` beim Überarbeiten aktualisieren; das Datum erscheint auf der Seite.

### Neue Sprache (Phase 2)
Empfohlen: Unterverzeichnisse (`/es/`, `/fr/`, `/ar/`, `/pt/`) mit einem `[locale]`-Segment, übersetzten JSON-Dateien je Sprache und `alternates.languages` (hreflang) in `src/lib/seo.ts`. Länderseiten sind keine Sprachvarianten voneinander.

---

## Was die Seite für SEO und GEO tut

- **Statisch vorgerendert**, schnell, vollständig ohne JavaScript lesbar.
- **Eindeutige Title/Description** je Seite, Canonical, Breadcrumbs, Social-Preview-Bild je Seite.
- **Strukturierte Daten:** Organization (mit `parentOrganization` MEK Global), WebSite, BreadcrumbList, Service (mit `areaServed` je Land), FAQPage, Article.
- **Antwort-zuerst-Absätze** und Fakten mit nummerierten Quellenangaben – zitierfähig für ChatGPT, Perplexity, Gemini, Claude, Copilot.
- **`/llms.txt` und `/llms-full.txt`** – Kurzüberblick und Volltext aller Fakten mit Quellen für KI-Systeme.
- **robots.txt** erlaubt Such- und KI-Such-Crawler (OAI-SearchBot, Claude-SearchBot, PerplexityBot …) ausdrücklich. Ob reine Trainings-Crawler (GPTBot, ClaudeBot, Google-Extended …) Inhalte sammeln dürfen, wird nur in Cloudflare entschieden (Abschnitt „AI Crawler and Agent access policies“). Steht „Training“ dort auf Block, stellt Cloudflare seine eigenen Regeln der robots.txt voran.
- **Strukturierte Daten ohne Preise:** Teilenummern (`Product` mit `mpn`) und Modellgenerationen (`ProductModel`) haben kein `offers`, weil die Website keine Preise nennt. Die Search Console meldet diese Einträge im Bericht „Produkt-Snippets“ deshalb als nicht berechtigt. Das ist erwartet und wirkt sich nicht auf das Ranking aus. Ein Preis darf nur ergänzt werden, wenn er wirklich gilt.
- **IndexNow:** `node scripts/indexnow.mjs` meldet nach jedem Deployment die Seiten, deren `lastmod` in den letzten 45 Tagen liegt; `--all` meldet einmalig alle Seiten (Livegang, Domainwechsel), `--dry-run` zeigt nur die Auswahl. Auf einer Umgebung mit `X-Robots-Tag: noindex` (Staging) meldet das Skript nichts.
- **Interne Verlinkung als Matrix:** Land ↔ Branche ↔ Maschinentyp ↔ Motor ↔ Teilekategorie.
- **Suche** (Strg+K) nach Teilenummer, Modell, Motor, Land – Teilenummern führen direkt in eine vorausgefüllte Anfrage.
- **Maschinen-Referenz:** Modellgenerationen als `ProductModel` (mit Vorgänger/Nachfolger und Kenndaten als `PropertyValue`), Teilenummern als `Product` mit `mpn` und `isAccessoryOrSparePartFor`, dazu `TechArticle` mit Quellenliste. Schreibweisen wie „320DL“, Seriennummern-Präfixe und Teilenummern ohne Bindestrich sind in Suche und Text auffindbar. Eigene Sitemap `part-numbers.xml`.
