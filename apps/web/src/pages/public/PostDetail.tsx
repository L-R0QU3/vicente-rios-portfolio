import { API_URL } from '@/lib/api'
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

export default function PostDetail() {
  const { slug } = useParams()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/api/publications/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error('No encontrado')
        return res.json()
      })
      .then(data => {
        setPost(data)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [slug])

  if (loading) return <div className="min-h-screen flex items-center justify-center font-mono bg-cream pt-32">Cargando artículo...</div>
  
  if (error || !post) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream pt-32">
      <h1 className="text-4xl font-display font-bold text-navy-950 mb-4">Artículo no encontrado</h1>
      <Link to="/blog" className="text-sky-500 hover:underline">Volver al blog</Link>
    </div>
  )

  return (
    <div className="bg-white min-h-screen">
      {/* Hero del Artículo */}
      <div className="bg-navy-950 text-white pt-40 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-mono text-sky-300 hover:text-white transition-colors mb-8 group">
            <span className="group-hover:-translate-x-1 transition-transform">←</span> Volver a publicaciones
          </Link>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-black leading-tight mb-8">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm font-mono text-white/60 uppercase tracking-widest">
            <span className="text-sky-300">{new Date(post.created_at).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span>•</span>
            <span>Por Vicente Ríos Valdivia</span>
          </div>
        </div>
      </div>

      {/* Imagen Principal */}
      {post.featured_image_url && (
        <div className="max-w-5xl mx-auto px-6 -mt-10 relative z-10 mb-16">
          <img 
            src={post.featured_image_url} 
            alt={post.title} 
            className="w-full aspect-video object-cover rounded-2xl shadow-2xl border-4 border-white"
          />
        </div>
      )}

      {/* Contenido del Artículo */}
      <article className={`max-w-3xl mx-auto px-6 pb-32 ${!post.featured_image_url ? 'pt-16' : ''}`}>
        {/* whitespace-pre-wrap respeta los saltos de línea que escribe el autor */}
        <div className="text-lg md:text-xl text-gray-700 leading-relaxed whitespace-pre-wrap font-sans">
          {post.content}
        </div>
        
        {/* Footer del post */}
        <div className="mt-20 pt-10 border-t border-gray-100 flex justify-between items-center">
          <p className="text-sm text-gray-500 font-mono">Comparte este artículo</p>
          <div className="flex gap-4">
            {/* Aquí podrías añadir botones para compartir en LinkedIn/Twitter luego */}
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`} target="_blank" rel="noreferrer" className="text-navy-950 hover:text-sky-500 font-bold text-sm transition-colors">LinkedIn</a>
          </div>
        </div>
      </article>
    </div>
  )
}