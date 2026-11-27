// Gera os 2 mockups do portefólio (página inicial do site e Início do CMS) a partir das páginas reais.
// Requisitos: servidor a correr (npm run dev -- -p 3100), exemplos criados (npm run exemplos),
// conta de teste no .env (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD) e Microsoft Edge instalado.
// Uso: node mockups/gerar.mjs [endereco-base]   (por omissão http://localhost:3100)
import { chromium } from '@playwright/test'
import { config } from 'dotenv'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

config({ quiet: true })
const BASE = process.argv[2] || 'http://localhost:3100'
const PASTA = path.dirname(fileURLToPath(import.meta.url))
const CONFRARIA = 'confraria-queijo-serra-alta'
const LARGURA = 1440
const ALTURA = 900

// Navegador: Microsoft Edge instalado (por omissão) ou o Chromium do Playwright (NAVEGADOR=chromium, usado no GitHub Actions).
const canal = process.env.NAVEGADOR || 'msedge'
const browser = await chromium.launch({ headless: true, ...(canal === 'chromium' ? {} : { channel: canal }) })
const contexto = await browser.newContext({ viewport: { width: LARGURA, height: ALTURA }, colorScheme: 'light', deviceScaleFactor: 1 })
const pagina = await contexto.newPage()
await mkdir(path.join(PASTA, 'capturas'), { recursive: true })
// Esconder o botão de desenvolvimento do Next.js nas capturas.
const semIndicador = () => pagina.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })

// 1. Página inicial do site (uma confraria de exemplo)
await pagina.goto(`${BASE}/${CONFRARIA}`, { waitUntil: 'networkidle' })
await semIndicador()
await pagina.waitForTimeout(800)
const capturaSite = path.join(PASTA, 'capturas', 'site-inicio.png')
await pagina.screenshot({ path: capturaSite })

// 2. Início do CMS (entra com a conta de teste; a palavra-passe nunca é mostrada)
const email = process.env.SEED_ADMIN_EMAIL
const palavraPasse = process.env.SEED_ADMIN_PASSWORD
if (!email || !palavraPasse) throw new Error('Faltam SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD no .env')
const org = await (await fetch(`${BASE}/api/organizacoes?where[identificador][equals]=${CONFRARIA}&limit=1`)).json()
const orgId = org.docs?.[0]?.id
await pagina.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' })
await pagina.fill('input[name="email"]', email)
await pagina.fill('input[name="password"]', palavraPasse)
await Promise.all([pagina.waitForURL(/\/admin\/?$/, { timeout: 60000 }), pagina.click('button[type="submit"]')])
// Escolher a confraria no seletor (cookie do plugin) depois de entrar e recarregar o Início.
if (orgId) await contexto.addCookies([{ name: 'payload-tenant', value: String(orgId), url: BASE }])
await pagina.goto(`${BASE}/admin`, { waitUntil: 'networkidle' })
await pagina.waitForSelector('.inicio-capitulo', { timeout: 60000 })
await semIndicador()
await pagina.waitForTimeout(1200)
const capturaCms = path.join(PASTA, 'capturas', 'cms-inicio.png')
await pagina.screenshot({ path: capturaCms })

// 3. Compor os mockups (moldura de navegador sobre fundo da marca)
const molde = await readFile(path.join(PASTA, 'molde.html'), 'utf8')
const compor = async (captura, endereco, titulo, legenda, saida) => {
  const b64 = (await readFile(captura)).toString('base64')
  const html = molde
    .replace('{{IMAGEM}}', `data:image/png;base64,${b64}`)
    .replace('{{ENDERECO}}', endereco)
    .replaceAll('{{TITULO}}', titulo)
    .replace('{{LEGENDA}}', legenda)
  const p = await contexto.newPage()
  await p.setViewportSize({ width: 1600, height: 1160 })
  await p.setContent(html, { waitUntil: 'load' })
  await p.screenshot({ path: path.join(PASTA, saida) })
  await writeFile(path.join(PASTA, saida.replace('.png', '.html')), html.replace(`data:image/png;base64,${b64}`, `capturas/${path.basename(captura)}`))
  await p.close()
}
await compor(
  capturaSite,
  'confrariadoqueijo.exemplo/',
  'Capítulo · site de uma confraria',
  'Página inicial gerada pelo CMS: produto, próximos capítulos, notícias e receitas. Conteúdos fictícios.',
  'mockup-site.png',
)
await compor(
  capturaCms,
  'confrariadoqueijo.exemplo/admin',
  'Capítulo · painel de gestão',
  'Início do painel: atalhos para as tarefas mais comuns, alterações recentes e listas por grupo.',
  'mockup-cms.png',
)

await browser.close()
console.log('Mockups gerados: mockups/mockup-site.png e mockups/mockup-cms.png')
