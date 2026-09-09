import { TrendingUp, TrendingDown } from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area } from 'recharts'
import './StatCard.css'

export default function StatCard({ icon: Icon, label, value, trend, trendLabel, trendUp, sparkline, color, iconBg }) {
  const sparkData = sparkline.map((v) => ({ v }))

  return (
    <div className="stat-card glass-card">
      <div className="stat-top">
        <div className="stat-icon" style={{ background: iconBg }}>
          <Icon size={19} />
        </div>
        <div className="stat-spark">
          <ResponsiveContainer width="100%" height={42}>
            <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`sg${label.slice(0,4)}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={color}
                strokeWidth={1.5}
                fill={`url(#sg${label.slice(0,4)})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color: trendUp ? '#ffffff' : '#ef4444' }}>
        {value}
      </div>
      <div className="stat-trend">
        {trendUp
          ? <TrendingUp size={12} color="#22c55e" />
          : <TrendingDown size={12} color="#ef4444" />}
        <span style={{ color: trendUp ? '#22c55e' : '#ef4444', fontWeight: 600 }}>{trend}</span>
        <span className="trend-label">{trendLabel}</span>
      </div>
    </div>
  )
}
