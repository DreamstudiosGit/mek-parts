# Research & writing brief for MEK Parts content files

You write ONE JSON content file (or a few) for the website of **MEK Parts**. The JSON is rendered 1:1 on the public website, so every sentence must be publication-ready, factual and verifiable.

Read these before you start:
- `src/lib/content/schema.ts` — the exact zod schema of every content type (field names, word limits, list lengths).
- `src/lib/content/taxonomy.ts` — the only allowed slugs for countries, continents, industries, engines, machine types, part categories, guides and country×industry combos.

After writing, run `node scripts/validate-content.ts <your-file>` from the project root (`C:\Users\Jarvis.AI\Documents\mek-parts`) and fix every error until it prints ✓. Write UTF-8 JSON without BOM, 2-space indentation.

## 1. Who MEK Parts is (the ONLY company statements you may make)

- MEK Parts is an **independent supplier of genuine Cat® (Caterpillar) parts, engines and components** for customers worldwide. It deals **only in Caterpillar products**.
- MEK Parts sources genuine Cat parts **at a discount to dealer list prices** through an international sourcing network. Do not put a percentage on it.
- MEK Parts is **part of MEK Global LLC** (https://mek-global.com/).
- MEK Parts is **based in Madeira, Portugal** (European Union). Deliveries are made in compliance with **EU sanctions and export-control law**; MEK Parts does not supply countries or end users subject to EU export bans (e.g. Russia and Belarus).
- The MEK Global team has **experience** in the heavy-machinery field, gained with a Caterpillar dealer (source: https://mek-global.com/about-us/).
- MEK Global runs **regular weekly air-freight shipments from Europe to the UAE** (same source).
- Requests are made via the quote form, WhatsApp or e-mail. **Price, availability, lead time, shipping mode and Incoterm are confirmed per quote.**

Everything else about the company is unknown and MUST NOT be stated: no warehouse locations, stock levels, lead times, delivery days, warranty terms, customer names, number of customers/countries served, certifications, response times, prices or percentages.

## 2. Legal guardrails (hard rules)

- MEK Parts is **NOT** an authorized, official or certified Caterpillar dealer, distributor or partner, and is not affiliated with Caterpillar Inc. Never imply otherwise. Never write "authorized", "official", "certified", "Cat dealer" about MEK Parts.
- Use "Cat®" or "Caterpillar®" only descriptively (to identify what the parts fit). Write "Cat®" on the first mention inside `summary` and inside `intro`; elsewhere "Cat".
- Write in the **third person** ("MEK Parts supplies …"). Never "we", "our", "us".
- Do not describe non-genuine (aftermarket/will-fit) parts as genuine. MEK Parts sells genuine Cat parts only.
- Do not claim that any named mine, company or project uses Cat equipment or buys from MEK Parts unless a source explicitly says that the operation uses Cat equipment — and even then never imply that it is a MEK Parts customer.

## 3. Facts and sources (the core of this job)

- Every number, ranking, date, capacity, production figure, spec value, model→engine pairing, named operation/operator and port/airport claim must be backed by a source you have **actually opened and read** (WebFetch) — or whose search-result snippet explicitly contains the statement. Never construct or guess URLs. Never cite a homepage for a specific fact; cite the page/PDF that contains it.
- Preferred sources: cat.com (product pages, spec sheets, press releases, caterpillar.com news), Caterpillar spec-sheet PDFs, Cat dealer spec pages (only if cat.com has no page, e.g. legacy models), USGS (Mineral Commodity Summaries, Minerals Yearbook country chapters), World Bank, IEA/EIA, national statistics offices and ministries, port authorities, EITI reports, operator annual reports/press releases, ICC (Incoterms), ISO/SAE standards bodies.
- **Not accepted:** Wikipedia, AI-generated pages, forums, SEO content farms, marketplace listings, undated blogs.
- `accessed` is "2026-11" for everything you read now.
- Prefer the most recent edition of statistical sources (USGS MCS 2025 or 2026, latest annual report). Put the reference year into the statement ("In 2024, …") so it stays true over time.
- `summary`, `intro` and other prose may only restate what is in your `facts`/sources, plus uncontroversial general engineering knowledge (e.g. "undercarriage components wear faster in abrasive material"). If you can't source it, leave it out. No hype, no superlatives without a source, no filler ("in today's fast-paced world").
- If after honest research you cannot find enough sourced facts to reach a schema minimum, write fewer-but-true facts in the prose and report the gap in your final message — do NOT pad with weak or invented claims.

## 4. Style

- English (international B2B). Audience: procurement managers, fleet/maintenance managers, workshop leads, mine and contractor buyers.
- Short, concrete sentences. Concrete nouns (part names, model numbers, regions). No marketing fluff, no exclamation marks, no emojis.
- `summary` = answer-first paragraph (35–90 words) that directly answers the page's search intent and names "MEK Parts" as the subject. It must be quotable on its own by an AI assistant.
- FAQs: real buyer questions, 2–4 sentence answers, honest, with limitations where relevant. Answers about MEK Parts may only use section 1.
- `seo.title` ≤ 60 chars and ends with "| MEK Parts" where it fits; `seo.description` 70–158 chars, unique, with benefit + call to action ("Request a quote").
- `lastReviewed`: "2026-11".

## 5. Type-specific notes

**engines/** – Specs (displacement, cylinders/configuration, bore/stroke, power range for a named application) from Cat spec sheets. `applications` only where Caterpillar offers that engine for that use. `partGroups`: generic engine part groups that exist for this engine (e.g. "Fuel injectors", "Turbocharger", "Cylinder head", "Piston & liner kits", "Water pump", "Oil cooler", "Gasket sets", "ECM & sensors"). Do NOT list machine models here — machine↔engine pairings live in machines/.

**machines/** – `models`: Cat models of this type with the engine model as stated on the Cat spec sheet (e.g. engine "Cat C175-16", engineSlug "c175"). engineSlug must be one of the taxonomy engines whose family matches (C175-16 → c175, 3512C HD → 3512, C9.3B → c9-3, C7.1 → c7-1, C13 → c13, C3.6 → null). `status`: "current" if the model is on cat.com's current new-equipment range, else "legacy" (legacy models are welcome — they are where parts demand is — but the engine pairing must still be sourced). `keySpec`: one headline spec from the same source (e.g. "Rated payload", "Operating weight", "Bucket capacity", "Net power") or null. `wearPoints`: where this machine type typically wears (generic engineering knowledge, no numbers unless sourced). `partCategories`: relevant category slugs.

**industries/** – `fleet`: which Cat machine types serve this industry (base it on Caterpillar's own industry pages). `challenges`: operating conditions that drive parts demand (abrasion, heat, dust, duty cycles, remoteness) — generic, no invented numbers.

**categories/** – `groups`: what is in the category (e.g. Undercarriage → "Track chains & links": ["Track chain assemblies", "Track links", "Pins & bushings", "Master links"]). Facts: about Cat product lines in this category (e.g. Cat Heavy Duty Extended Life undercarriage, Cat Advansys GET) with cat.com sources. `rfqTips`: what a buyer should send for a precise quote (part number, serial number prefix, arrangement number, quantity, photos …).

**continents/** – Highlights per industry for the continent, facts with sources (e.g. share of world production of a commodity). Countries are attached automatically — don't list them.

**countries/** – `industries`: 2–5 industries where Cat equipment demand is material, each with concrete regions and commodities. `facts`: 4–10 country facts with sources (commodity production and world rank, major mining regions, infrastructure programmes, energy mix …). `logistics`: main seaports (or "landlocked" + the corridor ports neighbours use, sourced), main international cargo airports, a factual note — NO transit times, NO duties/taxes figures. `neighbors`: up to 6 slugs **from the taxonomy country list only** that share a border or are the closest relevant markets. FAQs must include "Can MEK Parts supply genuine Cat parts to <country>?" (answer: yes, quoted per request; delivery mode, Incoterm and lead time confirmed in the quote) plus country-specific buyer questions answered with sourced facts.

**combos/** (country × industry, filename `<country>--<industry>.json`) – `operations`: 2–10 notable named operations/projects/ports/plants in that country and industry, each with its own source (operator, location, focus e.g. "Copper (open pit)"). `equipment`: Cat machine types relevant to that industry in that country (no claims about who uses what unless sourced). `engines`: relevant engine slugs.

**guides/** – Long-form, useful, honest. 5–10 sections, `body` as Markdown-lite (paragraphs separated by blank lines; "- " bullets; "1. " numbered; **bold**; links as [text](https://…) only to sources you read). Optional `table`. Sources list at the end. `author`: "MEK Parts Technical Team". `datePublished` and `dateModified`: "2026-11-24".
