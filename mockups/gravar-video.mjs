// Grava um vídeo curto (~30 s) do painel: entrar, Início, marcar um evento, publicar e vê-lo no site.
// Requisitos: servidor a correr na porta 3100 com SITE_URL=http://localhost:3100, exemplos criados e conta de teste
// no .env (SEED_ADMIN_*; a palavra-passe nunca é mostrada). O evento de demonstração é apagado no fim.
// Resultado: mockups/painel-demo.webm   Uso: node mockups/gravar-video.mjs
import { chromium } from '@playwright/test'
import { config } from 'dotenv'
import { rename, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

config({ quiet: true })
const BASE = process.argv[2] || 'http://localhost:3100'
const PASTA = path.dirname(fileURLToPath(import.meta.url))
const CONFRARIA = 'confraria-queijo-serra-alta'
const TITULO = 'Prova de queijos de primavera'
const TAM = { width: 1280, height: 800 }

// 1. Preparar a sessão sem gravar (o ecrã de entrada não interessa ao vídeo)
const canal = process.env.NAVEGADOR || 'msedge'
const browser = await chromium.launch({ headless: true, ...(canal === 'chromium' ? {} : { channel: canal }) })
const preparacao = await browser.newContext({ viewport: TAM, colorScheme: 'light' })
const p0 = await preparacao.newPage()
await p0.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' })
await p0.fill('input[name="email"]', process.env.SEED_ADMIN_EMAIL)
await p0.fill('input[name="password"]', process.env.SEED_ADMIN_PASSWORD)
await Promise.all([p0.waitForURL(/\/admin\/?$/, { timeout: 60000 }), p0.click('button[type="submit"]')])
const org = await (await fetch(`${BASE}/api/organizacoes?where[identificador][equals]=${CONFRARIA}&limit=1`)).json()
await preparacao.addCookies([{ name: 'payload-tenant', value: String(org.docs[0].id), url: BASE }])
const estado = await preparacao.storageState()
await preparacao.close()

// 2. Gravar
const pastaTemp = path.join(PASTA, 'capturas', 'video-temp')
const contexto = await browser.newContext({
  viewport: TAM,
  colorScheme: 'light',
  storageState: estado,
  recordVideo: { dir: pastaTemp, size: TAM },
})
// Cursor visível (o navegador sem janela não desenha o rato) e sem o botão de desenvolvimento do Next.js
await contexto.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style')
    s.textContent = 'nextjs-portal{display:none!important} #cursor-demo{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(122,46,31,.35);border:2px solid #7a2e1f;pointer-events:none;transition:transform .12s} #cursor-demo.clique{transform:scale(.6)}'
    document.head.appendChild(s)
    const c = document.createElement('div')
    c.id = 'cursor-demo'
    c.style.left = '640px'
    c.style.top = '400px'
    document.body.appendChild(c)
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px' }, true)
    addEventListener('mousedown', () => c.classList.add('clique'), true)
    addEventListener('mouseup', () => c.classList.remove('clique'), true)
  })
})
const p = await contexto.newPage()
const pausa = (ms) => p.waitForTimeout(ms)
const irPara = async (locator) => {
  const caixa = await locator.boundingBox()
  if (caixa) await p.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2, { steps: 20 })
}
const escrever = async (seletor, texto) => {
  const campo = p.locator(seletor).first()
  await irPara(campo)
  await campo.click()
  await campo.pressSequentially(texto, { delay: 35 })
}

// Início do painel
await p.goto(`${BASE}/admin`, { waitUntil: 'networkidle' })
await p.waitForSelector('.inicio-capitulo')
await pausa(2500)

// Marcar um evento
const atalho = p.locator('text=Marcar um capítulo ou evento')
await irPara(atalho)
await pausa(400)
await atalho.click()
await p.waitForSelector('input[name="titulo"]')
await pausa(1200)
await escrever('input[name="titulo"]', TITULO)
const data = new Date(Date.now() + 40 * 864e5)
const dataTexto = `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()} 18:00`
await escrever('#field-inicio input, [id^="field-inicio"] input', dataTexto)
await p.keyboard.press('Escape')
await escrever('input[name="local"]', 'Adega da Serra')
await escrever('input[name="localidade"]', 'Serra Alta')
await escrever('textarea[name="resumo"]', 'Prova dos queijos da nova cura, com pão de centeio e mel.')
await pausa(800)

// Publicar
const publicar = p.getByRole('button', { name: /^Publicar/ }).first()
await irPara(publicar)
await pausa(500)
await publicar.click()
await pausa(2500)

// Ver no site
const { docs } = await (await fetch(`${BASE}/api/eventos?where[titulo][equals]=${encodeURIComponent(TITULO)}&limit=1`)).json()
const evento = docs?.[0]
if (evento) {
  await p.goto(`${BASE}/${CONFRARIA}/eventos/${evento.endereco}`, { waitUntil: 'networkidle' })
  await pausa(3500)
  await p.mouse.wheel(0, 380)
  await pausa(2500)
}
const video = p.video()
await contexto.close()

// 3. Guardar o vídeo e limpar o evento de demonstração
const ficheiro = await video.path()
const destino = path.join(PASTA, 'painel-demo.webm')
await rm(destino, { force: true })
await rename(ficheiro, destino)
await rm(pastaTemp, { recursive: true, force: true })
if (evento) {
  const limpeza = await browser.newContext({ storageState: estado })
  const pl = await limpeza.newPage()
  await pl.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' })
  await pl.evaluate(async (id) => {
    await fetch(`/api/eventos/${id}`, { method: 'DELETE', credentials: 'include' })
  }, evento.id)
  await limpeza.close()
}
await browser.close()
console.log(`Vídeo gravado: mockups/painel-demo.webm${evento ? '' : ' (sem o passo "ver no site")'}`)
