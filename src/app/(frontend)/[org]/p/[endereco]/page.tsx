import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Pagina } from '@/payload-types'

type Props = { params: Promise<{ org: string; endereco: string }> }

async function carregar(props: Props) {
  const { org: id, endereco } = await props.params
  const org = await obterOrganizacao(id)
  if (!org) return null
  const pagina = await obterPorEndereco<Pagina>('paginas', org.id, endereco)
  return pagina ? { org, pagina } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await carregar(props)
  if (!r) return {}
  return metadadosPartilha({ titulo: r.pagina.titulo, descricao: r.pagina.entrada, caminho: `/${r.org.identificador}/p/${r.pagina.endereco}`, imagem: r.pagina.imagem, org: r.org, tipo: 'article' })
}

export default async function PaginaTexto(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, pagina } = r
  const imagem = urlImagem(pagina.imagem, 'largo')
  return (
    <>
      <CabecaPagina org={org} titulo={pagina.titulo} entrada={pagina.entrada} />
      <section className="seccao">
        <div className="envolver texto">
          {imagem ? (
            <figure className="figura">
              <img src={imagem} alt={textoAlt(pagina.imagem)} />
            </figure>
          ) : null}
          {pagina.conteudo ? <RichText data={pagina.conteudo} /> : null}
        </div>
      </section>
    </>
  )
}
