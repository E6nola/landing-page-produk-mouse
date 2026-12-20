'use strict';

const ORDER_STORAGE_KEY = 'pulsar_x2h_preorders_v1';

const BENCHMARKS = {
  gpx2: {
    name: 'G Pro X Superlight 2',
    massGrams: 60,
    weight: '60 g',
    sensor: 'HERO 2 (32,000 DPI)',
    polling: '4000 Hz Wireless',
    switches: 'Lightforce Hybrid Optical',
    hump: 'Center Mid-Profile (40.0 mm)'
  },
  viper3: {
    name: 'Razer Viper V3 Pro',
    massGrams: 54,
    weight: '54 g',
    sensor: 'Focus Pro 35K (35,000 DPI)',
    polling: '8000 Hz Wireless',
    switches: 'Gen-3 Optical (90M)',
    hump: 'Center Low-Mid (39.9 mm)'
  },
  zowieU2: {
    name: 'Zowie U2',
    massGrams: 60,
    weight: '60 g',
    sensor: 'PAW3395 (3,200 DPI)',
    polling: '4000 Hz Enhanced Receiver',
    switches: 'Huano Blue Shell Mechanical',
    hump: 'Rear Contoured (38.5 mm)'
  }
};

const X2H_SPEC = {
  name: 'Pulsar X2H',
  massGrams: 52,
  weight: '54 g (Size 2) / 52 g (Size 1)',
  sensor: 'PAW3395 (26,000 DPI)',
  polling: '1000 Hz (4000 Hz Ready)',
  switches: 'Optical Micro-Switch (90M)',
  hump: 'High Rear Hump (39.0 mm)'
};

const EDITION_META = {
  'Standard Wireless ($99)': {
    title: 'Standard Wireless',
    price: 99,
    polling: '1000 Hz'
  },
  '4K Dongle Bundle ($119)': {
    title: '4K Dongle Bundle',
    price: 119,
    polling: '4000 Hz'
  },
  'eS Tournament OLED ($129)': {
    title: 'eS Tournament OLED',
    price: 129,
    polling: '4000 Hz'
  }
};

let activeDpi = 1600;
let activePolling = 4000;
let activeGrip = 'Claw';
let recommendedSizeValue = 'Size 2 Medium (54g)';
let activeBenchKeys = ['gpx2', 'viper3', 'zowieU2'];
let memoryFallbackOrders = [];
let storageUnavailable = false;
let toastTimer = null;
let lastFocusedElement = null;

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
}

/* ==========================================================================
   SECTION 2: SENSOR TELEMETRY & POLLING LAB (PAW3395 Real Physics)
   ========================================================================== */
function updateSensorLab() {
  const intervalMs = 1000 / activePolling;
  const countsPerCm = Math.round(activeDpi / 2.54);
  const is4K = activePolling === 4000;
  const fillPct = is4K ? 25 : 100;

  document.getElementById('sensor-dpi-readout').textContent = String(activeDpi);
  document.getElementById('sensor-interval-tag').textContent = `${intervalMs.toFixed(2)} MS`;
  document.getElementById('sensor-hz-readout').textContent = `${activePolling} Hz`;
  document.getElementById('sensor-cpcm-readout').textContent = `${countsPerCm} / cm`;
  document.getElementById('sensor-tier-readout').textContent = is4K ? '4K Dongle' : '1K Receiver';

  const ratioLabel = is4K
    ? '0.25 ms active (4x faster packet cadence)'
    : '1.00 ms active (standard wireless cadence)';
  document.getElementById('latency-ratio-label').textContent = ratioLabel;

  const fillEl = document.getElementById('latency-tape-fill');
  const restEl = document.getElementById('latency-tape-rest');
  fillEl.style.width = `${fillPct}%`;
  fillEl.textContent = `${intervalMs.toFixed(2)} MS`;
  restEl.textContent = is4K ? '0.75 MS HEADROOM' : '';

  const note = is4K
    ? '4K polling pairs with the 4K Dongle Bundle ($119) for 0.25 ms wireless reporting.'
    : '1K polling pairs with the Standard Wireless ($99) edition at 1.00 ms wireless reporting.';
  document.getElementById('sensor-sync-note').textContent = note;
}

/* ==========================================================================
   SECTION 3: GRIP-STYLE & HAND-SIZE FIT CALCULATOR
   ========================================================================== */
function updateFitCalculator() {
  const length = parseFloat(document.getElementById('hand-length').value);
  const width = parseFloat(document.getElementById('hand-width').value);
  document.getElementById('hand-length-val').textContent = `${length.toFixed(1)} cm`;
  document.getElementById('hand-width-val').textContent = `${width.toFixed(1)} cm`;

  let recSize = 'Pulsar X2H Size 2 (Medium)';
  let recValue = 'Size 2 Medium (54g)';
  let massSpec = '54 g (120.4 x 65 x 39 mm)';
  let fitScore = 94;
  let notes = 'Ideal palm-base knuckle lock with high rear hump contact and unrestricted finger curl.';
  let clearance = 'Balanced 65 mm grip width';

  if (activeGrip === 'Fingertip') {
    if (length <= 18.0 || width <= 9.0) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      recValue = 'Size 1 Mini (52g)';
      massSpec = '52 g (115.6 x 62 x 38 mm)';
      fitScore = 88;
      notes = 'Size 1 Mini shortens shell length to 115.6 mm so your fingertips clear the rear hump during vertical micro-adjustments.';
      clearance = 'Narrow 62 mm waist';
    } else {
      recSize = 'Pulsar X2H Size 1 (Mini, Compact)';
      recValue = 'Size 1 Mini (52g)';
      massSpec = '52 g (115.6 x 62 x 38 mm)';
      fitScore = 83;
      notes = 'Fingertip grip benefits from the shorter Mini chassis so the elevated 38 mm rear hump does not contact the lower palm.';
      clearance = '115.6 mm compact length';
    }
  } else if (activeGrip === 'Palm') {
    if (length <= 17.5) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      recValue = 'Size 1 Mini (52g)';
      massSpec = '52 g (115.6 x 62 x 38 mm)';
      fitScore = 85;
      notes = 'Full rear-palm arch support for smaller hands without overextending index and middle finger reach.';
      clearance = '38 mm rear arch support';
    } else if (length <= 19.5) {
      recSize = 'Pulsar X2H Size 2 (Medium)';
      recValue = 'Size 2 Medium (54g)';
      massSpec = '54 g (120.4 x 65 x 39 mm)';
      fitScore = 89;
      notes = 'High rear hump fills the palmar pocket cleanly for relaxed palm-claw hybrid posture.';
      clearance = '120.4 x 65 mm medium shell';
    } else {
      recSize = 'Pulsar X2H Size 2 (Medium, Relaxed Claw)';
      recValue = 'Size 2 Medium (54g)';
      massSpec = '54 g (120.4 x 65 x 39 mm)';
      fitScore = 79;
      notes = 'For hands above 19.5 cm, pair Size 2 with a slight relaxed-claw arch for optimal M1 and M2 trigger placement.';
      clearance = 'Extended finger reach';
    }
  } else {
    if (length < 17.5 && width < 9.0) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      recValue = 'Size 1 Mini (52g)';
      massSpec = '52 g (115.6 x 62 x 38 mm)';
      fitScore = 97;
      notes = 'Peak locked-in claw geometry. Elevated rear hump braces the hypothenar pad with agile 52g mass.';
      clearance = '62 mm slim waist';
    } else {
      recSize = 'Pulsar X2H Size 2 (Medium)';
      recValue = 'Size 2 Medium (54g)';
      massSpec = '54 g (120.4 x 65 x 39 mm)';
      fitScore = length >= 17.5 && length <= 20.5 ? 98 : 91;
      notes = 'Signature X2H claw posture: aggressive rear hump anchors the lower palm while narrow sides maximize thumb and ring-finger dexterity.';
      clearance = '39 mm high-hump anchor';
    }
  }

  recommendedSizeValue = recValue;
  const gripStamp = `${activeGrip.toUpperCase()} MATCH`;

  document.getElementById('fit-output').innerHTML = `
    <div class="fit-score-header">
      <p class="fit-score-num tabular">${fitScore}%</p>
      <span class="fit-vertical-stamp sn-vertical-rl">${escapeHTML(gripStamp)}</span>
    </div>
    <h3 class="fit-rec-title">${escapeHTML(recSize)}</h3>
    <p class="fit-notes">${escapeHTML(notes)}</p>
    <div class="fit-stats-list">
      <div class="fit-stat-row">
        <span>Measured Profile</span>
        <strong class="tabular">${length.toFixed(1)} &times; ${width.toFixed(1)} cm</strong>
      </div>
      <div class="fit-stat-row">
        <span>Geometry Advantage</span>
        <strong>${escapeHTML(clearance)}</strong>
      </div>
      <div class="fit-stat-row">
        <span>Recommended Chassis</span>
        <strong class="tabular">${escapeHTML(massSpec)}</strong>
      </div>
    </div>
    <button type="button" id="btn-apply-fit-size" class="btn-ink">Apply Size to Build</button>
  `;
}

/* ==========================================================================
   SECTION 4: BENCHMARK COMPARATOR & MASS PROPORTION STRIP
   ========================================================================== */
function renderBenchToggles() {
  const container = document.getElementById('bench-toggles');
  container.innerHTML = Object.entries(BENCHMARKS).map(([key, item]) => {
    const active = activeBenchKeys.includes(key);
    return `
      <button type="button" class="bench-btn" aria-pressed="${active ? 'true' : 'false'}" data-bench="${key}">
        ${escapeHTML(item.name)}
      </button>
    `;
  }).join('');
}

function renderComparator() {
  const activeModels = activeBenchKeys.map((k) => BENCHMARKS[k]);
  const headRow = document.getElementById('comparator-head-row');

  headRow.innerHTML = `
    <th scope="col">Specification</th>
    <th scope="col" class="col-pulsar"><span class="col-pulsar-label">${escapeHTML(X2H_SPEC.name)}</span></th>
    ${activeModels.map((m) => `<th scope="col">${escapeHTML(m.name)}</th>`).join('')}
  `;

  const rows = [
    ['Weight', 'weight'],
    ['Optical Sensor & DPI', 'sensor'],
    ['Max Wireless Polling', 'polling'],
    ['Primary Switches', 'switches'],
    ['Hump Geometry', 'hump']
  ];

  const tbody = document.getElementById('comparator-body');
  tbody.innerHTML = rows.map(([label, field]) => `
    <tr>
      <td>${escapeHTML(label)}</td>
      <td class="col-pulsar tabular">${escapeHTML(X2H_SPEC[field])}</td>
      ${activeModels.map((m) => `<td class="tabular">${escapeHTML(m[field])}</td>`).join('')}
    </tr>
  `).join('');

  // Render Swiss proportional mass strip (scale max = 65g for clean visual comparison)
  const massItems = [
    { name: 'Pulsar X2H (Size 1)', grams: 52, isPulsar: true },
    ...activeModels.map((m) => ({ name: m.name, grams: m.massGrams, isPulsar: false }))
  ];

  const band = document.getElementById('mass-comparison-band');
  band.innerHTML = massItems.map((item) => {
    const pct = Math.min(100, Math.round((item.grams / 65) * 100));
    return `
      <div class="mass-row">
        <span class="mass-name">${escapeHTML(item.name)}</span>
        <div class="mass-track" aria-hidden="true">
          <div class="mass-bar ${item.isPulsar ? 'is-pulsar' : ''}" style="width: ${pct}%;"></div>
        </div>
        <span class="mass-val tabular">${item.grams} g</span>
      </div>
    `;
  }).join('');
}

/* ==========================================================================
   SECTION 5 & DRAWER: TRI-BAND CONFIGURATOR & PERSISTENT RESERVATIONS
   ========================================================================== */
function loadOrders() {
  if (storageUnavailable) return memoryFallbackOrders;
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    storageUnavailable = true;
    const banner = document.getElementById('storage-error-banner');
    if (banner) banner.hidden = false;
    return memoryFallbackOrders;
  }
}

function saveOrders(list) {
  memoryFallbackOrders = list;
  try {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(list));
  } catch {
    storageUnavailable = true;
    const banner = document.getElementById('storage-error-banner');
    if (banner) banner.hidden = false;
  }
}

function parsePriceNumber(priceStr) {
  const match = String(priceStr).match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function updateEstimatedSummary() {
  const editionKey = document.getElementById('cfg-edition').value;
  const sizeVal = document.getElementById('cfg-size').value;
  const colorVal = document.getElementById('cfg-color').value;
  const skatesVal = document.getElementById('cfg-skates').value;

  const meta = EDITION_META[editionKey] || EDITION_META['Standard Wireless ($99)'];
  const skateAdd = skatesVal.includes('Glass') ? 18 : 0;
  const total = meta.price + skateAdd;
  const mass = sizeVal.includes('52g') ? '52 g' : '54 g';

  document.getElementById('summary-edition-title').textContent = meta.title;
  document.getElementById('summary-shell-sub').textContent = `${sizeVal} / ${colorVal}`;
  document.getElementById('summary-base-price').textContent = `$${meta.price}`;
  document.getElementById('summary-skate-price').textContent = skateAdd ? 'Superglide Glass (+$18)' : 'PTFE Stock ($0)';
  document.getElementById('summary-mass').textContent = mass;
  document.getElementById('summary-polling').textContent = meta.polling;
  document.getElementById('cfg-total').textContent = `$${total}`;
  document.getElementById('summary-edge-price').textContent = `$${total}`;
}

function buildOrdersMarkup(orders, emptyMessage) {
  if (!orders.length) {
    return `
      <li class="empty-state-box">
        <span class="empty-ring-icon" aria-hidden="true"></span>
        <p>${escapeHTML(emptyMessage)}</p>
      </li>
    `;
  }

  return orders.map((o, idx) => `
    <li class="order-row">
      <div class="order-row-main">
        <span class="order-row-title">${escapeHTML(o.buyer)}</span>
        <span class="order-row-meta">${escapeHTML(o.edition)} / ${escapeHTML(o.size)} / ${escapeHTML(o.color)} / ${escapeHTML(o.skates)}</span>
      </div>
      <div class="order-row-right">
        <span class="order-row-price tabular">${escapeHTML(o.total)}</span>
        <button type="button" class="btn-remove-order" data-remove-idx="${idx}" aria-label="Remove reservation for ${escapeHTML(o.buyer)}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>
    </li>
  `).join('');
}

function renderSavedOrders() {
  const orders = loadOrders();
  const count = orders.length;
  const combinedTotal = orders.reduce((sum, o) => sum + parsePriceNumber(o.total), 0);

  document.getElementById('order-badge').textContent = String(count);
  document.getElementById('saved-count').textContent = String(count);
  document.getElementById('drawer-count-label').textContent = String(count);
  document.getElementById('drawer-combined-total').textContent = `$${combinedTotal}`;

  const clearBtn = document.getElementById('btn-clear-orders');
  if (clearBtn) clearBtn.disabled = count === 0;

  document.getElementById('saved-orders-list').innerHTML = buildOrdersMarkup(
    orders,
    'No saved reservations yet. Choose your configuration and enter a handle above to store a build locally.'
  );

  document.getElementById('drawer-orders-list').innerHTML = buildOrdersMarkup(
    orders,
    'Your reservation tray is empty. Configure a Pulsar X2H build on the page to log it here.'
  );
}

function removeOrderAt(index) {
  const orders = loadOrders();
  if (index < 0 || index >= orders.length) return;
  const [removed] = orders.splice(index, 1);
  saveOrders(orders);
  renderSavedOrders();
  showToast(`Removed reservation for ${removed.buyer}.`);
}

function clearFormErrors() {
  const summary = document.getElementById('form-error-summary');
  const buyerInput = document.getElementById('cfg-buyer');
  const buyerErr = document.getElementById('cfg-buyer-error');
  summary.hidden = true;
  buyerInput.removeAttribute('aria-invalid');
  buyerErr.hidden = true;
}

function showBuyerError(message) {
  const summary = document.getElementById('form-error-summary');
  const summaryText = document.getElementById('form-error-text');
  const buyerInput = document.getElementById('cfg-buyer');
  const buyerErr = document.getElementById('cfg-buyer-error');

  summaryText.textContent = message;
  summary.hidden = false;
  buyerErr.textContent = message;
  buyerErr.hidden = false;
  buyerInput.setAttribute('aria-invalid', 'true');
  summary.focus();
}

function setDrawerOpen(open) {
  const drawer = document.getElementById('config-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  if (open) {
    lastFocusedElement = document.activeElement;
    drawer.hidden = false;
    backdrop.hidden = false;
    document.getElementById('btn-close-drawer').focus();
  } else {
    drawer.hidden = true;
    backdrop.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }
}

function setMobileNavOpen(open) {
  const panel = document.getElementById('mobile-nav-panel');
  const toggle = document.getElementById('btn-menu-toggle');
  const iconOpen = document.getElementById('icon-menu-open');
  const iconClose = document.getElementById('icon-menu-close');

  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  iconOpen.hidden = open;
  iconClose.hidden = !open;
}

function bindEvents() {
  // Mobile navigation toggle
  document.getElementById('btn-menu-toggle').addEventListener('click', () => {
    const isOpen = document.getElementById('btn-menu-toggle').getAttribute('aria-expanded') === 'true';
    setMobileNavOpen(!isOpen);
  });

  document.getElementById('mobile-nav-panel').addEventListener('click', (e) => {
    if (e.target.closest('a[href]')) {
      setMobileNavOpen(false);
    }
  });

  // Sensor DPI discs
  document.getElementById('dpi-discs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dpi]');
    if (!btn) return;
    activeDpi = parseInt(btn.dataset.dpi, 10);
    document.querySelectorAll('#dpi-discs [data-dpi]').forEach((b) => {
      b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
    });
    updateSensorLab();
  });

  // Sensor Polling discs
  document.getElementById('polling-discs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-polling]');
    if (!btn) return;
    activePolling = parseInt(btn.dataset.polling, 10);
    document.querySelectorAll('#polling-discs [data-polling]').forEach((b) => {
      b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
    });
    updateSensorLab();
  });

  // Sync active polling rate to Reserve configurator
  document.getElementById('btn-sync-polling').addEventListener('click', () => {
    const editionSelect = document.getElementById('cfg-edition');
    editionSelect.value = activePolling === 4000 ? '4K Dongle Bundle ($119)' : 'Standard Wireless ($99)';
    updateEstimatedSummary();
    document.getElementById('reserve').scrollIntoView({ behavior: 'smooth' });
    showToast(`Applied ${activePolling} Hz wireless tier to your build.`);
  });

  // Grip fit controls
  document.getElementById('grip-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-grip]');
    if (!btn) return;
    activeGrip = btn.dataset.grip;
    document.querySelectorAll('#grip-pills [data-grip]').forEach((b) => {
      b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
    });
    updateFitCalculator();
  });

  document.getElementById('hand-length').addEventListener('input', updateFitCalculator);
  document.getElementById('hand-width').addEventListener('input', updateFitCalculator);

  // Apply recommended shell size from Fit Calculator into Reserve configurator
  document.getElementById('fit-output').addEventListener('click', (e) => {
    if (!e.target.closest('#btn-apply-fit-size')) return;
    const sizeSelect = document.getElementById('cfg-size');
    sizeSelect.value = recommendedSizeValue;
    updateEstimatedSummary();
    document.getElementById('reserve').scrollIntoView({ behavior: 'smooth' });
    showToast(`Set shell size to ${recommendedSizeValue}.`);
  });

  // Benchmark comparator toggles
  document.getElementById('bench-toggles').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bench]');
    if (!btn) return;
    const key = btn.dataset.bench;
    if (activeBenchKeys.includes(key)) {
      if (activeBenchKeys.length === 1) {
        showToast('Keep at least 1 benchmark model active.');
        return;
      }
      activeBenchKeys = activeBenchKeys.filter((k) => k !== key);
    } else {
      activeBenchKeys.push(key);
    }
    renderBenchToggles();
    renderComparator();
  });

  // Tri-Band configurator live updates
  ['cfg-edition', 'cfg-size', 'cfg-color', 'cfg-skates'].forEach((id) => {
    document.getElementById(id).addEventListener('change', updateEstimatedSummary);
  });

  document.getElementById('cfg-buyer').addEventListener('input', () => {
    if (document.getElementById('cfg-buyer').value.trim().length >= 2) {
      clearFormErrors();
    }
  });

  // Reservation form submit with accessible validation
  document.getElementById('preorder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const buyerInput = document.getElementById('cfg-buyer');
    const buyer = buyerInput.value.trim();

    if (buyer.length < 2) {
      showBuyerError('Enter a reservation name or handle (at least 2 characters) to save your build.');
      return;
    }

    clearFormErrors();
    const orders = loadOrders();
    orders.unshift({
      buyer,
      edition: document.getElementById('cfg-edition').value,
      size: document.getElementById('cfg-size').value,
      color: document.getElementById('cfg-color').value,
      skates: document.getElementById('cfg-skates').value,
      total: document.getElementById('cfg-total').textContent
    });

    saveOrders(orders);
    renderSavedOrders();
    buyerInput.value = '';
    showToast(`Build reserved locally for ${buyer}.`);
  });

  // Clear all saved builds
  document.getElementById('btn-clear-orders').addEventListener('click', () => {
    try {
      localStorage.removeItem(ORDER_STORAGE_KEY);
    } catch {
      // Fallback handled by clearing memory list
    }
    memoryFallbackOrders = [];
    renderSavedOrders();
    showToast('All saved build reservations cleared.');
  });

  // Delegated per-item removal in both main ledger and slide-over drawer
  ['saved-orders-list', 'drawer-orders-list'].forEach((listId) => {
    document.getElementById(listId).addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-idx]');
      if (!btn) return;
      removeOrderAt(parseInt(btn.dataset.removeIdx, 10));
    });
  });

  // Saved builds drawer controls + Escape close
  document.getElementById('btn-open-drawer').addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('btn-close-drawer').addEventListener('click', () => setDrawerOpen(false));
  document.getElementById('drawer-backdrop').addEventListener('click', () => setDrawerOpen(false));
  document.getElementById('btn-drawer-configure').addEventListener('click', () => {
    setDrawerOpen(false);
    document.getElementById('reserve').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('cfg-edition').focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('config-drawer');
      if (!drawer.hidden) setDrawerOpen(false);
      const mobilePanel = document.getElementById('mobile-nav-panel');
      if (!mobilePanel.hidden) setMobileNavOpen(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateSensorLab();
  updateFitCalculator();
  renderBenchToggles();
  renderComparator();
  updateEstimatedSummary();
  renderSavedOrders();
  bindEvents();
});
