// ============================================================
// MANGANESE VALLEY — Production & Demand Forecast Data
// Replace with real AI/ML backend data when ready
// ============================================================

export const productionVsDemand = [
  { year: '2024', production: 0.98, demand: 1.27, shortfall: 0.29 },
  { year: '2025', production: 1.05, demand: 1.36, shortfall: 0.31 },
  { year: '2026', production: 1.13, demand: 1.44, shortfall: 0.31 },
  { year: '2027', production: 1.21, demand: 1.53, shortfall: 0.32 },
  { year: '2028', production: 1.30, demand: 1.62, shortfall: 0.32 },
  { year: '2029', production: 1.38, demand: 1.72, shortfall: 0.34 },
  { year: '2030', production: 1.45, demand: 1.80, shortfall: 0.35 },
  { year: '2031', production: 1.56, demand: 2.00, shortfall: 0.44 },
  { year: '2032', production: 1.66, demand: 2.22, shortfall: 0.56 },
  { year: '2033', production: 1.78, demand: 2.42, shortfall: 0.64 },
  { year: '2034', production: 1.90, demand: 2.62, shortfall: 0.72 },
];

export const forecastKPIs = {
  currentProduction:    { value: '0.98 Mt', change: '+8%',  vs: 'vs. 2023' },
  projectedProduction:  { value: '1.45 Mt', change: '+48%', vs: 'vs. 2024' },
  projectedDemand:      { value: '1.80 Mt', change: '+42%', vs: 'vs. 2024' },
  estimatedShortfall:   { value: '0.35 Mt', change: '+75%', vs: 'vs. 2024' },
};

export const districtProduction = [
  { district: 'Balaghat',    current: 420000,  projected: 650000,  demand: 720000,  surplus: -70000,  change: '+54%',  trend: 'up'   },
  { district: 'Chhindwara', current: 180000,  projected: 260000,  demand: 340000,  surplus: -80000,  change: '+44%',  trend: 'up'   },
  { district: 'Mandla',     current: 120000,  projected: 180000,  demand: 250000,  surplus: -70000,  change: '+50%',  trend: 'up'   },
  { district: 'Seoni',      current: 110000,  projected: 160000,  demand: 210000,  surplus: -50000,  change: '+45%',  trend: 'up'   },
  { district: 'Dindori',    current: 70000,   projected: 120000,  demand: 180000,  surplus: -60000,  change: '+71%',  trend: 'up'   },
  { district: 'Other',      current: 80000,   projected: 90000,   demand: 100000,  surplus: -10000,  change: '+13%',  trend: 'up'   },
];

export const productionShare2030 = [
  { name: 'Balaghat',    value: 44.8, color: '#3b82f6' },
  { name: 'Chhindwara', value: 17.9, color: '#22c55e' },
  { name: 'Mandla',     value: 12.4, color: '#f59e0b' },
  { name: 'Seoni',      value: 11.0, color: '#ef4444' },
  { name: 'Dindori',    value: 8.3,  color: '#8b5cf6' },
  { name: 'Others',     value: 5.6,  color: '#6b7280' },
];

export const keyInsights = [
  { id: 1, icon: 'trending',  color: '#22c55e', bg: 'rgba(34,197,94,0.12)',   text: 'Production is expected to grow by 48% by 2030.' },
  { id: 2, icon: 'alert',     color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   text: 'A shortfall of 0.35 Mt is projected in 2030.' },
  { id: 3, icon: 'chart',     color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  text: 'Demand is increasing at 4.2% CAGR.' },
  { id: 4, icon: 'target',    color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  text: 'Focus on high-prospectivity districts to bridge the gap.' },
];

export const forecastPeriods  = ['2024 - 2030', '2024 - 2034', '2025 - 2035'];
export const regionOptions     = ['All Districts', 'Balaghat', 'Chhindwara', 'Mandla', 'Seoni', 'Dindori'];