import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import { renderCard } from './card'
import {
  Download,
  Bookmark,
  Check,
  Copy,
  GitCompareArrows,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { type Result, initialLogin } from './github'
import { format, summarize } from './stats'
import { useLocal, useProfile, useRoute, linkTo } from './hooks'
import {
  Header,
  Loading,
  SearchBox,
  Notice,
  Avatar,
  Modal,
  type Identity,
} from './components/Controls'
import { Profile, SaveButton } from './components/Profile'
import { Repositories, Languages } from './components/Analysis'
import { Badges } from './components/Badges'
import { Compare } from './components/Compare'
import './style.css'

function Dashboard({
  data,
  toggle,
  saved,
  share,
}: {
  data: Result
  toggle: () => void
  saved: boolean
  share: () => void
}) {
  const stats = summarize(data)
  return (
    <>
      <Profile user={data.profile} stats={stats} toggle={toggle} saved={saved} share={share} />
      <div className="analysis grid">
        <Languages stats={stats} />
        <Repositories repos={data.repos} login={data.profile.login} />
      </div>
      <Badges stats={stats} />
    </>
  )
}
function Share({
  url,
  close,
  data,
  dark,
}: {
  url: string
  close: () => void
  data: Result
  dark: boolean
}) {
  const [preview, setPreview] = useState('')
  useEffect(() => {
    let active = true
    renderCard(data, dark)
      .then((img) => {
        if (active) setPreview(img)
      })
      .catch(() => {
        if (active) setPreview('error')
      })
    return () => {
      active = false
    }
  }, [data, dark])
  const [state, setState] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setState('done')
    } catch {
      document.querySelector<HTMLInputElement>('#copy-link')?.select()
      setState('manual')
    }
  }
  return (
    <Modal title="Compartilhar perfil" close={close}>
      <div className="card-preview">
        {preview === 'error' ? (
          <p>Não foi possível gerar o cartão.</p>
        ) : preview ? (
          <>
            <img src={preview} alt={'Cartão de @' + data.profile.login} />
            <a className="link" download={'devradar-' + data.profile.login + '.png'} href={preview}>
              <Download size={17} />
              Baixar cartão em PNG
            </a>
          </>
        ) : (
          <span role="status">Preparando cartão…</span>
        )}
      </div>
      <p>Ou copie o link para abrir este perfil no DevRadar.</p>
      <div className="copy flex gap-2">
        <input
          id="copy-link"
          aria-label="Link do perfil"
          readOnly
          value={url}
          onClick={(e) => e.currentTarget.select()}
        />
        <button className="primary" onClick={copy}>
          {state === 'done' ? (
            <>
              <Check size={16} />
              Copiado
            </>
          ) : (
            <>
              <Copy size={16} />
              Copiar
            </>
          )}
        </button>
      </div>
      {state === 'manual' && <p role="status">Selecione e copie o link acima.</p>}
    </Modal>
  )
}
function Status({ state }: { state: ReturnType<typeof useProfile> }) {
  const { data, loading, error, refresh, login } = state
  if (!login) return null
  if (loading && !data) return <Loading />
  return (
    <>
      {error && (
        <Notice
          message={error + (data?.sample ? ' Exibindo dados de exemplo de @' + login + '.' : '')}
          retry={refresh}
        />
      )}
      {data?.partial && (
        <div className="notice">
          Análise de @{login} baseada em {format(data.repos.length)} dos{' '}
          {format(data.profile.public_repos)} repositórios públicos.
        </div>
      )}
    </>
  )
}
function App() {
  const { route, navigate } = useRoute()
  const { login, other, page } = route
  const [dark, setDark] = useLocal('devradar:dark', false)
  const [saved, setSaved, failed] = useLocal<Identity[]>('devradar:saved', [])
  const [history, setHistory] = useLocal<string[]>('devradar:history', [])
  const [share, setShare] = useState(false)
  const [toast, setToast] = useState('')
  const [requested, setRequested] = useState('')
  const current = useProfile(page === 'salvos' ? '' : login)
  const second = useProfile(page === 'comparar' ? other : '')
  const { data } = current
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    if (requested && data && !current.loading && login === requested) {
      setHistory((prev) => [login, ...prev.filter((x) => x !== login)].slice(0, 5))
      setRequested('')
    }
  }, [requested, login, data, current.loading, setHistory])
  useEffect(() => {
    setShare(false)
  }, [route])
  function explore(value: string) {
    const key = value.toLowerCase()
    if (page === 'explorar' && login === key) current.refresh()
    navigate({ login: key, page: 'explorar', other: '' })
  }
  function toggle({ login, name, avatar_url }: Identity) {
    const exists = saved.some((u) => u.login === login)
    setSaved(
      exists ? saved.filter((u) => u.login !== login) : [{ login, name, avatar_url }, ...saved],
    )
    setToast(exists ? 'Perfil removido dos salvos' : '@' + login + ' foi salvo')
  }
  return (
    <>
      <Header
        dark={dark}
        toggle={() => setDark(!dark)}
        page={page}
        go={(next) =>
          navigate({ page: next, login: current.error && !data ? initialLogin : login, other: '' })
        }
      />
      <main className="wrap">
        {page === 'salvos' ? (
          <section className="saved">
            <h1>Perfis salvos</h1>
            <p>Disponíveis neste navegador.</p>
            {saved.length ? (
              <div className="saved-grid grid md:grid-cols-2">
                {saved.map((user) => (
                  <div key={user.login} className="panel saved-item">
                    <button className="flex items-center gap-4" onClick={() => explore(user.login)}>
                      <Avatar user={user} />
                      <div>
                        <h2>{user.name || user.login}</h2>
                        <p>@{user.login}</p>
                      </div>
                    </button>
                    <div className="flex gap-1">
                      <button
                        className="square"
                        title="Comparar perfil"
                        aria-label={'Comparar @' + user.login}
                        onClick={() =>
                          navigate({
                            page: 'comparar',
                            login: user.login.toLowerCase(),
                            other: login,
                          })
                        }
                      >
                        <GitCompareArrows size={20} />
                      </button>
                      <SaveButton saved toggle={() => toggle(user)} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="panel empty">
                <Bookmark size={32} />
                <h2>Seu primeiro perfil salvo vai aparecer aqui</h2>
                <p>Use o marcador ao lado de um perfil para encontrá-lo de novo.</p>
                <button className="primary" onClick={() => explore(login)}>
                  Explorar perfis <ArrowRight size={17} />
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            {page === 'explorar' && (
              <SearchBox
                onSearch={(key) => {
                  setRequested(key)
                  explore(key)
                }}
                recents={history}
                clear={() => setHistory([])}
                shortcut
              />
            )}
            <Status state={current} />
            {page === 'comparar' && <Status state={second} />}
            {data &&
              (page === 'explorar' ? (
                <Dashboard
                  key={login}
                  data={data}
                  saved={saved.some((u) => u.login === data.profile.login)}
                  toggle={() => toggle(data.profile)}
                  share={() => setShare(true)}
                />
              ) : (
                <Compare
                  first={data}
                  second={second.data}
                  pending={second.loading}
                  explore={explore}
                  change={(login, other) => navigate({ page: 'comparar', login, other })}
                />
              ))}
            {current.error && !data && (
              <div className="empty panel">
                <button className="link" onClick={() => explore(initialLogin)}>
                  Voltar ao perfil de exemplo <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
        {failed && (
          <p role="alert">Este navegador não permite salvar perfis depois de fechar a página.</p>
        )}
      </main>
      <footer className="wrap flex items-center justify-between flex-wrap gap-3">
        <span>DevRadar · Dados públicos do GitHub</span>
        {data && (
          <button
            disabled={current.loading || second.loading}
            onClick={() => {
              current.refresh()
              if (second.login) second.refresh()
            }}
          >
            <RefreshCw
              size={14}
              className={current.loading || second.loading ? 'animate-spin' : ''}
            />
            {current.loading || second.loading ? 'Atualizando…' : 'Atualizar dados'}
          </button>
        )}
      </footer>
      {share && data && (
        <Share data={data} dark={dark} url={linkTo(route)} close={() => setShare(false)} />
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
