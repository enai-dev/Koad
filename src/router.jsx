import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Groups from './pages/Groups'
import GroupDetail from './pages/GroupDetail'
import Profile from './pages/Profile'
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
  { path: '/', element: <Protected><Groups /></Protected> },
  { path: '/groups', element: <Protected><Groups /></Protected> },
  { path: '/groups/:id', element: <Protected><GroupDetail /></Protected> },
  { path: '/profile', element: <Protected><Profile /></Protected> },
  { path: '*', element: <Navigate to="/" replace /> },
])