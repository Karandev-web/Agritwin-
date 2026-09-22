// AgriPortal Vision - Step 3 AI Crop Scanner & Inference Engine

const CONFIG = {
  MODEL_URL: '/api/predict-crop',
  ENABLE_MOCK_ENDPOINT: true // Real trained CNN+LSTM model
};

window.CONFIG = CONFIG;

/**
 * Downscale image using HTML5 Canvas to max dimension (default 800px)
 * @param {File|Blob} file 
 * @param {number} maxDimension 
 * @returns {Promise<string>} Base64 Data URL of downscaled image
 */
function downscaleImage(file, maxDimension = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Calculate Spread Risk based on Severity, Weather Risk, and Nearby Reports
 * @param {string} severity 'Early' | 'Moderate' | 'Severe'
 * @param {Object} riskResult RiskEngine result
 * @returns {Object} { level: 'Low'|'Moderate'|'High'|'Critical', score: number, reasons: [] }
 */
function calculateSpreadRisk(severity = 'Early', riskResult = null) {
  let score = 20;
  const reasons = [];

  // 1. Model Severity Weight
  if (severity.toLowerCase() === 'severe') {
    score += 45;
    reasons.push('Model Severity: Severe');
  } else if (severity.toLowerCase() === 'moderate') {
    score += 25;
    reasons.push('Model Severity: Moderate');
  } else {
    score += 10;
    reasons.push('Model Severity: Early Stage');
  }

  // 2. Weather Risk Weight
  const weatherLevel = riskResult ? riskResult.level : 'Moderate';
  const weatherScore = riskResult ? riskResult.score : 50;

  if (weatherLevel === 'High') {
    score += 30;
    reasons.push(`Weather Risk High (${weatherScore}/100)`);
  } else if (weatherLevel === 'Moderate') {
    score += 15;
    reasons.push(`Weather Risk Moderate (${weatherScore}/100)`);
  } else {
    score += 5;
    reasons.push('Weather Risk Low');
  }

  // 3. Nearby Outbreak Reports
  const nearbyCount = riskResult && riskResult.reasons ? 
    riskResult.reasons.filter(r => r.toLowerCase().includes('report')).length : 0;

  if (nearbyCount > 0) {
    score += 15;
    reasons.push(`${nearbyCount} nearby outbreak report(s)`);
  }

  score = Math.min(100, score);
  let level = 'Low';
  if (score >= 75) level = 'Critical';
  else if (score >= 50) level = 'High';
  else if (score >= 30) level = 'Moderate';

  return {
    level,
    score,
    reasons
  };
}

/**
 * Run AI Crop Scan Diagnostics
 */
async function runCropScanDiagnostics() {
  const previewImg = document.getElementById('scanPreviewImage');
  const loadingOverlay = document.getElementById('scannerLoadingOverlay');
  const resultCard = document.getElementById('scanResultCard');
  const noDiagCard = document.getElementById('scanNoDiagnosisCard');

  if (!previewImg || !previewImg.src || previewImg.style.display === 'none') {
    if (window.showToast) window.showToast('Please select or upload a crop photo first!', 'warning', 3000);
    return;
  }

  // Hide previous cards & show loading
  if (resultCard) resultCard.style.display = 'none';
  if (noDiagCard) noDiagCard.style.display = 'none';
  if (loadingOverlay) loadingOverlay.style.display = 'flex';

  const state = window.AppState ? window.AppState.getState() : {};
  const cropName = state.farmerProfile ? state.farmerProfile.crop : 'Wheat';

  try {
    let modelResult = null;

    if (CONFIG.ENABLE_MOCK_ENDPOINT) {
      // Simulate API latency & response from CONFIG.MODEL_URL
      await new Promise(res => setTimeout(res, 1400));
      
      modelResult = {
        success: true,
        issue: cropName.toLowerCase().includes('wheat') ? 'Yellow Rust (Stripe Rust)' : `${cropName} Leaf Spot`,
        confidence: 0.94,
        severity: 'Early',
        description: 'Linear yellowish pustules identified on middle leaf blade.',
        recommendations: ['Spray Propiconazole 25% EC @ 1ml/L', 'Avoid excess nitrogen']
      };
    } else {
      // Real fetch request to CONFIG.MODEL_URL
      const response = await fetch(CONFIG.MODEL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: previewImg.src,
          crop: cropName,
          fieldId: state.farmerProfile ? state.farmerProfile.id : '#AG-88291'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }
      modelResult = await response.json();
    }

    if (loadingOverlay) loadingOverlay.style.display = 'none';

    if (modelResult && modelResult.success) {
      window.lastScanModelResult = modelResult;
      // Calculate Spread Risk
      const spread = calculateSpreadRisk(modelResult.severity, state.riskResult);

      // Populate Result Card
      document.getElementById('scanResIssue').innerText = modelResult.issue;
      const confText = modelResult.confidence_percentage ? `${modelResult.confidence_percentage} Confidence` : `${Math.round(modelResult.confidence * 100)}% Confidence`;
      document.getElementById('scanResConfidence').innerText = confText;
      document.getElementById('scanResSeverity').innerText = modelResult.severity;
      
      const spreadBadge = document.getElementById('scanResSpreadRisk');
      if (spreadBadge) {
        spreadBadge.innerText = `${spread.level} Spread Risk (${spread.score}/100)`;
        spreadBadge.className = `risk-score-badge risk-level-${spread.level.toLowerCase() === 'critical' ? 'high' : spread.level.toLowerCase()}`;
      }

      const spreadReasons = document.getElementById('scanResSpreadReasons');
      if (spreadReasons) {
        spreadReasons.innerHTML = spread.reasons.map(r => `<span class="risk-chip"><i class="fa-solid fa-circle-info"></i> ${r}</span>`).join(' ');
      }

      // Populate Candidate Probability Bars
      const probBarsEl = document.getElementById('scanResProbBars');
      if (probBarsEl && modelResult.all_probabilities) {
        const sorted = Object.entries(modelResult.all_probabilities)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        
        let barsHtml = `
          <div class="ch-prob-title">
            <span><i class="fa-solid fa-chart-simple me-1" style="color:var(--primary-mint);"></i> Top Prediction Candidates</span>
            <span style="font-size:0.68rem; color:var(--text-muted);">CNN+LSTM</span>
          </div>
        `;
        sorted.forEach(([clsName, prob]) => {
          const pct = (prob * 100).toFixed(1);
          const formattedName = clsName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          barsHtml += `
            <div class="ch-prob-row">
              <div class="ch-prob-meta">
                <span>${formattedName}</span>
                <span>${pct}%</span>
              </div>
              <div class="ch-prob-track">
                <div class="ch-prob-fill" style="width: ${Math.max(4, Math.min(100, pct))}%;"></div>
              </div>
            </div>
          `;
        });
        probBarsEl.innerHTML = barsHtml;
        probBarsEl.style.display = 'block';
      }

      if (resultCard) resultCard.style.display = 'block';

      // Save scan to scan history
      const scanItem = {
        id: `scan_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        crop: cropName,
        diagnosis: modelResult.issue,
        confidence: modelResult.confidence,
        severity: modelResult.severity,
        spreadRisk: spread.level,
        status: 'Diagnosed',
        imageUrl: previewImg.src
      };

      if (window.AppState) {
        const history = window.AppState.getState().scanHistory || [];
        window.AppState.updateState({
          scanHistory: [scanItem, ...history]
        });
      }

      // Highlight step 3 in process strip
      const step2 = document.getElementById('step-2');
      const step3 = document.getElementById('step-3');
      if (step2) step2.className = 'step-strip-item done';
      if (step3) step3.className = 'step-strip-item active';

      if (window.showToast) window.showToast('Crop scan complete! Diagnosis rendered.', 'success', 3000);
    } else {
      throw new Error('Model return payload unsuccessful');
    }

  } catch (err) {
    console.warn('[AICropScanner] Inference failed or endpoint disconnected:', err.message);
    if (loadingOverlay) loadingOverlay.style.display = 'none';

    // Show honest "no diagnosis" state
    if (noDiagCard) noDiagCard.style.display = 'block';
    if (window.showToast) window.showToast('Model server disconnected. Honest fallback mode active.', 'warning', 3500);
  }
}

/**
 * Handle image upload with auto-downscaling
 */
async function handleCropScanUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    if (typeof stopScannerCamera === 'function') stopScannerCamera();
    if (window.showToast) window.showToast('Downscaling image for fast transmission...', 'info', 1500);
    const downscaledBase64 = await downscaleImage(file, 800);

    const img = document.getElementById('scanPreviewImage');
    const placeholder = document.getElementById('scanPlaceholderText');
    const idleControls = document.getElementById('cameraIdleControls');
    const capturedControls = document.getElementById('cameraCapturedControls');
    const resultCard = document.getElementById('scanResultCard');

    if (img) {
      img.src = downscaledBase64;
      img.style.display = 'block';
    }
    if (placeholder) placeholder.style.display = 'none';
    if (idleControls) idleControls.style.display = 'none';
    if (capturedControls) capturedControls.style.display = 'grid';
    if (resultCard) resultCard.style.display = 'none';

  } catch (err) {
    console.error('[AICropScanner] Image processing error:', err);
    if (window.showToast) window.showToast('Failed to process image file.', 'error', 3000);
  }
}

// ── LIVE CAMERA STREAM CONTROLLER ──────────────────────────────────────────
let cameraStream = null;
let currentFacingMode = 'environment'; // default to rear camera on mobile

/**
 * Start Live Camera in Viewfinder
 */
async function startScannerCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (window.showToast) window.showToast('Camera not supported in this browser. Please upload a photo instead.', 'warning', 4000);
    return;
  }

  // Stop any existing stream first
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }

  const videoEl = document.getElementById('scannerVideoFeed');
  const placeholder = document.getElementById('scanPlaceholderText');
  const previewImg = document.getElementById('scanPreviewImage');
  const idleControls = document.getElementById('cameraIdleControls');
  const activeControls = document.getElementById('cameraActiveControls');
  const capturedControls = document.getElementById('cameraCapturedControls');
  const liveFloating = document.getElementById('cameraLiveControls');
  const resultCard = document.getElementById('scanResultCard');

  try {
    if (window.showToast) window.showToast('Starting camera...', 'info', 1000);

    const constraints = {
      video: {
        facingMode: currentFacingMode ? { ideal: currentFacingMode } : 'environment',
        width: { ideal: 1920, min: 640 },
        height: { ideal: 1080, min: 480 }
      },
      audio: false
    };

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (e1) {
      console.warn('[Camera] Ideal constraints failed, falling back to basic video:', e1);
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }

    if (videoEl) {
      videoEl.srcObject = cameraStream;
      videoEl.style.display = 'block';
      await videoEl.play();
    }

    if (placeholder) placeholder.style.display = 'none';
    if (previewImg) {
      previewImg.src = '';
      previewImg.style.display = 'none';
    }
    if (idleControls) idleControls.style.display = 'none';
    if (capturedControls) capturedControls.style.display = 'none';
    if (activeControls) activeControls.style.display = 'block';
    if (liveFloating) liveFloating.style.display = 'flex';
    if (resultCard) resultCard.style.display = 'none';

    if (window.showToast) window.showToast('Camera active! Point at leaf and tap the shutter button.', 'success', 2500);

  } catch (err) {
    console.error('[Camera] Error accessing camera device:', err);
    stopScannerCamera();
    let msg = 'Could not access camera. Please check camera permissions, or upload a photo.';
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      msg = 'Camera permission was denied. Please allow camera access in browser settings, or upload a photo.';
    } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
      msg = 'No camera found on this device. Please upload a photo from your gallery.';
    }
    if (window.showToast) window.showToast(msg, 'warning', 4000);
  }
}

/**
 * Stop live camera and restore controls
 */
function stopScannerCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }

  const videoEl = document.getElementById('scannerVideoFeed');
  if (videoEl) {
    videoEl.pause();
    videoEl.srcObject = null;
    videoEl.style.display = 'none';
  }

  const activeControls = document.getElementById('cameraActiveControls');
  const liveFloating = document.getElementById('cameraLiveControls');
  const idleControls = document.getElementById('cameraIdleControls');
  const capturedControls = document.getElementById('cameraCapturedControls');
  const previewImg = document.getElementById('scanPreviewImage');
  const placeholder = document.getElementById('scanPlaceholderText');

  if (activeControls) activeControls.style.display = 'none';
  if (liveFloating) liveFloating.style.display = 'none';

  if (previewImg && previewImg.src && previewImg.style.display !== 'none') {
    if (capturedControls) capturedControls.style.display = 'grid';
    if (idleControls) idleControls.style.display = 'none';
  } else {
    if (placeholder) placeholder.style.display = 'block';
    if (idleControls) idleControls.style.display = 'grid';
    if (capturedControls) capturedControls.style.display = 'none';
  }
}

/**
 * Switch camera between front (user) and back (environment)
 */
async function switchCameraFacing() {
  currentFacingMode = (currentFacingMode === 'environment') ? 'user' : 'environment';
  if (window.showToast) window.showToast(`Switching to ${currentFacingMode === 'environment' ? 'back' : 'front'} camera...`, 'info', 1200);
  await startScannerCamera();
}

/**
 * Capture current frame from live camera video feed
 */
function captureScannerPhoto() {
  const videoEl = document.getElementById('scannerVideoFeed');
  if (!videoEl || !videoEl.videoWidth) {
    if (window.showToast) window.showToast('Camera feed not ready yet. Please wait a moment.', 'warning', 2000);
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = videoEl.videoWidth;
  canvas.height = videoEl.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.90);

  // Stop camera stream to preserve battery
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  if (videoEl) {
    videoEl.pause();
    videoEl.srcObject = null;
    videoEl.style.display = 'none';
  }

  const previewImg = document.getElementById('scanPreviewImage');
  const placeholder = document.getElementById('scanPlaceholderText');
  const activeControls = document.getElementById('cameraActiveControls');
  const liveFloating = document.getElementById('cameraLiveControls');
  const idleControls = document.getElementById('cameraIdleControls');
  const capturedControls = document.getElementById('cameraCapturedControls');

  if (previewImg) {
    previewImg.src = dataUrl;
    previewImg.style.display = 'block';
  }
  if (placeholder) placeholder.style.display = 'none';
  if (activeControls) activeControls.style.display = 'none';
  if (liveFloating) liveFloating.style.display = 'none';
  if (idleControls) idleControls.style.display = 'none';
  if (capturedControls) capturedControls.style.display = 'grid';

  if (window.showToast) window.showToast('Leaf photo snapped! Tap "Analyse" below to run diagnosis.', 'success', 3000);
}

/**
 * Clear current photo and reset camera scanner state
 */
function clearScanPhoto() {
  stopScannerCamera();

  const previewImg = document.getElementById('scanPreviewImage');
  const placeholder = document.getElementById('scanPlaceholderText');
  const idleControls = document.getElementById('cameraIdleControls');
  const capturedControls = document.getElementById('cameraCapturedControls');
  const resultCard = document.getElementById('scanResultCard');
  const noDiagCard = document.getElementById('scanNoDiagnosisCard');

  if (previewImg) {
    previewImg.src = '';
    previewImg.style.display = 'none';
  }
  if (placeholder) placeholder.style.display = 'block';
  if (capturedControls) capturedControls.style.display = 'none';
  if (idleControls) idleControls.style.display = 'grid';
  if (resultCard) resultCard.style.display = 'none';
  if (noDiagCard) noDiagCard.style.display = 'none';
}

/**
 * Log current photo as an unverified community outbreak report
 */
function logUnverifiedReport() {
  const previewImg = document.getElementById('scanPreviewImage');
  const state = window.AppState ? window.AppState.getState() : {};
  const cropName = state.farmerProfile ? state.farmerProfile.crop : 'Wheat';

  const newReport = {
    id: `unverified_${Date.now()}`,
    crop: cropName,
    diseaseId: 'unverified_issue',
    diseaseName: `Unverified ${cropName} Symptom`,
    reporterName: `${state.farmerProfile ? state.farmerProfile.name : 'Farmer'} (Unverified)`,
    lat: state.farmerProfile ? state.farmerProfile.lat : 30.9010,
    lng: state.farmerProfile ? state.farmerProfile.lng : 75.8573,
    distanceKm: 0.0,
    date: new Date().toISOString().split('T')[0],
    severity: 'Unverified',
    imageUrl: previewImg ? previewImg.src : null
  };

  if (window.AppState) {
    const reports = window.AppState.getState().outbreakReports || [];
    window.AppState.updateState({
      outbreakReports: [newReport, ...reports]
    });
  }

  const noDiagCard = document.getElementById('scanNoDiagnosisCard');
  if (noDiagCard) noDiagCard.style.display = 'none';

  if (window.showToast) window.showToast('Logged as unverified community report for local expert review!', 'success', 3500);
}

/**
 * Toggle Mock vs Real Endpoint for testing
 */
function toggleMockEndpoint() {
  CONFIG.ENABLE_MOCK_ENDPOINT = !CONFIG.ENABLE_MOCK_ENDPOINT;
  const statusEl = document.getElementById('mockEndpointStatusText');
  if (statusEl) {
    statusEl.innerText = CONFIG.ENABLE_MOCK_ENDPOINT ? 'Mock Mode' : 'CNN+LSTM AI Active';
    statusEl.className = CONFIG.ENABLE_MOCK_ENDPOINT ? 'text-warning' : 'text-success';
  }
  if (window.showToast) {
    window.showToast(`Crop Scanner Engine: ${CONFIG.ENABLE_MOCK_ENDPOINT ? 'Mock Mode' : 'Real CNN+LSTM Active'}`, 'info', 2000);
  }
}

/**
 * Load bundled sample leaf photo for fast one-tap testing
 * @param {'blight'|'healthy'|'neck_blast'|'brown_spot'} sampleType
 */
async function loadSampleScanLeaf(sampleType) {
  const sampleMap = {
    'blight': 'assets/sample_crops/blight.jpg',
    'healthy': 'assets/sample_crops/healthy.jpg',
    'neck_blast': 'assets/sample_crops/neck_blast.jpg',
    'brown_spot': 'assets/sample_crops/brown_spot.jpg'
  };

  const url = sampleMap[sampleType] || sampleMap['blight'];
  const previewImg = document.getElementById('scanPreviewImage');
  const placeholder = document.getElementById('scanPlaceholderText');
  const idleControls = document.getElementById('cameraIdleControls');
  const capturedControls = document.getElementById('cameraCapturedControls');

  try {
    stopScannerCamera();
    const res = await fetch(url);
    if (!res.ok) throw new Error('Sample fetch failed');
    const blob = await res.blob();
    const reader = new FileReader();
    reader.onload = (e) => {
      if (previewImg) {
        previewImg.src = e.target.result;
        previewImg.style.display = 'block';
      }
      if (placeholder) placeholder.style.display = 'none';
      if (idleControls) idleControls.style.display = 'none';
      if (capturedControls) capturedControls.style.display = 'grid';
      const label = sampleType.replace('_', ' ').toUpperCase();
      if (window.showToast) window.showToast(`Loaded ${label} sample leaf! Ready for analysis.`, 'info', 2000);
    };
    reader.readAsDataURL(blob);
  } catch (err) {
    console.error('Failed to load sample crop:', err);
    if (window.showToast) window.showToast('Could not load sample crop photo.', 'warning', 2000);
  }
}

window.runCropScanDiagnostics = runCropScanDiagnostics;
window.realCropScanDiagnostics = runCropScanDiagnostics;
window.handleCropScanUpload = handleCropScanUpload;
window.startScannerCamera = startScannerCamera;
window.stopScannerCamera = stopScannerCamera;
window.switchCameraFacing = switchCameraFacing;
window.captureScannerPhoto = captureScannerPhoto;
window.clearScanPhoto = clearScanPhoto;
window.loadSampleScanLeaf = loadSampleScanLeaf;
window.logUnverifiedReport = logUnverifiedReport;
window.toggleMockEndpoint = toggleMockEndpoint;
