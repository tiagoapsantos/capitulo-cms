import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CabecaPagina, CapaOrganizacao, MapaConfrarias } from '@/componentes/site'
import { confrariasDe, obterOrganizacao } from '@/lib/dados'

export const metadata = { title: 'Confrarias' }

export default async function Confrarias({ params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org || org.tipo !== 'federacao') notFound()
  const confrarias = await confrariasDe(org.id)
  return (
    <>
      <CabecaPagina org={org} titulo="As confrarias" entrada={`Confrarias membros da ${org.nome}.`} />
      <section className="seccao">
        <div className="envolver">
          <MapaConfrarias confrarias={confrarias} regiao={org.nome.replace(/^Federação (das|dos|de) /i, '').replace(/^Confrarias (da|do|de) /i, '')} />
          {confrarias.length ? (
            <div className="grelha">
              {confrarias.map((c) => (
                <Link key={c.id} className="cartao tema" href={`/${c.identificador}`} style={{ ['--cor' as string]: c.corPrincipal ?? undefined }}>
                  <CapaOrganizacao org={c} />
                  <div className="cartao__corpo">
                    <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{c.nome}</h2>
                    {c.lema ? <p>{c.lema}</p> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="vazio">Ainda não há confrarias registadas.</p>
          )}
        </div>
      </section>
    </>
  )
}
