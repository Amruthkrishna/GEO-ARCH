import { Mountain, Crosshair, Factory, AlertTriangle } from 'lucide-react'
import StatCard from '../components/StatCard'
import ProspectivityMap from '../components/ProspectivityMap'
import ProductionForecastChart from '../components/ProductionForecastChart'
import ProspectivityRegions from '../components/ProspectivityRegions'
import { kpiData, dateRange } from '../data/mockData'
import './Dashboard.css'

const kpiCards = [
  {
    icon: Mountain,
    label: 'Estimated Manganese Resources',
    value: kpiData.estimatedResources.value,
    trend: kpiData.estimatedResources.trend,
    trendLabel: kpiData.estimatedResources.trendLabel,
    trendUp: kpiData.estimatedResources.trendUp,
    sparkline: kpiData.estimatedResources.sparkline,
    color: '#22c55e',
    iconBg: 'rgba(34,197,94,0.15)',
  },
  {
    icon: Crosshair,
    label: 'High Potential Prospects',
    value: kpiData.highPotentialProspects.value,
    trend: kpiData.highPotentialProspects.trend,
    trendLabel: kpiData.highPotentialProspects.trendLabel,
    trendUp: kpiData.highPotentialProspects.trendUp,
    sparkline: kpiData.highPotentialProspects.sparkline,
    color: '#8b5cf6',
    iconBg: 'rgba(139,92,246,0.15)',
  },
  {
    icon: Factory,
    label: 'Current Production',
    value: kpiData.currentProduction.value,
    trend: kpiData.currentProduction.trend,
    trendLabel: kpiData.currentProduction.trendLabel,
    trendUp: kpiData.currentProduction.trendUp,
    sparkline: kpiData.currentProduction.sparkline,
    color: '#3b82f6',
    iconBg: 'rgba(59,130,246,0.15)',
  },
  {
    icon: AlertTriangle,
    label: 'Projected Shortfall (Next 12 Months)',
    value: kpiData.projectedShortfall.value,
    trend: kpiData.projectedShortfall.trend,
    trendLabel: kpiData.projectedShortfall.trendLabel,
    trendUp: kpiData.projectedShortfall.trendUp,
    sparkline: kpiData.projectedShortfall.sparkline,
    color: '#f59e0b',
    iconBg: 'rgba(245,158,11,0.15)',
  },
]

export default function Dashboard() {
  return (
    <div className="dashboard">

      {/* Welcome Banner */}
      <div className="welcome-section">
        <div className="welcome-left">
          <h1 className="welcome-title">Welcome back, Senthil!</h1>
          <p className="welcome-sub">Turning satellite data into manganese opportunities.</p>
        </div>
        <div className="welcome-right">
          <div className="date-badge">
            <span className="cal-icon">📅</span>
            <span>{dateRange}</span>
          </div>
          <div className="live-badge">
            <span className="live-dot" />
            Live Data
          </div>
          <div className="explore-text">
            <span>EXPLORE</span>
            <span>ANALYZE</span>
            <span>UNLOCK A BRIGHTER</span>
            <span>TOMORROW</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpiCards.map(card => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* Prospectivity Map */}
      <ProspectivityMap />

      {/* Bottom Row */}
      <div className="bottom-row">
        <ProductionForecastChart />
        <ProspectivityRegions />
      </div>

    </div>
  )
}
