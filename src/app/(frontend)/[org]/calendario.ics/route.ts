import { calendarioDaFederacao, listar, moduloLigado, obterOrganizacao, type Organizacao } from '@/lib/dados'
import { calendarioIcs, respostaIcs, type EventoIcs } from '@/lib/ics'
import type { Evento } from '@/payload-types'

/**
 * Calendário para subscrever (.ics):
 * - federação: os eventos partilhados de todas as confrarias;
 * - confraria: os seus eventos.
 * Inclui os próximos eventos (a partir de hoje).
 */
export async function GET(_pedido: Request, { params }: { params: Promise<{ org: string }> }) {
  const org = await obterOrganizacao((await params).org)
  if (!org) return new Response('Não encontrado', { status: 404 })

  let eventos: EventoIcs[]
  if (org.tipo === 'federacao') {
    const lista = await calendarioDaFederacao(org.id, 500)
    eventos = lista.map((e) => {
      const dona = (typeof e.organizacao === 'object' && e.organizacao ? e.organizacao : org) as Organizacao
      return { ...e, identificadorOrg: dona.identificador, nomeOrg: dona.nome }
    })
  } else {
    if (!moduloLigado(org, 'eventos')) return new Response('Não encontrado', { status: 404 })
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const lista = await listar<Evento>('eventos', org.id, {
      ordem: 'inicio',
      limite: 500,
      onde: { inicio: { greater_than_equal: hoje.toISOString() } },
    })
    eventos = lista.map((e) => ({ ...e, identificadorOrg: org.identificador, nomeOrg: org.nome }))
  }

  return respostaIcs(calendarioIcs(org.nome, eventos), `${org.identificador}.ics`)
}
