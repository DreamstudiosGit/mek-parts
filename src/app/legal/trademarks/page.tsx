import { LegalPage } from '@/components/legal'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Trademark Notice | MEK Parts',
  description: 'MEK Parts is an independent supplier of genuine Cat® parts and is not affiliated with Caterpillar Inc. How trademarks are used on this website.',
  path: '/legal/trademarks/',
})

export default function TrademarksPage() {
  return (
    <LegalPage title="Trademark Notice" path="/legal/trademarks/" updated="24 November 2026">
      <p>
        <strong>
          MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc.
        </strong>
      </p>
      <p>
        CAT®, CATERPILLAR®, LET&apos;S DO THE WORK®, their respective logos, &ldquo;Caterpillar Corporate Yellow&rdquo;, the
        &ldquo;Power Edge&rdquo; and Cat &ldquo;Modern Hex&rdquo; trade dress, as well as corporate and product identity used
        herein, are trademarks of Caterpillar Inc. and may not be used without permission.
      </p>
      <h2>How this website uses them</h2>
      <ul>
        <li>Manufacturer names, model designations and part numbers are used only to identify the products the parts belong to.</li>
        <li>
          Caterpillar logos and trade dress are not used as a mark of MEK Parts. The Cat logo appears in the home page headline
          only to identify the brand of the genuine parts MEK Parts supplies, and on photographed Cat machines (third-party
          photos, see <a href="/legal/image-credits/">image credits</a>). No dealer insignia are used.
        </li>
        <li>MEK Parts does not present itself as a Cat dealer, distributor or service partner.</li>
        <li>
          MEK Parts supplies genuine Cat parts only. They are sourced through an international network; MEK Parts states the
          part number of every item in its quotes.
        </li>
      </ul>
      <p>All other trademarks mentioned on this website are the property of their respective owners.</p>
    </LegalPage>
  )
}
