# Offene Punkte vor dem Livegang

Diese Angaben konnten nicht belegt werden und wurden deshalb **nicht erfunden**. Bitte in `src/config/site.ts` eintragen. Solange ein Pflichtwert fehlt, zeigen Impressum und Datenschutzerklärung sichtbar „[to be completed]“.

## Geklärt
- **Sitz:** Madeira, Portugal (EU) — eingetragen; Impressum, Datenschutz (Aufsicht: CNPD), Strukturdaten und Globus nutzen ihn.
- **Logo:** MEK-Zeichen aus dem Original von mek-global.com, vektorisiert, mit „PARTS“ statt „GLOBAL TRADING“; Farben Petrolblau `#16394D` und Bernstein `#FAA921`.

- **Ansprechpartner:** Michael Warmers, International Sales Manager — mit kleinem Porträt (176 px, nicht vergrößerbar) auf Startseite, im Anfrage-Band, auf Detailseiten und der Kontaktseite.

## Noch offen
| # | Punkt | Wo eintragen |
|---|---|---|
| 1 | **Firmenname und Rechtsform** (z. B. „MEK Parts, Lda.“ / „… Unipessoal, Lda.“) | `site.legal.companyName` |
| 2 | **Anschrift auf Madeira** (Straße, Código Postal, Ort) | `site.legal.street`, `postalCode`, `city` |
| 3 | **NIPC** (Registo Comercial) und **NIF/USt-Nr.** (PT…) | `site.legal.registry`, `site.legal.vatId` |
| 4 | **Vertretungsberechtigte** (Gerente/Administrador) | `site.legal.representedBy` |
| 5 | **Seit wann gehört MEK Parts zu MEK Global?** | `site.parent.since` (aktuell 2022) |
| 6 | **WhatsApp-Nummer und E-Mail** von MEK Parts bestätigen (aktuell MEK-Global-Nummer +971 50 850 7179, info@mek-parts.com) | `.env` / `site.contact` |
| 7 | **Domain** | `NEXT_PUBLIC_SITE_URL` |
| 8 | **Hosting-Anbieter** des Coolify-Servers (für Datenschutzerklärung, AV-Vertrag Art. 28 DSGVO) | `site.legal.hostingProvider` |
| 9 | **Datenübermittlung an MEK Global (VAE)**: Werden Anfragen gemeinsam bearbeitet? Dann Standardvertragsklauseln (Art. 46 DSGVO) abschließen — die VAE haben keinen Angemessenheitsbeschluss. | Vertrag |
| 10 | **Livro de Reclamações**: Link ist gesetzt. Prüfen, ob MEK Parts registrierungspflichtig ist (bei reinem B2B ggf. nicht). | Rechtsprüfung |
| 11 | **Server-Log-Aufbewahrung** max. 14 Tage einstellen (so in der Datenschutzerklärung) | Coolify/Traefik |
| 12 | **Rabattaussage**: „below dealer list price“ ohne Prozentzahl — belegbare Zahl vorhanden? | Startseite, FAQ |
| 13 | **Export-Compliance**: interne Prüfung von Endverwendung/„No-Russia-Klausel“ bei Hochrisiko-Ländern (z. B. Zentralasien, Kaukasus, Türkiye, VAE) festlegen | Prozess |
| 15 | **Persönliche Kontaktdaten des Ansprechpartners** (Michael Warmers, International Sales Manager): E-Mail und WhatsApp-Nummer. Bis dahin zeigt der Kontaktblock die allgemeine Adresse und Nummer. | `.env`: `NEXT_PUBLIC_CONTACT_PERSON_EMAIL`, `NEXT_PUBLIC_CONTACT_PERSON_WHATSAPP` (nur Ziffern, z. B. 351…) |
| 16 | **FAQ-Annahmen prüfen**: 11 Antworten auf /faq/ beruhen auf Annahmen (Garantie, Rückgabe, Zahlung, Sprachen, Rabatte, Express, Rahmenverträge) | `docs/faq-annahmen.md` |
| 14 | **Rechtliche Prüfung** von Impressum, Datenschutz, Nutzungsbedingungen durch eine portugiesische Fachperson | — |

## Hinweis zu MEK Global
Auf mek-global.com sollte im Gegenzug ein Link auf MEK Parts gesetzt werden (Header/Footer „MEK Parts – genuine Cat parts“).
