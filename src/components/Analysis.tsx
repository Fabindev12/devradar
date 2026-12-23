import { useState, lazy, Suspense } from 'react'

import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  ChartPie,
  ChevronRight,
  FolderGit2,
  GitFork,
  Info,
  Search,
  Star,
} from 'lucide-react'
import { byStars, format, percentage, type Stats } from '../stats'
import type { Repo } from '../github'
import { Modal } from './Controls'

const Donut = lazy(() => import('./Donut'))

export function Languages({ stats }: { stats: Stats }) {
  const [info, setInfo] = useState(false)
  const [index, setIndex] = useState<number>()
  const current = index === undefined ? null : stats.chart[index]
  const data = stats.chart.map((entry) => ({
    ...entry,
    fill: entry.color,
    opacity: !current || entry === current ? 1 : 0.38,
  }))
  return (
    <section className="panel block-panel languages">
      <div className="heading">
        <h2>
          <ChartPie />
          Linguagens mais usadas
        </h2>
        <button
          className="square"
          title="Como calculamos as linguagens"
          aria-label="Como calculamos as linguagens"
          onClick={() => setInfo(true)}
        >
          <Info size={17} />
        </button>
      </div>
      {stats.total ? (
        <div className="distribution">
          <div className="donut relative" aria-hidden="true">
            <Suspense fallback={null}>
              <Donut data={data} setIndex={setIndex} />
            </Suspense>
            <div className="center-label pointer-events-none">
              <strong>{current ? current.value : stats.all.length}</strong>
              <span>
                {current
                  ? current.value === 1
                    ? 'repositório'
                    : 'repositórios'
                  : stats.all.length === 1
                    ? 'linguagem'
                    : 'linguagens'}
              </span>
            </div>
          </div>
          <ul className="legend">
            {stats.chart.map((item, i) => (
              <li
                key={item.name}
                onMouseEnter={() => setIndex(i)}
                onMouseLeave={() => setIndex(undefined)}
              >
                <i style={{ background: item.color }} />
                <span>{item.name}</span>
                <b>{percentage(item.percent)}</b>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="empty">Nenhum repositório com linguagem identificada.</div>
      )}
      {info && (
        <Modal title="Linguagens mais usadas" close={() => setInfo(false)}>
          <p>
            Cada repositório conta uma vez, pela linguagem principal indicada pelo GitHub. Os
            percentuais consideram só os {stats.total} com linguagem identificada.
          </p>
          <ul className="legend detailed">
            {stats.all.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <b>
                  {format(item.value)} · {percentage(item.percent)}
                </b>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </section>
  )
}

function RepoLink({
  repo,
  login,
  expanded = false,
}: {
  repo: Repo
  login: string
  expanded?: boolean
}) {
  return (
    <a
      href={'https://github.com/' + login + '/' + encodeURIComponent(repo.name)}
      target="_blank"
      rel="noreferrer"
      className={'repo ' + (expanded ? 'expanded' : '')}
    >
      <BookMarked size={17} />
      <div className="repo-name">
        <strong>{repo.name}</strong>
        {expanded && (
          <>
            {repo.description && <p>{repo.description}</p>}
            <small>{repo.language || 'Sem linguagem'}</small>
          </>
        )}
      </div>
      <span title="Estrelas">
        <Star size={16} className="star" aria-label="estrelas" />
        {format(repo.stargazers_count)}
      </span>
      <span title="Forks">
        <GitFork size={16} aria-label="forks" />
        {format(repo.forks_count)}
      </span>
      {expanded ? <ArrowUpRight size={17} /> : <ChevronRight size={16} />}
    </a>
  )
}
export function Repositories({ repos, login }: { repos: Repo[]; login: string }) {
  const [open, setOpen] = useState(false)
  const ranked = [...repos].sort(byStars)
  return (
    <section className="panel block-panel repositories-panel">
      <div className="heading">
        <h2>
          <FolderGit2 />
          Top repositórios
        </h2>
        {repos.length > 0 && (
          <button className="link" onClick={() => setOpen(true)}>
            Ver todos
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {repos.length ? (
        <div className="ranking">
          {ranked.slice(0, 5).map((repo) => (
            <RepoLink key={repo.name} repo={repo} login={login} />
          ))}
        </div>
      ) : (
        <div className="empty">Ainda não há repositórios públicos.</div>
      )}
      {open && <RepoList ranked={ranked} login={login} close={() => setOpen(false)} />}
    </section>
  )
}
function RepoList({ ranked, login, close }: { ranked: Repo[]; login: string; close: () => void }) {
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('stars')
  const filtered = ranked.filter((repo) =>
    [repo.name, repo.language].join(' ').toLowerCase().includes(filter.trim().toLowerCase()),
  )
  if (sort === 'forks') filtered.sort((a, b) => b.forks_count - a.forks_count)
  if (sort === 'latest')
    filtered.sort((a, b) => (b.pushed_at || '').localeCompare(a.pushed_at || ''))
  return (
    <Modal title={'Repositórios (' + filtered.length + ')'} close={close}>
      <div className="filters flex gap-2">
        <label className="flex gap-2 items-center">
          <Search size={18} />
          <input
            type="search"
            aria-label="Filtrar por nome ou linguagem"
            placeholder="Nome ou linguagem"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </label>
        <select value={sort} aria-label="Ordenar por" onChange={(e) => setSort(e.target.value)}>
          <option value="stars">Mais estrelas</option>
          <option value="forks">Mais forks</option>
          <option value="latest">Último push</option>
        </select>
      </div>
      {filtered.length === 0 && (
        <div className="empty">Não encontrei um projeto com esse filtro.</div>
      )}
      <div className="repo-list" key={filter + sort}>
        {filtered.map((repo) => (
          <RepoLink key={repo.name} repo={repo} login={login} expanded />
        ))}
      </div>
    </Modal>
  )
}
