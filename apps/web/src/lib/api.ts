// Cliente de la API (Cloudflare Worker). En producción la API vive en el mismo
// dominio que el sitio, así que VITE_API_URL puede quedar vacío.
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

const TOKEN_KEY = 'vrv_admin_token'

export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function setToken(token: string) {
  try { localStorage.setItem(TOKEN_KEY, token) } catch { /* modo privado */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY) } catch { /* modo privado */ }
}

/** Headers con el token del administrador (y JSON si se indica). */
export function authHeaders(json = false): Record<string, string> {
  const h: Record<string, string> = {}
  const token = getToken()
  if (token) h.Authorization = `Bearer ${token}`
  if (json) h['Content-Type'] = 'application/json'
  return h
}

/** Reduce la imagen en el navegador (máx. 1600 px) para no superar el límite de D1. */
async function shrinkImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 900_000) return file
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', quality))
}

/** Sube una imagen al Worker y devuelve su URL pública. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await shrinkImage(file)
  const form = new FormData()
  form.append('file', blob, file.name.replace(/\.\w+$/, '') + (blob.type === 'image/jpeg' ? '.jpg' : ''))
  form.append('folder', folder)
  const res = await fetch(`${API_URL}/api/media`, { method: 'POST', headers: authHeaders(), body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'No se pudo subir la imagen')
  return `${API_URL}${data.url}`
}
