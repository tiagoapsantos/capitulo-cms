import { notFound } from 'next/navigation'
import React from 'react'

import { Cabecalho, itensDoMenu, Rodape } from '@/componentes/site'
import { obterOrganizacao, obterPayload, type Organizacao } from '@/lib/dados'
import type { Menu } from '@/payload-types'

export default async function LayoutOrganizacao({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ org: string }>
}) {
  const { org: identificador } = await params
  const org = await obterOrganizacao(identificador)
  if (!org) notFound()

  const payload = await obterPayload()
  const { docs } = await payload.find({ collection: 'menus', where: { organizacao: { equals: org.id } }, limit: 1, depth: 1 })
  const menu = (docs[0] as Menu | undefined) ?? null
  const federacao = typeof org.federacao === 'object' ? (org.federacao as Organizacao | null) : null
  const cor = /^#[0-9a-fA-F]{6}$/.test(org.corPrincipal ?? '') ? org.corPrincipal! : '#7a2e1f'

  return (
    <div className="tema" style={{ ['--cor' as string]: cor }}>
      <Cabecalho org={org} itens={itensDoMenu(org, menu)} />
      <main id="conteudo" data-pagefind-body="" data-pagefind-filter={`org:${org.identificador}`}>{children}</main>
      <Rodape org={org} federacao={federacao} />
    </div>
  )
}
