/**
 * Publish a bundled property file as a cached guide file on Vercel Blob.
 *
 *   BLOB_READ_WRITE_TOKEN=... npm run guide:publish -- <slug> [--as <publicSlug>] [--paused] [--dry]
 *
 * Examples:
 *   npm run guide:publish -- mila --as test-mila   # test guide at /test-mila
 *   npm run guide:publish -- mila --dry            # print the JSON, upload nothing
 *
 * Used for milestone 1 testing and, later, to import an existing owner's file
 * into the owner app (then set `cloud: true` on that file).
 */
import { properties } from '../src/data/content'
import { pauseGuide, publishGuide } from '../api/_lib/publish'

const args = process.argv.slice(2)
const source = args.find((a) => !a.startsWith('--'))
const asIndex = args.indexOf('--as')
const target = asIndex >= 0 ? args[asIndex + 1] : source
const paused = args.includes('--paused')
const dry = args.includes('--dry')

if (!source || !target) {
  console.error('Usage: npm run guide:publish -- <slug> [--as <publicSlug>] [--paused] [--dry]')
  process.exit(1)
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(target)) {
  console.error(`"${target}" is not a valid slug (lowercase letters, digits and dashes).`)
  process.exit(1)
}
const property = properties[source]
if (!paused && !property) {
  console.error(`No bundled property "${source}". Known: ${Object.keys(properties).join(', ')}`)
  process.exit(1)
}

// Published guides are always public: drop the file-only flags.
const { published: _published, cloud: _cloud, ...data } = property ?? ({} as never)

if (dry) {
  console.log(JSON.stringify({ v: 1, slug: target, status: paused ? 'paused' : 'live', property: paused ? undefined : data }, null, 2))
} else if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('BLOB_READ_WRITE_TOKEN is not set. Copy it from Vercel → Storage → your Blob store.')
  process.exit(1)
} else {
  const url = paused ? await pauseGuide(target) : await publishGuide(target, data)
  console.log(`${paused ? 'Paused' : 'Published'} /${target} → ${url}`)
}
