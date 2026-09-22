// AgriPortal Vision - Step 1 Disease & Pest Risk Engine

const FALLBACK_DISEASE_DB = {
  "wheat": {
    "name": "Wheat",
    "growthStages": ["Seedling", "Tillering", "Jointing", "Heading", "Flowering", "Grain Filling", "Maturity"],
    "diseases": [
      {
        "id": "wheat_yellow_rust",
        "name": "Yellow Rust (Stripe Rust)",
        "favourableTemp": { "min": 8, "max": 18, "optMin": 10, "optMax": 15 },
        "favourableHumidity": { "min": 75, "opt": 85 },
        "favourableRain": true,
        "susceptibleStages": ["Tillering", "Jointing", "Heading"],
        "lookAlikeIssues": ["Nitrogen Deficiency", "Brown Rust", "Physiological Leaf Spot"],
        "sourceNote": "ICAR-IIWBR Wheat Disease Advisory",
        "description": "Yellow pustules arranged in linear stripes on leaf blades."
      },
      {
        "id": "wheat_powdery_mildew",
        "name": "Powdery Mildew",
        "favourableTemp": { "min": 15, "max": 22, "optMin": 16, "optMax": 20 },
        "favourableHumidity": { "min": 80, "opt": 90 },
        "favourableRain": false,
        "susceptibleStages": ["Tillering", "Jointing", "Heading"],
        "lookAlikeIssues": ["Downy Mildew", "Pollen accumulation"],
        "sourceNote": "PAU Agricultural Advisory Bulletin",
        "description": "White fluffy powder patches on upper surface of leaves."
      },
      {
        "id": "wheat_aphids",
        "name": "Wheat Aphids",
        "favourableTemp": { "min": 18, "max": 28, "optMin": 20, "optMax": 25 },
        "favourableHumidity": { "min": 45, "opt": 60 },
        "favourableRain": false,
        "susceptibleStages": ["Heading", "Flowering", "Grain Filling"],
        "lookAlikeIssues": ["Thrips Damage", "Mite Infestation"],
        "sourceNote": "KVK Crop Protection Manual",
        "description": "Small green insects sucking sap from ears and leaves."
      }
    ]
  },
  "rice": {
    "name": "Rice (Paddy)",
    "growthStages": ["Nursery", "Tillering", "Panicle Initiation", "Booting", "Heading", "Milking", "Maturity"],
    "diseases": [
      {
        "id": "rice_blast",
        "name": "Rice Blast",
        "favourableTemp": { "min": 20, "max": 28, "optMin": 22, "optMax": 25 },
        "favourableHumidity": { "min": 85, "opt": 92 },
        "favourableRain": true,
        "susceptibleStages": ["Tillering", "Panicle Initiation", "Booting", "Heading"],
        "lookAlikeIssues": ["Brown Spot", "Bacterial Leaf Blight"],
        "sourceNote": "IRRI & ICAR Rice Protection Guidelines",
        "description": "Spindle-shaped lesions with grayish-white centers."
      },
      {
        "id": "rice_brown_spot",
        "name": "Brown Spot",
        "favourableTemp": { "min": 25, "max": 32, "optMin": 28, "optMax": 30 },
        "favourableHumidity": { "min": 80, "opt": 88 },
        "favourableRain": true,
        "susceptibleStages": ["Nursery", "Tillering", "Milking"],
        "lookAlikeIssues": ["Rice Blast", "Potassium Deficiency"],
        "sourceNote": "State Department of Agriculture Advisory",
        "description": "Oval brown lesions with yellow halo."
      }
    ]
  },
  "maize": {
    "name": "Maize (Corn)",
    "growthStages": ["Germination", "Vegetative", "Tasseling", "Silking", "Grain Filling", "Maturity"],
    "diseases": [
      {
        "id": "maize_fall_armyworm",
        "name": "Fall Armyworm (FAW)",
        "favourableTemp": { "min": 22, "max": 34, "optMin": 26, "optMax": 30 },
        "favourableHumidity": { "min": 60, "opt": 75 },
        "favourableRain": false,
        "susceptibleStages": ["Vegetative", "Tasseling", "Silking"],
        "lookAlikeIssues": ["Stem Borer Damage"],
        "sourceNote": "ICAR-Directorate of Maize Research Alert",
        "description": "Whorl destruction with heavy frass accumulation."
      }
    ]
  },
  "cotton": {
    "name": "Cotton",
    "growthStages": ["Seedling", "Vegetative", "Squaring", "Flowering", "Boll Formation", "Boll Bursting"],
    "diseases": [
      {
        "id": "cotton_pink_bollworm",
        "name": "Pink Bollworm",
        "favourableTemp": { "min": 24, "max": 35, "optMin": 28, "optMax": 32 },
        "favourableHumidity": { "min": 65, "opt": 80 },
        "favourableRain": false,
        "susceptibleStages": ["Squaring", "Flowering", "Boll Formation"],
        "lookAlikeIssues": ["American Bollworm"],
        "sourceNote": "CICR Nagpur Cotton Insect Alert",
        "description": "Rosetted flowers and bored green bolls."
      }
    ]
  }
};

class RiskEngine {
  constructor() {
    this.diseaseDb = FALLBACK_DISEASE_DB;
    this.loadDiseaseDatabase();
  }

  async loadDiseaseDatabase() {
    try {
      const resp = await fetch('data/diseases.json');
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.crops) {
          this.diseaseDb = data.crops;
          console.log('[RiskEngine] Loaded diseases.json successfully.');
        }
      }
    } catch (err) {
      console.warn('[RiskEngine] Using embedded fallback disease DB:', err.message);
    }
  }

  /**
   * Main Risk Assessment Function
   * @param {Object} inputs 
   * @returns {Object} { level, score, topPossibleIssues, reasons, missingInputs, isPartialData, updatedAt }
   */
  evaluateRisk(inputs = {}) {
    const missingInputs = [];
    const reasons = [];

    // Extract & Validate Inputs
    const cropKey = (inputs.crop || 'Wheat').toLowerCase();
    const cropData = this.diseaseDb[cropKey] || this.diseaseDb['wheat'];
    
    // 1. Weather Inputs
    const temp = inputs.temp !== undefined && inputs.temp !== null ? Number(inputs.temp) : null;
    const humidity = inputs.humidity !== undefined && inputs.humidity !== null ? Number(inputs.humidity) : null;
    const rain = inputs.rain !== undefined ? Boolean(inputs.rain) : false;

    if (temp === null) missingInputs.push("Temperature Data");
    if (humidity === null) missingInputs.push("Humidity Data");

    // 2. Crop Growth Stage
    const growthStage = inputs.growthStage || null;
    if (!growthStage) missingInputs.push("Crop Growth Stage");

    // 3. Soil Moisture
    const soilMoisture = inputs.soilMoisture !== undefined && inputs.soilMoisture !== null ? Number(inputs.soilMoisture) : null;
    if (soilMoisture === null) missingInputs.push("Soil Moisture Sensor/Entry");

    // 4. Historical Disease Data
    const historicalScans = inputs.historicalScans || [];
    const hasHistory = historicalScans.length > 0;

    // 5. Nearby Farmer Reports (Default radius 25 km)
    const radiusKm = inputs.radiusKm || 25;
    const nearbyReports = (inputs.outbreakReports || []).filter(rep => {
      const dist = rep.distanceKm !== undefined ? rep.distanceKm : 10;
      return dist <= radiusKm && (rep.crop || '').toLowerCase() === cropKey;
    });

    // Assess individual disease threats
    let maxDiseaseScore = 0;
    const evaluatedDiseases = [];

    (cropData.diseases || []).forEach(disease => {
      let diseaseScore = 0;
      const dReasons = [];

      // A. Temperature Fit (Max 30 pts)
      if (temp !== null) {
        const { min, max, optMin, optMax } = disease.favourableTemp;
        if (temp >= optMin && temp <= optMax) {
          diseaseScore += 30;
          dReasons.push(`Favourable Temp (${temp}°C)`);
        } else if (temp >= min && temp <= max) {
          diseaseScore += 18;
          dReasons.push(`Temp in Risk Range (${temp}°C)`);
        }
      }

      // B. Humidity & Rain Fit (Max 25 pts)
      if (humidity !== null) {
        const { min, opt } = disease.favourableHumidity;
        if (humidity >= opt) {
          diseaseScore += 25;
          dReasons.push(`High Humidity (${humidity}%)`);
        } else if (humidity >= min) {
          diseaseScore += 15;
          dReasons.push(`Humidity (${humidity}%)`);
        }
      }
      if (rain && disease.favourableRain) {
        diseaseScore += 10;
        dReasons.push(`Rainfall / Dew present`);
      }

      // C. Susceptible Growth Stage (Max 20 pts)
      if (growthStage && (disease.susceptibleStages || []).includes(growthStage)) {
        diseaseScore += 20;
        dReasons.push(`Stage: ${growthStage}`);
      }

      // D. Soil Moisture Impact (Max 10 pts)
      if (soilMoisture !== null && soilMoisture > 70) {
        diseaseScore += 10;
        dReasons.push(`Soil Moisture High (${soilMoisture}%)`);
      }

      // E. Historical Disease Occurrence (Max 10 pts)
      const pastMatch = historicalScans.find(s => 
        (s.diagnosis || '').toLowerCase().includes(disease.name.toLowerCase()) ||
        (s.diagnosis || '').toLowerCase().includes(cropKey)
      );
      if (pastMatch) {
        diseaseScore += 10;
        dReasons.push(`Past Field Infection History`);
      }

      // F. Nearby Farmer Reports within Radius (Max 15 pts)
      const matchesNearby = nearbyReports.filter(rep => 
        rep.diseaseId === disease.id || 
        (rep.diseaseName || '').toLowerCase().includes(disease.name.toLowerCase())
      );
      if (matchesNearby.length > 0) {
        const closest = Math.min(...matchesNearby.map(m => m.distanceKm || 10));
        diseaseScore += 15;
        dReasons.push(`${matchesNearby.length} report(s) within ${closest.toFixed(1)} km`);
      }

      // Normalize score to max 100
      diseaseScore = Math.min(100, diseaseScore);

      if (diseaseScore > maxDiseaseScore) {
        maxDiseaseScore = diseaseScore;
      }

      evaluatedDiseases.push({
        id: disease.id,
        name: disease.name,
        scientificName: disease.scientificName || '',
        riskScore: diseaseScore,
        severity: diseaseScore >= 66 ? 'High' : (diseaseScore >= 36 ? 'Moderate' : 'Low'),
        lookAlikeIssues: disease.lookAlikeIssues || [],
        sourceNote: disease.sourceNote || 'Agricultural Advisory',
        reasons: dReasons
      });
    });

    // Sort diseases by risk score descending
    evaluatedDiseases.sort((a, b) => b.riskScore - a.riskScore);

    // Build consolidated reasons list (unique top chips)
    if (temp !== null && temp >= 10 && temp <= 18) reasons.push(`Temp ${temp}°C`);
    if (humidity !== null && humidity >= 70) reasons.push(`Humidity ${humidity}%`);
    if (growthStage) reasons.push(`Stage: ${growthStage}`);
    if (soilMoisture !== null) reasons.push(`Soil Moisture ${soilMoisture}%`);
    
    if (nearbyReports.length > 0) {
      const closest = Math.min(...nearbyReports.map(r => r.distanceKm || 10));
      reasons.push(`${nearbyReports.length} nearby report(s) within ${closest.toFixed(0)} km`);
    } else {
      reasons.push("No nearby outbreaks reported");
    }

    if (!hasHistory) {
      reasons.push("No scan history yet");
    } else {
      reasons.push(`${historicalScans.length} past scan record(s)`);
    }

    // Determine overall risk level
    const overallScore = Math.round(maxDiseaseScore);
    let level = 'Low';
    if (overallScore >= 66) level = 'High';
    else if (overallScore >= 36) level = 'Moderate';

    const isPartialData = missingInputs.length > 0;

    return {
      level,
      score: overallScore,
      crop: cropData.name,
      growthStage: growthStage || 'Unknown Stage',
      topPossibleIssues: evaluatedDiseases,
      reasons: Array.from(new Set(reasons)),
      missingInputs,
      isPartialData,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }
}

window.RiskEngine = new RiskEngine();
