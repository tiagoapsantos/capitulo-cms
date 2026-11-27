/**
 * Cria (ou atualiza) a conta de administrador de teste, só para desenvolvimento local.
 * Lê SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD do .env. Correr com: npm run admin:criar
 */
import { getPayload } from 'payload'

import config from '../payload.config'

const email = process.env.SEED_ADMIN_EMAIL
const password = process.env.SEED_ADMIN_PASSWORD

if (!email || !password) {
  console.error('Faltam SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD no .env.')
  process.exit(1)
}
if (process.env.NODE_ENV === 'production') {
  console.error('Este script é só para desenvolvimento.')
  process.exit(1)
}

const payload = await getPayload({ config })
const existentes = await payload.find({ collection: 'utilizadores', where: { email: { equals: email } }, limit: 1 })

if (existentes.docs[0]) {
  await payload.update({
    collection: 'utilizadores',
    id: existentes.docs[0].id,
    data: { password, perfil: 'admin' },
    overrideAccess: true,
  })
  console.log(`Administrador de teste atualizado: ${email}`)
} else {
  await payload.create({
    collection: 'utilizadores',
    data: { email, password, nome: 'Administrador de teste', perfil: 'admin' },
    overrideAccess: true,
  })
  console.log(`Administrador de teste criado: ${email}`)
}
process.exit(0)
