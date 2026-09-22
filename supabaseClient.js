// AgriTwin Supabase Client & Cloud Database Store
// Configuration is loaded securely from the environment via /env-config.js (window.SUPABASE_URL and window.SUPABASE_ANON_KEY)
// SECURITY NOTE: Only the publishable anon key is ever used in client-side code.

const SUPABASE_CONFIG = {
  url: (typeof window !== 'undefined' && window.SUPABASE_URL) ? window.SUPABASE_URL : '',
  anonKey: (typeof window !== 'undefined' && window.SUPABASE_ANON_KEY) ? window.SUPABASE_ANON_KEY : ''
};

// Initialize Supabase Client
if (typeof window !== 'undefined') {
  try {
    const supabaseUrl = window.SUPABASE_URL || SUPABASE_CONFIG.url;
    const supabaseAnonKey = window.SUPABASE_ANON_KEY || SUPABASE_CONFIG.anonKey;

    if (supabaseUrl && supabaseAnonKey && window.supabase && typeof window.supabase.createClient === 'function') {
      window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'agritwin_supabase_auth'
        }
      });
      console.log('✓ AgriTwin Supabase Client initialized successfully');
    } else if (!supabaseUrl || !supabaseAnonKey) {
      console.warn('Supabase credentials not configured in environment. Running in offline/local storage mode.');
    } else {
      console.warn('Supabase SDK not loaded yet on window.supabase');
    }
  } catch (err) {
    console.error('Error initializing Supabase client:', err);
  }
}

// Fallback skeleton structure when no user is logged in
const blankFarmerTemplate = {
  profile: {
    id: '',
    name: '',
    title: 'Farmer',
    mobile: '',
    email: '',
    village: '',
    district: '',
    state: 'Punjab',
    farmArea: 0,
    areaUnit: 'Acres',
    soilType: 'Loam (Alluvial)',
    soilPh: 6.8,
    crop: '',
    cropStage: 'Active Season',
    irrigationSource: 'Drip System',
    avatarUrl: ''
  },
  digitalTwin: {
    farmHealthScore: 90,
    riskLevel: 'Low Risk',
    soilMoisture: 65,
    soilPh: 6.8,
    groundwaterDepthMeters: 40,
    waterRequirementLiters: 12000,
    expectedHarvestDate: '2026-11-20',
    expectedYieldQuintals: 40
  },
  iotSensors: [
    { name: 'Soil moisture probe', status: 'Online', battery: '98% Batt' },
    { name: 'Weather station', status: 'Online', battery: '100%' }
  ],
  tasks: [
    { id: 1, title: 'Field inspection & moisture check', date: 'Today @ 5:30 PM', category: 'Irrigation', priority: 'High', status: 'pending' }
  ]
};

class AgriTwinStore {
  constructor() {
    this.storageKey = 'agriscan_farmer_db_v2';
    this.data = this.loadLocalStorage();
    this.currentUser = null;
  }

  loadLocalStorage() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('LocalStorage unavailable, using blank template');
    }
    return JSON.parse(JSON.stringify(blankFarmerTemplate));
  }

  saveLocalStorage() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error saving data to local storage', e);
    }
  }

  setCurrentUser(user) {
    this.currentUser = user;
  }

  async getProfile() {
    if (this.currentUser && window.supabaseClient) {
      const cloudProfile = await this.fetchFarmerProfile(this.currentUser.id);
      if (cloudProfile) {
        this.data.profile = { ...this.data.profile, ...cloudProfile };
        this.saveLocalStorage();
        return this.data.profile;
      }
    }
    return this.data.profile;
  }

  /**
   * Fetch authenticated farmer profile and farm records from Supabase
   */
  async fetchFarmerProfile(userId) {
    if (!window.supabaseClient || !userId) return null;
    try {
      // 1. Query 'profiles' table
      const { data: profData, error: profErr } = await window.supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profErr) {
        console.warn('Error fetching profile from Supabase:', profErr.message);
      }

      // 2. Query 'farms' table for this user
      const { data: farmData, error: farmErr } = await window.supabaseClient
        .from('farms')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (farmErr) {
        console.warn('Error fetching farm from Supabase:', farmErr.message);
      }

      // Retrieve user metadata as auxiliary source
      const userMeta = (this.currentUser && this.currentUser.user_metadata) || {};

      if (!profData && !farmData && !userMeta.full_name) {
        return null;
      }

      const mergedProfile = {
        id: userId.substring(0, 8).toUpperCase(),
        supabaseUid: userId,
        name: (profData && profData.full_name) || userMeta.full_name || (this.currentUser && this.currentUser.email ? this.currentUser.email.split('@')[0] : 'Farmer'),
        email: (profData && profData.email) || (this.currentUser && this.currentUser.email) || '',
        mobile: (profData && profData.phone) || userMeta.phone || '',
        village: (profData && profData.village) || (farmData && farmData.village) || userMeta.village || 'Local Farm',
        district: userMeta.district || (farmData && farmData.village) || 'District Center',
        state: userMeta.state || 'Punjab',
        farmArea: farmData && farmData.farm_size ? Number(farmData.farm_size) : (userMeta.farm_area ? Number(userMeta.farm_area) : 2.5),
        crop: (farmData && farmData.current_crop) || userMeta.crop || 'Wheat',
        soilType: (farmData && farmData.soil_type) || userMeta.soil_type || 'Loam (Alluvial)',
        avatarUrl: userMeta.avatar_url || userMeta.photo_url || (profData && (profData.avatar_url || profData.photo_url)) || this.data.profile.avatarUrl || '',
        title: 'Verified Farmer'
      };

      this.data.profile = { ...this.data.profile, ...mergedProfile };
      this.saveLocalStorage();
      return mergedProfile;
    } catch (err) {
      console.error('Exception fetching farmer profile:', err);
      return null;
    }
  }

  /**
   * Create or upsert farmer profile into Supabase profiles & farms tables
   */
  async createInitialFarmerProfile(user, details) {
    if (!window.supabaseClient || !user) return false;
    try {
      const userId = user.id;
      const fullName = details.fullName || details.name || user.email.split('@')[0];
      const email = user.email;
      const phone = details.phone || details.mobile || '';
      const village = details.village || 'Local Farm';
      const state = details.state || 'Punjab';
      const farmArea = parseFloat(details.farmArea) || 2.5;
      const crop = details.crop || 'Wheat';
      const soilType = details.soilType || 'Loam (Alluvial)';

      // 1. Upsert into 'profiles' table
      const { error: profError } = await window.supabaseClient
        .from('profiles')
        .upsert({
          id: userId,
          full_name: fullName,
          email: email,
          phone: phone,
          village: village
        }, { onConflict: 'id' });

      if (profError) {
        console.warn('Profiles upsert warning:', profError.message);
      }

      // 2. Upsert into 'farms' table
      const { error: farmError } = await window.supabaseClient
        .from('farms')
        .upsert({
          user_id: userId,
          farm_name: `${fullName}'s Farm`,
          village: village,
          farm_size: farmArea,
          soil_type: soilType,
          current_crop: crop,
          water_availability: 'Medium'
        }, { onConflict: 'user_id' });

      if (farmError) {
        console.warn('Farms upsert warning:', farmError.message);
      }

      // 3. Update local store
      this.data.profile = {
        ...this.data.profile,
        id: userId.substring(0, 8).toUpperCase(),
        supabaseUid: userId,
        name: fullName,
        email: email,
        mobile: phone,
        village: village,
        state: state,
        farmArea: farmArea,
        crop: crop,
        soilType: soilType
      };
      this.saveLocalStorage();

      return true;
    } catch (err) {
      console.error('Failed to create farmer profile in Supabase:', err);
      return false;
    }
  }

  /**
   * Update farmer profile in Supabase database & local cache
   */
  async updateProfile(newProfile) {
    this.data.profile = { ...this.data.profile, ...newProfile };
    this.saveLocalStorage();

    if (this.currentUser && window.supabaseClient) {
      try {
        const userId = this.currentUser.id;
        
        // Update Supabase profiles table
        const profileUpdates = {};
        if (newProfile.name) profileUpdates.full_name = newProfile.name;
        if (newProfile.mobile) profileUpdates.phone = newProfile.mobile;
        if (newProfile.village) profileUpdates.village = newProfile.village;
        if (newProfile.email) profileUpdates.email = newProfile.email;
        if (newProfile.avatarUrl) profileUpdates.avatar_url = newProfile.avatarUrl;

        if (Object.keys(profileUpdates).length > 0) {
          await window.supabaseClient
            .from('profiles')
            .update(profileUpdates)
            .eq('id', userId);
        }

        // Update Supabase farms table
        const farmUpdates = {};
        if (newProfile.village) farmUpdates.village = newProfile.village;
        if (newProfile.farmArea) farmUpdates.farm_size = parseFloat(newProfile.farmArea);
        if (newProfile.crop) farmUpdates.current_crop = newProfile.crop;
        if (newProfile.soilType) farmUpdates.soil_type = newProfile.soilType;

        if (Object.keys(farmUpdates).length > 0) {
          await window.supabaseClient
            .from('farms')
            .update(farmUpdates)
            .eq('user_id', userId);
        }

        // Update user_metadata in auth
        await window.supabaseClient.auth.updateUser({
          data: {
            full_name: this.data.profile.name,
            phone: this.data.profile.mobile,
            village: this.data.profile.village,
            state: this.data.profile.state,
            farm_area: this.data.profile.farmArea,
            crop: this.data.profile.crop,
            avatar_url: this.data.profile.avatarUrl || newProfile.avatarUrl || ''
          }
        });
      } catch (err) {
        console.error('Error syncing profile update to Supabase:', err);
      }
    }

    return this.data.profile;
  }

  async getDigitalTwin() {
    return this.data.digitalTwin;
  }

  clearSession() {
    this.currentUser = null;
    this.data = JSON.parse(JSON.stringify(blankFarmerTemplate));
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem('agritwin_live_gps_enabled');
    } catch (e) {}
  }
}

window.agriTwinDb = new AgriTwinStore();
