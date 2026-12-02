import type { ReactNode } from 'react'
import { TODO } from '@/config/site'
import { Breadcrumbs } from './content-blocks'
import { Container } from './ui'

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  return (
    <>
      <Breadcrumbs items={[{ name: title, path }]} />
      <article className="bg-paper py-14 sm:py-16">
        <Container className="max-w-3xl">
          <p className="eyebrow text-muted">Legal</p>
          <h1 className="mt-4 text-display-md leading-tight font-bold text-ink">{title}</h1>
          <p className="mt-3 text-sm text-muted">Last updated: {updated}</p>
          <div className="prose-mek mt-10 [&_h2]:mt-12 [&_h2]:text-2xl [&_h3]:text-lg">{children}</div>
        </Container>
      </article>
    </>
  )
}

/** Renders a config value, or a visible placeholder when it still has to be completed. */
export function V({ v }: { v: string | null | undefined }) {
  if (v) return <>{v}</>
  return <mark className="bg-accent-soft px-1 text-accent-2">{TODO}</mark>
}
