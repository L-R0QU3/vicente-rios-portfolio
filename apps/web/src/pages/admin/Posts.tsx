import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function Posts() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('http://localhost:4000/api/admin/publications', {
      headers: { 'Authorization': `Bearer ${session?.access_token}` }
    })
    const data = await res.json()
    setPosts(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { fetchPosts() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que quieres eliminar esta publicación?')) return
    
    const { data: { session } } = await supabase.auth.getSession()
    await fetch(`http://localhost:4000/api/publications/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${session?.access_token}` }
    })
    fetchPosts() // Recargar lista
  }

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display font-bold text-navy-950">Publicaciones del Blog</h1>
        <Link to="/admin/posts/new" className="bg-navy-950 text-white px-6 py-2 rounded hover:bg-navy-800 transition-colors text-sm">
          + Nueva Publicación
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500">Título</th>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500">Estado</th>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500">Fecha</th>
              <th className="px-6 py-3 text-xs font-mono uppercase text-gray-500 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {posts.map(post => (
              <tr key={post.id}>
                <td className="px-6 py-4 font-medium">{post.title}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${post.published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {post.published ? 'Publicado' : 'Borrador'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(post.created_at).toLocaleDateString('es-CL')}
                </td>
                <td className="px-6 py-4 text-right space-x-4">
                  <Link to={`/admin/posts/${post.id}`} className="text-blue-600 hover:underline text-sm">Editar</Link>
                  <button onClick={() => handleDelete(post.id)} className="text-red-600 hover:underline text-sm">Eliminar</button>
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No hay publicaciones creadas aún.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}