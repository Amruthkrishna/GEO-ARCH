// ============================================================
// MANGANESE VALLEY — Core Mock Data
// Replace with real API / AI-ML model data when backend is ready
// ============================================================

export const kpiData = {
  estimatedResources: {
    value: '12.4 Mt', trend: '+12%', trendLabel: 'vs. previous analysis', trendUp: true,
    sparkline: [8, 9, 8.5, 10, 9.8, 11, 10.5, 12.4],
  },
  highPotentialProspects: {
    value: 28, trend: '+4', trendLabel: 'this month', trendUp: true,
    sparkline: [18, 20, 19, 22, 21, 24, 26, 28],
  },
  currentProduction: {
    value: '750,000 tonnes', trend: '+6.3%', trendLabel: 'vs. last month', trendUp: true,
    sparkline: [620, 640, 660, 680, 700, 710, 730, 750],
  },
  projectedShortfall: {
    value: '-180,000 tonnes', trend: '15%', trendLabel: 'supply gap risk', trendUp: false,
    sparkline: [100, 120, 130, 140, 150, 160, 170, 180],
  },
};

export const productionForecastData = [
  { month: 'Jan', actual: 620000, forecast: null },
  { month: 'Feb', actual: 640000, forecast: null },
  { month: 'Mar', actual: 658000, forecast: null },
  { month: 'Apr', actual: 672000, forecast: null },
  { month: 'May', actual: 685000, forecast: null },
  { month: 'Jun', actual: 700000, forecast: null },
  { month: 'Jul', actual: 720000, forecast: 720000 },
  { month: 'Aug', actual: null, forecast: 735000 },
  { month: 'Sep', actual: null, forecast: 748000 },
  { month: 'Oct', actual: null, forecast: 762000 },
  { month: 'Nov', actual: null, forecast: 778000 },
  { month: 'Dec', actual: null, forecast: 795000 },
];

export const prospectivityRegions = [
  { rank: 1, region: 'Balaghat',    score: 0.92, resource: '4.8 Mt', color: '#ef4444' },
  { rank: 2, region: 'Chichpahra', score: 0.87, resource: '3.1 Mt', color: '#f97316' },
  { rank: 3, region: 'Bhandara',   score: 0.76, resource: '1.9 Mt', color: '#f59e0b' },
  { rank: 4, region: 'Gondia',     score: 0.71, resource: '1.4 Mt', color: '#eab308' },
  { rank: 5, region: 'Nagpur East',score: 0.68, resource: '1.1 Mt', color: '#84cc16' },
];

export const mapConfig = {
  center: [21.6, 80.0],
  zoom: 7,
  locations: [
    { name: 'Balaghat',    lat: 21.83, lng: 80.70, score: 0.92, resource: '4.8 Mt', priority: 'Very High', status: 'Identified' },
    { name: 'Chichpahra', lat: 21.85, lng: 80.05, score: 0.87, resource: '3.1 Mt', priority: 'Very High', status: 'Identified' },
    { name: 'Bhandara',   lat: 21.17, lng: 79.65, score: 0.76, resource: '1.9 Mt', priority: 'High',      status: 'Verified'    },
    { name: 'Nagpur',     lat: 21.14, lng: 79.09, score: 0.55, resource: '0.9 Mt', priority: 'Medium',    status: 'Under Review' },
    { name: 'Gondia',     lat: 21.46, lng: 80.20, score: 0.71, resource: '1.4 Mt', priority: 'High',      status: 'Verified'    },
    { name: 'Ramtek',     lat: 21.39, lng: 79.30, score: 0.62, resource: '0.9 Mt', priority: 'Medium',    status: 'Under Review' },
    { name: 'Tirodi',     lat: 21.68, lng: 79.91, score: 0.58, resource: '0.8 Mt', priority: 'Medium',    status: 'Under Review' },
  ],
  heatmapPoints: [
    // Balaghat mega cluster (very high - red/orange)
    [21.83, 80.70, 1.00], [21.82, 80.68, 0.98], [21.84, 80.72, 0.97],
    [21.80, 80.65, 0.94], [21.86, 80.74, 0.92], [21.78, 80.62, 0.90],
    [21.88, 80.76, 0.87], [21.76, 80.59, 0.84], [21.90, 80.78, 0.82],
    [21.75, 80.57, 0.78], [21.92, 80.80, 0.75], [21.73, 80.55, 0.72],
    [21.94, 80.82, 0.70], [21.71, 80.52, 0.68],
    // Chichpahra cluster (very high)
    [21.85, 80.05, 0.87], [21.83, 80.03, 0.85], [21.87, 80.07, 0.83],
    [21.81, 80.00, 0.80], [21.89, 80.09, 0.78], [21.79, 79.97, 0.75],
    [21.91, 80.11, 0.72],
    // Bridge between clusters (yellow-green)
    [21.84, 80.38, 0.72], [21.83, 80.22, 0.68], [21.84, 80.50, 0.70],
    // Bhandara cluster (high - yellow/green)
    [21.17, 79.65, 0.76], [21.15, 79.62, 0.74], [21.19, 79.68, 0.72],
    [21.13, 79.60, 0.70], [21.21, 79.70, 0.68], [21.11, 79.58, 0.65],
    [21.23, 79.72, 0.62],
    // Gondia cluster (high)
    [21.46, 80.20, 0.71], [21.44, 80.18, 0.69], [21.48, 80.22, 0.67],
    [21.42, 80.15, 0.64], [21.50, 80.24, 0.61], [21.40, 80.13, 0.58],
    // Nagpur area (medium - cyan/blue)
    [21.14, 79.09, 0.55], [21.12, 79.07, 0.53], [21.16, 79.11, 0.51],
    [21.10, 79.05, 0.49],
    // Ramtek
    [21.39, 79.30, 0.62], [21.37, 79.28, 0.60], [21.41, 79.32, 0.58],
    // Tirodi
    [21.68, 79.91, 0.58], [21.66, 79.89, 0.55], [21.70, 79.93, 0.53],
    // Scattered low prospectivity (blue)
    [21.60, 80.10, 0.48], [21.50, 79.80, 0.42], [22.00, 79.50, 0.40],
    [21.30, 80.50, 0.45], [21.20, 80.00, 0.40], [22.10, 80.20, 0.38],
    [21.00, 79.40, 0.36], [21.60, 79.50, 0.44], [22.20, 79.80, 0.35],
  ],
};

export const forecastSummary = {
  next12Months: '680,000 tonnes',
  growth: '+6%',
  modelConfidence: '87%',
};

export const userInfo = { name: 'Amruth Krishna', initials: 'AK', role: 'Chief Exploration Geologist' };
export const dateRange = 'Aug 4, 2026 - Sept 4, 2026';