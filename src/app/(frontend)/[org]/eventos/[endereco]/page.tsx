import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { dataHora, moduloLigado, obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import type { Evento } from '@/payload-types'

type Props = { params: Promise<{ org: string; endereco: string }> }

const TIPOS: Record<string, string> = {
  capitulo: 'Capítulo',
  entronizacao: 'Entronização',
  feira: 'Feira / festival',
  prova: 'Prova / degustação',
  outro: 'Evento',
}

async function carregar(props: Props) {
  const { org: id, endereco } = await props.params
  const org = await obterOrganizacao(id)
  if (!org || !moduloLigado(org, 'eventos')) return null
  const evento = await obterPorEndereco<Evento>('eventos', org.id, endereco)
  return evento ? { org, evento } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await carregar(props)
  return { title: r?.evento.titulo, description: r?.evento.resumo ?? undefined }
}

export default async function EventoPagina(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, evento } = r
  const imagem = urlImagem(evento.imagem, 'largo')
  return (
    <>
      <CabecaPagina
        org={org}
        titulo={evento.titulo}
        entrada={evento.resumo}
        caminho={[['Capítulos e eventos', `/${org.identificador}/eventos`]]}
      />
      <section className="seccao">
        <div className="envolver colunas">
          <div className="principal texto">
            {imagem ? (
              <figure className="figura">
                <img src={imagem} alt={textoAlt(evento.imagem)} />
              </figure>
            ) : null}
            {evento.programa?.length ? (
              <>
                <h2>Programa</h2>
                <dl className="ficha">
                  {evento.programa.map((m) => (
                    <div key={m.id}>
                      {m.hora ? <dt>{m.hora}</dt> : null}
                      <dd>{m.descricao}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : null}
            {evento.conteudo ? <RichText data={evento.conteudo} /> : null}
          </div>
          <aside className="lateral">
            <dl className="ficha">
              <div>
                <dt>Tipo</dt>
                <dd>{TIPOS[evento.tipo] ?? 'Evento'}</dd>
              </div>
              <div>
                <dt>Quando</dt>
                <dd>
                  {dataHora(evento.inicio)}
                  {evento.fim ? ` até ${dataHora(evento.fim)}` : ''}
                </dd>
              </div>
              <div>
                <dt>Onde</dt>
                <dd>{[evento.local, evento.localidade].filter(Boolean).join(', ')}</dd>
              </div>
            </dl>
            <div className="botoes">
              <a className="botao" href={`/${org.identificador}/eventos/${evento.endereco}/evento.ics`} download={`${evento.endereco}.ics`}>
                Adicionar ao calendário<span className="sr-only"> (ficheiro .ics)</span>
              </a>
              {evento.mapa ? (
                <a className="botao botao--contorno" href={evento.mapa} rel="noopener noreferrer">
                  Ver no mapa<span className="sr-only"> (outro site)</span>
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
