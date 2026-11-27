import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Where } from 'payload'

import { CabecaPagina } from '@/componentes/site'
import { dataCurta, listar, moduloLigado, obterOrganizacao, type Organizacao } from '@/lib/dados'

export const metadata = { title: 'Pesquisa' }

type Resultado = { titulo: string; href: string; tipo: string; data?: string | null; resumo?: string | null }

// Onde se pesquisa (título; nas notícias também o resumo) e para onde aponta cada resultado.
const FONTES: Array<{ colecao: 'noticias' | 'eventos' | 'receitas' | 'paginas' | 'galerias'; modulo?: string; tipo: string; caminho: string; data?: string }> = [
  { colecao: 'noticias', modulo: 'noticias', tipo: 'Notícia', caminho: 'noticias', data: 'data' },
  { colecao: 'eventos', modulo: 'eventos', tipo: 'Evento', caminho: 'eventos', data: 'inicio' },
  { colecao: 'receitas', modulo: 'produto', tipo: 'Receita', caminho: 'receitas' },
  { colecao: 'galerias', modulo: 'galerias', tipo: 'Galeria', caminho: 'galerias' },
  { colecao: 'paginas', tipo: 'Página', caminho: 'p' },
]

async function pesquisar(org: Organizacao, q: string): Promise<Resultado[]> {
  const base = `/${org.identificador}`
  const listas = await Promise.all(
    FONTES.filter((f) => !f.modulo || moduloLigado(org, f.modulo)).map(async (f) => {
      const onde: Where =
        f.colecao === 'noticias'
          ? { or: [{ titulo: { like: q } }, { resumo: { like: q } }] }
          : { titulo: { like: q } }
      const docs = await listar<Record<string, unknown>>(f.colecao, org.id, { onde, limite: 20 })
      return docs.map((d) => ({
        titulo: String(d.titulo ?? ''),
        href: `${base}/${f.caminho}/${d.endereco}`,
        tipo: f.tipo,
        data: f.data ? (d[f.data] as string | null) : null,
        resumo: (d.resumo as string | null) ?? null,
      }))
    }),
  )
  return listas.flat()
}

export default async function Pesquisa({
  params,
  searchParams,
}: {
  params: Promise<{ org: string }>
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const org = await obterOrganizacao((await params).org)
  if (!org) notFound()
  const bruto = (await searchParams).q
  // Limite ao tamanho da pesquisa (evita pedidos abusivos).
  const q = (Array.isArray(bruto) ? bruto[0] : bruto ?? '').trim().slice(0, 80)
  const resultados = q.length >= 2 ? await pesquisar(org, q) : []

  return (
    <>
      <CabecaPagina org={org} titulo="Pesquisa" />
      <section className="seccao" data-pagefind-ignore="all">
        <div className="envolver pesquisa">
          <form className="pesquisa__formulario" role="search" action={`/${org.identificador}/pesquisa`} method="get" data-pesquisa data-org={org.identificador}>
            <label htmlFor="q">Pesquisar neste site</label>
            <div className="pesquisa__linha">
              <input id="q" name="q" type="search" defaultValue={q} minLength={2} maxLength={80} required autoComplete="off" />
              <button className="botao" type="submit">Pesquisar</button>
            </div>
          </form>
          <div id="resultados" aria-live="polite">
            {q.length >= 2 ? (
              <>
                <p className="pesquisa__estado" role="status">
                  {resultados.length === 1 ? '1 resultado' : `${resultados.length} resultados`} para «{q}»
                </p>
                {resultados.length ? (
                  <ol className="pesquisa__lista">
                    {resultados.map((r) => (
                      <li key={r.href}>
                        <span className="rotulo">
                          {r.tipo}
                          {r.data ? ` · ${dataCurta(r.data)}` : ''}
                        </span>
                        <Link href={r.href}>{r.titulo}</Link>
                        {r.resumo ? <p>{r.resumo}</p> : null}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="vazio">Experimente outra palavra, ou procure em Notícias e Eventos.</p>
                )}
              </>
            ) : null}
          </div>
        </div>
      </section>
    </>
  )
}
