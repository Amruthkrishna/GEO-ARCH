import { useState, useEffect } from 'react'
import './ProspectivityMap.css'

export default function ProspectivityMap() {
  const [district, setDistrict] = useState('All')
  const [htmlContent, setHtmlContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
        setError('Failed to load heatmap from Module 1 API backend')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadHeatmap()
  }, [district])

  return (
    <div className="map-section glass-card">
      {/* Header */}
      <div className="map-header">
        <div className="map-title-row">
          <span className="map-title">Manganese Ore Prospectivity Heatmap (Module 1 AI Model)</span>
          <span className="map-info-icon" title="Interactive Folium heatmap generated from Sentinel-2, Landsat & SAR ML predictions">ℹ</span>
        </div>
        <div className="map-controls">
          <select 
            className="map-ctrl-btn" 
            value={district} 
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="All">All Districts (MP & MH)</option>
            <option value="Balaghat">Balaghat District</option>
            <option value="Bhandara">Bhandara District</option>
            <option value="Chhindwara">Chhindwara District</option>
            <option value="Nagpur">Nagpur District</option>
          </select>
          <button className="map-ctrl-btn" onClick={loadHeatmap}>
            ↻ Reload Heatmap
          </button>
        </div>
      </div>

      {/* Map Body displaying the Module 1 Generated Heatmap HTML via srcDoc */}
      <div className="map-body" style={{ height: '520px', width: '100%', position: 'relative', background: '#1a2035' }}>
        {loading ? (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#00e5ff', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
            <span className="live-dot" style={{ marginRight: '10px' }} />
            Loading Module 1 Prospectivity Heatmap...
          </div>
        ) : error ? (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#ef4444', fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>
            ⚠️ {error}
          </div>
        ) : (
          <iframe
            srcDoc={htmlContent}
            title="Module 1 Prospectivity Heatmap"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              borderRadius: '0 0 12px 12px',
              background: '#1a2035'
            }}
          />
        )}
      </div>
    </div>
  )
}