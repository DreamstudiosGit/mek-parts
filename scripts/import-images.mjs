/**
 * Imports all site photos, crops them to 4:3 and stores optimised WebP files in public/images/<group>/<slug>.webp
 * (1200×900, served responsively by next/image). Also writes src/lib/image-credits.json (source + licence per image).
 *   node scripts/import-images.mjs
 *
 * Sources:
 *  - Real photos of Cat machines from Wikimedia Commons (free licences, see .research/commons/picked.json)
 *  - AI-generated illustrations (Higgsfield, Seedream 5.5) for parts, industries, process images and machine types
 *    without a usable real photo.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '..')
const HF = 'https://d8j0ntlcm91z4.cloudfront.net/user_3J3C5wr4I8tHHJj9uxhPjFq710V/'
const UA = { 'User-Agent': 'ImageSourcingScript/1.0 (static website build)' }

const AI = {
  machines: {
    'hydraulic-mining-shovels': 'hf_20261124_183824_1dde8d9a-bba8-4d48-88b2-15a9af260006',
    'underground-mining-equipment': 'hf_20261124_181808_3208bbee-cc60-43ba-a775-12e724ae8048',
    pipelayers: 'hf_20261124_181811_b604f90f-1ea7-4c9e-9c55-ae1509776a34',
  },
  categories: {
    'engine-parts': 'hf_20261124_181820_9a9491ab-d96d-48f0-83ec-985ecf6f0360',
    'fuel-system': 'hf_20261124_181825_e9094c26-4f49-4e20-aded-32788b709f9b',
    undercarriage: 'hf_20261124_181823_359f35b0-ef4e-4b48-bb5f-b1df094b0eb7',
    'ground-engaging-tools': 'hf_20261124_181820_e9bb08bc-b60c-4977-bf3a-d4355a5423e6',
    hydraulics: 'hf_20261124_181819_14f055f1-575c-45c0-a481-4ef353d04c02',
    drivetrain: 'hf_20261124_181823_3ea879f8-bb5f-42a5-8983-afd984160204',
    'filters-and-fluids': 'hf_20261124_181822_978c1480-2c98-4e96-a938-e631d221617a',
    'electrical-and-electronics': 'hf_20261124_181829_bf6de6f0-25e4-4aa9-aafb-12dd27c28057',
    'cab-and-operator-station': 'hf_20261124_181829_2da904fc-6e5c-4bbc-b0ac-6b07fb2edaab',
    'seals-gaskets-and-hardware': 'hf_20261124_181832_7a02f7a0-272f-40c3-bbbf-cf67d6b1ffa5',
    'hoses-and-couplings': 'hf_20261124_181833_32429d40-5402-40e0-9b68-80d0945f9e8f',
    'overhaul-kits': 'hf_20261124_181828_f7afa9ab-1b23-46e3-a3c6-1f0fd5a1a4cb',
    attachments: 'hf_20261124_181828_1ab3049f-4f8f-4a57-86fc-4a8816aa6d68',
    'structures-and-components': 'hf_20261124_181829_3d609ce0-a526-4116-a5e6-1e1f77e7c758',
  },
  industries: {
    mining: 'hf_20261124_181828_28297683-4756-4f82-a687-89cb5e80f3ee',
    'underground-mining': 'hf_20261124_181831_8e3586f8-d692-482c-8baa-ccb95968352b',
    construction: 'hf_20261124_181830_200d853b-a863-4090-99e7-71fbd9ef8553',
    'quarry-and-aggregates': 'hf_20261124_181830_c1034bdc-e576-421e-a424-6223c41853e7',
    'oil-and-gas': 'hf_20261124_181831_99d9b0f0-86a0-4f83-9b3a-811ca67098fe',
    'power-generation': 'hf_20261124_181842_7de5d22d-7df9-4d44-af7a-ca37ba701e43',
    marine: 'hf_20261124_181840_bdb48131-a3bb-4bd7-9cbb-b2313fa974cb',
    'paving-and-road-construction': 'hf_20261124_181840_aa796ac6-6e7a-416f-9afd-36f5a78f291b',
    forestry: 'hf_20261124_181837_88761cbd-0760-488f-a316-89cb494417b8',
    agriculture: 'hf_20261124_181839_e84aa024-3ad8-4052-a418-58d7b38bea21',
    'waste-and-recycling': 'hf_20261124_181841_c4d70c59-baab-495f-8205-a9b1d45ce54d',
    'ports-and-material-handling': 'hf_20261124_181837_da96b739-6169-4cf2-b523-88b62de3efd9',
  },
  trust: {
    'photo-request': 'hf_20261124_183228_d4f56989-8ca5-447e-8ea3-38550a020b00',
    inspection: 'hf_20261124_183227_62dbbc8a-9a55-4c84-8639-8f726677739d',
    packing: 'hf_20261124_183227_aab3d051-976a-40a8-a462-6eaa7c20b913',
    container: 'hf_20261124_183226_2c5f1c9a-f455-48b3-a0f7-7f9d01bb57ab',
  },
}

// author names that the Commons metadata does not give in a usable form
const AUTHOR_FIX = { compactors: 'Spielvogel' }
const picked = JSON.parse(readFileSync(join(ROOT, '.research', 'commons', 'picked.json'), 'utf8'))

const jobs = []
for (const [slug, p] of Object.entries(picked)) {
  jobs.push({
    group: 'machines', slug, url: p.thumb,
    credit: { kind: 'photo', title: p.title.replace(/^File:/, ''), author: AUTHOR_FIX[slug] ?? p.author, license: p.license, licenseUrl: p.licenseUrl, source: p.page, modified: 'cropped and resized' },
  })
}
for (const [group, map] of Object.entries(AI)) {
  for (const [slug, id] of Object.entries(map)) jobs.push({ group, slug, url: `${HF}${id}.png`, credit: { kind: 'ai' } })
}

const credits = {}
for (const job of jobs) {
  const dir = join(ROOT, 'public', 'images', job.group)
  mkdirSync(dir, { recursive: true })
  let buf
  for (let attempt = 0; ; attempt++) {
    await new Promise((r) => setTimeout(r, job.credit.kind === 'photo' ? 1500 + attempt * 4000 : 0))
    const res = await fetch(job.url, { headers: UA })
    buf = Buffer.from(await res.arrayBuffer())
    if (res.ok && (res.headers.get('content-type') ?? '').startsWith('image/')) break
    if (attempt > 4) throw new Error(`${job.group}/${job.slug}: HTTP ${res.status}`)
  }
  const out = join(dir, `${job.slug}.webp`)
  await sharp(buf).resize(1200, 900, { fit: 'cover', position: 'attention' }).webp({ quality: 76 }).toFile(out)
  credits[`${job.group}/${job.slug}`] = job.credit
  if (!existsSync(out)) throw new Error(`missing ${out}`)
}
writeFileSync(join(ROOT, 'src', 'lib', 'image-credits.json'), JSON.stringify(credits, null, 2) + '\n')
console.log(`${jobs.length} images written`)
