import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Compass,
  TrendingUp,
  Sparkles,
  FileText,
  Settings,
  Layers,
  CheckCircle2,
} from 'lucide-react'
import './Sidebar.css'

const navGroups = [
  {
    category: 'OVERVIEW',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    ],
  },
  {
    category: 'EXPLORATION',
    items: [
      { path: '/prospectivity-data', label: 'Prospectivity Data', icon: Compass },
    ],
  },
  {
    category: 'OPERATIONS',
    items: [
      { path: '/production-forecast', label: 'Production Forecast', icon: TrendingUp },
      { path: '/recommendation', label: 'AI Recommendations', icon: Sparkles },
    ],
  },
  {
    category: 'REPORTING',
    items: [
      { path: '/reports', label: 'Reports & Matrices', icon: FileText },
    ],
  },
  {
    category: 'SYSTEM',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-brand">
        <div className="brand-logo-container">
          <svg className="brand-icon" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="#0F766E" />
            <path d="M7 23 L16 9 L25 23" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11 18 H21" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="22" r="2.5" fill="#38BDF8" />
          </svg>
        </div>
        <div className="brand-text">
          <div className="brand-title-row">
            <span className="brand-name">GEO-ARCH</span>
            <span className="brand-badge">SaaS</span>
          </div>
          <span className="brand-tagline">MINERAL INTELLIGENCE</span>
          <span className="brand-sub">AI + Space Technology</span>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="sidebar-nav">
        {navGroups.map((group) => (
          <div key={group.category} className="nav-group">
            <div className="nav-group-title">{group.category}</div>
            <div className="nav-group-items">
              {group.items.map(({ path, label, icon: Icon, exact }) => {
                const isActive = exact
                  ? location.pathname === path
                  : location.pathname.startsWith(path)
                return (
                  <NavLink
                    key={path}
                    to={path}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    title={label}
                  >
                    <Icon size={18} className="nav-item-icon" />
                    <span className="nav-item-label">{label}</span>
                    {isActive && <div className="active-indicator" />}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* System Status Footer */}
      <div className="sidebar-footer">
        <div className="system-status-card">
          <div className="status-indicator-row">
            <span className="status-dot-pulse" />
            <span className="status-text">All systems operational</span>
          </div>
          <div className="version-row">
            <span>Model v1.0.0</span>
            <span className="version-sep">•</span>
            <span>Central India Basin</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
