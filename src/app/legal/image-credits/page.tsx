import { LegalPage } from '@/components/legal'
import { site } from '@/config/site'
import { MACHINE_TYPES } from '@/lib/content/taxonomy'
import credits from '@/lib/image-credits.json'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Image Credits | MEK Parts',
  description: 'Sources and licences of the photos on this website, and which images are AI-generated illustrations.',
  path: '/legal/image-credits/',
})

type Credit = { kind: 'photo' | 'ai'; title?: string; author?: string; license?: string; licenseUrl?: string | null; source?: string; modified?: string }
const ALL = credits as Record<string, Credit>

export default function ImageCreditsPage() {
  const photos = Object.entries(ALL).filter(([, c]) => c.kind === 'photo')
  return (
    <LegalPage title="Image Credits" path="/legal/image-credits/" updated="24 November 2026">
      <h2>Photos of Cat machines</h2>
      <p>
        The machine photos are real photographs from Wikimedia Commons, published under the free licences named below. They
        were cropped and resized for this website. The photographers are not connected with MEK Parts, and the photos do
        not imply any endorsement.
      </p>
      <ul>
        {photos.map(([key, c]) => {
          const slug = key.split('/')[1]
          return (
            <li key={key}>
              <strong>{MACHINE_TYPES.find((m) => m.slug === slug)?.name ?? slug}:</strong> &ldquo;
              <a href={c.source} rel="noopener noreferrer">
                {c.title}
              </a>
              &rdquo; by {c.author || 'unknown author'},{' '}
              {c.licenseUrl ? (
                <a href={c.licenseUrl} rel="noopener noreferrer license">
                  {c.license}
                </a>
              ) : (
                c.license
              )}
              , {c.modified}.
            </li>
          )
        })}
      </ul>
      <h2>Cat logo</h2>
      <p>
        The Cat logo in the home page headline is drawn from the file &ldquo;
        <a href="https://commons.wikimedia.org/wiki/File:Caterpillar-shortened.svg" rel="noopener noreferrer">
          Caterpillar-shortened.svg
        </a>
        &rdquo; on Wikimedia Commons, marked as public domain artwork. CAT® and the Cat logo are trademarks of Caterpillar Inc.;
        their use identifies the brand of the genuine parts supplied and does not imply any affiliation or endorsement.
      </p>
      <h2>Portrait</h2>
      <p>The portrait of {site.contactPerson?.name} is a photograph provided by MEK Parts. All rights reserved.</p>
      <h2>AI-generated illustrations</h2>
      <p>
        All other images on this website (parts, industries, process and shipping scenes, and the machine types hydraulic mining shovels,
        underground mining equipment and pipelayers) are illustrations generated with artificial intelligence. They show
        typical scenes and components and do not depict a specific product, part number, customer or shipment.
      </p>
    </LegalPage>
  )
}
