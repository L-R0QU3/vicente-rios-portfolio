import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ExperiencesAdmin() {
  const [experiences, setExperiences] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<any>({ role: '', company: '', date: '', type: '', description: '', tags: '' })
  const [isEditing, setIsEditing] = useState(false)

  const fetchExperiences = async () => {
    const res = await fetch('http://localhost:4000/api/experiences')
    const data = await res.json()
    setExperiences(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { fetchExperiences() }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { session } } = await supabase.auth.getSession()
    
    // Convertimos los tags de string a un array
    const tagsArray = formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    const payload = { ...formData, tags: tagsArray }
    
    const url = isEditing ? `http://localhost:4000/api/experiences/${formData.id}` : 'http://localhost:4000/api/experiences'
    const method = isEditing ? 'PUT' : 'POST'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
      body: JSON.stringify(payload)
    })

    setFormData({ role: '', company: '', date: '', type: '', description: '', tags: '' })
    setIsEditing(false)
    fetchExperiences()
  }

  const handleEdit = (exp: any) => {
    setFormData({ ...exp, tags: exp.tags ? exp.tags.join(', ') : '' })
    setIsEditing(true)
    window.scrollTo(0, 0)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar experiencia?')) return
    const { data: { session } } = await supabase.auth.getSession()
    await fetch(`http://localhost:4000/api/experiences/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${session?.access_token}` }
    })
    fetchExperiences()
  }

  if (loading) return <div>Cargando...</div>

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold text-navy-950">Gestor de Experiencia</h1>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <h2 className="font-bold text-lg text-navy-950">{isEditing ? 'Editar Experiencia' : 'Añadir Nueva Experiencia'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <input type="text" name="role" placeholder="Cargo (Ej: Practicante)" value={formData.role} onChange={handleChange} required className="border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
          <input type="text" name="company" placeholder="Empresa / Institución" value={formData.company} onChange={handleChange} required className="border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
          <input type="text" name="date" placeholder="Fecha (Ej: Enero — Marzo 2026)" value={formData.date} onChange={handleChange} required className="border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
          <input type="text" name="type" placeholder="Tipo (Ej: Jornada completa · Presencial)" value={formData.type} onChange={handleChange} className="border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
        </div>
        <textarea name="description" placeholder="Descripción de las tareas..." value={formData.description} onChange={handleChange} required rows={3} className="w-full border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
        <input type="text" name="tags" placeholder="Habilidades separadas por coma (Ej: Proveedores, Compras, Logística)" value={formData.tags} onChange={handleChange} className="w-full border p-2 rounded focus:ring-2 focus:ring-sky-300 outline-none" />
        
        <div className="flex gap-4">
          <button type="submit" className="bg-navy-950 text-white px-6 py-2 rounded hover:bg-navy-800 transition-colors">
            {isEditing ? 'Guardar Cambios' : 'Añadir Experiencia'}
          </button>
          {isEditing && (
            <button type="button" onClick={() => { setIsEditing(false); setFormData({ role: '', company: '', date: '', type: '', description: '', tags: '' }); }} className="text-gray-500 hover:text-red-500">
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500">Cargo</th>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500">Empresa</th>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {experiences.map(exp => (
              <tr key={exp.id}>
                <td className="px-6 py-4 font-medium">{exp.role}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{exp.company}</td>
                <td className="px-6 py-4 text-right space-x-4">
                  <button onClick={() => handleEdit(exp)} className="text-blue-600 hover:underline text-sm">Editar</button>
                  <button onClick={() => handleDelete(exp.id)} className="text-red-600 hover:underline text-sm">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}