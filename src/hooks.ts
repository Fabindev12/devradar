import { useState, useEffect, useRef } from 'react'
import { cached, lookup, LookupError, sampleFor, initialLogin, loginFrom } from './github'
import type { Result } from './github'

type State = { login: string; data?: Result; error?: string; loading: boolean }
function start(login: string): State {
  const hit = cached(login)
  return { login, data: hit || sampleFor(login), loading: !!login && !hit }
}
export function useProfile(login: string) {
  const [state, setState] = useState(() => start(login))
  const [retry, setRetry] = useState(0)
  const lastRetry = useRef(retry)
  useEffect(() => {
    if (!login) return
    const controller = new AbortController()
    const { signal } = controller
    setState({ ...start(login), loading: true })
    const force = retry !== lastRetry.current
    lastRetry.current = retry
    lookup(login, signal, force)
      .then((data) => {
        if (!signal.aborted) setState({ login, data, loading: false })
      })
      .catch((e) => {
        if (signal.aborted) return
        const error =
          e instanceof LookupError
            ? e.message
            : 'Não consegui acessar o GitHub. Verifique sua conexão e tente outra vez.'
        setState({ login, error, data: cached(login) ?? sampleFor(login), loading: false })
      })
    return () => controller.abort()
  }, [login, retry])
  return {
    ...(state.login === login ? state : start(login)),
    refresh: () => setRetry((value) => value + 1),
  }
}

export type Page = 'explorar' | 'comparar' | 'salvos'
export type Route = { page: Page; login: string; other: string }
function readRoute(): Route {
  const query = new URLSearchParams(location.search)
  const login = loginFrom(query.get('perfil') ?? '') || initialLogin
  const other = loginFrom(query.get('comparar') ?? '')
  return {
    page: query.has('salvos') ? 'salvos' : query.has('comparar') ? 'comparar' : 'explorar',
    login,
    other: login === other ? '' : other,
  }
}
export function linkTo({ login, page, other }: Route) {
  const url = new URL(location.pathname, location.origin)
  url.searchParams.set('perfil', login)
  if (page === 'comparar') url.searchParams.set('comparar', other)
  if (page === 'salvos') url.searchParams.set('salvos', '1')
  return url.href
}
export function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const pop = () => setRoute(readRoute())
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    document.title =
      (route.page === 'salvos'
        ? 'Perfis salvos'
        : route.page === 'comparar'
          ? 'Comparar perfis'
          : '@' + route.login) + ' • DevRadar'
  }, [route])
  function navigate(changes: Partial<Route>) {
    const next = { ...route, ...changes }
    if (next.login === next.other) next.other = ''
    if (location.href !== linkTo(next)) history.pushState({}, '', linkTo(next))
    setRoute(next)
    window.scrollTo(0, 0)
  }
  return { route, navigate }
}
export function useLocal<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [key, value])
  return [value, setValue, failed] as const
}
