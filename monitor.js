// AgriPortal Vision - Step 5 Monitor, Timeline & Community Outbreak Alert Engine

let outbreakMapInstance = null;

/**
 * Render Scan History List UI with Delete support
 */
function renderScanHistoryUI() {
  const container = document.getElementById('chealthScanHistoryList');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  const history = state.scanHistory || [];

  if (history.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:24px; color:var(--text-muted);">
        <i class="fa-solid fa-clock-rotate-left fa-2x" style="margin-bottom:8px; opacity:0.5;"></i>
        <p style="font-size:0.85rem;">No past scan diagnostics recorded yet.</p>
      </div>
    `;
    return;
  }

  let html = '';
  history.forEach(scan => {
    const sev = (scan.severity || 'Early').toLowerCase();
    const badgeClass = sev === 'severe' || sev === 'high' ? 'badge-danger' : (sev === 'moderate' ? 'badge-warning' : 'badge-success');
    const thumbHtml = scan.imageUrl ? 
      `<img src="${scan.imageUrl}" class="scan-thumb-img" alt="Scan Thumb">` : 
      `<div class="scan-thumb-placeholder"><i class="fa-solid fa-seedling text-primary"></i></div>`;

    html += `
      <div class="task-item" style="padding:10px 0;">
        ${thumbHtml}
        <div style="flex:1; margin-left:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="task-title" style="font-size:0.88rem; font-weight:800;">${scan.diagnosis || 'Scan Record'}</div>
            <span class="badge ${badgeClass}">${scan.severity || 'Diagnosed'}</span>
          </div>
          <div class="task-meta" style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">
            ${scan.crop || 'Crop'} • ${scan.date || 'Today'} ${scan.confidence ? `• ${Math.round(scan.confidence * 100)}% Conf` : ''}
          </div>
        </div>
        <button class="icon-btn" style="color:#dc2626; background:none; border:none; padding:6px; cursor:pointer;" onclick="deleteScanItem('${scan.id}')" title="Delete Scan">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
  });

  container.innerHTML = html;
}

/**
 * Delete scan from history
 * @param {string} scanId 
 */
function deleteScanItem(scanId) {
  if (!window.AppState) return;

  const history = window.AppState.getState().scanHistory || [];
  const updated = history.filter(s => s.id !== scanId);

  window.AppState.updateState({
    scanHistory: updated
  });

  renderScanHistoryUI();
  renderCropHealthTimelineUI();
  if (window.showToast) window.showToast('Scan deleted from history.', 'info', 2000);
}

/**
 * Render Chronological Crop Health Timeline
 */
function renderCropHealthTimelineUI() {
  const container = document.getElementById('chealthTimelineList');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  const profile = state.farmerProfile || {};
  const history = state.scanHistory || [];
  const reports = state.outbreakReports || [];

  const timelineEvents = [
    {
      date: 'Today',
      title: `${profile.crop || 'Wheat'} Health Risk Status`,
      desc: `Risk Score: ${state.riskResult ? state.riskResult.score : 78}/100 (${state.riskResult ? state.riskResult.level : 'High'} Level). Monitored under ${profile.growthStage || 'Tillering'} stage.`,
      icon: 'fa-shield-halved',
      type: 'risk'
    }
  ];

  history.forEach(s => {
    timelineEvents.push({
      date: s.date || 'Recent',
      title: `Scan: ${s.diagnosis}`,
      desc: `Severity: ${s.severity || 'Early'} (${s.confidence ? Math.round(s.confidence * 100) + '% confidence' : 'Diagnosed'}). Photo archived locally.`,
      icon: 'fa-camera',
      type: 'scan'
    });
  });

  reports.forEach(r => {
    timelineEvents.push({
      date: r.date || 'Recent',
      title: `Community Outbreak Alert (${r.crop})`,
      desc: `${r.diseaseName} reported within ${r.distanceKm ? r.distanceKm.toFixed(1) : '12'} km radius.`,
      icon: 'fa-users',
      type: 'report'
    });
  });

  timelineEvents.push({
    date: profile.sowingDate || '2026-11-05',
    title: `${profile.crop || 'Wheat'} Crop Sown`,
    desc: `Certified seeds planted in ${profile.village || 'Sector 4'}, ${profile.district || 'Ludhiana'} field (${profile.soilType || 'Loam'}).`,
    icon: 'fa-seedling',
    type: 'sowing'
  });

  let html = '<div class="health-timeline">';
  timelineEvents.forEach(ev => {
    html += `
      <div class="timeline-item">
        <div class="timeline-marker"><i class="fa-solid ${ev.icon}"></i></div>
        <div style="background:var(--card-bg); padding:10px 12px; border-radius:12px; border:1px solid var(--card-border);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
            <strong style="font-size:0.85rem; color:var(--text-main);">${ev.title}</strong>
            <span style="font-size:0.7rem; color:var(--text-muted); font-weight:700;">${ev.date}</span>
          </div>
          <p style="font-size:0.78rem; color:var(--text-muted); margin:0;">${ev.desc}</p>
        </div>
      </div>
    `;
  });
  html += '</div>';

  container.innerHTML = html;
}

/**
 * Schedule Follow-up Monitor Scan (Step 8 Monitor integration)
 * @param {number} days 
 */
function scheduleFollowupScan(days = 5) {
  const state = window.AppState ? window.AppState.getState() : {};
  const crop = state.farmerProfile ? state.farmerProfile.crop : 'Wheat';

  const followupDate = new Date();
  followupDate.setDate(followupDate.getDate() + days);
  const dateStr = followupDate.toISOString().split('T')[0];

  const newTask = {
    id: `task_followup_${Date.now()}`,
    title: `Follow-up Monitor Scan for ${crop}`,
    date: dateStr,
    priority: 'High',
    status: 'pending',
    category: 'Crop Health Monitor'
  };

  if (window.AppState) {
    const tasks = window.AppState.getState().tasks || [];
    window.AppState.updateState({
      tasks: [newTask, ...tasks]
    });
  }

  if (window.showToast) window.showToast(`Scheduled follow-up monitor scan for ${dateStr}!`, 'success', 3500);
}

/**
 * Open Consent Modal before reporting outbreak
 */
function openCommunityReportConsentModal() {
  const state = window.AppState ? window.AppState.getState() : {};
  const crop = state.farmerProfile ? state.farmerProfile.crop : 'Wheat';
  const issue = state.riskResult && state.riskResult.topPossibleIssues && state.riskResult.topPossibleIssues[0] ?
    state.riskResult.topPossibleIssues[0].name : 'Yellow Rust (Stripe Rust)';

  let html = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
      <div>
        <h3 style="font-size:1.1rem; font-weight:800; color:var(--primary-mint);"><i class="fa-solid fa-user-shield me-1"></i> Location Privacy & Consent</h3>
        <p style="font-size:0.78rem; color:var(--text-muted);">Community Outbreak Advisory</p>
      </div>
      <button class="icon-btn" onclick="closeBottomSheet('locationConsentModal')"><i class="fa-solid fa-xmark"></i></button>
    </div>

    <div class="glass-card" style="margin-bottom:14px; background:#eff6ff; border-color:#bfdbfe;">
      <h4 style="font-size:0.88rem; font-weight:800; color:#1d4ed8; margin-bottom:8px;">
        <i class="fa-solid fa-shield-halved me-1"></i> Privacy Notice
      </h4>
      <p style="font-size:0.8rem; color:var(--text-main); margin-bottom:8px;">
        To protect your farm privacy, your <strong>exact GPS coordinates are NEVER shared</strong>.
      </p>
      <div style="font-size:0.76rem; color:var(--text-muted); background:#ffffff; padding:10px; border-radius:10px; border:1px solid #dbeafe;">
        ✔ Approximate location fuzzed within ~1.5 km radius.<br>
        ✔ Report item: <strong>${crop} • ${issue}</strong><br>
        ✔ Helps nearby farmers take timely preventative action.
      </div>
    </div>

    <div style="display:flex; gap:10px;">
      <button class="btn-primary" style="flex:1; justify-content:center;" onclick="submitCommunityReportWithConsent()">
        <i class="fa-solid fa-check me-1"></i> Agree & Share Report
      </button>
      <button class="btn-secondary" style="flex:1; justify-content:center;" onclick="closeBottomSheet('locationConsentModal')">
        Cancel
      </button>
    </div>
  `;

  let sheetModal = document.getElementById('locationConsentModal');
  if (!sheetModal) {
    sheetModal = document.createElement('div');
    sheetModal.id = 'locationConsentModal';
    sheetModal.className = 'bottom-sheet-modal';
    document.body.appendChild(sheetModal);
  }

  sheetModal.innerHTML = html;
  window.openBottomSheet('locationConsentModal');
}

/**
 * Submit Community Report with Fuzzed Location & Update Step 1 Risk
 */
function submitCommunityReportWithConsent() {
  const state = window.AppState ? window.AppState.getState() : {};
  const profile = state.farmerProfile || {};
  
  const baseLat = profile.lat || 30.9010;
  const baseLng = profile.lng || 75.8573;

  // Approximate Location Fuzzing (~1.5 km offset)
  const approxLat = baseLat + (Math.random() - 0.5) * 0.02;
  const approxLng = baseLng + (Math.random() - 0.5) * 0.02;

  const newReport = {
    id: `outbreak_${Date.now()}`,
    crop: profile.crop || 'Wheat',
    diseaseId: 'wheat_yellow_rust',
    diseaseName: 'Yellow Rust (Stripe Rust)',
    reporterName: `${profile.name || 'Farmer'} (Community Share)`,
    lat: approxLat,
    lng: approxLng,
    distanceKm: 8.5,
    date: new Date().toISOString().split('T')[0],
    severity: 'High'
  };

  const reports = state.outbreakReports || [];
  window.AppState.updateState({
    outbreakReports: [newReport, ...reports]
  });

  window.closeBottomSheet('locationConsentModal');

  // Re-render UI & Leaflet Map
  renderCommunityOutbreaksUI();
  initOutbreakMap();

  // Step 1 Risk Score reacts live!
  if (window.RiskEngine && window.renderRiskEngineUI) {
    window.renderRiskEngineUI();
  }

  if (window.showToast) window.showToast('Outbreak report shared! Step 1 Risk score updated.', 'warning', 3500);
}

/**
 * Render Nearby Outbreak List
 */
function renderCommunityOutbreaksUI() {
  const container = document.getElementById('communityOutbreakList');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  const reports = state.outbreakReports || [];

  if (reports.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:16px; color:var(--text-muted); background:var(--header-bg); border-radius:14px;">
        <i class="fa-solid fa-shield-cat fa-2x" style="margin-bottom:6px; opacity:0.5;"></i>
        <p style="font-size:0.82rem;">No nearby outbreak reports within selected radius.</p>
      </div>
    `;
    return;
  }

  let html = '';
  reports.forEach(r => {
    html += `
      <div class="task-item" style="padding:8px 0;">
        <i class="fa-solid fa-triangle-exclamation text-danger fa-lg"></i>
        <div style="flex:1; margin-left:8px;">
          <div class="task-title" style="font-size:0.85rem;">${r.diseaseName || 'Outbreak Report'}</div>
          <div class="task-meta" style="font-size:0.74rem;">${r.crop} • ${r.distanceKm ? r.distanceKm.toFixed(1) + ' km away' : 'Nearby'} • ${r.reporterName || 'Farmer'}</div>
        </div>
        <span class="badge badge-danger">${r.severity || 'High'}</span>
      </div>
    `;
  });

  container.innerHTML = html;
}

/**
 * Initialize Leaflet Outbreak Map
 */
function initOutbreakMap() {
  const mapEl = document.getElementById('outbreakMap');
  if (!mapEl || typeof L === 'undefined') return;

  const state = window.AppState ? window.AppState.getState() : {};
  const profile = state.farmerProfile || {};
  const lat = profile.lat || 30.9010;
  const lng = profile.lng || 75.8573;

  if (outbreakMapInstance) {
    outbreakMapInstance.remove();
    outbreakMapInstance = null;
  }

  outbreakMapInstance = L.map('outbreakMap').setView([lat, lng], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(outbreakMapInstance);

  // Farmer Home Marker
  L.marker([lat, lng]).addTo(outbreakMapInstance)
    .bindPopup(`<b>Your Field</b><br>${profile.village || 'Sector 4'}, ${profile.district || 'Ludhiana'}`);

  // Outbreak Reports Markers
  const reports = state.outbreakReports || [];
  reports.forEach(r => {
    if (r.lat && r.lng) {
      L.circleMarker([r.lat, r.lng], {
        color: '#dc2626',
        fillColor: '#f87171',
        fillOpacity: 0.6,
        radius: 9
      }).addTo(outbreakMapInstance)
        .bindPopup(`<b>${r.diseaseName}</b><br>Crop: ${r.crop}<br>Distance: ${r.distanceKm ? r.distanceKm.toFixed(1) + ' km' : 'Approximate'}`);
    }
  });
}

window.renderScanHistoryUI = renderScanHistoryUI;
window.deleteScanItem = deleteScanItem;
window.renderCropHealthTimelineUI = renderCropHealthTimelineUI;
window.scheduleFollowupScan = scheduleFollowupScan;
window.openCommunityReportConsentModal = openCommunityReportConsentModal;
window.submitCommunityReportWithConsent = submitCommunityReportWithConsent;
window.renderCommunityOutbreaksUI = renderCommunityOutbreaksUI;
window.initOutbreakMap = initOutbreakMap;
