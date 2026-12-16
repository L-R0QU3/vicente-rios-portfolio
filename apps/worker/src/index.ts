import { Hono } from 'hono'
import type { Context } from 'hono'
import type { Env } from './types'
import { createToken, requireAuth, verifyPassword } from './auth'
import { fromRow, toValues } from './db'

const API_VERSION = '0.2.0'
const MAX_IMAGE_BYTES = 1_900_000 // D1 admite filas de hasta 2 MB
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

const app = new Hono<Env>()

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'Error interno del servidor' }, 500)
})

app.get('/api/health', (c) =>
  c.json({ status: 'ok', service: 'vicente-rios-api', version: API_VERSION, environment: 'cloudflare', timestamp: new Date().toISOString() }),
)

// ── AUTENTICACIÓN ──
app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json<{ email?: string; password?: string }>().catch(() => ({}) as { email?: string; password?: string })
  if (!email || !password) return c.json({ error: 'Correo y contraseña son obligatorios' }, 400)

  const user = await c.env.DB.prepare('SELECT id, email, password_hash FROM admin_users WHERE email = ?')
    .bind(email.trim().toLowerCase())
    .first<{ id: string; email: string; password_hash: string }>()

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return c.json({ error: 'Credenciales inválidas' }, 401)
  }
  const token = await createToken(c.env, user)
  return c.json({ token, user: { id: user.id, email: user.email } })
})

app.get('/api/auth/me', requireAuth, (c) => c.json({ user: c.get('user') }))

// ── PERFIL ──
app.get('/api/profile', async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM profiles LIMIT 1').first()
  return c.json(fromRow('profiles', row))
})

app.put('/api/profile', requireAuth, async (c) => {
  const body = await c.req.json<Record<string, unknown>>()
  if (!body.id) return c.json({ error: 'Falta el id del perfil' }, 400)
  const { cols, values } = toValues('profiles', body)
  if (cols.length === 0) return c.json({ error: 'Nada que actualizar' }, 400)
  const sets = [...cols.map((col) => `${col} = ?`), `updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`].join(', ')
  const row = await c.env.DB.prepare(`UPDATE profiles SET ${sets} WHERE id = ? RETURNING *`)
    .bind(...values, body.id)
    .first()
  if (!row) return c.json({ error: 'Perfil no encontrado' }, 404)
  return c.json(fromRow('profiles', row))
})

// ── CRUD GENÉRICO (experiencias, educación, competencias) ──
function crud(path: string, table: 'experiences' | 'education' | 'skills') {
  app.get(`/api/${path}`, async (c) => {
    const { results } = await c.env.DB.prepare(`SELECT * FROM ${table} ORDER BY sort_order ASC`).all()
    return c.json(results.map((r) => fromRow(table, r)))
  })
  app.post(`/api/${path}`, requireAuth, (c) => insert(c, table))
  app.put(`/api/${path}/:id`, requireAuth, (c) => update(c, table))
  app.delete(`/api/${path}/:id`, requireAuth, (c) => remove(c, table))
}

async function insert(c: Context<Env>, table: string) {
  const body = await c.req.json<Record<string, unknown>>()
  const { cols, values } = toValues(table, body)
  const id = crypto.randomUUID()
  const placeholders = ['?', ...cols.map(() => '?')].join(', ')
  const row = await c.env.DB.prepare(`INSERT INTO ${table} (id, ${cols.join(', ')}) VALUES (${placeholders}) RETURNING *`)
    .bind(id, ...values)
    .first()
  return c.json(fromRow(table, row), 201)
}

async function update(c: Context<Env>, table: string) {
  const body = await c.req.json<Record<string, unknown>>()
  const { cols, values } = toValues(table, body)
  if (cols.length === 0) return c.json({ error: 'Nada que actualizar' }, 400)
  const row = await c.env.DB.prepare(`UPDATE ${table} SET ${cols.map((col) => `${col} = ?`).join(', ')} WHERE id = ? RETURNING *`)
    .bind(...values, c.req.param('id'))
    .first()
  if (!row) return c.json({ error: 'No encontrado' }, 404)
  return c.json(fromRow(table, row))
}

async function remove(c: Context<Env>, table: string) {
  await c.env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(c.req.param('id')).run()
  return c.json({ success: true })
}

crud('experiences', 'experiences')
crud('education', 'education')
crud('skills', 'skills')

// ── BLOG ──
app.get('/api/publications', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM publications WHERE published = 1 ORDER BY created_at DESC').all()
  return c.json(results.map((r) => fromRow('publications', r)))
})

app.get('/api/publications/:slug', async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM publications WHERE slug = ? AND published = 1').bind(c.req.param('slug')).first()
  if (!row) return c.json({ error: 'Publicación no encontrada' }, 404)
  return c.json(fromRow('publications', row))
})

app.get('/api/admin/publications', requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM publications ORDER BY created_at DESC').all()
  return c.json(results.map((r) => fromRow('publications', r)))
})

app.post('/api/publications', requireAuth, (c) => insert(c, 'publications'))
app.put('/api/publications/:id', requireAuth, (c) => update(c, 'publications'))
app.delete('/api/publications/:id', requireAuth, (c) => remove(c, 'publications'))

// ── IMÁGENES (reemplazo de Supabase Storage) ──
app.post('/api/media', requireAuth, async (c) => {
  const form = await c.req.formData()
  const file = form.get('file') as unknown as File | string | null
  if (!file || typeof file === 'string') return c.json({ error: 'Falta el archivo (campo "file")' }, 400)
  if (!IMAGE_TYPES.includes(file.type)) return c.json({ error: 'Formato de imagen no permitido' }, 415)
  if (file.size > MAX_IMAGE_BYTES) return c.json({ error: 'La imagen supera 1,9 MB' }, 413)

  const folder = String(form.get('folder') ?? 'uploads').replace(/[^a-z0-9-]/gi, '') || 'uploads'
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg')
  const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  await c.env.DB.prepare('INSERT INTO media (key, content_type, size, data) VALUES (?, ?, ?, ?)')
    .bind(key, file.type, file.size, await file.arrayBuffer())
    .run()
  return c.json({ key, url: `/media/${key}` }, 201)
})

app.get('/media/*', async (c) => {
  const key = decodeURIComponent(c.req.path.replace(/^\/media\//, ''))
  const row = await c.env.DB.prepare('SELECT content_type, data FROM media WHERE key = ?').bind(key).first<{ content_type: string; data: number[] | ArrayBuffer }>()
  if (!row) return c.text('Not Found', 404)
  const bytes = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data)
  return c.body(bytes, 200, {
    'Content-Type': row.content_type,
    'Cache-Control': 'public, max-age=31536000, immutable',
  })
})

app.all('/api/*', (c) => c.json({ error: 'Not Found' }, 404))

export default app
