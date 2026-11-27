/**
 * Conteúdos de EXEMPLO, todos fictícios (organizações, regiões, receitas e eventos inventados).
 * Apaga e volta a criar as organizações de exemplo. Correr com: npm run exemplos (servidor parado).
 */
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'

const payload = await getPayload({ config })

// Fotografias livres (Unsplash) em exemplos/imagens; créditos em exemplos/imagens/CREDITOS.md.
const PASTA_FOTOS = path.resolve(process.cwd(), 'exemplos', 'imagens')
const FOTOS: Record<string, [string, string]> = {
  'queijo-tabua': ['Queijo curado inteiro e em fatias numa tábua de madeira', 'PROJETO CAFÉ GATO-MOURISCO / Unsplash'],
  'queijo-cortado': ['Pedaços de queijo curado sobre uma tábua', 'Aliona Gumeniuk / Unsplash'],
  'pao-fatias': ['Pão escuro de centeio cortado em fatias', 'Louise Lyshøj / Unsplash'],
  'pao-centeio': ['Pão de centeio redondo, de côdea escura', 'Diego Arenas de Rodrigo / Unsplash'],
  'forno-lenha': ['Interior de um forno de lenha aceso', 'zero take / Unsplash'],
  'pao-rustico': ['Pão rústico acabado de cozer', 'Ben Stein / Unsplash'],
  'favo-mel': ['Favo de mel com os alvéolos cheios', 'Jonas Hensel / Unsplash'],
  'mel-colher': ['Colher de mel a escorrer mel dourado', 'Madeline Liu / Unsplash'],
  'aldeia-pedra-1': ['Casas de pedra numa aldeia de montanha', 'm c / Unsplash'],
  'aldeia-pedra-2': ['Aldeia de pedra com torre, entre montes verdes', 'Jose P. Ortiz / Unsplash'],
}
async function foto(nome: string, orgId: number): Promise<number> {
  const [alt, creditos] = FOTOS[nome]
  const f = await payload.create({
    collection: 'ficheiros',
    data: { alt, creditos: `${creditos} (Licença Unsplash)`, organizacao: orgId },
    filePath: path.join(PASTA_FOTOS, `${nome}.jpg`),
  })
  return f.id
}

// Texto formatado (Lexical) a partir de parágrafos simples; "## " no início = subtítulo.
const texto = (...paragrafos: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragrafos.map((p) =>
      p.startsWith('## ')
        ? {
            type: 'heading',
            tag: 'h2',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            children: [{ type: 'text', text: p.slice(3), format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
          }
        : {
            type: 'paragraph',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            textFormat: 0,
            children: [{ type: 'text', text: p, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
          },
    ),
  },
})

const diasDaqui = (dias: number, hora = 15) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  d.setHours(hora, 0, 0, 0)
  return d.toISOString()
}

const IDENTIFICADORES = ['federacao-serra-alta', 'confraria-queijo-serra-alta', 'confraria-pao-centeio', 'confraria-mel-urze']

// 1. Limpar exemplos anteriores (o plugin apaga também os conteúdos dessas organizações).
const antigas = await payload.find({ collection: 'organizacoes', where: { identificador: { in: IDENTIFICADORES } }, limit: 50 })
for (const o of antigas.docs) {
  for (const col of ['noticias', 'eventos', 'paginas', 'produtos', 'receitas', 'galerias', 'cargos', 'documentos', 'menus', 'ficheiros'] as const) {
    await payload.delete({ collection: col, where: { organizacao: { equals: o.id } } })
  }
  await payload.delete({ collection: 'organizacoes', id: o.id })
}

// 2. Federação
const fed = await payload.create({
  collection: 'organizacoes',
  data: {
    nome: 'Federação das Confrarias da Serra Alta',
    identificador: 'federacao-serra-alta',
    tipo: 'federacao',
    corPrincipal: '#4F5D2A',
    lema: 'Exemplo fictício: a federação que junta as confrarias gastronómicas de uma região imaginária.',
    email: 'geral@federacao.exemplo.test',
    telefone: '200 000 000',
    morada: 'Rua do Exemplo, 1\n0000-000 Serra Alta (localidade fictícia)',
  },
})

type DadosConfraria = {
  nome: string
  identificador: string
  cor: string
  lema: string
  produto: { nome: string; resumo: string; regiao: string; caracteristicas: Array<[string, string]>; historia: string[]; foto?: string }
  receitas: Array<{ titulo: string; tempo: string; doses: number; ingredientes: Array<[string, string]>; preparacao: string[]; foto?: string }>
  eventos: Array<{ titulo: string; tipo: 'capitulo' | 'entronizacao' | 'feira' | 'prova'; dias: number; local: string; localidade: string; resumo: string; foto?: string }>
  noticias: Array<{ titulo: string; resumo: string; dias: number; texto: string[]; foto?: string }>
  cargos: Array<['direcao' | 'assembleia' | 'fiscal', string]>
  galeria?: string[]
  mapa: [number, number]
}

const CONFRARIAS: DadosConfraria[] = [
  {
    nome: 'Confraria do Queijo da Serra Alta',
    identificador: 'confraria-queijo-serra-alta',
    mapa: [34, 32],
    cor: '#8A4B12',
    lema: 'Exemplo fictício: guardiões de um queijo de ovelha curado nas encostas da serra.',
    produto: {
      nome: 'Queijo da Serra Alta',
      foto: 'queijo-tabua',
      resumo: 'Queijo de leite cru de ovelha, de pasta semimole, curado entre 30 e 60 dias. Produto fictício para demonstração.',
      regiao: 'Serra Alta (região imaginária)',
      caracteristicas: [
        ['Leite', 'Ovelha, cru'],
        ['Cura', '30 a 60 dias'],
        ['Pasta', 'Semimole, amanteigada'],
        ['Peso', '1 a 1,5 kg'],
      ],
      historia: [
        'Nas aldeias da Serra Alta, o queijo fazia-se no inverno, quando as ovelhas davam mais leite e o frio ajudava a cura.',
        '## A confraria',
        'A confraria nasceu para registar o saber das queijeiras mais antigas e para divulgar o queijo em feiras e capítulos. Esta história é inventada para demonstrar a plataforma.',
      ],
    },
    receitas: [
      {
        titulo: 'Queijo no forno com mel e nozes',
        foto: 'queijo-cortado',
        tempo: '20 minutos',
        doses: 4,
        ingredientes: [
          ['1', 'queijo amanteigado'],
          ['2 colheres', 'de mel'],
          ['1 mão-cheia', 'de nozes partidas'],
          ['q.b.', 'tomilho fresco'],
        ],
        preparacao: [
          'Aqueça o forno a 200 °C. Corte a tampa do queijo e coloque-o num prato de barro.',
          'Regue com mel, espalhe as nozes e o tomilho e leve ao forno 10 a 12 minutos, até a pasta ficar a borbulhar.',
          'Sirva logo, com pão de centeio torrado.',
        ],
      },
      {
        titulo: 'Sopa de pão com queijo da serra',
        foto: 'pao-rustico',
        tempo: '35 minutos',
        doses: 6,
        ingredientes: [
          ['400 g', 'de pão do dia anterior'],
          ['1,5 l', 'de caldo de legumes'],
          ['150 g', 'de queijo curado ralado'],
          ['2 dentes', 'de alho'],
          ['q.b.', 'azeite e salsa'],
        ],
        preparacao: [
          'Aloure o alho em azeite, junte o caldo e deixe ferver.',
          'Acrescente o pão em pedaços e deixe amolecer 10 minutos, mexendo.',
          'Desligue o lume, junte o queijo e a salsa e sirva bem quente.',
        ],
      },
    ],
    eventos: [
      { titulo: 'Grande Capítulo de Outono', tipo: 'capitulo', dias: 18, local: 'Salão da Casa do Povo', localidade: 'Serra Alta', resumo: 'Entronização de novos confrades e almoço de queijos da serra.', foto: 'aldeia-pedra-1' },
      { titulo: 'Feira do Queijo e do Pão', tipo: 'feira', dias: 45, local: 'Largo da Feira', localidade: 'Vale Fundo', resumo: 'Bancas de produtores, provas e oficinas para crianças.' },
    ],
    noticias: [
      { titulo: 'Concurso de queijos premeia três queijarias', resumo: 'O júri da confraria provou 24 queijos de produtores da região.', foto: 'queijo-cortado', dias: -6, texto: ['Notícia fictícia de demonstração. O concurso anual juntou produtores e confrades numa prova cega.'] },
      { titulo: 'Oficina de queijo para escolas', resumo: 'Alunos do 4.º ano aprenderam como se faz o queijo de ovelha.', dias: -20, texto: ['Notícia fictícia de demonstração sobre uma atividade educativa da confraria.'] },
    ],
    galeria: ['queijo-tabua', 'queijo-cortado', 'aldeia-pedra-1'],
    cargos: [
      ['direcao', 'Grão-Mestre'],
      ['direcao', 'Chanceler'],
      ['direcao', 'Tesoureiro'],
      ['assembleia', 'Presidente da Mesa'],
      ['fiscal', 'Presidente do Conselho Fiscal'],
    ],
  },
  {
    nome: 'Confraria do Pão de Centeio de Vale Fundo',
    identificador: 'confraria-pao-centeio',
    mapa: [58, 70],
    cor: '#6B3A2A',
    lema: 'Exemplo fictício: o pão escuro dos fornos comunitários.',
    produto: {
      nome: 'Pão de Centeio de Vale Fundo',
      foto: 'pao-centeio',
      resumo: 'Pão de massa-mãe com centeio da região, cozido em forno de lenha. Produto fictício para demonstração.',
      regiao: 'Vale Fundo (localidade imaginária)',
      caracteristicas: [
        ['Farinha', 'Centeio e trigo'],
        ['Fermentação', 'Massa-mãe, 12 horas'],
        ['Forno', 'De lenha, comunitário'],
      ],
      historia: [
        'O forno do povo acendia-se uma vez por semana e cada família levava a sua massa. O pão durava até à fornada seguinte.',
        'História inventada para demonstrar a plataforma.',
      ],
    },
    receitas: [
      {
        titulo: 'Torradas de centeio com azeite e alho',
        foto: 'pao-fatias',
        tempo: '10 minutos',
        doses: 2,
        ingredientes: [
          ['4 fatias', 'de pão de centeio'],
          ['1 dente', 'de alho'],
          ['q.b.', 'azeite e flor de sal'],
        ],
        preparacao: ['Torre o pão, esfregue com o alho cortado ao meio, regue com azeite e termine com flor de sal.'],
      },
    ],
    eventos: [
      { titulo: 'Fornada Aberta', tipo: 'prova', dias: 10, local: 'Forno comunitário', localidade: 'Vale Fundo', resumo: 'Venha ver acender o forno e provar o pão acabado de cozer.', foto: 'forno-lenha' },
      { titulo: 'Capítulo do Pão', tipo: 'capitulo', dias: 70, local: 'Igreja e adro', localidade: 'Vale Fundo', resumo: 'Cerimónia anual da confraria, com cortejo dos confrades.' },
    ],
    noticias: [
      { titulo: 'Forno comunitário recuperado', resumo: 'A confraria ajudou a recuperar o forno do povo.', foto: 'forno-lenha', dias: -12, texto: ['Notícia fictícia de demonstração.'] },
    ],
    galeria: ['pao-centeio', 'forno-lenha', 'pao-fatias', 'pao-rustico'],
    cargos: [
      ['direcao', 'Mestre Forneiro'],
      ['direcao', 'Escrivão'],
      ['assembleia', 'Presidente da Mesa'],
    ],
  },
  {
    nome: 'Confraria do Mel de Urze',
    identificador: 'confraria-mel-urze',
    mapa: [76, 36],
    cor: '#9A6A00',
    lema: 'Exemplo fictício: o mel escuro das urzes de montanha.',
    produto: {
      nome: 'Mel de Urze da Serra Alta',
      foto: 'favo-mel',
      resumo: 'Mel escuro e intenso, de flores de urze. Produto fictício para demonstração.',
      regiao: 'Serra Alta (região imaginária)',
      caracteristicas: [
        ['Cor', 'Âmbar escuro'],
        ['Sabor', 'Intenso, ligeiramente amargo'],
        ['Colheita', 'Fim do verão'],
      ],
      historia: ['As colmeias de cortiça ainda se veem nas encostas. História inventada para demonstrar a plataforma.'],
    },
    receitas: [
      {
        titulo: 'Bolo de mel e azeite',
        foto: 'mel-colher',
        tempo: '1 hora',
        doses: 8,
        ingredientes: [
          ['200 g', 'de mel de urze'],
          ['150 ml', 'de azeite'],
          ['3', 'ovos'],
          ['250 g', 'de farinha'],
          ['1 colher', 'de fermento'],
        ],
        preparacao: [
          'Bata os ovos com o mel até ficarem fofos e junte o azeite em fio.',
          'Envolva a farinha com o fermento e leve ao forno a 180 °C cerca de 40 minutos.',
        ],
      },
    ],
    eventos: [
      { titulo: 'Entronização anual', tipo: 'entronizacao', dias: 30, local: 'Quinta do Exemplo', localidade: 'Serra Alta', resumo: 'Novos confrades e prova de méis da colheita.' },
    ],
    noticias: [],
    cargos: [
      ['direcao', 'Grão-Mestre'],
      ['fiscal', 'Vogal'],
    ],
  },
]

for (const c of CONFRARIAS) {
  const org = await payload.create({
    collection: 'organizacoes',
    data: {
      nome: c.nome,
      identificador: c.identificador,
      tipo: 'confraria',
      federacao: fed.id,
      corPrincipal: c.cor,
      lema: c.lema,
      email: `geral@${c.identificador}.exemplo.test`,
      mapaX: c.mapa[0],
      mapaY: c.mapa[1],
    },
  })
  const comum = { organizacao: org.id, _status: 'published' as const }

  const produto = await payload.create({
    collection: 'produtos',
    draft: false,
    data: {
      ...comum,
      nome: c.produto.nome,
      resumo: c.produto.resumo,
      regiao: c.produto.regiao,
      caracteristicas: c.produto.caracteristicas.map(([rotulo, valor]) => ({ rotulo, valor })),
      historia: texto(...c.produto.historia),
      imagem: c.produto.foto ? await foto(c.produto.foto, org.id) : undefined,
      ondeProvar: [{ nome: 'Mercado municipal (exemplo)', localidade: 'Serra Alta' }],
    },
  })
  for (const r of c.receitas) {
    await payload.create({
      collection: 'receitas',
      draft: false,
      data: {
        ...comum,
        titulo: r.titulo,
        tempo: r.tempo,
        doses: r.doses,
        produto: produto.id,
        ingredientes: r.ingredientes.map(([quantidade, ingrediente]) => ({ quantidade, ingrediente })),
        preparacao: texto(...r.preparacao),
        imagem: r.foto ? await foto(r.foto, org.id) : undefined,
      },
    })
  }
  for (const e of c.eventos) {
    await payload.create({
      collection: 'eventos',
      draft: false,
      data: {
        ...comum,
        titulo: e.titulo,
        tipo: e.tipo,
        inicio: diasDaqui(e.dias, 11),
        local: e.local,
        localidade: e.localidade,
        resumo: e.resumo,
        imagem: e.foto ? await foto(e.foto, org.id) : undefined,
        programa: [
          { hora: '11h00', descricao: 'Receção dos confrades e convidados' },
          { hora: '12h00', descricao: 'Cerimónia e entronizações' },
          { hora: '13h30', descricao: 'Almoço com produtos da região' },
        ],
        partilharComFederacao: true,
      },
    })
  }
  for (const n of c.noticias) {
    await payload.create({
      collection: 'noticias',
      draft: false,
      data: { ...comum, titulo: n.titulo, resumo: n.resumo, data: diasDaqui(n.dias, 10), conteudo: texto(...n.texto), imagem: n.foto ? await foto(n.foto, org.id) : undefined },
    })
  }
  for (const [i, [orgao, cargo]] of c.cargos.entries()) {
    await payload.create({ collection: 'cargos', data: { organizacao: org.id, orgao, cargo, ordem: i } })
  }
  await payload.create({
    collection: 'paginas',
    draft: false,
    data: {
      ...comum,
      titulo: 'História da confraria',
      entrada: 'Como nasceu a confraria (texto fictício de demonstração).',
      conteudo: texto('Texto de exemplo sobre a fundação, os trajes e as tradições da confraria.'),
    },
  })
  if (c.galeria?.length) {
    const fotografias = []
    for (const nome of c.galeria) fotografias.push({ imagem: await foto(nome, org.id) })
    await payload.create({
      collection: 'galerias',
      draft: false,
      data: { ...comum, titulo: 'Momentos da confraria', data: diasDaqui(-15), fotografias },
    })
  }
  console.log(`Criada: ${c.nome}`)
}

await payload.create({
  collection: 'noticias',
  draft: false,
  data: {
    organizacao: fed.id,
    _status: 'published',
    titulo: 'Calendário de capítulos do próximo ano',
    imagem: await foto('aldeia-pedra-1', fed.id),
    resumo: 'As confrarias já marcaram os seus capítulos: consulte o calendário comum.',
    data: diasDaqui(-3, 10),
    conteudo: texto('Notícia fictícia de demonstração da federação.'),
  },
})

await payload.create({
  collection: 'galerias',
  draft: false,
  data: {
    organizacao: fed.id,
    _status: 'published',
    titulo: 'A Serra Alta',
    data: diasDaqui(-30),
    fotografias: [{ imagem: await foto('aldeia-pedra-2', fed.id) }, { imagem: await foto('aldeia-pedra-1', fed.id) }],
  },
})

console.log('Exemplos prontos (todos fictícios).')
process.exit(0)
