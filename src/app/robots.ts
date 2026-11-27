import type { MetadataRoute } from 'next'

import { absoluto } from '@/lib/seo'

/**
 * robots.txt: os motores de pesquisa podem ver o site público, mas não o painel nem a API.
 * Na demonstração estática este ficheiro é substituído por um que bloqueia tudo (conteúdos fictícios).
 */
// Gerado a cada pedido, para usar o SITE_URL do servidor (e não o do momento da compilação).
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: absoluto('/sitemap.xml'),
  }
}
