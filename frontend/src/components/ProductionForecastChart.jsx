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
import { TrendingUp, BarChart2 } from 'lucide-react'
import './ProductionForecastChart.css'

const fmtY = (v) => {
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`
  return v
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color, fontSize: 12, marginTop: 2 }}>
          {p.name}: {p.value ? p.value.toLocaleString() : 'N/A'} t
        </p>
      ))}
    </div>
  )
}

export default function ProductionForecastChart() {
  return (
    <div className="forecast-section">
      <div className="forecast-chart-card glass-card">
        <div className="forecast-header">
          <div className="forecast-title-row">
            <BarChart2 size={17} color="#00e5ff" />
            <span className="forecast-title">Production Forecast</span>
          </div>
          <div className="forecast-legend-row">
            <span className="leg-item" style={{ color: '#3b82f6' }}>— Actual Production</span>
            <span className="leg-item" style={{ color: '#22c55e' }}>-- AI Forecast</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={195}>
          <ComposedChart
            data={productionForecastData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="month"
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={fmtY}
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              x="Jul"
              stroke="rgba(255,255,255,0.18)"
              strokeDasharray="4 4"
              label={{
                value: 'Forecast →',
                fill: 'rgba(255,255,255,0.3)',
                fontSize: 10,
                position: 'insideTopRight',
                dx: 6,
              }}
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#actualGrad)"
              dot={false}
              name="Actual"
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#22c55e"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
              name="AI Forecast"
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="forecast-summary">
        <div className="summary-card glass-card">
          <div className="summary-label">Next 12 Months</div>
          <div className="summary-value">{forecastSummary.next12Months}</div>
          <div className="summary-trend">
            <TrendingUp size={13} color="#22c55e" />
            <span style={{ color: '#22c55e', fontWeight: 600 }}>{forecastSummary.growth}</span>
          </div>
          <div className="summary-bar-mini">
            <div className="bar-fill-mini" style={{ width: '56%', background: '#22c55e' }} />
          </div>
        </div>
        <div className="summary-card glass-card">
          <div className="summary-label">Model Confidence</div>
          <div className="summary-value">{forecastSummary.modelConfidence}</div>
          <div className="confidence-bar">
            <div
              className="confidence-fill"
              style={{ width: forecastSummary.modelConfidence }}
            />
          </div>
          <div className="summary-bar-mini">
            <div className="bar-fill-mini" style={{ width: forecastSummary.modelConfidence, background: 'linear-gradient(90deg,#3b82f6,#22c55e)' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
