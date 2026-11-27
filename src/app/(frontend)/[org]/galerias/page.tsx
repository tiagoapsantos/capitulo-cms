import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CabecaPagina, ImagemCartao } from '@/componentes/site'
import { dataCurta, listar, moduloLigado, obterOrganizacao } from '@/lib/dados'
import type { Galeria } from '@/payload-types'

export const metadata = { title: 'Galerias' }

export default async function Galerias({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'galerias')) notFound()
  const galerias = await listar<Galeria>('galerias', org.id, { ordem: '-data' })
  return (
    <>
      <CabecaPagina org={org} titulo="Galerias" />
      <section className="seccao">
        <div className="envolver">
          {galerias.length ? (
            <div className="grelha">
              {galerias.map((g) => (
                <Link key={g.id} className="cartao" href={`/${org.identificador}/galerias/${g.endereco}`}>
                  <ImagemCartao img={g.fotografias?.[0]?.imagem} />
                  <div className="cartao__corpo">
                    <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{g.titulo}</h2>
                    <p>
                      {[g.data ? dataCurta(g.data) : null, `${g.fotografias?.length ?? 0} fotografias`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="vazio">Ainda não há galerias.</p>
          )}
        </div>
      </section>
    </>
  )
}
