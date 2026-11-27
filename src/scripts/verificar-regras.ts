/**
 * Verifica as regras principais do CMS numa base de dados de desenvolvimento e limpa tudo no fim.
 * Correr com: npm run verificar:regras (com o servidor parado).
 */
import { getPayload } from 'payload'

import config from '../payload.config'

const payload = await getPayload({ config })
const resultados: Array<[string, boolean]> = []
const verificar = (nome: string, ok: boolean) => resultados.push([nome, ok])
const sufixo = Date.now().toString(36)
const hoje = new Date().toISOString()

const criados: Array<{ collection: 'organizacoes' | 'utilizadores' | 'noticias' | 'eventos' | 'paginas'; id: number | string }> = []

try {
  // Numa base de dados vazia (ex.: GitHub Actions), o primeiro utilizador criado fica administrador.
  // Cria-se primeiro um administrador temporário, para os perfis de teste ficarem com o perfil pedido.
  const { totalDocs } = await payload.count({ collection: 'utilizadores' })
  if (totalDocs === 0) {
    const adminTemp = await payload.create({
      collection: 'utilizadores',
      data: {
        email: `admin-temp-${sufixo}@exemplo.test`,
        password: `Teste-${sufixo}-${Math.random().toString(36).slice(2)}`,
        nome: 'Administrador temporário',
        perfil: 'admin',
      },
    })
    criados.push({ collection: 'utilizadores', id: adminTemp.id })
  }

  const federacao = await payload.create({
    collection: 'organizacoes',
    data: { nome: 'Federação de teste', identificador: `fed-${sufixo}`, tipo: 'federacao' },
  })
  criados.push({ collection: 'organizacoes', id: federacao.id })
  const confraria = await payload.create({
    collection: 'organizacoes',
    data: { nome: 'Confraria de teste', identificador: `conf-${sufixo}`, tipo: 'confraria', federacao: federacao.id },
  })
  criados.push({ collection: 'organizacoes', id: confraria.id })
  const outra = await payload.create({
    collection: 'organizacoes',
    data: { nome: 'Outra confraria', identificador: `outra-${sufixo}`, tipo: 'confraria', federacao: federacao.id },
  })
  criados.push({ collection: 'organizacoes', id: outra.id })

  const editor = await payload.create({
    collection: 'utilizadores',
    data: {
      email: `editor-${sufixo}@exemplo.test`,
      password: `Teste-${sufixo}-${Math.random().toString(36).slice(2)}`,
      nome: 'Editor de teste',
      perfil: 'editor',
      organizacoes: [{ organizacao: confraria.id }],
    },
  })
  criados.push({ collection: 'utilizadores', id: editor.id })

  // Rascunho e publicado
  const rascunho = await payload.create({
    collection: 'noticias',
    draft: true,
    data: { data: hoje, titulo: 'Notícia em rascunho', organizacao: confraria.id, _status: 'draft' },
  })
  criados.push({ collection: 'noticias', id: rascunho.id })
  const publicada = await payload.create({
    collection: 'noticias',
    draft: false,
    data: { data: hoje, titulo: 'Capítulo de Outono à Mesa', organizacao: confraria.id, _status: 'published' },
  })
  criados.push({ collection: 'noticias', id: publicada.id })

  verificar('Endereço gerado a partir do título', publicada.endereco === 'capitulo-de-outono-a-mesa')

  const publicoVe = await payload.find({ collection: 'noticias', draft: false, overrideAccess: false, where: { organizacao: { equals: confraria.id } } })
  verificar('O público só vê notícias publicadas', publicoVe.docs.length === 1 && publicoVe.docs[0].id === publicada.id)

  // Editor: pode criar notícias da sua confraria
  const daEditor = await payload.create({
    collection: 'noticias',
    draft: false,
    overrideAccess: false,
    user: editor,
    data: { data: hoje, titulo: 'Notícia do editor', organizacao: confraria.id, _status: 'published' },
  })
  criados.push({ collection: 'noticias', id: daEditor.id })
  verificar('Editor cria notícias da sua confraria', Boolean(daEditor.id))

  // Editor: não pode criar páginas
  let editorCriouPagina = false
  try {
    const p = await payload.create({ collection: 'paginas', draft: false, overrideAccess: false, user: editor, data: { titulo: 'Não devia', organizacao: confraria.id } })
    criados.push({ collection: 'paginas', id: p.id })
    editorCriouPagina = true
  } catch {
    editorCriouPagina = false
  }
  verificar('Editor não cria páginas', !editorCriouPagina)

  // Editor: não pode promover-se
  let promoveu = false
  try {
    const u = await payload.update({ collection: 'utilizadores', id: editor.id, overrideAccess: false, user: editor, data: { perfil: 'admin' } })
    promoveu = u.perfil === 'admin'
  } catch {
    promoveu = false
  }
  verificar('Editor não se promove a administrador', !promoveu)

  // Editor: não vê rascunhos de outra confraria nem cria lá conteúdos
  const rascunhoOutra = await payload.create({
    collection: 'noticias',
    draft: true,
    data: { data: hoje, titulo: 'Rascunho de outra confraria', organizacao: outra.id, _status: 'draft' },
  })
  criados.push({ collection: 'noticias', id: rascunhoOutra.id })
  const editorVe = await payload.find({ collection: 'noticias', overrideAccess: false, user: editor, draft: true, limit: 100 })
  verificar('Editor não vê conteúdos de outra confraria', !editorVe.docs.some((d) => d.id === rascunhoOutra.id))

  let criouNaOutra = false
  try {
    const n = await payload.create({ collection: 'noticias', draft: false, overrideAccess: false, user: editor, data: { data: hoje, titulo: 'Intrusa', organizacao: outra.id } })
    criados.push({ collection: 'noticias', id: n.id })
    criouNaOutra = (typeof n.organizacao === 'object' ? n.organizacao?.id : n.organizacao) === outra.id
  } catch {
    criouNaOutra = false
  }
  verificar('Editor não cria conteúdos noutra confraria', !criouNaOutra)

  // Evento partilhado
  const evento = await payload.create({
    collection: 'eventos',
    draft: false,
    data: { titulo: 'Grande Capítulo', tipo: 'capitulo', inicio: new Date().toISOString(), local: 'Salão nobre', organizacao: confraria.id, _status: 'published' },
  })
  criados.push({ collection: 'eventos', id: evento.id })
  verificar('Evento partilhado com a federação por omissão', evento.partilharComFederacao === true)

  // Gestor de confraria: só mexe na sua organização
  const gestor = await payload.create({
    collection: 'utilizadores',
    data: {
      email: `gestor-${sufixo}@exemplo.test`,
      password: `Teste-${sufixo}-${Math.random().toString(36).slice(2)}`,
      nome: 'Gestor de teste',
      perfil: 'gestor-confraria',
      organizacoes: [{ organizacao: confraria.id }],
    },
  })
  criados.push({ collection: 'utilizadores', id: gestor.id })

  let alterouOutra = false
  try {
    const o = await payload.update({ collection: 'organizacoes', id: outra.id, overrideAccess: false, user: gestor, data: { lema: 'Alterado por intruso' } })
    alterouOutra = o.lema === 'Alterado por intruso'
  } catch {
    alterouOutra = false
  }
  verificar('Gestor não altera outra confraria', !alterouOutra)

  let alterouPropria = false
  try {
    const o = await payload.update({ collection: 'organizacoes', id: confraria.id, overrideAccess: false, user: gestor, data: { lema: 'Novo lema' } })
    alterouPropria = o.lema === 'Novo lema'
  } catch (e) {
    console.log('Motivo (gestor na sua confraria):', (e as Error).message)
    alterouPropria = false
  }
  verificar('Gestor altera a sua confraria', alterouPropria)

  let mudouTipo = false
  try {
    const o = await payload.update({ collection: 'organizacoes', id: confraria.id, overrideAccess: false, user: gestor, data: { tipo: 'federacao' } })
    mudouTipo = o.tipo === 'federacao'
  } catch {
    mudouTipo = false
  }
  verificar('Gestor não muda o tipo da organização', !mudouTipo)

  let criouOrg = false
  try {
    const o = await payload.create({ collection: 'organizacoes', overrideAccess: false, user: gestor, data: { nome: 'Nova', identificador: `nova-${sufixo}`, tipo: 'confraria' } })
    criados.push({ collection: 'organizacoes', id: o.id })
    criouOrg = true
  } catch {
    criouOrg = false
  }
  verificar('Gestor não cria organizações', !criouOrg)

  const editorOutra = await payload.create({
    collection: 'utilizadores',
    data: {
      email: `editor-outra-${sufixo}@exemplo.test`,
      password: `Teste-${sufixo}-${Math.random().toString(36).slice(2)}`,
      nome: 'Editor de outra confraria',
      perfil: 'editor',
      organizacoes: [{ organizacao: outra.id }],
    },
  })
  criados.push({ collection: 'utilizadores', id: editorOutra.id })
  const gestorVe = await payload.find({ collection: 'utilizadores', overrideAccess: false, user: gestor, limit: 200 })
  verificar('Gestor não vê utilizadores de outra confraria', !gestorVe.docs.some((u) => u.id === editorOutra.id))

  let apagouOutro = false
  try {
    await payload.delete({ collection: 'utilizadores', id: editorOutra.id, overrideAccess: false, user: gestor })
    apagouOutro = !(await payload.findByID({ collection: 'utilizadores', id: editorOutra.id }).catch(() => null))
  } catch {
    apagouOutro = false
  }
  verificar('Gestor não apaga utilizadores de outra confraria', !apagouOutro)

  let criouAdmin = false
  try {
    const u = await payload.create({
      collection: 'utilizadores',
      overrideAccess: false,
      user: gestor,
      data: {
        email: `promovido-${sufixo}@exemplo.test`,
        password: `Teste-${sufixo}-${Math.random().toString(36).slice(2)}`,
        nome: 'Tentativa',
        perfil: 'admin',
        organizacoes: [{ organizacao: confraria.id }],
      },
    })
    criados.push({ collection: 'utilizadores', id: u.id })
    criouAdmin = u.perfil === 'admin'
  } catch {
    criouAdmin = false
  }
  verificar('Gestor não cria administradores', !criouAdmin)

  const publicoUtilizadores = await payload.find({ collection: 'utilizadores', overrideAccess: false, limit: 1 }).catch(() => ({ docs: [] as unknown[] }))
  verificar('O público não vê utilizadores', publicoUtilizadores.docs.length === 0)
} finally {
  for (const c of criados.reverse()) {
    await payload.delete({ collection: c.collection, id: c.id }).catch(() => undefined)
  }
}

let falhas = 0
for (const [nome, ok] of resultados) {
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}`)
  if (!ok) falhas++
}
console.log(falhas ? `${falhas} verificação(ões) falharam.` : `Todas as ${resultados.length} verificações passaram.`)
process.exit(falhas ? 1 : 0)
