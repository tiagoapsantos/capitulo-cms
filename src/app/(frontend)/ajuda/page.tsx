import Link from 'next/link'

export const metadata = { title: 'Manual do painel' }

const PASSOS: Array<{ titulo: string; passos: string[] }> = [
  {
    titulo: 'Entrar no painel',
    passos: [
      'Abra o endereço do site seguido de /admin (por exemplo, o-seu-site.pt/admin).',
      'Escreva o e-mail e a palavra-passe que recebeu. Ao fim de 5 tentativas erradas, a conta fica bloqueada 15 minutos.',
      'Se gere mais do que uma confraria, escolha-a no seletor "Organização", no menu da esquerda.',
    ],
  },
  {
    titulo: 'Marcar um capítulo ou evento',
    passos: [
      'No Início, carregue em "Marcar um capítulo ou evento".',
      'Preencha o título, o tipo, a data de início e o local. O programa é opcional: um momento por linha (hora e o quê).',
      'Deixe ligada a opção "Mostrar no calendário da federação" para o evento aparecer também no site da federação.',
      'Carregue em "Publicar no site". Para guardar sem mostrar, use "Guardar rascunho".',
    ],
  },
  {
    titulo: 'Escrever uma notícia',
    passos: [
      'No Início, carregue em "Escrever uma notícia".',
      'Escreva o título, um resumo curto e o texto. Junte uma fotografia em "Imagem principal".',
      'Carregue em "Publicar no site". O botão "Ver no site" mostra como ficou.',
    ],
  },
  {
    titulo: 'Juntar fotografias',
    passos: [
      'Carregue em "Juntar fotografias", dê um título à galeria e acrescente as fotografias.',
      'Em cada fotografia escreva a descrição (o que se vê): é obrigatória, para quem não consegue ver a imagem.',
      'Evite fotografias em que se reconheçam pessoas sem a autorização delas.',
    ],
  },
  {
    titulo: 'Mudar contactos, emblema ou cores',
    passos: [
      'Só para gestores: em "Configuração do site", abra "Organizações" e a sua confraria.',
      'Mude o que precisar e carregue em "Guardar". As alterações aparecem logo no site.',
    ],
  },
]

export default function Ajuda() {
  return (
    <main id="conteudo">
      <div className="cabeca-pagina">
        <div className="envolver">
          <nav className="caminho" aria-label="Está aqui">
            <Link href="/">Início</Link>
          </nav>
          <h1>Manual do painel</h1>
          <p className="entrada">As tarefas mais comuns, passo a passo. Não precisa de saber nada de informática.</p>
        </div>
      </div>
      <section className="seccao">
        <div className="envolver texto">
          <nav aria-label="Neste manual">
            <ol>
              {PASSOS.map((p, i) => (
                <li key={p.titulo}>
                  <a href={`#passo-${i}`}>{p.titulo}</a>
                </li>
              ))}
            </ol>
          </nav>
          {PASSOS.map((p, i) => (
            <section key={p.titulo} id={`passo-${i}`}>
              <h2>{p.titulo}</h2>
              <ol>
                {p.passos.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </section>
          ))}
          <h2>Perfis</h2>
          <ul>
            <li>
              <strong>Editor:</strong> notícias, eventos e galerias da sua confraria.
            </li>
            <li>
              <strong>Gestor de confraria:</strong> tudo o que é da sua confraria, incluindo o produto, as receitas, os órgãos
              sociais, os documentos, o menu e as pessoas que entram no painel.
            </li>
            <li>
              <strong>Gestor da federação:</strong> o site da federação.
            </li>
            <li>
              <strong>Administrador da plataforma:</strong> todas as organizações.
            </li>
          </ul>
          <p>
            <Link className="botao" href="/admin">
              Ir para o painel
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
