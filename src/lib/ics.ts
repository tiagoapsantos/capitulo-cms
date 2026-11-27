/**
 * Ficheiros de calendário (iCalendar, RFC 5545) para "Adicionar ao calendário" e subscrições.
 * Sem dados pessoais: só título, datas, local e descrição dos eventos públicos.
 */
import type { Evento } from '@/payload-types'

/** Endereço público do site (na demonstração estática inclui o caminho-base). */
export const enderecoPublico = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

// Texto: escapar \ ; , e mudanças de linha (RFC 5545, 3.3.11)
const texto = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

// Datas em UTC: 20261215T110000Z
const dataUtc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

// Linhas com mais de 75 bytes são dobradas (continuação começa com um espaço)
function dobrar(linha: string): string {
  const bytes = Buffer.from(linha, 'utf8')
  if (bytes.length <= 75) return linha
  const partes: string[] = []
  let atual = ''
  for (const ch of linha) {
    if (Buffer.byteLength(atual + ch, 'utf8') > (partes.length ? 74 : 75)) {
      partes.push(atual)
      atual = ''
    }
    atual += ch
  }
  partes.push(atual)
  return partes.join('\r\n ')
}

export type EventoIcs = Pick<Evento, 'id' | 'titulo' | 'inicio' | 'fim' | 'local' | 'localidade' | 'resumo' | 'endereco'> & {
  identificadorOrg: string
  nomeOrg: string
}

function vevent(e: EventoIcs): string[] {
  const inicio = new Date(e.inicio)
  const fim = e.fim ? new Date(e.fim) : new Date(inicio.getTime() + 3 * 60 * 60 * 1000)
  const url = `${enderecoPublico()}/${e.identificadorOrg}/eventos/${e.endereco}`
  const descricao = [e.resumo, `${e.nomeOrg}`, url].filter(Boolean).join('\n')
  return [
    'BEGIN:VEVENT',
    `UID:evento-${e.id}@capitulo`,
    `DTSTAMP:${dataUtc(new Date())}`,
    `DTSTART:${dataUtc(inicio)}`,
    `DTEND:${dataUtc(fim)}`,
    `SUMMARY:${texto(e.titulo)}`,
    `LOCATION:${texto([e.local, e.localidade].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${texto(descricao)}`,
    `URL:${url}`,
    'END:VEVENT',
  ]
}

/** Calendário completo (um ou mais eventos). */
export function calendarioIcs(nome: string, eventos: EventoIcs[]): string {
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Capitulo//Calendario de confrarias//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${texto(nome)}`,
    'X-WR-TIMEZONE:Europe/Lisbon',
    ...eventos.flatMap(vevent),
    'END:VCALENDAR',
  ]
  return linhas.map(dobrar).join('\r\n') + '\r\n'
}

/** Resposta HTTP com o ficheiro .ics (abre no calendário do telemóvel ou do computador). */
export function respostaIcs(conteudo: string, nomeFicheiro: string): Response {
  return new Response(conteudo, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${nomeFicheiro}"`,
      'Cache-Control': 'public, max-age=900',
    },
  })
}
