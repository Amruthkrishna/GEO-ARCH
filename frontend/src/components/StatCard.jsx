import { TrendingUp, TrendingDown } from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area } from 'recharts'
import './StatCard.css'

export default function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  trendLabel,
  trendUp,
  sparkline = [],
  color = '#0F766E',
  iconBg = 'rgba(15, 118, 110, 0.08)',
}) {
  const sparkData = sparkline.map((v) => ({ v }))
  const gradId = `spark-${label.replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div className="stat-card saas-card">
      <div className="stat-header">
        <div className="stat-icon-wrapper" style={{ background: iconBg, color }}>
          <Icon size={18} />
        </div>
        <div className="stat-sparkline">
          <ResponsiveContainer width="100%" height={36}>
            <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={color}
                strokeWidth={1.8}
                fill={`url(#${gradId})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <div className="stat-value">{value}</div>
      </div>

      <div className="stat-footer">
        <div className={`stat-trend-badge ${trendUp ? 'trend-positive' : 'trend-negative'}`}>
          {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          <span>{trend}</span>
        </div>
        <span className="stat-trend-label">{trendLabel}</span>
      </div>
    </div>
  )
}
