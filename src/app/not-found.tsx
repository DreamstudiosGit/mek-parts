import Link from 'next/link'
import { QuoteButtons } from '@/components/cta'
import { Container } from '@/components/ui'

export const metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <section className="bg-blueprint text-white">
      <Container className="grid min-h-[65vh] content-center py-20">
        <p className="font-mono text-sm text-accent-bright">ERR 404 · PART NOT FOUND</p>
        <h1 className="mt-5 max-w-3xl text-display-lg leading-[0.98] font-bold">This page doesn&apos;t exist — the part you need probably does.</h1>
        <p className="mt-6 max-w-xl text-lg text-white/80">
          Search by part number, model or engine with <kbd className="rounded-[2px] border border-white/25 px-1.5 font-mono text-sm">Ctrl K</kbd>,
          browse the{' '}
          <Link href="/parts/" className="link">
            part categories
          </Link>
          , or send your request directly.
        </p>
        <QuoteButtons dark className="mt-10" />
      </Container>
    </section>
  )
}
