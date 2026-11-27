import type { Access, FieldAccess } from 'payload'

/** Perfis do painel (ver PLANO.md, secção 5). */
export const PERFIS = [
  { label: 'Administrador da plataforma', value: 'admin' },
  { label: 'Gestor da federação', value: 'gestor-federacao' },
  { label: 'Gestor de confraria', value: 'gestor-confraria' },
  { label: 'Editor', value: 'editor' },
] as const

export type Perfil = (typeof PERFIS)[number]['value']

type ComPerfil = { perfil?: Perfil | null } | null | undefined

export const ehAdmin = (user: ComPerfil): boolean => user?.perfil === 'admin'

export const ehGestor = (user: ComPerfil): boolean =>
  user?.perfil === 'admin' || user?.perfil === 'gestor-federacao' || user?.perfil === 'gestor-confraria'

/** Só o administrador da plataforma. */
export const soAdmin: Access = ({ req: { user } }) => ehAdmin(user as ComPerfil)

/** Administrador ou gestores (federação/confraria). */
export const soGestores: Access = ({ req: { user } }) => ehGestor(user as ComPerfil)

/** Qualquer pessoa com sessão iniciada no painel. */
export const comSessao: Access = ({ req: { user } }) => Boolean(user)

/** Leitura pública (site). */
export const publico: Access = () => true

/**
 * Quem pode criar/alterar/apagar conteúdos. O editor só mexe nas coleções marcadas como suas
 * (notícias, eventos, galerias). O plugin multi-cliente junta a restrição à organização do utilizador.
 */
export const podeEditar =
  (editorPode: boolean): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if ((user as ComPerfil)?.perfil === 'editor') return editorPode
    return true
  }

/** Leitura: o público só vê o que está publicado; no painel vê-se tudo (rascunhos incluídos). */
export const publicadoOuSessao: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

export const campoSoAdmin: FieldAccess = ({ req: { user } }) => ehAdmin(user as ComPerfil)
