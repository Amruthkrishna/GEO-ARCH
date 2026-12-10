import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, ArrowRight } from 'lucide-react'
import { prospectivityRegions as fallbackRegions } from '../data/mockData'
import './ProspectivityRegions.css'

export default function ProspectivityRegions() {
  const [regions, setRegions] = useState(fallbackRegions)

  useEffect(() => {
    fetch('http://localhost:8001/api/v1/prospectivity/summaries')
      .then(res => res.json())
      .then(data => {
        if (data && data.summaries) {
          const formatted = Object.entries(data.summaries).map(([district, stats], index) => {
            const score = stats.average_prospectivity || 0.75
            let badgeClass = 'badge-success'
            if (score >= 0.85) badgeClass = 'badge-critical'
            else if (score >= 0.70) badgeClass = 'badge-warning'
            else if (score >= 0.55) badgeClass = 'badge-info'

            return {
              rank: index + 1,
              region: `${district} District`,
              score: score,
              resource: `${(stats.total_cells * 0.01).toFixed(1)} Mt`,
              badgeClass,
            }
          })
          if (formatted.length > 0) setRegions(formatted)
        }
      })
      .catch(err => console.warn('Using fallback regions:', err))
  }, [])

  return (
    <div className="regions-card saas-card">
      <div className="regions-header">
        <div className="regions-title-row">
          <div className="regions-icon-wrap">
            <Compass size={16} />
          </div>
          <div>
            <h3 className="regions-title">Top District Summaries</h3>
            <span className="regions-sub">Central India Basin Ranking</span>
          </div>
        </div>
        <Link to="/prospectivity-data" className="regions-view-all">
          <span>View All</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="regions-table-container">
        <table className="regions-table">
          <thead>
            <tr>
              <th>#</th>
              <th>District Belt</th>
              <th style={{ textAlign: 'center' }}>Avg Score</th>
              <th style={{ textAlign: 'right' }}>Est. Resource</th>
            </tr>
          </thead>
          <tbody>
            {regions.map((row) => {
              const scoreNum = typeof row.score === 'number' ? row.score : parseFloat(row.score) || 0
              let scoreColor = '#16A34A'
              let scoreBg = '#F0FDF4'
              if (scoreNum >= 0.85) {
                scoreColor = '#DC2626'
                scoreBg = '#FEF2F2'
              } else if (scoreNum >= 0.70) {
                scoreColor = '#D97706'
                scoreBg = '#FFFBEB'
              } else if (scoreNum >= 0.55) {
                scoreColor = '#2563EB'
                scoreBg = '#EFF6FF'
              }

              return (
                <tr key={row.rank}>
                  <td className="rank-cell">{row.rank}</td>
                  <td className="region-cell">
                    <strong>{row.region}</strong>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span
                      className="region-score-badge"
                      style={{
                        backgroundColor: scoreBg,
                        color: scoreColor,
                        border: `1px solid ${scoreColor}33`,
                      }}
                    >
                      {scoreNum.toFixed(4)}
                    </span>
                  </td>
                  <td className="resource-cell">{row.resource}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
