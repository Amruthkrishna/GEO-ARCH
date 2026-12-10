import { useState } from 'react'
import {
  Calendar,
  MapPin,
  TrendingUp,
  BarChart3,
  Target,
  AlertTriangle,
  Lightbulb,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  ChevronDown,
} from 'lucide-react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  productionVsDemand,
  forecastKPIs,
  districtProduction,
  productionShare2030,
  keyInsights,
  forecastPeriods,
  regionOptions,
} from '../data/productionData'
import './ProductionForecast.css'

// Custom tooltip for forecast chart
const CustomForecastTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="forecast-chart-tooltip saas-card">
      <div className="tooltip-year">{label} Projection</div>
      {payload.map((entry, index) => (
        <div key={`item-${index}`} className="tooltip-row">
          <span className="tooltip-color-dot" style={{ background: entry.color || entry.fill }} />
          <span className="tooltip-name">{entry.name}:</span>
          <strong className="tooltip-value">{entry.value} Mt</strong>
        </div>
      ))}
    </div>
  )
}

// Custom tooltip for donut chart
const DonutTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null
  const data = payload[0]
  return (
    <div className="donut-tooltip saas-card">
      <span className="donut-tip-name" style={{ color: data.payload.color }}>
        {data.name}
      </span>
      <span className="donut-tip-val">{data.value}% share</span>
    </div>
  )
}

export default function ProductionForecast() {
  const [selectedPeriod, setSelectedPeriod] = useState('2024 - 2034')
  const [selectedRegion, setSelectedRegion] = useState('All Districts')
  const [chartMode, setChartMode] = useState('Line + Bar')

  // Filtered district table
  const displayedDistricts =
    selectedRegion === 'All Districts'
      ? districtProduction
      : districtProduction.filter(
          (d) => d.district.toLowerCase() === selectedRegion.toLowerCase()
        )

  return (
    <div className="production-page">
      {/* Header Row */}
      <div className="forecast-header-row">
        <div className="header-text-block">
          <div className="forecast-badge-row">
            <span className="forecast-tag">Operations Intelligence</span>
            <span className="forecast-subtag">Predictive Supply & Demand Analytics</span>
          </div>
          <h1 className="forecast-page-title">Production Forecast</h1>
          <p className="forecast-page-sub">
            Predict production trends, identify regional shortfall risks, and support strategic mine planning through 2034.
          </p>
        </div>

        {/* Dropdown controls */}
        <div className="header-select-controls">
          <div className="control-select-card saas-card">
            <Calendar size={14} className="control-icon" />
            <div className="select-inner">
              <span className="select-label">Horizon</span>
              <div className="select-wrapper">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="custom-header-select"
                >
                  {forecastPeriods.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <ChevronDown size={12} className="select-arrow" />
              </div>
            </div>
          </div>

          <div className="control-select-card saas-card">
            <MapPin size={14} className="control-icon" />
            <div className="select-inner">
              <span className="select-label">Region</span>
              <div className="select-wrapper">
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="custom-header-select"
                >
                  {regionOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown size={12} className="select-arrow" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards with Explicit Semantic Status Tags */}
      <div className="forecast-kpi-grid">
        {/* Card 1: Current Production (ACTUAL) */}
        <div className="forecast-kpi-card saas-card">
          <div className="fkpi-top-row">
            <div className="fkpi-icon teal">
              <Truck size={17} />
            </div>
            <span className="semantic-tag actual">ACTUAL</span>
          </div>
          <span className="fkpi-label">Current Production (2024)</span>
          <span className="fkpi-value">{forecastKPIs.currentProduction.value}</span>
          <div className="fkpi-trend positive">
            <span>↑ {forecastKPIs.currentProduction.change}</span>
            <span className="fkpi-vs">{forecastKPIs.currentProduction.vs}</span>
          </div>
        </div>

        {/* Card 2: Projected Production (FORECAST) */}
        <div className="forecast-kpi-card saas-card">
          <div className="fkpi-top-row">
            <div className="fkpi-icon green">
              <BarChart3 size={17} />
            </div>
            <span className="semantic-tag forecast">FORECAST</span>
          </div>
          <span className="fkpi-label">Projected Production (2030)</span>
          <span className="fkpi-value">{forecastKPIs.projectedProduction.value}</span>
          <div className="fkpi-trend positive">
            <span>↑ {forecastKPIs.projectedProduction.change}</span>
            <span className="fkpi-vs">{forecastKPIs.projectedProduction.vs}</span>
          </div>
        </div>

        {/* Card 3: Projected Demand (TARGET) */}
        <div className="forecast-kpi-card saas-card">
          <div className="fkpi-top-row">
            <div className="fkpi-icon blue">
              <Target size={17} />
            </div>
            <span className="semantic-tag target">TARGET DEMAND</span>
          </div>
          <span className="fkpi-label">Projected Demand (2030)</span>
          <span className="fkpi-value">{forecastKPIs.projectedDemand.value}</span>
          <div className="fkpi-trend negative">
            <span>↑ {forecastKPIs.projectedDemand.change}</span>
            <span className="fkpi-vs">{forecastKPIs.projectedDemand.vs}</span>
          </div>
        </div>

        {/* Card 4: Estimated Shortfall (RISK) */}
        <div className="forecast-kpi-card saas-card">
          <div className="fkpi-top-row">
            <div className="fkpi-icon red">
              <AlertTriangle size={17} />
            </div>
            <span className="semantic-tag risk">CRITICAL RISK</span>
          </div>
          <span className="fkpi-label">Estimated Shortfall (2030)</span>
          <span className="fkpi-value text-critical">{forecastKPIs.estimatedShortfall.value}</span>
          <div className="fkpi-trend negative">
            <span>↑ {forecastKPIs.estimatedShortfall.change}</span>
            <span className="fkpi-vs">{forecastKPIs.estimatedShortfall.vs}</span>
          </div>
        </div>
      </div>

      {/* Main Graph: Production vs Demand Forecast */}
      <div className="main-forecast-graph-card saas-card">
        <div className="graph-card-header">
          <div className="graph-title-group">
            <div className="graph-title-row">
              <h2 className="graph-title">Production vs Demand Forecast (2024 - 2034)</h2>
              <span className="graph-status-badge">Module 2 Operations Model</span>
            </div>
            <p className="graph-subtitle">
              Actual and projected manganese production compared with industrial demand trajectories and supply gap.
            </p>
          </div>

          <div className="graph-controls-group">
            <div className="chart-legend-row">
              <div className="legend-indicator">
                <span className="indicator-line" style={{ background: '#0F766E' }} />
                <span>Production (Mt)</span>
              </div>
              <div className="legend-indicator">
                <span className="indicator-line" style={{ background: '#2563EB' }} />
                <span>Demand (Mt)</span>
              </div>
              <div className="legend-indicator">
                <span className="indicator-box" style={{ background: '#DC2626' }} />
                <span>Shortfall Gap (Mt)</span>
              </div>
            </div>

            <div className="mode-toggle-wrapper">
              <select
                value={chartMode}
                onChange={(e) => setChartMode(e.target.value)}
                className="mode-select-dropdown"
              >
                <option value="Line + Bar">Line + Bar</option>
                <option value="Lines Only">Lines Only</option>
                <option value="Bars Only">Bars Only</option>
              </select>
              <ChevronDown size={12} className="select-arrow" />
            </div>
          </div>
        </div>

        {/* Large Chart Area */}
        <div className="chart-container-large">
          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart
              data={productionVsDemand}
              margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fill: '#6B7280', fontSize: 11.5 }}
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 3.0]}
                ticks={[0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]}
                tick={{ fill: '#6B7280', fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                label={{
                  value: 'Quantity (Million Tonnes)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#6B7280',
                  fontSize: 11,
                  dy: 65,
                }}
              />
              <Tooltip content={<CustomForecastTooltip />} />

              {/* Forecast vertical reference line */}
              <ReferenceLine
                x="2030"
                stroke="#94A3B8"
                strokeDasharray="4 4"
                label={{
                  value: 'FORECAST HORIZON START',
                  position: 'top',
                  fill: '#4B5563',
                  fontSize: 10.5,
                  fontWeight: 600,
                  dy: -8,
                }}
              />

              {/* Shortfall Bar */}
              {(chartMode === 'Line + Bar' || chartMode === 'Bars Only') && (
                <Bar
                  dataKey="shortfall"
                  name="Shortfall"
                  fill="#DC2626"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={32}
                />
              )}

              {/* Production Line */}
              {(chartMode === 'Line + Bar' || chartMode === 'Lines Only') && (
                <Line
                  type="monotone"
                  dataKey="production"
                  name="Production"
                  stroke="#0F766E"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0F766E', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#0F766E', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              )}

              {/* Demand Line */}
              {(chartMode === 'Line + Bar' || chartMode === 'Lines Only') && (
                <Line
                  type="monotone"
                  dataKey="demand"
                  name="Demand"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Section: District Table + Projected Share Donut */}
      <div className="forecast-bottom-split-row">
        {/* District-wise Production Forecast Table */}
        <div className="district-table-card saas-card">
          <div className="section-card-header">
            <div>
              <h3 className="section-card-title">District-wise Production Forecast</h3>
              <span className="section-card-sub">Baseline vs 2030 Model Projections (Tonnes)</span>
            </div>
          </div>
          <div className="district-table-wrapper">
            <table className="district-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th style={{ textAlign: 'right' }}>
                    Current (2024)<br />
                    <span className="th-sub">tonnes</span>
                  </th>
                  <th style={{ textAlign: 'right' }}>
                    Projected (2030)<br />
                    <span className="th-sub">tonnes</span>
                  </th>
                  <th style={{ textAlign: 'right' }}>
                    Demand (2030)<br />
                    <span className="th-sub">tonnes</span>
                  </th>
                  <th style={{ textAlign: 'right' }}>
                    Surplus / Shortfall<br />
                    <span className="th-sub">tonnes</span>
                  </th>
                  <th style={{ textAlign: 'right' }}>Change</th>
                  <th style={{ textAlign: 'center' }}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {displayedDistricts.map((item) => (
                  <tr key={item.district}>
                    <td className="district-name-cell">
                      <strong>{item.district}</strong>
                    </td>
                    <td className="num-cell">{item.current.toLocaleString()}</td>
                    <td className="num-cell font-semibold">{item.projected.toLocaleString()}</td>
                    <td className="num-cell">{item.demand.toLocaleString()}</td>
                    <td className={`num-cell ${item.surplus < 0 ? 'text-critical' : 'text-success'}`}>
                      {item.surplus < 0
                        ? `-${Math.abs(item.surplus).toLocaleString()}`
                        : `+${item.surplus.toLocaleString()}`}
                    </td>
                    <td className="num-cell growth-num">{item.change}</td>
                    <td className="trend-icon-cell" style={{ textAlign: 'center' }}>
                      {item.surplus >= 0 ? (
                        <ArrowUpRight size={15} className="trend-up" />
                      ) : (
                        <ArrowDownRight size={15} className="trend-down" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Projected Production Share Donut Chart */}
        <div className="share-donut-card saas-card">
          <div className="section-card-header">
            <div>
              <h3 className="section-card-title">Projected Production Share</h3>
              <span className="section-card-sub">2030 Regional Distribution</span>
            </div>
          </div>
          <div className="donut-content-layout">
            <div className="donut-chart-box">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Tooltip content={<DonutTooltip />} />
                  <Pie
                    data={productionShare2030}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {productionShare2030.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center-label">
                <span className="donut-total-title">Total 2030</span>
                <span className="donut-total-val">1.45 Mt</span>
              </div>
            </div>

            <div className="donut-legend-list">
              {productionShare2030.map((item) => (
                <div key={item.name} className="donut-legend-item">
                  <span className="donut-legend-dot" style={{ background: item.color }} />
                  <span className="donut-district-name">{item.name}</span>
                  <span className="donut-district-pct">{item.value.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Key Insights Banner */}
      <div className="insights-banner-container saas-card">
        <div className="insights-header-title">
          <div className="insights-icon-wrap">
            <Lightbulb size={16} />
          </div>
          <div>
            <h3 className="insights-heading">Operational Key Insights & Strategy</h3>
            <span className="insights-sub">Synthesized from AI Production Shortfall Diagnostics</span>
          </div>
        </div>
        <div className="insights-cards-grid">
          {keyInsights.map((insight) => (
            <div key={insight.id} className="single-insight-card">
              <div className="insight-icon-circle" style={{ background: insight.bg, color: insight.color }}>
                {insight.icon === 'trending' && <TrendingUp size={16} />}
                {insight.icon === 'alert' && <AlertTriangle size={16} />}
                {insight.icon === 'chart' && <BarChart3 size={16} />}
                {insight.icon === 'target' && <Target size={16} />}
              </div>
              <p className="insight-message">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}