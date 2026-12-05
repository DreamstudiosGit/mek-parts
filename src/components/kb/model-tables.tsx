import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import { KEY_FIGURES, SPEC_GROUPS, type Model } from '@/lib/content/kb-schema'
import { exists, href } from '@/lib/content/load'
import type { Source } from '@/lib/content/schema'
import { Empty, ScrollBox } from './model-bits'
import { PrefixChip } from './shared'

/* ------------------------------------------------------------ spec groups */

type SpecRow = { label: string; value: string; appliesTo: string | null; source: Source }

/** Key figures merged into their spec group, groups in SPEC_GROUPS order; key figures first within a group. */
export function specGroups(m: Model): { key: string; label: string; rows: SpecRow[] }[] {
  return SPEC_GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    rows: [
      ...KEY_FIGURES.filter((k) => k.group === g.key).flatMap((k) =>
        m.keyFigures.filter((x) => x.key === k.key).map((x) => ({ label: k.label, value: x.value, appliesTo: x.appliesTo, source: x.source })),
      ),
      ...m.specs.filter((s) => s.group === g.key),
    ],
  })).filter((g) => g.rows.length > 0)
}

/**
 * Every source of a model page in the order it is cited on screen: production, engines,
 * specifications, variants, changes, serial prefixes, parts. Same set as modelSources().
 */
export function modelRenderSources(m: Model): Source[] {
  return [
    ...m.production.sources,
    ...m.engines.map((e) => e.source),
    ...specGroups(m).flatMap((g) => g.rows.map((r) => r.source)),
    ...m.variants.map((v) => v.source),
    ...m.changes.map((c) => c.source),
    ...m.serialPrefixes.map((p) => p.source),
    ...m.parts.flatMap((p) => [p.source, ...p.supersession.map((s) => s.source)]),
  ]
}

function Configuration({ text }: { text: string | null }) {
  if (!text) return null
  return <span className="mt-0.5 block text-xs leading-snug font-normal text-muted">{text}</span>
}

export function ModelSpecs({ model: m, cite }: { model: Model; cite: Citations }) {
  const groups = specGroups(m)
  return (
    <ScrollBox label={`Cat ${m.designation} specifications, scrollable`}>
      <table className="table-spec min-w-[30rem]">
        <caption className="sr-only">Cat {m.designation} specifications by group, each with its source</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[42%]">
              Specification
            </th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.key}>
            <tr>
              <th scope="rowgroup" colSpan={2} className="bg-paper font-display text-base font-bold text-ink">
                {g.label}
              </th>
            </tr>
            {g.rows.map((r, i) => (
              <tr key={`${r.label}-${i}`}>
                <th scope="row" className="font-mono text-xs font-medium tracking-wide text-muted uppercase">
                  {r.label}
                </th>
                <td className="font-medium text-ink">
                  {r.value}
                  <Cite n={cite.n(r.source)} />
                  <Configuration text={r.appliesTo} />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </ScrollBox>
  )
}

/* ---------------------------------------------------------------- engines */

export function ModelEngines({ model: m, cite }: { model: Model; cite: Citations }) {
  return (
    <ScrollBox label={`Engines of the Cat ${m.designation}, scrollable`}>
      <table className="table-spec min-w-[44rem]">
        <caption className="sr-only">Engines fitted to the Cat {m.designation}, with power, displacement and emission standard</caption>
        <thead>
          <tr>
            <th scope="col">Engine</th>
            <th scope="col">Power</th>
            <th scope="col">Displacement</th>
            <th scope="col">Emission standard</th>
            <th scope="col">Applies to</th>
          </tr>
        </thead>
        <tbody>
          {m.engines.map((e, i) => (
            <tr key={i}>
              <th scope="row" className="font-medium text-ink">
                {e.engineSlug && exists.engine(e.engineSlug) ? (
                  <Link href={href.engine(e.engineSlug)} className="link">
                    {e.name}
                  </Link>
                ) : (
                  e.name
                )}
                <Cite n={cite.n(e.source)} />
              </th>
              <td className="text-ink-2">{e.power ?? <Empty />}</td>
              <td className="font-mono text-sm text-ink-2">{e.displacement ?? <Empty />}</td>
              <td className="text-ink-2">{e.emissions ?? <Empty label="Not stated in the source" />}</td>
              <td className="text-ink-2">{e.appliesTo ?? <Empty label="No configuration named" />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  )
}

/* -------------------------------------------------------- serial prefixes */

export function ModelPrefixTable({ model: m, cite }: { model: Model; cite: Citations }) {
  return (
    <ScrollBox label={`Serial number prefixes of the Cat ${m.designation}, scrollable`}>
      <table className="table-spec min-w-[36rem]">
        <caption className="sr-only">Documented serial number prefixes of the Cat {m.designation}</caption>
        <thead>
          <tr>
            <th scope="col">Prefix</th>
            <th scope="col">Variant</th>
            <th scope="col">Engine</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          {m.serialPrefixes.map((p, i) => (
            <tr key={`${p.prefix}-${i}`}>
              <th scope="row" className="whitespace-nowrap">
                <PrefixChip prefix={p.prefix} />
                <Cite n={cite.n(p.source)} />
              </th>
              <td className="text-ink">{p.appliesTo}</td>
              <td className="text-ink-2">{p.engine ?? <Empty />}</td>
              <td className="text-sm text-muted">{p.note ?? <Empty />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  )
}

/* ------------------------------------------------------- variants, changes */

export function ModelVariants({ model: m, cite }: { model: Model; cite: Citations }) {
  return (
    <ul className="cellgrid grid sm:grid-cols-2">
      {m.variants.map((v) => (
        <li key={v.name} className="bg-card p-5">
          <h3 className="font-mono text-base font-semibold text-ink">{v.name}</h3>
          {v.region && <p className="mt-1 font-mono text-[0.7rem] tracking-wide text-muted uppercase">{v.region}</p>}
          <p className="mt-2 leading-relaxed text-ink-2">
            {v.text}
            <Cite n={cite.n(v.source)} />
          </p>
        </li>
      ))}
    </ul>
  )
}

export function ModelChanges({ model: m, cite }: { model: Model; cite: Citations }) {
  return (
    <ol className="cellgrid grid sm:grid-cols-2">
      {m.changes.map((c, i) => (
        <li key={c.title} className="bg-card p-5">
          <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
          <h3 className="mt-2 font-display text-lg font-bold text-ink">{c.title}</h3>
          <p className="mt-1.5 leading-relaxed text-muted">
            {c.text}
            <Cite n={cite.n(c.source)} />
          </p>
        </li>
      ))}
    </ol>
  )
}
