// Gera um GIF curto do painel: entrar, Início, marcar um evento, ver no site.
// Requisitos: servidor a correr (porta 3100), exemplos criados, conta de teste no .env (SEED_ADMIN_*).
// Cria um evento de demonstração e apaga-o no fim. Uso: node mockups/gerar-gif.mjs [endereco-base]
import { chromium } from '@playwright/test'
import { config } from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

config({ quiet: true })
const BASE = process.argv[2] || 'http://localhost:3100'
const PASTA = path.dirname(fileURLToPath(import.meta.url))
const CONFRARIA = 'confraria-queijo-serra-alta'
const L = 1280
const A = 800

const canal = process.env.NAVEGADOR || 'msedge'
const browser = await chromium.launch({ headless: true, ...(canal === 'chromium' ? {} : { channel: canal }) })
const contexto = await browser.newContext({ viewport: { width: L, height: A }, colorScheme: 'light' })
const p = await contexto.newPage()
const quadros = []
const esconder = () => p.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
const captar = async (vezes = 1) => {
  await esconder()
  await p.waitForTimeout(400)
  const img = await p.screenshot()
  for (let i = 0; i < vezes; i++) quadros.push(img)
}

// 1. Entrar
await p.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' })
await p.fill('input[name="email"]', process.env.SEED_ADMIN_EMAIL)
await captar(2)
await p.fill('input[name="password"]', process.env.SEED_ADMIN_PASSWORD)
await Promise.all([p.waitForURL(/\/admin\/?$/, { timeout: 60000 }), p.click('button[type="submit"]')])

// 2. Início, com a confraria escolhida
const org = await (await fetch(`${BASE}/api/organizacoes?where[identificador][equals]=${CONFRARIA}&limit=1`)).json()
const orgId = org.docs?.[0]?.id
await contexto.addCookies([{ name: 'payload-tenant', value: String(orgId), url: BASE }])
await p.goto(`${BASE}/admin`, { waitUntil: 'networkidle' })
await p.waitForSelector('.inicio-capitulo')
await captar(3)

// 3. Marcar um evento
await p.click('text=Marcar um capítulo ou evento')
await p.waitForURL(/eventos\/create/, { timeout: 60000 })
await p.waitForSelector('input[name="titulo"]')
await captar(1)
await p.fill('input[name="titulo"]', 'Prova de queijos de primavera')
await p.fill('input[name="local"]', 'Adega da Serra (exemplo)')
await p.fill('input[name="localidade"]', 'Serra Alta')
const data = new Date(Date.now() + 40 * 864e5)
const dataTexto = `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()} 18:00`
const campoInicio = p.locator('#field-inicio input, [id^="field-inicio"] input').first()
await campoInicio.fill(dataTexto)
await campoInicio.press('Escape')
await p.fill('textarea[name="resumo"]', 'Prova dos queijos da nova cura, com pão de centeio e mel.')
await captar(3)

// 4. Publicar e ver no site
await p.getByRole('button', { name: /^Publicar/ }).first().click()
await p.waitForTimeout(2500)
await captar(2)
const { docs } = await (await fetch(`${BASE}/api/eventos?where[titulo][equals]=${encodeURIComponent('Prova de queijos de primavera')}&limit=1`)).json()
const evento = docs?.[0]
if (evento) {
  await p.goto(`${BASE}/${CONFRARIA}/eventos/${evento.endereco}`, { waitUntil: 'networkidle' })
  await captar(4)
  // Limpar o evento de demonstração
  await p.goto(`${BASE}/admin/collections/eventos/${evento.id}`, { waitUntil: 'networkidle' })
  await p.evaluate(async (id) => {
    await fetch(`/api/eventos/${id}`, { method: 'DELETE', credentials: 'include' })
  }, evento.id)
}
await browser.close()

// 5. Juntar os quadros num GIF (cada quadro ~0,9 s), reduzido para 960 px
const pequenos = await Promise.all(quadros.map((q) => sharp(q).resize(960).png().toBuffer()))
await sharp(pequenos, { join: { animated: true } })
  .gif({ delay: pequenos.map(() => 900), loop: 0, effort: 7, colours: 128 })
  .toFile(path.join(PASTA, 'painel-demo.gif'))
console.log(`GIF gerado: mockups/painel-demo.gif (${quadros.length} quadros${evento ? '' : ', sem o passo "ver no site"'})`)
