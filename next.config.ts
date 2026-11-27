import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const producao = process.env.NODE_ENV === 'production'

/**
 * Cabeçalhos de segurança em todas as respostas:
 * - nosniff: o navegador não "adivinha" o tipo de um ficheiro.
 * - Referrer-Policy: ao sair para outro site não envia o endereço completo.
 * - frame-ancestors / X-Frame-Options: nenhum outro site mostra estas páginas numa moldura (clickjacking).
 * - Permissions-Policy: o site não usa câmara, microfone nem localização.
 * - base-uri / form-action / object-src: limitam injeções de HTML.
 * - HSTS (só em produção, com HTTPS): o navegador passa a usar sempre HTTPS.
 */
const cabecalhos = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  ...(producao ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    localPatterns: [{ pathname: '/api/ficheiros/file/**' }],
  },
  async headers() {
    return [
      { source: '/:caminho*', headers: cabecalhos },
      // Respostas da API com dados de utilizadores: o navegador não as guarda.
      { source: '/api/utilizadores/:caminho*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
