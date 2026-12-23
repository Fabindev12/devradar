import rafa from './data/rafaballerini.json'
import diego from './data/diego3g.json'

export type User = {
  login: string
  name: string | null
  avatar_url: string
  location: string | null
  bio: string | null
  created_at: string
  followers: number
  public_repos: number
}
export type Repo = {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  pushed_at: string | null
}
export type Result = { profile: User; repos: Repo[]; sample?: boolean; partial?: boolean }
export const initialLogin = rafa.profile.login
export const examples = [rafa, diego]
export const sampleFor = (login: string): Result | undefined => {
  const sample = examples.find((item) => item.profile.login === login.toLowerCase())
  return sample && { ...sample, sample: true }
}
export function loginFrom(input: string) {
  const login = input
    .trim()
    .replace(/^@|^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '')
    .replace(/\/$/, '')
  return /^(?!-)(?!.*--)[a-z0-9-]{1,39}(?<!-)$/i.test(login) ? login.toLowerCase() : ''
}
const cache = new Map<string, { time: number; result: Result }>()
export function cached(login: string) {
  const hit = cache.get(login)
  return hit && Date.now() - hit.time < 5 * 60_000 ? hit.result : undefined
}
export class LookupError extends Error {}
async function read<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch('https://api.github.com/users/' + path, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  })
  if (response.status === 404)
    throw new LookupError('Não encontrei esse perfil. Confira o nome de usuário no GitHub.')
  if (response.status === 403 || response.status === 429) {
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000
    const when =
      reset > Date.now()
        ? 'depois das ' +
          new Date(reset).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : 'mais tarde'
    throw new LookupError('O GitHub limitou as consultas. Tente novamente ' + when + '.')
  }
  if (!response.ok) throw new Error('GitHub ' + response.status)
  return response.json()
}
export const repoLimit = 1000
export async function lookup(login: string, signal: AbortSignal, force = false): Promise<Result> {
  const key = loginFrom(login)
  if (!key) throw new LookupError('Digite um usuário ou cole o link do perfil no GitHub.')
  const hit = cached(key)
  if (hit && !force) return hit
  const profile = await read<User>(key, signal)
  const repos: Repo[] = []
  // A página padrão do GitHub já traz apenas repositórios públicos do proprietário.
  for (let page = 1; repos.length < Math.min(profile.public_repos, repoLimit); page++) {
    const items = await read<Repo[]>(
      key + '/repos?per_page=100' + (page > 1 ? '&page=' + page : ''),
      signal,
    )
    repos.push(...items)
    if (items.length < 100) break
  }
  const unique = [...new Map(repos.map((repo) => [repo.name, repo])).values()]
  const result = { profile, repos: unique, partial: unique.length < profile.public_repos }
  if (cache.size >= 15) cache.delete(cache.keys().next().value!)
  cache.set(key, { time: Date.now(), result })
  return result
}
