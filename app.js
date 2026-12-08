'use strict';

const ORDER_STORAGE_KEY = 'pulsar_x2h_preorders_v1';

const BENCHMARKS = {
  gpx2: {
    name: 'G Pro X Superlight 2',
    weight: '60 g',
    sensor: 'HERO 2 (32,000 DPI)',
    polling: '4000 Hz Wireless',
    switches: 'Lightforce Hybrid Optical',
    hump: 'Center Mid-Profile (40.0 mm)'
  },
  viper3: {
    name: 'Razer Viper V3 Pro',
    weight: '54 g',
    sensor: 'Focus Pro 35K (35,000 DPI)',
    polling: '8000 Hz Wireless',
    switches: 'Gen-3 Optical (90M)',
    hump: 'Center Low-Mid (39.9 mm)'
  },
  zowieU2: {
    name: 'Zowie U2',
    weight: '60 g',
    sensor: 'PAW3395 (3,200 DPI)',
    polling: '4000 Hz Enhanced Receiver',
    switches: 'Huano Blue Shell Mechanical',
    hump: 'Rear Contoured (38.5 mm)'
  }
};

const X2H_SPEC = {
  name: 'Pulsar X2H',
  weight: '54 g (Size 2) / 52 g (Size 1)',
  sensor: 'PAW3395 (26,000 DPI)',
  polling: '1000 Hz (4000 Hz Ready)',
  switches: 'Optical Micro-Switch (90M)',
  hump: 'High Rear Hump (39.0 mm)'
};

let activeGrip = 'Claw';
let activeBenchKeys = ['gpx2', 'viper3', 'zowieU2'];
let toastTimer = null;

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
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function updateFitCalculator() {
  const length = parseFloat(document.getElementById('hand-length').value);
  const width = parseFloat(document.getElementById('hand-width').value);
  document.getElementById('hand-length-val').textContent = `${length.toFixed(1)} cm`;
  document.getElementById('hand-width-val').textContent = `${width.toFixed(1)} cm`;

  let recSize = 'Pulsar X2H Size 2 (Medium)';
  let fitScore = 94;
  let notes = 'Ideal palm-base knuckle lock with high rear hump contact and unrestricted finger curl.';
  let clearance = 'Balanced 65 mm grip width';

  if (activeGrip === 'Fingertip') {
    if (length <= 18.0 || width <= 9.0) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      fitScore = 88;
      notes = 'Size 1 Mini shortens shell length to 115.6 mm so your fingertips clear the rear hump during vertical micro-adjustments.';
      clearance = 'Narrow 62 mm waist';
    } else {
      recSize = 'Pulsar X2H Size 1 (Mini) — Compact';
      fitScore = 83;
      notes = 'Fingertip grip benefits from the shorter Mini chassis so the elevated 38 mm rear hump does not contact the lower palm.';
      clearance = '115.6 mm compact length';
    }
  } else if (activeGrip === 'Palm') {
    if (length <= 17.5) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      fitScore = 85;
      notes = 'Full rear-palm arch support for smaller hands without overextending index/middle finger reach.';
      clearance = '38 mm rear arch support';
    } else if (length <= 19.5) {
      recSize = 'Pulsar X2H Size 2 (Medium)';
      fitScore = 89;
      notes = 'High rear hump fills the palmar pocket cleanly for relaxed palm-claw hybrid posture.';
      clearance = '120.4 × 65 mm medium shell';
    } else {
      recSize = 'Pulsar X2H Size 2 (Medium) · Relaxed Claw';
      fitScore = 79;
      notes = 'For hands above 19.5 cm, pair Size 2 with a slight relaxed-claw arch for optimal M1/M2 trigger placement.';
      clearance = 'Extended finger reach';
    }
  } else {
    // Claw Grip (X2H specialty)
    if (length < 17.5 && width < 9.0) {
      recSize = 'Pulsar X2H Size 1 (Mini)';
      fitScore = 97;
      notes = 'Peak locked-in claw geometry. Elevated rear hump braces the hypothenar pad with agile 52g mass.';
      clearance = '62 mm slim waist';
    } else {
      recSize = 'Pulsar X2H Size 2 (Medium)';
      fitScore = length >= 17.5 && length <= 20.5 ? 98 : 91;
      notes = 'Signature X2H claw posture: aggressive rear hump anchors the lower palm while narrow sides maximize thumb/ring-finger dexterity.';
      clearance = '39 mm high-hump anchor';
    }
  }

  document.getElementById('fit-output').innerHTML = `
    <div>
      <span class="fit-badge">${escapeHTML(activeGrip)} Grip Match · <span class="mono-num">${fitScore}%</span> Fit</span>
      <h3 class="fit-rec">${escapeHTML(recSize)}</h3>
      <p class="fit-notes">${escapeHTML(notes)}</p>
    </div>
    <div class="fit-bars">
      <div class="fit-stat"><span>Measured Profile</span><strong class="mono-num">${length.toFixed(1)} × ${width.toFixed(1)} cm</strong></div>
      <div class="fit-stat"><span>Geometry Advantage</span><strong>${escapeHTML(clearance)}</strong></div>
    </div>
  `;
}

function renderBenchToggles() {
  const container = document.getElementById('bench-toggles');
  container.innerHTML = Object.entries(BENCHMARKS).map(([key, item]) => {
    const active = activeBenchKeys.includes(key);
    return `<button type="button" class="bench-btn ${active ? 'active' : ''}" data-bench="${key}">${escapeHTML(item.name)}</button>`;
  }).join('');
}

function renderComparator() {
  const tableHeadRow = document.querySelector('#comparator thead tr');
  const activeModels = activeBenchKeys.map((k) => BENCHMARKS[k]);

  tableHeadRow.innerHTML = `
    <th>Specification</th>
    <th>${escapeHTML(X2H_SPEC.name)}</th>
    ${activeModels.map((m) => `<th>${escapeHTML(m.name)}</th>`).join('')}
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
      <td><strong>${escapeHTML(label)}</strong></td>
      <td class="mono-num">${escapeHTML(X2H_SPEC[field])}</td>
      ${activeModels.map((m) => `<td class="mono-num">${escapeHTML(m[field])}</td>`).join('')}
    </tr>
  `).join('');
}

function loadOrders() {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(list) {
  try {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota issues
  }
}

function updateEstimatedTotal() {
  const edition = document.getElementById('cfg-edition').value;
  const skates = document.getElementById('cfg-skates').value;
  let total = 99;
  if (edition.includes('$119')) total = 119;
  if (edition.includes('$129')) total = 129;
  if (skates.includes('+$18')) total += 18;
  document.getElementById('cfg-total').textContent = `$${total}`;
}

function renderSavedOrders() {
  const orders = loadOrders();
  document.getElementById('order-badge').textContent = orders.length;
  document.getElementById('saved-count').textContent = orders.length;
  const list = document.getElementById('saved-orders-list');

  if (!orders.length) {
    list.innerHTML = '<li class="order-item">No saved pre-order builds yet.</li>';
    return;
  }

  list.innerHTML = orders.map((o) => `
    <li class="order-item">
      <strong>${escapeHTML(o.buyer)}</strong> · <span class="mono-num">${escapeHTML(o.total)}</span>
      <div style="color:#55555B;margin-top:2px;">${escapeHTML(o.edition)} · ${escapeHTML(o.size)} · ${escapeHTML(o.color)} · ${escapeHTML(o.skates)}</div>
    </li>
  `).join('');
}

function setDrawerOpen(open) {
  const drawer = document.getElementById('config-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  drawer.hidden = !open;
  backdrop.hidden = !open;
}

function bindEvents() {
  document.getElementById('grip-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-grip]');
    if (!btn) return;
    activeGrip = btn.dataset.grip;
    document.querySelectorAll('.grip-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateFitCalculator();
  });

  document.getElementById('hand-length').addEventListener('input', updateFitCalculator);
  document.getElementById('hand-width').addEventListener('input', updateFitCalculator);

  document.getElementById('bench-toggles').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bench]');
    if (!btn) return;
    const key = btn.dataset.bench;
    if (activeBenchKeys.includes(key)) {
      if (activeBenchKeys.length === 1) {
        showToast('Keep at least 1 benchmark mouse selected.');
        return;
      }
      activeBenchKeys = activeBenchKeys.filter((k) => k !== key);
    } else {
      activeBenchKeys.push(key);
    }
    renderBenchToggles();
    renderComparator();
  });

  document.getElementById('btn-open-drawer').addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('btn-hero-configure').addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('btn-close-drawer').addEventListener('click', () => setDrawerOpen(false));
  document.getElementById('drawer-backdrop').addEventListener('click', () => setDrawerOpen(false));

  document.getElementById('cfg-edition').addEventListener('change', updateEstimatedTotal);
  document.getElementById('cfg-skates').addEventListener('change', updateEstimatedTotal);

  document.getElementById('preorder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const buyer = document.getElementById('cfg-buyer').value.trim();
    if (!buyer) return;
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
    document.getElementById('cfg-buyer').value = '';
    showToast(`Pre-order saved for ${buyer}.`);
  });

  document.getElementById('btn-clear-orders').addEventListener('click', () => {
    localStorage.removeItem(ORDER_STORAGE_KEY);
    renderSavedOrders();
    showToast('Saved pre-order builds cleared.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateFitCalculator();
  renderBenchToggles();
  renderComparator();
  updateEstimatedTotal();
  renderSavedOrders();
  bindEvents();
});
