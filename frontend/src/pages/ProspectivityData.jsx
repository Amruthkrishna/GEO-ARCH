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
  Layers,
  MapPin,
  Sparkles,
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

// Sparkline data generators
const sparkData1 = [100, 105, 102, 110, 115, 118, 124].map((v) => ({ v }))
const sparkData2 = [22, 24, 23, 25, 26, 27, 28].map((v) => ({ v }))
const sparkData3 = [9.5, 10.2, 10.8, 11.1, 11.6, 12.0, 12.4].map((v) => ({ v }))
const sparkData4 = [0.60, 0.62, 0.61, 0.64, 0.65, 0.67, 0.68].map((v) => ({ v }))

export default function ProspectivityData() {
  // Real MongoDB data state
  const [locations, setLocations] = useState(prospectLocations)
  const [summary, setSummary] = useState(prospectSummary)

  useEffect(() => {
    fetch('http://localhost:8001/api/v1/prospectivity/locations')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.locations && data.locations.length > 0) {
          setLocations(data.locations)
        }
      })
      .catch((err) => console.warn('Using fallback prospect locations:', err))

    fetch('http://localhost:8001/api/v1/prospectivity/kpi-summary')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.totalProspects) {
          setSummary((prev) => ({ ...prev, ...data }))
        }
      })
      .catch((err) => console.warn('Using fallback KPI summary:', err))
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

  // Dynamic filter options derived from dataset
  const stateOptions = useMemo(() => {
    const set = new Set(locations.map((l) => l.state).filter(Boolean))
    return set.size > 0 ? Array.from(set).sort() : STATES
  }, [locations])

  const priorityOptions = useMemo(() => {
    const order = ['Very High', 'High', 'Medium', 'Low']
    const set = new Set(locations.map((l) => l.priority).filter(Boolean))
    const existing = order.filter((p) => set.has(p))
    return existing.length > 0 ? existing : PRIORITIES
  }, [locations])

  const statusOptions = useMemo(() => {
    const set = new Set(locations.map((l) => l.status).filter(Boolean))
    return set.size > 0 ? Array.from(set).sort() : STATUSES
  }, [locations])

  const formationOptions = useMemo(() => {
    const set = new Set(locations.map((l) => l.formation).filter(Boolean))
    return set.size > 0 ? Array.from(set).sort() : FORMATIONS
  }, [locations])

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Modal / Detail Panel state
  const [selectedProspect, setSelectedProspect] = useState(null)

  // Sorting handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  // Filtered & Sorted data
  const filteredData = useMemo(() => {
    return locations
      .filter((item) => {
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
      })
      .sort((a, b) => {
        let aVal = a[sortField]
        let bVal = b[sortField]
        if (aVal === undefined || aVal === null) aVal = ''
        if (bVal === undefined || bVal === null) bVal = ''

        if (['score', 'resource', 'area'].includes(sortField)) {
          const numA = typeof aVal === 'number' ? aVal : parseFloat(aVal) || 0
          const numB = typeof bVal === 'number' ? bVal : parseFloat(bVal) || 0
          return sortOrder === 'asc' ? numA - numB : numB - numA
        }

        return sortOrder === 'asc'
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal))
      })
  }, [
    locations,
    searchTerm,
    selectedState,
    selectedPriority,
    selectedStatus,
    selectedFormation,
    sortField,
    sortOrder,
  ])

  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / pageSize) || 1
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, currentPage])

  // Pagination sliding window
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages]
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
  }

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Location Name',
      'District',
      'State',
      'Prospectivity Score',
      'Estimated Resource (Mt)',
      'Area (km2)',
      'Priority',
      'Geological Formation',
      'Status',
      'AI Confidence',
      'Recommended Action',
    ]
    const rows = filteredData.map((p) => [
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
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute(
      'download',
      `geo_arch_manganese_prospectivity_${new Date().toISOString().slice(0, 10)}.csv`
    )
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
      {/* Page Header */}
      <div className="prospectivity-header-row">
        <div className="header-text-block">
          <div className="prospect-tag-row">
            <span className="prospect-tag">Exploration Workspace</span>
            <span className="prospect-subtag">Central India Basin Target Inventory</span>
          </div>
          <h1 className="prospectivity-title">Manganese Prospectivity</h1>
          <p className="prospectivity-sub">
            AI-assisted identification and prioritization of exploration targets across Madhya Pradesh and Maharashtra belts.
          </p>
        </div>
        <div className="header-meta-badges">
          <div className="meta-badge-card saas-card">
            <div className="meta-icon">
              <Calendar size={14} />
            </div>
            <div className="meta-info">
              <span className="meta-label">Last Analysis Sync</span>
              <span className="meta-value">{summary.lastUpdated || prospectSummary.lastUpdated}</span>
            </div>
          </div>
          <div className="meta-badge-card saas-card">
            <div className="meta-icon database">
              <Database size={14} />
            </div>
            <div className="meta-info">
              <span className="meta-label">Total Validated Records</span>
              <span className="meta-value">{summary.totalProspects || locations.length} Targets</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="prospect-kpi-grid">
        {/* Card 1: Total Prospects */}
        <div className="kpi-mini-card saas-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon teal">
              <Crosshair size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={34}>
                <AreaChart data={sparkData1}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#0F766E"
                    strokeWidth={1.8}
                    fill="#CCFBF1"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Total Identified Prospects</span>
          <span className="kpi-mini-val">{summary.totalProspects || locations.length}</span>
          <div className="kpi-mini-trend positive">
            <span>↑ +12%</span>
            <span className="kpi-trend-note">vs. previous analysis</span>
          </div>
        </div>

        {/* Card 2: High Priority Prospects */}
        <div className="kpi-mini-card saas-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon blue">
              <BarChart2 size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={34}>
                <AreaChart data={sparkData2}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#2563EB"
                    strokeWidth={1.8}
                    fill="#DBEAFE"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">High Priority Targets</span>
          <span className="kpi-mini-val">{summary.highPriority ?? 28}</span>
          <div className="kpi-mini-trend positive">
            <span>↑ +4</span>
            <span className="kpi-trend-note">flagged this cycle</span>
          </div>
        </div>

        {/* Card 3: Estimated Resources */}
        <div className="kpi-mini-card saas-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon green">
              <Mountain size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={34}>
                <AreaChart data={sparkData3}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#16A34A"
                    strokeWidth={1.8}
                    fill="#DCFCE7"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Estimated In-Situ Resource</span>
          <span className="kpi-mini-val">{summary.estimatedResources || '478.4 Mt'}</span>
          <div className="kpi-mini-trend positive">
            <span>↑ +18%</span>
            <span className="kpi-trend-note">in prioritized blocks</span>
          </div>
        </div>

        {/* Card 4: Average Prospectivity Score */}
        <div className="kpi-mini-card saas-card">
          <div className="kpi-mini-top">
            <div className="kpi-mini-icon amber">
              <AlertTriangle size={18} />
            </div>
            <div className="kpi-spark-box">
              <ResponsiveContainer width="100%" height={34}>
                <AreaChart data={sparkData4}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#D97706"
                    strokeWidth={1.8}
                    fill="#FEF3C7"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <span className="kpi-mini-label">Mean Prospectivity Score</span>
          <span className="kpi-mini-val">
            {typeof summary.avgScore === 'number'
              ? summary.avgScore.toFixed(2)
              : summary.avgScore || '0.67'}
          </span>
          <div className="kpi-mini-trend positive">
            <span>↑ +6%</span>
            <span className="kpi-trend-note">overall model confidence</span>
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="prospects-table-container saas-card">
        {/* Table Control Bar */}
        <div className="table-top-bar">
          <div className="table-title-group">
            <h2 className="table-heading">Identified Exploration Targets</h2>
            <p className="table-subheading">
              Ranked list of mineralized sectors generated via multi-spectral Sentinel-2 and structural analysis.
            </p>
          </div>
          <div className="table-actions-group">
            <button
              className={`filter-btn ${showAdvancedFilters ? 'active' : ''}`}
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter size={14} />
              <span>Filters</span>
              {(selectedState !== 'All' ||
                selectedPriority !== 'All' ||
                selectedStatus !== 'All' ||
                selectedFormation !== 'All') && <span className="filter-active-dot" />}
            </button>
            <div className="table-search-box">
              <Search size={14} className="search-icon-muted" />
              <input
                type="text"
                placeholder="Search target, district, or formation..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
              {searchTerm && (
                <X size={13} className="clear-search-btn" onClick={() => setSearchTerm('')} />
              )}
            </div>
            <button className="export-action-btn" onClick={handleExportCSV} title="Export CSV table">
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Advanced Filter Drawer / Row */}
        {showAdvancedFilters && (
          <div className="advanced-filter-panel">
            <div className="filter-field">
              <label>State</label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="All">All States</option>
                {stateOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <label>Priority</label>
              <select
                value={selectedPriority}
                onChange={(e) => {
                  setSelectedPriority(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="All">All Priorities</option>
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <label>Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="All">All Statuses</option>
                {statusOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <label>Geological Formation</label>
              <select
                value={selectedFormation}
                onChange={(e) => {
                  setSelectedFormation(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="All">All Formations</option>
                {formationOptions.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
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
                <th style={{ width: '44px' }}>#</th>
                <th onClick={() => handleSort('name')} className="sortable-th">
                  <div className="th-content">
                    <span>Prospect Name</span>
                    <ArrowUpDown
                      size={12}
                      className={sortField === 'name' ? 'th-sort-active' : 'th-sort-inactive'}
                    />
                  </div>
                </th>
                <th onClick={() => handleSort('district')} className="sortable-th">
                  <div className="th-content">
                    <span>District</span>
                    <ArrowUpDown
                      size={12}
                      className={sortField === 'district' ? 'th-sort-active' : 'th-sort-inactive'}
                    />
                  </div>
                </th>
                <th onClick={() => handleSort('state')} className="sortable-th">
                  <div className="th-content">
                    <span>State</span>
                    <ArrowUpDown
                      size={12}
                      className={sortField === 'state' ? 'th-sort-active' : 'th-sort-inactive'}
                    />
                  </div>
                </th>
                <th onClick={() => handleSort('score')} className="sortable-th" style={{ textAlign: 'center' }}>
                  <div className="th-content" style={{ justifyContent: 'center' }}>
                    <span>Score</span>
                    <span className="sort-arrow">
                      {sortField === 'score' ? (sortOrder === 'desc' ? '▼' : '▲') : '▲'}
                    </span>
                  </div>
                </th>
                <th onClick={() => handleSort('resource')} className="sortable-th" style={{ textAlign: 'right' }}>
                  <div className="th-content" style={{ justifyContent: 'flex-end' }}>
                    <span>Est. Resource</span>
                    <ArrowUpDown
                      size={12}
                      className={sortField === 'resource' ? 'th-sort-active' : 'th-sort-inactive'}
                    />
                  </div>
                </th>
                <th onClick={() => handleSort('area')} className="sortable-th" style={{ textAlign: 'right' }}>
                  <div className="th-content" style={{ justifyContent: 'flex-end' }}>
                    <span>Area</span>
                    <ArrowUpDown
                      size={12}
                      className={sortField === 'area' ? 'th-sort-active' : 'th-sort-inactive'}
                    />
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
                    <div className="empty-state-inner">
                      <Search size={24} className="empty-icon" />
                      <span className="empty-title">No prospects found</span>
                      <p className="empty-desc">
                        No targets match your current filters. Try resetting filters or searching for another district.
                      </p>
                    </div>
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
                      <td className="col-loc-name">
                        <div className="loc-name-wrap">
                          <span className="loc-title">{item.name}</span>
                          <span className="loc-id">{item.id}</span>
                        </div>
                      </td>
                      <td className="col-district">{item.district}</td>
                      <td className="col-state">{item.state}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`score-badge ${getScoreBadgeClass(Number(item.score))}`}>
                          {Number(item.score).toFixed(4)}
                        </span>
                      </td>
                      <td className="col-num" style={{ textAlign: 'right' }}>
                        {typeof item.resource === 'number'
                          ? `${item.resource} Mt`
                          : String(item.resource || '').includes('Mt')
                          ? item.resource
                          : `${item.resource} Mt`}
                      </td>
                      <td className="col-num" style={{ textAlign: 'right' }}>
                        {typeof item.area === 'number'
                          ? `${item.area} km²`
                          : String(item.area || '').includes('km')
                          ? item.area
                          : `${item.area} km²`}
                      </td>
                      <td>
                        <span className={`priority-pill ${getPriorityPillClass(item.priority)}`}>
                          {item.priority}
                        </span>
                      </td>
                      <td className="col-formation">{item.formation}</td>
                      <td>
                        <div className="status-cell-wrapper">
                          <span className={`status-dot ${getStatusDotClass(item.status)}`} />
                          <span className="status-label">{item.status}</span>
                        </div>
                      </td>
                      <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="row-action-btn"
                          onClick={() => setSelectedProspect(item)}
                          title="Inspect Dossier"
                          aria-label="View Details"
                        >
                          <MoreHorizontal size={15} />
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
            Showing {filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
            {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} prospects
            {filteredData.length !== locations.length && (
              <span className="pagination-total-note"> (filtered from {locations.length} total)</span>
            )}
          </div>
          <div className="pagination-controls">
            <button
              className="page-nav-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous Page"
            >
              <ChevronLeft size={14} />
            </button>
            {getPageNumbers().map((item, idx) => {
              if (item === '...') {
                return (
                  <span key={`ellipsis-${idx}`} className="page-ellipsis">
                    ...
                  </span>
                )
              }
              return (
                <button
                  key={item}
                  className={`page-num-btn ${currentPage === item ? 'active' : ''}`}
                  onClick={() => setCurrentPage(item)}
                >
                  {item}
                </button>
              )
            })}
            <button
              className="page-nav-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next Page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Prospect Detail Modal / Slide-out Panel */}
      {selectedProspect && (
        <div className="modal-backdrop" onClick={() => setSelectedProspect(null)}>
          <div className="detail-modal saas-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-box">
                <div className="modal-icon-badge">
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="modal-id-row">
                    <span className="modal-id">{selectedProspect.id}</span>
                    <span className={`priority-pill ${getPriorityPillClass(selectedProspect.priority)}`}>
                      {selectedProspect.priority}
                    </span>
                  </div>
                  <h3 className="modal-title">{selectedProspect.name}</h3>
                  <span className="modal-subtitle">
                    {selectedProspect.district} District, {selectedProspect.state}
                  </span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setSelectedProspect(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-grid">
              <div className="modal-metric-card">
                <span className="mm-label">Prospectivity Score</span>
                <span className={`score-badge large ${getScoreBadgeClass(Number(selectedProspect.score))}`}>
                  {Number(selectedProspect.score).toFixed(4)}
                </span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Estimated In-Situ Resource</span>
                <span className="mm-val">
                  {typeof selectedProspect.resource === 'number'
                    ? `${selectedProspect.resource} Mt`
                    : String(selectedProspect.resource || '').includes('Mt')
                    ? selectedProspect.resource
                    : `${selectedProspect.resource} Mt`}
                </span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Exploration Zone Area</span>
                <span className="mm-val">
                  {typeof selectedProspect.area === 'number'
                    ? `${selectedProspect.area} km²`
                    : String(selectedProspect.area || '').includes('km')
                    ? selectedProspect.area
                    : `${selectedProspect.area} km²`}
                </span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">AI Model Confidence</span>
                <span className="mm-val text-green">{selectedProspect.aiConfidence || '94.8%'}</span>
              </div>
            </div>

            <div className="modal-details-list">
              <div className="modal-detail-row">
                <span className="md-key">Geological Formation:</span>
                <span className="md-val">{selectedProspect.formation}</span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Centroid Coordinates:</span>
                <span className="md-val font-mono">
                  {(selectedProspect.lat ?? selectedProspect.latitude ?? 21.88).toFixed(4)}°N,{' '}
                  {(selectedProspect.lng ?? selectedProspect.longitude ?? 80.50).toFixed(4)}°E
                </span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Current Status:</span>
                <div className="status-cell-wrapper">
                  <span className={`status-dot ${getStatusDotClass(selectedProspect.status)}`} />
                  <span className="status-label">{selectedProspect.status}</span>
                </div>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Recommended Next Action:</span>
                <span className="md-val action-text">
                  {selectedProspect.action ||
                    selectedProspect.recommendedAction ||
                    'Detailed gravity & magnetic surveying'}
                </span>
              </div>
            </div>

            <div className="modal-evidence-box">
              <div className="evidence-header">
                <Sparkles size={12} className="evidence-icon" />
                <span>Multi-Source Satellite & Geophysical Evidence</span>
              </div>
              <ul className="evidence-items">
                <li>• SWIR absorption features indicative of pyrolusite / cryptomelane mineralization</li>
                <li>• Pronounced structural lineament intersecting Sausar Belt tectonic boundary</li>
                <li>• Gravity Bouguer high matching dense subsurface ore body profile</li>
              </ul>
            </div>

            <div className="modal-footer-actions">
              <button className="btn-secondary" onClick={() => setSelectedProspect(null)}>
                Close Dossier
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  alert(`Navigating to interactive map focused on ${selectedProspect.name}...`)
                  setSelectedProspect(null)
                }}
              >
                <Layers size={14} />
                <span>View on Map</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}