import React, { Suspense, lazy, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { PropertyNotFound } from './views/PropertyNotFound.tsx'
import { GuidePaused } from './views/GuidePaused.tsx'
import {
  DEFAULT_PROPERTY_SLUG,
  islands,
  properties,
  resolveFrom,
  slugFromPath,
  type Property,
} from './data/content.ts'
import { loadPublishedGuide, type GuideLoad } from './guideData.ts'
import './index.css'
import { initAnalytics } from './lib/analytics.ts'

initAnalytics()

// Lazy-loaded so the three audiences never download each other's code:
//   • owners on "/" get the landing chunk only
//   • guests on "/<slug>" get the guide chunk only
//   • an owner curating their guide on "/pick/<slug>" gets the picker chunk only
const Landing = lazy(() => import('./landing/Landing.tsx'))
const Guide = lazy(() => import('./Guide.tsx'))
const Picker = lazy(() => import('./picker/Picker.tsx').then((m) => ({ default: m.Picker })))
const OwnerApp = lazy(() => import('./ownerApp/OwnerApp.tsx'))
const Admin = lazy(() => import('./admin/Admin.tsx'))
const LegalPage = lazy(() => import('./legal/LegalPage.tsx'))

// Multi-tenant routing from the URL path:
//   /              → owner-facing landing / demo page
//   /<slug>        → that property's guest guide  (e.g. /mila)
//   /pick/<slug>   → owner's content picker for that property
//   /app/*         → self-serve owner app (sign in, build, pay)
//   /admin         → admin: owner list, payments, printed cards
//   /privatnost, /uvjeti → privacy policy and terms of use (Croatian)
//   /<unknown>     → published guide from the cache (see guideData.ts), else not-found
const segments = window.location.pathname.split('/').filter(Boolean).map((s) => s.toLowerCase())
const isPicker = segments[0] === 'pick'
const slug = isPicker ? (segments[1] ?? DEFAULT_PROPERTY_SLUG) : slugFromPath(window.location.pathname)

/** Render a property (bundled or published) as a guest guide. */
function renderGuide(guideSlug: string, property: Property): JSX.Element {
  if (!islands[property.island]) return <PropertyNotFound slug={guideSlug} />
  return <Guide content={resolveFrom(guideSlug, property)} />
}

/**
 * A guide that isn't (only) a bundled file: fetch its published copy from the
 * CDN. Falls back to the bundled file when one exists (`cloud: true` guides),
 * so a cache outage never takes a migrated guide down.
 */
function PublishedGuide({ slug: guideSlug, backup }: { slug: string; backup?: Property }) {
  const [load, setLoad] = useState<GuideLoad | null>(null)
  useEffect(() => {
    let alive = true
    loadPublishedGuide(guideSlug).then((result) => alive && setLoad(result))
    return () => {
      alive = false
    }
  }, [guideSlug])

  if (!load) return null // brief blank while the small JSON file loads
  if (load.kind === 'live') return renderGuide(guideSlug, load.property)
  if (load.kind === 'paused') return <GuidePaused />
  if (backup && backup.published !== false) return renderGuide(guideSlug, backup)
  return <PropertyNotFound slug={guideSlug} />
}

const LEGAL_ROUTES: Record<string, 'privacy' | 'terms'> = { privatnost: 'privacy', uvjeti: 'terms' }
const legalRoute = segments.length === 1 ? LEGAL_ROUTES[segments[0]] : undefined

let tree: JSX.Element
if (legalRoute) {
  tree = <LegalPage which={legalRoute} />
} else if (segments[0] === 'app') {
  tree = <OwnerApp />
} else if (segments[0] === 'admin') {
  tree = <Admin />
} else if (isPicker) {
  const property = properties[slug]
  const island = property ? islands[property.island] : undefined
  tree =
    property && island ? (
      <Picker slug={slug} property={property} island={island} />
    ) : (
      <PropertyNotFound slug={slug} />
    )
} else if (!slug) {
  tree = <Landing />
} else {
  const bundled = properties[slug]
  if (bundled && !bundled.cloud) {
    // Today's guides: rendered straight from their file, no network request.
    // A property with `published: false` stays offline on the guest route even
    // though its /pick/<slug> picker already works — see Property.published.
    tree = bundled.published !== false ? renderGuide(slug, bundled) : <PropertyNotFound slug={slug} />
  } else {
    tree = <PublishedGuide slug={slug} backup={bundled} />
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Suspense fallback={null}>{tree}</Suspense>
  </React.StrictMode>,
)
