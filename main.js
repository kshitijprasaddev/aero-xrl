// ═══════════════════════════════════════════════════════
// AERO-XRL — Main Application Script
// Animated flight map, telemetry, charts, and interactions
// ═══════════════════════════════════════════════════════

import './style.css';

// ─── A350-900 physical constants (energy computation) ───
const A350_MASS = 220000; // kg (typical operating weight)
const A350_LD   = 17;     // clean configuration lift-to-drag ratio
const G_ACC     = 9.81;   // m/s squared
const FT_TO_M   = 0.3048;
const KT_TO_MS  = 0.51444;
const NM_TO_FT  = 6076.12;

// ─── Flight Route Data (starts at anomaly, ends at landing) ───
const FLIGHT_PATH = [
  [48.62, 10.90],   // Cruising — ENG2 oil anomaly detected
  [48.63, 11.02],   // Oil pressure loss confirmed
  [48.64, 11.12],   // Engine 2 failure declared
  [48.65, 11.22],   // Emergency — XRL activates
  [48.67, 11.30],   // XRL computed, recovery options presented
  [48.69, 11.38],   // Pilot selects Option 1, descending to ETSI
  [48.70, 11.44],   // Following recommended trajectory
  [48.705, 11.48],  // Approach phase — gear down
  [48.71, 11.51],   // Intercepting localizer RWY 07L
  [48.713, 11.525], // Short final
  [48.715, 11.534], // Touchdown ETSI RWY 07L
];

// Option paths from emergency point
const OPTION_1_PATH = [ // Emergency landing ETSI
  [48.67, 11.30],
  [48.69, 11.38],
  [48.70, 11.44],
  [48.705, 11.48],
  [48.71, 11.51],
  [48.713, 11.525],
  [48.715, 11.534],  // Ingolstadt-Manching touchdown
];

const OPTION_2_PATH = [ // Divert to Munich
  [48.67, 11.30],
  [48.63, 11.45],
  [48.56, 11.58],
  [48.48, 11.68],
  [48.3538, 11.7861],  // Munich EDDM
];

const IMPACT_ZONE = [ // Red danger zone
  [48.62, 11.20],
  [48.66, 11.15],
  [48.68, 11.28],
  [48.64, 11.32],
];

// ─── Telemetry simulation data (11 steps: anomaly → touchdown) ───
// Realistic V/S for single-engine A350 emergency descent and landing
const TELEM_STAGES = [
  { alt: 34200, spd: 449, hdg: 82,  pitch:-0.8, roll:  1.5, g: 1.01, vs: -680,  mach: 0.80 },
  // Engine 2 oil pressure loss — asymmetric thrust
  { alt: 31200, spd: 418, hdg: 84,  pitch:-3.2, roll:  5.8, g: 1.05, vs:-1800, mach: 0.74 },
  // Engine failure confirmed — steep initial descent
  { alt: 28500, spd: 392, hdg: 87,  pitch:-4.5, roll:  7.2, g: 1.08, vs:-2700, mach: 0.70 },
  // Emergency declared — XRL activating
  { alt: 25000, spd: 364, hdg: 86,  pitch:-5.1, roll:  5.5, g: 1.10, vs:-3500, mach: 0.65 },
  // XRL computed — presenting recovery options
  { alt: 21500, spd: 338, hdg: 83,  pitch:-4.2, roll:  3.8, g: 1.06, vs:-2800, mach: 0.60 },
  // Pilot selects Option 1 — controlled descent to ETSI
  { alt: 16500, spd: 298, hdg: 80,  pitch:-3.0, roll:  2.2, g: 1.03, vs:-1800, mach: 0.52 },
  // Following recommended trajectory
  { alt: 11000, spd: 262, hdg: 79,  pitch:-2.5, roll:  1.5, g: 1.01, vs:-1400, mach: 0.44 },
  // Approach phase — gear down, flaps extending
  { alt:  6000, spd: 220, hdg: 78,  pitch:-2.2, roll:  0.8, g: 1.00, vs:-1000, mach: 0.36 },
  // Intercepting localizer RWY 07L
  { alt:  3000, spd: 185, hdg: 77,  pitch:-2.8, roll:  0.5, g: 1.00, vs: -800, mach: 0.29 },
  // Short final
  { alt:  1200, spd: 155, hdg: 77,  pitch:-3.0, roll:  0.3, g: 1.00, vs: -600, mach: 0.24 },
  // Touchdown
  { alt:    50, spd: 140, hdg: 77,  pitch:  0.5, roll:  0.0, g: 1.02, vs: -200, mach: 0.22 },
];

// ─── RL Narration events (tighter timing, starts at anomaly) ───
const RL_NARRATION = [
  { at: 0.0, msg: 'Observing state vector: alt, IAS, HDG, engine parameters...', cls: '' },
  { at: 0.3, msg: 'ENG2 oil pressure dropping: 42 psi (normal > 55 psi).', cls: 'warn' },
  { at: 0.8, msg: 'Anomaly detector triggered. Switching to heightened observation.', cls: 'warn' },
  { at: 1.2, msg: 'ENG2 OIL PRESS LOSS confirmed. N1 decaying. Failure imminent.', cls: 'danger' },
  { at: 2.0, msg: 'ENGINE 2 FAILURE. Asymmetric thrust +12% yaw moment.', cls: 'danger' },
  { at: 2.8, msg: 'XRL agent activated. Loading PPO policy network...', cls: 'info' },
  { at: 3.3, msg: 'Energy state: E = mgh + 0.5mv^2 = PE(22.9GJ) + KE(5.0GJ) = 27.9 GJ total.', cls: 'info' },
  { at: 3.8, msg: 'Glide envelope: L/D 17:1, single-engine. Max range from FL340: 96.3 nm.', cls: 'info' },
  { at: 4.2, msg: 'Reward: R = 0.4*pax_safety + 0.3*ground_risk + 0.2*survivability + 0.1*time', cls: '' },
  { at: 4.6, msg: 'ETSI: distance 18nm, within glide range. Wind 220/12kts. Single-engine approach feasible.', cls: 'info' },
  { at: 5.0, msg: 'EDDM: 45nm south. Reachable but 22min ETE. Suburban overfly increases ground risk.', cls: 'warn' },
  { at: 5.3, msg: 'Field landing: structural damage probability 94%. Low ground risk but high airframe loss.', cls: 'danger' },
  { at: 5.6, msg: 'R_ETSI = 0.4(92) + 0.3(100) + 0.2(89) + 0.1(88) = 93.4. Score: 84/100.', cls: '' },
  { at: 6.0, msg: 'Pilot selects Option 1 - ETSI. Trajectory locked. Descent profile computed.', cls: 'info' },
  { at: 6.8, msg: 'Recovery: roll correction -3deg, pitch +2.1deg. Energy: 18.2 GJ at FL250.', cls: '' },
  { at: 7.5, msg: 'Gear down command. Flaps 1. Approach checklist. E = 6.8 GJ at 6,000 ft.', cls: 'info' },
  { at: 8.5, msg: 'Intercepting localizer RWY 07L. Flaps 3. Speed: 185 kts. E = 2.1 GJ.', cls: 'info' },
  { at: 9.5, msg: 'Short final. V/S -600 fpm. Gear confirmed. Speed: 155 kts. Glide range: 3.4 nm.', cls: 'info' },
  { at: 10.0, msg: 'TOUCHDOWN ETSI RWY 07L. Emergency services responding. All pax safe.', cls: 'info' },
];

// --- Real-Time Energy State Computer ---
function computeEnergy(alt, spd) {
  const h = alt * FT_TO_M;
  const v = spd * KT_TO_MS;
  const KE = 0.5 * A350_MASS * v * v;
  const PE = A350_MASS * G_ACC * h;
  const total = KE + PE;
  const glideRangeNm = (alt * A350_LD) / NM_TO_FT;
  const glideRangeKm = glideRangeNm * 1.852;
  return { KE, PE, total, glideRangeNm, glideRangeKm };
}

// Haversine distance between two coordinates in nautical miles
function distanceNm(lat1, lon1, lat2, lon2) {
  const R = 3440.065;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon/2)**2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─── Global State ───
let map = null;
let planeMarker = null;
let isPlaying = true;
let flownPath = null;
let altHistory = [];

// Continuous animation state
let animProgress = 0;          // 0..totalSegments (float)
let animRAF = null;
let lastFrameTime = 0;
const FLIGHT_SPEED = 0.25;     // segments per second (faster — starts at emergency)
const TELEM_INTERP_RATE = 0.12; // how fast interpolated telemetry transitions

// Dynamic reveal state
let optionsRevealed = false;
let alertsRevealed = false;
let xrlActivated = false;
let decisionMade = false;
let landed = false;
let introShown = false;
let option1Polyline = null;
let option2Polyline = null;

// ─── Initialize on DOM Ready ───
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initParticleMesh();
  initScrollReveal();
  initMap();
  initAltChart();
  initImpactChart();
  initPFDCanvas();
  initControls();
  initClock();
  initInteractiveOptions();
  showSituationIntro();
  startAnimation();
});

// ═══════════════════════════════════════════════════════
// NAVBAR
// ═══════════════════════════════════════════════════════
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('mobileToggle');
  const links = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.classList.toggle('active');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (links) links.classList.remove('open');
        if (toggle) toggle.classList.remove('active');
      }
    });
  });
}

// ═══════════════════════════════════════════════════════
// INTERACTIVE PARTICLE MESH (Canvas-based, mouse-reactive)
// ═══════════════════════════════════════════════════════
function initParticleMesh() {
  const canvas = document.getElementById('heroMeshCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const particles = [];
  const PARTICLE_COUNT = 80;
  const CONNECT_DIST = 150;
  const MOUSE_RADIUS = 200;
  let mouseX = -9999, mouseY = -9999;

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Create particles with random positions and slow drift velocities
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: 1.5 + Math.random() * 2,
      baseAlpha: 0.3 + Math.random() * 0.4,
    });
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });
  canvas.addEventListener('mouseleave', () => {
    mouseX = -9999;
    mouseY = -9999;
  });

  function tick() {
    requestAnimationFrame(tick);
    ctx.clearRect(0, 0, w, h);

    // Update positions
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      // Wrap around edges
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      // Mouse repulsion (gentle push away)
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_RADIUS && dist > 0) {
        const force = (1 - dist / MOUSE_RADIUS) * 2;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }
    }

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const alpha = (1 - dist / CONNECT_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 176, 240, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw mouse connections
    for (const p of particles) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_RADIUS) {
        const alpha = (1 - dist / MOUSE_RADIUS) * 0.3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouseX, mouseY);
        ctx.strokeStyle = `rgba(0, 120, 212, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Draw particles
    for (const p of particles) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const glow = dist < MOUSE_RADIUS ? 1.5 : 1;
      const alpha = dist < MOUSE_RADIUS
        ? p.baseAlpha + (1 - dist / MOUSE_RADIUS) * 0.4
        : p.baseAlpha;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * glow, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 176, 240, ${alpha})`;
      ctx.fill();
    }
  }
  tick();
}

// ═══════════════════════════════════════════════════════
// SCROLL REVEAL
// ═══════════════════════════════════════════════════════
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  reveals.forEach(el => observer.observe(el));
}

// ═══════════════════════════════════════════════════════
// DYNAMIC REVEAL — Recovery Options, Alerts, XRL Advisory
// ═══════════════════════════════════════════════════════
function revealRecoveryOptions() {
  if (optionsRevealed) return;
  optionsRevealed = true;
  const panel = document.getElementById('optionsPanel');
  if (panel) {
    panel.classList.remove('options-hidden');
    panel.classList.add('options-reveal');
  }
}

function showMapAlerts() {
  if (alertsRevealed) return;
  alertsRevealed = true;
  const stall = document.getElementById('alertStall');
  const terrain = document.getElementById('alertTerrain');
  if (stall) { stall.style.display = 'flex'; stall.classList.add('alert-pop-in'); }
  setTimeout(() => {
    if (terrain) { terrain.style.display = 'flex'; terrain.classList.add('alert-pop-in'); }
  }, 800);
}

function activateXrl() {
  if (xrlActivated) return;
  xrlActivated = true;
  const standby = document.getElementById('xrlStandby');
  const statusBadge = document.getElementById('xrlStatusBadge');
  const alertBanner = document.getElementById('xrlAlertBanner');
  const optionsCompact = document.getElementById('xrlOptionsCompact');
  const simInfo = document.getElementById('xrlSimInfo');
  if (standby) standby.style.display = 'none';
  if (statusBadge) { statusBadge.style.display = 'inline'; statusBadge.classList.add('alert-pop-in'); }
  if (alertBanner) { alertBanner.style.display = 'flex'; alertBanner.classList.add('alert-pop-in'); }
  setTimeout(() => {
    if (optionsCompact) { optionsCompact.style.display = 'block'; optionsCompact.classList.add('alert-pop-in'); }
    if (simInfo) { simInfo.style.display = 'flex'; simInfo.classList.add('alert-pop-in'); }
  }, 600);
}

// ═══════════════════════════════════════════════════════
// SITUATION INTRO
// ═══════════════════════════════════════════════════════
function showSituationIntro() {
  if (introShown) return;
  introShown = true;
  const intro = document.getElementById('situationIntro');
  if (intro) {
    intro.style.display = 'flex';
    requestAnimationFrame(() => intro.classList.add('intro-visible'));
  }
  const beginBtn = document.getElementById('introBeginBtn');
  if (beginBtn) beginBtn.addEventListener('click', dismissIntro);
  setTimeout(dismissIntro, 6000);
}

function dismissIntro() {
  const intro = document.getElementById('situationIntro');
  if (!intro || !intro.classList.contains('intro-visible')) return;
  intro.classList.remove('intro-visible');
  intro.classList.add('intro-fade-out');
  setTimeout(() => { intro.style.display = 'none'; }, 600);
}

// ═══════════════════════════════════════════════════════
// DECISION ANIMATION — Pilot selects Option 1
// ═══════════════════════════════════════════════════════
function showDecision() {
  if (decisionMade) return;
  decisionMade = true;

  // Highlight Option 1 path on map (solid, brighter)
  if (option1Polyline) {
    option1Polyline.setStyle({ weight: 5, opacity: 1, dashArray: null, color: '#10B981' });
  }
  // Dim Option 2
  if (option2Polyline) {
    option2Polyline.setStyle({ opacity: 0.25 });
  }

  // Show decision badge on map
  const badge = document.getElementById('decisionBadge');
  if (badge) {
    badge.style.display = 'flex';
    badge.classList.add('alert-pop-in');
    setTimeout(() => { if (badge) badge.style.display = 'none'; }, 5000);
  }

  // Mark Option 1 as selected in the options panel
  const opt1 = document.querySelector('.recovery-option.opt-recommended');
  if (opt1) {
    const selectedTag = opt1.querySelector('.opt-selected-tag');
    if (selectedTag) selectedTag.style.display = 'inline-flex';
  }
}

function showLanding() {
  if (landed) return;
  landed = true;

  const badge = document.getElementById('landedBadge');
  if (badge) {
    badge.style.display = 'flex';
    badge.classList.add('alert-pop-in');
  }
  // Update status indicator
  const statusEl = document.querySelector('.flight-status-indicator');
  if (statusEl) {
    statusEl.classList.remove('emergency');
    statusEl.classList.add('landed');
    statusEl.innerHTML = '<span class="status-pulse green"></span>LANDED SAFELY';
  }
}

// ═══════════════════════════════════════════════════════
// INTERACTIVE RECOVERY OPTIONS
// ═══════════════════════════════════════════════════════
function initInteractiveOptions() {
  const options = document.querySelectorAll('.recovery-option');
  options.forEach(opt => {
    opt.style.cursor = 'pointer';
    opt.addEventListener('click', () => {
      const wasExpanded = opt.classList.contains('opt-expanded');
      // Collapse all
      options.forEach(o => o.classList.remove('opt-expanded'));
      // Toggle clicked
      if (!wasExpanded) {
        opt.classList.add('opt-expanded');
      }
      // Highlight corresponding map path
      highlightOptionPath(opt);
    });
  });
}

function highlightOptionPath(opt) {
  // Reset both paths
  if (option1Polyline && !decisionMade) {
    option1Polyline.setStyle({ weight: 3, opacity: 0.8, dashArray: '8,6' });
  }
  if (option2Polyline && !decisionMade) {
    option2Polyline.setStyle({ weight: 3, opacity: 0.7, dashArray: '8,6' });
  }
  // Highlight selected
  if (opt.classList.contains('opt-recommended') && option1Polyline && !decisionMade) {
    option1Polyline.setStyle({ weight: 5, opacity: 1, dashArray: null });
  } else if (opt.classList.contains('opt-alternate') && option2Polyline && !decisionMade) {
    option2Polyline.setStyle({ weight: 5, opacity: 1, dashArray: null });
  }
}

// ═══════════════════════════════════════════════════════
// LEAFLET MAP — ANIMATED FLIGHT
// ═══════════════════════════════════════════════════════
function initMap() {
  const mapEl = document.getElementById('flightMap');
  if (!mapEl) return;

  map = L.map('flightMap', {
    center: [48.66, 11.20],
    zoom: 10,
    zoomControl: false,
    attributionControl: false,
    scrollWheelZoom: false,
    dragging: true,
  });

  // Dark satellite-style tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
  }).addTo(map);

  // Impact zone polygon
  L.polygon(IMPACT_ZONE, {
    color: '#EF4444',
    fillColor: '#EF4444',
    fillOpacity: 0.15,
    weight: 2,
    dashArray: '6,4',
  }).addTo(map).bindPopup('<strong style="color:#EF4444">Predicted Impact Zone</strong><br>If no corrective action taken');

  // Option 1 path (green)
  option1Polyline = L.polyline(OPTION_1_PATH, {
    color: '#10B981',
    weight: 3,
    dashArray: '8,6',
    opacity: 0.8,
  }).addTo(map);

  // Option 2 path (yellow)
  option2Polyline = L.polyline(OPTION_2_PATH, {
    color: '#F59E0B',
    weight: 3,
    dashArray: '8,6',
    opacity: 0.7,
  }).addTo(map);

  // Airport markers
  const airportIcon = L.divIcon({
    html: `<div style="background:#10B981;width:10px;height:10px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 8px #10B981"></div>`,
    className: 'airport-marker',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  L.marker([48.7150, 11.5340], { icon: airportIcon })
    .addTo(map)
    .bindPopup('<strong>Ingolstadt-Manching (ETSI)</strong><br>Military airfield - 2,400m runway<br><span style="color:#10B981">Option 1: Recommended</span>');

  const airportIcon2 = L.divIcon({
    html: `<div style="background:#0078D4;width:10px;height:10px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 8px #0078D4"></div>`,
    className: 'airport-marker',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  L.marker([48.3538, 11.7861], { icon: airportIcon2 })
    .addTo(map)
    .bindPopup('<strong>Munich International (EDDM)</strong><br>4,000m runway - Full emergency services<br><span style="color:#F59E0B">Option 2: Alternate</span>');

  // Flown path polyline (builds up as plane moves)
  flownPath = L.polyline([], {
    color: '#0078D4',
    weight: 3,
    opacity: 0.9,
  }).addTo(map);

  // Plane marker (realistic A350 top-down silhouette)
  const planeIcon = L.divIcon({
    html: `<div class="plane-marker-icon">
      <svg width="52" height="52" viewBox="0 0 52 52" fill="#00B0F0" style="filter: drop-shadow(0 0 10px rgba(0,176,240,0.8));">
        <path d="M26 2c1.2 0 2.2 2 2.2 4.5V18l15 8v2.5L28.2 24v14l6.5 4.5V45L26 42l-8.7 3v-2.5l6.5-4.5V24L8.8 28.5V26l15-8V6.5C23.8 4 24.8 2 26 2z"/>
        <ellipse cx="26" cy="9" rx="1.8" ry="5" fill="#0096E0" opacity="0.5"/>
      </svg>
    </div>`,
    className: 'plane-div-icon',
    iconSize: [52, 52],
    iconAnchor: [26, 26],
  });

  planeMarker = L.marker(FLIGHT_PATH[0], { icon: planeIcon, zIndexOffset: 1000 }).addTo(map);
}

// ═══════════════════════════════════════════════════════
// ANIMATION — CONTINUOUS INTERPOLATION (requestAnimationFrame)
// ═══════════════════════════════════════════════════════

function lerp(a, b, t) { return a + (b - a) * t; }

function lerpTelem(a, b, t) {
  return {
    alt: Math.round(lerp(a.alt, b.alt, t)),
    spd: Math.round(lerp(a.spd, b.spd, t)),
    hdg: Math.round(lerp(a.hdg, b.hdg, t)),
    pitch: +(lerp(a.pitch, b.pitch, t)).toFixed(1),
    roll: +(lerp(a.roll, b.roll, t)).toFixed(1),
    g: +(lerp(a.g, b.g, t)).toFixed(2),
    vs: Math.round(lerp(a.vs, b.vs, t)),
    mach: +(lerp(a.mach, b.mach, t)).toFixed(2),
  };
}

function startAnimation() {
  lastFrameTime = performance.now();
  animProgress = 0;
  altHistory = [34200];
  animationTick(lastFrameTime);
}

let lastAltPush = -1;

function animationTick(now) {
  animRAF = requestAnimationFrame(animationTick);

  const dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;

  if (!isPlaying) return;

  const totalSegments = FLIGHT_PATH.length - 1;
  if (animProgress >= totalSegments) {
    animProgress = totalSegments;
    isPlaying = false;
    showLanding();
    return;
  }

  animProgress += FLIGHT_SPEED * dt;
  animProgress = Math.min(animProgress, totalSegments);

  const segIdx = Math.floor(animProgress);
  const segT = animProgress - segIdx;
  const i0 = Math.min(segIdx, totalSegments);
  const i1 = Math.min(segIdx + 1, totalSegments);

  // Interpolate position
  const lat = lerp(FLIGHT_PATH[i0][0], FLIGHT_PATH[i1][0], segT);
  const lng = lerp(FLIGHT_PATH[i0][1], FLIGHT_PATH[i1][1], segT);
  const pos = [lat, lng];

  // Interpolate telemetry
  const tIdx0 = Math.min(i0, TELEM_STAGES.length - 1);
  const tIdx1 = Math.min(i1, TELEM_STAGES.length - 1);
  const t = lerpTelem(TELEM_STAGES[tIdx0], TELEM_STAGES[tIdx1], segT);

  // Update plane position
  if (planeMarker) {
    planeMarker.setLatLng(pos);
    const iconEl = planeMarker.getElement();
    if (iconEl) {
      const svg = iconEl.querySelector('svg');
      if (svg) svg.style.transform = `rotate(${t.hdg}deg)`;
    }
  }

  // Build flown path (add intermediate points for smooth trail)
  const pathPoints = [];
  for (let s = 0; s <= animProgress; s += 0.25) {
    const si = Math.floor(s);
    const st = s - si;
    const p0 = Math.min(si, totalSegments);
    const p1 = Math.min(si + 1, totalSegments);
    pathPoints.push([
      lerp(FLIGHT_PATH[p0][0], FLIGHT_PATH[p1][0], st),
      lerp(FLIGHT_PATH[p0][1], FLIGHT_PATH[p1][1], st),
    ]);
  }
  pathPoints.push(pos);
  if (flownPath) flownPath.setLatLngs(pathPoints);

  // Pan map smoothly
  if (map) {
    const zoom = animProgress > 7 ? 12 : animProgress > 4 ? 11 : 10;
    map.setView(pos, zoom, { animate: true, duration: 0.3 });
  }

  // Update telemetry display
  updateTelemetry(t, animProgress);

  // Alt chart (push every ~1 segment)
  const currentSeg = Math.floor(animProgress);
  if (currentSeg > lastAltPush) {
    lastAltPush = currentSeg;
    altHistory.push(t.alt);
    if (altHistory.length > 20) altHistory.shift();
    drawAltChart();
  }
}

function updateTelemetry(t, progress) {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setVal('telAlt', t.alt.toLocaleString());
  setVal('telSpd', t.spd);
  setVal('telHdg', t.hdg + '°');
  setVal('telPitch', t.pitch + '°');
  setVal('telRoll', t.roll + '°');
  setVal('telG', t.g + 'g');

  // V/S trend display
  const vsText = t.vs === 0 ? 'level' : (t.vs > 0 ? '+' : '') + t.vs.toLocaleString() + ' fpm';
  setVal('telAltTrend', t.vs < 0 ? '↓ ' + Math.abs(t.vs).toLocaleString() + ' fpm' : vsText);
  setVal('telSpdTrend', t.mach < 0.6 ? '↓ sub-optimal' : t.mach < 0.75 ? '↓ below cruise' : 'M ' + t.mach);

  // Trend colors
  const step = Math.floor(progress);
  const altTrend = document.getElementById('telAltTrend');
  const spdTrend = document.getElementById('telSpdTrend');
  if (altTrend) altTrend.className = 'telem-trend ' + (Math.abs(t.vs) > 2500 ? 'danger' : Math.abs(t.vs) > 800 ? 'warning' : '');
  if (spdTrend) spdTrend.className = 'telem-trend ' + (t.mach < 0.55 ? 'danger' : t.mach < 0.7 ? 'warning' : '');

  // Pitch color
  const pitchEl = document.getElementById('telPitch');
  if (pitchEl) pitchEl.className = 'telem-mini-value ' + (t.pitch < -4 ? 'danger' : t.pitch < -2 ? 'warning' : '');

  // Roll color
  const rollEl = document.getElementById('telRoll');
  if (rollEl) rollEl.className = 'telem-mini-value ' + (t.roll > 6 ? 'danger' : t.roll > 3 ? 'warning' : '');

  // Artificial horizon + cockpit sync
  drawPFD(t);

  // ND compass heading sync
  const ndRing = document.querySelector('.nd-ring');
  if (ndRing) ndRing.style.transform = `rotate(${-t.hdg}deg)`;

  // Sim counter sync (only after XRL activates)
  const simCountEl = document.getElementById('simCount');
  if (simCountEl && xrlActivated) simCountEl.textContent = (120 + Math.floor(progress) * 84).toLocaleString();

  // ND info row sync
  const ndInfoRow = document.querySelector('.nd-info-row');
  if (ndInfoRow) {
    ndInfoRow.innerHTML = `<span>GS: ${t.spd}kts</span><span>M: ${t.mach}</span><span>WIND: 220/12</span>`;
  }

  // PFD bottom status bar (canvas handles tapes/horizon, these are DOM text)
  setVal('pfdMach', 'M ' + t.mach);
  setVal('pfdVs', 'V/S ' + (t.vs === 0 ? '0' : t.vs.toLocaleString()));
  // Gear and flap triggers (adjusted for landing path)
  const gearEl = document.getElementById('pfdGear');
  if (gearEl) {
    const gearDown = step >= 7;
    gearEl.textContent = gearDown ? 'GEAR DN' : 'GEAR UP';
    gearEl.classList.toggle('active', gearDown);
  }
  const flapEl = document.getElementById('pfdFlap');
  if (flapEl) {
    const flap = step >= 8 ? 'FLAPS 3' : step >= 7 ? 'FLAPS 1' : 'FLAPS 0';
    flapEl.textContent = flap;
    flapEl.classList.toggle('active', step >= 7);
  }

  // FMA update
  const fmaEl = document.getElementById('pfdFma');
  if (fmaEl) {
    if (step >= 5) fmaEl.textContent = 'MAN | FD2 | A/THR OFF';
    else if (step >= 2) fmaEl.textContent = 'AP OFF | FD | A/THR';
  }

  // Energy state display (real physics)
  const energy = computeEnergy(t.alt, t.spd);
  const etEl = document.getElementById('energyTotal');
  const grEl = document.getElementById('glideRange');
  if (etEl) etEl.textContent = (energy.total / 1e9).toFixed(2) + ' GJ';
  if (grEl) grEl.textContent = energy.glideRangeNm.toFixed(1) + ' nm';

  // Reachability check (ETSI is 18nm, EDDM is 45nm from emergency point)
  const distETSI = 18;
  const distEDDM = 45;
  const etsiOk = energy.glideRangeNm > distETSI;
  const eddmOk = energy.glideRangeNm > distEDDM;
  const reachEl = document.getElementById('reachStatus');
  if (reachEl) {
    reachEl.innerHTML =
      `<div class="reach-item"><span class="reach-dot ${etsiOk ? 'green' : 'red'}"></span><span>ETSI: ${etsiOk ? 'IN RANGE (+' + (energy.glideRangeNm - distETSI).toFixed(0) + 'nm)' : 'OUT OF RANGE'}</span></div>` +
      `<div class="reach-item"><span class="reach-dot ${eddmOk ? 'yellow' : 'red'}"></span><span>EDDM: ${eddmOk ? 'MARGINAL (' + (energy.glideRangeNm - distEDDM).toFixed(0) + 'nm margin)' : 'UNREACHABLE (-' + (distEDDM - energy.glideRangeNm).toFixed(0) + 'nm)'}</span></div>`;
  }

  // ─── Dynamic reveals (emergency pop-ups) ───
  // Step 1: Engine anomaly → show map alerts
  if (step >= 1 && !alertsRevealed) showMapAlerts();
  // Step 3: Engine failure confirmed → activate XRL advisory
  if (step >= 3 && !xrlActivated) activateXrl();
  // Step 4: XRL computed results → reveal recovery options panel
  if (step >= 4 && !optionsRevealed) revealRecoveryOptions();
  // Step 5: Pilot selects Option 1 → decision animation
  if (step >= 5 && !decisionMade) showDecision();

  // After decision, change flown path color to green
  if (decisionMade && flownPath) {
    flownPath.setStyle({ color: '#10B981' });
  }

  // RL Narration log
  updateRlNarration(progress);
}

// ─── RL Narration log updater ───
let lastNarrIdx = -1;
function updateRlNarration(progress) {
  const log = document.getElementById('rlNarrLog');
  if (!log) return;

  for (let i = 0; i < RL_NARRATION.length; i++) {
    if (i > lastNarrIdx && progress >= RL_NARRATION[i].at) {
      lastNarrIdx = i;
      const entry = document.createElement('div');
      entry.className = 'rl-narr-entry ' + (RL_NARRATION[i].cls || '');
      const ts = document.createElement('span');
      ts.className = 'rl-ts';
      ts.textContent = 'T+' + RL_NARRATION[i].at.toFixed(1) + 's';
      const msg = document.createElement('span');
      msg.className = 'rl-msg';
      msg.textContent = RL_NARRATION[i].msg;
      entry.appendChild(ts);
      entry.appendChild(msg);
      log.appendChild(entry);
      // Auto-scroll
      log.scrollTop = log.scrollHeight;
    }
  }
}

// ═══════════════════════════════════════════════════════
// ALTITUDE CHART (Canvas)
// ═══════════════════════════════════════════════════════
let altCtx = null;

function initAltChart() {
  const canvas = document.getElementById('altChart');
  if (!canvas) return;
  altCtx = canvas.getContext('2d');
  altHistory = [35000];
  drawAltChart();
}

function drawAltChart() {
  if (!altCtx) return;
  const canvas = altCtx.canvas;
  const w = canvas.width;
  const h = canvas.height;
  altCtx.clearRect(0, 0, w, h);

  if (altHistory.length < 2) return;

  const maxAlt = 38000;
  const minAlt = 0;
  const range = maxAlt - minAlt;

  // Grid lines
  altCtx.strokeStyle = 'rgba(255,255,255,0.06)';
  altCtx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (i / 4) * h;
    altCtx.beginPath();
    altCtx.moveTo(0, y);
    altCtx.lineTo(w, y);
    altCtx.stroke();
  }

  // Danger zone fill (below 15000)
  const dangerY = h - ((15000 - minAlt) / range) * h;
  altCtx.fillStyle = 'rgba(239, 68, 68, 0.08)';
  altCtx.fillRect(0, dangerY, w, h - dangerY);

  // Line
  const stepX = w / (Math.max(altHistory.length - 1, 1));
  altCtx.beginPath();
  altHistory.forEach((alt, i) => {
    const x = i * stepX;
    const y = h - ((alt - minAlt) / range) * h;
    if (i === 0) altCtx.moveTo(x, y);
    else altCtx.lineTo(x, y);
  });
  altCtx.strokeStyle = '#0078D4';
  altCtx.lineWidth = 2;
  altCtx.stroke();

  // Emergency portion (red after step 11)
  const emergIdx = Math.max(0, altHistory.length - 5);
  if (altHistory.length > 11) {
    altCtx.beginPath();
    for (let i = emergIdx; i < altHistory.length; i++) {
      const x = i * stepX;
      const y = h - ((altHistory[i] - minAlt) / range) * h;
      if (i === emergIdx) altCtx.moveTo(x, y);
      else altCtx.lineTo(x, y);
    }
    altCtx.strokeStyle = '#EF4444';
    altCtx.lineWidth = 2.5;
    altCtx.stroke();
  }

  // Current point
  const lastX = (altHistory.length - 1) * stepX;
  const lastY = h - ((altHistory[altHistory.length - 1] - minAlt) / range) * h;
  altCtx.beginPath();
  altCtx.arc(lastX, lastY, 3, 0, Math.PI * 2);
  altCtx.fillStyle = altHistory[altHistory.length - 1] < 20000 ? '#EF4444' : '#00B0F0';
  altCtx.fill();
}

// ═══════════════════════════════════════════════════════
// IMPACT CHART (Speed vs Damage)
// ═══════════════════════════════════════════════════════
function initImpactChart() {
  const canvas = document.getElementById('impactChart');
  if (!canvas) return;

  // Handle high-DPI
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width || 800;
  canvas.height = 300;

  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padding = { top: 20, right: 30, bottom: 40, left: 60 };
  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;

  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, w, h);

  // Zones
  // Green zone: 0-200 kts
  const greenEnd = padding.left + (200 / 500) * chartW;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
  ctx.fillRect(padding.left, padding.top, greenEnd - padding.left, chartH);

  // Yellow zone: 200-350 kts
  const yellowEnd = padding.left + (350 / 500) * chartW;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
  ctx.fillRect(greenEnd, padding.top, yellowEnd - greenEnd, chartH);

  // Red zone: 350-500 kts
  ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
  ctx.fillRect(yellowEnd, padding.top, w - padding.right - yellowEnd, chartH);

  // Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (i / 5) * chartH;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    const x = padding.left + (i / 5) * chartW;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, h - padding.bottom);
    ctx.stroke();
  }

  // Impact energy curve (exponential)
  ctx.beginPath();
  for (let speed = 0; speed <= 500; speed += 2) {
    const x = padding.left + (speed / 500) * chartW;
    const energy = Math.pow(speed / 500, 2.2);
    const y = padding.top + chartH - energy * chartH;
    if (speed === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#00B0F0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Structural limit line
  const limitY = padding.top + chartH * 0.3;
  ctx.setLineDash([8, 4]);
  ctx.beginPath();
  ctx.moveTo(padding.left, limitY);
  ctx.lineTo(w - padding.right, limitY);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#EF4444';
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText('Structural Limit (A350 fuselage)', padding.left + 5, limitY - 8);

  // Survivable threshold
  const survY = padding.top + chartH * 0.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(padding.left, survY);
  ctx.lineTo(w - padding.right, survY);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#F59E0B';
  ctx.fillText('Survivable Threshold', padding.left + 5, survY - 8);

  // Axes labels
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '12px Inter, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 5; i++) {
    const x = padding.left + (i / 5) * chartW;
    ctx.fillText((i * 100) + ' kts', x, h - padding.bottom + 20);
  }
  ctx.textAlign = 'right';
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + chartH - (i / 5) * chartH;
    ctx.fillText(Math.round((i / 5) * 4) + ' GJ', padding.left - 8, y + 4);
  }

  // Axis titles
  ctx.save();
  ctx.translate(15, padding.top + chartH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B7280';
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText('Impact Energy (GJ)', 0, 0);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B7280';
  ctx.fillText('Impact Speed (knots)', padding.left + chartW / 2, h - 4);

  // Data points
  const dataPoints = [
    { speed: 130, energy: 0.15, label: 'Gear-down landing', color: '#10B981' },
    { speed: 180, energy: 0.4, label: 'Controlled field landing', color: '#10B981' },
    { speed: 250, energy: 0.9, label: 'Ditching (US1549 class)', color: '#F59E0B' },
    { speed: 310, energy: 1.6, label: 'Current speed', color: '#EF4444' },
    { speed: 400, energy: 3.0, label: 'High-speed impact', color: '#EF4444' },
  ];

  dataPoints.forEach(pt => {
    const x = padding.left + (pt.speed / 500) * chartW;
    const y = padding.top + chartH - (pt.energy / 4) * chartH;

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = pt.color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#E5E7EB';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(pt.label, x + 10, y + 4);
  });
}

// ═══════════════════════════════════════════════════════
// PFD — Canvas-based Primary Flight Display
// ═══════════════════════════════════════════════════════
function initPFDCanvas() {
  const canvas = document.getElementById('pfdCanvas');
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const displayW = 420;
  const displayH = 280;
  canvas.width = displayW * dpr;
  canvas.height = displayH * dpr;
  canvas.style.width = displayW + 'px';
  canvas.style.height = displayH + 'px';
  drawPFD(TELEM_STAGES[0]);
}

function drawPFD(t) {
  const canvas = document.getElementById('pfdCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const spdW = 52;
  const altW = 52;
  const centerX = spdW;
  const centerW = w - spdW - altW;
  const hdgH = 22;
  const horizH = h - hdgH;
  const cx = centerX + centerW / 2;
  const cy = horizH / 2;

  // ===== ARTIFICIAL HORIZON =====
  ctx.save();
  ctx.beginPath();
  ctx.rect(centerX, 0, centerW, horizH);
  ctx.clip();

  const pitchPx = t.pitch * 4;
  const rollRad = (-t.roll * Math.PI) / 180;

  ctx.translate(cx, cy);
  ctx.rotate(rollRad);

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, -400 + pitchPx, 0, pitchPx);
  skyGrad.addColorStop(0, '#001833');
  skyGrad.addColorStop(0.3, '#003366');
  skyGrad.addColorStop(0.7, '#0066aa');
  skyGrad.addColorStop(1, '#3399dd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-centerW, -600 + pitchPx, centerW * 3, 600);

  // Ground gradient
  const gndGrad = ctx.createLinearGradient(0, pitchPx, 0, 400 + pitchPx);
  gndGrad.addColorStop(0, '#8B6914');
  gndGrad.addColorStop(0.15, '#6B4E10');
  gndGrad.addColorStop(0.5, '#4A3508');
  gndGrad.addColorStop(1, '#2A1A04');
  ctx.fillStyle = gndGrad;
  ctx.fillRect(-centerW, pitchPx, centerW * 3, 600);

  // Ground texture lines
  ctx.strokeStyle = 'rgba(139,105,20,0.3)';
  ctx.lineWidth = 0.5;
  for (let i = 1; i <= 8; i++) {
    const y = pitchPx + i * 18;
    ctx.beginPath();
    ctx.moveTo(-centerW, y);
    ctx.lineTo(centerW * 3, y);
    ctx.stroke();
  }

  // Horizon line
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-centerW, pitchPx);
  ctx.lineTo(centerW * 3, pitchPx);
  ctx.stroke();

  // Pitch ladder
  ctx.font = '8px JetBrains Mono, monospace';
  ctx.textBaseline = 'middle';
  for (let deg = -30; deg <= 30; deg += 2.5) {
    if (deg === 0) continue;
    const y = pitchPx - deg * 4;
    const isMajor = Math.abs(deg) % 10 === 0;
    const isMedium = Math.abs(deg) % 5 === 0;
    const lineW = isMajor ? 32 : isMedium ? 18 : 8;

    ctx.strokeStyle = `rgba(255,255,255,${isMajor ? 0.8 : isMedium ? 0.5 : 0.25})`;
    ctx.lineWidth = isMajor ? 1.5 : 0.8;
    ctx.beginPath();
    ctx.moveTo(-lineW, y);
    ctx.lineTo(lineW, y);
    ctx.stroke();

    if (isMajor) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.textAlign = 'right';
      ctx.fillText(deg.toString(), -lineW - 4, y);
      ctx.textAlign = 'left';
      ctx.fillText(deg.toString(), lineW + 4, y);
    }
  }

  ctx.restore();

  // Aircraft symbol (fixed position)
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy);
  ctx.lineTo(cx - 8, cy);
  ctx.lineTo(cx - 8, cy + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy);
  ctx.lineTo(cx + 32, cy);
  ctx.lineTo(cx + 32, cy + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.stroke();

  // Bank angle pointer at top center
  ctx.save();
  ctx.translate(cx, 0);
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.moveTo(-5, 4);
  ctx.lineTo(5, 4);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ===== SPEED TAPE (left) =====
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, spdW, horizH);
  ctx.clip();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
  ctx.fillRect(0, 0, spdW, horizH);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(spdW - 1, 0, 1, horizH);

  const spdPxPerKt = 1.2;
  const spdCenter = horizH / 2;

  ctx.font = '9px JetBrains Mono, monospace';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 0.5;

  for (let spd = Math.floor(t.spd / 10) * 10 - 100; spd <= t.spd + 100; spd += 10) {
    if (spd < 0) continue;
    const y = spdCenter - (spd - t.spd) * spdPxPerKt;
    if (y < -5 || y > horizH + 5) continue;

    ctx.beginPath();
    ctx.moveTo(spdW - 6, y);
    ctx.lineTo(spdW - 1, y);
    ctx.stroke();

    if (spd % 20 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.textAlign = 'right';
      ctx.fillText(spd.toString(), spdW - 9, y);
    }
  }

  // Speed bug colors
  const vRef = 140;
  const vRefY = spdCenter - (vRef - t.spd) * spdPxPerKt;
  if (vRefY > 0 && vRefY < horizH) {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(spdW - 2, vRefY - 3);
    ctx.lineTo(spdW + 3, vRefY);
    ctx.lineTo(spdW - 2, vRefY + 3);
    ctx.fill();
  }

  // Current speed readout box
  const boxH = 18;
  ctx.fillStyle = '#0a0a0a';
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 1.5;
  ctx.fillRect(2, spdCenter - boxH / 2, spdW - 4, boxH);
  ctx.strokeRect(2, spdCenter - boxH / 2, spdW - 4, boxH);
  ctx.fillStyle = '#10B981';
  ctx.font = 'bold 12px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(t.spd.toString(), spdW / 2, spdCenter + 1);

  // SPD label
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '7px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IAS', spdW / 2, 10);

  ctx.restore();

  // ===== ALTITUDE TAPE (right) =====
  ctx.save();
  const altX = w - altW;
  ctx.beginPath();
  ctx.rect(altX, 0, altW, horizH);
  ctx.clip();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
  ctx.fillRect(altX, 0, altW, horizH);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(altX, 0, 1, horizH);

  const altPxPerFt = t.alt > 10000 ? 0.006 : t.alt > 3000 ? 0.025 : 0.08;
  const altCenter = horizH / 2;
  const altStep = t.alt > 10000 ? 1000 : t.alt > 3000 ? 500 : 200;

  ctx.font = '8px JetBrains Mono, monospace';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 0.5;

  for (let alt = Math.floor(t.alt / altStep) * altStep - altStep * 10; alt <= t.alt + altStep * 10; alt += altStep) {
    if (alt < 0) continue;
    const y = altCenter - (alt - t.alt) * altPxPerFt;
    if (y < -5 || y > horizH + 5) continue;

    ctx.beginPath();
    ctx.moveTo(altX, y);
    ctx.lineTo(altX + 6, y);
    ctx.stroke();

    let altLabel = alt >= 10000 ? (alt / 1000).toFixed(0) + 'k' : alt.toString();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.textAlign = 'left';
    ctx.fillText(altLabel, altX + 9, y);
  }

  // Current altitude readout box
  ctx.fillStyle = '#0a0a0a';
  ctx.strokeStyle = '#00B0F0';
  ctx.lineWidth = 1.5;
  ctx.fillRect(altX + 2, altCenter - boxH / 2, altW - 4, boxH);
  ctx.strokeRect(altX + 2, altCenter - boxH / 2, altW - 4, boxH);
  ctx.fillStyle = '#00B0F0';
  ctx.font = 'bold 11px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  const altDisplay = t.alt >= 10000 ? (t.alt / 1000).toFixed(1) + 'k' : t.alt.toLocaleString();
  ctx.fillText(altDisplay, altX + altW / 2, altCenter + 1);

  // ALT label
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '7px Inter, sans-serif';
  ctx.fillText('ALT', altX + altW / 2, 10);

  ctx.restore();

  // ===== V/S INDICATOR (right of horizon, left of alt tape) =====
  const vsBarX = altX - 14;
  const vsBarH = horizH * 0.55;
  const vsBarY = (horizH - vsBarH) / 2;
  const vsMax = 4000;
  const vsMid = vsBarY + vsBarH / 2;
  const vsFrac = Math.max(-1, Math.min(1, t.vs / vsMax));
  const vsBarEnd = vsMid - vsFrac * (vsBarH / 2);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(vsBarX, vsBarY);
  ctx.lineTo(vsBarX, vsBarY + vsBarH);
  ctx.stroke();
  // Zero line
  ctx.beginPath();
  ctx.moveTo(vsBarX - 3, vsMid);
  ctx.lineTo(vsBarX + 3, vsMid);
  ctx.stroke();

  const vsColor = Math.abs(t.vs) > 2500 ? '#EF4444' : Math.abs(t.vs) > 1000 ? '#F59E0B' : '#10B981';
  ctx.strokeStyle = vsColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(vsBarX, vsMid);
  ctx.lineTo(vsBarX, vsBarEnd);
  ctx.stroke();

  ctx.fillStyle = vsColor;
  ctx.font = '7px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  const vsText = t.vs === 0 ? '0' : Math.round(t.vs / 100) * 100;
  ctx.fillText(vsText.toString(), vsBarX, t.vs >= 0 ? vsBarEnd - 5 : vsBarEnd + 9);

  // ===== HEADING BAR (bottom) =====
  ctx.save();
  ctx.beginPath();
  ctx.rect(centerX, horizH, centerW, hdgH);
  ctx.clip();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fillRect(centerX, horizH, centerW, hdgH);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX, horizH);
  ctx.lineTo(centerX + centerW, horizH);
  ctx.stroke();

  const hdgPxPerDeg = 2.5;
  ctx.font = '8px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let hdg = Math.floor(t.hdg) - 35; hdg <= Math.floor(t.hdg) + 35; hdg++) {
    const h360 = ((hdg % 360) + 360) % 360;
    const x = cx + (hdg - t.hdg) * hdgPxPerDeg;
    if (x < centerX || x > centerX + centerW) continue;

    if (h360 % 10 === 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.moveTo(x, horizH + 1);
      ctx.lineTo(x, horizH + 7);
      ctx.stroke();

      let label;
      if (h360 === 0) label = 'N';
      else if (h360 === 90) label = 'E';
      else if (h360 === 180) label = 'S';
      else if (h360 === 270) label = 'W';
      else label = (h360 / 10).toString();

      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillText(label, x, horizH + 15);
    } else if (h360 % 5 === 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.moveTo(x, horizH + 1);
      ctx.lineTo(x, horizH + 4);
      ctx.stroke();
    }
  }

  // Heading pointer triangle
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.moveTo(cx - 4, horizH + 1);
  ctx.lineTo(cx + 4, horizH + 1);
  ctx.lineTo(cx, horizH + 6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ═══════════════════════════════════════════════════════
// CONTROLS
// ═══════════════════════════════════════════════════════
function initControls() {
  const btnPlay = document.getElementById('btnPlay');
  const btnPause = document.getElementById('btnPause');
  const btnReset = document.getElementById('btnReset');

  if (btnPlay) btnPlay.addEventListener('click', () => {
    isPlaying = true;
    if (animProgress >= FLIGHT_PATH.length - 1) {
      resetFlight();
    }
    btnPlay.classList.add('active');
    btnPause.classList.remove('active');
  });

  if (btnPause) btnPause.addEventListener('click', () => {
    isPlaying = false;
    btnPause.classList.add('active');
    btnPlay.classList.remove('active');
  });

  if (btnReset) btnReset.addEventListener('click', () => {
    resetFlight();
    isPlaying = true;
    if (btnPlay) btnPlay.classList.add('active');
    if (btnPause) btnPause.classList.remove('active');
  });
}

function resetFlight() {
  animProgress = 0;
  lastAltPush = -1;
  lastNarrIdx = -1;
  altHistory = [34200];
  optionsRevealed = false;
  alertsRevealed = false;
  xrlActivated = false;
  decisionMade = false;
  landed = false;

  if (planeMarker) planeMarker.setLatLng(FLIGHT_PATH[0]);
  if (flownPath) {
    flownPath.setLatLngs([]);
    flownPath.setStyle({ color: '#0078D4' });
  }
  if (map) map.setView([48.63, 11.10], 10, { animate: true });
  drawAltChart();

  // Reset option polyline styles
  if (option1Polyline) option1Polyline.setStyle({ weight: 3, opacity: 0.8, dashArray: '8,6', color: '#10B981' });
  if (option2Polyline) option2Polyline.setStyle({ weight: 3, opacity: 0.7, dashArray: '8,6', color: '#F59E0B' });

  // Reset narration log
  const log = document.getElementById('rlNarrLog');
  if (log) log.innerHTML = '<div class="rl-narr-entry"><span class="rl-ts">T+0.0s</span><span class="rl-msg">Initializing state observation vector...</span></div>';

  // Hide recovery options panel
  const panel = document.getElementById('optionsPanel');
  if (panel) { panel.classList.add('options-hidden'); panel.classList.remove('options-reveal'); }

  // Hide map alerts
  const stall = document.getElementById('alertStall');
  const terrain = document.getElementById('alertTerrain');
  if (stall) { stall.style.display = 'none'; stall.classList.remove('alert-pop-in'); }
  if (terrain) { terrain.style.display = 'none'; terrain.classList.remove('alert-pop-in'); }

  // Hide decision badge and landing badge
  const decBadge = document.getElementById('decisionBadge');
  const landBadge = document.getElementById('landedBadge');
  if (decBadge) { decBadge.style.display = 'none'; decBadge.classList.remove('alert-pop-in'); }
  if (landBadge) { landBadge.style.display = 'none'; landBadge.classList.remove('alert-pop-in'); }

  // Reset status indicator
  const statusEl = document.querySelector('.flight-status-indicator');
  if (statusEl) {
    statusEl.classList.remove('landed');
    statusEl.classList.add('emergency');
    statusEl.innerHTML = '<span class="status-pulse"></span>EMERGENCY ACTIVE';
  }

  // Reset option selected tag
  const selectedTag = document.querySelector('.opt-selected-tag');
  if (selectedTag) selectedTag.style.display = 'none';

  // Collapse all expanded options
  document.querySelectorAll('.recovery-option').forEach(o => o.classList.remove('opt-expanded'));

  // Reset XRL advisory to standby
  const standby = document.getElementById('xrlStandby');
  const statusBadge = document.getElementById('xrlStatusBadge');
  const alertBanner = document.getElementById('xrlAlertBanner');
  const optionsCompact = document.getElementById('xrlOptionsCompact');
  const simInfo = document.getElementById('xrlSimInfo');
  if (standby) standby.style.display = 'flex';
  if (statusBadge) statusBadge.style.display = 'none';
  if (alertBanner) alertBanner.style.display = 'none';
  if (optionsCompact) optionsCompact.style.display = 'none';
  if (simInfo) simInfo.style.display = 'none';

  // Reset FMA
  const fmaEl = document.getElementById('pfdFma');
  if (fmaEl) fmaEl.textContent = 'AP1 | FD | A/THR';

  // Show intro again
  introShown = false;
  showSituationIntro();
}

// ═══════════════════════════════════════════════════════
// CLOCK
// ═══════════════════════════════════════════════════════
function initClock() {
  const clockEl = document.getElementById('utcClock');
  if (!clockEl) return;
  let hours = 14, mins = 32, secs = 5;

  setInterval(() => {
    secs++;
    if (secs >= 60) { secs = 0; mins++; }
    if (mins >= 60) { mins = 0; hours++; }
    if (hours >= 24) hours = 0;
    clockEl.textContent = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, 1000);
}

// Sim counter is now synced via updateTelemetry, no standalone interval needed
