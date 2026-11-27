// Gera a DEMONSTRAÇÃO estática do site público (sem painel) para o GitHub Pages.
// Percorre o site a partir de "/", guarda cada página como HTML fixo e copia CSS, letras e imagens.
// Requisitos: servidor a correr (de preferência a versão de produção: npm run build && npm run start -- -p 3100)
// e exemplos fictícios criados (npm run exemplos).
// Uso: node scripts/exportar-demo.mjs [pasta-destino] [caminho-base] [endereco-do-servidor]
//      por omissão: ../capitulo-demo   /capitulo-demo   http://localhost:3100
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const DESTINO = path.resolve(process.argv[2] || path.join(process.cwd(), '..', 'capitulo-demo'))
const BASE = (process.argv[3] ?? '/capitulo-demo').replace(/\/$/, '')
const SERVIDOR = (process.argv[4] || 'http://localhost:3100').replace(/\/$/, '')
const PORTEFOLIO = 'https://tiagoapsantos.github.io/projects/capitulo/'

const ignorar = (p) => /^\/(admin|api\/(?!ficheiros\/file\/))/.test(p)
const ehFicheiro = (p) => /^\/(_next\/|api\/ficheiros\/file\/)/.test(p) || /\.[a-z0-9]{2,5}$/i.test(p)

// Ligações internas (href/src/srcset em HTML, url() em CSS) que começam por "/".
function ligacoes(texto) {
  const lista = []
  for (const m of texto.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) lista.push(m[1])
  for (const m of texto.matchAll(/srcset="([^"]+)"/g))
    for (const parte of m[1].split(',')) {
      const u = parte.trim().split(/\s+/)[0]
      if (u.startsWith('/') && !u.startsWith('//')) lista.push(u)
    }
  for (const m of texto.matchAll(/url\(\s*['"]?(\/(?!\/)[^'")]+)['"]?\s*\)/g)) lista.push(m[1])
  return lista.map((u) => u.replace(/&amp;/g, '&').split('#')[0]).filter(Boolean)
}

// Acrescenta o caminho-base a todas as ligações internas.
const comBase = (texto) =>
  texto
    .replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}/`)
    .replace(/srcset="([^"]+)"/g, (_, v) => `srcset="${v.replace(/(^|,\s*)\/(?!\/)/g, `$1${BASE}/`)}"`)
    .replace(/url\(\s*(['"]?)\/(?!\/)/g, `url($1${BASE}/`)

const AVISO = `<div style="background:#2a1d17;color:#fbf7f0;font:15px/1.5 system-ui,sans-serif;padding:10px 16px;text-align:center">
Demonstração com conteúdos fictícios. O painel de gestão (CMS) não está disponível nesta versão:
<a href="${PORTEFOLIO}" style="color:#fff;font-weight:700">ver o projeto e as imagens do painel</a>.</div>`

// Pesquisa na demonstração estática: lê ?q= e procura no índice do Pagefind (gerado no fim da exportação).
const PESQUISA = `(async () => {
  const f = document.querySelector('[data-pesquisa]'); const out = document.getElementById('resultados')
  const q = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 80)
  if (!f || !out || q.length < 2) return
  f.querySelector('input[name=q]').value = q
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  out.innerHTML = '<p class="pesquisa__estado" role="status">A pesquisar…</p>'
  try {
    const pf = await import('${BASE}/pagefind/pagefind.js')
    await pf.options({ baseUrl: '${BASE}/' })
    const r = await pf.search(q, { filters: { org: f.dataset.org } })
    const dados = await Promise.all(r.results.slice(0, 30).map((x) => x.data()))
    const n = dados.length
    out.innerHTML = '<p class="pesquisa__estado" role="status">' + (n === 1 ? '1 resultado' : n + ' resultados') + ' para «' + esc(q) + '»</p>' +
      (n ? '<ol class="pesquisa__lista">' + dados.map((d) => '<li><a href="' + esc(d.url) + '">' + esc(d.meta.title || d.url) + '</a><p>' + d.excerpt + '</p></li>').join('') + '</ol>'
         : '<p class="vazio">Experimente outra palavra, ou procure em Notícias e Eventos.</p>')
  } catch { out.innerHTML = '<p class="vazio">A pesquisa não está disponível neste momento.</p>' }
})()`

function tratarHtml(html) {
  let h = html
    // O site público não precisa de JavaScript; ficam só os dados estruturados (JSON-LD) dos eventos.
    .replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<link\b[^>]*\bas="script"[^>]*>/gi, '')
  // "Entrar no painel" leva ao projeto no portefólio (não há painel na demonstração).
  h = h.replace(/href="\/admin"/g, `href="${PORTEFOLIO}"`).replace(/>Entrar no painel</g, '>Ver imagens do painel<')
  h = comBase(h)
  h = h.replace(/<body([^>]*)>/, `<body$1>${AVISO}`)
  // Página de pesquisa: fica fora do índice e pesquisa no navegador com o Pagefind (não há servidor na demonstração).
  // (o formulário aponta para ".../pesquisa/": sem a barra final, o redirecionamento perde o "?q=").
  if (h.includes('data-pesquisa')) h = h.replace(/ data-pagefind-body=""/, '').replace(/(action="[^"?]*[^/"])"/g, '$1/"').replace('</body>', `<script>${PESQUISA}</script></body>`)
  // Demonstração com conteúdos fictícios: fora dos motores de pesquisa (a partilha nas redes continua a funcionar).
  h = h.replace('<head>', '<head><meta name="robots" content="noindex, nofollow"/>')
  return h
}

const guardar = async (destino, dados) => {
  await mkdir(path.dirname(destino), { recursive: true })
  await writeFile(destino, dados)
}

// Limpar o destino, mantendo o histórico Git
await mkdir(DESTINO, { recursive: true })
for (const nome of await readdir(DESTINO)) if (nome !== '.git') await rm(path.join(DESTINO, nome), { recursive: true, force: true })

const paginas = new Set()
const ficheiros = new Set()
const fila = ['/']
const avisos = []

while (fila.length) {
  const p = fila.shift()
  if (paginas.has(p) || ignorar(p)) continue
  paginas.add(p)
  if (p.includes('?')) {
    avisos.push(`ignorado (tem parâmetros): ${p}`)
    continue
  }
  const r = await fetch(SERVIDOR + p)
  if (!r.ok) {
    avisos.push(`HTTP ${r.status}: ${p}`)
    continue
  }
  if (!(r.headers.get('content-type') || '').includes('text/html')) {
    ficheiros.add(p)
    continue
  }
  const html = await r.text()
  for (const u of ligacoes(html)) {
    if (ignorar(u)) continue
    if (ehFicheiro(u.split('?')[0])) ficheiros.add(u)
    else if (!paginas.has(u)) fila.push(u)
  }
  await guardar(path.join(DESTINO, decodeURIComponent(p), 'index.html'), tratarHtml(html))
}

const copiados = new Set()
const filaFicheiros = [...ficheiros]
while (filaFicheiros.length) {
  const f = filaFicheiros.shift()
  if (copiados.has(f)) continue
  copiados.add(f)
  if (f.includes('?')) {
    avisos.push(`ficheiro com parâmetros ignorado: ${f}`)
    continue
  }
  if (/\.js$/.test(f)) continue
  const r = await fetch(SERVIDOR + f)
  if (!r.ok) {
    avisos.push(`HTTP ${r.status} (ficheiro): ${f}`)
    continue
  }
  let dados = Buffer.from(await r.arrayBuffer())
  if (/\.css$/.test(f)) {
    const css = dados.toString('utf8')
    for (const u of ligacoes(css)) filaFicheiros.push(u)
    dados = Buffer.from(comBase(css))
  }
  await guardar(path.join(DESTINO, decodeURIComponent(f)), dados)
}

// Página "não encontrada", sem Jekyll (senão a pasta _next é ignorada) e um README curto.
const r404 = await fetch(SERVIDOR + '/pagina-que-nao-existe-xyz')
await guardar(path.join(DESTINO, '404.html'), tratarHtml(await r404.text()))
await guardar(path.join(DESTINO, '.nojekyll'), '')
// Nota: num site de projeto do GitHub Pages, o robots.txt só conta na raiz do domínio; o "noindex" de cada página é que protege.
await guardar(path.join(DESTINO, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
await guardar(
  path.join(DESTINO, 'README.md'),
  `# Capítulo · demonstração\n\nVersão estática (sem painel) do site público do [Capítulo](${PORTEFOLIO}), com conteúdos fictícios.\nGerada automaticamente com \`scripts/exportar-demo.mjs\` a partir do código em https://github.com/tiagoapsantos/capitulo-cms.\nFotografias: Unsplash (Licença Unsplash).\n`,
)

// Índice da pesquisa (Pagefind), na pasta pagefind/ da demonstração.
execFileSync(process.execPath, [path.join('node_modules', 'pagefind', 'lib', 'runner', 'bin.cjs'), '--site', DESTINO], { stdio: 'inherit' })

console.log(`Páginas: ${paginas.size} | Ficheiros: ${copiados.size} | Destino: ${DESTINO}`)
for (const a of avisos) console.log('AVISO ' + a)
