import {
  ArrowUpRight,
  Bookmark,
  BookMarked,
  CalendarDays,
  GitFork,
  MapPin,
  Share2,
  Star,
  Users,
} from 'lucide-react'
import type { User } from '../github'
import { format, type Stats } from '../stats'
import { Avatar } from './Controls'

export const metrics = [
  { title: 'Repositórios', key: 'repositories', Icon: BookMarked },
  { title: 'Estrelas', key: 'stars', Icon: Star },
  { title: 'Seguidores', key: 'followers', Icon: Users },
  { title: 'Forks', key: 'forks', Icon: GitFork },
] as const

export function SaveButton({ saved, toggle }: { saved: boolean; toggle: () => void }) {
  const label = saved ? 'Remover dos salvos' : 'Salvar perfil'
  return (
    <button
      className="square save"
      onClick={toggle}
      aria-pressed={saved}
      title={label}
      aria-label={label}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} size={20} />
    </button>
  )
}
export function Profile({
  user,
  stats,
  saved,
  toggle,
  share,
}: {
  user: User
  stats: Stats
  saved: boolean
  toggle: () => void
  share: () => void
}) {
  const since = new Date(user.created_at)
    .toLocaleDateString('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .replace('. de', '')
  return (
    <section className="panel profile">
      <div className="cover relative flex items-center">
        <div className="scenery" aria-hidden="true" />
        <div className="actions flex gap-2">
          <SaveButton saved={saved} toggle={toggle} />
          <button
            className="square"
            onClick={share}
            title="Compartilhar perfil"
            aria-label="Compartilhar perfil"
          >
            <Share2 size={19} />
          </button>
        </div>
        <Avatar user={user} />
        <div className="identity relative">
          <h1>{user.name || user.login}</h1>
          <a
            className="link"
            href={'https://github.com/' + user.login}
            target="_blank"
            rel="noreferrer"
          >
            @{user.login}
            <ArrowUpRight size={16} />
          </a>
          {user.bio?.trim() && <p>{user.bio.trim()}</p>}
          <div className="details flex items-center flex-wrap">
            {user.location && (
              <span>
                <MapPin size={16} />
                {user.location}
              </span>
            )}
            <span>
              <CalendarDays size={16} />
              Desde {since}
            </span>
          </div>
        </div>
      </div>
      <div className="metrics grid grid-cols-2 md:grid-cols-4">
        {metrics.map(({ title, key, Icon }) => (
          <div key={key} className={'metric ' + key}>
            <div className="tile">
              <Icon size={24} />
            </div>
            <div>
              <p>{title}</p>
              <strong>{format(stats[key])}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
