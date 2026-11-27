import type { CollectionConfig } from 'payload'

import { comSessao, publico } from '../access/perfis'

/**
 * Imagens e PDFs. Texto alternativo obrigatório (acessibilidade).
 * Sem SVG: um SVG pode trazer código (scripts) e seria servido pelo próprio site (risco de XSS).
 * Tamanho máximo definido em payload.config.ts (upload.limits).
 */
export const Ficheiros: CollectionConfig = {
  slug: 'ficheiros',
  labels: { singular: 'Ficheiro', plural: 'Imagens e PDFs' },
  admin: { description: 'Fotografias, emblemas e documentos em PDF.', group: 'Conteúdos' },
  access: {
    read: publico,
    create: comSessao,
    update: comSessao,
    delete: comSessao,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    imageSizes: [
      { name: 'miniatura', width: 400, height: 300, position: 'centre' },
      { name: 'cartao', width: 960, height: 640, position: 'centre' },
      { name: 'largo', width: 1920, height: undefined },
    ],
    adminThumbnail: 'miniatura',
  },
  fields: [
    {
      name: 'alt',
      label: 'Descrição da imagem',
      type: 'text',
      required: true,
      admin: { description: 'O que se vê na imagem, para quem não a consegue ver. Ex.: Queijo curado cortado em fatias.' },
    },
    { name: 'creditos', label: 'Créditos / licença', type: 'text', admin: { description: 'Ex.: Fotografia de Unsplash (licença livre).' } },
  ],
}
