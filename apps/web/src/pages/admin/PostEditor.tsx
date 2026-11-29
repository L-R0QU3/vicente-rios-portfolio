import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function PostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [post, setPost] = useState({
    title: '', slug: '', summary: '', content: '', published: false, featured_image_url: ''
  })

  const generateSlug = (text: string) => {
    return text.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-')
      .replace(/^-+/, '').replace(/-+$/, '')
  }

  useEffect(() => {
    if (!isEditing) return
    const fetchPost = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('http://localhost:4000/api/admin/publications', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      })
      const posts = await res.json()
      const current = posts.find((p: any) => p.id === id)
      if (current) setPost(current)
    }
    fetchPost()
  }, [id, isEditing])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPost({ ...post, [e.target.name]: e.target.value })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    const { error } = await supabase.storage.from('blog-images').upload(fileName, file)
    
    if (error) {
      alert('Error al subir la imagen: ' + error.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('blog-images').getPublicUrl(fileName)
    setPost({ ...post, featured_image_url: publicUrl })
    setUploading(false)
  }

  const handleSave = async () => {
    if (!post.title) return alert('El título es obligatorio.')
    
    setLoading(true)
    const { data: { session } } = await supabase.auth.getSession()
    
    const postData = { ...post, slug: generateSlug(post.title) }
    
    const url = isEditing ? `http://localhost:4000/api/publications/${id}` : 'http://localhost:4000/api/publications'
    const method = isEditing ? 'PUT' : 'POST'

    await fetch(url, {
      method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token}` 
      },
      body: JSON.stringify(postData)
    })

    setLoading(false)
    navigate('/admin/posts')
  }

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header Fijo */}
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-4 z-10">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-950">
            {isEditing ? 'Editar Publicación' : 'Nueva Publicación'}
          </h1>
          <p className="text-xs text-gray-500 font-mono mt-1">Redacta tu artículo y configúralo aquí.</p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/posts')} className="text-gray-500 hover:text-navy-950 text-sm font-medium transition-colors">
            Cancelar
          </button>
          <button 
            onClick={handleSave} 
            disabled={loading || uploading} 
            className="bg-navy-950 text-white px-6 py-2.5 rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors font-medium shadow-md flex items-center gap-2"
          >
            {loading ? 'Guardando...' : 'Guardar Publicación'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Columna Principal: Texto */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-navy-950 mb-2">Título del Artículo</label>
            <input 
              type="text" 
              name="title" 
              value={post.title} 
              onChange={handleChange} 
              placeholder="Escribe un título impactante aquí..." 
              className="w-full text-2xl font-display font-bold border-none p-0 focus:ring-0 placeholder:text-gray-300 text-navy-950 outline-none" 
            />
            
            <hr className="my-6 border-gray-100" />

            <label className="block text-sm font-bold text-navy-950 mb-2">Contenido del Artículo</label>
            <textarea 
              name="content" 
              value={post.content} 
              onChange={handleChange} 
              rows={15} 
              className="w-full border-none p-0 focus:ring-0 font-sans text-gray-700 outline-none resize-none leading-relaxed text-lg" 
              placeholder="Empieza a escribir tu historia..." 
            />
          </div>
        </div>

        {/* Columna Lateral: Configuración */}
        <div className="space-y-6">
          
          {/* Tarjeta de Imagen */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-navy-950 mb-4 uppercase tracking-wider">Imagen de Portada</h3>
            
            <div className="relative">
              <input 
                type="file" 
                id="file-upload"
                accept="image/*" 
                onChange={handleImageUpload} 
                className="hidden" 
              />
              
              {post.featured_image_url ? (
                <div className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-video">
                  <img src={post.featured_image_url} alt="Portada" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <label htmlFor="file-upload" className="cursor-pointer bg-white text-navy-950 px-3 py-1.5 rounded text-xs font-bold hover:bg-gray-100">
                      Cambiar
                    </label>
                    <button onClick={() => setPost({...post, featured_image_url: ''})} className="bg-red-500 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-red-600">
                      Eliminar
                    </button>
                  </div>
                </div>
              ) : (
                <label 
                  htmlFor="file-upload" 
                  className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-sky-50 hover:border-sky-300 transition-colors"
                >
                  <div className="text-gray-400 flex flex-col items-center">
                    <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <span className="text-xs font-medium">Haz clic para subir</span>
                  </div>
                </label>
              )}
              {uploading && <p className="text-xs text-sky-600 mt-2 animate-pulse text-center font-medium">Subiendo imagen...</p>}
            </div>
          </div>

          {/* Tarjeta de Resumen y Estado */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
            <div>
              <label className="block text-sm font-bold text-navy-950 mb-2">Resumen</label>
              <textarea 
                name="summary" 
                value={post.summary} 
                onChange={handleChange} 
                rows={4} 
                className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-sky-300 outline-none resize-none" 
                placeholder="Un breve resumen para la tarjeta principal..."
              />
            </div>

            <div className="pt-4 border-t border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <input 
                  type="checkbox" 
                  checked={post.published} 
                  onChange={(e) => setPost({ ...post, published: e.target.checked })} 
                  className="w-5 h-5 text-sky-500 rounded border-gray-300 focus:ring-sky-500" 
                />
                <div>
                  <span className="block text-sm font-bold text-navy-950">Publicar</span>
                  <span className="block text-xs text-gray-500">Visible en el sitio web</span>
                </div>
              </label>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}