import { useEffect, useState } from 'react'

export type RoutePath = '/' | '/about' | '/contact'

export function normalizePath(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/'
  if (cleaned === '/about' || cleaned === '/contact') {
    return cleaned
  }
  return '/'
}

export function navigateTo(path: RoutePath, hash?: string) {
  const targetUrl = hash ? `${path}#${hash}` : path
  const currentPath = normalizePath(window.location.pathname)

  if (currentPath !== path) {
    window.history.pushState({}, '', targetUrl)
    window.dispatchEvent(new Event('oho:navigate'))
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    return
  }

  if (hash) {
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export function useRoute(): RoutePath {
  const [path, setPath] = useState<RoutePath>(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', sync)
    window.addEventListener('oho:navigate', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('oho:navigate', sync)
    }
  }, [])

  return path
}
