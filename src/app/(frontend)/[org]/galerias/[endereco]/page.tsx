import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { dataCurta, moduloLigado, obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Galeria } from '@/payload-types'

type Props = { params: Promise<{ org: string; endereco: string }> }

async function carregar(props: Props) {
  const { org: id, endereco } = await props.params
  const org = await obterOrganizacao(id)
  if (!org || !moduloLigado(org, 'galerias')) return null
  const galeria = await obterPorEndereco<Galeria>('galerias', org.id, endereco)
  return galeria ? { org, galeria } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await carregar(props)
  if (!r) return {}
  return metadadosPartilha({ titulo: r.galeria.titulo, descricao: `Fotografias da ${r.org.nome}`, caminho: `/${r.org.identificador}/galerias/${r.galeria.endereco}`, imagem: r.galeria.fotografias?.[0]?.imagem, org: r.org })
}

export default async function GaleriaPagina(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, galeria } = r
  return (
    <>
      <CabecaPagina
        org={org}
        titulo={galeria.titulo}
        entrada={galeria.data ? dataCurta(galeria.data) : null}
        caminho={[['Galerias', `/${org.identificador}/galerias`]]}
      />
      <section className="seccao">
        <div className="envolver">
          <ul className="fotos">
            {galeria.fotografias?.map((f) => {
              const pequena = urlImagem(f.imagem, 'cartao')
              const grande = urlImagem(f.imagem)
              if (!pequena || !grande) return null
              return (
                <li key={f.id}>
                  <figure>
                    <a href={grande}>
                      <img src={pequena} alt={textoAlt(f.imagem)} loading="lazy" />
                      <span className="sr-only"> (abrir em tamanho grande)</span>
                    </a>
                    {f.legenda ? <figcaption>{f.legenda}</figcaption> : null}
                  </figure>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
