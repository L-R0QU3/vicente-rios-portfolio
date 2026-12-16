import { API_URL } from '@/lib/api'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Blog() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_URL}/api/publications`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setPosts(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center font-mono bg-cream pt-32">Cargando bitácora...</div>

  return (
    <div className="bg-cream min-h-screen">
      {/* Header del Blog */}
      <div className="bg-navy-950 text-white pt-40 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-sky-300 rounded-full blur-[120px] opacity-10 translate-x-1/3 -translate-y-1/3"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-6 text-sky-300 font-mono text-xs tracking-widest uppercase">
              <span className="w-10 h-[2px] bg-sky-300"></span>
              Bitácora profesional
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-black tracking-tight mb-6">
              Publicaciones.
            </h1>
            <p className="text-white/70 text-lg md:text-xl max-w-2xl leading-relaxed">
              Análisis, reflexiones y experiencias sobre el comercio internacional, logística y negocios globales.
            </p>
          </motion.div>
        </div>
      </div>
      
      {/* Listado de Posts */}
      <div className="max-w-6xl mx-auto px-6 py-20 -mt-10 relative z-20">
        {posts.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-navy-950/5">
            <p className="text-muted">Aún no hay publicaciones. Vuelve pronto.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <motion.article 
                key={post.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-navy-950/5 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group flex flex-col overflow-hidden"
              >
                {/* Imagen */}
                <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100 relative">
                  {post.featured_image_url ? (
                    <img 
                      src={post.featured_image_url} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-navy-950/20 font-display font-bold text-4xl">
                      VRV
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-navy-950/80 backdrop-blur-sm text-white px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded">
                    {new Date(post.created_at).toLocaleDateString('es-CL', { month: 'short', year: 'numeric' })}
                  </div>
                </div>
                
                {/* Contenido */}
                <div className="p-6 flex flex-col flex-1">
                  <Link to={`/blog/${post.slug}`}>
                    <h2 className="text-xl font-display font-bold text-navy-950 group-hover:text-sky-500 transition-colors mb-3 leading-snug line-clamp-2">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="text-muted text-sm line-clamp-3 mb-6 flex-1">
                    {post.summary}
                  </p>
                  <Link to={`/blog/${post.slug}`} className="text-sm font-bold text-navy-950 flex items-center gap-1 group-hover:gap-2 transition-all mt-auto border-t border-gray-100 pt-4 w-full">
                    Leer artículo <span>→</span>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}