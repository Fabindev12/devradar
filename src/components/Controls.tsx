import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowRight,
  Bookmark,
  Compass,
  GitCompareArrows,
  History,
  LoaderCircle,
  Moon,
  Search,
  Sun,
  X,
  ArrowUpRight,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'
import { loginFrom } from '../github'
import type { User } from '../github'
import type { Page } from '../hooks'

const tabs = [
  { id: 'explorar', name: 'Explorar', Icon: Compass },
  { id: 'comparar', name: 'Comparar', Icon: GitCompareArrows },
  { id: 'salvos', name: 'Salvos', Icon: Bookmark },
] as const

export function Header({
  page,
  go,
  dark,
  toggle,
}: {
  page: Page
  go: (page: Page) => void
  dark: boolean
  toggle: () => void
}) {
  const theme = dark ? 'Usar tema claro' : 'Usar tema escuro'
  return (
    <header>
      <div className="wrap top">
        <a href="./" className="brand flex items-center">
          <img src="/radar.svg" width="37" height="37" alt="" />
          DevRadar
        </a>
        <nav className="flex" aria-label="Principal">
          {tabs.map(({ name, id, Icon }) => (
            <button key={id} onClick={() => go(id)} aria-current={page === id ? 'page' : undefined}>
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>
        <div className="tools flex items-center">
          <button className="square" title={theme} aria-label={theme} onClick={toggle}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <span />
          <a
            className="flex items-center gap-2"
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir GitHub"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="23" height="23" aria-hidden="true">
              <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.72-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.09-.73.09-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.46-1.33-5.46-5.94 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.13 3.18.77.84 1.23 1.91 1.23 3.22 0 4.62-2.81 5.63-5.48 5.93.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z" />
            </svg>
            <b>GitHub</b>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </header>
  )
}
export type Identity = Pick<User, 'login' | 'name' | 'avatar_url'>
export function Avatar({ user }: { user: Identity }) {
  const [broken, setBroken] = useState('')
  return (
    <div className="avatar shrink-0">
      {broken === user.avatar_url ? (
        <span>{(user.name || user.login).slice(0, 1).toUpperCase()}</span>
      ) : (
        <img
          src={user.avatar_url}
          referrerPolicy="no-referrer"
          alt=""
          onError={() => setBroken(user.avatar_url)}
        />
      )}
    </div>
  )
}
export function SearchBox({
  onSearch,
  recents = [],
  clear,
  placeholder = 'Buscar usuário do GitHub',
  button = 'Buscar',
  exclude = '',
  shortcut = false,
}: {
  onSearch: (login: string) => void
  recents?: string[]
  clear?: () => void
  placeholder?: string
  button?: string
  exclude?: string
  shortcut?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [focused, setFocus] = useState(false)
  useEffect(() => {
    if (!shortcut) return
    function focus(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !(e.target instanceof HTMLInputElement) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        ref.current?.focus()
      }
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [shortcut])
  function submit(value: string) {
    const login = loginFrom(value)
    if (!login || login === exclude) {
      setError(
        login
          ? 'Escolha outro usuário para comparar.'
          : 'Digite um usuário, como @diego3g, ou cole o link do perfil.',
      )
      ref.current?.focus()
      return
    }
    setText('')
    setError('')
    setFocus(false)
    ref.current?.blur()
    onSearch(login)
  }
  return (
    <div
      className="search-container relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setFocus(false)
          ref.current?.blur()
        }
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
        className="search flex items-center"
      >
        <Search size={22} className="shrink-0" />
        <input
          ref={ref}
          autoComplete="off"
          spellCheck="false"
          autoCapitalize="none"
          value={text}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
          onFocus={() => setFocus(true)}
        />
        {text ? (
          <button
            type="button"
            className="square"
            aria-label="Limpar busca"
            onClick={() => {
              setText('')
              setError('')
              ref.current?.focus()
            }}
          >
            <X size={18} />
          </button>
        ) : (
          shortcut && <kbd>/</kbd>
        )}
        <button type="submit" className="primary">
          {button}
          <ArrowRight size={18} />
        </button>
      </form>
      {error && (
        <p className="validation" role="alert">
          {error}
        </p>
      )}
      {focused && !text && !error && recents.length > 0 && (
        <div className="recents panel">
          <div className="flex items-center justify-between">
            <b>Buscas recentes</b>
            <button onClick={clear} className="link">
              Limpar histórico
            </button>
          </div>
          {recents.map((value) => (
            <button key={value} onClick={() => submit(value)}>
              <History size={16} />@{value}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
export function Notice({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="notice" role="alert">
      <TriangleAlert size={18} />
      <span>{message}</span>
      <button onClick={retry}>
        <RefreshCw size={15} />
        Tentar de novo
      </button>
    </div>
  )
}
export function Loading() {
  return (
    <div className="empty panel" role="status">
      <LoaderCircle className="animate-spin" size={28} />
      Buscando no GitHub…
    </div>
  )
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="flex justify-between items-center gap-3">
          <h2 id="modal-title">{title}</h2>
          <button className="square" onClick={close} aria-label="Fechar">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
