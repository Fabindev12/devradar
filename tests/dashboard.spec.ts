import { test, expect } from '@playwright/test'
import rafa from '../src/data/rafaballerini.json' with { type: 'json' }
import diego from '../src/data/diego3g.json' with { type: 'json' }

test.beforeEach(async ({ page }) => {
  await page.route('https://avatars.githubusercontent.com/**', (route) => route.abort())
  await page.route('https://api.github.com/**', (route) => {
    const path = new URL(route.request().url()).pathname
    const data = [rafa, diego].find((item) => path.split('/')[2] === item.profile.login)
    if (!data) return route.fulfill({ status: 404, json: {} })
    return route.fulfill({ json: path.endsWith('/repos') ? data.repos : data.profile })
  })
  await page.goto('/')
  await expect(page.getByText('Atualizar dados')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})
test('o gráfico, o ranking, os filtros e as conquistas usam os dados do perfil', async ({
  page,
}) => {
  await expect(page.locator('.recharts-sector').first()).toBeVisible()
  await expect(page.locator('.ranking a')).toHaveCount(5)
  await page.getByText('Ver todos').click()
  await page.getByRole('combobox').selectOption('forks')
  await expect(page.locator('.repo-list strong').first()).toHaveText('rafaballerini')
  await page.getByRole('searchbox').fill('GitTutorial')
  await expect(page.locator('.repo-list a')).toHaveCount(1)
  await page.getByRole('button', { name: 'Fechar' }).focus()
  await page.keyboard.press('Escape')
  await page.getByText('Ver critérios').click()
  await expect(page.locator('.criterion')).toHaveCount(6)
  await page.getByRole('button', { name: 'Fechar' }).click()
  await page.getByTitle('Como calculamos as linguagens').click()
  await expect(page.locator('.detailed li')).toHaveCount(7)
})
test('busca, mensagem de erro e recuperação', async ({ page }) => {
  const input = page.getByPlaceholder('Buscar usuário do GitHub')
  await input.fill('https://github.com/diego3g/')
  await input.press('Enter')
  await expect(page.locator('h1')).toHaveText('Diego Fernandes')
  await input.fill('nao-encontrado')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('Não encontrei')
  await input.click()
  await page.getByRole('button', { name: '@diego3g' }).click()
  await expect(page.locator('h1')).toHaveText('Diego Fernandes')
})
test('salvos e tema ficam no navegador', async ({ page }) => {
  await page.getByTitle('Salvar perfil').click()
  await page.getByTitle('Usar tema escuro').click()
  await page.getByText('Salvos', { exact: true }).click()
  await page.reload()
  await expect(page.getByTitle('Usar tema claro')).toBeVisible()
  await expect(page.locator('.saved-item h2')).toHaveText('Rafaella Ballerini')
  await page.getByTitle('Remover dos salvos').click()
  await expect(page.locator('.saved-item')).toHaveCount(0)
})
test('compara, inverte e remove o segundo perfil', async ({ page }) => {
  await page.getByText('Comparar', { exact: true }).click()
  await page.getByText('Experimentar com @diego3g').click()
  await expect(page.locator('.duel-row').first()).toHaveText('62Repositórios78')
  await page.getByTitle('Inverter perfis').click()
  await expect(page.locator('.duel-row').first()).toHaveText('78Repositórios62')
  await page.getByTitle('Remover segundo perfil').click()
  await expect(page.getByPlaceholder('Buscar outro usuário')).toBeVisible()
})
test('gera o cartão mesmo sem acesso ao avatar', async ({ page }) => {
  await page.getByTitle('Compartilhar perfil').click()
  await expect(page.getByLabel('Link do perfil')).toHaveValue(/perfil=rafaballerini/)
  const card = page.getByRole('dialog').locator('img')
  await expect(card).toBeVisible()
  expect(
    await card.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight]),
  ).toEqual([1200, 540])
  const download = page.waitForEvent('download')
  await page.getByText('Baixar cartão em PNG').click()
  expect((await download).suggestedFilename()).toBe('devradar-rafaballerini.png')
})
test('não há rolagem horizontal em telas pequenas', async ({ page }) => {
  for (const width of [320, 390, 768, 910, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
