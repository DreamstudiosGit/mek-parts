import { site } from '@/config/site'
import { Check } from './icons'

/**
 * "Online catalogue vs. individual sourcing" — describes the MEK Parts model without naming or judging competitors.
 * Only statements from docs/research-brief.md §1 and how the request process works.
 */
const ROWS: [string, string][] = [
  ['Choose from the items a shop lists', 'Individual research for the part you need, including hard-to-find and older parts'],
  ['Search only works with the right product name or number', 'Identification from the part number, the serial number prefix or a photo of the part'],
  ['Fixed list price per item', 'Genuine Cat parts quoted at a discount to dealer list prices'],
  ['Checkout form and cart', 'Request by quote form, WhatsApp or e-mail — complete parts lists welcome'],
  ['Standard shipping options', 'Shipping mode, Incoterm and lead time agreed per quote, worldwide within EU export rules'],
]

export function SourcingComparison() {
  return (
    <div>
      <div className="reveal relative overflow-x-auto border border-line bg-card">
        <table className="table-spec min-w-[36rem]">
          <thead>
            <tr>
              <th scope="col" className="w-1/2">
                Typical online parts catalogue
              </th>
              <th scope="col" className="w-1/2 !text-ink">
                {site.name}: individual sourcing
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([a, b]) => (
              <tr key={a}>
                <td className="text-muted">{a}</td>
                <td>
                  <span className="flex gap-2.5 text-ink">
                    <Check size={17} className="mt-0.5 shrink-0 text-accent" />
                    {b}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        A general comparison of two ways of buying parts, not a statement about any particular company. MEK Parts is an independent supplier and is
        not affiliated with, authorized or endorsed by Caterpillar Inc.
      </p>
    </div>
  )
}
