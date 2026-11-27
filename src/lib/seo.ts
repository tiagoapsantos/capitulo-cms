/**
 * Metadados para partilha (Open Graph / redes sociais) e motores de pesquisa.
 * Os endereços são absolutos (as redes sociais precisam deles) e usam SITE_URL,
 * que na demonstração estática inclui o caminho-base.
 */
import type { Metadata } from 'next'

import { enderecoPublico } from '@/lib/ics'
import { textoAlt, urlImagem, type Organizacao } from '@/lib/dados'

const absoluto = (caminho: string) => `${enderecoPublico()}${caminho.startsWith('/') ? caminho : `/${caminho}`}`

/** Corta um texto para descrição (cerca de 160 carateres, sem partir palavras). */
export const resumir = (texto?: string | null, max = 160): string | undefined => {
  if (!texto) return undefined
  const limpo = texto.replace(/\s+/g, ' ').trim()
  if (limpo.length <= max) return limpo
  return `${limpo.slice(0, max).replace(/\s+\S*$/, '')}…`
}

export function metadadosPartilha({
  titulo,
  descricao,
  caminho,
  imagem,
  org,
  tipo = 'website',
}: {
  titulo: string
  descricao?: string | null
  caminho: string
  imagem?: unknown
  org?: Organizacao | null
  tipo?: 'website' | 'article'
}): Metadata {
  const url = absoluto(caminho)
  const img = urlImagem(imagem, 'largo') ?? urlImagem(imagem)
  const desc = resumir(descricao)
  return {
    title: titulo,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      type: tipo,
      url,
      title: titulo,
      description: desc,
      siteName: org?.nome ?? 'Capítulo',
      locale: 'pt_PT',
      ...(img ? { images: [{ url: absoluto(img), alt: textoAlt(imagem) || titulo }] } : {}),
    },
    twitter: {
      card: img ? 'summary_large_image' : 'summary',
      title: titulo,
      description: desc,
      ...(img ? { images: [absoluto(img)] } : {}),
    },
  }
}

export { absoluto }
