import Link from 'next/link'
import React from 'react'

import { capaDaOrganizacao, diaMes, textoAlt, urlImagem, type Organizacao } from '@/lib/dados'
import type { Evento, Menu, Pagina } from '@/payload-types'

/** Ligações por omissão do menu, conforme os módulos ligados (quando a organização ainda não tem menu próprio). */
const MENU_CONFRARIA: Array<[string, string, string?]> = [
  ['Início', ''],
  ['O produto', 'produto', 'produto'],
  ['Capítulos e eventos', 'eventos', 'eventos'],
  ['Notícias', 'noticias', 'noticias'],
  ['Galerias', 'galerias', 'galerias'],
  ['A confraria', 'orgaos-sociais', 'orgaos'],
  ['Contactos', 'contactos'],
]
const MENU_FEDERACAO: Array<[string, string, string?]> = [
  ['Início', ''],
  ['Confrarias', 'confrarias'],
  ['Calendário', 'calendario'],
  ['Notícias', 'noticias', 'noticias'],
  ['Documentos', 'documentos', 'documentos'],
  ['Contactos', 'contactos'],
]

const MODULO_PARA_CAMINHO: Record<string, string> = {
  inicio: '',
  noticias: 'noticias',
  eventos: 'eventos',
  produto: 'produto',
  receitas: 'produto',
  galerias: 'galerias',
  orgaos: 'orgaos-sociais',
  documentos: 'documentos',
  contactos: 'contactos',
}

export type ItemMenu = { rotulo: string; href: string; externo?: boolean }

export function itensDoMenu(org: Organizacao, menu: Menu | null): ItemMenu[] {
  const base = `/${org.identificador}`
  if (menu?.itens?.length) {
    return menu.itens.map((i) => {
      if (i.destino === 'externo') return { rotulo: i.rotulo, href: i.url ?? '#', externo: true }
      if (i.destino === 'pagina') {
        const p = i.pagina as Pagina | number | null | undefined
        return { rotulo: i.rotulo, href: typeof p === 'object' && p ? `${base}/p/${p.endereco}` : base }
      }
      const caminho = MODULO_PARA_CAMINHO[i.modulo ?? 'inicio'] ?? ''
      return { rotulo: i.rotulo, href: caminho ? `${base}/${caminho}` : base }
    })
  }
  const modulos = org.modulos ?? []
  const lista = org.tipo === 'federacao' ? MENU_FEDERACAO : MENU_CONFRARIA
  return lista
    .filter(([, , modulo]) => !modulo || modulos.includes(modulo as never))
    .map(([rotulo, caminho]) => ({ rotulo, href: caminho ? `${base}/${caminho}` : base }))
}

export function Cabecalho({ org, itens }: { org: Organizacao; itens: ItemMenu[] }) {
  const emblema = urlImagem(org.emblema, 'miniatura')
  const iniciais = org.nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .slice(-2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
  return (
    <header className="cabecalho">
      <div className="envolver">
        <Link className="marca" href={`/${org.identificador}`}>
          {emblema ? <img src={emblema} alt="" /> : <span className="marca__monograma" aria-hidden="true">{iniciais}</span>}
          <span className="marca__nome">{org.nome}</span>
        </Link>
        <nav className="menu" aria-label="Menu principal">
          <ul>
            {itens.map((i) => (
              <li key={i.href + i.rotulo}>
                {i.externo ? (
                  <a href={i.href} rel="noopener noreferrer">
                    {i.rotulo}
                  </a>
                ) : (
                  <Link href={i.href}>{i.rotulo}</Link>
                )}
              </li>
            ))}
            <li>
              <Link className="menu__pesquisa" href={`/${org.identificador}/pesquisa`}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
                Pesquisar
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Rodape({ org, federacao }: { org: Organizacao; federacao?: Organizacao | null }) {
  return (
    <footer className="rodape">
      <div className="envolver">
        <div>
          <h2>{org.nome}</h2>
          {org.lema ? <p>{org.lema}</p> : null}
          {federacao ? (
            <p>
              Membro da <Link href={`/${federacao.identificador}`}>{federacao.nome}</Link>
            </p>
          ) : null}
        </div>
        <div>
          <h2>Contactos</h2>
          {org.morada ? <p style={{ whiteSpace: 'pre-line' }}>{org.morada}</p> : null}
          {org.email ? (
            <p>
              <a href={`mailto:${org.email}`}>{org.email}</a>
            </p>
          ) : null}
          {org.telefone ? (
            <p>
              <a href={`tel:${org.telefone.replace(/\s/g, '')}`}>{org.telefone}</a>
            </p>
          ) : null}
          {org.redes?.length ? (
            <ul>
              {org.redes.map((r) => (
                <li key={r.id ?? r.endereco}>
                  <a href={r.endereco} rel="noopener noreferrer">
                    {r.rede.charAt(0).toUpperCase() + r.rede.slice(1)}
                    <span className="sr-only"> (outro site)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <h2>Informação</h2>
          <ul>
            <li>
              <Link href="/acessibilidade">Acessibilidade</Link>
            </li>
            <li>
              <Link href="/privacidade">Privacidade</Link>
            </li>
          </ul>
        </div>
        <p className="rodape__fim">
          Site feito com Capítulo, plataforma para confrarias gastronómicas. Conteúdos de exemplo são fictícios.
        </p>
      </div>
    </footer>
  )
}

export function CabecaPagina({
  org,
  titulo,
  entrada,
  caminho = [],
}: {
  org: Organizacao
  titulo: string
  entrada?: string | null
  caminho?: Array<[string, string]>
}) {
  return (
    <div className="cabeca-pagina">
      <div className="envolver">
        <nav className="caminho" aria-label="Está aqui">
          <Link href={`/${org.identificador}`}>Início</Link>
          {caminho.map(([rotulo, href]) => (
            <React.Fragment key={href}>
              {' / '}
              <Link href={href}>{rotulo}</Link>
            </React.Fragment>
          ))}
        </nav>
        <h1>{titulo}</h1>
        {entrada ? <p className="entrada">{entrada}</p> : null}
      </div>
    </div>
  )
}

export function ImagemCartao({ img }: { img: unknown }) {
  const url = urlImagem(img, 'cartao')
  return url ? <img className="cartao__imagem" src={url} alt={textoAlt(img)} loading="lazy" /> : <div className="cartao__vazio" aria-hidden="true" />
}

/** Imagem do cartão de uma organização (emblema, ou fotografia do produto ou da galeria). */
export async function CapaOrganizacao({ org }: { org: Organizacao }) {
  return <ImagemCartao img={await capaDaOrganizacao(org)} />
}

export function LinhaEvento({ evento, href, mostrarOrg }: { evento: Evento; href: string; mostrarOrg?: string }) {
  const { dia, mes } = diaMes(evento.inicio)
  return (
    <Link className="evento" href={href}>
      <span className="evento__data">
        <strong>{dia}</strong>
        <span>{mes}</span>
      </span>
      <span>
        <h3>{evento.titulo}</h3>
        <p>
          {[evento.local, evento.localidade, mostrarOrg].filter(Boolean).join(' · ')}
        </p>
      </span>
    </Link>
  )
}
