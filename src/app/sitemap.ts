import type { MetadataRoute } from 'next'

import { obterPayload } from '@/lib/dados'
import { absoluto } from '@/lib/seo'

// Atualiza-se de hora a hora (conteúdos novos entram sem recompilar o site).
export const revalidate = 3600

/** Mapa do site (sitemap.xml): todas as páginas públicas publicadas, para os motores de pesquisa. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await obterPayload()
  const { docs: orgs } = await payload.find({ collection: 'organizacoes', limit: 500, depth: 0 })
  const porId = new Map(orgs.map((o) => [o.id, o.identificador]))
  const entradas: MetadataRoute.Sitemap = [{ url: absoluto('/'), changeFrequency: 'weekly', priority: 0.5 }]

  for (const o of orgs) {
    const base = `/${o.identificador}`
    entradas.push({ url: absoluto(base), lastModified: o.updatedAt, changeFrequency: 'weekly', priority: 1 })
    const secoes = o.tipo === 'federacao' ? ['confrarias', 'calendario', 'noticias'] : ['produto', 'eventos', 'noticias', 'galerias', 'orgaos-sociais', 'contactos']
    for (const s of secoes) entradas.push({ url: absoluto(`${base}/${s}`), changeFrequency: 'weekly', priority: 0.6 })
  }

  const colecoes = [
    ['noticias', 'noticias'],
    ['eventos', 'eventos'],
    ['receitas', 'receitas'],
    ['galerias', 'galerias'],
    ['paginas', 'p'],
  ] as const
  for (const [colecao, caminho] of colecoes) {
    const { docs } = await payload.find({ collection: colecao, limit: 2000, depth: 0, overrideAccess: false })
    for (const d of docs) {
      const org = porId.get(typeof d.organizacao === 'object' && d.organizacao ? d.organizacao.id : (d.organizacao as number))
      if (!org || !d.endereco) continue
      entradas.push({ url: absoluto(`/${org}/${caminho}/${d.endereco}`), lastModified: d.updatedAt, priority: 0.7 })
    }
  }
  return entradas
}
