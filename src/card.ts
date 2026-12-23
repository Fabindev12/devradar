import type { Result } from './github'
import { format, summarize } from './stats'
import { metrics } from './components/Profile'

async function image(src: string) {
  const picture = new Image()
  picture.crossOrigin = 'anonymous'
  picture.src = src
  await picture.decode()
  return picture
}

// Tudo é desenhado no navegador. O cartão não passa por um serviço de imagens.
export async function renderCard(data: Result, dark: boolean) {
  const { profile } = data
  const stats = summarize(data)
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 540
  const ctx = canvas.getContext('2d')!
  const [landscape, logo, avatar] = await Promise.all([
    image(dark ? '/night.png' : '/day.png'),
    image('/radar.svg'),
    Promise.race([
      image(profile.avatar_url).catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
    ]),
    document.fonts.ready,
  ])
  const paper = dark ? '#1d1e30' : '#ffffff'
  const text = dark ? '#f0f1ff' : '#191c30'
  const sub = dark ? '#bbbfd4' : '#616a81'
  const accent = dark ? '#b99bff' : '#7041e8'
  function label(
    content: string,
    x: number,
    y: number,
    size: number,
    weight: number,
    color: string,
    width: number,
  ) {
    const font = weight === 800 ? 'Manrope' : 'Inter'
    ctx.fillStyle = color
    ctx.font = weight + ' ' + size + 'px ' + font
    while (ctx.measureText(content).width > width && size > 22) {
      size--
      ctx.font = weight + ' ' + size + 'px ' + font
    }
    ctx.fillText(content, x, y, width)
  }
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1200, 540)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(landscape, 170, 0, 1080, 360)
  const fade = ctx.createLinearGradient(510, 0, 810, 0)
  fade.addColorStop(0, paper)
  fade.addColorStop(1, paper + '00')
  ctx.fillStyle = fade
  ctx.fillRect(170, 0, 650, 360)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(logo, 50, 44, 44, 44)
  label('DevRadar', 104, 78, 32, 800, text, 280)
  ctx.save()
  ctx.beginPath()
  ctx.arc(120, 205, 70, 0, Math.PI * 2)
  ctx.fillStyle = accent
  ctx.fill()
  ctx.clip()
  if (avatar) ctx.drawImage(avatar, 50, 135, 140, 140)
  else label(profile.login[0].toUpperCase(), 96, 230, 70, 800, 'white', 52)
  ctx.restore()
  label(profile.name || profile.login, 222, 199, 44, 800, text, 425)
  label('@' + profile.login, 222, 247, 28, 600, accent, 408)
  if (data.partial || data.sample)
    label(data.partial ? 'Análise parcial' : 'Dados de exemplo', 54, 330, 18, 500, sub, 350)
  ctx.fillStyle = dark ? '#323449' : '#e5e7ef'
  ctx.fillRect(0, 360, 1200, 2)
  metrics.forEach(({ title, key }, i) => {
    const x = 55 + 290 * i
    label(title, x, 427, 25, 500, sub, 245)
    label(format(stats[key]), x, 491, 46, 800, text, 245)
  })
  return canvas.toDataURL('image/png')
}
