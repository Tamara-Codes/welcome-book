import { useEffect, useState } from 'react'

/** Tiny path router for /app/*. No dependency; uses the History API. */
export function useAppPath(): string {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const onPop = () => setPath(currentPath())
    window.addEventListener('popstate', onPop)
    window.addEventListener('app:navigate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('app:navigate', onPop)
    }
  }, [])
  return path
}

/** Path inside the owner app, e.g. "" for /app, "new" for /app/new. */
function currentPath(): string {
  return window.location.pathname.replace(/^\/app\/?/, '').replace(/\/$/, '')
}

export function navigate(to: string) {
  const href = `/app${to ? `/${to}` : ''}`
  window.history.pushState(null, '', href)
  window.dispatchEvent(new Event('app:navigate'))
  window.scrollTo(0, 0)
}
