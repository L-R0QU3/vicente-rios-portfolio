import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/admin') // Redirigir al dashboard
    }
  }

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white/5 border border-white/10 p-8 backdrop-blur-md">
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-3xl text-white mb-2">Panel de Administración</h1>
          <p className="text-white/60 font-mono text-xs uppercase tracking-widest">Acceso exclusivo</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-2">Correo</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              className="w-full bg-navy-950/50 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-sky-300 transition-colors"
            />
          </div>
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-2">Contraseña</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              className="w-full bg-navy-950/50 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-sky-300 transition-colors"
            />
          </div>

          {error && <p className="text-red-400 text-sm font-mono">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-sky-300 text-navy-950 font-bold px-8 py-4 hover:bg-white transition-colors uppercase tracking-wide disabled:opacity-50"
          >
            {loading ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  )
}