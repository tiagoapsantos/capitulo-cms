import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import config from '@/payload.config'
import type { Ficheiro, Organizacoe } from '@/payload-types'

export type Organizacao = Organizacoe

export const obterPayload = cache(async () => getPayload({ config: await config }))

/** Organização pelo identificador do endereço (ex.: /confraria-do-queijo-da-serra). */
export const obterOrganizacao = cache(async (identificador: string): Promise<Organizacao | null> => {
  const payload = await obterPayload()
  const { docs } = await payload.find({
    collection: 'organizacoes',
    where: { identificador: { equals: identificador } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

export const moduloLigado = (org: Organizacao, modulo: string): boolean =>
  Array.isArray(org.modulos) ? org.modulos.includes(modulo as never) : true

type ColecaoConteudo = 'noticias' | 'eventos' | 'paginas' | 'produtos' | 'receitas' | 'galerias' | 'cargos' | 'documentos'

/** Lista conteúdos publicados de uma organização (o público nunca vê rascunhos). */
export async function listar<T = unknown>(
  colecao: ColecaoConteudo,
  orgId: number | string,
  opcoes: { limite?: number; ordem?: string; onde?: Where } = {},
): Promise<T[]> {
  const payload = await obterPayload()
  const { docs } = await payload.find({
    collection: colecao,
    where: { and: [{ organizacao: { equals: orgId } }, ...(opcoes.onde ? [opcoes.onde] : [])] },
    limit: opcoes.limite ?? 100,
    sort: opcoes.ordem,
    depth: 1,
    overrideAccess: false,
  })
  return docs as T[]
}

/** Um conteúdo pelo endereço (slug), dentro da organização. */
export async function obterPorEndereco<T = unknown>(colecao: ColecaoConteudo, orgId: number | string, endereco: string): Promise<T | null> {
  const lista = await listar<T>(colecao, orgId, { limite: 1, onde: { endereco: { equals: endereco } } })
  return lista[0] ?? null
}

/** Confrarias de uma federação. */
export async function confrariasDe(federacaoId: number | string): Promise<Organizacao[]> {
  const payload = await obterPayload()
  const { docs } = await payload.find({
    collection: 'organizacoes',
    where: { and: [{ tipo: { equals: 'confraria' } }, { federacao: { equals: federacaoId } }] },
    sort: 'nome',
    limit: 200,
    depth: 1,
  })
  return docs
}

/** Eventos partilhados por todas as confrarias de uma federação (calendário comum), a partir de hoje. */
export async function calendarioDaFederacao(federacaoId: number | string, limite = 50) {
  const confrarias = await confrariasDe(federacaoId)
  const ids = [federacaoId, ...confrarias.map((c) => c.id)]
  const payload = await obterPayload()
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const { docs } = await payload.find({
    collection: 'eventos',
    where: {
      and: [
        { organizacao: { in: ids } },
        { partilharComFederacao: { equals: true } },
        { inicio: { greater_than_equal: hoje.toISOString() } },
      ],
    },
    sort: 'inicio',
    limit: limite,
    depth: 1,
    overrideAccess: false,
  })
  return docs
}

/**
 * Imagem de capa de uma organização para cartões: o emblema; se não houver, a fotografia do produto;
 * se não houver, a primeira fotografia da galeria mais recente.
 */
export const capaDaOrganizacao = cache(async (org: Organizacao): Promise<unknown> => {
  if (org.emblema && typeof org.emblema === 'object') return org.emblema
  const [produto] = await listar<{ imagem?: unknown }>('produtos', org.id, { limite: 1 })
  if (produto?.imagem) return produto.imagem
  const [galeria] = await listar<{ fotografias?: Array<{ imagem?: unknown }> }>('galerias', org.id, { limite: 1, ordem: '-data' })
  return galeria?.fotografias?.[0]?.imagem ?? null
})

/** Endereço de uma imagem (tamanho preferido, se existir). */
export function urlImagem(img: unknown, tamanho?: 'miniatura' | 'cartao' | 'largo'): string | null {
  if (!img || typeof img !== 'object') return null
  const f = img as Ficheiro
  const url = (tamanho && f.sizes?.[tamanho]?.url) || f.url
  // Endereço relativo: funciona em qualquer domínio (cada confraria pode ter o seu) e na versão estática.
  return url ? url.replace(/^https?:\/\/[^/]+(?=\/api\/ficheiros\/)/, '') : null
}

export const textoAlt = (img: unknown): string => (img && typeof img === 'object' ? ((img as Ficheiro).alt ?? '') : '')

const fmt = (opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', ...opcoes })

export const dataCurta = (iso?: string | null) => (iso ? fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : '')
export const dataHora = (iso?: string | null) =>
  iso ? fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : ''
export const diaMes = (iso?: string | null) => {
  if (!iso) return { dia: '', mes: '' }
  const d = new Date(iso)
  return { dia: fmt({ day: '2-digit' }).format(d), mes: fmt({ month: 'short' }).format(d).replace('.', '') }
}
