import { cookies } from 'next/headers'
import Link from 'next/link'
import type { ServerProps } from 'payload'
import React from 'react'

type Perfil = 'admin' | 'gestor-federacao' | 'gestor-confraria' | 'editor'

const saudacao = () => {
  const hora = Number(new Intl.DateTimeFormat('pt-PT', { hour: 'numeric', hour12: false, timeZone: 'Europe/Lisbon' }).format(new Date()))
  return hora < 13 ? 'Bom dia' : hora < 20 ? 'Boa tarde' : 'Boa noite'
}

const ATALHOS: Array<{ titulo: string; texto: string; href: string; perfis?: Perfil[] }> = [
  { titulo: 'Marcar um capítulo ou evento', texto: 'Data, local e programa. Aparece também no calendário da federação.', href: '/admin/collections/eventos/create' },
  { titulo: 'Escrever uma notícia', texto: 'Novidades da confraria, com fotografia.', href: '/admin/collections/noticias/create' },
  { titulo: 'Juntar fotografias', texto: 'Criar uma galeria com as fotografias de um evento.', href: '/admin/collections/galerias/create' },
  {
    titulo: 'O produto e as receitas',
    texto: 'Mudar a história do produto ou acrescentar uma receita.',
    href: '/admin/collections/produtos',
    perfis: ['admin', 'gestor-federacao', 'gestor-confraria'],
  },
  {
    titulo: 'Contactos, emblema e cores',
    texto: 'Os dados da organização que aparecem no site.',
    href: '/admin/collections/organizacoes',
    perfis: ['admin', 'gestor-federacao', 'gestor-confraria'],
  },
]

const COLECOES_RECENTES = [
  ['noticias', 'Notícia'],
  ['eventos', 'Evento'],
  ['galerias', 'Galeria'],
  ['paginas', 'Página'],
  ['receitas', 'Receita'],
] as const

/** Topo do Início do painel: saudação, atalhos e o que foi alterado recentemente. */
export async function InicioPainel({ payload, user }: ServerProps) {
  if (!user) return null
  const u = user as unknown as { id: number; nome?: string; perfil?: Perfil; organizacoes?: Array<{ organizacao: number | { id: number } }> }
  const perfil: Perfil = u.perfil ?? 'editor'

  // Organização escolhida no seletor do painel (cookie do plugin) ou a primeira do utilizador.
  const escolhida = (await cookies()).get('payload-tenant')?.value
  const primeira = u.organizacoes?.[0]?.organizacao
  const orgId = escolhida || (typeof primeira === 'object' ? primeira?.id : primeira)
  const org = orgId
    ? await payload.findByID({ collection: 'organizacoes', id: orgId, depth: 0 }).catch(() => null)
    : null

  const onde = org ? { organizacao: { equals: org.id } } : undefined
  const recentes = (
    await Promise.all(
      COLECOES_RECENTES.map(async ([colecao, rotulo]) => {
        const { docs } = await payload.find({
          collection: colecao,
          where: onde,
          sort: '-updatedAt',
          limit: 4,
          depth: 0,
          draft: true,
          user,
          overrideAccess: false,
        })
        return docs.map((d) => ({
          colecao,
          rotulo,
          id: d.id,
          titulo: (d as { titulo?: string }).titulo ?? '(sem título)',
          estado: (d as { _status?: string })._status,
          data: d.updatedAt,
        }))
      }),
    )
  )
    .flat()
    .sort((a, b) => (a.data < b.data ? 1 : -1))
    .slice(0, 6)

  const atalhos = ATALHOS.filter((a) => !a.perfis || a.perfis.includes(perfil))
  const quando = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' })

  return (
    <div className="inicio-capitulo">
      <header className="inicio-capitulo__topo">
        <h1>
          {saudacao()}
          {u.nome ? `, ${u.nome.split(' ')[0]}` : ''}
        </h1>
        <p>
          {org ? (
            <>
              Está a gerir <strong>{org.nome}</strong>. O que quer fazer hoje?
            </>
          ) : (
            'O que quer fazer hoje?'
          )}
        </p>
        <p className="inicio-capitulo__ligacoes">
          {org ? (
            <a href={`/${org.identificador}`} target="_blank" rel="noopener">
              Abrir o site (nova janela)
            </a>
          ) : null}
          <a href="/ajuda" target="_blank" rel="noopener">
            Manual do painel
          </a>
        </p>
      </header>

      <section aria-labelledby="atalhos-titulo">
        <h2 id="atalhos-titulo">Atalhos</h2>
        <ul className="inicio-capitulo__atalhos">
          {atalhos.map((a) => (
            <li key={a.href}>
              <Link href={a.href}>
                <strong>{a.titulo}</strong>
                <span>{a.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {recentes.length ? (
        <section aria-labelledby="recentes-titulo">
          <h2 id="recentes-titulo">Alterado recentemente</h2>
          <ul className="inicio-capitulo__recentes">
            {recentes.map((r) => (
              <li key={`${r.colecao}-${r.id}`}>
                <Link href={`/admin/collections/${r.colecao}/${r.id}`}>{r.titulo}</Link>
                <span>
                  {r.rotulo} · {quando.format(new Date(r.data))}
                </span>
                <span className={`inicio-capitulo__estado e-${r.estado ?? 'publicado'}`}>
                  {r.estado === 'draft' ? 'Rascunho' : 'Publicado'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <h2 className="inicio-capitulo__todas">Todas as listas</h2>
    </div>
  )
}
