import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import { useAuthContext } from './context/AuthContext'

function Protected({ children }) {
  const { session, loading } = useAuthContext()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>
  if (!session) return <Navigate to="/login" replace />
  return children
}

function PublicOnly({ children }) {
  const { session, loading } = useAuthContext()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>
  if (session) return <Navigate to="/" replace />
  return children
}

export const router = createBrowserRouter([
  { path: '/login', element: <PublicOnly><Login /></PublicOnly> },
  { path: '/register', element: <PublicOnly><Register /></PublicOnly> },
  { path: '/', element: <Protected><Home /></Protected> },
  { path: '*', element: <Navigate to="/" replace /> },
])