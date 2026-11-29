import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/AuthContext'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('http://localhost:4000/api/profile')
      .then(res => res.json())
      .then(data => {
        setProfile(data)
        setLoading(false)
      })
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  // Función para subir la foto de perfil
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `perfil-${Date.now()}.${fileExt}`

    const { error } = await supabase.storage.from('profile-images').upload(fileName, file)
    
    if (error) {
      alert('Error al subir la imagen: ' + error.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('profile-images').getPublicUrl(fileName)
    setProfile({ ...profile, avatar_url: publicUrl })
    setUploading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      const res = await fetch('http://localhost:4000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify(profile)
      })

      if (!res.ok) throw new Error('Error al guardar')
      
      setMessage('¡Cambios guardados con éxito!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('Hubo un error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-10 text-center">Cargando datos...</div>

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <div className="flex justify-between items-center mb-8 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold text-navy-950 font-display">Panel de Control</h1>
          <p className="text-sm text-gray-500">Bienvenido, {user?.email}</p>
        </div>
        <button onClick={signOut} className="text-sm text-red-600 hover:underline">
          Cerrar Sesión
        </button>
      </div>

      <div className="bg-white p-8 rounded-lg shadow-sm space-y-6 border border-gray-100">
        <h2 className="text-xl font-bold text-navy-950 border-b pb-2">Editar Página de Inicio</h2>
        
        {/* Subida de foto de perfil */}
        <div className="flex items-start gap-6">
          <div className="w-32 aspect-[4/5] bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Perfil" className="w-full h-full object-cover object-top" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sin foto</div>
            )}
          </div>
          <div>
            <label className="block text-sm font-bold text-navy-950 mb-2">Fotografía de Perfil</label>
            <p className="text-xs text-gray-500 mb-4">Esta foto se usará tanto en el Hero como en "Sobre mí".</p>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-navy-950 file:text-white hover:file:bg-navy-800 cursor-pointer"
            />
            {uploading && <p className="text-xs text-sky-600 mt-2 animate-pulse font-medium">Subiendo foto...</p>}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input type="text" name="hero_name" value={profile.hero_name || ''} onChange={handleChange} className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Apellido</label>
            <input type="text" name="hero_surname" value={profile.hero_surname || ''} onChange={handleChange} className="w-full border p-2 rounded" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción (Hero)</label>
          <textarea name="hero_role" value={profile.hero_role || ''} onChange={handleChange} className="w-full border p-2 rounded h-20" />
        </div>

        <div className="border-t pt-4 mt-6">
          <h3 className="font-bold mb-4">Sección "Sobre mí"</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Frase Principal</label>
              <input type="text" name="about_lead" value={profile.about_lead || ''} onChange={handleChange} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Párrafo 1</label>
              <textarea name="about_p1" value={profile.about_p1 || ''} onChange={handleChange} className="w-full border p-2 rounded h-24" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Párrafo 2</label>
              <textarea name="about_p2" value={profile.about_p2 || ''} onChange={handleChange} className="w-full border p-2 rounded h-24" />
            </div>
          </div>
        </div>

        <div className="pt-6 flex items-center gap-4">
          <button onClick={handleSave} disabled={saving || uploading} className="bg-navy-950 text-white px-6 py-2 rounded hover:bg-navy-800 disabled:opacity-50">
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
          {message && <span className="text-sm text-green-600 font-medium">{message}</span>}
        </div>
      </div>
    </div>
  )
}