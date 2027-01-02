import { Suspense, lazy, useEffect, useState } from 'react'
import { islands, resolveFrom, type PropertyContent } from '../data/content'
import { api } from './api'
import { Shell, ErrorNote } from './Shell'
import { t } from './i18n'

const Guide = lazy(() => import('../Guide'))

/** /app/preview/<id> — the owner's draft rendered exactly like the guest guide. */
export function Preview({ id }: { id: string }) {
  const [content, setContent] = useState<PropertyContent | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    api
      .getProperty(id)
      .then((r) => {
        if (!islands[r.data.island]) throw new Error('unknown island')
        setContent(resolveFrom(r.slug, { ...r.data, ownerApp: true }))
      })
      .catch(() => setError(true))
  }, [id])

  if (error) return <Shell><ErrorNote text={t('notFound')} /></Shell>
  if (!content) return null
  return (
    <Suspense fallback={null}>
      <Guide content={{ ...content, demo: false }} />
    </Suspense>
  )
}
