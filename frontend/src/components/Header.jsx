import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Search,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react'
import { userInfo, dateRange } from '../data/mockData'
import './Header.css'

export default function Header() {
  const location = useLocation()
  const [searchValue, setSearchValue] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Derive breadcrumb context from route
  const getBreadcrumbs = () => {
    const path = location.pathname
    if (path.includes('prospectivity')) {
      return { section: 'Exploration', current: 'Prospectivity Data' }
    }
    if (path.includes('production')) {
      return { section: 'Operations', current: 'Production Forecast' }
    }
    if (path.includes('recommendation')) {
      return { section: 'Operations', current: 'AI Recommendations' }
    }
    if (path.includes('reports')) {
      return { section: 'Reporting', current: 'Reports & Intelligence' }
    }
    if (path.includes('settings')) {
      return { section: 'System', current: 'Platform Settings' }
    }
    return { section: 'Overview', current: 'Executive Dashboard' }
  }

  const { section, current } = getBreadcrumbs()

  return (
    <header className="header">
      {/* Left: Context Breadcrumbs */}
      <div className="header-breadcrumbs">
        <span className="crumb-root">GEO-ARCH</span>
        <span className="crumb-divider">/</span>
        <span className="crumb-section">{section}</span>
        <span className="crumb-divider">/</span>
        <span className="crumb-current">{current}</span>
      </div>

      {/* Center: Global Command Search */}
      <div className="header-search">
        <Search size={15} className="search-icon" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search mines, prospects, districts, coordinates..."
          className="search-input"
        />
        <span className="search-kbd">⌘ K</span>
      </div>

      {/* Right: Operational Status, Range & User Profile */}
      <div className="header-right">
        {/* Live Data Badge */}
        <div className="live-data-badge" title="Live satellite and IoT sensor sync active">
          <span className="live-data-dot" />
          <span>Live Data</span>
        </div>

        {/* Date Range Badge */}
        <div className="date-range-badge" title="Active Analysis Period">
          <Calendar size={13} className="date-icon" />
          <span>{dateRange}</span>
        </div>

        {/* Notification Bell */}
        <button className="notif-btn" title="3 unread operational alerts" aria-label="Notifications">
          <Bell size={16} />
          <span className="notif-badge">3</span>
        </button>

        {/* User Profile */}
        <div
          className="user-profile"
          onClick={() => setShowUserMenu(!showUserMenu)}
          tabIndex={0}
          role="button"
          aria-label="User menu"
        >
          <div className="user-avatar">{userInfo.initials || 'AK'}</div>
          <div className="user-text">
            <span className="user-name">{userInfo.name}</span>
            <span className="user-role">{userInfo.role || 'Chief Exploration Geologist'}</span>
          </div>
          <ChevronDown size={14} className="user-chevron" />
        </div>
      </div>
    </header>
  )
}
