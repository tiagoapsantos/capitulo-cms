import { calendarioIcs, respostaIcs } from '@/lib/ics'
import { moduloLigado, obterOrganizacao, obterPorEndereco } from '@/lib/dados'
import type { Evento } from '@/payload-types'

/** Um evento em formato .ics ("Adicionar ao calendário"). */
export async function GET(_pedido: Request, { params }: { params: Promise<{ org: string; endereco: string }> }) {
  const { org: identificador, endereco } = await params
  const org = await obterOrganizacao(identificador)
  if (!org || !moduloLigado(org, 'eventos')) return new Response('Não encontrado', { status: 404 })
  const evento = await obterPorEndereco<Evento>('eventos', org.id, endereco)
  if (!evento) return new Response('Não encontrado', { status: 404 })
  const ics = calendarioIcs(evento.titulo, [{ ...evento, identificadorOrg: org.identificador, nomeOrg: org.nome }])
  return respostaIcs(ics, `${evento.endereco}.ics`)
}
