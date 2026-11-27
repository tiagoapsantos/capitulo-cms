import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CabecaPagina, ImagemCartao } from '@/componentes/site'
import { dataCurta, listar, moduloLigado, obterOrganizacao } from '@/lib/dados'
import type { Noticia } from '@/payload-types'

export const metadata = { title: 'Notícias' }

export default async function Noticias({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'noticias')) notFound()
  const noticias = await listar<Noticia>('noticias', org.id, { ordem: '-data' })
  const base = `/${org.identificador}`
  return (
    <>
      <CabecaPagina org={org} titulo="Notícias" />
      <section className="seccao">
        <div className="envolver">
          {noticias.length ? (
            <div className="grelha">
              {noticias.map((n) => (
                <Link key={n.id} className="cartao" href={`${base}/noticias/${n.endereco}`}>
                  <ImagemCartao img={n.imagem} />
                  <div className="cartao__corpo">
                    <span className="rotulo">{dataCurta(n.data)}</span>
                    <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{n.titulo}</h2>
                    {n.resumo ? <p>{n.resumo}</p> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="vazio">Ainda não há notícias.</p>
          )}
        </div>
      </section>
    </>
  )
}
