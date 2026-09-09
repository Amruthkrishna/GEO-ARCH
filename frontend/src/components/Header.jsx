import { Bell, ChevronDown, Search } from 'lucide-react'
import { userInfo, dateRange } from '../data/mockData'
import './Header.css'

export default function Header() {
  return (
    <header className="header">
      <div className="header-search">
        <Search size={14} className="search-icon" />
        <input
          type="text"
          placeholder="Search locations, prospects, or coordinates..."
          className="search-input"
        />
        <span className="search-kbd">⌘ K</span>
      </div>
      <div className="header-right">
        <div className="notif-btn">
          <Bell size={17} />
          <span className="notif-badge">3</span>
        </div>
        <div className="user-info">
          <div className="user-avatar">SK</div>
          <div className="user-text">
            <span className="user-name">{userInfo.name}</span>
            <span className="user-role">{userInfo.role}</span>
          </div>
          <ChevronDown size={13} className="user-chevron" />
        </div>
      </div>
    </header>
  )
}
