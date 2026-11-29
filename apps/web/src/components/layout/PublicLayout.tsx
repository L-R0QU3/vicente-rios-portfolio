import { Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function PublicLayout() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  // Verificamos si estamos en el inicio
  const isHome = pathname === '/'

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <nav className={`fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-4 md:px-12 transition-all duration-300 ${
        (!isHome || scrolled)
          ? 'bg-navy-950/95 backdrop-blur-md text-white border-b border-white/10 shadow-lg py-4' 
          : 'bg-transparent text-white py-6'
      }`}>
        <Link to="/" className="font-bold tracking-tighter text-xl">
          VICENTE<span className="text-sky-300"> </span>RIOS
        </Link>
        
        <div className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-wider">
          <Link to="/#perfil" className="hover:text-sky-300 transition-colors">Perfil</Link>
          <Link to="/#experiencia" className="hover:text-sky-300 transition-colors">Experiencia</Link>
          <Link to="/#formacion" className="hover:text-sky-300 transition-colors">Formación</Link>
          <Link to="/#competencias" className="hover:text-sky-300 transition-colors">Competencias</Link>
          <Link to="/blog" className={`transition-colors font-bold ${pathname.includes('/blog') ? 'text-sky-300' : 'hover:text-sky-300'}`}>Blog</Link>
          <Link to="/#contacto" className="border border-sky-300 text-sky-300 px-4 py-2 hover:bg-sky-300 hover:text-navy-950 transition-colors">Contacto</Link>
        </div>
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#061525] text-white/60 px-6 py-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 font-mono text-[10px] uppercase tracking-wider z-10 relative">
        <div>© {new Date().getFullYear()} <strong className="text-sky-300">Vicente Ríos Valdivia</strong> · Portafolio</div>
        <div>Diseñado para presentar una trayectoria sin fronteras.</div>
      </footer>
    </div>
  )
}