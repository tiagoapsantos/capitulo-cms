import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CabecaPagina, ImagemCartao } from '@/componentes/site'
import { listar, moduloLigado, obterOrganizacao, textoAlt, urlImagem } from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Produto, Receita } from '@/payload-types'

export async function generateMetadata({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org) return { title: 'O produto' }
  const [p] = await listar<Produto>('produtos', org.id, { limite: 1 })
  return metadadosPartilha({ titulo: p?.nome ?? 'O produto', descricao: p?.resumo, caminho: `/${org.identificador}/produto`, imagem: p?.imagem, org })
}

export default async function ProdutoPagina({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'produto')) notFound()
  const [produtos, receitas] = await Promise.all([
    listar<Produto>('produtos', org.id),
    listar<Receita>('receitas', org.id, { ordem: 'titulo' }),
  ])
  const p = produtos[0]
  const base = `/${org.identificador}`
  return (
    <>
      <CabecaPagina org={org} titulo={p?.nome ?? 'O produto'} entrada={p?.resumo} />
      {p ? (
        <section className="seccao">
          <div className="envolver colunas">
            <div className="principal texto">
              {urlImagem(p.imagem, 'largo') ? (
                <figure className="figura">
                  <img src={urlImagem(p.imagem, 'largo')!} alt={textoAlt(p.imagem)} />
                </figure>
              ) : null}
              {p.historia ? (
                <>
                  <h2>História e tradição</h2>
                  <RichText data={p.historia} />
                </>
              ) : null}
            </div>
            <aside className="lateral">
              {p.regiao || p.caracteristicas?.length ? (
                <dl className="ficha">
                  {p.regiao ? (
                    <div>
                      <dt>Região</dt>
                      <dd>{p.regiao}</dd>
                    </div>
                  ) : null}
                  {p.caracteristicas?.map((c) => (
                    <div key={c.id}>
                      <dt>{c.rotulo}</dt>
                      <dd>{c.valor}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {p.ondeProvar?.length ? (
                <div>
                  <h2 style={{ fontSize: '1.3rem' }}>Onde provar ou comprar</h2>
                  <ul>
                    {p.ondeProvar.map((l) => (
                      <li key={l.id}>
                        {l.ligacao ? (
                          <a href={l.ligacao} rel="noopener noreferrer">
                            {l.nome}
                            <span className="sr-only"> (outro site)</span>
                          </a>
                        ) : (
                          l.nome
                        )}
                        {l.localidade ? `, ${l.localidade}` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </section>
      ) : null}
      <section className="seccao seccao--papel" id="receitas">
        <div className="envolver">
          <h2>Receitas</h2>
          {receitas.length ? (
            <div className="grelha">
              {receitas.map((r) => (
                <Link key={r.id} className="cartao" href={`${base}/receitas/${r.endereco}`}>
                  <ImagemCartao img={r.imagem} />
                  <div className="cartao__corpo">
                    <h3>{r.titulo}</h3>
                    <p>{[r.tempo, r.doses ? `${r.doses} doses` : null].filter(Boolean).join(' · ')}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="vazio">Ainda não há receitas.</p>
          )}
        </div>
      </section>
    </>
  )
}
