# Marktdaten auf den Länderseiten

Stand: Dezember 2026. Pilotland: Portugal. Weitere Länder erst nach Freigabe.

## Grundsatz

Auf der Website stehen nur Zahlen, die eine Datei, eine Quelle, ein Bezugsjahr und ein Abrufdatum haben. Die Seiten rufen beim Aufruf keine fremde API auf. Alle Statistiken liegen als JSON im Repository unter `content/market/` und werden beim Build gelesen.

Sechs Messgrößen bleiben getrennt und werden nie ineinander umgerechnet:

| Messgröße | Vorhanden? | Quelle |
|---|---|---|
| Importwert, Exportwert (Euro) | ja | Eurostat Comext |
| Stückzahl im Außenhandel | nur auf CN8-Ebene, mit Plausibilitätsprüfung | Eurostat Comext |
| Marktgröße (Verkäufe im Land) | nein | keine frei zugängliche Primärquelle |
| Stückzahl verkaufter Maschinen | nein | CECE/ERA nur kostenpflichtig oder aggregiert |
| Maschinenbestand (Flotte) | nein | nicht veröffentlicht |
| Herstellerumsatz, Markenanteil | nein | wird nicht aus Handelsdaten abgeleitet |

Was fehlt, steht auf der Seite unter „Not publicly documented“. Ein fehlender Wert ist `null` und wird als „–“ gezeigt, nie als 0.

## Dateien

```
content/market/
  product-groups.json      HS/CN-Codes und die Gruppen, die summiert werden (ohne Doppelzählung)
  indicator-defs.json      welche Eurostat-Indikatoren importiert werden
  sources.json             Quellenregister mit Lizenz und Weitergabe-Erlaubnis
  changelog.json           Protokoll jedes Imports (neu, revidiert, entfallen)
  trade/<land>.json        Außenhandel eines Landes (vom Skript geschrieben)
  trade/_eu.json           Vergleich der 27 EU-Staaten (vom Skript geschrieben)
  indicators/<land>.json   Bau- und Bergbauindikatoren (vom Skript geschrieben)
  countries/<land>.json    redaktionelle Analyse: Befunde, Zeitreihen, Projekte, Einfuhrregeln, Lücken
```

`trade/` und `indicators/` werden nie von Hand geändert. `countries/` wird recherchiert, unabhängig geprüft und dann geschrieben (siehe unten).

Code: Schemas in `src/lib/market/schema.ts`, Lader und abgeleitete Kennzahlen in `src/lib/market/load.ts`, Komponenten in `src/components/market/`, Methodik-Seite `src/app/market-data/page.tsx`, CSV-Download `src/app/market-data/[file]/route.ts`.

## Daten aktualisieren

```
npm run market:trade -- portugal          # Außenhandel eines Landes, 2015 bis letztes volles Jahr
npm run market:trade -- --eu              # EU-Vergleich
npm run market:indicators -- portugal     # Bau- und Bergbauindikatoren
npm run validate:content                  # prüft Schemas, Summen und den Datenstand der Texte
```

Jeder Import schreibt einen Eintrag in `changelog.json`: wie viele Werte neu sind, wie viele revidiert wurden und welche Revisionen am größten waren. Die Methodik-Seite zeigt dieses Protokoll.

Eurostat revidiert Werte rückwirkend. Darum trägt `countries/<land>.json` unter `writtenAgainst` den Datenstand, gegen den die Texte geprüft wurden. Nach einem Import mit neuem Datenstand meldet die Validierung einen Fehler, bis die Texte gegen die neuen Zahlen gelesen und der Stempel angepasst wurde. So kann kein Text mit veralteten Zahlen online gehen.

Rhythmus: Comext wird monatlich aktualisiert. Für die Website reicht ein Import pro Quartal und einer im Frühjahr, wenn das neue volle Jahr vorliegt. Das laufende Jahr wird nicht gezeigt, weil Comext es nur als Summe der bisherigen Monate führt.

## Prüfungen im Import

- Position 8429 = Summe ihrer acht Unterpositionen, ebenso 8430.
- Jede HS6-Unterposition = Summe ihrer CN8-Zeilen.
- Welt = Summe aller Partnerländer.
- Stückzahlen erscheinen nur, wenn der Wert je Stück mindestens 1.000 Euro beträgt (Comext enthält einzelne Meldefehler, zum Beispiel 5.400 „Scraper“ für wenige Euro im Jahr 2024).

Abweichungen stehen in `trade/<land>.json` unter `checks`. Über 100.000 Euro bricht die Validierung ab.

## Neues Land anlegen

1. EU-Land: die drei Importe oben mit dem Länder-Slug ausführen.
2. Nicht-EU-Land: Comext enthält nur EU-Melder. Es braucht eine eigene Quelle (nationale Statistik oder UN Comtrade). UN Comtrade erlaubt die Weitergabe der Daten nur mit schriftlicher Erlaubnis; in `sources.json` steht dann `redistributable: false`, und der CSV-Download entfällt für dieses Land. Spiegeldaten (EU-Exporte in das Land) sind möglich, müssen aber als solche bezeichnet werden.
3. Recherche und Prüfung nach `docs/market-research-brief.md`: Recherche-Agents schreiben Staging-Dateien außerhalb des Projekts, unabhängige Prüf-Agents öffnen jede Quelle erneut, erst danach entsteht `countries/<land>.json`.
4. Sprachdurchgang: ein Agent bearbeitet eine Kopie der Redaktionsdatei außerhalb des Projekts und ändert nur Texte. Vor der Übernahme prüft ein Skript, dass alle übrigen Felder gleich geblieben sind und in jedem Text dieselben Zahlen in derselben Reihenfolge stehen. Widersprüche, die der Agent meldet, werden von Hand entschieden. Danach ist `countries/<land>.json` die maßgebliche Fassung.
5. `npm run validate:content`, `npm run build`, `npm run check:site`, Sichtprüfung der Seite auf Desktop und Mobil.

Regeln für die Redaktionsdatei, die sich im Piloten bewährt haben:

- Zeitreihen (`series`) werden aus den geprüften Staging-Dateien kopiert, nie abgetippt. `short` ist der Name der Linie in der Legende, `unitShort` die Einheit an der Achse (bis drei Zeichen oder `€ m`; längere Einheiten stehen nur in der Zeile unter dem Titel).
- Der Status eines Wertes (`final`, `provisional`, `forecast`, `estimate`) folgt der Quelle. Kennt die Quelle einen Status, den es hier nicht gibt (zum Beispiel „korrigiert“), steht er im Feld `limits`.
- Titel behaupten nur, was die Zahlen im Text zeigen. Selbstaussagen von Unternehmen stehen als Selbstaussage im Titel („… describes itself as …“).
- Die Liste `gaps` sagt, was gesucht und nicht gefunden wurde. Sie behauptet nicht, dass etwas nicht existiert.
- Das Projektregister zeigt die ersten acht Einträge offen, der Rest ist eingeklappt und bleibt im HTML. Die Reihenfolge in der Datei bestimmt also, was sofort sichtbar ist.

Eine Länderseite bekommt den Marktteil nur, wenn `trade/<land>.json` und `countries/<land>.json` beide vorhanden sind. Ohne geprüfte Redaktionsdatei bleibt die Seite, wie sie ist.

## Lizenzen

Das Register steht in `content/market/sources.json` und wird auf der Methodik-Seite gezeigt. Der CSV-Download wird nur für Quellen gebaut, die dort als weitergebbar markiert sind. Jede Tabelle und jede Grafik nennt ihre Quelle mit Datenstand.

## Was die Marktdaten nicht sind

Eine Marktanalyse ist keine Lieferzusage. Ob MEK Parts in ein Land liefert, entscheidet sich im Einzelfall nach Verfügbarkeit, Exportkontrolle und Sanktionsrecht. Dieser Hinweis steht auf jeder Seite mit Marktdaten.
