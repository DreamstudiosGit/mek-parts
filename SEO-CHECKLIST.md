# SEO- und GEO-Checkliste nach dem Livegang

## Stand vor dem Livegang (geprüft am 10.12.2026)
- `mek-parts.com` und `www.mek-parts.com` zeigen noch eine Platzhalterseite des russischen Hosters ihc.ru (über Cloudflare, Stand 23.11.2026), keine Sitemap, keine llms.txt. Die Website läuft bisher nur auf `mek-parts.traumcode-fabrik.de`.
- Staging liefert zu Recht `X-Robots-Tag: noindex, nofollow` (kommt vom Proxy bzw. von Cloudflare, nicht aus dem Code). Alle 2.145 Sitemap-URLs antworten dort mit 200, Canonical = eigene URL, keine doppelten Titel.
- Cloudflare stellt auf Staging eine eigene robots.txt voran („Training“ = Block: GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot u. a. gesperrt, `Content-Signal: search=yes,ai-train=no,use=reference`). Such- und Assistenz-Crawler sind nicht betroffen.

## Am Tag des Livegangs
- [ ] DNS bzw. Cloudflare-Ursprung von `mek-parts.com` auf den Coolify-Server umstellen; die ihc.ru-Platzhalterseite darf nicht mehr ausgeliefert werden
- [ ] `NEXT_PUBLIC_SITE_URL=https://mek-parts.com` als Build-Variable setzen und **neu bauen** (Canonical, Sitemap, strukturierte Daten und OG-Bilder werden beim Build mit dieser Domain geschrieben). Danach lokal oder im Container `npm run check:site` mit derselben Variable: Die Prüfung meldet jede URL, die nicht auf diese Domain zeigt.
- [ ] HTTPS aktiv, `www` → Hauptdomain mit 301 (Coolify Redirect), `http` → `https` mit 301
- [ ] Die Produktionsdomain darf **keinen** `X-Robots-Tag: noindex` senden: `curl -sI https://mek-parts.com/ | grep -i robots` muss leer sein
- [ ] Staging danach per 301 auf `mek-parts.com` umleiten oder weiter mit `noindex` und am besten mit Passwortschutz betreiben, damit nie zwei indexierbare Kopien existieren
- [ ] **Cloudflare, KI-Crawler entscheiden** (Security → Bots → „AI Crawler and Agent access policies“): Search und Agents auf „Allow“ lassen (sonst keine Zitate in ChatGPT-Suche, Claude, Perplexity). Training ist eine eigene Entscheidung: Bei „Block“ fehlen die Inhalte im Wissen künftiger Modelle, und Google-Extended sperrt auch die Nutzung in Gemini außerhalb der Google-Suche. AI Overviews und AI Mode hängen nicht davon ab. Die robots.txt der Website nennt Trainings-Crawler absichtlich nicht, damit es keine widersprüchlichen Regeln gibt.
- [ ] `https://<domain>/robots.txt`, `/sitemap.xml`, `/llms.txt` im Browser öffnen
- [ ] **Google Search Console**: Domain-Property anlegen, Sitemap `https://<domain>/sitemap.xml` einreichen (Bestätigung per DNS oder `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`)
- [ ] **Bing Webmaster Tools**: Website hinzufügen (Import aus Search Console möglich), Sitemap einreichen – Bing speist ChatGPT-Suche und Copilot
- [ ] `INDEXNOW_KEY` setzen (z. B. `openssl rand -hex 16`), `https://<domain>/<key>.txt` muss den Schlüssel zeigen; einmal `node scripts/indexnow.mjs --all` ausführen, danach `node scripts/indexnow.mjs` als Post-Deployment-Befehl in Coolify eintragen (meldet nur Seiten mit `lastmod` der letzten 45 Tage)
- [ ] Search Console: unter den Einstellungen für generative KI-Funktionen prüfen, dass die Website für KI-Funktionen der Suche freigegeben ist
- [ ] Testanfrage über das Formular senden → Mail kommt an, Antwortadresse = Anfragender
- [ ] WhatsApp-Link auf dem Smartphone testen
- [ ] Rich-Results-Test (search.google.com/test/rich-results) für Startseite, eine Länderseite, einen Ratgeber, eine Teilenummer. Erwartet: Organisation, Breadcrumbs und Artikel gültig. „Produkt-Snippets“ bei Teilenummern und Modellgenerationen nicht berechtigt, weil keine Preise (`offers`) genannt werden; das ist gewollt und hat keinen Einfluss auf das Ranking. FAQ-Rich-Results zeigt Google seit Mai 2026 nicht mehr an; das FAQ-Markup bleibt für andere Suchmaschinen stehen.
- [ ] Search Console → URL-Prüfung für eine Teilenummer- und eine Länderseite: „Gerenderte Seite“ zeigt Text, Tabellen und Quellen
- [ ] PageSpeed Insights mobil für Startseite und eine Länderseite (Ziel ≥ 95)

## Erste Woche
- [ ] **Google Business Profile** anlegen (sofern Geschäftsadresse vorhanden) – identische Schreibweise von Name, Adresse, Telefon wie im Impressum
- [ ] **Bing Places** analog
- [ ] **LinkedIn-Unternehmensseite** MEK Parts, Link zur Website; URL in `site.social.linkedin` eintragen (→ `sameAs`)
- [ ] **mek-global.com**: Link auf MEK Parts im Header oder Footer und auf der About-Seite
- [ ] Einträge in Branchenverzeichnissen (Mining, Construction, Marine, Power Generation) mit identischen Firmendaten

## Laufend
- [ ] Search Console monatlich: Abfragen nach Land, Seiten mit Impressionen, aber wenig Klicks → Title/Description schärfen
- [ ] `lastReviewed` der Länderseiten jährlich aktualisieren (neue USGS-/Statistikausgaben)
- [ ] Neue Länder aus „Welle 2“ (siehe `PROMPT-mek-parts-website.md`) nur mit eigenständigen, belegten Inhalten anlegen
- [ ] Weitere Ratgeber zu häufigen Kundenfragen (aus Anfragen ableiten)
- [ ] In ChatGPT, Perplexity, Gemini stichprobenartig fragen: „Who supplies genuine Cat parts in Zambia below dealer price?“ – wird MEK Parts genannt/zitiert?
- [ ] Phase 2: Sprachversionen (ES, FR, AR, PT) mit hreflang
