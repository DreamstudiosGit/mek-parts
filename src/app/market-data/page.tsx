import Link from 'next/link'
import type { ReactNode } from 'react'
import { Breadcrumbs, formatYearMonth, TrademarkNotice } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { KindLegend } from '@/components/market/blocks'
import { MARKET_METHOD_PATH, tradeCsvPath } from '@/components/market/trade-section'
import { Container, PageHeader } from '@/components/ui'
import { kbHref } from '@/lib/content/kb'
import { href } from '@/lib/content/load'
import { countryName, getChangelog, getMarketSources, getProductGroups, getTrade, longDate, marketCountries } from '@/lib/market/load'
import { graph, pageMetadata, techArticleLd } from '@/lib/seo'

const TITLE = 'Market Data: Sources and Method'
const DESCRIPTION =
  'How MEK Parts compiles its country market data on construction machinery and parts: sources, HS codes, definitions, checks, update log and limits.'
/** Month this page's text was last checked against the data files and the import scripts. */
const REVIEWED = '2026-12'

export const metadata = pageMetadata({ title: `${TITLE} | MEK Parts`, description: DESCRIPTION, path: MARKET_METHOD_PATH })

const SECTIONS = [
  { id: 'scope', label: 'What the market data covers' },
  { id: 'measures', label: 'Six measures that are kept apart' },
  { id: 'sources', label: 'Sources and licences' },
  { id: 'codes', label: 'Product codes' },
  { id: 'quality', label: 'How figures are checked' },
  { id: 'labels', label: 'Measured, provisional, planned' },
  { id: 'updates', label: 'Updates and change log' },
  { id: 'limits', label: 'Limits' },
  { id: 'reuse', label: 'Reuse and corrections' },
]

const MEASURES = [
  { name: 'Import value', text: 'Value of goods entering a country, as declared to customs or to the intra-EU trade survey. Published here from trade statistics.' },
  { name: 'Export value', text: 'Value of goods leaving a country, including machines and parts that were imported earlier and are shipped on.' },
  { name: 'Market size (sales)', text: 'What buyers in a country spend on machines or parts in a year. Not measured by trade statistics and published here only when a named source reports it.' },
  { name: 'Unit sales', text: 'Number of machines sold. Usually collected by manufacturers’ associations and rarely published per country.' },
  { name: 'Fleet (machine population)', text: 'Number of machines in use. No official register exists in most countries.' },
  { name: 'Manufacturer revenue or share', text: 'Sales of one manufacturer in a country. Never derived from trade statistics, which do not record the make of a machine.' },
]

function Section({ id, index, title, children }: { id: string; index: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-28 border-t border-line pt-10 first:border-t-0 first:pt-0">
      <p className="eyebrow text-accent-2">{String(index).padStart(2, '0')}</p>
      <h2 id={id} className="mt-2 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed text-ink-2">{children}</div>
    </section>
  )
}

const hs = (code: string) => (code.length === 4 ? code : `${code.slice(0, 4)}.${code.slice(4)}`)

export default function MarketDataMethodPage() {
  const sources = Object.entries(getMarketSources())
  const cfg = getProductGroups()
  const countries = marketCountries()
  const sample = countries.map((c) => getTrade(c)).find(Boolean)
  const log = [...getChangelog()].reverse()

  return (
    <>
      <Breadcrumbs items={[{ name: 'Market data: sources and method', path: MARKET_METHOD_PATH }]} />
      <PageHeader
        eyebrow="Market data"
        title="How the country market data is made"
        lead={
          <p>
            Country pages of MEK Parts carry trade statistics, construction and mining indicators and a register of large projects. This page
            states where each kind of figure comes from, how it is checked and what it cannot tell you.
          </p>
        }
        aside={
          <nav aria-label="On this page" className="border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
            <p className="eyebrow text-fog">On this page</p>
            <ol className="mt-4 divide-y divide-white/10 border-t border-white/10 text-sm">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-3 py-2 text-white/85 hover:text-accent-bright">
                    <span className="font-mono text-[0.7rem] text-accent-bright">{String(i + 1).padStart(2, '0')}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      <div className="bg-paper py-14 sm:py-16 lg:py-20">
        <Container width="4xl" className="space-y-14">
          <Section id="scope" index={1} title="What the market data covers">
            <p>
              For each covered country the data has three parts: imports and exports of construction machinery and parts from official trade
              statistics, yearly indicators of construction and mining activity, and researched findings such as large projects, import
              rules and Cat machines that a publication names for a site in the country.
            </p>
            <p>
              A country page gets a market analysis only when official statistics and enough cited material exist for it. Countries covered
              so far:
            </p>
            <LinkGrid cols={3} items={countries.map((c) => ({ href: href.country(c), label: countryName(c), meta: 'Market analysis' }))} />
          </Section>

          <Section id="measures" index={2} title="Six measures that are kept apart">
            <p>
              Figures about equipment markets are often mixed up. The pages name which of these six measures a number is, and do not convert
              one into another.
            </p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[30rem]">
                <caption className="sr-only">Measures of an equipment market and how they are treated</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[13rem]">
                      Measure
                    </th>
                    <th scope="col">What it is and how it is treated</th>
                  </tr>
                </thead>
                <tbody>
                  {MEASURES.map((m) => (
                    <tr key={m.name}>
                      <th scope="row" className="font-semibold text-ink">
                        {m.name}
                      </th>
                      <td className="text-ink-2">{m.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              No Caterpillar market share, Cat unit figure or Cat fleet size is calculated from general statistics. Where a page names a Cat
              machine at a site, a publication names that machine and that site.
            </p>
          </Section>

          <Section id="sources" index={3} title="Sources and licences">
            <p>Statistics are taken from the offices that produce them. The table gives each source with the terms under which it is reused.</p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[36rem]">
                <caption className="sr-only">Statistical sources of the market data with their reuse terms</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[15rem]">
                      Source
                    </th>
                    <th scope="col">Reuse terms</th>
                    <th scope="col" className="w-[8rem]">
                      Download offered
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map(([id, s]) => (
                    <tr key={id}>
                      <th scope="row" className="font-normal">
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="link font-semibold text-ink hover:text-accent-2">
                          {s.title}
                        </a>
                        <span className="mt-0.5 block text-sm text-muted">{s.publisher}</span>
                      </th>
                      <td className="text-ink-2">
                        {s.licence}{' '}
                        <a href={s.licenceUrl} target="_blank" rel="noopener noreferrer" className="link whitespace-nowrap text-ink hover:text-accent-2">
                          Terms
                        </a>
                      </td>
                      <td className="text-ink-2">{s.redistributable ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Researched findings come from ministries, state agencies, regulators, public procurement notices, operators’ reports and
              technical reports. News media are used only for a named, dated event, and the page then says who reported it. Wikipedia,
              forums, undated blogs and the free previews of commercial market reports are not used: a market size that appears only in such
              a preview counts as not available.
            </p>
          </Section>

          <Section id="codes" index={4} title="Product codes">
            <p>
              Trade is read by the codes of the Harmonized System (HS), the customs classification used worldwide. Each product group below
              is the sum of the six-digit subheadings listed for it. A heading is never added to its own subheadings, so no trade is counted
              twice.
            </p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[36rem]">
                <caption className="sr-only">Product groups of the trade data with their HS codes and definitions</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[14rem]">
                      Product group
                    </th>
                    <th scope="col">Codes and definition</th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.groups.map((g) => (
                    <tr key={g.id}>
                      <th scope="row" className="font-semibold text-ink">
                        {g.label}
                      </th>
                      <td className="text-ink-2">
                        <span className="block font-mono text-sm text-ink">{g.sumOf.map(hs).join(' + ')}</span>
                        <span className="mt-1 block">{g.definition}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {sample && (
              <details className="group border border-line bg-card">
                <summary className="cursor-pointer list-none px-5 py-3 text-base font-semibold text-ink-2 hover:text-accent-2">
                  All {cfg.products.length} subheadings with Eurostat’s descriptions
                </summary>
                <div className="overflow-x-auto border-t border-line">
                  <table className="table-spec min-w-[34rem]">
                    <caption className="sr-only">HS subheadings read for the trade data, with the description Eurostat gives</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="w-24">
                          Code
                        </th>
                        <th scope="col">Description (Eurostat)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cfg.products.map((p) => (
                        <tr key={p.code}>
                          <td className="font-mono text-sm text-ink">{hs(p.code)}</td>
                          <td className="text-[0.95rem] text-ink-2">{sample.labels[p.code] ?? p.label}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
            <p>
              Parts are understated by design. Heading 8431 holds parts that are suitable for use solely or principally with the machinery of
              headings 8425 to 8430. Engine parts have their own heading (8409), as have oil and air filters (8421), and those headings do
              not say which machine a part is for.
            </p>
          </Section>

          <Section id="quality" index={5} title="How figures are checked">
            <ul className="list-[square] space-y-2 pl-5 marker:text-accent">
              <li>
                <strong className="font-semibold text-ink">Imported statistics</strong> are read by script from the statistical office’s
                interface and stored with the dataset’s publication stamp, the retrieval date and the exact query. Three tests run on every
                import: a heading equals the sum of its subheadings, a subheading equals the sum of its eight-digit lines, and the world
                total equals the sum of all partner countries.
              </li>
              <li>
                <strong className="font-semibold text-ink">Missing is not zero.</strong> A year or code without an observation is stored as
                empty and shown as a dash.
              </li>
              <li>
                <strong className="font-semibold text-ink">Implausible counts are withheld.</strong> Trade statistics carry occasional
                reporting errors in the number of items. A count is shown only if the value per item is at least €1,000.
              </li>
              <li>
                <strong className="font-semibold text-ink">Researched findings</strong> are recorded with the passage of the source that
                supports them. In a second, independent pass every source is opened again and the statement is compared with it. A statement
                that cannot be confirmed at its source is removed.
              </li>
            </ul>
          </Section>

          <Section id="labels" index={6} title="Measured, provisional, planned">
            <p>Every researched figure carries one of four labels, so a plan is never read as a result:</p>
            <KindLegend kinds={['final', 'provisional', 'forecast', 'estimate']} className="flex-col" />
            <p>
              Statistics for the most recent years are revised by the offices that publish them. Each page states the publication date of the
              dataset it shows.
            </p>
          </Section>

          <Section id="updates" index={7} title="Updates and change log">
            <p>
              The site does not query a statistical office when a page is opened. Figures are imported, checked and published with the site,
              and each import that changes a published value adds a line to this log.
            </p>
            {log.length > 0 && (
              <div className="relative overflow-x-auto border border-line bg-card">
                <table className="table-spec min-w-[38rem] tabular-nums">
                  <caption className="sr-only">Change log of the imported market data</caption>
                  <thead>
                    <tr>
                      <th scope="col">Import</th>
                      <th scope="col">Dataset</th>
                      <th scope="col">Source data as of</th>
                      <th scope="col" className="text-right!">
                        Values added
                      </th>
                      <th scope="col" className="text-right!">
                        Revised
                      </th>
                      <th scope="col" className="text-right!">
                        Removed
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((e, i) => (
                      <tr key={i}>
                        <td className="whitespace-nowrap text-ink">{longDate(e.date)}</td>
                        <th scope="row" className="font-medium text-ink">
                          {e.dataset === 'trade' ? 'Trade' : e.dataset === 'trade-eu' ? 'Trade, EU Member States' : 'Indicators'}
                          {e.country ? `: ${countryName(e.country)}` : ''}
                          <span className="block text-sm font-normal text-muted">{e.change}</span>
                        </th>
                        <td className="whitespace-nowrap text-ink-2">{e.sourceUpdated ? longDate(e.sourceUpdated) : '–'}</td>
                        <td className="text-right! text-ink-2">{e.valuesAdded.toLocaleString('en-GB')}</td>
                        <td className="text-right! text-ink-2">{e.valuesRevised.toLocaleString('en-GB')}</td>
                        <td className="text-right! text-ink-2">{e.valuesRemoved.toLocaleString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          <Section id="limits" index={8} title="Limits">
            <ul className="list-[square] space-y-2 pl-5 marker:text-accent">
              <li>Trade values are not sales. Machines sold from stock in the country, rental fleets and local production do not appear.</li>
              <li>Customs codes do not separate new from used machines, machine sizes or manufacturers.</li>
              <li>
                For imports from another EU Member State, Eurostat records the country a shipment was dispatched from. It can differ from
                the country where the goods were made.
              </li>
              <li>
                Trade inside the EU is collected only from traders above a national threshold. The trade of smaller traders and of traders
                that did not report is added as an estimate.
              </li>
              <li>
                Imports are valued including freight and insurance to the border (CIF), exports without them (FOB). The same goods
                therefore show a slightly higher value as an import than as an export.
              </li>
              <li>
                A company can ask its statistical office to hide its trade at detailed level. That trade is then missing from the product
                code or partner country and remains in the country’s total.
              </li>
              <li>
                Group totals, shares, changes and ranks are calculated by MEK Parts from the published values. Eurostat is not responsible
                for them.
              </li>
              <li>
                A market analysis is not an offer. Whether MEK Parts can deliver a part to a country is confirmed in each quote and depends
                on EU sanctions and export-control law.
              </li>
            </ul>
          </Section>

          <Section id="reuse" index={9} title="Reuse and corrections">
            <p>
              Where the source’s terms allow it, the imported trade figures of a country can be downloaded as a CSV file that names its
              source. Researched text is not offered as a dataset.
            </p>
            {countries.length > 0 && (
              <ul className="list-[square] space-y-1 pl-5 marker:text-accent">
                {countries.map((c) => (
                  <li key={c}>
                    <a href={tradeCsvPath(c)} className="link text-ink hover:text-accent-2" download>
                      {countryName(c)}: trade in construction machinery and parts (CSV)
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p>
              Errors can be reported through the{' '}
              <Link href="/contact/" className="link text-ink hover:text-accent-2">
                contact page
              </Link>
              . Please name the page, the figure and, where possible, the source that shows the correct value.
            </p>
            <TrademarkNotice className="border-l-2 border-line-2 pl-4" />
          </Section>

          <div className="border-t border-line pt-10">
            <h2 className="eyebrow text-muted">Where to go next</h2>
            <div className="mt-4">
              <LinkGrid
                cols={2}
                items={[
                  { href: '/regions/', label: 'Regions and countries', meta: 'Regions' },
                  { href: kbHref.method, label: 'Sources and method of the equipment reference', meta: 'Reference' },
                  { href: '/machines/', label: 'Cat machines and model families', meta: 'Machines' },
                  { href: '/industries/', label: 'Industries', meta: 'Industries' },
                ]}
              />
            </div>
            <p className="mt-6 font-mono text-xs tracking-wide text-muted">
              Last reviewed: <time dateTime={REVIEWED}>{formatYearMonth(REVIEWED)}</time>
            </p>
          </div>
        </Container>
      </div>

      <CtaBand />
      <JsonLd data={graph(techArticleLd({ title: TITLE, description: DESCRIPTION, path: MARKET_METHOD_PATH, dateModified: REVIEWED }))} />
    </>
  )
}
