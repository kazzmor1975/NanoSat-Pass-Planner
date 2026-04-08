export const AppState = {
  satellite: {
    name: '',
    noradId: '',
    tleLine1: '',
    tleLine2: ''
  },
  groundStation: {
    name: 'Default Station',
    lat: 0,
    lon: 0,
    alt: 0,
    minElevation: 5 // degrees
  },
  timeRange: {
    start: new Date(),
    end: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h default
  },
  results: {
    passes: [],
    selectedPassIndex: null
  },
  ui: {
    loading: false,
    error: null,
    useLocalTime: true
  },

  updateSatellite(data) {
    this.satellite = { ...this.satellite, ...data };
  },

  updateGroundStation(data) {
    this.groundStation = { ...this.groundStation, ...data };
  },

  updateTimeRange(hours) {
    this.timeRange.start = new Date();
    this.timeRange.end = new Date(Date.now() + hours * 60 * 60 * 1000);
  },

  setCustomTimeRange(start, end) {
    this.timeRange.start = new Date(start);
    this.timeRange.end = new Date(end);
  },

  setPasses(passes) {
    this.results.passes = passes;
    this.results.selectedPassIndex = passes.length > 0 ? 0 : null; // select best/first by default?
  },

  selectPass(index) {
    this.results.selectedPassIndex = index;
  },

  setLoading(isLoading) {
    this.ui.loading = isLoading;
  },

  setError(errorMessage) {
    this.ui.error = errorMessage;
  },

  toggleTimeFormat() {
    this.ui.useLocalTime = !this.ui.useLocalTime;
  }
};
