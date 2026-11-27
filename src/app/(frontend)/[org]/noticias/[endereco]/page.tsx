import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { dataCurta, moduloLigado, obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Noticia } from '@/payload-types'

type Props = { params: Promise<{ org: string; endereco: string }> }

async function carregar(props: Props) {
  const { org: id, endereco } = await props.params
  const org = await obterOrganizacao(id)
  if (!org || !moduloLigado(org, 'noticias')) return null
  const noticia = await obterPorEndereco<Noticia>('noticias', org.id, endereco)
  return noticia ? { org, noticia } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await carregar(props)
  if (!r) return {}
  return metadadosPartilha({ titulo: r.noticia.titulo, descricao: r.noticia.resumo, caminho: `/${r.org.identificador}/noticias/${r.noticia.endereco}`, imagem: r.noticia.imagem, org: r.org, tipo: 'article' })
}

export default async function NoticiaPagina(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, noticia } = r
  const imagem = urlImagem(noticia.imagem, 'largo')
  return (
    <>
      <CabecaPagina
        org={org}
        titulo={noticia.titulo}
        entrada={noticia.resumo}
        caminho={[['Notícias', `/${org.identificador}/noticias`]]}
      />
      <article className="seccao">
        <div className="envolver texto">
          <p className="rotulo">{dataCurta(noticia.data)}</p>
          {imagem ? (
            <figure className="figura">
              <img src={imagem} alt={textoAlt(noticia.imagem)} />
            </figure>
          ) : null}
          {noticia.conteudo ? <RichText data={noticia.conteudo} /> : null}
        </div>
      </article>
    </>
  )
}
