import { createContext, useContext, useEffect, useState } from 'react'
import { API_URL, clearToken, getToken, setToken } from '@/lib/api'

export interface AdminUser {
  id: string
  email: string
}

interface AuthContextType {
  user: AdminUser | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  signIn: async () => {},
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Al cargar, valida el token guardado contra la API.
  useEffect(() => {
    const token = getToken()
    if (!token) { setIsLoading(false); return }
    fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error('sesión expirada')
        const data = await res.json()
        setUser(data.user)
      })
      .catch(() => { clearToken(); setUser(null) })
      .finally(() => setIsLoading(false))
  }, [])

  const signIn = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? 'No se pudo iniciar sesión')
    setToken(data.token)
    setUser(data.user)
  }

  const signOut = async () => {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
