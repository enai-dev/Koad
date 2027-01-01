import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Groups from './pages/Groups'
import GroupDetail from './pages/GroupDetail'
import CreateEvent from './pages/CreateEvent'
import EventDetail from './pages/EventDetail'
import Profile from './pages/Profile'
import Dump from './pages/Dump'
import Onboarding from './pages/Onboarding'
import Txokos from './pages/Txokos'
import TxokoDetail from './pages/TxokoDetail'
import ResetPassword from './pages/ResetPassword'
import Expenses from './pages/Expenses'
import { useAuthContext } from './context/AuthContext'
import { useOnboarding } from './hooks/useOnboarding'

function Protected({ children }) {
  const { session, loading } = useAuthContext()
  const { done } = useOnboarding()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>
  if (!session) return <Navigate to="/login" replace />
  if (!done) return <Navigate to="/onboarding" replace />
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
  { path: '/onboarding', element: <Onboarding /> },
  { path: '/', element: <Protected><Groups /></Protected> },
  { path: '/groups', element: <Protected><Groups /></Protected> },
  { path: '/groups/:id', element: <Protected><GroupDetail /></Protected> },
  { path: '/groups/:groupId/new-event', element: <Protected><CreateEvent /></Protected> },
  { path: '/groups/:id/dump', element: <Protected><Dump /></Protected> },
  { path: '/events/:id', element: <Protected><EventDetail /></Protected> },
  { path: '/profile', element: <Protected><Profile /></Protected> },
  { path: '*', element: <Navigate to="/" replace /> },
  { path: '/groups/:groupId/txokos', element: <Protected><Txokos /></Protected> },
  { path: '/groups/:groupId/txokos/:txokoId', element: <Protected><TxokoDetail /></Protected> },
  { path: '/reset-password', element: <ResetPassword /> },
  { path: '/groups/:groupId/expenses', element: <Protected><Expenses /></Protected> },
])