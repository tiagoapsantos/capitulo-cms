import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import {
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import {
  Cargos,
  Documentos,
  Eventos,
  Galerias,
  Menus,
  Noticias,
  Paginas,
  Produtos,
  Receitas,
} from './collections/conteudos'
import { Ficheiros } from './collections/Ficheiros'
import { Organizacoes } from './collections/Organizacoes'
import { temAcessoATodas, Utilizadores } from './collections/Utilizadores'
import { ptPT } from './i18n/pt-pt'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('Falta PAYLOAD_SECRET no .env (ver .env.example).')
}

// Endereço público do site (ex.: https://capitulo.exemplo.pt). Usado para proteger o painel contra pedidos
// vindos de outros sites (CSRF) e para as ligações geradas pelo Payload.
const SITE_URL = process.env.SITE_URL || 'http://localhost:3000'
const origensConfiaveis = [SITE_URL, 'http://localhost:3000', 'http://localhost:3100'].filter(
  (o, i, l) => l.indexOf(o) === i && (process.env.NODE_ENV !== 'production' || o === SITE_URL),
)

// Base de dados: PostgreSQL em produção (DATABASE_URL a começar por postgres://), SQLite em desenvolvimento.
const DATABASE_URL = process.env.DATABASE_URL || 'file:./dados/capitulo.db'
const baseDeDados = /^postgres(ql)?:\/\//.test(DATABASE_URL)
  ? postgresAdapter({ pool: { connectionString: DATABASE_URL } })
  : sqliteAdapter({ client: { url: DATABASE_URL } })

export default buildConfig({
  serverURL: SITE_URL,
  csrf: origensConfiaveis,
  cors: origensConfiaveis,
  // O site não usa GraphQL: desligado para reduzir a superfície de ataque.
  graphQL: { disable: true },
  upload: { limits: { fileSize: 10 * 1024 * 1024 } },
  admin: {
    user: Utilizadores.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Capítulo' },
    components: {
      beforeDashboard: ['/componentes/painel/Inicio#InicioPainel'],
      graphics: {
        Logo: '/componentes/painel/Marca#Logotipo',
        Icon: '/componentes/painel/Marca#Icone',
      },
    },
  },
  i18n: { supportedLanguages: { pt: ptPT }, fallbackLanguage: 'pt' },
  collections: [
    Noticias,
    Eventos,
    Paginas,
    Produtos,
    Receitas,
    Galerias,
    Cargos,
    Documentos,
    Menus,
    Ficheiros,
    Organizacoes,
    Utilizadores,
  ],
  // Editor de texto simples: só subtítulos, negrito, itálico, listas, ligações e imagens.
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      LinkFeature(),
      UploadFeature(),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: baseDeDados,
  sharp,
  plugins: [
    multiTenantPlugin({
      tenantsSlug: 'organizacoes',
      tenantField: { name: 'organizacao' },
      tenantsArrayField: { arrayFieldName: 'organizacoes', arrayTenantFieldName: 'organizacao' },
      tenantSelectorLabel: 'Organização',
      userHasAccessToAllTenants: temAcessoATodas,
      // As organizações são públicas (o site precisa delas) e o acesso de escrita é controlado em Organizacoes.ts.
      useTenantsCollectionAccess: false,
      collections: {
        noticias: {},
        eventos: {},
        paginas: {},
        produtos: {},
        receitas: {},
        galerias: {},
        cargos: {},
        documentos: {},
        menus: { isGlobal: true },
        ficheiros: {},
      },
    }),
  ],
})
