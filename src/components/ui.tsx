import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { ArrowRight } from './icons'
import { Spotlight } from './spotlight'

export function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(' ')
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export function Section({
  id,
  className,
  children,
  tone = 'paper',
  labelledBy,
}: {
  id?: string
  className?: string
  children: ReactNode
  tone?: 'paper' | 'paper-2' | 'dark' | 'card'
  labelledBy?: string
}) {
  const tones = {
    paper: 'bg-paper text-ink',
    'paper-2': 'bg-paper-2 text-ink',
    card: 'bg-card text-ink',
    dark: 'bg-blueprint text-white',
  }
  return (
    <section id={id} aria-labelledby={labelledBy} className={cx('py-16 sm:py-20 lg:py-24', tones[tone], className)}>
      {children}
    </section>
  )
}

/** Numbered drawing-style eyebrow: "01 — Parts" */
export function Eyebrow({ index, children, dark, className }: { index?: string; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <p className={cx('eyebrow flex items-center gap-3', dark ? 'text-fog' : 'text-muted', className)}>
      {index && <span className={dark ? 'text-accent-bright' : 'text-accent-2'}>{index}</span>}
      {index && <span aria-hidden className={cx('eb-line h-px w-8', dark ? 'bg-white/25' : 'bg-line-2')} />}
      <span>{children}</span>
    </p>
  )
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  lead,
  id,
  dark,
  action,
  className,
}: {
  index?: string
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  id?: string
  dark?: boolean
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('reveal-group mb-10 flex flex-col gap-6 sm:mb-12 lg:flex-row lg:items-end lg:justify-between', className)}>
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow index={index} dark={dark} className="ri">{eyebrow}</Eyebrow>}
        <h2 id={id} style={{ ['--i' as string]: 1 }} className={cx('ri mt-4 text-display-md font-bold leading-[1.02]', dark ? 'text-white' : 'text-ink')}>
          {title}
        </h2>
        {lead && <p style={{ ['--i' as string]: 2 }} className={cx('ri mt-4 max-w-2xl text-lg leading-relaxed', dark ? 'text-fog' : 'text-muted')}>{lead}</p>}
      </div>
      {action && <div style={{ ['--i' as string]: 3 }} className="ri shrink-0">{action}</div>}
    </div>
  )
}

export function TextLink({ href, children, className, dark }: { href: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      className={cx(
        'group inline-flex items-center gap-2 font-semibold',
        dark ? 'text-white hover:text-accent-bright' : 'text-ink hover:text-accent-2',
        className,
      )}
    >
      <span className="link">{children}</span>
      <ArrowRight size={16} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  )
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-card px-3 py-1 font-mono text-[0.72rem] tracking-wide text-ink-2',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Card that links somewhere, with drawing corner marks. */
export function LinkCard({
  href,
  title,
  meta,
  children,
  className,
  ...rest
}: { href: string; title: ReactNode; meta?: ReactNode; children?: ReactNode; className?: string } & Omit<
  ComponentProps<typeof Link>,
  'href' | 'title'
>) {
  return (
    <Link
      href={href}
      className={cx(
        'crop brand-corner group flex h-full flex-col border border-line bg-card p-5 transition-colors duration-300 hover:border-navy hover:[--crop-color:var(--color-amber)] sm:p-6',
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="corner" />
      {meta && <span className="eyebrow text-muted">{meta}</span>}
      <span className="mt-2 flex items-start justify-between gap-4">
        <span className="font-display text-xl leading-tight font-bold text-ink">{title}</span>
        <ArrowRight
          size={18}
          aria-hidden
          className="mt-1 shrink-0 text-line-2 transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent-2"
        />
      </span>
      {children && <span className="mt-3 text-[0.95rem] leading-relaxed text-muted">{children}</span>}
    </Link>
  )
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
  aside,
}: {
  eyebrow: ReactNode
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
  aside?: ReactNode
}) {
  return (
    <header className="bg-blueprint relative isolate overflow-hidden text-white">
      <Spotlight />
      <Container className="relative grid gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)] lg:items-end lg:py-20">
        <div className="stagger">
          <p className="eyebrow text-fog">{eyebrow}</p>
          <h1 className="mt-5 text-display-lg leading-[0.98] font-bold">{title}</h1>
          {lead && <div className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{lead}</div>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className="animate-fade [animation-delay:0.3s]">{aside}</div>}
      </Container>
    </header>
  )
}
