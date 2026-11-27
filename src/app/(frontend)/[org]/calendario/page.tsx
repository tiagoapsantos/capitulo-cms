import { notFound } from 'next/navigation'

import { CabecaPagina, LinhaEvento } from '@/componentes/site'
import { SubscreverCalendario } from '@/componentes/subscrever'
import { calendarioDaFederacao, obterOrganizacao } from '@/lib/dados'

export const metadata = { title: 'Calendário' }

export default async function Calendario({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || org.tipo !== 'federacao') notFound()
  const eventos = await calendarioDaFederacao(org.id, 200)

  // Agrupar por mês
  const porMes = new Map<string, typeof eventos>()
  const nomeMes = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon' })
  for (const e of eventos) {
    const chave = nomeMes.format(new Date(e.inicio))
    porMes.set(chave, [...(porMes.get(chave) ?? []), e])
  }

  return (
    <>
      <CabecaPagina
        org={org}
        titulo="Calendário"
        entrada="Capítulos, entronizações e feiras de todas as confrarias, num só sítio."
      />
      <section className="seccao">
        <div className="envolver" style={{ display: 'grid', gap: 36, maxWidth: 860 }}>
          <SubscreverCalendario org={org} />
          {porMes.size === 0 ? <p className="vazio">Ainda não há eventos marcados.</p> : null}
          {[...porMes.entries()].map(([mes, lista]) => (
            <div key={mes}>
              <h2 style={{ textTransform: 'capitalize' }}>{mes}</h2>
              <div className="lista-caixa">
                {lista.map((e) => {
                  const dona = typeof e.organizacao === 'object' && e.organizacao ? e.organizacao : null
                  return (
                    <LinhaEvento
                      key={e.id}
                      evento={e}
                      href={dona ? `/${dona.identificador}/eventos/${e.endereco}` : `/${org.identificador}`}
                      mostrarOrg={dona?.nome}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
