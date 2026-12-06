import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useAuthStore } from '../store/authStore'
import type { UserType } from '../types'

export function ProtectedRoute({ roles }: { roles?: UserType[] }) {
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const token = useAuthStore((state) => state.accessToken)

  // Private portals (/seeker/*, /hr/*, /admin/*, /account) should never be indexed.
  useDocumentMeta({
    title: 'Workspace',
    robots: 'noindex, nofollow',
  })

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.userType)) {
    return <Navigate to="/access-denied" replace />
  }

  return <Outlet />
}
