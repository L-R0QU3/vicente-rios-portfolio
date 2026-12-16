// Crea (o actualiza) el usuario administrador en D1.
// Uso:  pnpm admin:remote   (o admin:local)  — pide correo y contraseña por consola.
import { webcrypto as crypto } from 'node:crypto'
import { writeFileSync, rmSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'

const target = process.argv.includes('--remote') ? '--remote' : '--local'
let email, password
if (process.stdin.isTTY) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  email = (await rl.question('Correo del administrador: ')).trim().toLowerCase()
  password = await rl.question('Contraseña (mín. 10 caracteres): ')
  rl.close()
} else {
  // Entrada por tubería: primera línea correo, segunda contraseña
  let input = ''
  for await (const chunk of process.stdin) input += chunk
  const [e = '', p = ''] = input.split(/\r?\n/)
  email = e.trim().toLowerCase()
  password = p
}
if (!email.includes('@') || password.length < 10) {
  console.error('Correo inválido o contraseña demasiado corta.')
  process.exit(1)
}

const ITERATIONS = 100000
const salt = crypto.getRandomValues(new Uint8Array(16))
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256)
const hash = `pbkdf2$${ITERATIONS}$${Buffer.from(salt).toString('base64')}$${Buffer.from(bits).toString('base64')}`
const esc = (s) => s.replaceAll("'", "''")

writeFileSync('.admin.sql',
  `INSERT INTO admin_users (id, email, password_hash) VALUES ('${crypto.randomUUID()}', '${esc(email)}', '${hash}')\n` +
  `ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash;\n`)
try {
  execSync(`npx wrangler d1 execute vicente-rios-db ${target} --yes --file=.admin.sql`, { stdio: 'inherit' })
  console.log(`\nAdministrador ${email} listo (${target.slice(2)}).`)
} finally {
  rmSync('.admin.sql', { force: true })
}
