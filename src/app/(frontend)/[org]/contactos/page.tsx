import { notFound } from 'next/navigation'

import { CabecaPagina } from '@/componentes/site'
import { obterOrganizacao } from '@/lib/dados'

export const metadata = { title: 'Contactos' }

export default async function Contactos({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org) notFound()
  const temAlgum = org.email || org.telefone || org.morada || org.redes?.length
  return (
    <>
      <CabecaPagina org={org} titulo="Contactos" entrada="Fale connosco por e-mail ou telefone." />
      <section className="seccao">
        <div className="envolver" style={{ maxWidth: 720 }}>
          {temAlgum ? (
            <dl className="ficha">
              {org.email ? (
                <div>
                  <dt>E-mail</dt>
                  <dd>
                    <a href={`mailto:${org.email}`}>{org.email}</a>
                  </dd>
                </div>
              ) : null}
              {org.telefone ? (
                <div>
                  <dt>Telefone</dt>
                  <dd>
                    <a href={`tel:${org.telefone.replace(/\s/g, '')}`}>{org.telefone}</a>
                  </dd>
                </div>
              ) : null}
              {org.morada ? (
                <div>
                  <dt>Sede</dt>
                  <dd style={{ whiteSpace: 'pre-line' }}>{org.morada}</dd>
                </div>
              ) : null}
              {org.redes?.map((r) => (
                <div key={r.id ?? r.endereco}>
                  <dt>{r.rede}</dt>
                  <dd>
                    <a href={r.endereco} rel="noopener noreferrer">
                      {r.endereco.replace(/^https:\/\/(www\.)?/, '')}
                      <span className="sr-only"> (outro site)</span>
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="vazio">Os contactos ainda não foram preenchidos.</p>
          )}
        </div>
      </section>
    </>
  )
}
