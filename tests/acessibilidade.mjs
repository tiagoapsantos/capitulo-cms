// Teste automático de acessibilidade (WCAG 2.1 níveis A e AA) às páginas públicas, com axe-core.
// Requisitos: servidor a correr e exemplos criados (npm run exemplos). Usa o Microsoft Edge instalado.
// Uso: npm run testar:acessibilidade   (ou: node tests/acessibilidade.mjs http://localhost:3100)
import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'

const BASE = process.argv[2] || 'http://localhost:3100'
const C = '/confraria-queijo-serra-alta'
const F = '/federacao-serra-alta'

const PAGINAS = [
  '/',
  '/acessibilidade',
  '/privacidade',
  '/ajuda',
  F,
  `${F}/calendario`,
  `${F}/confrarias`,
  `${F}/noticias`,
  C,
  `${C}/produto`,
  `${C}/receitas/queijo-no-forno-com-mel-e-nozes`,
  `${C}/eventos`,
  `${C}/eventos/grande-capitulo-de-outono`,
  `${C}/noticias`,
  `${C}/galerias`,
  `${C}/galerias/momentos-da-confraria`,
  `${C}/orgaos-sociais`,
  `${C}/documentos`,
  `${C}/contactos`,
  `${C}/pesquisa?q=queijo`,
  `${C}/p/historia-da-confraria`,
]

// Navegador: Microsoft Edge instalado (por omissão) ou o Chromium do Playwright (NAVEGADOR=chromium, usado no GitHub Actions).
const canal = process.env.NAVEGADOR || 'msedge'
const browser = await chromium.launch({ headless: true, ...(canal === 'chromium' ? {} : { channel: canal }) })
const contexto = await browser.newContext({ viewport: { width: 1280, height: 900 } })
let total = 0

for (const caminho of PAGINAS) {
  const pagina = await contexto.newPage()
  const resposta = await pagina.goto(BASE + caminho, { waitUntil: 'networkidle' })
  if (!resposta || resposta.status() >= 400) {
    console.log(`ERRO  ${caminho} (HTTP ${resposta?.status()})`)
    total++
    await pagina.close()
    continue
  }
  const resultado = await new AxeBuilder({ page: pagina })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('nextjs-portal')
    .analyze()
  const problemas = resultado.violations
  total += problemas.length
  console.log(`${problemas.length ? 'FALHA' : 'OK   '} ${caminho}`)
  for (const p of problemas) {
    console.log(`      - [${p.impact}] ${p.id}: ${p.help} (${p.nodes.length}x)`)
    for (const n of p.nodes.slice(0, 2)) console.log(`        ${n.target.join(' ')}`)
  }
  await pagina.close()
}

await browser.close()
console.log(total ? `\n${total} problema(s) encontrados.` : `\nSem problemas em ${PAGINAS.length} páginas (WCAG 2.1 A/AA, testes automáticos).`)
process.exit(total ? 1 : 0)
