import type { Repo, Result } from './github'
const numeric = new Intl.NumberFormat('pt-BR')
export const format = (count: number) => numeric.format(count)
export const percentage = (value: number) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'
const palette = ['#8056ee', '#f9c64c', '#489bf9', '#f475a8', '#39c6a1', '#a2aabd']
export function summarize({ profile, repos }: Result) {
  const counts = new Map<string, number>()
  let stars = 0,
    forks = 0,
    total = 0
  for (const repo of repos) {
    stars += repo.stargazers_count
    forks += repo.forks_count
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
      total++
    }
  }
  const all = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, value], index) => ({
      name,
      value,
      color: palette[Math.min(index, 5)],
      percent: (100 * value) / total,
    }))
  const chart = all.slice(0, 6)
  if (all.length > 6) {
    const value = all.slice(5).reduce((total, entry) => total + entry.value, 0)
    chart[5] = { name: 'Outras', value, percent: (100 * value) / total, color: palette[5] }
  }
  return {
    repositories: profile.public_repos,
    stars,
    followers: profile.followers,
    forks,
    total,
    all,
    chart,
  }
}
export type Stats = ReturnType<typeof summarize>
export const byStars = (a: Repo, b: Repo) =>
  b.stargazers_count - a.stargazers_count ||
  b.forks_count - a.forks_count ||
  a.name.localeCompare(b.name)
export function badges(stats: Stats) {
  return [
    {
      icon: 'box',
      title: 'Mão na massa',
      value: stats.repositories,
      target: 10,
      unit: 'repositórios',
    },
    { icon: 'star', title: 'Na vitrine', value: stats.stars, target: 100, unit: 'estrelas' },
    { icon: 'gem', title: 'Poliglota', value: stats.all.length, target: 5, unit: 'linguagens' },
    {
      icon: 'heart',
      title: 'Em comunidade',
      value: stats.followers,
      target: 1000,
      unit: 'seguidores',
    },
    { icon: 'plant', title: 'Semeando ideias', value: stats.forks, target: 50, unit: 'forks' },
    { icon: 'rocket', title: 'Em órbita', value: stats.stars, target: 10000, unit: 'estrelas' },
  ]
}
