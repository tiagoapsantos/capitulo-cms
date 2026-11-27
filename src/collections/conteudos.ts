import type { CollectionConfig } from 'payload'

import { podeEditar, publicadoOuSessao, publico } from '../access/perfis'
import { campoEndereco, campoImagem, validarHttps } from '../fields/comuns'

/**
 * Coleções de conteúdo de cada organização (PLANO.md, secção 3).
 * Todas ficam ligadas a uma organização pelo plugin multi-cliente (campo "organizacao").
 */

const acesso = (editorPode: boolean, comRascunhos = true): CollectionConfig['access'] => ({
  read: comRascunhos ? publicadoOuSessao : publico,
  create: podeEditar(editorPode),
  update: podeEditar(editorPode),
  delete: podeEditar(editorPode),
})

const rascunhos: CollectionConfig['versions'] = { drafts: true, maxPerDoc: 20 }

type Doc = Record<string, unknown> & { organizacao?: unknown; endereco?: string | null }

/**
 * Opções comuns do painel: grupo do menu, esconder do editor o que ele não pode usar,
 * e o botão "Ver no site" (abre a página pública da organização).
 */
const painel = (
  grupo: string,
  editorPode: boolean,
  caminho?: (doc: Doc) => string | null,
): Pick<NonNullable<CollectionConfig['admin']>, 'group' | 'hidden' | 'preview'> => ({
  group: grupo,
  hidden: ({ user }) => !editorPode && (user as { perfil?: string } | null)?.perfil === 'editor',
  ...(caminho
    ? {
        preview: async (doc, { req }) => {
          const org = doc.organizacao
          const id = typeof org === 'object' && org ? (org as { id: number }).id : org
          if (!id) return null
          const o = await req.payload
            .findByID({ collection: 'organizacoes', id: id as number, depth: 0 })
            .catch(() => null)
          const resto = caminho(doc as Doc)
          return o && resto !== null ? `/${o.identificador}${resto}` : null
        },
      }
    : {}),
})

const GRUPO_CONTEUDOS = 'Conteúdos'
const GRUPO_ORGANIZACAO = 'A organização'
const GRUPO_SITE = 'Configuração do site'

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: {
    ...painel(GRUPO_ORGANIZACAO, false, (d) => '/p/' + d.endereco),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'updatedAt', '_status'],
    description: 'Textos fixos do site: história, trajes, sobre nós.',
  },
  access: acesso(false),
  versions: rascunhos,
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'entrada',
      label: 'Entrada',
      type: 'textarea',
      admin: { description: 'Uma ou duas frases de apresentação, em destaque no topo.' },
    },
    campoImagem(),
    { name: 'conteudo', label: 'Texto', type: 'richText' },
    campoEndereco(),
  ],
}

export const Noticias: CollectionConfig = {
  slug: 'noticias',
  labels: { singular: 'Notícia', plural: 'Notícias' },
  admin: {
    ...painel(GRUPO_CONTEUDOS, true, (d) => '/noticias/' + d.endereco),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'data', '_status'],
  },
  access: acesso(true),
  versions: rascunhos,
  defaultSort: '-data',
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'resumo',
      label: 'Resumo',
      type: 'textarea',
      admin: { description: 'Uma ou duas frases para a lista de notícias.' },
    },
    campoImagem(),
    { name: 'conteudo', label: 'Texto', type: 'richText' },
    {
      name: 'data',
      label: 'Data',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { displayFormat: 'dd/MM/yyyy' } },
    },
    campoEndereco(),
  ],
}

export const Eventos: CollectionConfig = {
  slug: 'eventos',
  labels: { singular: 'Evento', plural: 'Capítulos e eventos' },
  admin: {
    ...painel(GRUPO_CONTEUDOS, true, (d) => '/eventos/' + d.endereco),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'inicio', 'tipo', '_status'],
    description: 'Capítulos, entronizações, feiras e outros eventos com data.',
  },
  access: acesso(true),
  versions: rascunhos,
  defaultSort: 'inicio',
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          required: true,
          defaultValue: 'capitulo',
          options: [
            { label: 'Capítulo', value: 'capitulo' },
            { label: 'Entronização', value: 'entronizacao' },
            { label: 'Feira / festival', value: 'feira' },
            { label: 'Prova / degustação', value: 'prova' },
            { label: 'Outro', value: 'outro' },
          ],
        },
        {
          name: 'inicio',
          label: 'Início',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } },
        },
        {
          name: 'fim',
          label: 'Fim (opcional)',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'local',
          label: 'Local',
          type: 'text',
          required: true,
          admin: { description: 'Ex.: Salão nobre da Câmara Municipal' },
        },
        { name: 'localidade', label: 'Localidade', type: 'text' },
      ],
    },
    {
      name: 'mapa',
      label: 'Ligação para o mapa',
      type: 'text',
      validate: validarHttps,
      admin: { description: 'Ex.: endereço do OpenStreetMap ou Google Maps (https://...).' },
    },
    campoImagem(),
    { name: 'resumo', label: 'Resumo', type: 'textarea' },
    {
      name: 'programa',
      label: 'Programa',
      type: 'array',
      labels: { singular: 'Momento', plural: 'Programa' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'hora',
              label: 'Hora',
              type: 'text',
              admin: { width: '20%', description: 'Ex.: 10h30' },
            },
            { name: 'descricao', label: 'O quê', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'conteudo', label: 'Mais informação', type: 'richText' },
    {
      name: 'partilharComFederacao',
      label: 'Mostrar no calendário da federação',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    campoEndereco(),
  ],
}

export const Produtos: CollectionConfig = {
  slug: 'produtos',
  labels: { singular: 'Produto', plural: 'Produtos' },
  admin: {
    ...painel(GRUPO_ORGANIZACAO, false, () => '/produto'),
    useAsTitle: 'nome',
    description: 'O produto que a confraria defende e divulga.',
  },
  access: acesso(false),
  versions: rascunhos,
  fields: [
    { name: 'nome', label: 'Nome', type: 'text', required: true },
    { name: 'resumo', label: 'Resumo', type: 'textarea' },
    campoImagem(),
    { name: 'regiao', label: 'Região de origem', type: 'text' },
    {
      name: 'caracteristicas',
      label: 'Características',
      type: 'array',
      labels: { singular: 'Característica', plural: 'Características' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'rotulo',
              label: 'Característica',
              type: 'text',
              required: true,
              admin: { description: 'Ex.: Cura' },
            },
            {
              name: 'valor',
              label: 'Valor',
              type: 'text',
              required: true,
              admin: { description: 'Ex.: 60 dias' },
            },
          ],
        },
      ],
    },
    { name: 'historia', label: 'História e tradição', type: 'richText' },
    {
      name: 'ondeProvar',
      label: 'Onde provar ou comprar',
      type: 'array',
      labels: { singular: 'Local', plural: 'Locais' },
      admin: { description: 'Só divulgação: a plataforma não vende nada.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'nome', label: 'Nome', type: 'text', required: true },
            { name: 'localidade', label: 'Localidade', type: 'text' },
            { name: 'ligacao', label: 'Site (opcional)', type: 'text', validate: validarHttps },
          ],
        },
      ],
    },
    campoEndereco('nome'),
  ],
}

export const Receitas: CollectionConfig = {
  slug: 'receitas',
  labels: { singular: 'Receita', plural: 'Receitas' },
  admin: {
    ...painel(GRUPO_CONTEUDOS, false, (d) => '/receitas/' + d.endereco),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'produto', '_status'],
  },
  access: acesso(false),
  versions: rascunhos,
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    campoImagem(),
    {
      type: 'row',
      fields: [
        {
          name: 'tempo',
          label: 'Tempo de preparação',
          type: 'text',
          admin: { description: 'Ex.: 45 minutos' },
        },
        { name: 'doses', label: 'Doses', type: 'number', min: 1 },
        { name: 'produto', label: 'Produto', type: 'relationship', relationTo: 'produtos' },
      ],
    },
    {
      name: 'ingredientes',
      label: 'Ingredientes',
      type: 'array',
      labels: { singular: 'Ingrediente', plural: 'Ingredientes' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'quantidade',
              label: 'Quantidade',
              type: 'text',
              admin: { width: '30%', description: 'Ex.: 200 g' },
            },
            { name: 'ingrediente', label: 'Ingrediente', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'preparacao', label: 'Preparação', type: 'richText' },
    campoEndereco(),
  ],
}

export const Galerias: CollectionConfig = {
  slug: 'galerias',
  labels: { singular: 'Galeria', plural: 'Galerias' },
  admin: {
    ...painel(GRUPO_CONTEUDOS, true, (d) => '/galerias/' + d.endereco),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'data', '_status'],
    description: 'Fotografias. Evite pessoas identificáveis sem autorização.',
  },
  access: acesso(true),
  versions: rascunhos,
  defaultSort: '-data',
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    { name: 'data', label: 'Data', type: 'date', admin: { date: { displayFormat: 'dd/MM/yyyy' } } },
    {
      name: 'fotografias',
      label: 'Fotografias',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Fotografia', plural: 'Fotografias' },
      fields: [
        { ...campoImagem('imagem', 'Fotografia'), required: true } as never,
        { name: 'legenda', label: 'Legenda', type: 'text' },
      ],
    },
    campoEndereco(),
  ],
}

export const Cargos: CollectionConfig = {
  slug: 'cargos',
  labels: { singular: 'Cargo', plural: 'Órgãos sociais' },
  admin: {
    ...painel(GRUPO_ORGANIZACAO, false, () => '/orgaos-sociais'),
    useAsTitle: 'cargo',
    defaultColumns: ['cargo', 'orgao', 'nome', 'ordem'],
    description: 'Cargos dos órgãos sociais. O nome é opcional.',
  },
  access: acesso(false, false),
  defaultSort: 'ordem',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'orgao',
          label: 'Órgão',
          type: 'select',
          required: true,
          options: [
            { label: 'Direção / Conselho Diretivo', value: 'direcao' },
            { label: 'Mesa da Assembleia Geral', value: 'assembleia' },
            { label: 'Conselho Fiscal', value: 'fiscal' },
            { label: 'Outro', value: 'outro' },
          ],
        },
        {
          name: 'cargo',
          label: 'Cargo',
          type: 'text',
          required: true,
          admin: { description: 'Ex.: Grão-Mestre, Presidente, Secretário' },
        },
      ],
    },
    {
      name: 'nome',
      label: 'Nome (opcional)',
      type: 'text',
      admin: { description: 'Só com autorização da pessoa.' },
    },
    {
      name: 'ordem',
      label: 'Ordem na lista',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
  ],
}

export const Documentos: CollectionConfig = {
  slug: 'documentos',
  labels: { singular: 'Documento', plural: 'Documentos' },
  admin: {
    ...painel(GRUPO_ORGANIZACAO, false, () => '/documentos'),
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'tipo', 'data', '_status'],
    description: 'Estatutos, regulamentos e outros PDF.',
  },
  access: acesso(false),
  versions: rascunhos,
  defaultSort: '-data',
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          required: true,
          options: [
            { label: 'Estatutos', value: 'estatutos' },
            { label: 'Regulamento', value: 'regulamento' },
            { label: 'Relatório e contas', value: 'relatorio' },
            { label: 'Outro', value: 'outro' },
          ],
        },
        {
          name: 'data',
          label: 'Data',
          type: 'date',
          admin: { date: { displayFormat: 'dd/MM/yyyy' } },
        },
      ],
    },
    {
      name: 'ficheiro',
      label: 'Ficheiro PDF',
      type: 'upload',
      relationTo: 'ficheiros',
      required: true,
      filterOptions: { mimeType: { equals: 'application/pdf' } },
    },
    { name: 'descricao', label: 'Descrição (opcional)', type: 'textarea' },
  ],
}

/** Menu do site: um por organização (funciona como "global" por inquilino). */
export const Menus: CollectionConfig = {
  slug: 'menus',
  labels: { singular: 'Menu do site', plural: 'Menu do site' },
  admin: {
    ...painel(GRUPO_SITE, false, () => ''),
    useAsTitle: 'nome',
    description: 'As ligações do menu principal do site.',
  },
  access: acesso(false, false),
  fields: [
    {
      name: 'nome',
      label: 'Nome',
      type: 'text',
      defaultValue: 'Menu principal',
      admin: { hidden: true },
    },
    {
      name: 'itens',
      label: 'Ligações do menu',
      type: 'array',
      labels: { singular: 'Ligação', plural: 'Ligações' },
      fields: [
        { name: 'rotulo', label: 'Texto', type: 'text', required: true },
        {
          name: 'destino',
          label: 'Leva a',
          type: 'select',
          required: true,
          defaultValue: 'modulo',
          options: [
            { label: 'Uma parte do site', value: 'modulo' },
            { label: 'Uma página', value: 'pagina' },
            { label: 'Outro site', value: 'externo' },
          ],
        },
        {
          name: 'modulo',
          label: 'Parte do site',
          type: 'select',
          options: [
            { label: 'Início', value: 'inicio' },
            { label: 'Notícias', value: 'noticias' },
            { label: 'Capítulos e eventos', value: 'eventos' },
            { label: 'O produto', value: 'produto' },
            { label: 'Receitas', value: 'receitas' },
            { label: 'Galerias', value: 'galerias' },
            { label: 'Órgãos sociais', value: 'orgaos' },
            { label: 'Documentos', value: 'documentos' },
            { label: 'Contactos', value: 'contactos' },
          ],
          admin: { condition: (_, linha) => linha?.destino === 'modulo' },
        },
        {
          name: 'pagina',
          label: 'Página',
          type: 'relationship',
          relationTo: 'paginas',
          admin: { condition: (_, linha) => linha?.destino === 'pagina' },
        },
        {
          name: 'url',
          label: 'Endereço',
          type: 'text',
          validate: validarHttps,
          admin: { condition: (_, linha) => linha?.destino === 'externo' },
        },
      ],
    },
  ],
}
