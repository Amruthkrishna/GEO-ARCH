import { FileText, Download, FileSpreadsheet, FileBarChart, Check } from 'lucide-react'
import './Dashboard.css'

export default function Reports() {
  const reportsList = [
    { name: 'Manganese Prospectivity Regional Assessment Q3 2026', type: 'PDF', size: '14.2 MB', date: 'Aug 28, 2026' },
    { name: 'Madhya Pradesh & Maharashtra Resource Estimation Matrix', type: 'XLSX', size: '4.8 MB', date: 'Aug 20, 2026' },
    { name: '2024-2034 Supply-Demand Gap Analysis & AI Forecast', type: 'PDF', size: '8.9 MB', date: 'Aug 14, 2026' },
    { name: 'Balaghat Cluster Core Specimen Spectroscopy Brief', type: 'PDF', size: '21.5 MB', date: 'Aug 04, 2026' },
  ]

  return (
    <div className="dashboard">
      <div className="welcome-left">
        <h1 className="welcome-title">Exploration & Production Reports</h1>
        <p className="welcome-sub">Download verified geological reports, mineral forecasts, and technical matrices.</p>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px' }}>Report Name</th>
              <th style={{ padding: '10px 12px' }}>Format</th>
              <th style={{ padding: '10px 12px' }}>File Size</th>
              <th style={{ padding: '10px 12px' }}>Date Published</th>
              <th style={{ padding: '10px 12px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {reportsList.map((r, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '14px 12px', color: '#fff', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={16} color="#00e5ff" />
                  <span>{r.name}</span>
                </td>
                <td style={{ padding: '14px 12px', color: 'rgba(255,255,255,0.6)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', fontSize: '11px' }}>{r.type}</span>
                </td>
                <td style={{ padding: '14px 12px', color: 'rgba(255,255,255,0.6)' }}>{r.size}</td>
                <td style={{ padding: '14px 12px', color: 'rgba(255,255,255,0.6)' }}>{r.date}</td>
                <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                  <button
                    onClick={() => alert(`Downloading ${r.name}...`)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '7px', background: 'rgba(0,229,255,0.12)', border: '1px solid rgba(0,229,255,0.3)', color: '#00e5ff', fontSize: '12px', cursor: 'pointer' }}
                  >
                    <Download size={13} />
                    <span>Download</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}