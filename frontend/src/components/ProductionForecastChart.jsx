import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { productionForecastData, forecastSummary } from '../data/mockData'
import { TrendingUp, BarChart2, ShieldCheck, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './ProductionForecastChart.css'

const fmtY = (v) => {
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`
  return v
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="forecast-chart-tooltip saas-card">
      <div className="tooltip-month">{label} 2026</div>
      {payload.map((p) => (
        <div key={p.name} className="tooltip-item">
          <span className="tooltip-dot" style={{ backgroundColor: p.color }} />
          <span className="tooltip-name">{p.name}:</span>
          <strong className="tooltip-val">
            {p.value ? p.value.toLocaleString() : 'N/A'} tonnes
          </strong>
        </div>
      ))}
    </div>
  )
}

export default function ProductionForecastChart() {
  return (
    <div className="forecast-section">
      <div className="forecast-chart-card saas-card">
        <div className="forecast-header">
          <div className="forecast-title-row">
            <div className="forecast-icon-wrap">
              <BarChart2 size={16} />
            </div>
            <div>
              <h3 className="forecast-title">Production Trajectory & Forecast</h3>
              <span className="forecast-sub">Central India Operational Run-Rate vs AI Projections</span>
            </div>
          </div>
          <div className="forecast-legend-row">
            <div className="leg-item">
              <span className="leg-line actual" />
              <span>Actual Production</span>
            </div>
            <div className="leg-item">
              <span className="leg-line forecast" />
              <span>AI Forecast</span>
            </div>
            <Link to="/production-forecast" className="forecast-more-link" title="Full operational model">
              <span>Full Analytics</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={210}>
            <ComposedChart
              data={productionForecastData}
              margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="actualAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="forecastAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#6B7280', fontSize: 11 }}
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={fmtY}
                tick={{ fill: '#6B7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                x="Jul"
                stroke="#94A3B8"
                strokeDasharray="4 4"
                label={{
                  value: 'Forecast Start →',
                  fill: '#6B7280',
                  fontSize: 10,
                  position: 'insideTopRight',
                  dx: 6,
                }}
              />
              <Area
                type="monotone"
                dataKey="actual"
                stroke="#0F766E"
                strokeWidth={2.2}
                fill="url(#actualAreaGrad)"
                dot={{ r: 3, fill: '#0F766E', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                name="Actual"
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#2563EB"
                strokeWidth={2.2}
                strokeDasharray="6 3"
                dot={{ r: 3, fill: '#2563EB', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                name="AI Forecast"
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="forecast-summary-column">
        <div className="summary-card saas-card">
          <span className="summary-label">Next 12 Months Projection</span>
          <div className="summary-value">{forecastSummary.next12Months}</div>
          <div className="summary-trend">
            <TrendingUp size={13} className="trend-icon" />
            <span className="trend-pct">{forecastSummary.growth}</span>
            <span className="trend-vs">vs. annual target</span>
          </div>
          <div className="summary-progress-bg">
            <div className="summary-progress-fill" style={{ width: '68%' }} />
          </div>
        </div>

        <div className="summary-card saas-card">
          <div className="summary-top-row">
            <span className="summary-label">AI Model Confidence</span>
            <ShieldCheck size={14} className="confidence-icon" />
          </div>
          <div className="summary-value">{forecastSummary.modelConfidence}</div>
          <div className="summary-trend">
            <span className="model-tag">ARIMA + Gradient Boosted Ensemble</span>
          </div>
          <div className="summary-progress-bg">
            <div
              className="summary-progress-fill confidence"
              style={{ width: forecastSummary.modelConfidence }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
