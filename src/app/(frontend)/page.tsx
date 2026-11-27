import Link from 'next/link'

import { CapaOrganizacao } from '@/componentes/site'
import { capaDaOrganizacao, obterPayload, urlImagem } from '@/lib/dados'

/** Página de entrada da plataforma: apresenta o Capítulo e liga às federações e confrarias. */
export default async function Entrada() {
  const payload = await obterPayload()
  const { docs: orgs } = await payload.find({ collection: 'organizacoes', sort: 'nome', limit: 200, depth: 1 })
  const federacoes = orgs.filter((o) => o.tipo === 'federacao')
  const confrarias = orgs.filter((o) => o.tipo === 'confraria')
  // Fotografia do destaque: a capa da primeira federação (ou da primeira organização).
  const primeira = federacoes[0] ?? orgs[0]
  const fundo = primeira ? urlImagem(await capaDaOrganizacao(primeira), 'largo') : null

  return (
    <main id="conteudo">
      <section className="destaque">
        {fundo ? <img src={fundo} alt="" /> : null}
        <div className="envolver">
          <p className="rotulo">Plataforma de sites</p>
          <h1>Capítulo</h1>
          <p>
            Sites simples para confrarias gastronómicas e a sua federação. Cada confraria tem o seu site; todas são
            geridas num só painel, pensado para quem não é técnico.
          </p>
          <div className="botoes">
            {federacoes[0] ? (
              <Link className="botao botao--claro" href={`/${federacoes[0].identificador}`}>
                Ver o exemplo da federação
              </Link>
            ) : null}
            <Link className="botao" href="/admin">
              Entrar no painel
            </Link>
          </div>
        </div>
      </section>

      <section className="seccao">
        <div className="envolver">
          <div className="seccao__topo">
            <h2>Sites nesta plataforma</h2>
            <span className="etiqueta-exemplo">Exemplos fictícios</span>
          </div>
          {orgs.length ? (
            <div className="grelha">
              {[...federacoes, ...confrarias].map((o) => (
                <Link key={o.id} className="cartao tema" href={`/${o.identificador}`} style={{ ['--cor' as string]: o.corPrincipal ?? undefined }}>
                  <CapaOrganizacao org={o} />
                  <div className="cartao__corpo">
                    <span className="rotulo">{o.tipo === 'federacao' ? 'Federação' : 'Confraria'}</span>
                    <h3>{o.nome}</h3>
                    {o.lema ? <p>{o.lema}</p> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="vazio">
              Ainda não há organizações. Entre no <Link href="/admin">painel</Link> para criar a primeira.
            </p>
          )}
        </div>
      </section>

      <footer className="rodape">
        <div className="envolver">
          <p>Capítulo · projeto de portefólio. Conteúdos de exemplo fictícios.</p>
          <p>
            <Link href="/acessibilidade">Acessibilidade</Link> · <Link href="/privacidade">Privacidade</Link>
          </p>
        </div>
      </footer>
    </main>
  )
}
