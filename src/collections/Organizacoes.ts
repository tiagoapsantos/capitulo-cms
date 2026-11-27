import type { Access, CollectionConfig } from 'payload'

import { ehAdmin, ehGestor, publico, soAdmin } from '../access/perfis'

/** O administrador altera todas; um gestor só as organizações que lhe estão atribuídas. */
const gestorDaOrganizacao: Access = ({ req: { user } }) => {
  if (!user) return false
  if (ehAdmin(user as never)) return true
  if (!ehGestor(user as never)) return false
  const ids = ((user as { organizacoes?: Array<{ organizacao: number | { id: number } }> }).organizacoes ?? []).map((o) =>
    typeof o.organizacao === 'object' ? o.organizacao.id : o.organizacao,
  )
  return { id: { in: ids } }
}

const soAdminCampo = ({ req: { user } }: { req: { user: unknown } }) => ehAdmin(user as never)

/** Módulos que se ligam e desligam por organização (PLANO.md, secção 3). */
export const MODULOS = [
  { label: 'Notícias', value: 'noticias' },
  { label: 'Capítulos e eventos', value: 'eventos' },
  { label: 'Produto e receitas', value: 'produto' },
  { label: 'Galerias', value: 'galerias' },
  { label: 'Órgãos sociais', value: 'orgaos' },
  { label: 'Documentos', value: 'documentos' },
] as const

/**
 * Organizações: a federação e as confrarias. Cada uma é um "inquilino" (site próprio)
 * do plugin multi-cliente.
 */
export const Organizacoes: CollectionConfig = {
  slug: 'organizacoes',
  labels: { singular: 'Organização', plural: 'Organizações' },
  admin: {
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'tipo', 'dominio'],
    description: 'A federação e as confrarias. Cada uma tem o seu site.',
    group: 'Configuração do site',
    hidden: ({ user }) => (user as { perfil?: string } | null)?.perfil === 'editor',
  },
  access: {
    read: publico,
    create: soAdmin,
    delete: soAdmin,
    update: gestorDaOrganizacao,
  },
  fields: [
    { name: 'nome', label: 'Nome', type: 'text', required: true },
    {
      name: 'identificador',
      label: 'Identificador',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Só letras minúsculas, números e hífenes. Ex.: confraria-do-queijo' },
      validate: (valor: string | null | undefined) =>
        !valor || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor) ? true : 'Use só letras minúsculas, números e hífenes.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          required: true,
          defaultValue: 'confraria',
          options: [
            { label: 'Federação', value: 'federacao' },
            { label: 'Confraria', value: 'confraria' },
          ],
          access: { update: ({ req: { user } }) => (user as { perfil?: string } | null)?.perfil === 'admin' },
        },
        {
          name: 'federacao',
          label: 'Federação',
          type: 'relationship',
          relationTo: 'organizacoes',
          filterOptions: { tipo: { equals: 'federacao' } },
          admin: { condition: (dados) => dados?.tipo === 'confraria' },
          // Só o administrador muda a federação (o gestor não pode mudar a sua confraria de federação).
          access: { create: soAdminCampo, update: soAdminCampo },
        },
      ],
    },
    {
      name: 'dominio',
      label: 'Domínio do site',
      type: 'text',
      admin: { description: 'Ex.: confrariadoqueijo.pt (sem https://). Pode ficar vazio durante a preparação.' },
    },
    {
      type: 'collapsible',
      label: 'Identidade',
      fields: [
        { name: 'emblema', label: 'Emblema', type: 'upload', relationTo: 'ficheiros' },
        {
          name: 'corPrincipal',
          label: 'Cor principal',
          type: 'text',
          defaultValue: '#7A2E1F',
          admin: { description: 'Código da cor, ex.: #7A2E1F' },
          validate: (valor: string | null | undefined) =>
            !valor || /^#[0-9a-fA-F]{6}$/.test(valor) ? true : 'Use o formato #RRGGBB.',
        },
        { name: 'lema', label: 'Lema ou frase de apresentação', type: 'text' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Lugar no mapa da federação',
      admin: {
        initCollapsed: true,
        condition: (dados) => dados?.tipo === 'confraria',
        description: 'Onde aparece esta confraria no mapa da página "Confrarias" da federação. 0 = esquerda/cima, 100 = direita/baixo. Deixe vazio para não aparecer.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'mapaX', label: 'Da esquerda (0 a 100)', type: 'number', min: 0, max: 100 },
            { name: 'mapaY', label: 'De cima (0 a 100)', type: 'number', min: 0, max: 100 },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Contactos (visíveis no site)',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'email', label: 'E-mail', type: 'email' },
            { name: 'telefone', label: 'Telefone', type: 'text' },
          ],
        },
        { name: 'morada', label: 'Morada / sede', type: 'textarea' },
        {
          name: 'redes',
          label: 'Redes sociais',
          type: 'array',
          labels: { singular: 'Rede', plural: 'Redes' },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'rede',
                  label: 'Rede',
                  type: 'select',
                  required: true,
                  options: ['Facebook', 'Instagram', 'YouTube', 'Outra'].map((r) => ({ label: r, value: r.toLowerCase() })),
                },
                {
                  name: 'endereco',
                  label: 'Endereço',
                  type: 'text',
                  required: true,
                  validate: (valor: string | null | undefined) =>
                    !valor || /^https:\/\//.test(valor) ? true : 'O endereço tem de começar por https://',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'modulos',
      label: 'Módulos ligados',
      type: 'select',
      hasMany: true,
      defaultValue: MODULOS.map((m) => m.value),
      options: [...MODULOS],
      admin: { position: 'sidebar', description: 'Partes do site que esta organização usa.' },
      access: { update: ({ req: { user } }) => (user as { perfil?: string } | null)?.perfil === 'admin' },
    },
  ],
}
