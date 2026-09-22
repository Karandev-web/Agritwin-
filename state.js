// AgriPortal Vision - Reactive State Store

const DEFAULT_STATE = {
  theme: 'light',
  lang: 'en',
  activeScreen: 'home',
  
  // Farmer & Field Profile
  farmerProfile: {
    name: 'Arsh',
    id: '#AG-88291',
    state: 'Punjab',
    district: 'Ludhiana',
    village: 'Sector 4',
    soilType: 'Loam (Alluvial)',
    crop: 'Wheat',
    growthStage: 'Tillering',
    sowingDate: '2026-11-05',
    fieldSizeAcres: 5.5,
    lat: 30.9010,
    lng: 75.8573
  },

  // Environmental & Manual Inputs
  weather: {
    temp: 14,
    humidity: 86,
    rain: true,
    rainMm: 4.2,
    windSpeed: 10,
    uvIndex: 4,
    condition: 'Cool & Dewy',
    lastUpdated: new Date().toISOString()
  },
  
  soilMoisture: {
    value: 68,
    isManual: false,
    lastUpdated: new Date().toISOString()
  },

  // Disease Scan History & Reports
  scanHistory: [
    {
      id: 'scan_001',
      date: '2026-09-10',
      crop: 'Wheat',
      diagnosis: 'Early Stripe Rust Suspected',
      confidence: 0.89,
      status: 'Resolved'
    }
  ],

  // Outbreak Reports (Database of nearby reports within radius)
  outbreakReports: [
    {
      id: 'rep_101',
      crop: 'Wheat',
      diseaseId: 'wheat_yellow_rust',
      diseaseName: 'Yellow Rust (Stripe Rust)',
      reporterName: 'Gurpreet Singh',
      lat: 30.9250,
      lng: 75.8820,
      distanceKm: 8.2,
      date: '2026-09-18',
      severity: 'High'
    },
    {
      id: 'rep_102',
      crop: 'Wheat',
      diseaseId: 'wheat_powdery_mildew',
      diseaseName: 'Powdery Mildew',
      reporterName: 'Harjit S.',
      lat: 30.8750,
      lng: 75.8200,
      distanceKm: 14.5,
      date: '2026-09-17',
      severity: 'Moderate'
    }
  ],

  // Risk Engine Output State
  riskResult: null
};

class StateStore {
  constructor() {
    this.listeners = [];
    this.state = this.loadInitialState();
  }

  loadInitialState() {
    const stored = window.StorageManager ? window.StorageManager.get('app_state') : null;
    const persistentLang = (typeof localStorage !== 'undefined') ? localStorage.getItem('agriTwin_lang') : null;
    let initial = stored ? { ...DEFAULT_STATE, ...stored } : { ...DEFAULT_STATE };
    if (persistentLang) {
      initial.lang = persistentLang;
    }
    return initial;
  }

  getState() {
    return this.state;
  }

  updateState(updates, notify = true) {
    this.state = { ...this.state, ...updates };
    if (window.StorageManager) {
      window.StorageManager.set('app_state', this.state);
    }
    if (notify) {
      this.notifyListeners();
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.state);
      } catch (err) {
        console.error('[StateStore] Listener error:', err);
      }
    });
  }
}

window.AppState = new StateStore();
