import type { MiddlewareHandler } from 'hono'
import { sign, verify } from 'hono/jwt'
import type { Env } from './types'

// PBKDF2-SHA256. Workers admite como máximo 100.000 iteraciones.
const ITERATIONS = 100_000

const b64 = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf instanceof Uint8Array ? buf : new Uint8Array(buf))))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
}

/** Formato: pbkdf2$<iteraciones>$<salt base64>$<hash base64> */
export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(password, salt, ITERATIONS)
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(hash)}`
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, iter, saltB64, hashB64] = stored.split('$')
  if (scheme !== 'pbkdf2' || !iter || !saltB64 || !hashB64) return false
  const actual = new Uint8Array(await derive(password, unb64(saltB64), Number(iter)))
  const expected = unb64(hashB64)
  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
  return diff === 0
}

const SESSION_SECONDS = 60 * 60 * 24 * 7 // 7 días

export async function createToken(env: Env['Bindings'], user: { id: string; email: string }) {
  const now = Math.floor(Date.now() / 1000)
  return sign({ sub: user.id, email: user.email, iat: now, exp: now + SESSION_SECONDS }, env.JWT_SECRET, 'HS256')
}

/** Exige `Authorization: Bearer <token>` válido. */
export const requireAuth: MiddlewareHandler<Env> = async (c, next) => {
  const token = c.req.header('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return c.json({ error: 'No autorizado' }, 401)
  try {
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256')
    c.set('user', { id: String(payload.sub), email: String(payload.email) })
  } catch {
    return c.json({ error: 'Token inválido o expirado' }, 401)
  }
  await next()
}
