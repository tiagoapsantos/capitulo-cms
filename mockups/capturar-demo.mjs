// Captura a página inicial da demonstração publicada e compõe-a com a moldura de navegador (molde.html).
// Uso: node mockups/capturar-demo.mjs [endereco]   (por omissão https://tiagoapsantos.github.io/capitulo-demo/)
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const URL_DEMO = process.argv[2] || 'https://tiagoapsantos.github.io/capitulo-demo/'
const PASTA = path.dirname(fileURLToPath(import.meta.url))
const canal = process.env.NAVEGADOR || 'msedge'
const browser = await chromium.launch({ headless: true, ...(canal === 'chromium' ? {} : { channel: canal }) })
const contexto = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })
const p = await contexto.newPage()
await p.goto(URL_DEMO, { waitUntil: 'networkidle' })
await p.waitForTimeout(800)
const captura = path.join(PASTA, 'capturas', 'demo-inicio.png')
await p.screenshot({ path: captura })

const molde = await readFile(path.join(PASTA, 'molde.html'), 'utf8')
const b64 = (await readFile(captura)).toString('base64')
const titulo = 'Capítulo · página inicial da plataforma'
const html = molde
  .replace('{{IMAGEM}}', `data:image/png;base64,${b64}`)
  .replace('{{ENDERECO}}', URL_DEMO.replace(/^https?:\/\//, ''))
  .replaceAll('{{TITULO}}', titulo)
  .replace('{{LEGENDA}}', 'A federação e as confrarias de exemplo, cada uma com o seu site. Conteúdos fictícios.')
const pm = await contexto.newPage()
await pm.setViewportSize({ width: 1600, height: 1160 })
await pm.setContent(html, { waitUntil: 'load' })
await pm.screenshot({ path: path.join(PASTA, 'mockup-demo.png') })
await writeFile(path.join(PASTA, 'mockup-demo.html'), html.replace(`data:image/png;base64,${b64}`, 'capturas/demo-inicio.png'))
await browser.close()
console.log('Gerado: mockups/mockup-demo.png')
