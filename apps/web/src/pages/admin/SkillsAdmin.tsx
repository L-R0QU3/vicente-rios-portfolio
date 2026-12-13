import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SkillsAdmin() {
  const [items, setItems] = useState<any[]>([])
  const [formData, setFormData] = useState<any>({ title: '', description: '' })
  const [isEditing, setIsEditing] = useState(false)

  const fetchItems = async () => {
    try {
      const res = await fetch('${import.meta.env.VITE_API_URL}/api/skills')
      const data = await res.json()
      
      // Verificamos que realmente sea una lista antes de guardarla
      if (Array.isArray(data)) {
        setItems(data)
      } else {
        console.error('Error desde el backend:', data)
        setItems([])
      }
    } catch (error) {
      console.error('Error de red:', error)
      setItems([])
    }
  }

  useEffect(() => { fetchItems() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { session } } = await supabase.auth.getSession()
    const url = isEditing ? `${import.meta.env.VITE_API_URL}/api/skills/${formData.id}` : '${import.meta.env.VITE_API_URL}/api/skills'
    
    await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
      body: JSON.stringify(formData)
    })
    
    setFormData({ title: '', description: '' })
    setIsEditing(false)
    fetchItems()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar?')) return
    const { data: { session } } = await supabase.auth.getSession()
    await fetch(`${import.meta.env.VITE_API_URL}/api/skills/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${session?.access_token}` } })
    fetchItems()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <h1 className="text-3xl font-display font-bold text-navy-950">Gestor de Competencias</h1>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <h2 className="font-bold text-lg">{isEditing ? 'Editar' : 'Añadir Nueva'}</h2>
        <input type="text" placeholder="Título (Ej: Logística)" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required className="w-full border p-2 rounded" />
        <textarea placeholder="Descripción de la competencia..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required rows={3} className="w-full border p-2 rounded" />
        
        <div className="flex gap-4">
          <button type="submit" className="bg-navy-950 text-white px-6 py-2 rounded">{isEditing ? 'Guardar' : 'Añadir'}</button>
          {isEditing && <button type="button" onClick={() => { setIsEditing(false); setFormData({ title: '', description: '' }) }} className="text-gray-500">Cancelar</button>}
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b"><tr><th className="px-6 py-3">Título</th><th className="px-6 py-3 text-right">Acciones</th></tr></thead>
          <tbody className="divide-y divide-gray-200">
            {items.map(item => (
              <tr key={item.id}>
                <td className="px-6 py-4 font-medium">{item.title}</td>
                <td className="px-6 py-4 text-right space-x-4">
                  <button onClick={() => { setFormData(item); setIsEditing(true); window.scrollTo(0,0) }} className="text-blue-600 hover:underline text-sm">Editar</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline text-sm">Eliminar</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={2} className="px-6 py-8 text-center text-gray-500">No hay competencias. Añade la primera arriba.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}