import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import PublicLayout from '../components/layout/PublicLayout'
import AdminLayout from '../components/layout/AdminLayout'
import Home from '../pages/public/Home'
import Blog from '../pages/public/Blog'
import PostDetail from '../pages/public/PostDetail'
import Login from '../pages/admin/Login'
import Dashboard from '../pages/admin/Dashboard'
import Posts from '../pages/admin/Posts'
import PostEditor from '../pages/admin/PostEditor'
import ExperiencesAdmin from '../pages/admin/ExperiencesAdmin'
import EducationAdmin from '../pages/admin/EducationAdmin'
import SkillsAdmin from '../pages/admin/SkillsAdmin'
import { useAuth } from '../features/auth/AuthContext'

function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return <div className="min-h-screen bg-navy-950 text-white flex items-center justify-center font-mono uppercase tracking-widest">Cargando...</div>
  }
  
  if (!user) {
    return <Navigate to="/admin/login" replace />
  }
  
  return <Outlet />
}

export const router = createBrowserRouter([
  // RUTAS PÚBLICAS
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'blog', element: <Blog /> },
      { path: 'blog/:slug', element: <PostDetail /> },
    ],
  },
  
  // LOGIN
  {
    path: '/admin/login',
    element: <Login />,
  },
  
  // PANEL DE ADMINISTRACIÓN
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'experiences', element: <ExperiencesAdmin /> },
          { path: 'education', element: <EducationAdmin /> },
          { path: 'skills', element: <SkillsAdmin /> },
          { path: 'posts', element: <Posts /> },
          { path: 'posts/new', element: <PostEditor /> },
          { path: 'posts/:id', element: <PostEditor /> },
        ]
      }
    ],
  },
])