import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { dataCurta, listar, moduloLigado, obterOrganizacao, urlImagem } from '@/lib/dados'
import type { Documento } from '@/payload-types'

export const metadata = { title: 'Documentos' }

const TIPOS: Record<string, string> = {
  estatutos: 'Estatutos',
  regulamento: 'Regulamento',
  relatorio: 'Relatório e contas',
  outro: 'Outro',
}

export default async function Documentos({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'documentos')) notFound()
  const documentos = await listar<Documento>('documentos', org.id, { ordem: '-data' })
  return (
    <>
      <CabecaPagina org={org} titulo="Documentos" />
      <section className="seccao">
        <div className="envolver">
          {documentos.length ? (
            <div className="tabela-caixa">
              <table className="tabela">
                <thead>
                  <tr>
                    <th scope="col">Documento</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {documentos.map((d) => {
                    const url = urlImagem(d.ficheiro)
                    return (
                      <tr key={d.id}>
                        <td>
                          {url ? (
                            <a href={url}>
                              {d.titulo} <span className="sr-only">(PDF)</span>
                            </a>
                          ) : (
                            d.titulo
                          )}
                          {d.descricao ? <div style={{ color: 'var(--tinta-suave)', fontSize: '0.95rem' }}>{d.descricao}</div> : null}
                        </td>
                        <td>{TIPOS[d.tipo] ?? d.tipo}</td>
                        <td>{d.data ? dataCurta(d.data) : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="vazio">Ainda não há documentos publicados.</p>
          )}
        </div>
      </section>
    </>
  )
}
