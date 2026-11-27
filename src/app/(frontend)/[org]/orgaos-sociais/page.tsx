import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { listar, moduloLigado, obterOrganizacao } from '@/lib/dados'
import type { Cargo } from '@/payload-types'

export const metadata = { title: 'Órgãos sociais' }

const ORGAOS: Array<[string, string]> = [
  ['direcao', 'Direção / Conselho Diretivo'],
  ['assembleia', 'Mesa da Assembleia Geral'],
  ['fiscal', 'Conselho Fiscal'],
  ['outro', 'Outros cargos'],
]

export default async function OrgaosSociais({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'orgaos')) notFound()
  const cargos = await listar<Cargo>('cargos', org.id, { ordem: 'ordem' })
  return (
    <>
      <CabecaPagina org={org} titulo="Órgãos sociais" />
      <section className="seccao">
        <div className="envolver" style={{ display: 'grid', gap: 40 }}>
          {cargos.length === 0 ? <p className="vazio">Ainda não há cargos publicados.</p> : null}
          {ORGAOS.map(([valor, nome]) => {
            const lista = cargos.filter((c) => c.orgao === valor)
            if (!lista.length) return null
            return (
              <div key={valor}>
                <h2>{nome}</h2>
                <div className="tabela-caixa">
                  <table className="tabela">
                    <thead>
                      <tr>
                        <th scope="col">Cargo</th>
                        <th scope="col">Nome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.map((c) => (
                        <tr key={c.id}>
                          <td>{c.cargo}</td>
                          <td>{c.nome || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
