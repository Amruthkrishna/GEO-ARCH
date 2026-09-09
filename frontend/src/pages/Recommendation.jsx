import { Lightbulb, Compass, CheckCircle, ArrowRight } from 'lucide-react'
import './Dashboard.css'

export default function Recommendation() {
  const recommendations = [
    {
      id: 1,
      title: 'Prioritize Core Drilling in Balaghat North Cluster',
      tag: 'Immediate Action',
      impact: 'High Impact',
      desc: 'Satellite spectroscopic data and gravitational anomaly signatures identify high manganese grade (48-52% Mn) potential across 125.4 km². Recommend allocating immediate exploration budget.',
      region: 'Balaghat District, MP',
      score: '0.92',
    },
    {
      id: 2,
      title: 'Initiate 3D Geoelectrical Profiling in Chichpahra',
      tag: 'Strategic',
      impact: 'Medium-High',
      desc: 'Sausar Group manganese-bearing formation detected under 15m alluvial cover. AI model suggests 3.1 Mt estimated reserve with 91% confidence.',
      region: 'Chhindwara District, MP',
      score: '0.87',
    },
    {
      id: 3,
      title: 'Fast-Track Mine Life Extension Feasibility in Bhandara',
      tag: 'Optimization',
      impact: 'Medium',
      desc: 'Existing concessions exhibit deeper bedded deposits. Recommend transition study to underground shaft mining to bridge the 2030 regional shortfall.',
      region: 'Bhandara District, MH',
      score: '0.76',
    },
  ]

  return (
    <div className="dashboard">
      <div className="welcome-left">
        <h1 className="welcome-title">AI Mineral Recommendations</h1>
        <p className="welcome-sub">Data-driven strategic recommendations synthesized from prospectivity and production models.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {recommendations.map(rec => (
          <div key={rec.id} className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(0,229,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00e5ff' }}>
                  <Lightbulb size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff' }}>{rec.title}</h3>
                  <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.45)' }}>{rec.region}</span>
                </div>
              </div>
              <span style={{ padding: '3px 10px', borderRadius: '12px', background: 'rgba(0,255,200,0.12)', color: '#00ffc8', fontSize: '11px', fontWeight: 600, border: '1px solid rgba(0,255,200,0.3)' }}>
                {rec.tag}
              </span>
            </div>
            <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>{rec.desc}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px' }}>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                Target Score: <strong style={{ color: '#00e5ff' }}>{rec.score}</strong>
              </span>
              <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: 'none', color: '#00e5ff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                <span>View Full Dossier</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}