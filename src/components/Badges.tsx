import { useState } from 'react'
import { Trophy, LockKeyhole, CheckCircle2 } from 'lucide-react'
import { badges, format, type Stats } from '../stats'
import { Modal } from './Controls'

const sprites: Record<string, [string[], string[]]> = {
  box: [
    ['#5b349b', '#9961fa', '#ceacff'],
    [
      '......aaaa......',
      '....aaccccaa....',
      '..aacccbbcccaa..',
      '.accbbccccbbcca.',
      '.aabccbbcccbbaa.',
      '.acaabccccbaaba.',
      '.acccaabbaabbba.',
      '.acccccaabbbbba.',
      '.acbbbcabbbbbba.',
      '.acbbbcabbbbbba.',
      '.acccccabbbbbba.',
      '.aaacccabbbbaaa.',
      '...aaccabbaaa...',
      '.....aaaaaa.....',
    ],
  ],
  star: [
    ['#be650e', '#f9b325', '#ffdf57'],
    [
      '.......aa.......',
      '......acca......',
      '......acca......',
      '.....acccca.....',
      '.aaaacwcccbaaaa.',
      'acccwwccccccccba',
      'abccccccccccccba',
      '.abccccccccccba.',
      '..abccccccccba..',
      '...acccccccca...',
      '...acccccccba...',
      '..accccbbcccca..',
      '..accbaaaabcca..',
      '..abaa....aaba..',
      '..aa........aa..',
    ],
  ],
  gem: [
    ['#1658a8', '#349dff', '#7aebff'],
    [
      '...aaaaaaaaaa...',
      '..accbccccbcca..',
      '.acwbccccccbcca.',
      'acwbccccccccbcca',
      'aaaaaaaaaaaaaaaa',
      '.abbbaccccaabba.',
      '..abbaccccabba..',
      '...abaccccaba...',
      '....abaccaba....',
      '.....aaccaa.....',
      '......abba......',
      '.......aa.......',
    ],
  ],
  heart: [
    ['#b33362', '#ef5085', '#ff90ad'],
    [
      '..aaaa....aaaa..',
      '.acccca..acccca.',
      'acwwcccaaaccccba',
      'acwcccccccccccba',
      'accccccccccccbba',
      'abcccccccccccbba',
      '.abcccccccccbba.',
      '..abcccccccbba..',
      '...abcccccbba...',
      '....abcccbba....',
      '.....abbbba.....',
      '......abba......',
      '.......aa.......',
    ],
  ],
  plant: [
    ['#187158', '#36bf83', '#97ea81'],
    [
      '..........aaaaaa',
      '........aaccbcca',
      '.......accbbccba',
      '.......acccabbba',
      '.aaaaa.acaaabba.',
      '.accccaaaabbaa..',
      '.acbbcca.aaa....',
      '.acccaaba.......',
      '..abbbbaa.......',
      '...aaaaaa.......',
      '.......aa.......',
      '....aaaabaaa....',
      '...acccbcccba...',
      '..abbbbbbbbbba..',
      '..aaaaaaaaaaaa..',
    ],
  ],
  rocket: [
    ['#4f367a', '#fa6951', '#c0afff'],
    [
      '...........aaaaa',
      '.........aabbbba',
      '........awacbbba',
      '.......awwwacbba',
      '......awwwwwaaba',
      '...aaawwcaawwaca',
      '..abbawwaacwwca.',
      '.abbawwwwwwwca..',
      'aaaawwwwwwwca...',
      '...aacwwwcaaa...',
      '..aabaaccaaba...',
      '..abbaa.aabba...',
      '.abba...aba.....',
      '.aba....aa......',
      '.aa.............',
    ],
  ],
}
function Sprite({ icon }: { icon: string }) {
  const [colors, rows] = sprites[icon]
  return (
    <svg width="48" height="48" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {['a', 'b', 'c', 'w'].map((key, index) => (
        <path
          key={key}
          fill={colors[index] || 'white'}
          d={rows
            .map((row, y) =>
              [...row]
                .map((c, x) =>
                  key === c
                    ? 'M' + x + ' ' + (y + Math.floor((16 - rows.length) / 2)) + 'h1v1h-1z'
                    : '',
                )
                .join(''),
            )
            .join('')}
        />
      ))}
    </svg>
  )
}
export function Badges({ stats }: { stats: Stats }) {
  const list = badges(stats)
  const unlocked = list.filter((b) => b.value >= b.target)
  const [open, setOpen] = useState(false)
  return (
    <section className="panel block-panel achievements">
      <div className="heading">
        <h2>
          <Trophy />
          Conquistas{' '}
          <small>
            {unlocked.length}/{list.length}
          </small>
        </h2>
        <button className="link" onClick={() => setOpen(true)}>
          Ver critérios
        </button>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 badge-row">
        {list.map((b) => (
          <button
            key={b.icon}
            className={b.value < b.target ? 'locked' : ''}
            onClick={() => setOpen(true)}
          >
            <Sprite icon={b.icon} />
            <span>{b.title}</span>
          </button>
        ))}
      </div>
      {open && (
        <Modal title="Conquistas do DevRadar" close={() => setOpen(false)}>
          <p>
            Calculadas com os dados públicos deste perfil. São distintivos do DevRadar,
            independentes das conquistas do GitHub.
          </p>
          {list.map((b) => (
            <div key={b.icon} className="criterion flex items-center gap-4">
              <Sprite icon={b.icon} />
              <div className="grow">
                <b>{b.title}</b>
                <p>
                  {format(b.value)} de {format(b.target)} {b.unit}
                </p>
              </div>
              {b.value >= b.target ? (
                <CheckCircle2 aria-label="Conquistada" />
              ) : (
                <LockKeyhole aria-label="Bloqueada" />
              )}
            </div>
          ))}
        </Modal>
      )}
    </section>
  )
}
