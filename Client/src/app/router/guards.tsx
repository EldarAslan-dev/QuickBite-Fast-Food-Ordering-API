import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { State } from '@/components/ui/primitives'
import { useAuth } from '@/stores/auth.store'
import type { Role } from '@/stores/auth.store'

export function RequireRole({ role }: { role: Role }) {
  const session = useAuth((state) => state.session)
  const { pathname } = useLocation()
  if (!session) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
  if (session.role !== role) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}

export function RouteNotice({ code }: { code: 403 | 404 }) {
  return <section className="shell route-notice">
    <p className="eyebrow">{code}</p>
    <State title={code === 404 ? 'Səhifə tapılmadı' : 'Bu səhifəyə giriş icazən yoxdur'}
      action={<Link className="btn btn-primary" to="/">Ana səhifəyə qayıt</Link>} />
  </section>
}
