// Cópia de segurança coerente da base de dados SQLite, mesmo com o site ligado (comando VACUUM INTO).
// Uso: node scripts/copia-bd.mjs <pasta-destino>   (lê DATABASE_URL do ambiente; por omissão file:./dados/capitulo.db)
// Cria <pasta-destino>/bd-AAAA-MM-DD_HHMM.db. As imagens (pasta ficheiros/) copiam-se à parte (ver docs/ALOJAMENTO.md).
import { createClient } from '@libsql/client'
import { mkdirSync, statSync } from 'node:fs'
import path from 'node:path'

const destino = path.resolve(process.argv[2] || 'copias')
const url = process.env.DATABASE_URL || 'file:./dados/capitulo.db'
if (!url.startsWith('file:')) throw new Error('Este script é só para SQLite (DATABASE_URL=file:...).')
mkdirSync(destino, { recursive: true })
const agora = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '')
const ficheiro = path.join(destino, `bd-${agora}.db`)
const bd = createClient({ url })
await bd.execute({ sql: 'VACUUM INTO ?', args: [ficheiro] })
bd.close()
// Confirmação: a cópia abre e tem as tabelas principais.
const copia = createClient({ url: 'file:' + ficheiro })
const { rows } = await copia.execute("select count(*) as n from sqlite_master where type = 'table'")
copia.close()
console.log(`Cópia criada: ${ficheiro} (${Math.round(statSync(ficheiro).size / 1024)} KB, ${rows[0].n} tabelas)`)
