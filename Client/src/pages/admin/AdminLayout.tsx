import {
  ChartNoAxesCombined, ChevronRight, ClipboardList, Layers3, LayoutDashboard, LogOut,
  Menu, Moon, PanelLeftClose, PanelLeftOpen, Salad, Sandwich, Sun,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/stores/auth.store'
import './admin.css'

const navigation = [
  { to: '/admin', label: 'İcmal', Icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Sifarişlər', Icon: ClipboardList },
  { to: '/admin/products', label: 'Məhsullar', Icon: Sandwich },
  { to: '/admin/categories', label: 'Kateqoriyalar', Icon: Layers3 },
  { to: '/admin/ingredients', label: 'İnqrediyentlər', Icon: Salad },
  { to: '/admin/reports', label: 'Hesabatlar', Icon: ChartNoAxesCombined },
] as const

export function AdminLayout() {
  const session = useAuth((state) => state.session)
  const logout = useAuth((state) => state.logout)
  const location = useLocation()
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [dark, setDark] = useState(false)
  const menuOpen = menuPath === location.pathname
  const current = [...navigation].reverse().find(({ to }) =>
    location.pathname === to || location.pathname.startsWith(to + '/'))

  useEffect(() => {
    if (dark) document.body.dataset.qbAdminTheme = 'dark'
    return () => { delete document.body.dataset.qbAdminTheme }
  }, [dark])

  const themeLabel = dark ? 'İşıqlı rejimə keç' : 'Qaranlıq rejimə keç'
  const collapseLabel = collapsed ? 'Yan paneli genişləndir' : 'Yan paneli yığ'
  const themeButton = (className: string) => (
    <button type="button" className={`icon-btn ${className}`} aria-label={themeLabel} title={themeLabel}
      onClick={() => setDark((value) => !value)}>
      {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  )

  return <div className="qb-admin" data-theme={dark ? 'dark' : 'light'} data-collapsed={collapsed}>
    <a className="skip-link" href="#admin-main">Əsas məzmuna keç</a>
    <aside className="qb-admin-sidebar">
      <div className="qb-admin-brand-row">
        <Link to="/admin" className="qb-admin-brand" aria-label="QuickBite idarəetmə paneli">
          <span className="qb-admin-brand-mark" aria-hidden><Sandwich size={19} /></span>
          <span className="qb-admin-brand-label">QuickBite<small>İdarəetmə paneli</small></span>
        </Link>
        <div className="qb-admin-mobile-tools">
          {themeButton('qb-admin-phone-theme')}
          <button type="button" className="icon-btn qb-admin-mobile-menu" aria-label="Menyu"
            aria-expanded={menuOpen} aria-controls="qb-admin-navigation"
            onClick={() => setMenuPath(menuOpen ? null : location.pathname)}>
            <Menu size={19} aria-hidden />
          </button>
        </div>
      </div>
      <nav id="qb-admin-navigation" className={menuOpen ? 'qb-admin-nav is-open' : 'qb-admin-nav'} aria-label="İdarəetmə menyusu">
        {navigation.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setMenuPath(null)} aria-label={label} title={label}>
            <Icon size={18} aria-hidden /><span className="qb-admin-menu-label">{label}</span>
          </NavLink>
        ))}
        <button type="button" className="btn btn-ghost qb-admin-mobile-logout" onClick={logout}><LogOut size={17} aria-hidden /> Çıxış</button>
      </nav>
    </aside>
    <div className="qb-admin-body">
      <header className="qb-admin-topbar">
        <div className="qb-admin-breadcrumb">
          <button type="button" className="icon-btn" aria-label={collapseLabel} title={collapseLabel}
            aria-expanded={!collapsed} aria-controls="qb-admin-navigation" onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <PanelLeftOpen size={18} aria-hidden /> : <PanelLeftClose size={18} aria-hidden />}
          </button>
          <nav aria-label="Səhifənin yolu">
            <Link to="/admin">İdarəetmə</Link>
            {current && <><ChevronRight size={14} aria-hidden /><span aria-current="page">{current.label}</span></>}
          </nav>
        </div>
        <div className="qb-admin-actions">
          {session && <span className="qb-admin-account" title={session.email}>{session.fullName}</span>}
          {themeButton('qb-admin-desktop-theme')}
          <button type="button" className="btn btn-ghost" onClick={logout}><LogOut size={17} aria-hidden /> Çıxış</button>
        </div>
      </header>
      <main id="admin-main" className="qb-admin-main" tabIndex={-1}><Outlet /></main>
    </div>
  </div>
}
