import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CapaOrganizacao, ImagemCartao, LinhaEvento } from '@/componentes/site'
import {
  calendarioDaFederacao,
  capaDaOrganizacao,
  confrariasDe,
  dataCurta,
  listar,
  moduloLigado,
  obterOrganizacao,
  textoAlt,
  urlImagem,
} from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Evento, Galeria, Noticia, Produto, Receita } from '@/payload-types'

type Props = { params: Promise<{ org: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const org = await obterOrganizacao((await params).org)
  if (!org) return { title: 'Capítulo' }
  const m = metadadosPartilha({ titulo: org.nome, descricao: org.lema, caminho: `/${org.identificador}`, imagem: await capaDaOrganizacao(org), org })
  return { ...m, title: { absolute: org.nome } }
}

export default async function Inicio({ params }: Props) {
  const org = await obterOrganizacao((await params).org)
  if (!org) notFound()
  const base = `/${org.identificador}`
  const agora = new Date().toISOString()

  const [noticias, eventos, produtos, receitas, galerias] = await Promise.all([
    moduloLigado(org, 'noticias') ? listar<Noticia>('noticias', org.id, { limite: 3, ordem: '-data' }) : [],
    moduloLigado(org, 'eventos') ? listar<Evento>('eventos', org.id, { limite: 4, ordem: 'inicio', onde: { inicio: { greater_than_equal: agora } } }) : [],
    moduloLigado(org, 'produto') ? listar<Produto>('produtos', org.id, { limite: 1 }) : [],
    moduloLigado(org, 'produto') ? listar<Receita>('receitas', org.id, { limite: 3, ordem: '-createdAt' }) : [],
    moduloLigado(org, 'galerias') ? listar<Galeria>('galerias', org.id, { limite: 1, ordem: '-data' }) : [],
  ])
  const produto = produtos[0]
  const fotoDestaque = produto?.imagem ?? galerias[0]?.fotografias?.[0]?.imagem
  const urlDestaque = urlImagem(fotoDestaque, 'largo')

  const ehFederacao = org.tipo === 'federacao'
  const [confrarias, calendario] = ehFederacao
    ? await Promise.all([confrariasDe(org.id), calendarioDaFederacao(org.id, 6)])
    : [[], []]

  return (
    <>
      <section className="destaque">
        {urlDestaque ? <img src={urlDestaque} alt="" /> : null}
        <div className="envolver">
          <p className="rotulo">{ehFederacao ? 'Federação' : 'Confraria gastronómica'}</p>
          <h1>{org.nome}</h1>
          {org.lema ? <p>{org.lema}</p> : null}
          <div className="botoes">
            {ehFederacao ? (
              <>
                <Link className="botao botao--claro" href={`${base}/calendario`}>
                  Ver o calendário
                </Link>
                <Link className="botao" href={`${base}/confrarias`}>
                  Conhecer as confrarias
                </Link>
              </>
            ) : (
              <>
                {produto ? (
                  <Link className="botao botao--claro" href={`${base}/produto`}>
                    Conhecer o {produto.nome.toLowerCase().startsWith('o ') ? produto.nome.slice(2) : produto.nome}
                  </Link>
                ) : null}
                {eventos[0] ? (
                  <Link className="botao" href={`${base}/eventos/${eventos[0].endereco}`}>
                    Próximo capítulo
                  </Link>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>

      {ehFederacao ? (
        <>
          <section className="seccao">
            <div className="envolver colunas">
              <div className="principal">
                <div className="seccao__topo">
                  <h2>Próximos capítulos e eventos</h2>
                  <Link className="ver-mais" href={`${base}/calendario`}>
                    Calendário completo
                  </Link>
                </div>
                {calendario.length ? (
                  <div className="lista-caixa">
                    {calendario.map((e) => {
                      const dona = typeof e.organizacao === 'object' && e.organizacao ? e.organizacao : null
                      return (
                        <LinhaEvento
                          key={e.id}
                          evento={e}
                          href={dona ? `/${dona.identificador}/eventos/${e.endereco}` : base}
                          mostrarOrg={dona && dona.id !== org.id ? dona.nome : undefined}
                        />
                      )
                    })}
                  </div>
                ) : (
                  <p className="vazio">Ainda não há eventos marcados.</p>
                )}
              </div>
              <aside className="lateral">
                {noticias.length ? (
                  <div>
                    <h2 style={{ fontSize: '1.4rem' }}>Notícias</h2>
                    {noticias.map((n) => (
                      <p key={n.id}>
                        <Link href={`${base}/noticias/${n.endereco}`}>{n.titulo}</Link>
                        <br />
                        <small>{dataCurta(n.data)}</small>
                      </p>
                    ))}
                  </div>
                ) : null}
              </aside>
            </div>
          </section>
          <section className="seccao seccao--papel">
            <div className="envolver">
              <div className="seccao__topo">
                <h2>As confrarias</h2>
                <Link className="ver-mais" href={`${base}/confrarias`}>
                  Ver todas
                </Link>
              </div>
              <div className="grelha">
                {confrarias.slice(0, 6).map((c) => (
                  <Link key={c.id} className="cartao tema" href={`/${c.identificador}`} style={{ ['--cor' as string]: c.corPrincipal ?? undefined }}>
                    <CapaOrganizacao org={c} />
                    <div className="cartao__corpo">
                      <h3>{c.nome}</h3>
                      {c.lema ? <p>{c.lema}</p> : null}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="seccao">
            <div className="envolver colunas">
              <div className="principal">
                <div className="seccao__topo">
                  <h2>Notícias</h2>
                  <Link className="ver-mais" href={`${base}/noticias`}>
                    Todas as notícias
                  </Link>
                </div>
                {noticias.length ? (
                  <div className="grelha">
                    {noticias.map((n) => (
                      <Link key={n.id} className="cartao" href={`${base}/noticias/${n.endereco}`}>
                        <ImagemCartao img={n.imagem} />
                        <div className="cartao__corpo">
                          <span className="rotulo">{dataCurta(n.data)}</span>
                          <h3>{n.titulo}</h3>
                          {n.resumo ? <p>{n.resumo}</p> : null}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="vazio">Ainda não há notícias.</p>
                )}
              </div>
              {moduloLigado(org, 'eventos') ? (
                <aside className="lateral">
                  <div>
                    <div className="seccao__topo" style={{ marginBottom: 12 }}>
                      <h2 style={{ fontSize: '1.4rem' }}>Agenda</h2>
                      <Link className="ver-mais" href={`${base}/eventos`}>
                        Ver tudo
                      </Link>
                    </div>
                    {eventos.length ? (
                      <div className="lista-caixa">
                        {eventos.map((e) => (
                          <LinhaEvento key={e.id} evento={e} href={`${base}/eventos/${e.endereco}`} />
                        ))}
                      </div>
                    ) : (
                      <p className="vazio">Sem eventos marcados.</p>
                    )}
                  </div>
                </aside>
              ) : null}
            </div>
          </section>

          {produto ? (
            <section className="seccao seccao--papel">
              <div className="envolver colunas" style={{ alignItems: 'center' }}>
                <div className="principal">
                  <p className="rotulo">O nosso produto</p>
                  <h2>{produto.nome}</h2>
                  {produto.resumo ? <p className="entrada">{produto.resumo}</p> : null}
                  <p style={{ marginTop: 20 }}>
                    <Link className="botao" href={`${base}/produto`}>
                      História, características e onde provar
                    </Link>
                  </p>
                </div>
                <div className="lateral">
                  {urlImagem(produto.imagem, 'cartao') ? (
                    <img
                      src={urlImagem(produto.imagem, 'cartao')!}
                      alt={textoAlt(produto.imagem)}
                      style={{ borderRadius: 'var(--raio)', aspectRatio: '4 / 3', objectFit: 'cover', width: '100%' }}
                    />
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {receitas.length ? (
            <section className="seccao">
              <div className="envolver">
                <div className="seccao__topo">
                  <h2>Receitas da tradição</h2>
                  <Link className="ver-mais" href={`${base}/produto#receitas`}>
                    Todas as receitas
                  </Link>
                </div>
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
              </div>
            </section>
          ) : null}
        </>
      )}
    </>
  )
}
