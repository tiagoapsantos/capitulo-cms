import type { Metadata } from 'next'
import { Fraunces, Source_Sans_3 } from 'next/font/google'
import React from 'react'

import './styles.css'

// As letras são descarregadas na compilação e servidas pelo próprio site (sem pedidos à Google).
const titulos = Fraunces({ subsets: ['latin'], display: 'swap', variable: '--letra-titulos' })
const texto = Source_Sans_3({ subsets: ['latin'], display: 'swap', variable: '--letra-texto' })

export const metadata: Metadata = {
  title: { default: 'Capítulo', template: '%s · Capítulo' },
  description: 'Sites para confrarias gastronómicas e a sua federação.',
}

export default function LayoutRaiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${titulos.variable} ${texto.variable}`}>
      <body>
        <a className="saltar" href="#conteudo">
          Saltar para o conteúdo
        </a>
        {children}
      </body>
    </html>
  )
}
