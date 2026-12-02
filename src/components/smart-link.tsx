import Link from 'next/link'
import type { ComponentProps } from 'react'
import { isLiveHref } from '@/lib/routes'

/** Server-side link that degrades to plain text when the target page is not generated. */
export function SmartLink({ href, className, children, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  if (!isLiveHref(href)) return <span className={className}>{children}</span>
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  )
}
