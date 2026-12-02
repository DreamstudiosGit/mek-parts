# SEO- und GEO-Checkliste nach dem Livegang

## Am Tag des Livegangs
- [ ] `NEXT_PUBLIC_SITE_URL` zeigt auf die echte Domain, HTTPS aktiv, `www` → Hauptdomain umgeleitet (Coolify Redirect)
- [ ] `https://<domain>/robots.txt`, `/sitemap.xml`, `/llms.txt` im Browser öffnen
- [ ] **Google Search Console**: Domain-Property anlegen, Sitemap `https://<domain>/sitemap.xml` einreichen (Bestätigung per DNS oder `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`)
- [ ] **Bing Webmaster Tools**: Website hinzufügen (Import aus Search Console möglich), Sitemap einreichen – Bing speist ChatGPT-Suche und Copilot
- [ ] `INDEXNOW_KEY` setzen (z. B. `openssl rand -hex 16`) und `node scripts/indexnow.mjs` als Post-Deployment-Befehl in Coolify eintragen
- [ ] Testanfrage über das Formular senden → Mail kommt an, Antwortadresse = Anfragender
- [ ] WhatsApp-Link auf dem Smartphone testen
- [ ] Rich-Results-Test (search.google.com/test/rich-results) für Startseite, eine Länderseite, einen Ratgeber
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
