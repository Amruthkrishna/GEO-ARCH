import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Map,
  TrendingUp,
  Lightbulb,
  FileText,
  Settings,
  Leaf,
} from 'lucide-react'
import './Sidebar.css'
import bgImage from '../assets/sidebar-bg.jpg'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/prospectivity-data', label: 'Prospectivity Data', icon: Map },
  { path: '/production-forecast', label: 'Production Forecast', icon: TrendingUp },
  { path: '/recommendation', label: 'Recommendation', icon: Lightbulb },
  { path: '/reports', label: 'Reports', icon: FileText },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <div
        className="sidebar-bg"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="sidebar-overlay" />
      <div className="sidebar-content">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="18" cy="18" r="16" stroke="url(#logoGrad)" strokeWidth="2" />
              <path d="M9 24 L18 10 L27 24" stroke="#00e5ff" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M12 19 H24" stroke="#00e5ff" strokeWidth="1.5" />
              <circle cx="18" cy="24" r="3" fill="#00ffc8" />
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36">
                  <stop stopColor="#00e5ff" />
                  <stop offset="1" stopColor="#00ffc8" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="logo-text">
            <span className="logo-title">MANGANESE VALLEY</span>
            <span className="logo-sub">Critical Minerals for a Brighter Tomorrow</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(({ path, label, icon: Icon, exact }) => {
            const isActive = exact
              ? location.pathname === path
              : location.pathname.startsWith(path)
            return (
              <NavLink
                key={path}
                to={path}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom tagline */}
        <div className="sidebar-footer">
          <Leaf size={16} className="leaf-icon" />
          <p>
            Mapping Manganese.<br />
            Powering a<br />
            Sustainable<br />
            Tomorrow.
          </p>
        </div>
      </div>
    </aside>
  )
}
