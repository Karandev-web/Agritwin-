// AgriPortal Vision - Step 10 Global Search Engine

/**
 * Open Global Search Modal
 */
function openGlobalSearchModal() {
  const modal = document.getElementById('globalSearchModal');
  if (modal) {
    modal.classList.add('active');
    setTimeout(() => {
      const input = document.getElementById('globalSearchInput');
      if (input) input.focus();
    }, 100);
  }
}

/**
 * Execute Global Search across Fields, Tasks, Scans, and Diseases
 * @param {string} queryStr 
 */
function runGlobalSearch(queryStr = '') {
  const query = (queryStr || '').toLowerCase().trim();
  const resultsContainer = document.getElementById('globalSearchResults');
  if (!resultsContainer) return;

  if (!query) {
    resultsContainer.innerHTML = `
      <div style="text-align:center; padding:24px; color:var(--text-muted);">
        <i class="fa-solid fa-magnifying-glass fa-2x" style="margin-bottom:8px; opacity:0.4;"></i>
        <p style="font-size:0.85rem;">Type to search fields, tasks, scans, and disease database.</p>
      </div>
    `;
    return;
  }

  const state = window.AppState ? window.AppState.getState() : {};
  const tasks = state.tasks || [];
  const scans = state.scanHistory || [];
  const profile = state.farmerProfile || {};

  let results = {
    fields: [],
    tasks: [],
    scans: [],
    diseases: []
  };

  // 1. Search Fields & Soil
  if ((profile.crop || '').toLowerCase().includes(query) || (profile.soilType || '').toLowerCase().includes(query) || (profile.district || '').toLowerCase().includes(query)) {
    results.fields.push({
      title: `${profile.crop || 'Primary Crop'} Field (${profile.farmArea || '4.5'} Acres)`,
      sub: `Soil: ${profile.soilType || 'Loam'} • ${profile.district || 'Ludhiana'}, ${profile.state || 'Punjab'}`,
      action: () => { window.switchScreen('digitalTwin'); }
    });
  }

  // 2. Search Tasks
  tasks.forEach(t => {
    if ((t.title || '').toLowerCase().includes(query) || (t.category || '').toLowerCase().includes(query)) {
      results.tasks.push({
        title: t.title,
        sub: `Category: ${t.category || 'Farm Task'} • Status: ${t.status}`,
        isDisease: t.isDisease,
        action: () => { window.switchScreen('planner'); }
      });
    }
  });

  // 3. Search Scan History
  scans.forEach(s => {
    if ((s.possibleIssue || '').toLowerCase().includes(query) || (s.severity || '').toLowerCase().includes(query) || (s.crop || '').toLowerCase().includes(query)) {
      results.scans.push({
        title: s.possibleIssue,
        sub: `Severity: ${s.severity} • Confidence: ${s.confidence}% • Date: ${s.date}`,
        action: () => { window.switchScreen('cropHealth', 'scanHistory'); }
      });
    }
  });

  // 4. Search Disease Knowledge Base
  const diseaseDB = [
    { name: "Yellow Rust (Stripe Rust)", crop: "Wheat", symptoms: "Linear yellow pustules along leaf veins", category: "Disease" },
    { name: "Powdery Mildew", crop: "Wheat", symptoms: "White fluffy powder patches on leaves", category: "Disease" },
    { name: "Wheat Aphids", crop: "Wheat", symptoms: "Small green insects sucking sap", category: "Pest" },
    { name: "Rice Blast", crop: "Rice", symptoms: "Spindle-shaped lesions with gray centers", category: "Disease" },
    { name: "Nitrogen Deficiency", crop: "All Crops", symptoms: "Yellowing starting from tip of older leaves", category: "Nutrient" },
    { name: "Potassium Deficiency", crop: "All Crops", symptoms: "Yellowing and leaf margin scorching", category: "Nutrient" }
  ];

  diseaseDB.forEach(d => {
    if (d.name.toLowerCase().includes(query) || d.crop.toLowerCase().includes(query) || d.symptoms.toLowerCase().includes(query)) {
      results.diseases.push({
        title: d.name,
        sub: `Target Crop: ${d.crop} • Category: ${d.category} • ${d.symptoms}`,
        action: () => { window.switchScreen('cropHealth', 'scanner'); }
      });
    }
  });

  const totalMatches = results.fields.length + results.tasks.length + results.scans.length + results.diseases.length;

  if (totalMatches === 0) {
    resultsContainer.innerHTML = `
      <div style="text-align:center; padding:24px; color:var(--text-muted);">
        <i class="fa-solid fa-folder-open fa-2x" style="margin-bottom:8px; opacity:0.4;"></i>
        <p style="font-size:0.85rem;">No matches found for "${queryStr}".</p>
      </div>
    `;
    return;
  }

  let html = '';

  if (results.fields.length > 0) {
    html += `<div style="font-size:0.75rem; font-weight:800; color:var(--primary-mint); text-transform:uppercase; margin-bottom:6px;">🌾 Fields & Soil (${results.fields.length})</div>`;
    results.fields.forEach(item => {
      html += `
        <div class="task-item" style="cursor:pointer; margin-bottom:8px;" onclick="closeModal('globalSearchModal'); (${item.action.toString()})();">
          <i class="fa-solid fa-vector-square text-primary me-2"></i>
          <div style="flex:1;">
            <div class="task-title" style="font-weight:700;">${item.title}</div>
            <div class="task-meta">${item.sub}</div>
          </div>
          <i class="fa-solid fa-chevron-right text-muted"></i>
        </div>
      `;
    });
  }

  if (results.tasks.length > 0) {
    html += `<div style="font-size:0.75rem; font-weight:800; color:var(--primary-mint); text-transform:uppercase; margin-top:12px; margin-bottom:6px;">📋 Farm Tasks (${results.tasks.length})</div>`;
    results.tasks.forEach(item => {
      html += `
        <div class="task-item" style="cursor:pointer; margin-bottom:8px;" onclick="closeModal('globalSearchModal'); (${item.action.toString()})();">
          <i class="fa-solid fa-calendar-check ${item.isDisease ? 'text-danger' : 'text-success'} me-2"></i>
          <div style="flex:1;">
            <div class="task-title" style="font-weight:700;">${item.title}</div>
            <div class="task-meta">${item.sub}</div>
          </div>
          <i class="fa-solid fa-chevron-right text-muted"></i>
        </div>
      `;
    });
  }

  if (results.scans.length > 0) {
    html += `<div style="font-size:0.75rem; font-weight:800; color:var(--primary-mint); text-transform:uppercase; margin-top:12px; margin-bottom:6px;">📷 Scan History (${results.scans.length})</div>`;
    results.scans.forEach(item => {
      html += `
        <div class="task-item" style="cursor:pointer; margin-bottom:8px;" onclick="closeModal('globalSearchModal'); (${item.action.toString()})();">
          <i class="fa-solid fa-leaf text-warning me-2"></i>
          <div style="flex:1;">
            <div class="task-title" style="font-weight:700;">${item.title}</div>
            <div class="task-meta">${item.sub}</div>
          </div>
          <i class="fa-solid fa-chevron-right text-muted"></i>
        </div>
      `;
    });
  }

  if (results.diseases.length > 0) {
    html += `<div style="font-size:0.75rem; font-weight:800; color:var(--primary-mint); text-transform:uppercase; margin-top:12px; margin-bottom:6px;">📖 Disease Knowledge Base (${results.diseases.length})</div>`;
    results.diseases.forEach(item => {
      html += `
        <div class="task-item" style="cursor:pointer; margin-bottom:8px;" onclick="closeModal('globalSearchModal'); (${item.action.toString()})();">
          <i class="fa-solid fa-book-medical text-danger me-2"></i>
          <div style="flex:1;">
            <div class="task-title" style="font-weight:700;">${item.title}</div>
            <div class="task-meta">${item.sub}</div>
          </div>
          <i class="fa-solid fa-chevron-right text-muted"></i>
        </div>
      `;
    });
  }

  resultsContainer.innerHTML = html;
}

window.openGlobalSearchModal = openGlobalSearchModal;
window.runGlobalSearch = runGlobalSearch;
