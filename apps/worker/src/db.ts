// Utilidades para traducir entre filas SQLite y el JSON que espera el frontend.

type Row = Record<string, unknown>

/** Columnas guardadas como JSON (TEXT) por tabla. */
const JSON_COLUMNS: Record<string, string[]> = {
  profiles: ['hero_tags', 'about_facts'],
  experiences: ['tags'],
}
const BOOL_COLUMNS: Record<string, string[]> = {
  publications: ['published'],
}

/** Columnas que el panel admin puede escribir (lista blanca). */
export const WRITABLE: Record<string, string[]> = {
  profiles: ['hero_name', 'hero_surname', 'hero_role', 'hero_tags', 'about_lead', 'about_p1', 'about_p2', 'about_facts', 'linkedin_url', 'email', 'avatar_url'],
  experiences: ['role', 'company', 'date', 'type', 'description', 'tags', 'sort_order'],
  education: ['title', 'institution', 'period', 'type', 'description', 'sort_order'],
  skills: ['title', 'description', 'sort_order'],
  publications: ['title', 'slug', 'content', 'summary', 'published', 'featured_image_url'],
}

export function fromRow(table: string, row: Row | null) {
  if (!row) return row
  const out: Row = { ...row }
  for (const col of JSON_COLUMNS[table] ?? []) {
    const v = out[col]
    if (typeof v === 'string') {
      try { out[col] = JSON.parse(v) } catch { /* se deja como texto */ }
    }
  }
  for (const col of BOOL_COLUMNS[table] ?? []) {
    if (col in out) out[col] = Boolean(out[col])
  }
  return out
}

export function toValues(table: string, body: Row) {
  const cols: string[] = []
  const values: unknown[] = []
  for (const col of WRITABLE[table]) {
    if (!(col in body)) continue
    let v = body[col]
    if ((JSON_COLUMNS[table] ?? []).includes(col) && v != null && typeof v !== 'string') v = JSON.stringify(v)
    if ((BOOL_COLUMNS[table] ?? []).includes(col)) v = v ? 1 : 0
    if (v === undefined) v = null
    cols.push(col)
    values.push(v)
  }
  return { cols, values }
}
