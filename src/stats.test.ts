import { describe, expect, it } from 'vitest'
import { summarize, byStars, badges } from './stats'
import sample from './data/rafaballerini.json'

const profile = sample.profile
const repo = sample.repos[0]
describe('Resumo público', () => {
  it('considera só os repositórios com linguagem no denominador', () => {
    const repos = ['Lua', 'Lua', 'Go', null].map((language) => ({
      ...repo,
      language,
      stargazers_count: 10,
      forks_count: 7,
    }))
    const stats = summarize({ profile, repos })
    expect(stats.total).toBe(3)
    expect(stats.stars).toBe(40)
    expect(stats.forks).toBe(28)
    expect(stats.all[0].percent).toBeCloseTo(200 / 3)
  })
  it('agrupa linguagens de menor frequência sem perder nenhuma contagem', () => {
    const stats = summarize(sample)
    expect(stats.all.length).toBeGreaterThan(6)
    expect(stats.chart[5].name).toBe('Outras')
    expect(stats.chart.reduce((sum, row) => sum + row.percent, 0)).toBeCloseTo(100)
  })
  it('aceita perfis vazios', () => {
    const stats = summarize({ profile: { ...profile, followers: 0, public_repos: 0 }, repos: [] })
    expect(stats.chart).toEqual([])
    expect(badges(stats).every((item) => item.value < item.target)).toBe(true)
  })
  it('desempata por forks e depois pelo nome', () => {
    const repos = [
      { ...repo, name: 'b' },
      { ...repo, name: 'c', forks_count: 1000 },
      { ...repo, name: 'a' },
    ]
    expect(repos.sort(byStars).map((r) => r.name)).toEqual(['c', 'a', 'b'])
  })
})
