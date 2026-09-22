// AgriPortal Vision - Step 8 Planner & Task Management Engine

const DEFAULT_PLANNER_TASKS = [
  {
    id: "task_d1",
    title: "Propiconazole 25% EC Foliar Spray (Wheat Yellow Rust)",
    date: new Date().toISOString().split('T')[0],
    priority: "High",
    status: "pending",
    category: "Disease Control",
    isDisease: true,
    meta: "Dosage: 1ml/L • Clear morning spray before 10 AM"
  },
  {
    id: "task_d2",
    title: "Field Aeration & Clearing Stand Water",
    date: new Date().toISOString().split('T')[0],
    priority: "High",
    status: "pending",
    category: "Disease Control",
    isDisease: true,
    meta: "Reduce canopy micro-climate humidity"
  },
  {
    id: "task_i1",
    title: "Run Line A Drip Irrigation Cycle",
    date: new Date().toISOString().split('T')[0],
    priority: "Medium",
    status: "pending",
    category: "Irrigation",
    isDisease: false,
    meta: "Target: 3,200 Liters / Acre at 5:30 PM"
  },
  {
    id: "task_f1",
    title: "Urea Nitrogen Top-Dressing (Tillering Stage)",
    date: new Date().toISOString().split('T')[0],
    priority: "Medium",
    status: "pending",
    category: "Fertilizer",
    isDisease: false,
    meta: "Dosage: 45 kg/acre • Apply at soil moisture 64%"
  }
];

/**
 * Render Tasks in Planner sub-views with Disease Tasks sorted first
 * @param {string} filterTab 
 */
function renderPlannerTasks(filterTab = 'today') {
  let container = document.getElementById('plannerTaskList');
  if (filterTab === 'disease') {
    container = document.getElementById('plannerDiseaseTaskList') || container;
  }
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  let tasks = state.tasks || DEFAULT_PLANNER_TASKS;

  // Filter tasks based on selected sub-tab
  const todayStr = new Date().toISOString().split('T')[0];

  if (filterTab === 'disease') {
    tasks = tasks.filter(t => t.isDisease || (t.category || '').toLowerCase().includes('disease'));
  } else if (filterTab === 'today') {
    tasks = tasks.filter(t => t.date === todayStr || t.priority === 'High');
  } else if (filterTab === 'upcoming') {
    tasks = tasks.filter(t => t.date > todayStr);
  } else if (filterTab === 'irrigation') {
    tasks = tasks.filter(t => (t.category || '').toLowerCase().includes('irrigation'));
  } else if (filterTab === 'fertilizer') {
    tasks = tasks.filter(t => (t.category || '').toLowerCase().includes('fertilizer'));
  } else if (filterTab === 'protection') {
    tasks = tasks.filter(t => (t.category || '').toLowerCase().includes('protection') || t.isDisease);
  }

  // Sort Disease-tagged tasks to the top!
  tasks.sort((a, b) => {
    if (a.isDisease && !b.isDisease) return -1;
    if (!a.isDisease && b.isDisease) return 1;
    if (a.status === 'pending' && b.status === 'completed') return -1;
    if (a.status === 'completed' && b.status === 'pending') return 1;
    return 0;
  });

  const _t = (key, fallback) => (window.t ? window.t(key, fallback) : fallback);

  if (tasks.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:24px; color:var(--text-muted);">
        <i class="fa-solid fa-list-check fa-2x" style="margin-bottom:8px; opacity:0.5;"></i>
        <p style="font-size:0.85rem;">${_t('noTasksToday', 'No tasks found for this category.')}</p>
      </div>
    `;
    return;
  }

  let html = '';
  tasks.forEach(task => {
    const isDone = task.status === 'completed';
    const isDisease = task.isDisease || (task.category || '').toLowerCase().includes('disease');
    const badgeClass = isDisease ? 'badge-danger' : (task.priority === 'High' ? 'badge-warning' : 'badge-success');
    const priorityLabel = isDisease 
      ? _t('priorityCritical', 'Disease Priority') 
      : _t((task.priority || 'Normal').toLowerCase(), task.priority || 'Normal');

    html += `
      <div class="task-item ${isDisease ? 'disease-task-item' : ''}">
        <input type="checkbox" id="pl_task_cb_${task.id}" class="task-checkbox" ${isDone ? 'checked' : ''} onchange="togglePlannerTaskCompletion('${task.id}')" aria-label="Toggle task ${task.id}">
        <label for="pl_task_cb_${task.id}" style="flex:1; min-width:0; margin:0; cursor:pointer;">
          <div class="task-title ${isDone ? 'completed-strikethrough' : ''}" style="font-size:0.88rem; font-weight:700;">
            ${isDisease ? '<i class="fa-solid fa-shield-halved text-danger me-1"></i>' : ''}
            ${task.title}
          </div>
          <div class="task-meta" style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">
            ${task.category || 'Farm Task'} • ${task.date || _t('today', 'Today')} ${task.meta ? `• ${task.meta}` : ''}
          </div>
        </label>
        <span class="badge ${badgeClass}">${priorityLabel}</span>
      </div>
    `;
  });

  container.innerHTML = html;
}

/**
 * Toggle Task Completion (Real-time syncs to Home & Timeline!)
 * @param {string} taskId 
 */
function togglePlannerTaskCompletion(taskId) {
  if (!window.AppState) return;

  const state = window.AppState.getState();
  let tasks = state.tasks || DEFAULT_PLANNER_TASKS;

  const targetTask = tasks.find(t => t.id === taskId);
  if (targetTask) {
    targetTask.status = targetTask.status === 'completed' ? 'pending' : 'completed';

    window.AppState.updateState({
      tasks: [...tasks]
    });

    // Re-render Planner UI
    renderPlannerTasks();

    // Re-render Home Critical Tasks Card
    renderHomeCriticalTasks();

    // Re-render Crop Health Timeline
    if (window.renderCropHealthTimelineUI) {
      window.renderCropHealthTimelineUI();
    }

    if (window.showToast) {
      const _t = (key, fallback) => (window.t ? window.t(key, fallback) : fallback);
      const statusText = targetTask.status === 'completed' ? _t('completed', 'completed') : _t('pending', 'pending');
      window.showToast(
        `${targetTask.title}: ${statusText}`,
        targetTask.status === 'completed' ? 'success' : 'info',
        3000
      );
    }
  }
}

/**
 * Render Daily Tasks Section on Home Screen (Synchronized with Planner)
 */
function renderHomeDailyTasks() {
  const container = document.getElementById('homeDailyTasksList') || document.getElementById('homeCriticalTaskContainer');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  let tasks = state.tasks || DEFAULT_PLANNER_TASKS;

  // If AppState does not have tasks initialized, save them to state
  if (window.AppState && (!state.tasks || state.tasks.length === 0)) {
    window.AppState.updateState({ tasks: [...DEFAULT_PLANNER_TASKS] });
    tasks = DEFAULT_PLANNER_TASKS;
  }

  // Filter tasks for Today (date match or High Priority)
  const todayStr = new Date().toISOString().split('T')[0];
  let todayTasks = tasks.filter(t => t.date === todayStr || t.priority === 'High');
  if (todayTasks.length === 0) {
    todayTasks = tasks.slice(0, 4);
  }

  // Sort: Disease control priority first, then pending before completed
  todayTasks.sort((a, b) => {
    if (a.isDisease && !b.isDisease) return -1;
    if (!a.isDisease && b.isDisease) return 1;
    if (a.status === 'pending' && b.status === 'completed') return -1;
    if (a.status === 'completed' && b.status === 'pending') return 1;
    return 0;
  });

  const pendingCount = todayTasks.filter(t => t.status === 'pending').length;
  const completedCount = todayTasks.length - pendingCount;

  // Update badge on Home card
  const badge = document.getElementById('homeDailyTasksBadge');
  if (badge) {
    badge.innerText = `${completedCount}/${todayTasks.length} ${window.t('doneBadge', 'Done')}`;
    badge.className = `badge ${completedCount === todayTasks.length ? 'badge-success' : (pendingCount > 0 ? 'badge-warning' : 'badge-success')}`;
  }

  if (todayTasks.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:16px; color:var(--text-muted);">
        <i class="fa-solid fa-circle-check fa-2x text-success" style="margin-bottom:6px;"></i>
        <p style="font-size:0.82rem; font-weight:700; color:var(--text-main);">${window.t('allDailyTasksCompleted', 'All daily tasks completed!')}</p>
      </div>
    `;
    return;
  }

  let html = '';
  todayTasks.forEach(task => {
    const isDone = task.status === 'completed';
    const isDisease = task.isDisease || (task.category || '').toLowerCase().includes('disease');
    const badgeClass = isDisease ? 'badge-danger' : (task.priority === 'High' ? 'badge-warning' : 'badge-success');

    html += `
      <div class="task-item ${isDisease ? 'disease-task-item' : ''}" style="padding:10px 0; border-bottom:1px solid var(--card-border);">
        <input type="checkbox" id="home_task_cb_${task.id}" class="task-checkbox" ${isDone ? 'checked' : ''} onchange="togglePlannerTaskCompletion('${task.id}')" aria-label="Toggle task ${task.id}">
        <label for="home_task_cb_${task.id}" style="flex:1; min-width:0; margin:0; cursor:pointer;">
          <div class="task-title ${isDone ? 'completed-strikethrough' : ''}" style="font-size:0.86rem; font-weight:700; word-break:break-word;">
            ${isDisease ? '<i class="fa-solid fa-shield-halved text-danger me-1"></i>' : ''}
            ${task.title}
          </div>
          <div class="task-meta" style="font-size:0.73rem; color:var(--text-muted); margin-top:2px;">
            ${task.category || 'Farm Task'} • ${task.date || 'Today'} ${task.meta ? `• ${task.meta}` : ''}
          </div>
        </label>
        <span class="badge ${badgeClass}" style="flex-shrink:0; font-size:0.65rem;">
          ${isDisease ? window.t('disease', 'Disease') : window.t(task.priority ? task.priority.toLowerCase() : 'normal', task.priority || 'Normal')}
        </span>
      </div>
    `;
  });

  container.innerHTML = html;
}

/**
 * Backward compatibility alias for renderHomeCriticalTasks
 */
function renderHomeCriticalTasks() {
  renderHomeDailyTasks();
}

/**
 * Toggle Browser Notification Reminders (Requests permission ONLY on explicit toggle click)
 */
function toggleBrowserNotificationReminders(inputEl) {
  if (!inputEl) return;

  if (inputEl.checked) {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          if (window.showToast) window.showToast('Browser notification reminders enabled!', 'success', 3000);
          new Notification('AgriTwin Reminders Enabled', {
            body: 'You will receive timely advisories for disease sprays and drip cycles.',
            icon: 'https://cdn-icons-png.flaticon.com/512/2913/2913520.png'
          });
        } else {
          inputEl.checked = false;
          if (window.showToast) window.showToast('Notification permission denied by browser settings.', 'warning', 3000);
        }
      });
    } else {
      inputEl.checked = false;
      if (window.showToast) window.showToast('Browser does not support notifications.', 'warning', 3000);
    }
  } else {
    if (window.showToast) window.showToast('Notification reminders turned off.', 'info', 2000);
  }
}

window.renderPlannerTasks = renderPlannerTasks;
window.togglePlannerTaskCompletion = togglePlannerTaskCompletion;
window.renderHomeDailyTasks = renderHomeDailyTasks;
window.renderHomeCriticalTasks = renderHomeDailyTasks;
window.toggleBrowserNotificationReminders = toggleBrowserNotificationReminders;

// ── SMART CROP CALENDAR DATA ─────────────────────────────────────────────────
// Tailored with agricultural accuracy, bilingual stages, and actionable advice.

const CROP_CALENDAR_DB = {
  'wheat': {
    name: 'Wheat (गेहूं / ਕਣਕ)',
    season: 'Rabi Season',
    seasonMonths: 'Oct – Apr',
    totalDays: 150,
    idealTemp: '15°C – 25°C',
    targetMoisture: '60% – 70%',
    criticalNutrient: 'Nitrogen (Urea)',
    stages: [
      {
        id: 'sowing',
        name: 'Sowing (बुवाई)',
        stageKey: 'sowing',
        days: '1 – 15',
        month: 'OCT',
        icon: 'fa-solid fa-seedling',
        summary: 'Seedbed preparation and sowing at 4-5 cm depth with certified seed.',
        water: 'Pre-sowing irrigation (Rauni). Ensure uniform moisture before seed drill.',
        fertilizer: 'DAP (55 kg/acre) basal dose + Zinc Sulphate (10 kg/acre).',
        protection: 'Treat seeds with Trichoderma viride or Carbendazim (2g/kg) to prevent root rot.'
      },
      {
        id: 'germination',
        name: 'Crown Root / CRI (ताज जड़)',
        stageKey: 'germination',
        days: '16 – 35',
        month: 'NOV',
        icon: 'fa-solid fa-plant-wilt',
        summary: 'Crown root initiation at Day 21. The single most yield-critical phase.',
        water: 'Most critical 1st irrigation at Day 21. Water stress here permanently cuts yield.',
        fertilizer: '1st top dressing: Urea (45 kg/acre) immediately following first irrigation.',
        protection: 'Weed check for Phalaris minor (Gulli Danda). Apply Clodinafop if weed flushes.'
      },
      {
        id: 'tillering',
        name: 'Tillering (कल्ले फूटना)',
        stageKey: 'tillering',
        days: '36 – 60',
        month: 'DEC',
        icon: 'fa-solid fa-wheat-awn',
        summary: 'Shoots and tillers multiply rapidly, establishing the plant population.',
        water: '2nd irrigation cycle (maintain 65% moisture). Avoid standing water pools.',
        fertilizer: '2nd Urea top-dress (40 kg/acre). Keep soil moist for optimal uptake.',
        protection: 'Yellow Rust scouting: inspect lower leaf undersides for bright yellow spore stripes.'
      },
      {
        id: 'jointing',
        name: 'Jointing (गांठ बनना)',
        stageKey: 'jointing',
        days: '61 – 90',
        month: 'JAN',
        icon: 'fa-solid fa-leaf',
        summary: 'Stem nodes elongate and earhead formation begins inside the sheath.',
        water: '3rd irrigation at jointing stage. Maintain steady moisture in the root zone.',
        fertilizer: 'Foliar spray of 19:19:19 NPK (1 kg/acre) to strengthen elongating stems.',
        protection: 'Scout for Aphids (chepa) and powdery mildew. Spray Neem oil or Imidacloprid if needed.'
      },
      {
        id: 'heading',
        name: 'Heading & Flowering (बाली निकलना)',
        stageKey: 'heading',
        days: '91 – 115',
        month: 'FEB',
        icon: 'fa-solid fa-spa',
        summary: 'Earheads emerge fully and pollination occurs. Highly sensitive to heat & stress.',
        water: '4th light irrigation on calm (low wind) days to prevent crop lodging (falling).',
        fertilizer: 'Foliar Boron 20% (200 g/acre) to enhance spikelet fertility and grain set.',
        protection: 'Preventive/curative spray of Propiconazole 25% EC (200 ml/acre) if rust appears.'
      },
      {
        id: 'grainfill',
        name: 'Grain Filling / Dough (दाना भरना)',
        stageKey: 'grain filling',
        days: '116 – 135',
        month: 'MAR',
        icon: 'fa-solid fa-sun',
        summary: 'Starch fills the grain; transitions from milky sap to firm dough.',
        water: 'Final light irrigation to protect grain weight against early rising heat waves.',
        fertilizer: 'Potassium Nitrate (13:0:45) foliar spray (2 kg/acre) to prevent shriveled grain.',
        protection: 'Watch for Armyworm and bird damage. Prepare harvesting machinery.'
      },
      {
        id: 'harvest',
        name: 'Maturity & Harvest (कटाई)',
        stageKey: 'maturity',
        days: '136 – 150',
        month: 'APR',
        icon: 'fa-solid fa-tractor',
        summary: 'Crop turns golden-yellow; grains become hard and crack under teeth.',
        water: 'Stop all irrigation 15 days before harvest to allow straw to dry completely.',
        fertilizer: 'No fertilizer needed.',
        protection: 'Combine harvest when grain moisture is below 12%. Store in dry, fumigated bins.'
      }
    ],
    milestone: 'Watch for Yellow Rust during Tillering–Heading stage (Dec–Feb). Maintain 65% soil moisture.',
  },

  'cotton': {
    name: 'BT Cotton (कपास / ਨਰਮਾ)',
    season: 'Kharif Season',
    seasonMonths: 'May – Dec',
    totalDays: 180,
    idealTemp: '24°C – 35°C',
    targetMoisture: '65% – 75%',
    criticalNutrient: 'Potash (K2O)',
    stages: [
      {
        id: 'sowing',
        name: 'Sowing & Emergence (बुवाई)',
        stageKey: 'sowing',
        days: '1 – 20',
        month: 'MAY',
        icon: 'fa-solid fa-seedling',
        summary: 'Ridge planting with certified hybrid seeds at 67.5 x 60 cm spacing.',
        water: 'Pre-sowing irrigation and initial light furrow irrigation for uniform emergence.',
        fertilizer: 'Basal dose: DAP (50 kg) + MOP (30 kg) + Zinc Sulphate (10 kg/acre).',
        protection: 'Imidacloprid seed treatment to protect seedlings from early sucking pests.'
      },
      {
        id: 'seedling',
        name: 'Seedling / Thinning (शुरुआती पौधा)',
        stageKey: 'seedling',
        days: '21 – 45',
        month: 'JUN',
        icon: 'fa-solid fa-plant-wilt',
        summary: 'Thinning to retain one robust seedling per hill at 3-4 weeks.',
        water: 'Intermittent furrow irrigation depending on rainfall; avoid water stagnation.',
        fertilizer: '1st top dressing: Urea (30 kg/acre) applied along plant rows.',
        protection: 'Scout leaf undersides for Jassids, Thrips, and Cotton Fleahopper.'
      },
      {
        id: 'vegetative',
        name: 'Vegetative Growth (वानस्पतिक बढ़वार)',
        stageKey: 'vegetative',
        days: '46 – 75',
        month: 'JUL',
        icon: 'fa-solid fa-leaf',
        summary: 'Rapid sympodial branching and strong canopy development.',
        water: 'Maintain steady soil moisture. Irrigate if rain dry spell exceeds 10 days.',
        fertilizer: '2nd Urea top-dress (35 kg/acre) + Magnesium Sulphate (10 kg/acre).',
        protection: 'Hoeing and weed management. Inspect for Whitefly (Bemisia tabaci).'
      },
      {
        id: 'squaring',
        name: 'Squaring (फूल की कली / डोडी)',
        stageKey: 'squaring',
        days: '76 – 105',
        month: 'AUG',
        icon: 'fa-solid fa-spa',
        summary: 'Flower buds (squares) form; moisture stress now leads to square shedding.',
        water: 'Crucial moisture window. Water stress causes premature square and boll drop.',
        fertilizer: 'Foliar spray of 00:52:34 (1.5 kg/acre) to support square retention.',
        protection: 'Spray Neem formulation (1500 ppm) or Flonicamid if Whitefly exceeds ETL (6-8/leaf).'
      },
      {
        id: 'flowering',
        name: 'Flowering & Boll Set (फूल और टिंडे)',
        stageKey: 'flowering',
        days: '106 – 135',
        month: 'SEP',
        icon: 'fa-solid fa-wheat-awn',
        summary: 'Yellow flowers bloom and form small developing bolls. Peak nutrient demand.',
        water: 'Peak water requirement stage. Alternate furrow irrigation to save water.',
        fertilizer: 'Potassium Nitrate 13:0:45 foliar spray (2 kg/acre) for boll weight.',
        protection: 'Install Pheromone traps for Pink Bollworm (8 traps/acre). Scout rosette flowers.'
      },
      {
        id: 'bollform',
        name: 'Boll Development (टिंडे का विकास)',
        stageKey: 'boll formation',
        days: '136 – 165',
        month: 'OCT',
        icon: 'fa-solid fa-sun',
        summary: 'Bolls swell and internal lint fibers mature; tapering off nitrogen.',
        water: 'Light irrigation only. Excess water delays maturity and invites boll rot.',
        fertilizer: 'Foliar Boron 20% (250 g/acre) to strengthen fiber quality and boll opening.',
        protection: 'Monitor Pink Bollworm larval entry in green bolls; spray Profenofos if needed.'
      },
      {
        id: 'harvest',
        name: 'Boll Bursting & Picking (चुगाई)',
        stageKey: 'boll bursting',
        days: '166 – 180',
        month: 'NOV',
        icon: 'fa-solid fa-tractor',
        summary: 'Bolls burst open into fluffy white cotton; multiple picking rounds.',
        water: 'Completely stop irrigation 20 days prior to final picking.',
        fertilizer: 'No fertilizer needed.',
        protection: 'Pick clean cotton in dry morning hours. Keep free of dry leaves and trash.'
      }
    ],
    milestone: 'Boll formation peak — monitor Pink Bollworm pheromone traps. Taper off irrigation.',
  },

  'rice': {
    name: 'Rice / Paddy (धान / ਝੋਨਾ)',
    season: 'Kharif Season',
    seasonMonths: 'Jun – Nov',
    totalDays: 140,
    idealTemp: '22°C – 32°C',
    targetMoisture: '80% – 90%',
    criticalNutrient: 'Potassium (K2O)',
    stages: [
      {
        id: 'nursery',
        name: 'Nursery & Sowing (पौधशाला)',
        stageKey: 'nursery',
        days: '1 – 25',
        month: 'JUN',
        icon: 'fa-solid fa-seedling',
        summary: 'Raised nursery beds with salt-water selected, fungicide-treated seeds.',
        water: 'Keep nursery soil consistently moist without complete submergence.',
        fertilizer: 'Basal DAP (1 kg/100 sq.m nursery area) + Zinc Sulphate.',
        protection: 'Seed treatment with Carbendazim (2g/kg) against seed-borne pathogens.'
      },
      {
        id: 'transplant',
        name: 'Transplanting (रोपाई)',
        stageKey: 'transplanting',
        days: '26 – 45',
        month: 'JUL',
        icon: 'fa-solid fa-plant-wilt',
        summary: 'Transplant 21-day old seedlings, 2-3 per hill at 20 x 15 cm spacing.',
        water: 'Maintain 2-3 cm standing water for 2 weeks to suppress weeds and anchor roots.',
        fertilizer: 'Basal dose: DAP (45 kg) + MOP Potash (25 kg) + Zinc Sulphate (25 kg/acre).',
        protection: 'Apply Pretilachlor 50% EC herbicide within 3 days of transplanting.'
      },
      {
        id: 'tillering',
        name: 'Active Tillering (कल्ले फूटना)',
        stageKey: 'tillering',
        days: '46 – 70',
        month: 'AUG',
        icon: 'fa-solid fa-wheat-awn',
        summary: 'Tillers multiply, establishing panicle-bearing productive shoots.',
        water: 'Alternate wetting and drying (AWD) with 3-5 cm water layer.',
        fertilizer: '1st Urea top-dress (35 kg/acre) with Neem-coated Urea.',
        protection: 'Monitor for Yellow Stem Borer (dead hearts) and Leaf Folder.'
      },
      {
        id: 'panicle',
        name: 'Panicle Initiation (बालियां बनना)',
        stageKey: 'panicle initiation',
        days: '71 – 95',
        month: 'SEP',
        icon: 'fa-solid fa-leaf',
        summary: 'Panicle primordium forms inside the stem. Determines grain count per earhead.',
        water: 'Guaranteed standing water (3-5 cm). Never allow soil to crack at this stage.',
        fertilizer: '2nd Urea dose (30 kg) + MOP Potash (15 kg/acre) for grain density.',
        protection: 'Check base of tillers for Brown Plant Hopper (BPH) and Sheath Blight.'
      },
      {
        id: 'flowering',
        name: 'Flowering & Heading (फूल निकलना)',
        stageKey: 'heading',
        days: '96 – 120',
        month: 'OCT',
        icon: 'fa-solid fa-spa',
        summary: 'Panicles emerge fully and anthesis takes place. High humidity favored.',
        water: 'Maintain shallow water layer (2-3 cm) until grain dough stage.',
        fertilizer: 'Foliar spray of 00:52:34 (1 kg/acre) to ensure uniform grain filling.',
        protection: 'Preventive Tricyclazole 75% WP (120 g/acre) spray against Neck Blast.'
      },
      {
        id: 'grainfill',
        name: 'Grain Filling & Dough (दूधिया दाना)',
        stageKey: 'milking',
        days: '121 – 132',
        month: 'OCT',
        icon: 'fa-solid fa-sun',
        summary: 'Milky fluid hardens into solid grain; panicles bend gracefully downward.',
        water: 'Drain field water completely 10-12 days before anticipated harvest date.',
        fertilizer: 'No fertilizer needed.',
        protection: 'Inspect for Gundhi Bug (causes chaffy grains) and False Smut.'
      },
      {
        id: 'harvest',
        name: 'Maturity & Harvest (कटाई)',
        stageKey: 'maturity',
        days: '133 – 140',
        month: 'NOV',
        icon: 'fa-solid fa-tractor',
        summary: '85-90% panicles turn golden straw color. Grain moisture ~20%.',
        water: 'Dry soil condition to permit combine harvester machinery access.',
        fertilizer: 'No fertilizer needed.',
        protection: 'Thresh and sun-dry grains to 13-14% moisture before bag storage.'
      }
    ],
    milestone: 'Apply potash at panicle initiation (Sep) to improve grain weight & lodging resistance.',
  },

  'maize': {
    name: 'Maize / Corn (मक्का / ਮੱਕੀ)',
    season: 'Kharif Season',
    seasonMonths: 'Jun – Oct',
    totalDays: 110,
    idealTemp: '20°C – 30°C',
    targetMoisture: '60% – 75%',
    criticalNutrient: 'Nitrogen (Urea)',
    stages: [
      {
        id: 'sowing',
        name: 'Sowing & Emergence (बुवाई)',
        stageKey: 'germination',
        days: '1 – 15',
        month: 'JUN',
        icon: 'fa-solid fa-seedling',
        summary: 'Line sowing with certified hybrid seed at 60 x 20 cm spacing, 4-5 cm depth.',
        water: 'Light irrigation immediately following sowing if soil moisture is deficient.',
        fertilizer: 'Basal dose: DAP (50 kg) + MOP (20 kg) + Zinc Sulphate (10 kg/acre).',
        protection: 'Seed treatment with Cyantraniliprole or Thiamethoxam for Fall Armyworm defense.'
      },
      {
        id: 'vegetative',
        name: 'Knee-High Vegetative (घुटने तक पौधा)',
        stageKey: 'vegetative',
        days: '16 – 45',
        month: 'JUL',
        icon: 'fa-solid fa-leaf',
        summary: 'Fast stem elongation and canopy development up to knee height (V6-V8).',
        water: 'Irrigate every 8-10 days. Avoid waterlogging which chokes maize roots.',
        fertilizer: '1st top dressing: Urea (40 kg/acre) applied in side bands.',
        protection: 'Critical: Scout central leaf whorls for Fall Armyworm (Spodoptera frugiperda).'
      },
      {
        id: 'tasseling',
        name: 'Tasseling & Silking (मंजरी और रेशम)',
        stageKey: 'tasseling',
        days: '46 – 70',
        month: 'AUG',
        icon: 'fa-solid fa-spa',
        summary: 'Tassels shed pollen, silks emerge on cobs for fertilization. Most critical stage.',
        water: 'Most water-critical stage. Water deficit now reduces pollination and yield by up to 50%.',
        fertilizer: '2nd Urea top-dress (30 kg/acre) before tassel emergence.',
        protection: 'Foliar spray Emamectin Benzoate 5% SG (80 g/acre) if borer larvae present.'
      },
      {
        id: 'grainfill',
        name: 'Grain Filling & Dough (भुट्टे में दाना)',
        stageKey: 'grain filling',
        days: '71 – 95',
        month: 'SEP',
        icon: 'fa-solid fa-sun',
        summary: 'Kernels fill with starch; progresses from blister to milk to firm dough stage.',
        water: 'Ensure adequate moisture (leaves should not curl during mid-day heat).',
        fertilizer: 'Foliar spray of 13:0:45 (1.5 kg/acre) to optimize kernel density.',
        protection: 'Protect field borders against wild animals and rodents.'
      },
      {
        id: 'harvest',
        name: 'Maturity & Harvest (तुड़ाई)',
        stageKey: 'maturity',
        days: '96 – 110',
        month: 'OCT',
        icon: 'fa-solid fa-tractor',
        summary: 'Husk leaves dry to straw color; black layer forms at base of grain.',
        water: 'Cease irrigation 10-12 days before harvesting.',
        fertilizer: 'No fertilizer needed.',
        protection: 'De-husk cobs and sun-dry to 12% grain moisture before shelling.'
      }
    ],
    milestone: 'Fall Armyworm scouting critical in whorls. Tasseling stage needs guaranteed irrigation.',
  }
};

/**
 * Match the farmer's crop string to a CROP_CALENDAR_DB key.
 */
function _matchCropKey(cropStr) {
  const c = (cropStr || '').toLowerCase();
  if (c.includes('wheat') || c.includes('गेहूं') || c.includes('ਕਣਕ')) return 'wheat';
  if (c.includes('rice') || c.includes('paddy') || c.includes('धान') || c.includes('ਝੋਨਾ')) return 'rice';
  if (c.includes('maize') || c.includes('corn') || c.includes('मक्का') || c.includes('ਮੱਕੀ')) return 'maize';
  if (c.includes('cotton') || c.includes('कपास') || c.includes('ਨਰਮਾ')) return 'cotton';
  // default to wheat if unknown
  return 'wheat';
}

function escapeCalHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Global active state for crop calendar
let selectedPlannerCropKey = null; // null = use profile.crop
let selectedPlannerStageIdx = null; // null = use active stage

function switchPlannerCrop(cropKey, chipEl) {
  selectedPlannerCropKey = cropKey;
  selectedPlannerStageIdx = null; // reset to active stage of new crop

  // Update active chip UI
  document.querySelectorAll('.pl-crop-chip').forEach(c => c.classList.remove('active'));
  if (chipEl) {
    chipEl.classList.add('active');
  } else {
    const chip = document.getElementById(`cropChip-${cropKey}`);
    if (chip) chip.classList.add('active');
  }

  renderPlannerCropCalendar();
}

function selectPlannerStage(stageIndex) {
  selectedPlannerStageIdx = stageIndex;
  renderPlannerCropCalendar(true); // fast partial update of guidance and stepper selection
}

/**
 * Render the Redesigned, Farmer-Friendly Crop Calendar
 */
function renderPlannerCropCalendar(onlyGuidance = false) {
  const state   = window.AppState ? window.AppState.getState() : {};
  const profile = state.farmerProfile || (window.agriTwinDb ? window.agriTwinDb.data.profile : {}) || {};

  const userCropStr = profile.crop || 'Wheat';
  const cropKey     = selectedPlannerCropKey || _matchCropKey(userCropStr);
  const calData     = CROP_CALENDAR_DB[cropKey] || CROP_CALENDAR_DB['wheat'];
  const userGrowth  = (profile.growthStage || 'Tillering').trim();
  const sowingDate  = profile.sowingDate || null;

  // Sync active crop switcher chip
  document.querySelectorAll('.pl-crop-chip').forEach(c => {
    const id = c.id || '';
    if (id === `cropChip-${cropKey}`) c.classList.add('active');
    else if (!selectedPlannerCropKey && id === `cropChip-${_matchCropKey(userCropStr)}`) c.classList.add('active');
    else if (selectedPlannerCropKey) c.classList.remove('active');
  });

  // 1. Determine active stage index
  let activeStageIdx = 2; // default tillering/vegetative
  const curMonth = new Date().getMonth();
  const monthNames = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const curMonthStr = monthNames[curMonth];

  if (_matchCropKey(userCropStr) === cropKey && userGrowth) {
    const ugLower = userGrowth.toLowerCase();
    const idx = calData.stages.findIndex(s => 
      s.name.toLowerCase().includes(ugLower) ||
      ugLower.includes(s.stageKey.toLowerCase()) ||
      s.stageKey.toLowerCase().includes(ugLower)
    );
    if (idx !== -1) activeStageIdx = idx;
  } else {
    const mIdx = calData.stages.findIndex(s => s.month === curMonthStr);
    if (mIdx !== -1) activeStageIdx = mIdx;
  }

  // Which stage is inspected in the guidance box
  const inspectedIdx = (selectedPlannerStageIdx !== null) ? selectedPlannerStageIdx : activeStageIdx;
  const inspectedStage = calData.stages[inspectedIdx] || calData.stages[activeStageIdx] || calData.stages[0];
  const activeStage = calData.stages[activeStageIdx] || calData.stages[0];

  // 2. Compute Days active & progress
  let daysActive = Math.round(calData.totalDays * ((activeStageIdx + 0.5) / calData.stages.length));
  if (sowingDate && _matchCropKey(userCropStr) === cropKey) {
    const diff = Math.max(1, Math.round((Date.now() - new Date(sowingDate).getTime()) / 86400000));
    if (diff > 0 && diff <= calData.totalDays) daysActive = diff;
  }
  const pct = Math.min(100, Math.max(5, Math.round((daysActive / calData.totalDays) * 100)));

  // Update header text
  const nameEl  = document.getElementById('plCalCropName');
  const badgeEl = document.getElementById('plCalSeasonBadge');
  if (nameEl)  nameEl.innerText = calData.name;
  if (badgeEl) badgeEl.innerHTML = `<i class="fa-regular fa-calendar me-1"></i> ${calData.season} (${calData.seasonMonths})`;

  // Update Spotlight Hero Card
  const spotTitle = document.getElementById('plSpotlightStageTitle');
  const spotTiming = document.getElementById('plSpotlightDaysTiming');
  const spotDayNum = document.getElementById('plSpotlightDayNum');
  const spotDayTotal = document.getElementById('plSpotlightDayTotal');
  const spotIcon = document.getElementById('plSpotlightIcon');
  const progressBar = document.getElementById('plCalProgressBar');
  const progressLabel = document.getElementById('plCalProgressLabel');

  if (spotTitle) spotTitle.innerText = `Stage ${activeStageIdx + 1}: ${activeStage.name}`;
  if (spotTiming) spotTiming.innerText = `Days ${activeStage.days} • ${activeStage.month} Month Window`;
  if (spotDayNum) spotDayNum.innerText = `Day ${daysActive}`;
  if (spotDayTotal) spotDayTotal.innerText = `of ${calData.totalDays} Days`;
  if (spotIcon) spotIcon.className = activeStage.icon;
  if (progressBar) progressBar.style.width = `${pct}%`;
  if (progressLabel) progressLabel.innerText = `Day ${daysActive} (${pct}% Season Complete)`;

  // 3. Render Stage Timeline Stepper
  const stripEl = document.getElementById('plCalMonthStrip');
  if (stripEl) {
    stripEl.innerHTML = calData.stages.map((st, idx) => {
      const isCur = (idx === activeStageIdx);
      const isDone = (idx < activeStageIdx);
      const isSel = (idx === inspectedIdx);

      let cardClass = 'pl-stage-card';
      if (isCur) cardClass += ' stage-active';
      else if (isDone) cardClass += ' stage-completed';
      if (isSel) cardClass += ' stage-selected';

      let pillHtml = `<span class="pl-stage-pill upcoming">Upcoming</span>`;
      if (isCur) {
        pillHtml = `<span class="pl-stage-pill active"><i class="fa-solid fa-circle-dot fa-fade me-1"></i> Current</span>`;
      } else if (isDone) {
        pillHtml = `<span class="pl-stage-pill done"><i class="fa-solid fa-check me-1"></i> Done</span>`;
      }

      return `
        <div class="${cardClass}" onclick="selectPlannerStage(${idx})" role="button" tabindex="0" title="Click to view ${escapeCalHtml(st.name)} advisory">
          <div class="pl-stage-badge-top">
            <span class="pl-stage-step-num">Step ${idx + 1}</span>
            ${pillHtml}
          </div>
          <div class="pl-stage-icon-box">
            <i class="${st.icon}"></i>
          </div>
          <div class="pl-stage-name">${escapeCalHtml(st.name)}</div>
          <div class="pl-stage-timing">${st.month} • Days ${st.days}</div>
        </div>
      `;
    }).join('');
  }

  // 4. Update Guidance Advisory Card
  const guideHeading = document.getElementById('plGuidanceHeading');
  const guideBadge   = document.getElementById('plGuidanceStageBadge');
  const guideSummary = document.getElementById('plGuidanceSummary');
  const guideWater   = document.getElementById('plGuidanceWater');
  const guideFert    = document.getElementById('plGuidanceFert');
  const guidePest    = document.getElementById('plGuidancePest');
  const guideMilestone = document.getElementById('plGuidanceMilestone');

  if (guideHeading) {
    guideHeading.innerText = `Step ${inspectedIdx + 1}: ${inspectedStage.name} Advisory`;
  }
  if (guideBadge) {
    if (inspectedIdx === activeStageIdx) {
      guideBadge.innerHTML = `<i class="fa-solid fa-bullseye me-1"></i> Current Field Action`;
      guideBadge.style.background = 'var(--light-mint-bg)';
      guideBadge.style.color = 'var(--primary-mint)';
    } else if (inspectedIdx < activeStageIdx) {
      guideBadge.innerHTML = `<i class="fa-solid fa-check-circle me-1"></i> Completed Stage`;
      guideBadge.style.background = 'rgba(45, 122, 77, 0.1)';
      guideBadge.style.color = 'var(--primary-mint)';
    } else {
      guideBadge.innerHTML = `<i class="fa-solid fa-clock me-1"></i> Upcoming Stage Plan`;
      guideBadge.style.background = 'rgba(0,0,0,0.06)';
      guideBadge.style.color = 'var(--text-muted)';
    }
  }
  if (guideSummary) guideSummary.innerText = inspectedStage.summary;
  if (guideWater) guideWater.innerText = inspectedStage.water;
  if (guideFert) guideFert.innerText = inspectedStage.fertilizer;
  if (guidePest) guidePest.innerText = inspectedStage.protection;
  if (guideMilestone) guideMilestone.innerText = calData.milestone;

  // 5. Update legacy / tile lifecycle view if available
  _renderPlannerLifecycle(calData.name, calData, activeStage.name, sowingDate);
  _renderProtectionList();
}

/**
 * Populate the Crop Lifecycle section panel.
 */
function _renderPlannerLifecycle(cropStr, calData, growStage, sowingDate) {
  const dayBadge   = document.getElementById('plLifecycleDayBadge');
  const stageEl    = document.getElementById('plLifecycleStage');
  const midLabel   = document.getElementById('plLifecycleMidLabel');
  const barEl      = document.getElementById('plLifecycleBar');
  const statsEl    = document.getElementById('plLifecycleStats');

  let daysActive = 0;
  if (sowingDate) {
    daysActive = Math.max(0, Math.round(
      (Date.now() - new Date(sowingDate).getTime()) / 86400000
    ));
  }
  const pct = sowingDate ? Math.min(100, Math.round((daysActive / calData.totalDays) * 100)) : 0;

  if (dayBadge) dayBadge.innerText = sowingDate ? `Day ${daysActive} of ${calData.totalDays}` : 'Not set';
  if (stageEl)  stageEl.innerText  = growStage;
  if (midLabel) midLabel.innerText = growStage;
  if (barEl)    barEl.style.width  = `${pct}%`;

  if (statsEl) {
    statsEl.innerHTML = `
      <div style="background:var(--light-mint-bg); padding:10px; border-radius:10px; border:1px solid var(--card-border);">
        <div style="font-size:0.7rem; color:var(--text-muted); font-weight:700;">Target Moisture</div>
        <strong style="font-size:0.88rem; color:var(--primary-mint);">${calData.targetMoisture}</strong>
      </div>
      <div style="background:var(--light-mint-bg); padding:10px; border-radius:10px; border:1px solid var(--card-border);">
        <div style="font-size:0.7rem; color:var(--text-muted); font-weight:700;">Critical Nutrient</div>
        <strong style="font-size:0.88rem; color:var(--primary-mint);">${calData.criticalNutrient}</strong>
      </div>`;
  }
}

/**
 * Populate the Crop Protection list from existing tasks.
 */
function _renderProtectionList() {
  const container = document.getElementById('plannerProtectionList');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : {};
  const tasks = state.tasks || DEFAULT_PLANNER_TASKS;
  const protTasks = tasks.filter(t =>
    t.isDisease ||
    (t.category || '').toLowerCase().includes('disease') ||
    (t.category || '').toLowerCase().includes('protection')
  );

  if (protTasks.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:20px; color:var(--text-muted);">
        <i class="fa-solid fa-shield-halved fa-2x" style="opacity:0.4; margin-bottom:8px;"></i>
        <p style="font-size:0.84rem;">No active protection tasks.</p>
      </div>`;
    return;
  }

  container.innerHTML = protTasks.map(t => {
    const done = t.status === 'completed';
    return `
      <div class="task-item">
        <input type="checkbox" class="task-checkbox" ${done ? 'checked' : ''}
               onchange="togglePlannerTaskCompletion('${t.id}')">
        <div style="flex:1;">
          <div class="task-title ${done ? 'completed-strikethrough' : ''}" style="font-size:0.87rem; font-weight:700;">
            <i class="fa-solid fa-shield-halved text-danger me-1"></i>${t.title}
          </div>
          <div class="task-meta" style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">
            ${t.category || 'Protection'} · ${t.date || 'Today'}${t.meta ? ' · ' + t.meta : ''}
          </div>
        </div>
        <span class="badge badge-danger">Priority</span>
      </div>`;
  }).join('');
}

// ── SECTION TOGGLE ────────────────────────────────────────────────────────────
/**
 * Open / close a planner section panel and highlight its tile.
 * Only one panel is open at a time.
 * @param {string} sectionId   the ID suffix, e.g. 'todayTasks'
 * @param {string|null} filter passed to renderPlannerTasks()
 */
function togglePlannerSection(sectionId, filter) {
  const ALL = [
    'todayTasks','upcomingTasks','irrigationSched',
    'fertilizerSched','protectionSched','cropLifecycle','reminders'
  ];

  const panel  = document.getElementById(`planner-${sectionId}`);
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';

  // Close all panels and deactivate all tiles
  ALL.forEach(id => {
    const p = document.getElementById(`planner-${id}`);
    const t = document.getElementById(`plTile-${id}`);
    if (p) p.style.display = 'none';
    if (t) { t.classList.remove('pl-tile-active'); t.setAttribute('aria-expanded','false'); }
  });

  if (!isOpen) {
    // Open the selected panel
    panel.style.display = 'block';
    const tile = document.getElementById(`plTile-${sectionId}`);
    if (tile) { tile.classList.add('pl-tile-active'); tile.setAttribute('aria-expanded','true'); }

    // Run the appropriate render
    if (sectionId === 'todayTasks') {
      if (window.renderPlannerTasks) {
        // today tasks into plannerTaskList
        renderPlannerTasks('today');
        // disease tasks into plannerDiseaseTaskList
        const origContainer = document.getElementById('plannerTaskList');
        const diseaseContainer = document.getElementById('plannerDiseaseTaskList');
        if (diseaseContainer) {
          // swap container reference temporarily
          const saved = origContainer;
          if (saved) saved.id = '_plannerTaskList_tmp';
          diseaseContainer.id = 'plannerTaskList';
          renderPlannerTasks('disease');
          diseaseContainer.id = 'plannerDiseaseTaskList';
          if (saved) saved.id = 'plannerTaskList';
        }
      }
    } else if (filter && window.renderPlannerTasks) {
      renderPlannerTasks(filter);
    }
    if (sectionId === 'protectionSched') _renderProtectionList();

    // Scroll section into view
    setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  }
}

window.renderPlannerCropCalendar = renderPlannerCropCalendar;
window.togglePlannerSection      = togglePlannerSection;
window.switchPlannerCrop         = switchPlannerCrop;
window.selectPlannerStage        = selectPlannerStage;

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (window.renderPlannerCropCalendar) window.renderPlannerCropCalendar();
      if (window.renderHomeDailyTasks) window.renderHomeDailyTasks();
    });
  } else {
    setTimeout(() => {
      if (window.renderPlannerCropCalendar) window.renderPlannerCropCalendar();
      if (window.renderHomeDailyTasks) window.renderHomeDailyTasks();
    }, 50);
  }
}

