import { API_URL } from '@/lib/api'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function LatestPosts() {
  const [posts, setPosts] = useState<any[]>([])

  useEffect(() => {
    // Traemos todas las publicaciones y cortamos las 3 primeras
    fetch(`${API_URL}/api/publications`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setPosts(data.slice(0, 3))
      })
  }, [])

  if (posts.length === 0) return null // Si no hay posts, no mostramos la sección

  return (
    <section className="py-24 bg-paper relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <div>
            <div className="flex items-center gap-4 text-navy-700 font-mono text-xs uppercase tracking-widest mb-4">
              Bitácora <span className="w-12 h-px bg-navy-700"></span>
            </div>
            <h2 className="font-display font-extrabold text-4xl md:text-5xl leading-tight text-navy-950">
              Últimas publicaciones.
            </h2>
          </div>
          <Link to="/blog" className="mt-6 md:mt-0 font-mono text-xs uppercase tracking-widest text-navy-700 hover:text-sky-500 transition-colors flex items-center gap-2">
            Ver todas <span>→</span>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link to={`/blog/${post.slug}`} key={post.id} className="group flex flex-col bg-white p-6 border border-navy-950/10 hover:shadow-xl transition-shadow">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-4 block">
                {new Date(post.created_at).toLocaleDateString('es-CL')}
              </span>
              <h3 className="font-display font-bold text-xl leading-snug text-navy-950 mb-3 group-hover:text-sky-500 transition-colors">
                {post.title}
              </h3>
              <p className="text-muted text-sm line-clamp-3 mb-6 flex-1">
                {post.summary}
              </p>
              <span className="text-sm font-bold text-navy-950 flex items-center gap-2 group-hover:gap-3 transition-all mt-auto">
                Leer artículo <span>→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}