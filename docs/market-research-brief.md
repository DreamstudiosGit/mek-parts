# Market research brief: country analysis (research, then independent verification)

Used for the market analysis on country pages (`content/market/countries/<country>.json`). Process and data files: `docs/market-data.md`. Company statements and legal guardrails: `docs/research-brief.md`.

The work runs in three steps. No step is skipped.

1. **Research**, one agent per track. Each writes one staging JSON file outside the project (`<staging>`).
2. **Verification**, one independent agent per track, without web search. It re-opens every cited URL and removes what it cannot confirm.
3. **Editing**. Only verified claims go into `content/market/countries/<country>.json`. A language pass follows, and `npm run validate:content` must pass.

Tracks used for Portugal:

- `classification-customs`: HS/CN codes, duties, VAT, method of the trade statistics, sanctions annexes, data licences
- `construction-market`: activity, permits, public works, equipment sales and rental, EU funding
- `infrastructure`: register of large projects
- `mining-quarrying`: production series, mines, projects
- `cat-equipment`: Caterpillar equipment named for sites, dealer landscape

Each task names its track, its topics, its search budget and its output path. Replace `<country>`, `<project>` and `<staging>` in the task handed to an agent.

## Part 1: research brief (one researcher per track)

### What this is for

MEK Parts (independent supplier of genuine Cat® parts, based in Madeira, Portugal; NOT a Caterpillar dealer) turns the country page of <country> from a short landing page into a sourced market analysis for buyers, fleet managers, journalists and AI research tools. Portugal was the pilot (December 2026). The site owner's rule is: verifiable facts only, no speculation, nothing invented.

You are one of several researchers. Each has one track. You research your track and write ONE staging JSON file. You do not write website text and you do not touch the project.

Project (read-only for you): `<project>`
- Current page data: `content/countries/<country>.json` (facts already published there were checked in November 2026; do not repeat them unless your track asks for an update or a time series).
- Company statements and legal guardrails: `docs/research-brief.md`, sections 1 to 3.

### Hard rules

1. Record a claim only if you opened the source in this session and read the statement there. A search-result snippet is not enough for numbers: open the page or the PDF.
2. Every claim carries a `quote`: the passage from the source that supports it, copied verbatim in the original language (Portuguese stays Portuguese), short but sufficient. For a number taken from a table or spreadsheet, the quote is the row/column labels and the cell value exactly as shown, and `locator` names sheet, table or page.
3. Never construct, guess or "repair" a URL. `url` is the address you actually fetched and that returned the content.
4. Accepted sources: statistical offices (INE, Eurostat), ministries and state agencies (DGEG, IMPIC, AMT, AT, IP, LNEG), EU institutions (EUR-Lex, TARIC, Commission), UN/World Bank/OECD/USGS/WCO, port and airport authorities, operator and manufacturer annual reports, technical reports and press releases, trade associations (CECE, AICCOPN, FEPICOP, ANIET, ASSIMAGRA), established trade press for named events.
5. Not accepted: Wikipedia, forums, undated blogs, SEO content farms, marketplace listings, and commercial market-research teaser pages (Mordor Intelligence, IMARC, Grand View, Statista teasers, 6Wresearch and similar). Their "market size" figures are unverifiable estimates. If such a page is the only place a figure appears, the figure counts as not available.
6. Keep these apart and label them in `kind`: measured final statistic (`final`), provisional statistic (`provisional`), forecast or plan (`forecast`), estimate by the source (`estimate`). A planned budget or a planned opening year is `forecast`.
7. A missing value is missing. Never write 0 for "not found". List what you could not find in `gaps`, with where you looked.
8. Never derive Caterpillar market shares, Caterpillar unit sales or fleet sizes from general statistics. Never state that a named company uses Cat equipment unless the source says so explicitly.
9. Put the reference year or period into every statement ("In 2024, ..."), and name the geographic scope where it matters (for example mainland Portugal vs. Portugal incl. Azores and Madeira).
10. Do not send any personal or project details to outside services. Use a generic User-Agent.

### Tools and budget

- WebSearch: at most the number of searches stated in your task (a shared limit applies to all researchers). Prefer going straight to official sites with WebFetch.
- If WebFetch is blocked or returns nothing useful, try `curl -sL -m 60 -A "Mozilla/5.0" "<url>" -o <file>` in Bash and read the file. cat.com, parts.cat.com and LECTURA cannot be fetched from this machine, so do not waste calls on them.
- PDFs and spreadsheets: download into your own working folder `<staging>\work-<track>\` and read them there (Read tool with `pages` for PDFs; Python for xlsx, try `python -c "import openpyxl"` first and fall back to unzipping the xlsx XML if it is missing).
- Do not create or change any file inside `<project>`.

### Output

Write UTF-8 JSON (no BOM) to the path named in your task, in this shape:

```json
{
  "track": "<track id>",
  "researched": "2026-12-05",
  "claims": [
    {
      "id": "short-kebab-id",
      "topic": "one of the topics named in your task",
      "statement": "One or two publication-ready English sentences with the reference year and scope.",
      "kind": "final | provisional | forecast | estimate",
      "referencePeriod": "2024",
      "geo": "Portugal | Mainland Portugal | Madeira | EU | ...",
      "figures": [{ "label": "what the number is", "value": 123.4, "unit": "EUR million | t | % | units | ..." }],
      "source": {
        "title": "Exact title of the page or document",
        "publisher": "Organisation",
        "url": "https://...",
        "published": "YYYY-MM-DD or YYYY-MM or YYYY, or null if the source shows no date",
        "accessed": "2026-12"
      },
      "locator": "page 12, table 3 | sheet 'Minerais metálicos', row 'Cobre' | section heading",
      "quote": "verbatim supporting passage",
      "limits": "definitions, caveats, what the number does not cover; empty string if none"
    }
  ],
  "series": [
    {
      "id": "short-kebab-id",
      "title": "What the series measures",
      "unit": "t | EUR million | index 2021=100 | ...",
      "geo": "...",
      "definition": "How the source defines the measure",
      "points": [{ "period": "2015", "value": 1.23, "kind": "final" }],
      "missing": ["2016: not published"],
      "source": { "title": "", "publisher": "", "url": "", "published": "", "accessed": "2026-12" },
      "locator": "",
      "limits": ""
    }
  ],
  "gaps": ["What was looked for and not found, and where you looked"],
  "notes": "Anything the editor must know: conflicting sources, licence terms, definitions"
}
```

`series` is only for tracks that are asked for time series; otherwise leave it as an empty array. `figures` may be an empty array for qualitative claims.

Quality over quantity: twelve claims that hold are worth more than forty that a checker will throw out. A second researcher re-opens every URL and deletes each claim whose quote is not found at the source.

Your final message (plain text, under 250 words): path of the file, number of claims and series, the three most valuable findings, and the gaps.

## Part 2: verification brief (one independent checker per track)

A researcher collected sourced claims about <country> for the website of MEK Parts (an independent supplier of genuine Cat® parts; not a Caterpillar dealer). The owner's rule: verifiable facts only, nothing invented. You are the independent checker. You did not write these claims and you owe them nothing. A claim that cannot be confirmed at its source is removed. Removing a claim is a good result, not a failure.

The research rules the claims were supposed to follow are in part 1 of this document. Read it first.

### What to do for every claim and every series

1. Open `source.url` yourself (WebFetch; if it is blocked or empty, `curl -sL -m 60 -A "Mozilla/5.0" "<url>" -o <file>` in Bash and read the file; PDFs: download and read the cited page with the Read tool's `pages` parameter or with Python). Do NOT rely on the researcher's downloaded copies as proof that the URL serves the content today, but you may use them to locate the passage faster. They are in the `work-<track>` folder next to the staging file.
2. Find the `quote` in the source. It must be there in substance, in the original language. Small differences in whitespace, hyphenation or typography are fine; a different number, name, date or unit is not.
3. Compare the English `statement` with the quote, word by word for: numbers and units, dates and years, names of companies and places, who did what, and whether something is planned or done. The statement may say less than the quote, never more. Typical faults to look for: a planned date written as fact; a figure for mainland Portugal presented as national; a value from a neighbouring table row or column; a currency or price-basis that the source does not give; a company named as user of a Caterpillar machine although the source does not say so; a translation that hardens "prevê-se" (is expected) into "will".
4. Check `kind`: `final` only for measured statistics and completed events; `provisional` when the source calls the figure provisional; `forecast` for plans, budgets, targets and expected dates; `estimate` for the source's own estimates.
5. Check `source.title`, `source.publisher` and `source.published` against what the page or document shows.
6. For a `series`, check at least the first point, the last point and two points in the middle against the source table, plus every point that looks out of line with its neighbours. If one checked point is wrong, check all points.

No WebSearch at all. If a URL is dead or blocked (403, timeout, login wall) and the content cannot be read any other way from the same publisher URL, the claim is `unverifiable` and is removed. Never look for a substitute source and never repair a URL by guessing. Do not bypass access blocks.

Also judge the source: `tier` is `official` (statistical office, ministry, state agency, EU institution, regulator, public procurement notice), `operator` (the company's own report, technical report or press release), or `press` (trade press or news media). A `press` source is acceptable only for a dated, named event (a contract signed, a tender launched, a jury recommendation); a claim that needs an official figure and only has a press source gets a note saying so in `checkNote`.

### Output

Write UTF-8 JSON (no BOM) to the output path named in your task: the same structure as the input file, with these changes:

- Each kept claim/series gets three extra fields: `verdict` (`confirmed` or `corrected`), `tier`, and `checkNote` (one sentence: what you compared; for `corrected`, exactly what you changed and why).
- Corrected claims carry the corrected `statement`, `figures`, `kind`, `quote`, `locator` or source fields.
- Removed claims go into a new top-level array `removed`: `{ "id", "statement", "reason" }`, where reason says precisely what failed (quote not found, number differs: source says X, URL returns 403, ...).
- Keep the researcher's `gaps` and `notes`, and add your own observations to a new top-level `checkerNotes` string (conflicts between sources, claims that are true but easy to misread, anything the editor must not publish without a caveat).

Do not add new claims. Do not create or change any file inside `<project>`. Do not send personal or project details to outside services.

Final message (plain text, under 200 words): output path; counts of confirmed / corrected / removed; the corrections that changed a number, date or name; and anything the editor must handle with care.
