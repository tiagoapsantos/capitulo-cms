import { notFound } from 'next/navigation'

import { CabecaPagina, LinhaEvento } from '@/componentes/site'
import { SubscreverCalendario } from '@/componentes/subscrever'
import { listar, moduloLigado, obterOrganizacao } from '@/lib/dados'
import type { Evento } from '@/payload-types'

export const metadata = { title: 'Capítulos e eventos' }

export default async function Eventos({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || !moduloLigado(org, 'eventos')) notFound()
  const agora = new Date().toISOString()
  const [proximos, passados] = await Promise.all([
    listar<Evento>('eventos', org.id, { ordem: 'inicio', onde: { inicio: { greater_than_equal: agora } } }),
    listar<Evento>('eventos', org.id, { ordem: '-inicio', limite: 12, onde: { inicio: { less_than: agora } } }),
  ])
  const base = `/${org.identificador}`
  return (
    <>
      <CabecaPagina org={org} titulo="Capítulos e eventos" entrada="Capítulos, entronizações, feiras e provas organizados pela confraria." />
      <section className="seccao">
        <div className="envolver colunas">
          <div className="principal">
            <h2>Próximos</h2>
            {proximos.length ? (
              <div className="lista-caixa">
                {proximos.map((e) => (
                  <LinhaEvento key={e.id} evento={e} href={`${base}/eventos/${e.endereco}`} />
                ))}
              </div>
            ) : (
              <p className="vazio">Sem eventos marcados.</p>
            )}
            <SubscreverCalendario org={org} />
          </div>
          {passados.length ? (
            <div className="lateral">
              <div>
                <h2 style={{ fontSize: '1.4rem' }}>Já realizados</h2>
                <div className="lista-caixa">
                  {passados.map((e) => (
                    <LinhaEvento key={e.id} evento={e} href={`${base}/eventos/${e.endereco}`} />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}
