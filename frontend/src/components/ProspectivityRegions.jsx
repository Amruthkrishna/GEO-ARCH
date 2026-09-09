import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { prospectivityRegions as fallbackRegions } from '../data/mockData'
import './ProspectivityRegions.css'

export default function ProspectivityRegions() {
  const [regions, setRegions] = useState(fallbackRegions)

  useEffect(() => {
    fetch('http://localhost:8001/api/v1/prospectivity/summaries')
      .then(res => res.json())
      .then(data => {
        if (data && data.summaries) {
          const formatted = Object.entries(data.summaries).map(([district, stats], index) => ({
            rank: index + 1,
            region: `${district} District`,
            score: stats.average_prospectivity || 0.75,
            resource: `${(stats.total_cells * 0.01).toFixed(1)} Mt`,
            color: stats.average_prospectivity > 0.6 ? '#8b5cf6' : '#3b82f6'
          }))
          if (formatted.length > 0) setRegions(formatted)
        }
      })
      .catch(err => console.warn('Using fallback regions:', err))
  }, [])

  return (
    <div className="regions-card glass-card">
      <div className="regions-header">
        <div className="regions-title-row">
          <Target size={17} color="#8b5cf6" />
          <span className="regions-title">Top District Prospectivity Summaries (Module 1)</span>
        </div>
        <a href="/prospectivity" className="view-all">View All →</a>
      </div>

      <table className="regions-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Region</th>
            <th>Avg Score</th>
            <th>Est. Area/Resource</th>
          </tr>
        </thead>
        <tbody>
          {regions.map(row => (
            <tr key={row.rank}>
              <td className="rank-cell">{row.rank}</td>
              <td className="region-cell">{row.region}</td>
              <td>
                <span
                  className="score-badge"
                  style={{
                    background: `${row.color}1a`,
                    color: row.color,
                    border: `1px solid ${row.color}55`,
                  }}
                >
                  {typeof row.score === 'number' ? row.score.toFixed(4) : row.score}
                </span>
              </td>
              <td className="resource-cell">{row.resource}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
