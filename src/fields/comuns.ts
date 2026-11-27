import type { Field, FieldHook } from 'payload'

/** Converte um título num endereço simples: "Capítulo de Outono 2026" -> "capitulo-de-outono-2026". */
export const paraEndereco = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

const gerarEndereco =
  (campoOrigem: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === 'string' && value.trim()) return paraEndereco(value)
    const origem = data?.[campoOrigem]
    return typeof origem === 'string' ? paraEndereco(origem) : value
  }

/** Campo "endereço" (slug), preenchido sozinho a partir do título. */
export const campoEndereco = (campoOrigem = 'titulo'): Field => ({
  name: 'endereco',
  label: 'Endereço da página',
  type: 'text',
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Preenche-se sozinho a partir do título. Só mude se souber o que está a fazer.',
  },
  hooks: { beforeValidate: [gerarEndereco(campoOrigem)] },
})

/** Imagem principal (do módulo Ficheiros). */
export const campoImagem = (name = 'imagem', label = 'Imagem principal'): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'ficheiros',
  filterOptions: { mimeType: { contains: 'image' } },
})

/** Ligação externa segura (só https://). */
export const validarHttps = (valor: string | null | undefined): true | string =>
  !valor || /^https:\/\//.test(valor) ? true : 'O endereço tem de começar por https://'
