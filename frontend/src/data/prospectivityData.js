// ============================================================
// MANGANESE VALLEY — Prospectivity Data
// Replace with real API data when backend is ready
// ============================================================

export const prospectSummary = {
  totalProspects: 124,
  highPriority: 28,
  estimatedResources: '12.4 Mt',
  avgScore: 0.68,
  lastUpdated: 'Aug 4, 2026, 10:30 AM',
};

export const prospectLocations = [
  { id: 1,  name: 'Balaghat',       district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.92, resource: 4.8,  area: 125.4, priority: 'Very High', formation: 'Bhandara Group',      status: 'Identified',   lat: 21.83, lng: 80.70, aiConfidence: '94%', action: 'Initiate drilling'   },
  { id: 2,  name: 'Chichpahra',     district: 'Chhindwara',  state: 'Madhya Pradesh', score: 0.87, resource: 3.1,  area: 98.7,  priority: 'Very High', formation: 'Sausar Group',        status: 'Identified',   lat: 21.85, lng: 80.05, aiConfidence: '91%', action: 'Expand survey'      },
  { id: 3,  name: 'Bhandara',       district: 'Bhandara',    state: 'Maharashtra',    score: 0.76, resource: 1.9,  area: 76.3,  priority: 'High',      formation: 'Gondwana Supergroup', status: 'Verified',     lat: 21.17, lng: 79.65, aiConfidence: '88%', action: 'Feasibility study'  },
  { id: 4,  name: 'Gondia',         district: 'Gondia',      state: 'Maharashtra',    score: 0.71, resource: 1.4,  area: 68.9,  priority: 'High',      formation: 'Gondwana Supergroup', status: 'Verified',     lat: 21.46, lng: 80.20, aiConfidence: '85%', action: 'Feasibility study'  },
  { id: 5,  name: 'Nagpur East',    district: 'Nagpur',      state: 'Maharashtra',    score: 0.68, resource: 1.1,  area: 54.2,  priority: 'High',      formation: 'Bhandara Group',      status: 'Identified',   lat: 21.14, lng: 79.24, aiConfidence: '82%', action: 'Additional survey'  },
  { id: 6,  name: 'Ramtek',         district: 'Nagpur',      state: 'Maharashtra',    score: 0.62, resource: 0.9,  area: 42.1,  priority: 'Medium',    formation: 'Chandrapur Group',    status: 'Under Review', lat: 21.39, lng: 79.30, aiConfidence: '78%', action: 'Data collection'    },
  { id: 7,  name: 'Tirodi',         district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.58, resource: 0.8,  area: 38.6,  priority: 'Medium',    formation: 'Sausar Group',        status: 'Under Review', lat: 21.68, lng: 79.91, aiConfidence: '75%', action: 'Data collection'    },
  { id: 8,  name: 'Lanji',          district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.55, resource: 0.7,  area: 36.4,  priority: 'Medium',    formation: 'Bhandara Group',      status: 'Identified',   lat: 21.91, lng: 80.34, aiConfidence: '72%', action: 'Desktop study'      },
  { id: 9,  name: 'Paraswada',      district: 'Chhindwara',  state: 'Madhya Pradesh', score: 0.52, resource: 0.6,  area: 31.7,  priority: 'Low',       formation: 'Tirodi Formation',    status: 'Exploration',  lat: 21.98, lng: 78.98, aiConfidence: '70%', action: 'Remote sensing'     },
  { id: 10, name: 'Mohgaon',        district: 'Chhindwara',  state: 'Madhya Pradesh', score: 0.49, resource: 0.5,  area: 28.3,  priority: 'Low',       formation: 'Gondwana Supergroup', status: 'Exploration',  lat: 22.15, lng: 78.87, aiConfidence: '68%', action: 'Remote sensing'     },
  { id: 11, name: 'Mandla North',   district: 'Mandla',      state: 'Madhya Pradesh', score: 0.46, resource: 0.45, area: 25.8,  priority: 'Low',       formation: 'Gondwana Supergroup', status: 'Exploration',  lat: 22.60, lng: 80.37, aiConfidence: '65%', action: 'Remote sensing'     },
  { id: 12, name: 'Seoni Block',    district: 'Seoni',       state: 'Madhya Pradesh', score: 0.44, resource: 0.40, area: 23.5,  priority: 'Low',       formation: 'Tirodi Formation',    status: 'Exploration',  lat: 22.09, lng: 79.54, aiConfidence: '63%', action: 'Remote sensing'     },
  { id: 13, name: 'Dindori West',   district: 'Dindori',     state: 'Madhya Pradesh', score: 0.43, resource: 0.38, area: 22.1,  priority: 'Low',       formation: 'Gondwana Supergroup', status: 'Exploration',  lat: 22.94, lng: 81.07, aiConfidence: '61%', action: 'Desktop study'      },
  { id: 14, name: 'Katangi',        district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.41, resource: 0.35, area: 20.4,  priority: 'Low',       formation: 'Sausar Group',        status: 'Exploration',  lat: 21.77, lng: 79.80, aiConfidence: '60%', action: 'Desktop study'      },
  { id: 15, name: 'Nainpur',        district: 'Mandla',      state: 'Madhya Pradesh', score: 0.39, resource: 0.30, area: 18.7,  priority: 'Low',       formation: 'Tirodi Formation',    status: 'Exploration',  lat: 22.54, lng: 80.11, aiConfidence: '58%', action: 'Remote sensing'     },
  { id: 16, name: 'Balaghat South', district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.83, resource: 2.4,  area: 88.2,  priority: 'Very High', formation: 'Bhandara Group',      status: 'Identified',   lat: 21.72, lng: 80.61, aiConfidence: '89%', action: 'Initiate drilling'  },
  { id: 17, name: 'Waraseoni',      district: 'Balaghat',    state: 'Madhya Pradesh', score: 0.79, resource: 2.1,  area: 82.5,  priority: 'High',      formation: 'Bhandara Group',      status: 'Verified',     lat: 21.76, lng: 80.05, aiConfidence: '87%', action: 'Feasibility study'  },
  { id: 18, name: 'Sakoli',         district: 'Bhandara',    state: 'Maharashtra',    score: 0.73, resource: 1.6,  area: 72.0,  priority: 'High',      formation: 'Gondwana Supergroup', status: 'Verified',     lat: 21.08, lng: 79.97, aiConfidence: '84%', action: 'Feasibility study'  },
  { id: 19, name: 'Tumsar',         district: 'Bhandara',    state: 'Maharashtra',    score: 0.69, resource: 1.2,  area: 60.8,  priority: 'High',      formation: 'Chandrapur Group',    status: 'Identified',   lat: 21.38, lng: 79.72, aiConfidence: '81%', action: 'Additional survey'  },
  { id: 20, name: 'Lakhani',        district: 'Bhandara',    state: 'Maharashtra',    score: 0.65, resource: 1.0,  area: 50.3,  priority: 'Medium',    formation: 'Gondwana Supergroup', status: 'Identified',   lat: 21.28, lng: 79.60, aiConfidence: '77%', action: 'Additional survey'  },
];

export const STATES      = [...new Set(prospectLocations.map(p => p.state))];
export const PRIORITIES  = ['Very High', 'High', 'Medium', 'Low'];
export const STATUSES    = ['Identified', 'Verified', 'Under Review', 'Exploration'];
export const FORMATIONS  = [...new Set(prospectLocations.map(p => p.formation))];