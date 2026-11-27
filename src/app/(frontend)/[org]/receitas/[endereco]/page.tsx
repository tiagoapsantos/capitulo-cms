import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { moduloLigado, obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import { metadadosPartilha } from '@/lib/seo'
import type { Receita } from '@/payload-types'

type Props = { params: Promise<{ org: string; endereco: string }> }

async function carregar(props: Props) {
  const { org: id, endereco } = await props.params
  const org = await obterOrganizacao(id)
  if (!org || !moduloLigado(org, 'produto')) return null
  const receita = await obterPorEndereco<Receita>('receitas', org.id, endereco)
  return receita ? { org, receita } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await carregar(props)
  if (!r) return {}
  const ingredientes = r.receita.ingredientes?.map((i) => i.ingrediente).slice(0, 6).join(', ')
  return metadadosPartilha({ titulo: r.receita.titulo, descricao: [r.receita.tempo, ingredientes].filter(Boolean).join(' · '), caminho: `/${r.org.identificador}/receitas/${r.receita.endereco}`, imagem: r.receita.imagem, org: r.org, tipo: 'article' })
}

export default async function ReceitaPagina(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, receita } = r
  const imagem = urlImagem(receita.imagem, 'largo')
  return (
    <>
      <CabecaPagina org={org} titulo={receita.titulo} caminho={[['Receitas', `/${org.identificador}/produto#receitas`]]} />
      <section className="seccao">
        <div className="envolver colunas colunas--lateral-primeiro">
          <div className="principal texto">
            {imagem ? (
              <figure className="figura">
                <img src={imagem} alt={textoAlt(receita.imagem)} />
              </figure>
            ) : null}
            <h2>Preparação</h2>
            {receita.preparacao ? <RichText data={receita.preparacao} /> : <p className="vazio">Sem preparação descrita.</p>}
          </div>
          <aside className="lateral">
            <dl className="ficha">
              {receita.tempo ? (
                <div>
                  <dt>Tempo</dt>
                  <dd>{receita.tempo}</dd>
                </div>
              ) : null}
              {receita.doses ? (
                <div>
                  <dt>Doses</dt>
                  <dd>{receita.doses}</dd>
                </div>
              ) : null}
            </dl>
            {receita.ingredientes?.length ? (
              <div>
                <h2 style={{ fontSize: '1.3rem' }}>Ingredientes</h2>
                <ul className="ingredientes">
                  {receita.ingredientes.map((i) => (
                    <li key={i.id}>
                      {i.quantidade ? <strong>{i.quantidade} </strong> : null}
                      {i.ingrediente}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  )
}
