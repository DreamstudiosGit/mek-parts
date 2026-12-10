import Link from 'next/link'
import { site } from '@/config/site'
import { getCategories, getEngines, getGuides, getIndustries } from '@/lib/content/load'
import { TrademarkNotice } from './content-blocks'
import { ArrowUpRight, Mail, WhatsAppIcon } from './icons'
import { Logo } from './logo'
import { Container } from './ui'
import { whatsappFor } from '@/lib/quote'

export function Footer() {
  const cols = [
    {
      title: 'Parts',
      links: getCategories()
        .slice(0, 8)
        .map((c) => ({ label: c.name, href: `/parts/${c.slug}/` })),
      all: '/parts/',
    },
    {
      title: 'Engines',
      links: getEngines()
        .filter((e) => ['c7-1', 'c9-3', 'c13', 'c15', 'c18', 'c32', 'c175', '3516'].includes(e.slug))
        .map((e) => ({ label: e.name, href: `/engines/${e.slug}/` })),
      all: '/engines/',
    },
    {
      title: 'Industries',
      links: getIndustries()
        .slice(0, 8)
        .map((i) => ({ label: i.name, href: `/industries/${i.slug}/` })),
      all: '/industries/',
    },
    {
      title: 'Company',
      links: [
        { label: 'About MEK Parts', href: '/about/' },
        { label: 'Request a quote', href: '/request-a-quote/' },
        { label: 'Contact', href: '/contact/' },
        { label: 'FAQ', href: '/faq/' },
        { label: 'Regions', href: '/regions/' },
      ],
    },
    {
      title: 'Reference',
      links: [
        { label: 'Part number register', href: '/part-numbers/' },
        { label: 'Serial number prefix lookup', href: '/serial-number-prefixes/' },
        { label: 'Model histories', href: '/machines/#model-histories' },
        ...(getGuides().length ? [{ label: 'Guides', href: '/guides/' }] : []),
        { label: 'Sources and method', href: '/data-sources/' },
      ],
    },
  ]

  return (
    <footer className="bg-night text-fog">
      <Container className="py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:gap-12">
          <div>
            <Logo dark />
            <p className="mt-6 max-w-sm leading-relaxed">
              Independent supplier of genuine Cat® parts, engines and components — sourced through an international network at a
              discount to dealer list prices. Based in Madeira, Portugal.
            </p>
            <a
              href={site.parent.url}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-3 border border-white/15 px-4 py-3 text-sm text-white transition-colors hover:border-white/40"
            >
              <span className="eyebrow text-accent-bright">Part of</span>
              <span className="font-semibold">{site.parent.legalName}</span>
              <span className="text-fog">since {site.parent.since}</span>
              <ArrowUpRight size={14} />
            </a>
            <div className="mt-4 flex flex-col items-start text-sm md:mt-6 md:gap-2">
              <a href={`mailto:${site.contact.email}`} className="tap flex items-center gap-2 hover:text-white">
                <Mail size={16} /> {site.contact.email}
              </a>
              <a
                href={whatsappFor()}
                target="_blank"
                rel="noopener noreferrer"
                className="tap flex items-center gap-2 hover:text-white"
                data-umami-event="whatsapp_click"
              >
                <WhatsAppIcon size={16} /> {site.contact.whatsappDisplay}
              </a>
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-8 xl:grid-cols-5">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="eyebrow text-white">{c.title}</p>
                <ul className="mt-2 text-sm md:mt-4 md:space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="tap-sm leading-snug hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  {c.all && (
                    <li>
                      <Link href={c.all} className="tap-sm font-semibold text-accent-bright hover:text-white">
                        All {c.title.toLowerCase()} →
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 border-t border-white/10 pt-8 lg:mt-14">
          <TrademarkNotice dark className="max-w-4xl" />
          <div className="mt-6 flex flex-col gap-4 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {site.legal.companyName ?? site.name}. All rights reserved.
            </p>
            <ul className="flex flex-wrap gap-x-5 md:gap-y-2">
              <li>
                <Link href="/legal/imprint/" className="tap-sm hover:text-white">
                  Imprint
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy/" className="tap-sm hover:text-white">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy/#cookies" className="tap-sm hover:text-white">
                  Cookies
                </Link>
              </li>
              <li>
                <Link href="/legal/terms/" className="tap-sm hover:text-white">
                  Terms of use
                </Link>
              </li>
              <li>
                <Link href="/legal/trademarks/" className="tap-sm hover:text-white">
                  Trademark notice
                </Link>
              </li>
              <li>
                <Link href="/legal/image-credits/" className="tap-sm hover:text-white">
                  Image credits
                </Link>
              </li>
              <li>
                <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer" className="tap-sm hover:text-white">
                  Livro de Reclamações
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </footer>
  )
}
