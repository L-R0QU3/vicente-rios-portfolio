import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'

export default function AdminLayout() {
  const { signOut, user } = useAuth()
  const { pathname } = useLocation()

  const navItems = [
    { name: 'Perfil', path: '/admin' },
    { name: 'Experiencia', path: '/admin/experiences' },
    { name: 'Educación', path: '/admin/education' },
    { name: 'Competencias', path: '/admin/skills' },
    { name: 'Blog', path: '/admin/posts' },
  ]

  const isActive = (path: string) => {
    if (path === '/admin') return pathname === '/admin'
    return pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-navy-950 text-white flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="font-display font-bold text-xl text-white">
            VRV<span className="text-sky-300">.</span>Admin
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-4 py-3 rounded text-sm font-mono uppercase tracking-wider transition-colors ${
                isActive(item.path)
                  ? 'bg-sky-300 text-navy-950 font-bold' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-white/50 mb-4 truncate">{user?.email}</p>
          <button onClick={signOut} className="text-sm text-red-400 hover:text-red-300 transition-colors">
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  )
}