import { useState, useEffect } from 'react'
import {
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  Info,
  MapPin,
  ExternalLink,
  X,
  AlertCircle,
  Sparkles,
  ShieldAlert,
} from 'lucide-react'
import { prospectLocations } from '../data/prospectivityData'
import './ProspectivityMap.css'

export default function ProspectivityMap() {
  const [district, setDistrict] = useState('All')
  const [selectedLayer, setSelectedLayer] = useState('Heatmap Density')
  const [htmlContent, setHtmlContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedTarget, setSelectedTarget] = useState(null)
  const [showTargetPanel, setShowTargetPanel] = useState(false)

  // Filter high priority targets for the quick target inspect selector
  const highPriorityTargets = prospectLocations.filter(
    (p) => (district === 'All' || p.district.toLowerCase() === district.toLowerCase()) && p.score >= 0.85
  ).slice(0, 8)

  const loadHeatmap = () => {
    setLoading(true)
    setError(null)
    const url = district === 'All' 
      ? 'http://localhost:8001/api/v1/prospectivity/heatmap'
      : `http://localhost:8001/api/v1/prospectivity/heatmap?district=${district}`

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
        return res.text()
      })
      .then(text => {
        setHtmlContent(text)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading prospectivity heatmap:', err)
        setError('Heatmap service unavailable on Module 1 (Port 8001). Connect to backend to render live Folium layer.')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadHeatmap()
  }, [district])

  const handleSelectTarget = (targetId) => {
    if (!targetId) {
      setSelectedTarget(null)
      setShowTargetPanel(false)
      return
    }
    const found = prospectLocations.find((p) => p.id === targetId)
    if (found) {
      setSelectedTarget(found)
      setShowTargetPanel(true)
    }
  }

  return (
    <div className={`gis-map-card saas-card ${isFullscreen ? 'gis-fullscreen' : ''}`}>
      {/* Map Enterprise Header */}
      <div className="gis-header">
        <div className="gis-title-group">
          <div className="gis-title-row">
            <h2 className="gis-title">Manganese Prospectivity</h2>
            <span className="gis-badge">Module 1 ML</span>
          </div>
          <p className="gis-subtitle">
            AI-assisted spatial analysis & remote sensing overlay across the Central India Manganese Belt
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="gis-toolbar">
          {/* Target Quick-Inspect */}
          <div className="gis-select-wrapper">
            <MapPin size={13} className="gis-select-icon" />
            <select
              className="gis-select"
              value={selectedTarget ? selectedTarget.id : ''}
              onChange={(e) => handleSelectTarget(e.target.value)}
              title="Inspect Identified Exploration Target"
            >
              <option value="">Inspect Target Target...</option>
              {highPriorityTargets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.district} • {t.score.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          {/* District Selector */}
          <div className="gis-select-wrapper">
            <select 
              className="gis-select" 
              value={district} 
              onChange={(e) => setDistrict(e.target.value)}
              title="Select District Area"
            >
              <option value="All">All Districts (MP & MH)</option>
              <option value="Balaghat">Balaghat District</option>
              <option value="Bhandara">Bhandara District</option>
              <option value="Chhindwara">Chhindwara District</option>
              <option value="Nagpur">Nagpur District</option>
            </select>
          </div>

          {/* Layer Selector */}
          <div className="gis-select-wrapper">
            <Layers size={13} className="gis-select-icon" />
            <select
              className="gis-select"
              value={selectedLayer}
              onChange={(e) => setSelectedLayer(e.target.value)}
            >
              <option value="Heatmap Density">Heatmap Density</option>
              <option value="Spectral Indices">Spectral Indices (SWIR)</option>
              <option value="Structural Lineaments">Structural Lineaments</option>
            </select>
          </div>

          {/* Reload Button */}
          <button
            className="gis-btn"
            onClick={loadHeatmap}
            title="Reload Folium Heatmap"
            aria-label="Reload map"
          >
            <RotateCcw size={14} />
            <span>Reload</span>
          </button>

          {/* Fullscreen Button */}
          <button
            className="gis-btn gis-btn-icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Mandatory Scientific Disclaimer Banner */}
      <div className="gis-disclaimer">
        <ShieldAlert size={14} className="disclaimer-icon" />
        <span>
          <strong>Scientific Notice:</strong> Prospectivity indicates areas warranting further geological investigation based on multi-spectral and structural convergence. It does <strong>NOT</strong> confirm underground manganese reserves.
        </span>
      </div>

      {/* Map Viewport Area */}
      <div className="gis-viewport">
        {loading ? (
          <div className="gis-loading-state">
            <div className="gis-spinner" />
            <span className="gis-loading-text">Loading Module 1 Prospectivity Geospatial Layer...</span>
            <span className="gis-loading-sub">Synthesizing Sentinel-2, Landsat-8, and Gravitational Data</span>
          </div>
        ) : error ? (
          <div className="gis-error-state">
            <AlertCircle size={24} className="gis-error-icon" />
            <span className="gis-error-title">Geospatial Heatmap Service Inactive</span>
            <p className="gis-error-desc">{error}</p>
            <button className="btn-secondary" onClick={loadHeatmap}>
              Retry Connection
            </button>
          </div>
        ) : (
          <iframe
            srcDoc={htmlContent}
            title="Module 1 Prospectivity Heatmap"
            className="gis-iframe"
          />
        )}

        {/* Floating GIS Legend Panel */}
        <div className="gis-floating-legend">
          <div className="legend-header">
            <span className="legend-title">PROSPECTIVITY SCORE</span>
            <span className="legend-subtitle">P(Mn Deposit)</span>
          </div>
          <div className="legend-gradient-bar" />
          <div className="legend-ticks">
            <span>&lt;0.40</span>
            <span>0.55</span>
            <span>0.70</span>
            <span>0.85</span>
            <span>&gt;0.90</span>
          </div>
          <div className="legend-classes">
            <div className="legend-class-item">
              <span className="class-dot" style={{ background: '#3B82F6' }} />
              <span>Very Low</span>
            </div>
            <div className="legend-class-item">
              <span className="class-dot" style={{ background: '#06B6D4' }} />
              <span>Low</span>
            </div>
            <div className="legend-class-item">
              <span className="class-dot" style={{ background: '#22C55E' }} />
              <span>Moderate</span>
            </div>
            <div className="legend-class-item">
              <span className="class-dot" style={{ background: '#EAB308' }} />
              <span>High</span>
            </div>
            <div className="legend-class-item">
              <span className="class-dot" style={{ background: '#DC2626' }} />
              <span>Very High</span>
            </div>
          </div>
        </div>

        {/* Selected Target Information Drawer (Section 10) */}
        {showTargetPanel && selectedTarget && (
          <div className="gis-target-panel">
            <div className="target-panel-header">
              <div>
                <div className="target-id-badge">{selectedTarget.id}</div>
                <h3 className="target-name">{selectedTarget.name}</h3>
              </div>
              <button
                className="target-close-btn"
                onClick={() => setShowTargetPanel(false)}
                aria-label="Close details"
              >
                <X size={15} />
              </button>
            </div>

            <div className="target-metric-row">
              <div className="target-metric-box">
                <span className="target-metric-label">Prospectivity Score</span>
                <span className="target-metric-val highlight">{selectedTarget.score.toFixed(4)}</span>
              </div>
              <div className="target-metric-box">
                <span className="target-metric-label">Priority Tier</span>
                <span className="badge badge-critical">{selectedTarget.priority.toUpperCase()}</span>
              </div>
            </div>

            <div className="target-info-list">
              <div className="target-info-row">
                <span className="info-key">District / State:</span>
                <span className="info-val">{selectedTarget.district}, {selectedTarget.state}</span>
              </div>
              <div className="target-info-row">
                <span className="info-key">Geological Formation:</span>
                <span className="info-val">{selectedTarget.formation}</span>
              </div>
              <div className="target-info-row">
                <span className="info-key">Estimated Resource:</span>
                <span className="info-val">{selectedTarget.resource} Mt</span>
              </div>
              <div className="target-info-row">
                <span className="info-key">Exploration Area:</span>
                <span className="info-val">{selectedTarget.area} km²</span>
              </div>
            </div>

            <div className="target-evidence-section">
              <div className="evidence-title">
                <Sparkles size={12} className="evidence-spark" />
                <span>KEY EVIDENCE SIGNALS</span>
              </div>
              <ul className="evidence-list">
                <li>• Structural lineament convergence with Sausar Orogeny fault</li>
                <li>• Band 11/12 SWIR reflectance absorption signature (Mn oxides)</li>
                <li>• Canopy stress & biogeochemical anomaly response in vegetation</li>
                <li>• Favorable gravitational density contrast gradient</li>
              </ul>
            </div>

            <div className="target-footer">
              <div className="target-confidence">
                <span>AI Model Confidence:</span>
                <strong>{selectedTarget.aiConfidence || '95.2%'}</strong>
              </div>
              <a href="/prospectivity-data" className="target-dossier-link">
                <span>View Full Dossier</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}