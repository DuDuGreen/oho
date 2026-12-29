import { useEffect, useState } from 'react'

export type RoutePath = '/' | '/about' | '/contact'

const BASE_PREFIX = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function withBase(path: RoutePath): string {
  return `${BASE_PREFIX}${path}`
}

export function assetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}${file.replace(/^\/+/, '')}`
}

export function normalizePath(pathname: string): RoutePath {
  let stripped = pathname
  if (BASE_PREFIX && (stripped === BASE_PREFIX || stripped.startsWith(`${BASE_PREFIX}/`))) {
    stripped = stripped.slice(BASE_PREFIX.length) || '/'
  }
  const cleaned = stripped.replace(/\/+$/, '') || '/'
  if (cleaned === '/about' || cleaned === '/contact') {
    return cleaned
  }
  return '/'
}

export function navigateTo(path: RoutePath, hash?: string) {
  const targetUrl = hash ? `${withBase(path)}#${hash}` : withBase(path)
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
