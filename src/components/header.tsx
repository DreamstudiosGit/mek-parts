import Link from 'next/link'
import { getCategories, getContinents, getEngines, getGuides, getIndustries, getMachineTypes } from '@/lib/content/load'
import { whatsappFor } from '@/lib/quote'
import { Logo } from './logo'
import { MobileMenu } from './mobile-menu'
import { NAV, type NavSection } from './nav-data'
import { NavItem } from './nav-item'
import { SearchDialog } from './search'
import { HeaderChrome } from './header-chrome'
import { HomeLink } from './home-link'
import { Container } from './ui'

/** Navigation filtered to pages that actually exist (content present). */
export function buildNav(): NavSection[] {
  const exists = {
    '/parts/': new Set(getCategories().map((x) => `/parts/${x.slug}/`)),
    '/engines/': new Set(getEngines().map((x) => `/engines/${x.slug}/`)),
    '/machines/': new Set(getMachineTypes().map((x) => `/machines/${x.slug}/`)),
    '/industries/': new Set(getIndustries().map((x) => `/industries/${x.slug}/`)),
    '/regions/': new Set(getContinents().map((x) => `/regions/${x.slug}/`)),
  } as Record<string, Set<string>>
  return NAV.map((s) => ({ ...s, links: exists[s.href] ? s.links.filter((l) => exists[s.href].has(l.href)) : s.links })).filter(
    (s) => s.href !== '/guides/' || getGuides().length > 0,
  )
}

export function Header() {
  const nav = buildNav()
  return (
    <HeaderChrome>
      <header className="header-bar border-b border-line bg-paper/92 backdrop-blur-md">
        <Container className="flex h-[4.5rem] items-center gap-4">
          <HomeLink className="mr-2 shrink-0" label="MEK Parts — home">
            <Logo className="logo-on-light" />
            <Logo dark className="logo-on-dark" />
          </HomeLink>
          <nav aria-label="Main" className="hidden flex-1 lg:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((s) => (
                <NavItem key={s.href} section={s} />
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <SearchDialog />
            <Link href="/request-a-quote/" className="btn btn-primary hidden md:inline-flex" data-umami-event="cta_quote_header">
              Request a quote
            </Link>
            <MobileMenu nav={nav} whatsapp={whatsappFor()} />
          </div>
        </Container>
      </header>
    </HeaderChrome>
  )
}
