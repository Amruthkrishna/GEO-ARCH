import { useState } from 'react'
import { Mountain, Crosshair, Factory, AlertTriangle, Filter, Calendar, MapPin, Radio } from 'lucide-react'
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
    color: '#0F766E',
    iconBg: 'rgba(15, 118, 110, 0.1)',
  },
  {
    icon: Crosshair,
    label: 'High Potential Prospects',
    value: kpiData.highPotentialProspects.value,
    trend: kpiData.highPotentialProspects.trend,
    trendLabel: kpiData.highPotentialProspects.trendLabel,
    trendUp: kpiData.highPotentialProspects.trendUp,
    sparkline: kpiData.highPotentialProspects.sparkline,
    color: '#2563EB',
    iconBg: 'rgba(37, 99, 235, 0.1)',
  },
  {
    icon: Factory,
    label: 'Current Production Run-Rate',
    value: kpiData.currentProduction.value,
    trend: kpiData.currentProduction.trend,
    trendLabel: kpiData.currentProduction.trendLabel,
    trendUp: kpiData.currentProduction.trendUp,
    sparkline: kpiData.currentProduction.sparkline,
    color: '#16A34A',
    iconBg: 'rgba(22, 163, 74, 0.1)',
  },
  {
    icon: AlertTriangle,
    label: 'Projected Shortfall (Next 12M)',
    value: kpiData.projectedShortfall.value,
    trend: kpiData.projectedShortfall.trend,
    trendLabel: kpiData.projectedShortfall.trendLabel,
    trendUp: kpiData.projectedShortfall.trendUp,
    sparkline: kpiData.projectedShortfall.sparkline,
    color: '#D97706',
    iconBg: 'rgba(217, 119, 6, 0.1)',
  },
]

export default function Dashboard() {
  const [selectedRegion, setSelectedRegion] = useState('All Regions')

  return (
    <div className="dashboard">
      {/* Executive Command Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-text">
          <div className="dashboard-badge-row">
            <span className="executive-tag">Executive Command Center</span>
            <span className="basin-tag">Central India Manganese Basin (Sausar Belt)</span>
          </div>
          <h1 className="dashboard-title">Mining Intelligence Overview</h1>
          <p className="dashboard-sub">
            Monitor exploration potential, production shortfall risks, and operational intelligence across active concessions.
          </p>
        </div>

        {/* Compact Context Filter Bar */}
        <div className="dashboard-context-bar saas-card">
          <div className="context-item">
            <MapPin size={13} className="context-icon" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="context-select"
            >
              <option value="All Regions">All Regions (MP & MH)</option>
              <option value="Balaghat">Balaghat Deep Belt</option>
              <option value="Bhandara">Bhandara-Tumsar Corridor</option>
              <option value="Nagpur">Nagpur North Sector</option>
              <option value="Chhindwara">Chhindwara South Horizon</option>
            </select>
          </div>

          <div className="context-divider" />

          <div className="context-item">
            <Calendar size={13} className="context-icon" />
            <span className="context-text">{dateRange}</span>
          </div>

          <div className="context-divider" />

          <div className="context-item live">
            <span className="live-indicator-dot" />
            <span className="context-text-live">Sentinel-2 & Ground IoT Synced</span>
          </div>
        </div>
      </div>

      {/* KPI 4-Card Grid */}
      <div className="kpi-grid">
        {kpiCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* Primary GIS Map Workspace */}
      <div className="dashboard-map-container">
        <ProspectivityMap />
      </div>

      {/* Bottom Operational Analytics Split */}
      <div className="dashboard-bottom-split">
        <div className="split-chart-area">
          <ProductionForecastChart />
        </div>
        <div className="split-regions-area">
          <ProspectivityRegions />
        </div>
      </div>
    </div>
  )
}
