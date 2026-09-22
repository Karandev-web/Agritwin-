// AgriPortal Vision - Digital Twin Dashboard & Reactive Intelligence Engine

/**
 * Render all sections of the Digital Twin Dashboard.
 * All original element IDs are preserved for backward-compatibility.
 * Additional summary-tile IDs (dtwinTile*) are populated for the new grouped layout.
 */
function renderDigitalTwinDashboard() {
  if (!window.AppState) return;

  const state    = window.AppState.getState();
  const profile  = state.farmerProfile  || {};
  const weather  = state.weather        || {};
  const soil     = state.soilMoisture   || {};
  const risk     = state.riskResult     || (window.RiskEngine ? window.RiskEngine.evaluateRisk() : {});

  // ── FORM FIELDS (edit inputs) ─────────────────────────────────────────────
  const paramArea       = document.getElementById('dtwinParamArea');
  const paramSoil       = document.getElementById('dtwinParamSoil');
  const paramCrop       = document.getElementById('dtwinParamCrop');
  const paramStage      = document.getElementById('dtwinParamStage');
  const paramIrrigation = document.getElementById('dtwinParamIrrigation');

  if (paramArea)       paramArea.value       = profile.fieldSizeAcres || 4.5;
  if (paramSoil)       paramSoil.value       = profile.soilType        || 'Loam (Alluvial)';
  if (paramCrop)       paramCrop.value       = profile.crop            || 'Wheat';
  if (paramStage)      paramStage.value      = profile.growthStage     || 'Tillering';
  if (paramIrrigation) paramIrrigation.value = profile.irrigation      || 'Drip System (Line A)';

  const _t = (key, fallback) => (window.t ? window.t(key, fallback) : fallback);

  // ── FOUR PRIMARY TILES (Directly below 3D Field) ───────────────────────────
  _setText('dtwinPrimaryArea', `${profile.fieldSizeAcres || 4.5} ${_t('acres', 'Acres')}`);
  _setText('dtwinPrimaryCrop', profile.crop || 'Wheat');
  _setText('dtwinPrimaryStage', profile.growthStage || 'Tillering');
  _setText('dtwinPrimarySoil', profile.soilType || 'Loam (Alluvial)');

  const primMoisture = document.getElementById('dtwinPrimaryMoisture');
  if (primMoisture) primMoisture.innerHTML = `${moistureVal}% <span class="stat-sub">${_t(moistureText.toLowerCase(), moistureText)}</span>`;
  _setText('dtwinPrimaryIrrigation', irrigationShort || _t('propIrrigation', 'Drip System'));
  _setText('dtwinPrimaryWaterNeed', `3,200 L / ${_t('acres', 'Acre')}`);
  _setText('dtwinPrimaryGroundwater', `42 ${_t('depthMeters', 'm depth')}`);

  const primTemp = document.getElementById('dtwinPrimaryTemp');
  if (primTemp) primTemp.innerHTML = `${weather.temp || 14}°C <span class="stat-sub">${_t('coolDewy', weather.condition || 'Cool & Dewy')}</span>`;
  _setText('dtwinPrimaryHumidity', `${weather.humidity || 86}%`);
  _setText('dtwinPrimaryRainfall', weather.rainfall || '0.0 mm');
  _setText('dtwinPrimaryWind', weather.wind || '6 km/h NNE');

  const riskLevel = risk.level || 'High';
  const riskScore = risk.score || 78;
  const cropName  = risk.crop  || profile.crop || 'Wheat';
  const topThreat = (risk.topPossibleIssues || [])[0] ? risk.topPossibleIssues[0].name : 'Yellow Rust';

  const primRisk = document.getElementById('dtwinPrimaryRiskScore');
  if (primRisk) primRisk.innerHTML = `${riskScore}<span class="stat-sub">/100 (${_t(riskLevel.toLowerCase(), riskLevel)})</span>`;
  _setText('dtwinPrimaryThreat', `${cropName} ${_t('propThreat', 'Disease')}`);
  _setText('dtwinPrimaryOutbreaks', `${(state.outbreakReports || []).length} ${_t('within25km', 'within 25km')}`);
  _setText('dtwinPrimaryTopIssue', topThreat);

  // 3D Visualization HUD Badge
  _setText('dtwinFieldCropBadge', `${profile.crop || 'Wheat'} · Plot A (${profile.growthStage || 'Tillering'})`);

  // Initialize or refresh active IoT sensor inspection drawer
  if (!window.activeFieldSensor) window.activeFieldSensor = 'soil';
  selectFieldSensor(window.activeFieldSensor, false);

  // ── GROUP 1 — FARM DETAILS summary tiles (kept for compatibility) ─────────
  _setText('dtwinTileFarmArea', `${profile.fieldSizeAcres || 4.5} Acres`);
  _setText('dtwinSoilType',    profile.soilType || 'Loam (Alluvial)');
  _setText('dtwinSoilPh',      '6.8');
  _setText('dtwinSoilMoisture',`${moistureVal}% (${moistureText})`);

  // ── GROUP 2 — CROP summary tiles ─────────────────────────────────────────
  _setText('dtwinTileCrop',  profile.crop        || 'Wheat');
  _setText('dtwinTileStage', profile.growthStage || 'Tillering');

  // Crop & Growth Stage detail card
  const cropStageCard = document.getElementById('dtwinCropStageCard');
  if (cropStageCard) {
    const sowingDate = profile.sowingDate || '2026-11-05';
    const daysActive = Math.max(0, Math.round(
      (Date.now() - new Date(sowingDate).getTime()) / 86400000
    ));
    cropStageCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:1.05rem; font-weight:900; color:var(--text-main);">${profile.crop || 'Wheat'}</span>
        <span class="badge badge-success">${profile.growthStage || 'Tillering'} Stage</span>
      </div>
      <div style="font-size:0.78rem; color:var(--text-muted);">
        Sown: <strong>${sowingDate}</strong> &nbsp;·&nbsp; Active for <strong>${daysActive} days</strong>
      </div>`;
  }

  // Historical crop health summary
  const historyContainer = document.getElementById('dtwinHealthHistorySummary');
  if (historyContainer) {
    const scanCount = (state.scanHistory || []).length;
    historyContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.9rem; font-weight:800; color:var(--text-main);">${scanCount} scan record${scanCount !== 1 ? 's' : ''}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">Overall health score: <strong>92% Optimal</strong></div>
        </div>
        <button class="btn-secondary" style="padding:6px 12px; font-size:0.76rem;" onclick="switchScreen('cropHealth','scanHistory')">
          View History
        </button>
      </div>`;
  }

  // ── GROUP 3 — WATER summary tiles ────────────────────────────────────────
  _setText('dtwinTileIrrigation', irrigationShort || 'Drip System');

  // Water intelligence detail
  const waterContainer = document.getElementById('dtwinWaterIntelContainer');
  if (waterContainer) {
    waterContainer.innerHTML = `
      <div style="background:var(--light-mint-bg); padding:12px; border-radius:12px; border:1px solid var(--card-border); margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span style="font-size:0.8rem; font-weight:800; color:var(--primary-mint);">
            <i class="fa-solid fa-droplet me-1"></i> Soil Moisture Probe
          </span>
          <span class="badge badge-success">Online · 98% Batt</span>
        </div>
        <div style="font-size:1.1rem; font-weight:800; color:var(--text-main);">${moistureVal}% current level</div>
        <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Target: 3,200 L / Acre</div>
      </div>
      <div style="background:var(--header-bg); padding:12px; border-radius:12px; border:1px solid var(--card-border);">
        <div style="font-size:0.8rem; font-weight:800; color:var(--text-main); margin-bottom:4px;">
          <i class="fa-solid fa-clock me-1"></i> Next Irrigation
        </div>
        <div style="font-size:0.78rem; color:var(--text-muted);">
          ${irrigationMethod} — Today at 5:30 PM (25 min runtime)
        </div>
      </div>`;
  }

  // ── GROUP 4 — WEATHER summary tiles ──────────────────────────────────────
  _setText('dtwinTileTemp',      `${weather.temp      || 14}°C`);
  _setText('dtwinTileHumidity',  `${weather.humidity  || 86}%`);
  _setText('dtwinTileCondition', weather.condition   || 'Cool & Dewy');

  // 7-Day weather forecast grid
  const weatherGrid = document.getElementById('dtwin7DayWeatherGrid');
  if (weatherGrid) {
    const days  = ['Today','Sun','Mon','Tue','Wed','Thu','Fri'];
    const temps = [weather.temp || 14, 15, 16, 14, 13, 15, 16];
    const hums  = [weather.humidity || 86, 82, 78, 85, 88, 80, 75];

    weatherGrid.innerHTML = days.map((day, i) => {
      const isRainy = hums[i] > 80;
      return `
        <div style="background:var(--card-bg); padding:8px 4px; border-radius:10px; border:1px solid var(--card-border); text-align:center;">
          <div style="font-size:0.7rem; font-weight:700; color:var(--text-muted);">${day}</div>
          <i class="fa-solid ${isRainy ? 'fa-cloud-rain' : 'fa-sun'}"
             style="margin:4px 0; color:${isRainy ? '#3b82f6' : '#d97706'};"></i>
          <div style="font-size:0.78rem; font-weight:800;">${temps[i]}°C</div>
          <div style="font-size:0.65rem; color:var(--text-muted);">${hums[i]}%</div>
        </div>`;
    }).join('');
  }

  // ── GROUP 5 — FARM RISK ───────────────────────────────────────────────────
  const riskAnalysisCard = document.getElementById('dtwinRiskAnalysisCard');
  if (riskAnalysisCard) {
    riskAnalysisCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.78rem; color:var(--text-muted); font-weight:700; margin-bottom:2px;">${cropName} Disease Risk</div>
          <div style="font-size:1rem; font-weight:800; color:var(--text-main);">Current Risk Level</div>
        </div>
        <span class="risk-score-badge risk-level-${riskLevel.toLowerCase()}">
          <i class="fa-solid fa-triangle-exclamation"></i> ${riskLevel} (${riskScore}/100)
        </span>
      </div>
      <div style="background:var(--card-border); height:8px; border-radius:999px; overflow:hidden; margin-bottom:12px;">
        <div style="height:100%; width:${riskScore}%;
             background:linear-gradient(90deg,#16a34a 0%,#d97706 50%,#dc2626 100%);
             transition:width 0.4s ease;"></div>
      </div>
      <div style="font-size:0.78rem; font-weight:800; color:var(--text-muted); margin-bottom:6px;">Why this risk?</div>
      <div style="display:flex; flex-wrap:wrap; gap:4px;">
        ${(risk.reasons || []).map(r => {
          let icon = 'fa-circle-info';
          if (r.toLowerCase().includes('humid'))  icon = 'fa-droplet';
          if (r.toLowerCase().includes('temp'))   icon = 'fa-temperature-half';
          if (r.toLowerCase().includes('stage'))  icon = 'fa-leaf';
          if (r.toLowerCase().includes('report')) icon = 'fa-users';
          if (r.toLowerCase().includes('soil'))   icon = 'fa-mountain-sun';
          return `<span class="risk-chip"><i class="fa-solid ${icon}"></i> ${r}</span>`;
        }).join('')}
      </div>`;
  }

  // Nearby disease reports
  const nearbyContainer = document.getElementById('dtwinNearbyReportsSummary');
  if (nearbyContainer) {
    const reportCount = (state.outbreakReports || []).length;
    nearbyContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.9rem; font-weight:800; color:${reportCount > 0 ? 'var(--badge-high)' : 'var(--primary-mint)'};">
            ${reportCount} outbreak report${reportCount !== 1 ? 's' : ''} active
          </div>
          <div style="font-size:0.75rem; color:var(--text-muted);">Within 25 km of your farm</div>
        </div>
        <button class="btn-secondary" style="padding:6px 12px; font-size:0.76rem;" onclick="switchScreen('cropHealth','healthHistory')">
          View Map
        </button>
      </div>`;
  }
}

/**
 * Handle interactive IoT sensor click/tap in the 3D Farm Field
 */
function selectFieldSensor(type, animate = true) {
  window.activeFieldSensor = type;

  // Update beacon UI highlight
  const beacons = document.querySelectorAll('.dtwin-sensor-beacon');
  beacons.forEach(b => b.classList.remove('active'));
  const activeBeacon = document.getElementById(`beacon-${type}`);
  if (activeBeacon) activeBeacon.classList.add('active');

  const drawer = document.getElementById('dtwinSensorDetailsCard');
  if (!drawer) return;

  const state   = window.AppState ? window.AppState.getState() : {};
  const profile = state.farmerProfile || {};
  const weather = state.weather       || {};
  const soil    = state.soilMoisture  || {};

  const iconEl   = document.getElementById('dtwinDrawerIcon');
  const titleEl  = document.getElementById('dtwinDrawerTitle');
  const subEl    = document.getElementById('dtwinDrawerSub');
  const statusEl = document.getElementById('dtwinDrawerStatus');
  const bodyEl   = document.getElementById('dtwinDrawerBody');
  const _t = (key, fallback) => (window.t ? window.t(key, fallback) : fallback);

  if (type === 'soil') {
    if (iconEl) iconEl.className = 'fa-solid fa-droplet text-mint';
    if (titleEl) titleEl.innerText = _t('sensorSoilName', 'Soil Moisture & pH Probe');
    if (subEl) subEl.innerText = `IoT Node #SM-01 · Zone A ${_t('depth15cm', 'Root Depth 15cm')}`;
    if (statusEl) {
      statusEl.className = 'badge badge-success';
      statusEl.innerText = `${_t('sensorStatusOnline', 'Online')} · 98% Batt`;
    }
    const val = soil.value || 64;
    const cond = val > 70 ? _t('high', 'High Moisture') : val < 45 ? _t('low', 'Dry Horizon') : _t('optimal', 'Optimal Moisture');
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricSoilMoisture', 'Moisture Level')}</div>
          <div class="dtwin-sensor-tile-val text-mint">${val}%</div>
          <div class="dtwin-sensor-tile-sub">${cond}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricSoilPh', 'Soil pH')}</div>
          <div class="dtwin-sensor-tile-val">6.8</div>
          <div class="dtwin-sensor-tile-sub">${_t('optimal', 'Neutral (Ideal)')}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricSoilType', 'Soil Type')}</div>
          <div class="dtwin-sensor-tile-val" style="font-size:0.85rem;">${profile.soilType || 'Loam (Alluvial)'}</div>
          <div class="dtwin-sensor-tile-sub">${_t('soilTypeLabel', 'Farm Baseline')}</div>
        </div>`;
    }
  } else if (type === 'weather') {
    if (iconEl) iconEl.className = 'fa-solid fa-cloud-sun text-amber';
    if (titleEl) titleEl.innerText = _t('sensorWeatherName', 'Ambient Micro-Weather Station');
    if (subEl) subEl.innerText = `IoT Node #WS-01 · ${_t('boundaryMast', 'Boundary Mast 3m Elevation')}`;
    if (statusEl) {
      statusEl.className = 'badge badge-success';
      statusEl.innerText = `${_t('sensorStatusOnline', 'Online')} · 100% Batt`;
    }
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricAirTemp', 'Temperature')}</div>
          <div class="dtwin-sensor-tile-val text-amber">${weather.temp || 14}°C</div>
          <div class="dtwin-sensor-tile-sub">${_t('weather', 'Leaf Micro-climate')}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricHumidity', 'Humidity')}</div>
          <div class="dtwin-sensor-tile-val text-amber">${weather.humidity || 86}%</div>
          <div class="dtwin-sensor-tile-sub">${_t('propHumidity', 'High Leaf Wetness')}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricCondition', 'Sky Condition')}</div>
          <div class="dtwin-sensor-tile-val" style="font-size:0.85rem;">${weather.condition || _t('coolDewy', 'Cool & Dewy')}</div>
          <div class="dtwin-sensor-tile-sub">${_t('radarTitle', 'Radar Synchronized')}</div>
        </div>`;
    }
  } else if (type === 'irrigation') {
    if (iconEl) iconEl.className = 'fa-solid fa-faucet-drip text-primary';
    if (titleEl) titleEl.innerText = _t('sensorIrrigationName', 'Smart Irrigation Valve & Flow Meter');
    if (subEl) subEl.innerText = `IoT Node #IV-01 · ${_t('manifoldA', 'Sub-line Manifold A')}`;
    if (statusEl) {
      statusEl.className = 'badge badge-success';
      statusEl.innerText = `${_t('active', 'Active')} · Drip Flow`;
    }
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricIrrigationMode', 'Delivery Mode')}</div>
          <div class="dtwin-sensor-tile-val text-primary" style="font-size:0.85rem;">${profile.irrigation || 'Drip System'}</div>
          <div class="dtwin-sensor-tile-sub">${_t('propIrrigation', 'Automated Line A')}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricWaterNeed', 'Water Need')}</div>
          <div class="dtwin-sensor-tile-val text-primary">3,200 L</div>
          <div class="dtwin-sensor-tile-sub">${_t('acres', 'Per Acre Target')}</div>
        </div>
        <div class="dtwin-sensor-tile">
          <div class="dtwin-sensor-tile-lbl">${_t('metricNextCycle', 'Next Schedule')}</div>
          <div class="dtwin-sensor-tile-val" style="font-size:0.85rem;">5:30 PM</div>
          <div class="dtwin-sensor-tile-sub">25 min runtime</div>
        </div>`;
    }
  }

  drawer.style.display = 'block';
}

/**
 * Close the IoT sensor inspection drawer
 */
function closeFieldSensorDrawer() {
  const drawer = document.getElementById('dtwinSensorDetailsCard');
  if (drawer) drawer.style.display = 'none';
  const beacons = document.querySelectorAll('.dtwin-sensor-beacon');
  beacons.forEach(b => b.classList.remove('active'));
  window.activeFieldSensor = null;
}

window.selectFieldSensor       = selectFieldSensor;
window.closeFieldSensorDrawer  = closeFieldSensorDrawer;

// ── Helper ────────────────────────────────────────────────────────────────────
function _setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}

/**
 * Save Farm Parameters & trigger full dashboard refresh.
 */
function saveFarmParameters() {
  const area       = parseFloat(document.getElementById('dtwinParamArea')?.value)        || 4.5;
  const soil       = document.getElementById('dtwinParamSoil')?.value                    || 'Loam (Alluvial)';
  const crop       = document.getElementById('dtwinParamCrop')?.value                    || 'Wheat';
  const stage      = document.getElementById('dtwinParamStage')?.value                   || 'Tillering';
  const irrigation = document.getElementById('dtwinParamIrrigation')?.value              || 'Drip System (Line A)';

  if (window.AppState) {
    window.AppState.updateState({
      farmerProfile: {
        ...window.AppState.getState().farmerProfile,
        fieldSizeAcres: area,
        soilType:       soil,
        crop:           crop,
        growthStage:    stage,
        irrigation:     irrigation
      }
    });
  }

  if (window.RiskEngine && window.renderRiskEngineUI) window.renderRiskEngineUI();
  renderDigitalTwinDashboard();

  if (window.showToast) window.showToast('Farm details saved — Digital Twin updated!', 'success', 3000);
}

/**
 * Export action plan tasks to Planner in one tap.
 */
function sendActionPlanToPlanner() {
  const state     = window.AppState ? window.AppState.getState() : {};
  const crop      = state.farmerProfile?.crop || 'Wheat';
  const topThreat = state.riskResult?.topPossibleIssues?.[0]?.name || 'Yellow Rust';
  const dateStr   = new Date().toISOString().split('T')[0];

  const actionTasks = [
    { id:`task_a1_${Date.now()}`, title:`Preventive spray for ${topThreat} (${crop})`,
      date:dateStr, priority:'High',   status:'pending', category:'Disease Control'   },
    { id:`task_a2_${Date.now()}`, title:`Run drip irrigation Line A (3,200 L/Acre)`,
      date:dateStr, priority:'High',   status:'pending', category:'Irrigation'        },
    { id:`task_a3_${Date.now()}`, title:`Field aeration & weed clearance`,
      date:dateStr, priority:'Medium', status:'pending', category:'Field Maintenance' }
  ];

  if (window.AppState) {
    const existing = window.AppState.getState().tasks || [];
    window.AppState.updateState({ tasks: [...actionTasks, ...existing] });
  }

  if (window.showToast) window.showToast('3 tasks sent to Planner!', 'success', 3000);
  if (window.switchScreen) window.switchScreen('planner');
}

window.renderDigitalTwinDashboard = renderDigitalTwinDashboard;
window.saveFarmParameters          = saveFarmParameters;
window.sendActionPlanToPlanner     = sendActionPlanToPlanner;
