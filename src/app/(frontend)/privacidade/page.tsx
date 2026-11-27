import Link from 'next/link'

export const metadata = { title: 'Privacidade' }

export default function Privacidade() {
  return (
    <main id="conteudo">
      <div className="cabeca-pagina">
        <div className="envolver">
          <nav className="caminho" aria-label="Está aqui">
            <Link href="/">Início</Link>
          </nav>
          <h1>Privacidade</h1>
          <p className="entrada">Em resumo: estes sites não recolhem dados de quem os visita.</p>
        </div>
      </div>
      <section className="seccao">
        <div className="envolver texto">
          <h2>Visitantes</h2>
          <ul>
            <li>Não há contas de visitantes, formulários nem newsletters.</li>
            <li>Não usamos cookies de publicidade nem de seguimento.</li>
            <li>As letras e imagens são servidas pelo próprio site, sem pedidos a terceiros.</li>
            <li>
              O servidor guarda registos técnicos mínimos (como o endereço IP) durante pouco tempo, para segurança. Esses
              registos não são usados para outros fins.
            </li>
          </ul>
          <h2>Gestores do painel</h2>
          <p>
            Para quem gere os sites guardamos apenas nome, e-mail e perfil, para permitir a entrada no painel. A
            palavra-passe é guardada de forma cifrada. Pode pedir a correção ou o apagamento destes dados à organização
            responsável.
          </p>
          <h2>Alojamento</h2>
          <p>Os dados ficam alojados em servidores na União Europeia.</p>
          <p className="vazio">Projeto de portefólio: texto de exemplo, a adaptar por cada organização antes de uso real.</p>
        </div>
      </section>
    </main>
  )
}
