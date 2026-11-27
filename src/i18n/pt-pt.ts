import { pt } from '@payloadcms/translations/languages/pt'

/**
 * Português de Portugal para o painel. O Payload só traz português do Brasil ("usuário", "senha", "salvar"),
 * por isso convertemos as traduções com um mapa de palavras e corrigimos à mão as frases mais visíveis.
 */

// Substituições de palavras inteiras (com maiúscula e minúscula tratadas à parte).
const PALAVRAS: Array<[string, string]> = [
  ['usuários', 'utilizadores'],
  ['usuário', 'utilizador'],
  ['senhas', 'palavras-passe'],
  ['senha', 'palavra-passe'],
  ['salvamento', 'gravação'],
  ['salvar', 'guardar'],
  ['salve', 'guarde'],
  ['salvos', 'guardados'],
  ['salvas', 'guardadas'],
  ['salvo', 'guardado'],
  ['salva', 'guardada'],
  ['excluir', 'apagar'],
  ['exclusão', 'eliminação'],
  ['excluído', 'apagado'],
  ['excluídos', 'apagados'],
  ['excluída', 'apagada'],
  ['excluídas', 'apagadas'],
  ['deletar', 'apagar'],
  ['arquivos', 'ficheiros'],
  ['arquivo', 'ficheiro'],
  ['controle', 'controlo'],
  ['registro', 'registo'],
  ['registros', 'registos'],
  ['registrado', 'registado'],
  ['registrados', 'registados'],
  ['tela', 'ecrã'],
  ['email', 'e-mail'],
  ['clique', 'carregue'],
  ['time', 'equipa'],
  ['upload', 'carregamento'],
  ['logout', 'saída'],
  ['login', 'entrada'],
  ['ativo', 'atual'],
  ['pesquise', 'procure'],
  ['pesquisar', 'procurar'],
]

// Gerúndio brasileiro -> "a + infinitivo" (ex.: "carregando" -> "a carregar"). Palavras que não são gerúndios ficam.
const NAO_GERUNDIO = new Set(['quando', 'comando', 'comandos', 'vindo', 'bem-vindo', 'lindo', 'segundo', 'segundos', 'fundo', 'mundo'])

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function converter(texto: string): string {
  let t = texto
  // Frases feitas primeiro
  t = t
    .replace(/Fazer login/g, 'Entrar')
    .replace(/fazer login/g, 'entrar')
    .replace(/Fazer upload/g, 'Carregar')
    .replace(/fazer upload/g, 'carregar')
    .replace(/Você /g, '')
    .replace(/você /g, '')
    .replace(/[Ss]olte/g, (m) => (m[0] === 'S' ? 'Largue' : 'largue'))
  // Gerúndios primeiro (ex.: "salvando" -> "a salvar"), para o mapa de palavras corrigir depois ("a guardar").
  t = t.replace(/(?<![\p{L}-])(\p{L}+)(ando|endo|indo)(?![\p{L}])/gu, (m, raiz: string, fim: string) => {
    if (NAO_GERUNDIO.has(m.toLowerCase())) return m
    const inf = raiz + ({ ando: 'ar', endo: 'er', indo: 'ir' } as Record<string, string>)[fim]
    return m[0] === m[0].toUpperCase() ? `A ${inf.toLowerCase()}` : `a ${inf}`
  })
  for (const [br, ptpt] of PALAVRAS) {
    t = t.replace(new RegExp(`(?<![\\p{L}-])${br}(?![\\p{L}])`, 'gu'), ptpt)
    t = t.replace(new RegExp(`(?<![\\p{L}-])${maiuscula(br)}(?![\\p{L}])`, 'gu'), maiuscula(ptpt))
  }
  // Possessivos sem artigo: "crie seu primeiro" -> "crie o seu primeiro"
  t = t.replace(/(^|[^\p{L}])(?<!\b(?:o|a|os|as|O|A|Os|As) )(seu|sua|seus|suas)(?![\p{L}])/gu, (_m, antes: string, p: string) => {
    const artigo = { seu: 'o', sua: 'a', seus: 'os', suas: 'as' }[p as 'seu']
    return `${antes}${artigo} ${p}`
  })
  t = t.replace(/(^|[^\p{L}])(Seu|Sua|Seus|Suas)(?![\p{L}])/gu, (_m, antes: string, p: string) => {
    const artigo = { Seu: 'O', Sua: 'A', Seus: 'Os', Suas: 'As' }[p as 'Seu']
    return `${antes}${artigo} ${p.toLowerCase()}`
  })
  // Depois de retirar "Você", a frase deve começar com maiúscula.
  return t.length ? t.charAt(0).toUpperCase() + t.slice(1) : t
}

function converterTudo<T>(obj: T): T {
  if (typeof obj === 'string') return converter(obj) as T
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(Object.entries(obj as Record<string, unknown>).map(([k, v]) => [k, converterTudo(v)])) as T
  }
  return obj
}

const convertidas = converterTudo(pt.translations)

// Ajustes finais às frases mais visíveis no painel.
const AJUSTES: Record<string, Record<string, string>> = {
  general: {
    dashboard: 'Início',
    save: 'Guardar',
    saveDraft: 'Guardar rascunho',
    publishChanges: 'Publicar no site',
    publish: 'Publicar no site',
    createNew: 'Criar novo',
    delete: 'Apagar',
    preview: 'Ver no site',
    uploading: 'A carregar…',
  },
  authentication: {
    login: 'Entrar',
    logout: 'Sair',
    logOut: 'Sair',
    forgotPassword: 'Recuperar a palavra-passe',
    forgotPasswordQuestion: 'Esqueceu-se da palavra-passe?',
    beginCreateFirstUser: 'Para começar, crie o primeiro utilizador (fica Administrador da plataforma).',
    createFirstUser: 'Criar o primeiro utilizador',
    alreadyLoggedIn: 'Já tem a sessão iniciada',
  },
  version: {
    versions: 'Histórico de alterações',
    publish: 'Publicar no site',
    publishChanges: 'Publicar no site',
    saveDraft: 'Guardar rascunho',
  },
}

const traducoes = convertidas as unknown as Record<string, Record<string, string>>
for (const [grupo, chaves] of Object.entries(AJUSTES)) {
  for (const [chave, valor] of Object.entries(chaves)) {
    if (traducoes[grupo] && chave in traducoes[grupo]) traducoes[grupo][chave] = valor
  }
}

export const ptPT = { ...pt, translations: convertidas }
