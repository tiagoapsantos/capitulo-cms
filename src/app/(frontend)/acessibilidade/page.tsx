import Link from 'next/link'

export const metadata = { title: 'Acessibilidade' }

export default function Acessibilidade() {
  return (
    <main id="conteudo">
      <div className="cabeca-pagina">
        <div className="envolver">
          <nav className="caminho" aria-label="Está aqui">
            <Link href="/">Início</Link>
          </nav>
          <h1>Acessibilidade</h1>
          <p className="entrada">O que fazemos para que todas as pessoas consigam usar estes sites.</p>
        </div>
      </div>
      <section className="seccao">
        <div className="envolver texto">
          <p>
            Os sites da plataforma Capítulo são feitos para cumprir as Diretrizes de Acessibilidade para o Conteúdo da
            Web (WCAG) 2.1, nível AA.
          </p>
          <h2>O que já está feito</h2>
          <ul>
            <li>Ligação &quot;Saltar para o conteúdo&quot; e navegação completa com o teclado.</li>
            <li>Contraste de cores verificado e foco visível em todos os elementos.</li>
            <li>Descrição obrigatória das imagens (texto alternativo) no painel.</li>
            <li>Títulos organizados, tabelas com cabeçalhos e ligações para outros sites assinaladas.</li>
            <li>Páginas que se adaptam a telemóveis e ao aumento do tamanho do texto.</li>
          </ul>
          <h2>Contacto</h2>
          <p>
            Se encontrar uma barreira de acessibilidade, contacte a organização responsável pelo site, através da página
            de contactos de cada confraria.
          </p>
          <p className="vazio">Projeto de portefólio: esta declaração é um exemplo e ainda não foi validada por uma avaliação formal.</p>
        </div>
      </section>
    </main>
  )
}
