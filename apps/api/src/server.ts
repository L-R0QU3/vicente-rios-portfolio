import express from 'express'
import cors from 'cors'
import type { HealthResponse } from '@vicente-rios/shared'
import { supabaseAdmin } from './config/supabase'

const app = express()

const PORT = Number(process.env.PORT ?? 4000)
const NODE_ENV = process.env.NODE_ENV ?? 'development'
const API_VERSION = '0.1.0'

// 1. CONFIGURACIÓN DE CORS PARA PRODUCCIÓN Y DESARROLLO
app.use(cors({ 
  origin: [
    'http://localhost:5173', 
    'https://vicente-rios-portfolio.vercel.app' // <-- Tu URL de Vercel
  ], 
  credentials: true 
}))
app.use(express.json({ limit: '1mb' }))

const authenticate = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'No autorizado' })
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !user) return res.status(401).json({ error: 'Token inválido' })
  next()
}

app.get('/api/health', (_req, res) => {
  const payload: HealthResponse = {
    status: 'ok', service: 'vicente-rios-api', version: API_VERSION, environment: NODE_ENV, timestamp: new Date().toISOString(),
  }
  res.status(200).json(payload)
})

// ── PERFIL ──
app.get('/api/profile', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('profiles').select('*').limit(1).maybeSingle()
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.put('/api/profile', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('profiles').update(req.body).eq('id', req.body.id).select()
    if (error) throw error
    res.status(200).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

// ── EXPERIENCIAS ──
app.get('/api/experiences', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('experiences').select('*').order('sort_order', { ascending: true })
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.post('/api/experiences', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('experiences').insert([req.body]).select()
    if (error) throw error
    res.status(201).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.put('/api/experiences/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('experiences').update(req.body).eq('id', req.params.id).select()
    if (error) throw error
    res.status(200).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.delete('/api/experiences/:id', authenticate, async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('experiences').delete().eq('id', req.params.id)
    if (error) throw error
    res.status(200).json({ success: true })
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

// ── EDUCACIÓN Y SKILLS ──
app.get('/api/education', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('education').select('*').order('sort_order', { ascending: true })
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.post('/api/education', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('education').insert([req.body]).select()
    if (error) throw error
    res.status(201).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.put('/api/education/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('education').update(req.body).eq('id', req.params.id).select()
    if (error) throw error
    res.status(200).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.delete('/api/education/:id', authenticate, async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('education').delete().eq('id', req.params.id)
    if (error) throw error
    res.status(200).json({ success: true })
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.get('/api/skills', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('skills').select('*').order('sort_order', { ascending: true })
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.post('/api/skills', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('skills').insert([req.body]).select()
    if (error) throw error
    res.status(201).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.put('/api/skills/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('skills').update(req.body).eq('id', req.params.id).select()
    if (error) throw error
    res.status(200).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})
app.delete('/api/skills/:id', authenticate, async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('skills').delete().eq('id', req.params.id)
    if (error) throw error
    res.status(200).json({ success: true })
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

// ── BLOG (PUBLICACIONES) ──
app.get('/api/publications', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('publications').select('*').eq('published', true).order('created_at', { ascending: false })
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: 'Error al cargar publicaciones' }) }
})

app.get('/api/publications/:slug', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('publications').select('*').eq('slug', req.params.slug).eq('published', true).single()
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: 'Error al cargar la publicación' }) }
})

app.get('/api/admin/publications', authenticate, async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('publications').select('*').order('created_at', { ascending: false })
    if (error) throw error
    res.status(200).json(data)
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.post('/api/publications', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('publications').insert([req.body]).select()
    if (error) throw error
    res.status(201).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.put('/api/publications/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('publications').update(req.body).eq('id', req.params.id).select()
    if (error) throw error
    res.status(200).json(data[0])
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

app.delete('/api/publications/:id', authenticate, async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('publications').delete().eq('id', req.params.id)
    if (error) throw error
    res.status(200).json({ success: true })
  } catch (error: any) { res.status(500).json({ error: error.message }) }
})

// Manejo de 404
app.use((_req, res) => { res.status(404).json({ error: 'Not Found' }) })

app.listen(PORT, () => {
  console.log(`[api] http://localhost:${PORT}`)
  console.log(`[api] environment: ${NODE_ENV}`)
  console.log(`[api] Cors allowed for localhost and Vercel`)
})
export { app }