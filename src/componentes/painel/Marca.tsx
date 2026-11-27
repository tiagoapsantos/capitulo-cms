import React from 'react'

/** Logótipo do painel (ecrã de entrada). */
export function Logotipo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Icone tamanho={44} />
      <span style={{ fontFamily: 'Georgia, serif', fontSize: 30, fontWeight: 600, letterSpacing: 0.3 }}>Capítulo</span>
    </div>
  )
}

/** Ícone do painel (menu). Monograma "C" num círculo cor de vinho. */
export function Icone({ tamanho = 18 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" role="img" aria-label="Capítulo">
      <circle cx="16" cy="16" r="16" fill="#7a2e1f" />
      <text x="16" y="22" textAnchor="middle" fontFamily="Georgia, serif" fontSize="18" fontWeight="700" fill="#fbf7f0">
        C
      </text>
    </svg>
  )
}
