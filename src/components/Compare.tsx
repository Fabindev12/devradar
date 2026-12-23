import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, Plus, X } from 'lucide-react'
import { examples, type Result } from '../github'
import { format, summarize } from '../stats'
import { Avatar, SearchBox } from './Controls'
import { metrics } from './Profile'

export function Compare({
  first,
  second,
  change,
  explore,
  pending,
}: {
  first: Result
  second?: Result
  change: (login: string, other: string) => void
  explore: (login: string) => void
  pending: boolean
}) {
  const [editing, setEditing] = useState<number | null>(null)
  const a = first.profile.login.toLowerCase()
  const b = second?.profile.login.toLowerCase() || ''
  const left = summarize(first)
  const right = second ? summarize(second) : undefined
  const suggested = examples.find((item) => item.profile.login !== a)!.profile
  const editor = editing ?? (second ? null : 1)
  return (
    <div className="compare">
      <h1>Comparar perfis</h1>
      {editor !== null && (
        <div className="editor">
          <SearchBox
            key={editor}
            shortcut
            placeholder={editor === 1 ? 'Buscar outro usuário' : 'Buscar o primeiro usuário'}
            exclude={editor === 1 ? a : b}
            button="Comparar"
            onSearch={(value) => {
              change(editor === 1 ? a : value, editor === 1 ? value : b)
              setEditing(null)
            }}
          />
          {!pending && !second && editor === 1 && (
            <button className="link suggestion" onClick={() => change(a, suggested.login)}>
              Experimentar com @{suggested.login}
              <ArrowRight size={15} />
            </button>
          )}
          {second && (
            <button className="link suggestion" onClick={() => setEditing(null)}>
              Cancelar
            </button>
          )}
        </div>
      )}
      <section className="panel duel">
        <div className="opponents grid grid-cols-2 relative">
          {[first, second].map((item, index) =>
            item ? (
              <div key={index} className="opponent">
                <button onClick={() => explore(item.profile.login)}>
                  <Avatar user={item.profile} />
                  <h2>{item.profile.name || item.profile.login}</h2>
                  <p>@{item.profile.login}</p>
                </button>
                <button className="link" onClick={() => setEditing(index)}>
                  Trocar perfil
                </button>
              </div>
            ) : (
              <button
                key={index}
                className="opponent"
                onClick={() => {
                  setEditing(1)
                  document.querySelector<HTMLInputElement>('input')?.focus()
                }}
              >
                <Plus />
                {pending ? 'Buscando…' : 'Escolha um perfil'}
              </button>
            ),
          )}
          {second && (
            <>
              <button
                className="square swap"
                title="Inverter perfis"
                aria-label="Inverter perfis"
                onClick={() => change(b, a)}
              >
                <ArrowLeftRight size={19} />
              </button>
              <button
                className="square remove"
                title="Remover segundo perfil"
                aria-label="Remover segundo perfil"
                onClick={() => {
                  setEditing(null)
                  change(a, '')
                }}
              >
                <X size={17} />
              </button>
            </>
          )}
        </div>
        {metrics.map(({ title, key }) => (
          <div className="duel-row" key={key}>
            <b>{format(left[key])}</b>
            <span>{title}</span>
            <b>{right ? format(right[key]) : '—'}</b>
          </div>
        ))}
        <div className="duel-row">
          <b>{left.all.length}</b>
          <span>Linguagens</span>
          <b>{right ? right.all.length : '—'}</b>
        </div>
        <div className="duel-row">
          <b>{left.all[0]?.name || '—'}</b>
          <span>Mais usada</span>
          <b>{right?.all[0]?.name || '—'}</b>
        </div>
      </section>
    </div>
  )
}
