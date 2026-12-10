import { useState } from 'react'
import {
  FileText,
  Download,
  Search,
  Filter,
  Eye,
  FileSpreadsheet,
  FileBarChart2,
  Calendar,
  Layers,
  X,
  CheckCircle2,
} from 'lucide-react'
import './Reports.css'

const initialReports = [
  {
    id: 'REP-2026-001',
    name: 'Manganese Prospectivity Regional Assessment Q3 2026',
    category: 'Exploration Assessment',
    type: 'PDF',
    size: '14.2 MB',
    date: 'Aug 28, 2026',
    author: 'AI Geological Modeling Team',
    desc: 'Comprehensive multi-spectral satellite evaluation and AI prospectivity ranking across 124 target zones in Balaghat, Bhandara, and Nagpur districts.',
  },
  {
    id: 'REP-2026-002',
    name: 'Madhya Pradesh & Maharashtra Resource Estimation Matrix',
    category: 'Resource Matrix',
    type: 'XLSX',
    size: '4.8 MB',
    date: 'Aug 20, 2026',
    author: 'Mineral Economics Division',
    desc: 'Tabular tonnage, average manganese grade (% Mn), and cut-off reserve calculations modeled from kriging interpolation and historical drill hole data.',
  },
  {
    id: 'REP-2026-003',
    name: '2024-2034 Supply-Demand Gap Analysis & AI Forecast',
    category: 'Operational Forecasting',
    type: 'PDF',
    size: '8.9 MB',
    date: 'Aug 14, 2026',
    author: 'Production Forecasting Core',
    desc: 'Detailed predictive run-rate simulations and deficit diagnostics modeling India’s domestic ferromanganese steel industry demands.',
  },
  {
    id: 'REP-2026-004',
    name: 'Balaghat Cluster Core Specimen Spectroscopy Brief',
    category: 'Remote Sensing',
    type: 'PDF',
    size: '21.5 MB',
    date: 'Aug 04, 2026',
    author: 'Remote Sensing Laboratory',
    desc: 'High-resolution lab-measured reflectance spectral library correlating Sentinel-2 SWIR bands with ground-truth pyrolusite core samples.',
  },
  {
    id: 'REP-2026-005',
    name: 'Sausar Belt Structural Fault Lineament Geospatial Vector Pack',
    category: 'GIS Vector Data',
    type: 'CSV',
    size: '2.1 MB',
    date: 'Jul 29, 2026',
    author: 'Geoinformatics Unit',
    desc: 'GIS-ready coordinates and fracture azimuth density vectors aligned with the Central India Tectonic Zone.',
  },
]

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [previewReport, setPreviewReport] = useState(null)
  const [downloadSuccess, setDownloadSuccess] = useState('')

  const filteredReports = initialReports.filter((r) => {
    const matchFilter = activeFilter === 'All' || r.type === activeFilter
    const matchSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.desc.toLowerCase().includes(searchTerm.toLowerCase())
    return matchFilter && matchSearch
  })

  const handleDownload = (report) => {
    setDownloadSuccess(report.name)
    setTimeout(() => setDownloadSuccess(''), 3000)
  }

  const getTypeIcon = (type) => {
    if (type === 'XLSX') return <FileSpreadsheet size={16} className="type-icon green" />
    if (type === 'CSV') return <FileBarChart2 size={16} className="type-icon blue" />
    return <FileText size={16} className="type-icon red" />
  }

  return (
    <div className="reports-page">
      {/* Header Row */}
      <div className="reports-header-row">
        <div className="header-text-block">
          <div className="reports-badge-row">
            <span className="reports-tag">Document Center</span>
            <span className="reports-subtag">Official Technical Dossiers & Datasets</span>
          </div>
          <h1 className="reports-title">Reports & Intelligence</h1>
          <p className="reports-sub">
            Access certified exploration assessments, mineral resource estimation matrices, and operational production forecasts.
          </p>
        </div>

        {downloadSuccess && (
          <div className="download-toast saas-card">
            <CheckCircle2 size={15} className="toast-check" />
            <span>Downloading <strong>{downloadSuccess}</strong></span>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="reports-filter-bar saas-card">
        <div className="format-filter-group">
          {['All', 'PDF', 'XLSX', 'CSV'].map((format) => (
            <button
              key={format}
              className={`format-filter-btn ${activeFilter === format ? 'active' : ''}`}
              onClick={() => setActiveFilter(format)}
            >
              {format}
            </button>
          ))}
        </div>

        <div className="reports-search-box">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Search reports, matrices, keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && <X size={13} className="clear-btn" onClick={() => setSearchTerm('')} />}
        </div>
      </div>

      {/* Documents Table */}
      <div className="reports-table-container saas-card">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Document Name & Summary</th>
              <th>Category</th>
              <th>Format</th>
              <th>File Size</th>
              <th>Date Published</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-reports-cell">
                  <FileText size={24} className="empty-icon" />
                  <p>No documents found matching "{searchTerm}".</p>
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => (
                <tr key={report.id} className="report-row">
                  <td className="doc-main-cell">
                    <div className="doc-icon-wrap">{getTypeIcon(report.type)}</div>
                    <div className="doc-text">
                      <span className="doc-name">{report.name}</span>
                      <span className="doc-id-desc">{report.desc}</span>
                    </div>
                  </td>
                  <td>
                    <span className="category-pill">{report.category}</span>
                  </td>
                  <td>
                    <span className={`format-badge ${report.type.toLowerCase()}`}>
                      {report.type}
                    </span>
                  </td>
                  <td className="doc-meta-cell">{report.size}</td>
                  <td className="doc-meta-cell">{report.date}</td>
                  <td className="doc-actions-cell">
                    <button
                      className="btn-action-preview"
                      onClick={() => setPreviewReport(report)}
                      title="Quick Preview"
                    >
                      <Eye size={13} />
                      <span>Preview</span>
                    </button>
                    <button
                      className="btn-action-download"
                      onClick={() => handleDownload(report)}
                      title="Download Document"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Document Preview Modal */}
      {previewReport && (
        <div className="modal-backdrop" onClick={() => setPreviewReport(null)}>
          <div className="detail-modal saas-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-box">
                <div className="modal-icon-badge">
                  {getTypeIcon(previewReport.type)}
                </div>
                <div>
                  <div className="modal-id-row">
                    <span className="modal-id">{previewReport.id}</span>
                    <span className={`format-badge ${previewReport.type.toLowerCase()}`}>
                      {previewReport.type}
                    </span>
                  </div>
                  <h3 className="modal-title">{previewReport.name}</h3>
                  <span className="modal-subtitle">{previewReport.category}</span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setPreviewReport(null)}
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-grid">
              <div className="modal-metric-card">
                <span className="mm-label">Document Size</span>
                <span className="mm-val">{previewReport.size}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Publication Date</span>
                <span className="mm-val">{previewReport.date}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Lead Author</span>
                <span className="mm-val font-semibold">{previewReport.author}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Clearance</span>
                <span className="mm-val text-green">Official SIH 2026</span>
              </div>
            </div>

            <div className="dossier-narrative-box">
              <h4 className="dossier-section-title">Executive Abstract</h4>
              <p className="dossier-narrative-text">{previewReport.desc}</p>
            </div>

            <div className="dossier-evidence-box">
              <h4 className="dossier-section-title">Verified Data Assets Included</h4>
              <ul className="dossier-evidence-list">
                <li>• Calibrated Sentinel-2 Band Ratios (SWIR-2 / NIR) for manganese detection</li>
                <li>• Gravity Bouguer anomaly residual separation profiles</li>
                <li>• Production run-rate projections benchmarked against Indian ferroalloy demand</li>
              </ul>
            </div>

            <div className="modal-footer-actions">
              <button className="btn-secondary" onClick={() => setPreviewReport(null)}>
                Close Preview
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  handleDownload(previewReport)
                  setPreviewReport(null)
                }}
              >
                <Download size={14} />
                <span>Download {previewReport.type}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}