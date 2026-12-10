import { useEffect, useState } from 'react'
import { normalizePath } from './routes.js'

// Hash routing: the page is chosen by the part of the URL after "#", e.g. index.html#/explorer.
// The browser never asks the server for it, so it works on GitHub Pages.
function currentPath() {
  if (typeof window === 'undefined') return '/'
  const hash = window.location.hash.replace(/^#/, '')
  return hash.startsWith('/') ? normalizePath(hash) : '/'
}

export function useHashRoute() {
  const [path, setPath] = useState(currentPath)

  useEffect(() => {
    const onChange = () => {
      setPath(currentPath())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return path
}