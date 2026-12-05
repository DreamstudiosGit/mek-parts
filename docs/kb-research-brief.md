# Research brief: Cat equipment reference (families, model generations, part numbers)

You research and write JSON files for the equipment reference on the MEK Parts website. The files are rendered 1:1 on public pages that buyers, mechanics and AI assistants will rely on. A wrong serial prefix or a wrong filter number sends someone the wrong part, so **a missing value is always better than a guessed one**.

Read first:
- `docs/research-brief.md` — company statements, legal guardrails and style rules. They apply here unchanged (third person, never "we/our", MEK Parts is not a Cat dealer, no Wikipedia, no forums).
- `src/lib/content/kb-schema.ts` — the exact schema of both file types, with a comment on every field.
- `src/lib/content/taxonomy.ts` — allowed slugs for `machineType`, `engineSlug`, part `category` and `relatedGuides`.

Validate after every edit, from the project root:

```
node scripts/validate-content.ts content/families/<slug>.json content/models/<slug>.json
```

Fix every error until each file prints ✓. UTF-8 without BOM, 2-space indentation. Do not touch any file outside `content/families/` and `content/models/` unless your task says so. Do not run `npm run build` or `next dev` (other agents share the directory).

## 1. The two file types

**`content/families/<slug>.json`** — one model line, e.g. `cat-320`. Slug = `cat-` + the base model number in lower case (`cat-320`, `cat-950`, `cat-d6`, `cat-140`). Holds the history: dated `milestones` (each with its own source), `facts`, `faqs`, and the open points in `dataGaps`.

**`content/models/<slug>.json`** — one model generation, e.g. `320d`. Slug = designation in lower case, spaces as hyphens (`320d`, `320d2`, `320-gc`, `d6r`, `950h`). If two families would produce the same slug, prefix the family (`cat-320-2017` for the unlettered Next Generation 320 — see your task for the agreed slugs).

A generation gets its own file when Caterpillar sold it under its own designation with its own literature (320C, 320D, 320D2, 320E …). Arrangement variants of one generation (L, LN, LRR, long reach, S, U) are `variants` inside that file, not files of their own.

## 2. What counts as a source

Order of preference:
1. Caterpillar itself: cat.com product pages and spec sheets (AEHQ…/AEXQ… PDFs), caterpillar.com press releases, parts.cat.com, Cat publication listings, Operation & Maintenance Manuals, Caterpillar Performance Handbook.
2. Cat dealers: spec pages, hosted Caterpillar spec-sheet PDFs, maintenance-parts lists, PM-kit pages.
3. Established equipment databases and trade press: LECTURA Specs, RitchieSpecs, auction houses' spec pages, trade magazines with a named publication date.

Not accepted: Wikipedia, forums, AI-written pages, marketplace listings by unknown sellers, aftermarket sellers' cross-reference tables as the *only* proof of a genuine number, undated blogs.

You must have **opened and read** the page or PDF you cite (WebFetch), or the search-result snippet must contain the statement word for word. Never build or guess a URL. Cite the page that holds the fact, not a homepage. `accessed` is `"2026-12"`. `lastReviewed` is `"2026-12"`.

Search budget: WebSearch is limited for the whole team. Use at most the number of searches stated in your task and prefer WebFetch on URLs you already have (follow links inside pages and PDFs).

### Rights
Cite single facts with attribution. Do not copy a database's table or a manual's page wholesale, do not copy descriptive text, and do not hot-link or describe images. Model designations, years, measurements and part numbers are facts; the wording around them is yours.

## 3. Field rules that are easy to get wrong

**production** — Caterpillar rarely publishes production years. If they come from LECTURA, RitchieSpecs or a dealer, set `certainty: "third-party"` and say so in `basis`. If two sources disagree, set `"conflicting"`, pick the better-supported years and name the disagreement in `basis`. If nothing reliable exists, use `null`/`null` with `"unknown"`. A launch date from a Caterpillar press release is `"manufacturer"` for `from`.

**keyFigures** — the comparable headline numbers. `value` is the figure as printed, with units; `si` is the same value as a plain number in the unit fixed for that key in `KEY_FIGURES` (kg, kW, L, m³, mm, km/h, L/min, kPa, t, kN). Convert carefully (1 hp = 0.7457 kW only if the source gives no kW). Always fill `appliesTo` with the configuration the figure was published for when the source names one (boom, stick, shoes, undercarriage). Give at least operating weight and net power where a source exists.

**specs** — everything else worth knowing, grouped. Do not repeat key figures here. One value per row; a spec that differs by variant gets one row per variant with `appliesTo`.

**engines** — name exactly as on the spec sheet. `engineSlug` only if the engine family is in the taxonomy (C4.4 → `c4-4`, C7.1 → `c7-1`, C9 → `c9`); C6.4, C6.6, 3066, 3116, 3306 etc. → check the taxonomy list, otherwise `null`. Different engines for different markets or emission stages are separate entries with `appliesTo`.

**serialPrefixes** — only prefixes a source ties to this model. `appliesTo` names the variant exactly as the source does. One entry per prefix and variant. If a source gives a range ("FAL1-UP"), put it in `note`. Do not infer a prefix from a single used-machine advert.

**changes** — what changed against the predecessor, one sourced point each (engine, hydraulics, cab, electronics, emissions, service intervals). No marketing adjectives.

**parts** — the heart of the reference. Every entry needs a source that ties **this genuine Cat number** to **this model** (or a serial prefix of it).
- `number` in dashed upper-case form (`1R-1808`, `326-1644`).
- `position`: use the wording from `SERVICE_POSITIONS` in the schema wherever it fits, so parts line up across generations.
- `scope`: exactly what the source confirms, no more. If the source lists the model without a serial range, say so: `"Listed for 320D L; no serial range given"`.
- `prefixes`: only prefixes the source names for this part. Each must also be in `serialPrefixes`.
- `role` and `demand` — be honest about the difference:
  - `scheduled`: the part is on a published maintenance schedule, PM kit or maintenance-parts list. Give the `interval` if printed.
  - `documented`: a source documents demand directly.
  - `typical`: a typical wear or repair part. The number must still be verified; only the demand is a judgement.
- `supersession`: only if a source states that one number replaces another. Never infer it from two numbers looking alike.
- Aftermarket cross-reference sites may help you *find* a number; they are not proof. Confirm against a Caterpillar or Cat-dealer source, or leave it out.
- If you cannot verify a single part number for a generation, leave `parts` empty and say so in `dataGaps`. That is an acceptable result.

**dataGaps** — written for the reader, plainly: what is not documented, where sources disagree, what depends on the serial number. This is published on the page.

**aliases** — spellings buyers really type: `320DL`, `320D L`, `CAT 320 D`, `320D LN`.

## 4. Writing

Follow section 4 of `docs/research-brief.md`. In addition:
- Write like an experienced parts specialist explaining a machine to a colleague: specific, plain, no filler, no sales adjectives ("robust", "cutting-edge", "seamless", "renowned").
- `summary` (35–90 words) answers "what is this machine, when was it built, what powers it" in the first two sentences and mentions MEK Parts once as supplier of genuine Cat parts for it.
- `intro` (60–230 words) tells how this generation fits into the line: what it replaced, what was new, what replaced it. Only sourced statements.
- FAQs: questions a buyer or mechanic would type ("What engine is in a Cat 320D?", "Which serial number prefixes does the 320D L have?", "What replaced the 320D?"). Answer from your sourced data; where the data has a gap, say so.
- `seo.title` ≤ 60 characters, e.g. `Cat 320D Excavator: Specs, Serial Prefixes, Parts`. `seo.description` 70–158 characters.

## 5. Final message

Report: files written (each validated ✓), number of sourced key figures / prefixes / part numbers per file, which sources worked, and every gap or contradiction you ran into. Do not claim anything you did not verify.

## 6. Sources and tools that work from this machine (tested December 2026)

**Not reachable with WebFetch** (time-outs or HTTP 403): cat.com, caterpillar.com, parts.cat.com, LECTURA Specs, machinerytrader and other Sandhills sites, catused.cat.com. RitchieSpecs loads but hides the values. Do not spend searches on them. A search-result snippet from these sites may be cited only if it contains the statement word for word; say in `basis`/`note` when a value rests on such a snippet.

**Works:**
- **Caterpillar "Parts Reference Guide" PDFs hosted by Cat dealers** — the best source for part numbers. They list scheduled-maintenance parts, PM kits with intervals, undercarriage, GET, seal kits and more *by sales model and serial number prefix*. Example: `https://www.petersoncat.com/sites/cat/files/downloads/CM20201215-529f8-81db9.pdf` (320D, 320D GC, 320D2, 320D2 GC). Search for the guide of your model (`"Parts Reference Guide" <model> Cat`, also on other dealer sites). Cite as publisher `Caterpillar (hosted by <dealer>)`.
- **catpublications.com** — Caterpillar's publication store. Result lists show title, media number, publication type and the serial number prefix range of each manual; `https://catpublications.com/previews/<MEDIA>.pdf` is a free preview whose cover lists every prefix ("FAL1-UP (Machine)"). Official source for serial prefixes.
- **Cat dealer websites** (specification pages, used-model spec pages, hosted Caterpillar spec-sheet PDFs "AEHQ…", maintenance brochures), e.g. warrencat.com, petersoncat.com, toromontcat.com, hawthornecat.com, finning.com, zeppelin-cat.de, and others.
- **Trade press with a publication date** for launch dates and what changed (heavyequipmentguide.ca, equipmentworld.com, constructionequipment.com, forconstructionpros.com …).
- Document mirrors (manualsdir, SlideShare, Scribd) often carry real Caterpillar spec sheets and manuals. Use them to find a fact and its media number, then cite an official or dealer-hosted copy if one exists. If the mirror is the only place, you may cite it for specifications from a Caterpillar spec sheet, naming the document in `title` and the host as publisher (`Caterpillar specalog, hosted by ManualsDir`). Never cite a mirror for part numbers.

**Reading PDFs.** WebFetch returns most PDFs as binary and fails above 10 MB. Download with `curl -L -o <file> <url>` into your own scratch folder (given in your task; never into the project), then:

```
python -I scripts/pdfpage.py info <file.pdf>
python -I scripts/pdfpage.py text <file.pdf> <page> [lastPage]
python -I scripts/pdfpage.py png  <file.pdf> <page> <out.png> [scale] [crop l,t,r,b as fractions]
```

Text extraction scrambles tables with merged cells. **For every table that assigns part numbers or values to models or serial prefixes, render the page to PNG and read it with the Read tool** — assign a number to a prefix only if you can see the cell borders that tie them together. If a cell is ambiguous, zoom (`crop`, higher `scale`) or leave the value out.

**Part numbers: look in `docs/kb-parts-sources.md` first.** It holds Caterpillar's complete list of Parts Reference Guides with PDF addresses, the generations for which Caterpillar publishes no guide (do not search for those again), the other Caterpillar documents that carry part numbers by model (2015 filter guide, rig-out catalogues, kit sheets), and how the filter guide is read by script.

### What the 320 pilot taught (use these patterns)
- **Parts Reference Guides also sit on Caterpillar's own content server** and download with curl: `https://s7d2.scene7.com/is/content/Caterpillar/CM<date>-<id>-<id>` (e.g. `CM20220210-03e3d-d7311` = 320 / 320 GC / 323, media number PEBJ0138-01). Find them with a search such as `"Parts Reference Guide" "<model>" filter pdf` with cat.com excluded from the results; the result title carries the guide name. The media number (AEHJ…, PEBJ…, PEDJ…) is printed on the last page — put it in the source `title`. Cite scene7 copies with publisher `Caterpillar`.
- The same scene7 pattern serves current **Caterpillar spec sheets and brochures** (AEXQ…). Dealer copies: `petersoncat.com/sites/cat/files/products/documents/<id>.pdf`, zeppelin.cz, borusancat.com, westrac.com.au product pages.
- **catpublications preview covers**: `curl -L -o x.pdf https://catpublications.com/previews/<MEDIA>.pdf` with the media number *without* revision suffix (`SEBU8053.pdf`, not `SEBU8053-20.pdf`). The cover of an Operation & Maintenance Manual lists every serial prefix by sales-model variant — the best prefix source. The site's search runs in JavaScript; get media numbers from search-engine results instead (`"<model>" "Operation and Maintenance Manual" SEBU`).
- **Dead dealer PDFs**: ask `https://archive.org/wayback/available?url=<url>` and download `https://web.archive.org/web/<timestamp>id_/<url>`. Cite the archive URL and name the original host in `publisher`.
- A Parts Reference Guide groups filters under PM kits (A/B/C with hour intervals) — use the kit interval as `interval` and `demand: "scheduled"`. Where two guides give different numbers for the same position without stating a replacement, list both with their scope and name the open point in `dataGaps`; do not turn it into a supersession.
- Production years are the hardest field. Accept, in this order: a Caterpillar or dealer statement; a dated trade-press launch report (for `from`); the first-edition date of the model's own spec sheet or manual (say so in `basis`). The end year is usually the successor's launch year in the same market — state it as such in `basis` and set `certainty: "third-party"`.
- **Searching catpublications.com** works only as a form POST: load `https://catpublications.com/en-US/` with a cookie jar, take the hidden `__RequestVerificationToken`, then POST `SearchTerm=<model>`, `Category=Equipment`, `PageNumber=0`, `FromNav=False`, `SearchSort=Relevance` and the token to `/en-US/Search/TokenSearch`. The "Keywords" line of each result holds media number, title, serial prefixes and a model-year / emission / region tag. The site blocks an IP after roughly 15 quick requests (response mentions Incapsula) and stays blocked for a while: space requests at least 20 seconds apart, never loop, and stop at the first block. M-series media numbers need the language suffix for the preview (`M0074824EN-US.pdf`).

## 7. Rules the verification pass added (December 2026)

Every family was re-checked by a second reviewer who opened the cited sources again. Where sections 2 and 3 are looser than the rules below, these rules win.

- **Production years** need one of: a Caterpillar or dealer statement; a dated trade-press launch report that could be opened; the first-edition date of the model's own spec sheet or manual (certainty `third-party`, named in `basis`). Search-result titles and snippets (LECTURA and similar), hobby databases such as TractorData and pages that could not be opened do not count. If nothing remains, the years are `null` with certainty `unknown` and a `dataGaps` entry.
- **`certainty: "manufacturer"`** only for an explicit Caterpillar or Cat-dealer statement, not for a date printed on a spec sheet.
- **Predecessor and successor** are set only when a source names the pair. Two documents with consecutive dates are not enough: leave the link `null`, describe the order as "followed" at most, and say in `dataGaps` that no source states the change-over.
- **`status: "undocumented"`** when no source says whether Caterpillar still offers the model. `ongoing: true` needs a current Caterpillar document.
- **Part tables**: a number counts for a serial number prefix only if the rendered page shows it in that prefix's cell. Rows that are visibly shifted, numbers with stray characters and numbers that are not valid Cat part numbers are left out and named in `dataGaps`. A table that does not name the model proves nothing for that model.
- **`scope`** stays short: model and prefixes ("320D prefixes FAL and JFZ"), plus a region if the guide prints one. The source is shown separately, so do not repeat its name there.
- Running text says "serial number prefix"; research-process wording ("was opened", "sources checked") does not belong on the page.
- The code has no Prettier configuration. Do not run Prettier with its defaults; the style is single quotes, no semicolons, long lines.
