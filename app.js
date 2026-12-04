import {
  BOX_ADDONS,
  BOX_ANATOMY,
  CITIES,
  INITIAL_CITY_VOTES,
  SUBSCRIPTION_PLANS
} from './data/cities.js';
import { CITY_FLIGHT_META, CITY_LINE_ART } from './data/flightArt.js';

const STORAGE_KEYS = {
  orders: 'marlowby_demo_orders_v1',
  votes: 'marlowby_city_votes_v1',
  votedIds: 'marlowby_voted_ids_v1',
  waitlist: 'marlowby_waitlist_v1'
};

const DISPATCH_STAGES = [
  {
    num: 'Stage 01',
    title: 'Curating Locally',
    sub: 'Sourced directly from city makers'
  },
  {
    num: 'Stage 02',
    title: 'Cloud-Wrap Packing',
    sub: 'Plastic-free pulp & printed zine'
  },
  {
    num: 'Stage 03',
    title: 'In Transit',
    sub: 'Carbon-neutral delivery to you'
  },
  {
    num: 'Stage 04',
    title: 'At Your Doorstep',
    sub: 'Delivered & ready to unbox'
  }
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

const state = {
  activeAnatomyId: BOX_ANATOMY[0].id,
  activeFlightCityId: 'portland',
  searchQuery: '',
  selectedRegion: 'All',
  selectedVibe: 'All',
  giftMode: 'personal',
  demoOrder: {
    planId: 'voyager',
    cityId: 'portland',
    addonIds: ['coffee-pairing'],
    recipientName: '',
    email: '',
    street: '',
    cityStateZip: '',
    deliveryNote: 'Leave on covered front porch',
    giftNote: '',
    formError: '',
    activeConfirmation: null
  },
  savedOrders: loadJson(STORAGE_KEYS.orders, []),
  cityVotes: loadJson(STORAGE_KEYS.votes, INITIAL_CITY_VOTES),
  votedIds: loadJson(STORAGE_KEYS.votedIds, []),
  waitlistEmail: localStorage.getItem(STORAGE_KEYS.waitlist) || ''
};

// DOM References
const anatomyTabsEl = document.getElementById('anatomy-tabs');
const citySearchEl = document.getElementById('city-search');
const regionFiltersEl = document.getElementById('region-filters');
const vibeFiltersEl = document.getElementById('vibe-filters');
const catalogCountEl = document.getElementById('catalog-count');
const flightMapPanelEl = document.getElementById('flight-map-panel');
const citiesGridEl = document.getElementById('cities-grid');
const plansGridEl = document.getElementById('plans-grid');
const demoShellEl = document.getElementById('demo-shell');
const voteListEl = document.getElementById('vote-list');
const waitlistFormEl = document.getElementById('waitlist-form');
const waitlistEmailEl = document.getElementById('waitlist-email');
const waitlistStatusEl = document.getElementById('waitlist-status');
const demoOrdersCountEl = document.getElementById('demo-orders-count');
const openOrdersBtnEl = document.getElementById('open-orders-btn');

const cityModalEl = document.getElementById('city-modal');
const cityModalPanelEl = document.getElementById('city-modal-panel');
const ordersModalEl = document.getElementById('orders-modal');
const ordersModalPanelEl = document.getElementById('orders-modal-panel');

// Helpers
function getCityById(id) {
  return CITIES.find((c) => c.id === id) || CITIES[0];
}

function getPlanById(id) {
  return SUBSCRIPTION_PLANS.find((p) => p.id === id) || SUBSCRIPTION_PLANS[1];
}

function getCityRetailTotal(city) {
  return city.items.reduce((sum, item) => sum + item.retailValue, 0);
}

function getStatusClass(status) {
  if (status === 'Launching First') return 'status-badge--launch';
  if (status === 'Upcoming') return 'status-badge--upcoming';
  return 'status-badge--waitlist';
}

function getDemoTotals() {
  const plan = getPlanById(state.demoOrder.planId);
  const addons = BOX_ADDONS.filter((a) => state.demoOrder.addonIds.includes(a.id));
  const addonsTotal = addons.reduce((sum, a) => sum + a.price, 0);
  const firstBoxTotal = plan.monthlyPrice + addonsTotal;
  return { plan, addons, addonsTotal, firstBoxTotal };
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Render: Box Anatomy
function renderAnatomy() {
  anatomyTabsEl.innerHTML = BOX_ANATOMY.map((layer) => {
    const isActive = layer.id === state.activeAnatomyId;
    return `
      <button
        type="button"
        class="anatomy-tab ${isActive ? 'is-active' : ''}"
        data-anatomy-id="${layer.id}"
        role="tab"
        aria-selected="${isActive}"
      >
        <div class="anatomy-tab-head">
          <span class="anatomy-tab-title">${layer.step} · ${layer.title}</span>
          <span class="anatomy-tab-badge">${layer.subtitle}</span>
        </div>
        <div class="anatomy-tab-detail">
          <p style="margin: 0;">${layer.detail}</p>
          <span class="anatomy-highlight">${layer.highlight}</span>
        </div>
      </button>
    `;
  }).join('');
}

// Render: Catalog Filters & Grid
function renderCatalogFilters() {
  const regions = ['All', 'West', 'South', 'Midwest', 'Northeast'];
  const vibes = ['All', 'Culinary', 'Craft & Design', 'Music & Arts'];

  regionFiltersEl.innerHTML = regions
    .map(
      (region) => `
      <button
        type="button"
        class="filter-pill ${state.selectedRegion === region ? 'is-active' : ''}"
        data-region="${region}"
      >
        ${region === 'All' ? 'All Regions' : region}
      </button>
    `
    )
    .join('');

  vibeFiltersEl.innerHTML = vibes
    .map(
      (vibe) => `
      <button
        type="button"
        class="filter-pill ${state.selectedVibe === vibe ? 'is-active' : ''}"
        data-vibe="${vibe}"
      >
        ${vibe === 'All' ? 'All Themes' : vibe}
      </button>
    `
    )
    .join('');
}

function getFilteredCities() {
  const q = state.searchQuery.trim().toLowerCase();
  return CITIES.filter((city) => {
    const matchesRegion = state.selectedRegion === 'All' || city.region === state.selectedRegion;
    const matchesVibe = state.selectedVibe === 'All' || city.vibes.includes(state.selectedVibe);
    if (!matchesRegion || !matchesVibe) return false;
    if (!q) return true;

    const haystack = [
      city.city,
      city.state,
      city.editionTitle,
      city.tagline,
      city.region,
      ...city.vibes,
      ...city.items.map((i) => `${i.name} ${i.maker} ${i.neighborhood}`),
      ...city.smallBusinesses.map((b) => `${b.name} ${b.specialty}`)
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

function getFlightMeta(cityId) {
  return CITY_FLIGHT_META[cityId] || CITY_FLIGHT_META.portland;
}

function getCityArt(cityId) {
  return CITY_LINE_ART[cityId] || '';
}

function renderFlightMap() {
  if (!flightMapPanelEl) return;
  const activeCity = getCityById(state.activeFlightCityId);
  const activeMeta = getFlightMeta(activeCity.id);

  // Ordered scenic flight route arc across the 8 hubs
  const routeOrder = ['portland', 'santa-fe', 'austin', 'minneapolis', 'chicago', 'new-orleans', 'savannah', 'burlington'];
  const arcs = [];
  for (let i = 0; i < routeOrder.length - 1; i += 1) {
    const a = getFlightMeta(routeOrder[i]);
    const b = getFlightMeta(routeOrder[i + 1]);
    const mx = (a.mapX + b.mapX) / 2;
    const my = Math.min(a.mapY, b.mapY) - 24;
    arcs.push(`<path d="M ${a.mapX} ${a.mapY} Q ${mx} ${my} ${b.mapX} ${b.mapY}" stroke="#94A3B8" stroke-width="1.25" stroke-dasharray="4 5" fill="none" opacity="0.55" />`);
  }

  flightMapPanelEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
      <div>
        <div style="font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted);">
          Coast-to-Coast Illustrated Map
        </div>
        <div style="font-family: var(--font-serif); font-size: 1.45rem; line-height: 1.15; margin-top: 2px;">
          Explore the 2026 Route
        </div>
      </div>
      <span class="issue-tag">${activeCity.issue} · ${activeCity.dispatchWindow}</span>
    </div>

    <div class="flight-map-wrap">
      <svg class="flight-map-svg" viewBox="0 0 640 310" fill="none" aria-label="Illustrated map of 2026 Marlowby cities">
        <!-- Minimalist Continental U.S. Silhouette -->
        <path
          d="M68 58 L140 54 L235 58 L335 62 L398 76 L450 86 L496 86 L544 64 L574 68 L584 94 L556 122 L536 164 L508 214 L496 254 L474 268 L458 232 L414 238 L378 242 L344 252 L318 282 L284 246 L236 228 L194 218 L142 214 L96 184 L62 132 L54 88 Z"
          fill="#EAF1FC"
          stroke="#CBD5E1"
          stroke-width="1.4"
          stroke-linejoin="round"
        />

        <!-- Soft Cloud Accents & Horizon Lines -->
        <line x1="30" y1="115" x2="610" y2="115" stroke="#CBD5E1" stroke-width="0.6" stroke-dasharray="2 6" opacity="0.45" />
        <line x1="30" y1="205" x2="610" y2="205" stroke="#CBD5E1" stroke-width="0.6" stroke-dasharray="2 6" opacity="0.45" />

        <!-- Scenic Flight Arcs -->
        ${arcs.join('')}

        <!-- Minimal Airplane Art Silhouettes Along the Arcs -->
        <g transform="translate(262 195) rotate(-22)" fill="#64748B" opacity="0.55">
          <path d="M0 5 L14 0 L10 6 L14 10 Z" />
        </g>
        <g transform="translate(460 112) rotate(-18)" fill="#64748B" opacity="0.55">
          <path d="M0 5 L14 0 L10 6 L14 10 Z" />
        </g>

        <!-- City Waypoints -->
        ${CITIES.map((c) => {
          const meta = getFlightMeta(c.id);
          const isActive = c.id === activeCity.id;
          const labelOffsetY = c.id === 'austin' || c.id === 'new-orleans' ? 18 : -11;
          return `
            <g class="flight-node ${isActive ? 'is-active' : ''}" data-map-city="${c.id}" tabindex="0" role="button" aria-label="Select ${c.city}, ${c.state}">
              <circle cx="${meta.mapX}" cy="${meta.mapY}" r="16" fill="transparent" />
              ${
                isActive
                  ? `<circle cx="${meta.mapX}" cy="${meta.mapY}" r="14" fill="${c.accentColor}" opacity="0.16" />`
                  : ''
              }
              <circle
                class="node-dot"
                cx="${meta.mapX}"
                cy="${meta.mapY}"
                r="${isActive ? 6.5 : 4.5}"
                fill="${isActive ? c.accentColor : '#FFFFFF'}"
                stroke="${c.accentColor}"
                stroke-width="2"
              />
              <text
                class="flight-node-label"
                x="${meta.mapX}"
                y="${meta.mapY + labelOffsetY}"
                text-anchor="middle"
              >
                ${c.city}
              </text>
            </g>
          `;
        }).join('')}
      </svg>
    </div>

    <div class="flight-map-footer">
      <div>
        <div style="font-weight: 700; font-size: 0.96rem; color: var(--ink);">
          ${activeCity.city}, ${activeCity.stateAbbr} · <span style="color: ${activeCity.accentColor};">${activeCity.editionTitle}</span>
        </div>
        <div style="font-size: 0.8rem; color: var(--ink-muted);">
          ${activeCity.populationNote} · ${activeCity.items.length} local goods inside
        </div>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn--cloud btn--sm" data-map-inspect="${activeCity.id}">Inspect Box</button>
        <button type="button" class="btn btn--primary btn--sm" data-map-order="${activeCity.id}">Try Demo Order →</button>
      </div>
    </div>
  `;
}

function renderCities() {
  const filtered = getFilteredCities();
  catalogCountEl.textContent = `Showing ${filtered.length} of ${CITIES.length} cities`;

  if (filtered.length === 0) {
    citiesGridEl.innerHTML = `
      <div class="cloud-card empty-state" style="grid-column: 1 / -1;">
        <h3 style="font-family: var(--font-serif); font-size: 1.8rem; margin: 0 0 8px;">No matching city editions</h3>
        <p style="color: var(--ink-secondary); margin: 0 0 18px;">Try clearing your search or switching region and theme filters.</p>
        <button type="button" class="btn btn--cloud" id="reset-catalog-filters">Reset Filters</button>
      </div>
    `;
    return;
  }

  citiesGridEl.innerHTML = filtered
    .map((city) => {
      const retailTotal = getCityRetailTotal(city);
      const artSvg = getCityArt(city.id);
      return `
        <article
          class="cloud-card cloud-card--interactive city-card"
          data-city-id="${city.id}"
          tabindex="0"
          role="button"
          aria-label="Inspect ${city.city}, ${city.state} box details"
        >
          <div class="city-card-top">
            <span class="issue-tag">${city.issue} · ${city.dispatchWindow}</span>
            <span class="status-badge ${getStatusClass(city.status)}">${city.status}</span>
          </div>

          <div class="city-stamp" style="background: ${city.accentTint}; color: ${city.accentColor};">
            <div class="city-stamp-art">${artSvg}</div>
            <span class="city-coords">${city.coordinates}</span>
            <h3 class="city-name">${city.city}, ${city.stateAbbr}</h3>
            <div class="city-edition">${city.editionTitle}</div>
          </div>

          <p class="city-tagline">${city.tagline}</p>

          <div class="city-tags">
            <span class="mini-tag">${city.region}</span>
            ${city.vibes.map((v) => `<span class="mini-tag">${v}</span>`).join('')}
            <span class="mini-tag">${city.items.length} curated items</span>
          </div>

          <div class="city-card-foot">
            <span class="city-value">$${retailTotal} local value</span>
            <span class="city-link">Inspect Box →</span>
          </div>
        </article>
      `;
    })
    .join('');
}

// Render: Subscription Plans
function renderPlans() {
  const isGift = state.giftMode === 'gift';

  document.querySelectorAll('[data-gift-mode]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.giftMode === state.giftMode);
  });

  plansGridEl.innerHTML = SUBSCRIPTION_PLANS.map((plan) => {
    const featuredClass = plan.featured ? 'plan-card--featured' : '';
    const ctaLabel = isGift ? `Gift ${plan.name} (Demo)` : `Select ${plan.name} (Demo)`;
    const giftNote = isGift
      ? `Includes digital gift announcement · ${plan.billedLabel}`
      : plan.billedLabel;

    return `
      <article class="cloud-card plan-card ${featuredClass}">
        <div class="plan-head">
          <h3 class="plan-name">${plan.name}</h3>
          <span class="plan-badge">${plan.badge}</span>
        </div>
        <div class="plan-price-row">
          <span class="plan-price">$${plan.monthlyPrice}</span>
          <span class="plan-period">/ month · ${plan.cadence}</span>
        </div>
        <div class="plan-billed">${giftNote}${plan.savings ? ` · ${plan.savings}` : ''}</div>
        <p class="plan-desc">${plan.description}</p>

        <ul class="plan-features">
          ${plan.features
            .map(
              (feat) => `
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>${feat}</span>
            </li>
          `
            )
            .join('')}
        </ul>

        <button
          type="button"
          class="btn ${plan.featured ? 'btn--primary' : 'btn--cloud'} btn--block"
          data-select-plan="${plan.id}"
        >
          ${ctaLabel}
        </button>
      </article>
    `;
  }).join('');
}

// Render: Demo Order Simulator
function renderDemoSimulator() {
  const confirmation = state.demoOrder.activeConfirmation;
  if (confirmation) {
    renderDemoConfirmation(confirmation);
    return;
  }

  const city = getCityById(state.demoOrder.cityId);
  const { plan, addons, firstBoxTotal } = getDemoTotals();
  const retailTotal = getCityRetailTotal(city);
  const isGift = state.giftMode === 'gift';

  demoShellEl.innerHTML = `
    <div class="demo-header">
      <div>
        <span class="demo-mode-badge">
          <span aria-hidden="true">●</span>
          Simulated Demo Checkout · No Payment Required
        </span>
        <h3 style="font-family: var(--font-serif); font-size: 2rem; font-weight: 400; margin: 10px 0 4px;">
          Configure Your Demo Box
        </h3>
        <p style="margin: 0; color: var(--ink-secondary); font-size: 0.92rem;">
          Pick a plan, starting city, and optional add-ons, then submit to preview the live order receipt &amp; tracking experience.
        </p>
      </div>
      <button type="button" class="btn btn--cloud btn--sm" id="autofill-demo-btn">
        Auto-Fill Sample Details
      </button>
    </div>

    <div class="demo-grid">
      <form id="demo-order-form" novalidate>
        <p class="form-section-title">1. Subscription Plan</p>
        <div class="option-grid">
          ${SUBSCRIPTION_PLANS.map(
            (p) => `
            <button
              type="button"
              class="choice-tile ${state.demoOrder.planId === p.id ? 'is-selected' : ''}"
              data-demo-plan="${p.id}"
            >
              <div class="choice-tile-title">${p.name}</div>
              <div class="choice-tile-sub">$${p.monthlyPrice}/mo · ${p.cadence}</div>
            </button>
          `
          ).join('')}
        </div>

        <p class="form-section-title">2. Starting City Edition &amp; Mode</p>
        <div class="field-row">
          <div class="field">
            <label for="demo-city-select">Starting City Box</label>
            <select id="demo-city-select" class="select">
              ${CITIES.map(
                (c) => `
                <option value="${c.id}" ${c.id === state.demoOrder.cityId ? 'selected' : ''}>
                  ${c.issue}: ${c.city}, ${c.stateAbbr} — ${c.editionTitle}
                </option>
              `
              ).join('')}
            </select>
          </div>
          <div class="field">
            <label for="demo-recipient-mode">Order Type</label>
            <select id="demo-recipient-mode" class="select">
              <option value="personal" ${!isGift ? 'selected' : ''}>Personal Subscription</option>
              <option value="gift" ${isGift ? 'selected' : ''}>Gift Box Subscription</option>
            </select>
          </div>
        </div>

        ${
          isGift
            ? `
          <div class="field">
            <label for="demo-gift-note">Gift Card Message (Optional)</label>
            <input
              type="text"
              id="demo-gift-note"
              class="input"
              placeholder="Thought you’d enjoy exploring Portland from home!"
              value="${escapeHtml(state.demoOrder.giftNote)}"
            />
          </div>
        `
            : ''
        }

        <p class="form-section-title" style="margin-top: 18px;">3. Optional Local Add-Ons</p>
        <div class="addon-list">
          ${BOX_ADDONS.map((addon) => {
            const checked = state.demoOrder.addonIds.includes(addon.id);
            return `
              <label class="addon-item ${checked ? 'is-selected' : ''}">
                <span class="addon-left">
                  <input
                    type="checkbox"
                    class="addon-check"
                    data-addon-id="${addon.id}"
                    ${checked ? 'checked' : ''}
                  />
                  <span>
                    <span class="addon-name">${addon.name}</span><br />
                    <span class="addon-desc">${addon.maker} — ${addon.description}</span>
                  </span>
                </span>
                <span class="addon-price">+$${addon.price}</span>
              </label>
            `;
          }).join('')}
        </div>

        <p class="form-section-title">4. Demo Delivery Address</p>
        <div class="form-error ${state.demoOrder.formError ? 'is-visible' : ''}" id="demo-form-error">
          ${escapeHtml(state.demoOrder.formError)}
        </div>

        <div class="field-row">
          <div class="field">
            <label for="demo-name">Full Name *</label>
            <input
              type="text"
              id="demo-name"
              class="input"
              placeholder="Clara Vance"
              value="${escapeHtml(state.demoOrder.recipientName)}"
              required
            />
          </div>
          <div class="field">
            <label for="demo-email">Email for Demo Receipt *</label>
            <input
              type="email"
              id="demo-email"
              class="input"
              placeholder="clara@example.com"
              value="${escapeHtml(state.demoOrder.email)}"
              required
            />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label for="demo-street">Street Address *</label>
            <input
              type="text"
              id="demo-street"
              class="input"
              placeholder="418 NW Cloudcroft Way"
              value="${escapeHtml(state.demoOrder.street)}"
              required
            />
          </div>
          <div class="field">
            <label for="demo-city-zip">City, State &amp; ZIP *</label>
            <input
              type="text"
              id="demo-city-zip"
              class="input"
              placeholder="Seattle, WA 98101"
              value="${escapeHtml(state.demoOrder.cityStateZip)}"
              required
            />
          </div>
        </div>

        <div class="field">
          <label for="demo-delivery-note">Delivery Preference</label>
          <input
            type="text"
            id="demo-delivery-note"
            class="input"
            value="${escapeHtml(state.demoOrder.deliveryNote)}"
          />
        </div>

        <button type="submit" class="btn btn--primary btn--block" style="margin-top: 8px;">
          Place Demo Order · $${firstBoxTotal}
        </button>
      </form>

      <aside class="summary-card" aria-label="Demo Order Summary">
        <p class="form-section-title">Live Box Summary</p>
        <div class="summary-city-preview" style="background: ${city.accentTint}; color: ${city.accentColor};">
          <div style="font-family: var(--font-mono); font-size: 0.72rem; opacity: 0.85;">
            ${city.issue} · ${city.dispatchWindow}
          </div>
          <div style="font-family: var(--font-serif); font-size: 1.65rem; color: var(--ink); line-height: 1.1; margin: 4px 0;">
            ${city.city}, ${city.state}
          </div>
          <div style="font-size: 0.82rem; font-weight: 600;">${city.editionTitle}</div>
        </div>

        <div style="font-size: 0.82rem; color: var(--ink-secondary); margin-bottom: 12px;">
          Includes <strong>${city.items.length} artisan goods</strong> ($${retailTotal} local value) + Cultural Experience Pass + 24-page Field Guide.
        </div>

        <div class="summary-lines">
          <div class="summary-line">
            <span>${plan.name} Plan (${plan.cadence}${isGift ? ' · Gift' : ''})</span>
            <strong>$${plan.monthlyPrice}.00</strong>
          </div>
          ${addons
            .map(
              (a) => `
            <div class="summary-line">
              <span>${a.name}</span>
              <strong>$${a.price}.00</strong>
            </div>
          `
            )
            .join('')}
          <div class="summary-line">
            <span>Carbon-Neutral U.S. Shipping</span>
            <strong style="color: var(--accent-sage);">Free</strong>
          </div>
        </div>

        <div class="summary-total">
          <span class="summary-total-label">Simulated First Box Total</span>
          <span class="summary-total-value">$${firstBoxTotal}</span>
        </div>

        <div style="font-size: 0.78rem; color: var(--ink-muted); line-height: 1.5;">
          Demo mode simulates checkout locally in your browser—no card details are collected and no real order is placed.
        </div>
      </aside>
    </div>
  `;
}

function renderDemoConfirmation(order) {
  const city = getCityById(order.cityId);

  demoShellEl.innerHTML = `
    <div class="confirmation-view">
      <div class="confirmation-banner">
        <div>
          <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-sage); text-transform: uppercase; letter-spacing: 0.08em;">
            Demo Order Confirmed · ${escapeHtml(order.orderId)}
          </div>
          <h3 style="font-family: var(--font-serif); font-size: 2rem; font-weight: 400; margin: 4px 0;">
            ${escapeHtml(city.city)}, ${escapeHtml(city.stateAbbr)} is queued for ${escapeHtml(order.recipientName)}.
          </h3>
          <div style="font-size: 0.88rem; color: var(--ink-secondary);">
            Confirmation preview generated for <strong>${escapeHtml(order.email)}</strong> · Shipping to ${escapeHtml(order.street)}, ${escapeHtml(order.cityStateZip)}
          </div>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn btn--cloud btn--sm" id="new-demo-order-btn">
            Configure Another Order
          </button>
        </div>
      </div>

      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;">
        <div>
          <p class="form-section-title" style="margin-bottom: 4px;">Simulated Parcel Journey</p>
          <p style="margin: 0; font-size: 0.88rem; color: var(--ink-secondary);">
            Step through how Marlowby tracks your box from neighborhood makers to your front door.
          </p>
        </div>
        <button
          type="button"
          class="btn btn--primary btn--sm"
          id="advance-stage-btn"
          ${order.stageIndex >= DISPATCH_STAGES.length - 1 ? 'disabled style="opacity: 0.55; cursor: default;"' : ''}
        >
          ${order.stageIndex >= DISPATCH_STAGES.length - 1 ? 'Delivered (Simulation Complete)' : 'Simulate Next Dispatch Stage →'}
        </button>
      </div>

      <div class="tracker-steps">
        ${DISPATCH_STAGES.map((stage, idx) => {
          const isDone = idx < order.stageIndex;
          const isCurrent = idx === order.stageIndex;
          return `
            <div class="tracker-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}">
              <div class="tracker-step-num">${isDone ? '✓ Completed' : isCurrent ? '● Active' : stage.num}</div>
              <div class="tracker-step-title">${stage.title}</div>
              <div class="tracker-step-sub">${stage.sub}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 20px;">
        <div style="padding: 20px; border-radius: var(--radius-md); background: var(--bg-mist-soft); border: 1px solid var(--border-cloud);">
          <p class="form-section-title">What’s Inside Your ${escapeHtml(city.city)} Box</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.89rem;">
            ${city.items
              .map(
                (item) => `
              <li style="display: flex; justify-content: space-between; gap: 12px;">
                <span><strong>${escapeHtml(item.name)}</strong> · <span style="color: var(--ink-muted);">${escapeHtml(item.maker)}</span></span>
                <span style="font-family: var(--font-mono); font-size: 0.8rem;">$${item.retailValue}</span>
              </li>
            `
              )
              .join('')}
          </ul>
          <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border-cloud); font-size: 0.84rem; color: var(--accent-sky);">
            + Cultural Experience: ${escapeHtml(city.culturalExperience.title)}
          </div>
        </div>

        <div style="padding: 20px; border-radius: var(--radius-md); background: #ffffff; border: 1px solid var(--border-cloud);">
          <p class="form-section-title">Demo Receipt Details</p>
          <div class="summary-lines" style="border-top: none; padding-top: 0;">
            <div class="summary-line">
              <span>Plan</span>
              <strong>${escapeHtml(order.planName)} (${escapeHtml(order.cadence)})</strong>
            </div>
            <div class="summary-line">
              <span>Order Mode</span>
              <strong>${order.isGift ? 'Gift Subscription' : 'Personal'}</strong>
            </div>
            ${
              order.addons.length
                ? `
              <div class="summary-line">
                <span>Add-ons</span>
                <strong>${order.addons.map((a) => escapeHtml(a.name)).join(', ')}</strong>
              </div>
            `
                : ''
            }
            ${
              order.giftNote
                ? `
              <div class="summary-line">
                <span>Gift Note</span>
                <span>“${escapeHtml(order.giftNote)}”</span>
              </div>
            `
                : ''
            }
          </div>
          <div class="summary-total" style="margin-bottom: 0;">
            <span class="summary-total-label">Simulated Total</span>
            <span class="summary-total-value">$${order.total}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Render: Community Votes & Waitlist
function renderCommunity() {
  voteListEl.innerHTML = state.cityVotes
    .map((entry) => {
      const voted = state.votedIds.includes(entry.id);
      return `
        <div class="vote-row">
          <div>
            <div class="vote-city">${entry.name}</div>
            <div class="vote-note">${entry.note}</div>
          </div>
          <button
            type="button"
            class="vote-btn ${voted ? 'is-voted' : ''}"
            data-vote-id="${entry.id}"
            aria-pressed="${voted}"
          >
            <span>${voted ? '▲ Voted' : '△ Vote'}</span>
            <span>${entry.votes}</span>
          </button>
        </div>
      `;
    })
    .join('');

  if (state.waitlistEmail) {
    waitlistStatusEl.textContent = `You’re on the founding waitlist as ${state.waitlistEmail}.`;
  }
}

function updateOrdersCount() {
  demoOrdersCountEl.textContent = String(state.savedOrders.length);
}

// Modals
function openCityModal(cityId) {
  const city = getCityById(cityId);
  const artSvg = getCityArt(city.id);
  const retailTotal = getCityRetailTotal(city);

  cityModalPanelEl.innerHTML = `
    <button type="button" class="modal-close" id="close-city-modal" aria-label="Close city details">✕</button>

    <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding-right: 44px; margin-bottom: 12px;">
      <div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px;">
          <span class="issue-tag">${city.issue} · ${city.dispatchWindow}</span>
          <span class="status-badge ${getStatusClass(city.status)}">${city.status}</span>
          <span style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--ink-muted);">${city.coordinates}</span>
        </div>

        <h2 id="city-modal-title" style="font-family: var(--font-serif); font-size: 2.5rem; font-weight: 400; line-height: 1.05; margin: 0 0 6px;">
          ${city.city}, ${city.state}
        </h2>
        <div style="font-weight: 600; color: ${city.accentColor};">
          ${city.editionTitle} · ${city.populationNote}
        </div>
      </div>
      <div style="width: 112px; height: 72px; color: ${city.accentColor}; opacity: 0.85; flex-shrink: 0;">
        ${artSvg}
      </div>
    </div>
    <p style="color: var(--ink-secondary); margin: 0 0 22px;">${city.editorialIntro}</p>

    <div style="display: flex; align-items: baseline; justify-content: space-between;">
      <p class="form-section-title" style="margin: 0;">Curated Box Contents (${city.items.length} Items)</p>
      <span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-sage);">Total local value: $${retailTotal}</span>
    </div>

    <div class="modal-items-list">
      ${city.items
        .map(
          (item) => `
        <div class="modal-item-row">
          <div>
            <div style="font-weight: 700; font-size: 0.94rem;">${item.name}</div>
            <div style="font-size: 0.8rem; color: var(--ink-muted); margin-bottom: 4px;">
              ${item.maker} · ${item.neighborhood} · ${item.category}
            </div>
            <div style="font-size: 0.85rem; color: var(--ink-secondary);">${item.description}</div>
          </div>
          <div style="font-family: var(--font-mono); font-size: 0.84rem; font-weight: 600; flex-shrink: 0;">
            $${item.retailValue}
          </div>
        </div>
      `
        )
        .join('')}
    </div>

    <p class="form-section-title">Featured Small Businesses</p>
    <div class="biz-grid">
      ${city.smallBusinesses
        .map(
          (biz) => `
        <div class="biz-card">
          <div style="font-weight: 700; font-size: 0.88rem;">${biz.name}</div>
          <div style="font-size: 0.78rem; color: var(--ink-muted); margin: 2px 0 4px;">${biz.street}</div>
          <div style="font-size: 0.8rem; color: var(--ink-secondary);">${biz.specialty}</div>
        </div>
      `
        )
        .join('')}
    </div>

    <div style="padding: 18px; border-radius: var(--radius-md); background: ${city.accentTint}; margin-bottom: 24px;">
      <div style="font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: ${city.accentColor};">
        Included Cultural Experience
      </div>
      <div style="font-weight: 700; font-size: 1rem; margin: 4px 0;">${city.culturalExperience.title}</div>
      <div style="font-size: 0.84rem; color: var(--ink-secondary);">${city.culturalExperience.description}</div>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: flex-end;">
      <button type="button" class="btn btn--cloud" id="close-city-modal-secondary">Back to Catalog</button>
      <button type="button" class="btn btn--primary" data-order-city="${city.id}">
        Start Demo Order with ${city.city} →
      </button>
    </div>
  `;

  cityModalEl.classList.add('is-open');
}

function closeCityModal() {
  cityModalEl.classList.remove('is-open');
}

function openOrdersModal() {
  const orders = state.savedOrders;

  ordersModalPanelEl.innerHTML = `
    <button type="button" class="modal-close" id="close-orders-modal" aria-label="Close demo orders">✕</button>
    <span class="eyebrow">Demo History</span>
    <h2 id="orders-modal-title" style="font-family: var(--font-serif); font-size: 2.2rem; font-weight: 400; margin: 12px 0 6px;">
      Simulated Demo Orders (${orders.length})
    </h2>
    <p style="color: var(--ink-secondary); margin: 0 0 20px; font-size: 0.92rem;">
      Demo orders placed in this browser are stored locally so you can inspect receipts and resume dispatch tracking.
    </p>

    ${
      orders.length === 0
        ? `
      <div style="padding: 36px 20px; text-align: center; border-radius: var(--radius-md); background: var(--bg-mist-soft);">
        <p style="margin: 0 0 14px; color: var(--ink-secondary);">No demo orders placed yet.</p>
        <button type="button" class="btn btn--primary btn--sm" id="orders-empty-cta">Try Demo Checkout</button>
      </div>
    `
        : `
      <div class="modal-items-list">
        ${orders
          .map((ord) => {
            const c = getCityById(ord.cityId);
            const stage = DISPATCH_STAGES[ord.stageIndex] || DISPATCH_STAGES[0];
            return `
              <div class="modal-item-row" style="align-items: center;">
                <div>
                  <div style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--accent-sky);">
                    ${escapeHtml(ord.orderId)} · ${stage.title}
                  </div>
                  <div style="font-weight: 700; font-size: 0.98rem;">
                    ${escapeHtml(c.city)}, ${escapeHtml(c.stateAbbr)} — ${escapeHtml(ord.planName)} ($${ord.total})
                  </div>
                  <div style="font-size: 0.82rem; color: var(--ink-muted);">
                    ${escapeHtml(ord.recipientName)} · ${escapeHtml(ord.cityStateZip)}
                  </div>
                </div>
                <button type="button" class="btn btn--cloud btn--sm" data-track-order-id="${escapeHtml(ord.orderId)}">
                  Track Order
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
      <div style="display: flex; justify-content: flex-end;">
        <button type="button" class="btn btn--cloud btn--sm" id="clear-demo-orders-btn">Clear Demo History</button>
      </div>
    `
    }
  `;

  ordersModalEl.classList.add('is-open');
}

function closeOrdersModal() {
  ordersModalEl.classList.remove('is-open');
}

// Event Listeners
anatomyTabsEl.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-anatomy-id]');
  if (!tab) return;
  state.activeAnatomyId = tab.dataset.anatomyId;
  renderAnatomy();
});

citySearchEl.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderCities();
});

regionFiltersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-region]');
  if (!btn) return;
  state.selectedRegion = btn.dataset.region;
  renderCatalogFilters();
  renderCities();
});

vibeFiltersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vibe]');
  if (!btn) return;
  state.selectedVibe = btn.dataset.vibe;
  renderCatalogFilters();
  renderCities();
});

citiesGridEl.addEventListener('click', (e) => {
  if (e.target.closest('#reset-catalog-filters')) {
    state.searchQuery = '';
    state.selectedRegion = 'All';
    state.selectedVibe = 'All';
    citySearchEl.value = '';
    renderCatalogFilters();
    renderCities();
    return;
  }

  const card = e.target.closest('[data-city-id]');
  if (!card) return;
  openCityModal(card.dataset.cityId);
});

citiesGridEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const card = e.target.closest('[data-city-id]');
    if (!card) return;
    e.preventDefault();
    openCityModal(card.dataset.cityId);
  }
});

// Subscription Section
document.querySelectorAll('[data-gift-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.giftMode = btn.dataset.giftMode;
    renderPlans();
    if (!state.demoOrder.activeConfirmation) {
      renderDemoSimulator();
    }
  });
});

plansGridEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-select-plan]');
  if (!btn) return;
  state.demoOrder.planId = btn.dataset.selectPlan;
  state.demoOrder.activeConfirmation = null;
  renderDemoSimulator();
  scrollToSection('demo-order');
});

// Demo Order Simulator Delegation
demoShellEl.addEventListener('click', (e) => {
  const planBtn = e.target.closest('[data-demo-plan]');
  if (planBtn) {
    state.demoOrder.planId = planBtn.dataset.demoPlan;
    renderDemoSimulator();
    return;
  }

  if (e.target.closest('#autofill-demo-btn')) {
    state.demoOrder.recipientName = 'Elena Morales';
    state.demoOrder.email = 'elena.morales@example.com';
    state.demoOrder.street = '742 Cloudcrest Terrace, Apt 4B';
    state.demoOrder.cityStateZip = 'Chicago, IL 60614';
    state.demoOrder.deliveryNote = 'Ring bell once, leave inside foyer';
    if (state.giftMode === 'gift') {
      state.demoOrder.giftNote = 'Happy birthday! A little taste of Portland for your kitchen.';
    }
    state.demoOrder.formError = '';
    renderDemoSimulator();
    return;
  }

  if (e.target.closest('#new-demo-order-btn')) {
    state.demoOrder.activeConfirmation = null;
    state.demoOrder.formError = '';
    renderDemoSimulator();
    return;
  }

  if (e.target.closest('#advance-stage-btn')) {
    const current = state.demoOrder.activeConfirmation;
    if (!current || current.stageIndex >= DISPATCH_STAGES.length - 1) return;
    current.stageIndex += 1;
    const saved = state.savedOrders.find((o) => o.orderId === current.orderId);
    if (saved) {
      saved.stageIndex = current.stageIndex;
      saveJson(STORAGE_KEYS.orders, state.savedOrders);
    }
    renderDemoSimulator();
  }
});

demoShellEl.addEventListener('change', (e) => {
  if (e.target.id === 'demo-city-select') {
    state.demoOrder.cityId = e.target.value;
    renderDemoSimulator();
    return;
  }

  if (e.target.id === 'demo-recipient-mode') {
    state.giftMode = e.target.value;
    renderPlans();
    renderDemoSimulator();
    return;
  }

  const addonCheck = e.target.closest('[data-addon-id]');
  if (addonCheck) {
    const id = addonCheck.dataset.addonId;
    if (addonCheck.checked) {
      if (!state.demoOrder.addonIds.includes(id)) {
        state.demoOrder.addonIds.push(id);
      }
    } else {
      state.demoOrder.addonIds = state.demoOrder.addonIds.filter((a) => a !== id);
    }
    renderDemoSimulator();
  }
});

demoShellEl.addEventListener('input', (e) => {
  const id = e.target.id;
  if (id === 'demo-name') state.demoOrder.recipientName = e.target.value;
  if (id === 'demo-email') state.demoOrder.email = e.target.value;
  if (id === 'demo-street') state.demoOrder.street = e.target.value;
  if (id === 'demo-city-zip') state.demoOrder.cityStateZip = e.target.value;
  if (id === 'demo-delivery-note') state.demoOrder.deliveryNote = e.target.value;
  if (id === 'demo-gift-note') state.demoOrder.giftNote = e.target.value;
});

demoShellEl.addEventListener('submit', (e) => {
  if (e.target.id !== 'demo-order-form') return;
  e.preventDefault();

  const name = state.demoOrder.recipientName.trim();
  const email = state.demoOrder.email.trim();
  const street = state.demoOrder.street.trim();
  const cityStateZip = state.demoOrder.cityStateZip.trim();

  if (!name || !email || !street || !cityStateZip) {
    state.demoOrder.formError =
      'Please complete name, email, street address, and city/state/ZIP (or click "Auto-Fill Sample Details").';
    renderDemoSimulator();
    return;
  }

  if (!email.includes('@')) {
    state.demoOrder.formError = 'Please enter a valid email address for the demo receipt.';
    renderDemoSimulator();
    return;
  }

  const { plan, addons, firstBoxTotal } = getDemoTotals();
  const orderId = `MBY-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const confirmation = {
    orderId,
    createdAt: new Date().toISOString(),
    stageIndex: 0,
    planId: plan.id,
    planName: plan.name,
    cadence: plan.cadence,
    cityId: state.demoOrder.cityId,
    isGift: state.giftMode === 'gift',
    giftNote: state.giftMode === 'gift' ? state.demoOrder.giftNote.trim() : '',
    addons: addons.map((a) => ({ id: a.id, name: a.name, price: a.price })),
    total: firstBoxTotal,
    recipientName: name,
    email,
    street,
    cityStateZip,
    deliveryNote: state.demoOrder.deliveryNote.trim()
  };

  state.demoOrder.formError = '';
  state.demoOrder.activeConfirmation = confirmation;
  state.savedOrders.unshift(confirmation);
  saveJson(STORAGE_KEYS.orders, state.savedOrders);
  updateOrdersCount();
  renderDemoSimulator();
  scrollToSection('demo-order');
});

// City Modal Actions
cityModalEl.addEventListener('click', (e) => {
  if (
    e.target === cityModalEl ||
    e.target.closest('#close-city-modal') ||
    e.target.closest('#close-city-modal-secondary')
  ) {
    closeCityModal();
    return;
  }

  const orderBtn = e.target.closest('[data-order-city]');
  if (orderBtn) {
    state.demoOrder.cityId = orderBtn.dataset.orderCity;
    state.demoOrder.activeConfirmation = null;
    closeCityModal();
    renderDemoSimulator();
    scrollToSection('demo-order');
  }
});

// Orders Modal Actions
openOrdersBtnEl.addEventListener('click', openOrdersModal);

ordersModalEl.addEventListener('click', (e) => {
  if (e.target === ordersModalEl || e.target.closest('#close-orders-modal')) {
    closeOrdersModal();
    return;
  }

  if (e.target.closest('#orders-empty-cta')) {
    closeOrdersModal();
    scrollToSection('demo-order');
    return;
  }

  if (e.target.closest('#clear-demo-orders-btn')) {
    state.savedOrders = [];
    state.demoOrder.activeConfirmation = null;
    saveJson(STORAGE_KEYS.orders, state.savedOrders);
    updateOrdersCount();
    renderDemoSimulator();
    openOrdersModal();
    return;
  }

  const trackBtn = e.target.closest('[data-track-order-id]');
  if (trackBtn) {
    const found = state.savedOrders.find((o) => o.orderId === trackBtn.dataset.trackOrderId);
    if (found) {
      state.demoOrder.activeConfirmation = { ...found };
      closeOrdersModal();
      renderDemoSimulator();
      scrollToSection('demo-order');
    }
  }
});

// Community Voting & Waitlist
voteListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vote-id]');
  if (!btn) return;
  const id = btn.dataset.voteId;
  const item = state.cityVotes.find((v) => v.id === id);
  if (!item) return;

  if (state.votedIds.includes(id)) {
    state.votedIds = state.votedIds.filter((v) => v !== id);
    item.votes = Math.max(0, item.votes - 1);
  } else {
    state.votedIds.push(id);
    item.votes += 1;
  }

  saveJson(STORAGE_KEYS.votes, state.cityVotes);
  saveJson(STORAGE_KEYS.votedIds, state.votedIds);
  renderCommunity();
});

waitlistFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = waitlistEmailEl.value.trim();
  if (!email) return;
  state.waitlistEmail = email;
  try {
    localStorage.setItem(STORAGE_KEYS.waitlist, email);
  } catch {
    // Ignore storage restriction
  }
  waitlistEmailEl.value = '';
  renderCommunity();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCityModal();
    closeOrdersModal();
  }
});

// Flight Map Interactions
if (flightMapPanelEl) {
  flightMapPanelEl.addEventListener('click', (e) => {
    const node = e.target.closest('[data-map-city]');
    if (node) {
      state.activeFlightCityId = node.dataset.mapCity;
      renderFlightMap();
      return;
    }

    const inspectBtn = e.target.closest('[data-map-inspect]');
    if (inspectBtn) {
      openCityModal(inspectBtn.dataset.mapInspect);
      return;
    }

    const orderBtn = e.target.closest('[data-map-order]');
    if (orderBtn) {
      state.demoOrder.cityId = orderBtn.dataset.mapOrder;
      state.demoOrder.activeConfirmation = null;
      renderDemoSimulator();
      scrollToSection('demo-order');
    }
  });

  flightMapPanelEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const node = e.target.closest('[data-map-city]');
      if (!node) return;
      e.preventDefault();
      state.activeFlightCityId = node.dataset.mapCity;
      renderFlightMap();
    }
  });
}

// Initial Render
renderAnatomy();
renderFlightMap();
renderCatalogFilters();
renderCities();
renderPlans();
renderDemoSimulator();
renderCommunity();
updateOrdersCount();
