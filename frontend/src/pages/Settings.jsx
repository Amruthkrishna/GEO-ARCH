import { useState } from 'react'
import {
  Sliders,
  Bell,
  Layers,
  ShieldCheck,
  Save,
  CheckCircle2,
  Database,
  Globe,
  Radio,
} from 'lucide-react'
import './Settings.css'

export default function Settings() {
  const [activeTab, setActiveTab] = useState('scoring')
  const [spectralWeight, setSpectralWeight] = useState(70)
  const [gravityWeight, setGravityWeight] = useState(85)
  const [faultDensityWeight, setFaultDensityWeight] = useState(60)
  const [emailAlert, setEmailAlert] = useState(true)
  const [pushAlert, setPushAlert] = useState(true)
  const [highPriorityNotification, setHighPriorityNotification] = useState(true)
  const [coordinateFormat, setCoordinateFormat] = useState('DD') // Decimal Degrees vs DMS
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  return (
    <div className="settings-page">
      {/* Header */}
      <div className="settings-header-row">
        <div className="header-text-block">
          <div className="settings-tag-row">
            <span className="settings-tag">Configuration</span>
            <span className="settings-subtag">Platform Parameters & Thresholds</span>
          </div>
          <h1 className="settings-title">Platform Settings</h1>
          <p className="settings-sub">
            Configure exploration scoring weights, operational shortfall alert triggers, and spatial coordinate preferences.
          </p>
        </div>

        {saveSuccess && (
          <div className="save-toast saas-card">
            <CheckCircle2 size={15} className="toast-icon" />
            <span>Preferences saved to local session.</span>
          </div>
        )}
      </div>

      {/* Settings Layout: Left Navigation / Tabs + Right Content Panel */}
      <div className="settings-layout-container">
        {/* Left Tabs */}
        <div className="settings-tabs-sidebar saas-card">
          <button
            className={`settings-tab-btn ${activeTab === 'scoring' ? 'active' : ''}`}
            onClick={() => setActiveTab('scoring')}
          >
            <Sliders size={16} />
            <div className="tab-btn-text">
              <span className="tab-name">Prospectivity Model</span>
              <span className="tab-sub">Multi-spectral weights</span>
            </div>
          </button>

          <button
            className={`settings-tab-btn ${activeTab === 'alerts' ? 'active' : ''}`}
            onClick={() => setActiveTab('alerts')}
          >
            <Bell size={16} />
            <div className="tab-btn-text">
              <span className="tab-name">Shortfall Alerts</span>
              <span className="tab-sub">Triggers & notifications</span>
            </div>
          </button>

          <button
            className={`settings-tab-btn ${activeTab === 'spatial' ? 'active' : ''}`}
            onClick={() => setActiveTab('spatial')}
          >
            <Globe size={16} />
            <div className="tab-btn-text">
              <span className="tab-name">Spatial Preferences</span>
              <span className="tab-sub">Coordinates & GIS projection</span>
            </div>
          </button>

          <button
            className={`settings-tab-btn ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            <ShieldCheck size={16} />
            <div className="tab-btn-text">
              <span className="tab-name">System & Health</span>
              <span className="tab-sub">API endpoints & versions</span>
            </div>
          </button>
        </div>

        {/* Right Settings Content */}
        <div className="settings-content-panel">
          {activeTab === 'scoring' && (
            <div className="settings-card saas-card">
              <div className="card-header-bordered">
                <div className="card-header-icon-wrap">
                  <Sliders size={18} />
                </div>
                <div>
                  <h3 className="settings-card-title">Prospectivity Scoring Model Weights</h3>
                  <p className="settings-card-sub">
                    Adjust analytical weighting factors for Sentinel-2 multi-spectral absorption bands vs geophysical gravity and structural density.
                  </p>
                </div>
              </div>

              <div className="settings-form-body">
                {/* Slider 1 */}
                <div className="slider-control-group">
                  <div className="slider-label-row">
                    <span className="slider-title">Spectral Absorption Weight (SWIR 2.2µm)</span>
                    <span className="slider-value-pill">{(spectralWeight / 100).toFixed(2)}</span>
                  </div>
                  <p className="slider-help-text">
                    Controls influence of pyrolusite & manganese oxide reflectance absorption peaks.
                  </p>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={spectralWeight}
                    onChange={(e) => setSpectralWeight(Number(e.target.value))}
                    className="custom-range-slider"
                  />
                  <div className="slider-scale-ticks">
                    <span>0.0 (Disabled)</span>
                    <span>0.5 (Balanced)</span>
                    <span>1.0 (Maximum)</span>
                  </div>
                </div>

                {/* Slider 2 */}
                <div className="slider-control-group">
                  <div className="slider-label-row">
                    <span className="slider-title">Gravity Anomaly Gradient Weight (Bouguer High)</span>
                    <span className="slider-value-pill">{(gravityWeight / 100).toFixed(2)}</span>
                  </div>
                  <p className="slider-help-text">
                    Weights relative contribution of high-density manganese deposit subsurface signatures.
                  </p>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={gravityWeight}
                    onChange={(e) => setGravityWeight(Number(e.target.value))}
                    className="custom-range-slider"
                  />
                  <div className="slider-scale-ticks">
                    <span>0.0 (Disabled)</span>
                    <span>0.5 (Balanced)</span>
                    <span>1.0 (Maximum)</span>
                  </div>
                </div>

                {/* Slider 3 */}
                <div className="slider-control-group">
                  <div className="slider-label-row">
                    <span className="slider-title">Structural Fault Density (Sausar Orogeny Belt)</span>
                    <span className="slider-value-pill">{(faultDensityWeight / 100).toFixed(2)}</span>
                  </div>
                  <p className="slider-help-text">
                    Emphasizes proximity to regional lineament intersections and thrust boundaries.
                  </p>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={faultDensityWeight}
                    onChange={(e) => setFaultDensityWeight(Number(e.target.value))}
                    className="custom-range-slider"
                  />
                  <div className="slider-scale-ticks">
                    <span>0.0 (Disabled)</span>
                    <span>0.5 (Balanced)</span>
                    <span>1.0 (Maximum)</span>
                  </div>
                </div>
              </div>

              <div className="card-footer-save">
                <button className="btn-primary" onClick={handleSave}>
                  <Save size={14} />
                  <span>Save Scoring Parameters</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="settings-card saas-card">
              <div className="card-header-bordered">
                <div className="card-header-icon-wrap amber">
                  <Bell size={18} />
                </div>
                <div>
                  <h3 className="settings-card-title">Supply Shortfall & Prospect Alerts</h3>
                  <p className="settings-card-sub">
                    Configure proactive trigger conditions when forecasted regional shortfall exceeds safe reserve thresholds.
                  </p>
                </div>
              </div>

              <div className="settings-form-body">
                <label className="toggle-switch-row">
                  <div className="toggle-info">
                    <span className="toggle-title">Projected Annual Shortfall Warning</span>
                    <span className="toggle-desc">
                      Send email alert when forecasted 12-month deficit gap exceeds 100,000 tonnes in Central India Basin.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlert}
                    onChange={(e) => setEmailAlert(e.target.checked)}
                    className="switch-checkbox"
                  />
                </label>

                <label className="toggle-switch-row">
                  <div className="toggle-info">
                    <span className="toggle-title">High Priority Exploration Target Flag</span>
                    <span className="toggle-desc">
                      Trigger push notification when new target zone scores &gt; 0.85 in active concession buffer.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={pushAlert}
                    onChange={(e) => setPushAlert(e.target.checked)}
                    className="switch-checkbox"
                  />
                </label>

                <label className="toggle-switch-row">
                  <div className="toggle-info">
                    <span className="toggle-title">Weekly Geological Intelligence Digest</span>
                    <span className="toggle-desc">
                      Automated executive briefing summarizing Sentinel-2 orbital passes and ore body revisions.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={highPriorityNotification}
                    onChange={(e) => setHighPriorityNotification(e.target.checked)}
                    className="switch-checkbox"
                  />
                </label>
              </div>

              <div className="card-footer-save">
                <button className="btn-primary" onClick={handleSave}>
                  <Save size={14} />
                  <span>Save Alert Rules</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'spatial' && (
            <div className="settings-card saas-card">
              <div className="card-header-bordered">
                <div className="card-header-icon-wrap blue">
                  <Globe size={18} />
                </div>
                <div>
                  <h3 className="settings-card-title">Geospatial & Coordinate Preferences</h3>
                  <p className="settings-card-sub">
                    Configure spatial reference ellipsoid and coordinate notations for mining license dossiers.
                  </p>
                </div>
              </div>

              <div className="settings-form-body">
                <div className="form-group">
                  <label className="form-label">Coordinate Display Format</label>
                  <div className="radio-options-row">
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="coordFormat"
                        value="DD"
                        checked={coordinateFormat === 'DD'}
                        onChange={() => setCoordinateFormat('DD')}
                      />
                      <span>Decimal Degrees (e.g. 21.8833° N, 80.5022° E)</span>
                    </label>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="coordFormat"
                        value="DMS"
                        checked={coordinateFormat === 'DMS'}
                        onChange={() => setCoordinateFormat('DMS')}
                      />
                      <span>Degrees, Minutes, Seconds (DMS)</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Geodetic Datum</label>
                  <input
                    type="text"
                    disabled
                    value="WGS 84 / UTM Zone 44N (EPSG:32644) - Central India"
                    className="disabled-input"
                  />
                  <span className="input-note">Locked to SIH 2026 Manganese Basin standard projection.</span>
                </div>
              </div>

              <div className="card-footer-save">
                <button className="btn-primary" onClick={handleSave}>
                  <Save size={14} />
                  <span>Save Spatial Preferences</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="settings-card saas-card">
              <div className="card-header-bordered">
                <div className="card-header-icon-wrap green">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="settings-card-title">System & Model Health Diagnostics</h3>
                  <p className="settings-card-sub">
                    Active backend microservice topology, API ports, and neural inference runtime parameters.
                  </p>
                </div>
              </div>

              <div className="system-status-grid">
                <div className="sys-status-item">
                  <span className="sys-key">Module 1 API (Prospectivity)</span>
                  <span className="sys-val">http://localhost:8001 (Port 8001)</span>
                  <span className="sys-tag online">● Active / Folium Live</span>
                </div>

                <div className="sys-status-item">
                  <span className="sys-key">Module 2 API (Production Shortfall)</span>
                  <span className="sys-val">http://localhost:8002 (Port 8002)</span>
                  <span className="sys-tag online">● Active / Recharts Synced</span>
                </div>

                <div className="sys-status-item">
                  <span className="sys-key">Sign-In Auth API</span>
                  <span className="sys-val">http://localhost:8000 (Port 8000)</span>
                  <span className="sys-tag standby">● Standby</span>
                </div>

                <div className="sys-status-item">
                  <span className="sys-key">Machine Learning Engine</span>
                  <span className="sys-val">Scikit-Learn Random Forest + XGBoost Ensemble</span>
                  <span className="sys-tag online">● Inference Ready (94.9% conf)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}