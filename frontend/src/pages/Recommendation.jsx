import { useState } from 'react'
import {
  Sparkles,
  ArrowRight,
  Compass,
  AlertTriangle,
  Layers,
  CheckCircle2,
  X,
  MapPin,
  Target,
  FileCheck,
  TrendingUp,
} from 'lucide-react'
import './Recommendation.css'

const recommendations = [
  {
    id: 1,
    category: 'EXPLORATION PRIORITY',
    title: 'Prioritize Core Drilling in Balaghat North Cluster',
    tag: 'Immediate Action',
    tagType: 'critical',
    impact: 'High Impact',
    desc: 'Satellite spectroscopic data and gravitational anomaly signatures identify high manganese grade (48-52% Mn) potential across 125.4 km². Recommend allocating immediate exploration budget to verify deep bed continuity.',
    region: 'Balaghat District, Madhya Pradesh',
    score: '0.92',
    confidence: '95.4%',
    formation: 'Sausar Group - Lohangi Formation',
    estimatedResource: '13.5 Mt',
    evidence: [
      'Pronounced SWIR absorption band at 2.20 µm corresponding to pure pyrolusite',
      'Structural fault line intersection indicating hydrothermal vein trapping',
      'Bouguer positive gravity anomaly confirming dense subsurface body',
    ],
    recommendedTimeline: 'Q4 2026 - Q1 2027',
  },
  {
    id: 2,
    category: 'STRATEGIC EVALUATION',
    title: 'Initiate 3D Geoelectrical Profiling in Chichpahra',
    tag: 'Strategic',
    tagType: 'info',
    impact: 'Medium-High Impact',
    desc: 'Sausar Group manganese-bearing formation detected under 15m alluvial cover. AI model suggests 3.1 Mt estimated reserve with 91% confidence. Requires electrical resistivity tomography before drill mobilization.',
    region: 'Chhindwara District, Madhya Pradesh',
    score: '0.87',
    confidence: '91.2%',
    formation: 'Bhandara Group - Phyllite & Quartzite Belt',
    estimatedResource: '3.1 Mt',
    evidence: [
      'Subsurface magnetic susceptibility anomaly aligned with regional strikes',
      'Alluvial masking successfully decoupled using SAR multi-temporal radar indices',
      'Neighboring borehole logs corroborate stratiform manganese beds',
    ],
    recommendedTimeline: 'Q1 2027',
  },
  {
    id: 3,
    category: 'OPERATIONAL OPTIMIZATION',
    title: 'Fast-Track Mine Life Extension Feasibility in Bhandara',
    tag: 'Optimization',
    tagType: 'success',
    impact: 'Medium Impact',
    desc: 'Existing concessions exhibit deeper bedded deposits extending below current open-pit limits. Recommend transition study to underground shaft mining to bridge the 2030 regional shortfall.',
    region: 'Bhandara District, Maharashtra',
    score: '0.76',
    confidence: '88.6%',
    formation: 'Mansar Formation - Gondite Belt',
    estimatedResource: '1.9 Mt',
    evidence: [
      'Geostatistical kriging confirms ore body downdip plunge beyond 180m RL',
      'Reduces projected regional shortfall by ~35,000 tonnes/year post-2028',
      'Utilizes existing surface processing and railhead logistics infrastructure',
    ],
    recommendedTimeline: 'Immediate (Feasibility Phase)',
  },
]

export default function Recommendation() {
  const [selectedRec, setSelectedRec] = useState(null)

  return (
    <div className="recommendation-page">
      {/* Header */}
      <div className="rec-header-row">
        <div className="header-text-block">
          <div className="rec-tag-row">
            <span className="rec-tag">AI Decision Support</span>
            <span className="rec-subtag">Synthesized Exploration & Operations Intelligence</span>
          </div>
          <h1 className="rec-page-title">AI Recommendations</h1>
          <p className="rec-page-sub">
            Actionable exploration and operational recommendations synthesized from satellite spectroscopic models and production shortfall diagnostics.
          </p>
        </div>

        <div className="rec-meta-summary saas-card">
          <Sparkles size={16} className="sparkle-icon" />
          <div className="meta-summary-text">
            <span className="meta-summary-title">3 Strategic Actions Generated</span>
            <span className="meta-summary-sub">Autonomous synthesis from Module 1 & 2</span>
          </div>
        </div>
      </div>

      {/* Decision Cards List */}
      <div className="rec-cards-list">
        {recommendations.map((rec) => {
          let accentBorderClass = 'border-info'
          if (rec.tagType === 'critical') accentBorderClass = 'border-critical'
          if (rec.tagType === 'success') accentBorderClass = 'border-success'

          return (
            <div key={rec.id} className={`rec-decision-card saas-card ${accentBorderClass}`}>
              <div className="rec-card-top">
                <div className="rec-category-row">
                  <span className="rec-category-label">{rec.category}</span>
                  <span className="rec-dot">•</span>
                  <span className="rec-region-label">
                    <MapPin size={11} className="inline-icon" />
                    <span>{rec.region}</span>
                  </span>
                </div>
                <span className={`badge badge-${rec.tagType}`}>{rec.tag}</span>
              </div>

              <div className="rec-card-middle">
                <div className="rec-title-block">
                  <h3 className="rec-title">{rec.title}</h3>
                  <p className="rec-desc">{rec.desc}</p>
                </div>

                <div className="rec-score-box">
                  <span className="score-box-label">Target Score</span>
                  <div className="score-box-val">{rec.score}</div>
                  <span className="score-box-sub">P(High Ore Grade)</span>
                </div>
              </div>

              {/* Supporting Evidence Chips */}
              <div className="rec-evidence-chips">
                <span className="evidence-chip-label">Key Evidence:</span>
                {rec.evidence.slice(0, 2).map((ev, i) => (
                  <span key={i} className="evidence-chip">
                    <CheckCircle2 size={11} className="chip-check" />
                    <span>{ev.split(' ').slice(0, 5).join(' ')}...</span>
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="rec-card-footer">
                <div className="rec-footer-meta">
                  <span>Impact: <strong>{rec.impact}</strong></span>
                  <span className="meta-sep">•</span>
                  <span>Timeline: <strong>{rec.recommendedTimeline}</strong></span>
                </div>

                <button
                  className="btn-view-dossier"
                  onClick={() => setSelectedRec(rec)}
                  title="Inspect AI recommendation dossier"
                >
                  <span>View Full Dossier</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Full Dossier Modal */}
      {selectedRec && (
        <div className="modal-backdrop" onClick={() => setSelectedRec(null)}>
          <div className="detail-modal saas-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-box">
                <div className="modal-icon-badge">
                  <Sparkles size={18} />
                </div>
                <div>
                  <div className="modal-id-row">
                    <span className="modal-id">{selectedRec.category}</span>
                    <span className={`badge badge-${selectedRec.tagType}`}>{selectedRec.tag}</span>
                  </div>
                  <h3 className="modal-title">{selectedRec.title}</h3>
                  <span className="modal-subtitle">{selectedRec.region}</span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setSelectedRec(null)}
                aria-label="Close dossier"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-grid">
              <div className="modal-metric-card">
                <span className="mm-label">Target Score</span>
                <span className="mm-val text-green">{selectedRec.score}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">AI Confidence</span>
                <span className="mm-val">{selectedRec.confidence}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Estimated Resource</span>
                <span className="mm-val">{selectedRec.estimatedResource}</span>
              </div>
              <div className="modal-metric-card">
                <span className="mm-label">Projected Impact</span>
                <span className="mm-val font-semibold">{selectedRec.impact}</span>
              </div>
            </div>

            <div className="dossier-narrative-box">
              <h4 className="dossier-section-title">Why This Recommendation Exists</h4>
              <p className="dossier-narrative-text">{selectedRec.desc}</p>
            </div>

            <div className="dossier-evidence-box">
              <h4 className="dossier-section-title">Supporting Geological & Space Evidence</h4>
              <ul className="dossier-evidence-list">
                {selectedRec.evidence.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="modal-details-list">
              <div className="modal-detail-row">
                <span className="md-key">Geological Formation:</span>
                <span className="md-val">{selectedRec.formation}</span>
              </div>
              <div className="modal-detail-row">
                <span className="md-key">Execution Window:</span>
                <span className="md-val font-semibold">{selectedRec.recommendedTimeline}</span>
              </div>
            </div>

            <div className="modal-footer-actions">
              <button className="btn-secondary" onClick={() => setSelectedRec(null)}>
                Dismiss
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  alert(`Exporting official decision brief for ${selectedRec.title}...`)
                  setSelectedRec(null)
                }}
              >
                <FileCheck size={14} />
                <span>Export Executive Brief</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}