import type { CollectionConfig } from 'payload'

import { campoSoAdmin, ehAdmin, ehGestor, PERFIS } from '../access/perfis'

/**
 * Utilizadores do painel. Só gestores e editores das organizações: o site público não tem contas.
 * Segurança: bloqueio após 5 tentativas falhadas (15 minutos), sessão de 8 horas.
 */
export const Utilizadores: CollectionConfig = {
  slug: 'utilizadores',
  labels: { singular: 'Utilizador', plural: 'Utilizadores' },
  admin: {
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'email', 'perfil'],
    description: 'Pessoas que entram no painel. O site público não tem contas.',
    group: 'Configuração do site',
    hidden: ({ user }) => (user as { perfil?: string } | null)?.perfil === 'editor',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Cada pessoa vê-se a si própria; gestores veem os utilizadores das suas organizações (filtro do plugin).
    read: ({ req: { user } }) => {
      if (!user) return false
      if (ehGestor(user as never)) return true
      return { id: { equals: user.id } }
    },
    create: ({ req: { user } }) => ehGestor(user as never),
    update: ({ req: { user } }) => {
      if (!user) return false
      if (ehGestor(user as never)) return true
      return { id: { equals: user.id } }
    },
    delete: ({ req: { user } }) => ehGestor(user as never),
    // Primeiro utilizador: o ecrã de criação inicial do Payload cria o administrador.
  },
  fields: [
    { name: 'nome', label: 'Nome', type: 'text', required: true },
    {
      name: 'perfil',
      label: 'Perfil',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [...PERFIS],
      saveToJWT: true,
      access: {
        // Só o administrador muda perfis (evita que alguém se promova a si próprio).
        create: campoSoAdmin,
        update: campoSoAdmin,
      },
      hooks: {
        // O primeiro utilizador criado (sem ninguém com sessão) fica administrador.
        beforeChange: [
          async ({ req, value, operation }) => {
            if (operation !== 'create' || req.user) return value
            const { totalDocs } = await req.payload.count({ collection: 'utilizadores', req })
            return totalDocs === 0 ? 'admin' : value
          },
        ],
      },
      admin: { position: 'sidebar' },
    },
  ],
}

export const temAcessoATodas = (user: unknown): boolean => ehAdmin(user as never)
