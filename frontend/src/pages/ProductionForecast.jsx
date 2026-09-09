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
    <div className="forecast-chart-tooltip">
      <div className="tooltip-year">{label} Forecast</div>
      {payload.map((entry, index) => (
        <div key={`item-${index}`} className="tooltip-row">
          <span className="tooltip-color-dot" style={{ background: entry.color || entry.fill }} />
          <span className="tooltip-name">{entry.name}:</span>
          <span className="tooltip-value">{entry.value} Mt</span>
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
    <div className="donut-tooltip">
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
  const displayedDistricts = selectedRegion === 'All Districts'
    ? districtProduction
    : districtProduction.filter(d => d.district.toLowerCase() === selectedRegion.toLowerCase())

  return (
    <div className="production-page">
      {/* Breadcrumb */}
      <div className="page-breadcrumb">
        <span>Home</span>
        <span className="crumb-sep">&gt;</span>
        <span className="crumb-active">Production Forecast</span>
      </div>

      {/* Header Row */}
      <div className="forecast-header-row">
        <div className="header-text-block">
          <h1 className="forecast-page-title">Production Forecast</h1>
          <p className="forecast-page-sub">
            Analyze current production, predict future output, and identify potential shortfalls for strategic planning.
          </p>
        </div>

        {/* Dropdown controls */}
        <div className="header-select-controls">
          <div className="control-select-card glass-card">
            <Calendar size={15} color="#00e5ff" />
            <div className="select-inner">
              <span className="select-label">Forecast Period</span>
              <div className="select-wrapper">
                <select
                  value={selectedPeriod}
                  onChange={e => setSelectedPeriod(e.target.value)}
                  className="custom-header-select"
                >
                  {forecastPeriods.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <ChevronDown size={12} className="select-arrow" />
              </div>
            </div>
          </div>

          <div className="control-select-card glass-card">
            <MapPin size={15} color="#00ffc8" />
            <div className="select-inner">
              <span className="select-label">Select Region</span>
              <div className="select-wrapper">
                <select
                  value={selectedRegion}
                  onChange={e => setSelectedRegion(e.target.value)}
                  className="custom-header-select"
                >
                  {regionOptions.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown size={12} className="select-arrow" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="forecast-kpi-grid">
        {/* Card 1: Current Production */}
        <div className="forecast-kpi-card glass-card">
          <div className="fkpi-icon-row">
            <div className="fkpi-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
              <Truck size={19} />
            </div>
          </div>
          <span className="fkpi-label">Current Production (2024)</span>
          <span className="fkpi-value">{forecastKPIs.currentProduction.value}</span>
          <div className="fkpi-trend" style={{ color: '#22c55e' }}>
            <span>&#8593; {forecastKPIs.currentProduction.change}</span>
            <span className="fkpi-vs">{forecastKPIs.currentProduction.vs}</span>
          </div>
        </div>

        {/* Card 2: Projected Production */}
        <div className="forecast-kpi-card glass-card">
          <div className="fkpi-icon-row">
            <div className="fkpi-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}>
              <BarChart3 size={19} />
            </div>
          </div>
          <span className="fkpi-label">Projected Production (2030)</span>
          <span className="fkpi-value">{forecastKPIs.projectedProduction.value}</span>
          <div className="fkpi-trend" style={{ color: '#22c55e' }}>
            <span>&#8593; {forecastKPIs.projectedProduction.change}</span>
            <span className="fkpi-vs">{forecastKPIs.projectedProduction.vs}</span>
          </div>
        </div>

        {/* Card 3: Projected Demand */}
        <div className="forecast-kpi-card glass-card">
          <div className="fkpi-icon-row">
            <div className="fkpi-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Target size={19} />
            </div>
          </div>
          <span className="fkpi-label">Projected Demand (2030)</span>
          <span className="fkpi-value">{forecastKPIs.projectedDemand.value}</span>
          <div className="fkpi-trend" style={{ color: '#ef4444' }}>
            <span>&#8593; {forecastKPIs.projectedDemand.change}</span>
            <span className="fkpi-vs">{forecastKPIs.projectedDemand.vs}</span>
          </div>
        </div>

        {/* Card 4: Estimated Shortfall */}
        <div className="forecast-kpi-card glass-card">
          <div className="fkpi-icon-row">
            <div className="fkpi-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
              <AlertTriangle size={19} />
            </div>
          </div>
          <span className="fkpi-label">Estimated Shortfall (2030)</span>
          <span className="fkpi-value">{forecastKPIs.estimatedShortfall.value}</span>
          <div className="fkpi-trend" style={{ color: '#ef4444' }}>
            <span>&#8593; {forecastKPIs.estimatedShortfall.change}</span>
            <span className="fkpi-vs">{forecastKPIs.estimatedShortfall.vs}</span>
          </div>
        </div>
      </div>

      {/* Main Graph: Production vs Demand Forecast */}
      <div className="main-forecast-graph-card glass-card">
        <div className="graph-card-header">
          <div className="graph-title-group">
            <h2 className="graph-title">Production vs Demand Forecast</h2>
            <p className="graph-subtitle">
              Actual and projected manganese production compared with demand (2024 - 2034).
            </p>
          </div>

          <div className="graph-controls-group">
            <div className="chart-legend-row">
              <div className="legend-indicator">
                <span className="indicator-dot" style={{ background: '#22c55e' }} />
                <span>Production (Mt)</span>
              </div>
              <div className="legend-indicator">
                <span className="indicator-dot" style={{ background: '#3b82f6' }} />
                <span>Demand (Mt)</span>
              </div>
              <div className="legend-indicator">
                <span className="indicator-box" style={{ background: '#ef4444' }} />
                <span>Shortfall (Mt)</span>
              </div>
            </div>

            <div className="mode-toggle-wrapper">
              <select
                value={chartMode}
                onChange={e => setChartMode(e.target.value)}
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
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fill: 'rgba(255, 255, 255, 0.5)', fontSize: 11.5 }}
                axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 3.0]}
                ticks={[0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]}
                tick={{ fill: 'rgba(255, 255, 255, 0.5)', fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                label={{
                  value: 'Quantity (Mt)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: 'rgba(255, 255, 255, 0.45)',
                  fontSize: 11,
                  dy: 40,
                }}
              />
              <Tooltip content={<CustomForecastTooltip />} />

              {/* Forecast vertical reference line */}
              <ReferenceLine
                x="2030"
                stroke="rgba(255, 255, 255, 0.35)"
                strokeDasharray="4 4"
                label={{
                  value: 'Forecast',
                  position: 'top',
                  fill: 'rgba(255, 255, 255, 0.7)',
                  fontSize: 11,
                  dy: -5,
                }}
              />

              {/* Shortfall Bar */}
              {(chartMode === 'Line + Bar' || chartMode === 'Bars Only') && (
                <Bar
                  dataKey="shortfall"
                  name="Shortfall"
                  fill="#ef4444"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={36}
                />
              )}

              {/* Production Line */}
              {(chartMode === 'Line + Bar' || chartMode === 'Lines Only') && (
                <Line
                  type="monotone"
                  dataKey="production"
                  name="Production"
                  stroke="#22c55e"
                  strokeWidth={2.4}
                  dot={{ r: 4, fill: '#22c55e', stroke: '#080c18', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#22c55e', stroke: '#ffffff', strokeWidth: 2 }}
                />
              )}

              {/* Demand Line */}
              {(chartMode === 'Line + Bar' || chartMode === 'Lines Only') && (
                <Line
                  type="monotone"
                  dataKey="demand"
                  name="Demand"
                  stroke="#3b82f6"
                  strokeWidth={2.4}
                  dot={{ r: 4, fill: '#3b82f6', stroke: '#080c18', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 2 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Section: District Table + Projected Share Donut */}
      <div className="forecast-bottom-split-row">
        {/* District-wise Production Forecast Table */}
        <div className="district-table-card glass-card">
          <h3 className="section-card-title">District-wise Production Forecast</h3>
          <div className="district-table-wrapper">
            <table className="district-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th style={{ textAlign: 'right' }}>Current Production<br /><span className="th-sub">(2024, tonnes)</span></th>
                  <th style={{ textAlign: 'right' }}>Projected Production<br /><span className="th-sub">(2030, tonnes)</span></th>
                  <th style={{ textAlign: 'right' }}>Projected Demand<br /><span className="th-sub">(2030, tonnes)</span></th>
                  <th style={{ textAlign: 'right' }}>Surplus / Shortfall<br /><span className="th-sub">(tonnes)</span></th>
                  <th style={{ textAlign: 'right' }}>Change (%)</th>
                  <th style={{ textAlign: 'center' }}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {displayedDistricts.map(item => (
                  <tr key={item.district}>
                    <td className="district-name-cell">{item.district}</td>
                    <td className="num-cell">{item.current.toLocaleString()}</td>
                    <td className="num-cell">{item.projected.toLocaleString()}</td>
                    <td className="num-cell">{item.demand.toLocaleString()}</td>
                    <td className="num-cell shortfall-num">
                      {item.surplus < 0 ? `-${Math.abs(item.surplus).toLocaleString()}` : `+${item.surplus.toLocaleString()}`}
                    </td>
                    <td className="num-cell growth-num">{item.change}</td>
                    <td className="trend-icon-cell">
                      <ArrowUpRight size={15} color="#22c55e" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Projected Production Share Donut Chart */}
        <div className="share-donut-card glass-card">
          <h3 className="section-card-title">Projected Production Share (2030)</h3>
          <div className="donut-content-layout">
            {/* Donut Chart with centered label */}
            <div className="donut-chart-box">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Tooltip content={<DonutTooltip />} />
                  <Pie
                    data={productionShare2030}
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {productionShare2030.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.4)" strokeWidth={1} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center-label">
                <span className="donut-total-title">Total</span>
                <span className="donut-total-val">1.45 Mt</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="donut-legend-list">
              {productionShare2030.map(item => (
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
      <div className="insights-banner-container glass-card">
        <div className="insights-header-title">
          <Lightbulb size={17} color="#00e5ff" />
          <span>Key Insights</span>
        </div>
        <div className="insights-cards-grid">
          {keyInsights.map(insight => (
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