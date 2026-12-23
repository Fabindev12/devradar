import { afterEach, expect, it, vi } from 'vitest'
import { loginFrom, lookup, repoLimit } from './github'
import sample from './data/diego3g.json'

afterEach(() => {
  vi.unstubAllGlobals()
})
it.each(['@Ana-Silva', 'https://github.com/Ana-Silva/', ' ana-silva '])('normaliza %s', (input) =>
  expect(loginFrom(input)).toBe('ana-silva'),
)
it.each([
  '-nome',
  'ana--silva',
  'github.com/user/project',
  'https://example.com/user',
  'a'.repeat(40),
])('rejeita %s', (input) => expect(loginFrom(input)).toBe(''))
const signal = new AbortController().signal
it('busca mais páginas, deduplica e reaproveita o perfil', async () => {
  const repos = Array.from({ length: 100 }, (_, index) => ({
    ...sample.repos[0],
    name: String(index),
  }))
  const mock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...sample.profile, public_repos: 101 }))
    .mockResolvedValueOnce(Response.json(repos))
    .mockResolvedValueOnce(Response.json([repos[0], { ...repos[0], name: 'extra' }]))
  vi.stubGlobal('fetch', mock)
  const result = await lookup('paginacao', signal)
  expect(result.repos.length).toBe(101)
  expect(mock.mock.calls[2][0]).toContain('&page=2')
  expect(await lookup('paginacao', signal)).toBe(result)
  expect(mock).toHaveBeenCalledTimes(3)
})
it('marca como parcial a análise acima do limite', async () => {
  let i = 0
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ ...sample.profile, public_repos: repoLimit + 1 }))
      .mockImplementation(() =>
        Response.json(
          Array.from({ length: 100 }, () => ({ ...sample.repos[0], name: String(++i) })),
        ),
      ),
  )
  const result = await lookup('gigante', signal)
  expect(result.partial).toBe(true)
  expect(result.repos).toHaveLength(repoLimit)
})
it.each([403, 429])('explica o limite da API (HTTP %i)', async (status) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })))
  await expect(lookup('limite', signal)).rejects.toThrow('limitou')
})
