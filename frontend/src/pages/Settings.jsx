import { Sliders, Bell, Shield, Database, Save } from 'lucide-react'
import './Dashboard.css'

export default function Settings() {
  return (
    <div className="dashboard">
      <div className="welcome-left">
        <h1 className="welcome-title">Platform Settings</h1>
        <p className="welcome-sub">Configure platform thresholds, alert triggers, and model parameters.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={18} color="#00e5ff" />
            <h3 style={{ fontSize: '15px', color: '#fff', fontWeight: 600 }}>Prospectivity Scoring Model</h3>
          </div>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Adjust weighting factors for multi-spectral band absorption vs geological fault line density.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: '4px' }}>Spectral Absorption Weight (0.0 - 1.0)</label>
              <input type="range" min="0" max="100" defaultValue="70" style={{ width: '100%', accentColor: '#00e5ff' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: '4px' }}>Gravity Anomaly Weight (0.0 - 1.0)</label>
              <input type="range" min="0" max="100" defaultValue="85" style={{ width: '100%', accentColor: '#00ffc8' }} />
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={18} color="#f59e0b" />
            <h3 style={{ fontSize: '15px', color: '#fff', fontWeight: 600 }}>Supply Shortfall Alerts</h3>
          </div>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Set proactive triggers when forecasted regional shortfall exceeds safe buffer limits.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: '#00e5ff' }} />
              <span>Email alert when projected 12-mo gap &gt; 100,000 tonnes</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: '#00e5ff' }} />
              <span>Push notification on newly identified High Priority prospect</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}