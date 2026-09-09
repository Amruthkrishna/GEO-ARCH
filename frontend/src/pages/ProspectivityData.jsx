import { useState, useMemo, useEffect } from 'react'
import {
  Calendar,
  Database,
  Crosshair,
  BarChart2,
  Mountain,
  AlertTriangle,
  Filter,
  Search,
  Download,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
  CheckCircle2,
  ExternalLink,
  Layers,
  MapPin,
} from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area } from 'recharts'
import {
  prospectSummary,
  prospectLocations,
  STATES,
  PRIORITIES,
  STATUSES,
  FORMATIONS,
} from '../data/prospectivityData'
import './ProspectivityData.css'

// Sparkline data generator
const sparkData1 = [100, 105, 102, 110, 115, 118, 124].map(v => ({ v }))
const sparkData2 = [22, 24, 23, 25, 26, 27, 28].map(v => ({ v }))
const sparkData3 = [9.5, 10.2, 10.8, 11.1, 11.6, 12.0, 12.4].map(v => ({ v }))
const sparkData4 = [0.60, 0.62, 0.61, 0.64, 0.65, 0.67, 0.68].map(v => ({ v }))

export default function ProspectivityData() {
  // Real MongoDB data state
  const [locations, setLocations] = useState(prospectLocations)
  const [summary, setSummary] = useState(prospectSummary)

  useEffect(() => {
    fetch('http://localhost:8001/api/v1/prospectivity/locations')
      .then(res => res.json())
      .then(data => {
        if (data && data.locations && data.locations.length > 0) {
          setLocations(data.locations)
        }
      })
      .catch(err => console.warn('Using fallback prospect locations:', err))

    fetch('http://localhost:8001/api/v1/prospectivity/kpi-summary')
      .then(res => res.json())
      .then(data => {
        if (data && data.totalProspects) {
          setSummary(prev => ({ ...prev, ...data }))
        }
      })
      .catch(err => console.warn('Using fallback KPI summary:', err))
  }, [])

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState('All')
  const [selectedPriority, setSelectedPriority] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedFormation, setSelectedFormation] = useState('All')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  // Sort state
  const [sortField, setSortField] = useState('score')
  const [sortOrder, setSortOrder] = useState('desc') // 'asc' | 'desc'

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Modal / Detail Panel state
  const [selectedProspect, setSelectedProspect] = useState(null)

  // Sorting handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  // Filtered & Sorted data
  const filteredData = useMemo(() => {
    return locations.filter(item => {
      const matchSearch =
        (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.district || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.formation || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.state || '').toLowerCase().includes(searchTerm.toLowerCase())

      const matchState = selectedState === 'All' || item.state === selectedState
      const matchPriority = selectedPriority === 'All' || item.priority === selectedPriority
      const matchStatus = selectedStatus === 'All' || item.status === selectedStatus
      const matchFormation = selectedFormation === 'All' || item.formation === selectedFormation

      return matchSearch && matchState && matchPriority && matchStatus && matchFormation
    }).sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]
      if (typeof aVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
    })
  }, [locations, searchTerm, selectedState, selectedPriority, selectedStatus, selectedFormation, sortField, sortOrder])


  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / pageSize) || 1
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, currentPage])

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Location Name', 'District', 'State', 'Prospectivity Score', 'Estimated Resource (Mt)', 'Area (km2)', 'Priority', 'Geological Formation', 'Status', 'AI Confidence', 'Recommended Action']
    const rows = filteredData.map(p => [
      p.id,
      `"${p.name}"`,
      `"${p.district}"`,
      `"${p.state}"`,
      p.score,
      p.resource,
      p.area,
      `"${p.priority}"`,
      `"${p.formation}"`,
      `"${p.status}"`,
      `"${p.aiConfidence || 'N/A'}"`,
      `"${p.action || 'N/A'}"`,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `manganese_prospectivity_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Helper for score badge style
  const getScoreBadgeClass = (score) => {
    if (score >= 0.85) return 'score-very-high'
    if (score >= 0.70) return 'score-high'
    if (score >= 0.55) return 'score-medium'
    return 'score-low'
  }

  // Helper for priority pill style
  const getPriorityPillClass = (priority) => {
    if (priority === 'Very High') return 'pill-priority-very-high'
    if (priority === 'High') return 'pill-priority-high'
    if (priority === 'Medium') return 'pill-priority-medium'
    return 'pill-priority-low'
  }

  // Helper for status dot/pill style
  const getStatusDotClass = (status) => {
    if (status === 'Identified') return 'status-identified'
    if (status === 'Verified') return 'status-verified'
    if (status === 'Under Review') return 'status-review'
    return 'status-exploration'
  }

  return (
    <div className="prospectivity-page">
      {/* Breadcrumb */}
      <div className="page-breadcrumb">
        <span>Home</span>
        <span className="crumb-sep">&gt;</span>
        <span className="crumb-active">Prospectivity Data</span>
      </div>

      {/* Header Banner */}
      <div className="prospectivity-header-row">
        <div className="header-text-block">
          <h1 className="prospectivity-title">Manganese Prospectivity Data</h1>
          <p className="prospectivity-sub">
            Explore and analyze identified prospect areas with detailed geospatial and mineral information.
          </p>
        </div>
        <div className="header-meta-badges">
          <div className="meta-badge-card glass-card">
            <div className="meta-icon"><Calendar size={15} color="#00e5ff" /></div>
            <div className="meta-info">
              <span className="meta-label">Last Updated</span>
              <span className="meta-value">{prospectSummary.lastUpdated}</span>
            </div>
          </div>
          <div className="meta-badge-card glass-card">
            <div className="meta-icon"><Database size={15} color="#00ffc8" /></div>
            <div className="meta-info">
              <span className="meta-label">Total Records</span>
              <span className="meta-value">{prospectSummary.totalProspects} Prospects</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="prospect-kpi-grid">
        {/* Card 1: Total Prospects */}
        <div className="kpi-mini-card glass-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}>
              <Crosshair size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={38}>
                <AreaChart data={sparkData1}>
                  <defs>
                    <linearGradient id="pgrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#22c55e" strokeWidth={1.5} fill="url(#pgrad1)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Total Prospects</span>
          <span className="kpi-mini-val">{prospectSummary.totalProspects}</span>
          <div className="kpi-mini-trend" style={{ color: '#22c55e' }}>
            <span>&#8593; +12%</span>
            <span className="kpi-trend-note">vs. previous analysis</span>
          </div>
        </div>

        {/* Card 2: High Priority Prospects */}
        <div className="kpi-mini-card glass-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
              <BarChart2 size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={38}>
                <AreaChart data={sparkData2}>
                  <defs>
                    <linearGradient id="pgrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={1.5} fill="url(#pgrad2)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">High Priority Prospects</span>
          <span className="kpi-mini-val">{prospectSummary.highPriority}</span>
          <div className="kpi-mini-trend" style={{ color: '#8b5cf6' }}>
            <span>&#8593; +4</span>
            <span className="kpi-trend-note">this month</span>
          </div>
        </div>

        {/* Card 3: Estimated Resources */}
        <div className="kpi-mini-card glass-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
              <Mountain size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={38}>
                <AreaChart data={sparkData3}>
                  <defs>
                    <linearGradient id="pgrad3" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={1.5} fill="url(#pgrad3)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Estimated Resources</span>
          <span className="kpi-mini-val">{prospectSummary.estimatedResources}</span>
          <div className="kpi-mini-trend" style={{ color: '#3b82f6' }}>
            <span>&#8593; +18%</span>
            <span className="kpi-trend-note">in identified zones</span>
          </div>
        </div>

        {/* Card 4: Average Prospectivity Score */}
        <div className="kpi-mini-card glass-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <AlertTriangle size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={38}>
                <AreaChart data={sparkData4}>
                  <defs>
                    <linearGradient id="pgrad4" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#f59e0b" strokeWidth={1.5} fill="url(#pgrad4)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Average Prospectivity Score</span>
          <span className="kpi-mini-val">{prospectSummary.avgScore}</span>
          <div className="kpi-mini-trend" style={{ color: '#f59e0b' }}>
            <span>&#8593; +6%</span>
            <span className="kpi-trend-note">vs. previous analysis</span>
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="prospects-table-container glass-card">
        {/* Table Control Bar */}
        <div className="table-top-bar">
          <div className="table-title-group">
            <h2 className="table-heading">Prospect Locations</h2>
            <p className="table-subheading">Detailed list of identified manganese prospect areas ranked by AI/ML analysis.</p>
          </div>
          <div className="table-actions-group">
            <button
              className={`filter-btn ${showAdvancedFilters ? 'active' : ''}`}
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter size={14} />
              <span>Advanced Filters</span>
              {(selectedState !== 'All' || selectedPriority !== 'All' || selectedStatus !== 'All' || selectedFormation !== 'All') && (
                <span className="filter-active-dot" />
              )}
            </button>
            <div className="table-search-box">
              <Search size={14} className="search-icon-muted" />
              <input
                type="text"
                placeholder="Search location, district, or keyword..."
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
              {searchTerm && (
                <X size={13} className="clear-search-btn" onClick={() => setSearchTerm('')} />
              )}
            </div>
            <button className="export-action-btn" onClick={handleExportCSV}>
              <Download size={14} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Advanced Filter Drawer / Row */}
        {showAdvancedFilters && (
          <div className="advanced-filter-panel">
            <div className="filter-field">
              <label>State</label>
              <select value={selectedState} onChange={e => { setSelectedState(e.target.value); setCurrentPage(1); }}>
                <option value="All">All States</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-field">
              <label>Priority</label>
              <select value={selectedPriority} onChange={e => { setSelectedPriority(e.target.value); setCurrentPage(1); }}>
                <option value="All">All Priorities</option>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="filter-field">
              <label>Status</label>
              <select value={selectedStatus} onChange={e => { setSelectedStatus(e.target.value); setCurrentPage(1); }}>
                <option value="All">All Statuses</option>
                {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div className="filter-field">
              <label>Geological Formation</label>
              <select value={selectedFormation} onChange={e => { setSelectedFormation(e.target.value); setCurrentPage(1); }}>
                <option value="All">All Formations</option>
                {FORMATIONS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <button
              className="reset-filters-btn"
              onClick={() => {
                setSelectedState('All')
                setSelectedPriority('All')
                setSelectedStatus('All')
                setSelectedFormation('All')
                setSearchTerm('')
                setCurrentPage(1)
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Data Table */}
        <div className="table-responsive-wrapper">
          <table className="prospect-data-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th onClick={() => handleSort('name')} className="sortable-th">
                  <div className="th-content">
                    <span>Location Name</span>
                    <ArrowUpDown size={12} className={sortField === 'name' ? 'th-sort-active' : 'th-sort-inactive'} />
                  </div>
                </th>
                <th onClick={() => handleSort('district')} className="sortable-th">
                  <div className="th-content">
                    <span>District</span>
                    <ArrowUpDown size={12} className={sortField === 'district' ? 'th-sort-active' : 'th-sort-inactive'} />
                  </div>
                </th>
                <th onClick={() => handleSort('state')} className="sortable-th">
                  <div className="th-content">
                    <span>State</span>
                    <ArrowUpDown size={12} className={sortField === 'state' ? 'th-sort-active' : 'th-sort-inactive'} />
                  </div>
                </th>
                <th onClick={() => handleSort('score')} className="sortable-th">
                  <div className="th-content">
                    <span>Prospectivity Score</span>
                    <span className="sort-arrow">{sortField === 'score' ? (sortOrder === 'desc' ? '▲' : '▼') : '▲'}</span>
                  </div>
                </th>
                <th onClick={() => handleSort('resource')} className="sortable-th">
                  <div className="th-content">
                    <span>Estimated Resource (Mt)</span>
                    <ArrowUpDown size={12} className={sortField === 'resource' ? 'th-sort-active' : 'th-sort-inactive'} />
                  </div>
                </th>
                <th onClick={() => handleSort('area')} className="sortable-th">
                  <div className="th-content">
                    <span>Area (km²)</span>
                    <ArrowUpDown size={12} className={sortField === 'area' ? 'th-sort-active' : 'th-sort-inactive'} />
                  </div>
                </th>
                <th>Priority</th>
                <th>Geological Formation</th>
                <th>Status</th>
                <th style={{ textAlign: 'center', width: '70px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="11" className="empty-table-cell">
                    No prospects match your current search and filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) => {
                  const globalIndex = (currentPage - 1) * pageSize + idx + 1
                  return (
                    <tr
                      key={item.id}
                      className="prospect-row"
                      onClick={() => setSelectedProspect(item)}
                    >
                      <td className="col-idx">{globalIndex}</td>
                      <td className="col-loc-name">{item.name}</td>
                      <td className="col-district">{item.district}</td>
                      <td className="col-state">{item.state}</td>
                      <td>
                        <span className={`score-badge ${getScoreBadgeClass(item.score)}`}>
                          {item.score.toFixed(2)}
                        </span>
                      </td>
                      <td className="col-num">{item.resource}</td>
                      <td className="col-num">{item.area}</td>
                      <td>
                        <span className={`priority-pill ${getPriorityPillClass(item.priority)}`}>
                          {item.priority}
                        </span>
                      </td>
                      <td className="col-formation">{item.formation}</td>
                      <td>
                        <div className="status-cell-wrapper">
                          <span className={`status-glow-dot ${getStatusDotClass(item.status)}`} />
                          <span className="status-label">{item.status}</span>
                        </div>
                      </td>
                      <td className="col-actions" onClick={e => e.stopPropagation()}>
                        <button
                          className="row-action-dots"
                          onClick={() => setSelectedProspect(item)}
                          title="View Details"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="table-pagination-footer">
          <div className="pagination-count">
            Showing {filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredData.length)} of {prospectSummary.totalProspects} prospects
          </div>
          <div className="pagination-controls">
            <button
              className="page-nav-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1
              return (
                <button
                  key={pageNum}
                  className={`page-num-btn ${currentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              )
            })}
            {totalPages > 5 && <span className="page-ellipsis">...</span>}
            {totalPages > 5 && (
              <button
                className={`page-num-btn ${currentPage === totalPages ? 'active' : ''}`}
                onClick={() => setCurrentPage(totalPages)}
              >
                {totalPages}
              </button>
            )}
            <button
              className="page-nav-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Prospect Detail Modal / Slide-out Panel */}
      {selectedProspect && (
        <div className="modal-backdrop" onClick={() => setSelectedProspect(null)}>
          <div className="detail-modal glass-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-box">
                <div className="modal-icon-badge">
                  <MapPin size={20} color="#00e5ff" />
                </div>
                <div>
                  <h3 className="modal-title">{selectedProspect.name}</h3>
                  <span className="modal-subtitle">{selectedProspect.district}, {selectedProspect.state}</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedProspect(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-grid">
              <div className="modal-metric-card">
                <span className="mm-label">Prospectivity Score</span>
                <span className={`score-badge large ${getScoreBadgeClass(selectedProspect.score)}`}>
                  {selectedProspect.score.toFixed(2)}
                </span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Estimated Resource</span>
                <span className="mm-val">{selectedProspect.resource} Mt</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Area</span>
                <span className="mm-val">{selectedProspect.area} km²</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">AI Confidence</span>
                <span className="mm-val" style={{ color: '#00ffc8' }}>{selectedProspect.aiConfidence || '89%'}</span>
              </div>
            </div>

            <div className="modal-details-list">
              <div className="modal-detail-row">
                <span className="md-key">Geological Formation</span>
                <span className="md-val">{selectedProspect.formation}</span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Coordinates</span>
                <span className="md-val">{selectedProspect.lat.toFixed(2)}°N, {selectedProspect.lng.toFixed(2)}°E</span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Priority Classification</span>
                <span className={`priority-pill ${getPriorityPillClass(selectedProspect.priority)}`}>
                  {selectedProspect.priority}
                </span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Exploration Status</span>
                <div className="status-cell-wrapper">
                  <span className={`status-glow-dot ${getStatusDotClass(selectedProspect.status)}`} />
                  <span className="status-label">{selectedProspect.status}</span>
                </div>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">AI Recommended Action</span>
                <span className="md-val action-text">{selectedProspect.action || 'Continue reconnaissance mapping'}</span>
              </div>
            </div>

            <div className="modal-footer-actions">
              <button className="modal-action-secondary" onClick={() => setSelectedProspect(null)}>
                Close
              </button>
              <button
                className="modal-action-primary"
                onClick={() => {
                  alert(`Navigating to prospect map focused on ${selectedProspect.name}...`)
                  setSelectedProspect(null)
                }}
              >
                <Layers size={15} />
                <span>Locate on Map</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}