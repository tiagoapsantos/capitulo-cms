import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { dataHora, moduloLigado, obterOrganizacao, obterPorEndereco, textoAlt, urlImagem } from '@/lib/dados'
import { absoluto, metadadosPartilha } from '@/lib/seo'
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
  if (!r) return {}
  return metadadosPartilha({ titulo: r.evento.titulo, descricao: [dataHora(r.evento.inicio), r.evento.local, r.evento.resumo].filter(Boolean).join(' · '), caminho: `/${r.org.identificador}/eventos/${r.evento.endereco}`, imagem: r.evento.imagem, org: r.org })
}

export default async function EventoPagina(props: Props) {
  const r = await carregar(props)
  if (!r) notFound()
  const { org, evento } = r
  const imagem = urlImagem(evento.imagem, 'largo')
  // Dados estruturados (schema.org/Event): o Google pode mostrar a data e o local nos resultados.
  const dadosEvento = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: evento.titulo,
    startDate: evento.inicio,
    ...(evento.fim ? { endDate: evento.fim } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: evento.local,
      address: { '@type': 'PostalAddress', addressLocality: evento.localidade ?? undefined, addressCountry: 'PT' },
    },
    ...(evento.resumo ? { description: evento.resumo } : {}),
    ...(imagem ? { image: [absoluto(imagem)] } : {}),
    organizer: { '@type': 'Organization', name: org.nome, url: absoluto(`/${org.identificador}`) },
    url: absoluto(`/${org.identificador}/eventos/${evento.endereco}`),
  }
  return (
    <>
      <script
        type="application/ld+json"
        // JSON com "<" escapado: o conteúdo nunca fecha a etiqueta <script> (proteção contra XSS).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEvento).replace(/</g, '\\u003c') }}
      />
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
