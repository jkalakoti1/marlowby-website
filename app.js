(() => {
  'use strict';
  const { CITIES, PLANS, BILLING, PREFERENCES, STEPS, INSIDE, INITIAL_CITY_VOTES, POSTCARD_SCENES, STEP_ART, goodArt, mountFilm, logoMarkSVG, mascotInner, mascotSVG } = window.Marlowby;

/* =========================================================
   Setup
   ========================================================= */

const STORAGE_KEYS = {
  orders: 'marlowby_demo_orders_v2',
  votes: 'marlowby_city_votes_v2',
  votedIds: 'marlowby_voted_ids_v2',
  waitlist: 'marlowby_waitlist_v1'
};

const DISPATCH_STAGES = [
  { num: 'Stage 01', title: 'Scouted', sub: 'Items bought from local makers' },
  { num: 'Stage 02', title: 'Packed', sub: 'Recyclable, compostable packing' },
  { num: 'Stage 03', title: 'In the air', sub: 'Free shipping to all 50 states' },
  { num: 'Stage 04', title: 'Doorstep', sub: 'Landed and ready to unbox' }
];

const GOOD_SPOTS = [
  { x: 12, y: 19 },
  { x: 31, y: 2 },
  { x: 50, y: -6 },
  { x: 69, y: 2 },
  { x: 88, y: 19 }
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad3 = (n) => String(n).padStart(3, '0');

const ICON_CHECK = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const ICON_ARROW = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const ICON_BOX = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>`;
const ICON_PLANE = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l7 1 4 7 2-1-2-7 5-3a2 2 0 0 0-2-3l-5 3-7-3-2 1 5 4-5 1Z"/></svg>`;
const FEATURE_ICONS = [
  '<path d="M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
  '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14"/>',
  '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H5a1 1 0 0 1-1-1ZM20 15h-3v5h2a1 1 0 0 0 1-1Z"/>'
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
    // storage may be unavailable
  }
}
function loadText(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

const state = {
  insideCityId: CITIES[0].id,
  activeFlightCityId: CITIES[0].id,
  searchQuery: '',
  selectedRegion: 'All',
  selectedSeason: 'All',
  billingId: 'monthly',
  demoOrder: {
    planId: 'explorer',
    billingId: 'monthly',
    cityId: CITIES[0].id,
    giftMode: 'personal',
    giftNote: '',
    prefs: [],
    recipientName: '',
    email: '',
    street: '',
    cityStateZip: '',
    formError: '',
    invalid: [],
    activeConfirmation: null
  },
  savedOrders: loadJson(STORAGE_KEYS.orders, []),
  cityVotes: loadJson(STORAGE_KEYS.votes, INITIAL_CITY_VOTES),
  votedIds: loadJson(STORAGE_KEYS.votedIds, []),
  waitlistEmail: loadText(STORAGE_KEYS.waitlist)
};

const getCityById = (id) => CITIES.find((c) => c.id === id) || CITIES[0];
const getPlanById = (id) => PLANS.find((p) => p.id === id) || PLANS[1];
const getBilling = (id) => BILLING.find((b) => b.id === id) || BILLING[0];
const boxContents = (city) => [...city.items, city.experience];

function planTotals(planId, billingId) {
  const plan = getPlanById(planId);
  const billing = getBilling(billingId);
  const charge = plan.price * billing.months;
  const boxes = billing.months + billing.free;
  return { plan, billing, charge, boxes, perBox: charge / boxes };
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

/* =========================================================
   Pop-ups and the Back button. Each open pop-up (menu, city box, orders, Ask Marlo)
   adds a step to the browser history, so Back on a phone closes it instead of leaving the site.
   ========================================================= */

const openLayers = []; // names of open pop-ups that added a history step, oldest first
const layerClosers = {}; // name -> function that closes it without touching history
let popsToSkip = 0;
let afterPops = [];
let afterTimer = 0;

function flushAfterPops() {
  clearTimeout(afterTimer);
  const run = afterPops;
  afterPops = [];
  // Wait a frame: Safari ignores a scroll asked for in the same moment the page is unlocked
  if (run.length) requestAnimationFrame(() => run.forEach((fn) => fn()));
}

// While a pop-up is open the browser must not move the page when its history step is undone
let restoreTimer = 0;
function holdScroll(hold) {
  clearTimeout(restoreTimer);
  if (hold) history.scrollRestoration = 'manual';
  else restoreTimer = setTimeout(() => { if (!openLayers.length) history.scrollRestoration = 'auto'; }, 700);
}

function layerOpened(name, url) {
  if (openLayers.includes(name)) return;
  try {
    holdScroll(true);
    history.pushState({ marlowbyLayer: name }, '', url);
    openLayers.push(name);
  } catch {
    // Some embedded previews do not allow history changes: the pop-up still works, Back just leaves
  }
}

/** A pop-up was closed by its own button, Escape or a link: take its history step back out. */
function layerClosed(name, then) {
  const i = openLayers.lastIndexOf(name);
  if (i < 0) {
    if (then) then();
    return;
  }
  openLayers.splice(i, 1);
  popsToSkip += 1;
  if (then) afterPops.push(then);
  clearTimeout(afterTimer);
  afterTimer = setTimeout(flushAfterPops, 450); // in case the browser never reports the step back
  history.back();
}

window.addEventListener('popstate', () => {
  if (popsToSkip > 0) {
    popsToSkip -= 1;
    flushAfterPops();
  } else {
    const name = openLayers.pop();
    if (name && layerClosers[name]) layerClosers[name]();
  }
  if (!openLayers.length) holdScroll(false);
});

const easeOut = (t) => 1 - Math.pow(1 - t, 4);
const easeGlide = (t) => (1 - Math.cos(Math.PI * t)) / 2; // gentle start and landing

function tween(from, to, duration, onUpdate, ease = easeOut) {
  if (reduceMotion || from === to) {
    onUpdate(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = clamp((now - start) / duration, 0, 1);
    onUpdate(from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function replay(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* =========================================================
   Illustrations: postcards, the unboxing, the boarding pass
   ========================================================= */

let uid = 0;
function uniqueIds(svg) {
  const n = ++uid;
  return svg.replace(/id="([^"]+)"/g, (m, id) => `id="${id}-${n}"`).replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${id}-${n})`);
}

function postcardHTML(city, { tag = 'figure', extraClass = '' } = {}) {
  const scene = uniqueIds(POSTCARD_SCENES[city.id] || '');
  const caption = tag === 'figure' ? 'figcaption' : 'span';
  return `
    <${tag} class="postcard ${extraClass}" style="--accent:${city.color}">
      <span class="postcard-scene"><svg viewBox="0 0 320 200" role="img" aria-label="Illustrated postcard of ${escapeHtml(city.city)}">${scene}</svg></span>
      <span class="postcard-stamp" aria-hidden="true"><span class="postcard-stamp-code">${city.code}</span><span class="postcard-stamp-air">Air mail</span></span>
      <svg class="postcard-postmark" viewBox="0 0 120 70" aria-hidden="true">
        <circle cx="35" cy="35" r="26" fill="none" stroke="currentColor" stroke-width="2"/>
        <circle cx="35" cy="35" r="20" fill="none" stroke="currentColor" stroke-width="1"/>
        <text x="35" y="33" text-anchor="middle">MBY</text>
        <text x="35" y="44" text-anchor="middle" class="postcard-postmark-sm">${city.code}</text>
        <path d="M64 22c8-5 14 5 22 0s14 5 22 0M64 35c8-5 14 5 22 0s14 5 22 0M64 48c8-5 14 5 22 0s14 5 22 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <${caption} class="postcard-caption"><span class="postcard-greet">Greetings from</span><span class="postcard-city">${escapeHtml(city.city)}</span></${caption}>
    </${tag}>`;
}

/** A catalog postcard that turns over on hover (computers only) to show a note from Marlo. */
function postcardFlipHTML(city) {
  const month = city.ships.split(' ')[0].slice(0, 3).toUpperCase();
  return `
    <div class="pc-flip">
      <div class="pc-flip-inner">
        <div class="pc-face pc-front">${postcardHTML(city, { tag: 'div', extraClass: 'postcard--card' })}</div>
        <div class="pc-face pc-back" aria-hidden="true" style="--accent:${city.color}">
          <div class="pc-back-note">
            <p>${escapeHtml(city.note || '')}</p>
            <span class="pc-back-sign">${logoMarkSVG(22)}<span>Marlo</span></span>
          </div>
          <div class="pc-back-side">
            <span class="pc-back-stamp"><b>${city.code}</b><small>Air mail</small></span>
            <svg class="pc-back-postmark" viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="35" cy="35" r="23" fill="none" stroke="currentColor" stroke-width="1"/><text x="35" y="33" text-anchor="middle">${month}</text><text x="35" y="45" text-anchor="middle">${city.ships.split(' ')[1] || ''}</text></svg>
            <span class="pc-back-to"><span>To: you</span><span>Your doorstep</span><span>U.S.A.</span></span>
          </div>
        </div>
      </div>
    </div>`;
}

const CLOUD_PATH = 'M30 90h140a26 26 0 0 0 4-51.7 38 38 0 0 0-72-14 28 28 0 0 0-46 22A22 22 0 0 0 30 90Z';

function unboxGoods(city) {
  return boxContents(city)
    .slice(0, 5)
    .map((g, i) => {
      const spot = GOOD_SPOTS[i];
      return `<span class="good" style="--x:${spot.x}%;--y:${spot.y}%;--i:${i}"><span class="good-bubble">${goodArt(g.icon)}</span><span class="good-label">${escapeHtml(g.label)}</span></span>`;
    })
    .join('');
}

function unboxHTML(city) {
  return `
    <span class="unbox-clouds" aria-hidden="true">
      <svg class="unbox-cloud unbox-cloud-1" viewBox="0 0 200 100"><path d="${CLOUD_PATH}" fill="#fff"/></svg>
      <svg class="unbox-cloud unbox-cloud-2" viewBox="0 0 200 100"><path d="${CLOUD_PATH}" fill="#fff"/></svg>
    </span>
    <span class="unbox-stage" aria-hidden="true">
      <svg class="unbox-back" style="--box:${city.color}" viewBox="0 0 400 360">
        <rect class="box-inner" x="94" y="182" width="212" height="26" rx="6"/>
        <rect class="flap flap-left" x="92" y="183" width="106" height="14" rx="5"/>
        <rect class="flap flap-right" x="202" y="183" width="106" height="14" rx="5"/>
      </svg>
      <span class="goods">${unboxGoods(city)}</span>
      <svg class="unbox-front" style="--box:${city.color}" viewBox="0 0 400 360">
        <rect class="box-face" x="90" y="190" width="220" height="140" rx="14"/>
        <path class="box-shade" d="M91 308h218v8a13 13 0 0 1-13 13H104a13 13 0 0 1-13-13Z"/>
        <text x="106" y="252" class="unbox-sticker">${city.code}</text>
        <text x="294" y="286" text-anchor="end" class="unbox-word">marlowby</text>
        <text x="294" y="303" text-anchor="end" class="unbox-text">Box ${pad3(city.number)}</text>
        <rect class="box-edge" x="90" y="190" width="220" height="140" rx="14"/>
      </svg>
      <span class="unbox-badge">${logoMarkSVG(30)}</span>
    </span>`;
}

function mountUnbox(el, city) {
  el.innerHTML = unboxHTML(city);
  el.dataset.city = city.id;
}

function setUnboxOpen(el, open) {
  if (!el) return;
  if (open) el.setAttribute('data-open', '');
  else el.removeAttribute('data-open');
}

/** Boxes stay shut until you scroll to them, and play again each time you come back. */
const boxesInView = new WeakSet();
const boxObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
      if (intersectionRatio >= 0.55) {
        boxesInView.add(target);
        setUnboxOpen(target, true);
      } else if (!isIntersecting) {
        boxesInView.delete(target);
        setUnboxOpen(target, false);
      }
    });
  },
  { threshold: [0, 0.55] }
);

/** Close the box, swap the city inside, open it again (or wait shut until it is scrolled to). */
let swapRun = 0;
async function swapUnbox(el, city) {
  const run = ++swapRun;
  if (el.hasAttribute('data-open')) {
    setUnboxOpen(el, false);
    if (!reduceMotion) await new Promise((r) => setTimeout(r, 700));
    if (run !== swapRun) return; // a newer tab was tapped meanwhile
  }
  mountUnbox(el, city);
  void el.offsetWidth; // start from the closed position
  if (boxesInView.has(el)) setUnboxOpen(el, true);
}

// Step 04: the package, with the goods tucked inside until it opens
const STEP_GOODS = [
  { icon: 'coffee', x: 30, y: 34, r: -14 },
  { icon: 'droplet', x: 54, y: 17, r: -7 },
  { icon: 'cookie', x: 80, y: 10, r: 0 },
  { icon: 'palette', x: 106, y: 17, r: 7 },
  { icon: 'map', x: 130, y: 34, r: 14 }
];
const stepBoxSVG = () => `
  <svg class="vignette step-box" viewBox="0 0 160 112" aria-hidden="true" focusable="false">
    <path d="M46 62H114V70H46Z" fill="#1F4DA8" stroke="#1C2F4D" stroke-width="2"/>
    ${STEP_GOODS.map((g, i) => `<g class="step-good" style="--x:${80 - g.x}px;--y:${80 - g.y}px;--r:${g.r}deg;--i:${i}"><g transform="translate(${g.x - 14} ${g.y - 14}) scale(.4375)">${goodArt(g.icon).replace('class="good-art"', 'width="64" height="64"')}</g></g>`).join('')}
    <path class="step-flap step-flap--l" d="M44 63H80V67H44Z"/><path class="step-flap step-flap--r" d="M116 63H80V67H116Z"/>
    <path d="M44 64H116V100Q116 104 112 104H48Q44 104 44 100Z" fill="#2F6FEB" stroke="#1C2F4D" stroke-width="2.2" stroke-linejoin="round"/>
    <text x="50" y="95" font-family="DM Sans, sans-serif" font-weight="700" font-size="22" letter-spacing="-1.4" fill="#fff">JFK</text>
  </svg>`;

function passHTML(city, { passenger = 'YOU', progress = 0.35, labels = ['Scouted', 'Doorstep'], extra = '' } = {}) {
  return `
    <span class="pass-top"><span class="pass-air">Marlowby Air</span><span class="pass-plane">${ICON_PLANE}</span></span>
    <span class="pass-route"><b>${city.code}</b><span class="pass-arrow" aria-hidden="true"><i></i></span><b class="js-passenger">${escapeHtml(passenger)}</b></span>
    <span class="pass-perf" aria-hidden="true"></span>
    <span class="pass-grid">
      <span><small>Box</small><strong>${escapeHtml(city.box)}</strong></span>
      <span><small>Ships</small><strong>${escapeHtml(city.ships)}</strong></span>
      ${extra}
    </span>
    <span class="pass-bar" style="--p:${progress}"><i></i></span>
    <span class="pass-ends"><span>${labels[0]}</span><span>${labels[1]}</span></span>`;
}

/* =========================================================
   Toasts + confetti
   ========================================================= */

const toastsEl = $('#toasts');
function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastsEl.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }, 2800);
}

const confettiCanvas = $('#confetti');
function confetti(originEl) {
  if (reduceMotion) return;
  const ctx = confettiCanvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = innerWidth * dpr;
  confettiCanvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rect = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const ox = rect.left + rect.width / 2;
  const oy = rect.top + rect.height / 2;
  const colors = ['#2f6feb', '#7fb2ff', '#ff9f6e', '#ee6a5a', '#f5b83d', '#2fae7d'];
  const parts = Array.from({ length: 160 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2;
    const speed = 6 + Math.random() * 10;
    return {
      x: ox, y: oy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      w: 5 + Math.random() * 7, h: 3 + Math.random() * 5, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)]
    };
  });
  const start = performance.now();
  const frame = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts.forEach((p) => {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = clamp(1 - elapsed / 2400, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
      ctx.restore();
    });
    if (elapsed < 2400) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, innerWidth, innerHeight);
  };
  requestAnimationFrame(frame);
}

/* =========================================================
   Headline and heading entrances
   ========================================================= */

function splitHeroTitle() {
  const title = $('.hero-title[data-split]');
  if (!title) return;
  let index = 0;
  const wrapWords = (text) =>
    text
      .split(/(\s+)/)
      .map((part) => {
        if (!part.trim()) return part;
        const delay = 0.15 + index++ * 0.07;
        return `<span class="word" aria-hidden="true"><span style="transition-delay:${delay}s">${escapeHtml(part)}</span></span>`;
      })
      .join('');
  title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  title.innerHTML = Array.from(title.childNodes)
    .map((node) => {
      if (node.nodeType === Node.TEXT_NODE) return wrapWords(node.textContent);
      if (node.nodeName === 'EM') return `<em>${wrapWords(node.textContent)}</em>`;
      return node.outerHTML;
    })
    .join('');
}

/** Section headings rise word by word when their block scrolls in. */
function splitSectionTitles() {
  $$('[data-reveal] .section-title, [data-reveal] .panel-title').forEach((title) => {
    // Break into words, keeping punctuation that follows an <em> on the same line as its word
    const words = [[]];
    title.childNodes.forEach((node) => {
      node.textContent.split(/(\s+)/).forEach((text) => {
        if (!text) return;
        if (/^\s+$/.test(text)) words.push([]);
        else words[words.length - 1].push(node.nodeName === 'EM' ? `<em>${escapeHtml(text)}</em>` : escapeHtml(text));
      });
    });
    title.innerHTML = words
      .filter((w) => w.length)
      .map((w, i) => `<span class="rise"><span style="--i:${i}">${w.join('')}</span></span>`)
      .join(' ');
  });
}

/** Looping illustrations rest while their section is off screen, which keeps scrolling smooth. */
function restOffscreen() {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('is-resting', !e.isIntersecting)),
    { rootMargin: '250px 0px' }
  );
  $$('main > section, .marquee, .footer').forEach((el) => io.observe(el));
}

/** Cards wait off-stage and are dealt in one by one the first time the grid is reached. */
function dealOnView(grid) {
  if (reduceMotion) return;
  grid.classList.add('is-waiting');
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      grid.classList.replace('is-waiting', 'is-dealing');
      setTimeout(() => grid.classList.remove('is-dealing'), 1800);
    },
    { rootMargin: '0px 0px -15% 0px' }
  );
  io.observe(grid);
}

/* =========================================================
   Header, nav, progress, scroll effects
   ========================================================= */

const headerEl = $('#site-header');
const progressEl = $('#scroll-progress');
const navLinksEl = $('#nav-links');
const navIndicator = $('#nav-indicator');
const darkZones = () => [$('.marquee'), $('#route'), $('.footer')];
let lastScrollY = window.scrollY;

function moveNavIndicator(link) {
  if (!link || getComputedStyle(navLinksEl).display === 'none') {
    navIndicator.style.opacity = '0';
    return;
  }
  navIndicator.style.opacity = '1';
  navIndicator.style.width = `${link.offsetWidth}px`;
  navIndicator.style.transform = `translateX(${link.offsetLeft}px)`;
}

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progressEl.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  headerEl.classList.toggle('is-solid', y > 40);
  const menuOpen = document.body.classList.contains('menu-open');
  headerEl.classList.toggle('is-hidden', !menuOpen && y > 500 && y > lastScrollY + 2);
  if (y < lastScrollY - 2) headerEl.classList.remove('is-hidden');
  lastScrollY = y;

  const onDark = darkZones().some((el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top <= 40 && r.bottom >= 40;
  });
  headerEl.classList.toggle('on-dark', onDark || menuOpen);

  let current = null;
  $$('.nav-link[data-spy]').forEach((link) => {
    const sec = document.getElementById(link.dataset.spy);
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    if (r.top <= innerHeight * 0.4 && r.bottom > innerHeight * 0.4) current = link;
  });
  $$('.nav-link').forEach((l) => l.classList.toggle('is-active', l === current));
  if (!navLinksEl.matches(':hover')) moveNavIndicator(current);

  const steps = $('#steps');
  if (steps) {
    const r = steps.getBoundingClientRect();
    const p = clamp((innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.1), 0, 1);
    $('#steps-line-fill').style.setProperty('--p', p.toFixed(3));
    $$('.step', steps).forEach((s) => s.classList.toggle('is-lit', s.getBoundingClientRect().top < innerHeight * 0.72));
  }

  if (!reduceMotion) {
    const footer = $('.footer');
    const r = footer.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / r.height, 0, 1);
    $('.footer-word').style.setProperty('--fy', `${(1 - p) * 30}%`);
  }
}

let scrollTicking = false;
window.addEventListener(
  'scroll',
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      onScroll();
      scrollTicking = false;
    });
  },
  { passive: true }
);
window.addEventListener('resize', () => {
  onScroll();
  positionSegThumbs();
  positionBillingThumb();
});

navLinksEl.addEventListener('pointerover', (e) => {
  const link = e.target.closest('.nav-link');
  if (link) moveNavIndicator(link);
});
navLinksEl.addEventListener('pointerleave', () => moveNavIndicator($('.nav-link.is-active')));

const menuBtn = $('#menu-btn');
const mobileMenu = $('#mobile-menu');
function setMenu(open, { fromHistory = false, then } = {}) {
  const was = mobileMenu.classList.contains('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('menu-open', open);
  document.body.classList.toggle('is-locked', open);
  onScroll();
  if (open && !was) layerOpened('menu');
  else if (!open && was && !fromHistory) layerClosed('menu', then);
  else if (then) then();
}
layerClosers.menu = () => setMenu(false, { fromHistory: true });
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
mobileMenu.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  // Close the menu first, then go to the section, so Back still works as expected afterwards
  e.preventDefault();
  setMenu(false, { then: () => (link.hasAttribute('data-gift-link') ? goGift() : scrollToSection(link.getAttribute('href').slice(1))) });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);
function observeReveals(root = document) {
  $$('[data-reveal]:not(.is-in), .hand-note:not(.is-in)', root).forEach((el) => revealObserver.observe(el));
}

/* =========================================================
   Pointer: cursor, magnetic buttons
   ========================================================= */

if (finePointer && !reduceMotion) {
  const cursor = $('#cursor');
  const label = $('#cursor-label');
  let mx = -100, my = -100, cx = -100, cy = -100;
  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.classList.add('is-visible');
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  const loop = () => {
    cx += (mx - cx) * 0.22;
    cy += (my - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.addEventListener('pointerover', (e) => {
    const labelled = e.target.closest('[data-cursor]');
    const interactive = e.target.closest('a, button, label, select, input, [role="button"]');
    cursor.classList.toggle('is-label', Boolean(labelled));
    cursor.classList.toggle('is-hover', !labelled && Boolean(interactive));
    label.textContent = labelled ? labelled.dataset.cursor : '';
  });

  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest('.magnetic');
    $$('.magnetic.is-pulled').forEach((m) => {
      if (m !== el) {
        m.style.translate = '0 0';
        m.classList.remove('is-pulled');
      }
    });
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.translate = `${(e.clientX - (r.left + r.width / 2)) * 0.22}px ${(e.clientY - (r.top + r.height / 2)) * 0.32}px`;
    el.classList.add('is-pulled');
  });
}

/* =========================================================
   Marquee
   ========================================================= */

function renderMarquee() {
  const cityRow = CITIES.map((c) => `<span class="marquee-item">${escapeHtml(c.city)} <em>${c.code}</em><span class="marquee-star">✦</span></span>`).join('');
  const itemRow = CITIES.flatMap((c) => c.items.map((i) => i.name))
    .slice(0, 20)
    .map((m) => `<span class="marquee-item">${escapeHtml(m)}<span class="marquee-star">●</span></span>`)
    .join('');
  $('#marquee-a').innerHTML = cityRow + cityRow;
  $('#marquee-b').innerHTML = itemRow + itemRow;
}

/* =========================================================
   How it works
   ========================================================= */

function renderSteps() {
  $('#steps').insertAdjacentHTML(
    'beforeend',
    STEPS.map(
      (s, i) => `
      <article class="step" data-reveal style="--d:${i * 0.08}s">
        <span class="step-art">${i === STEPS.length - 1 ? stepBoxSVG() : STEP_ART[i] || ''}</span>
        <span class="step-num">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="step-title">${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.text)}</p>
      </article>`
    ).join('')
  );
  boxObserver.observe($('.step-box'));
}

/* =========================================================
   Inside the box: city tabs, postcard, mix, items, makers
   ========================================================= */

const insideTabs = $('#inside-tabs');
const insidePostcard = $('#inside-postcard');
const insideStage = $('#inside-stage');
const insideBox = $('#inside-unbox');
const insidePanel = $('#inside-panel');

function renderInsideTabs() {
  insideTabs.innerHTML = CITIES.map(
    (c) => `<button type="button" class="city-tab" data-inside-city="${c.id}" style="--c:${c.color}" aria-pressed="false"><b>${c.code}</b>${escapeHtml(c.short)}</button>`
  ).join('');
}

function mixBars(city, animateFrom0 = true) {
  const rows = [
    ['Local food', city.mix.pantry, '#FF9F6E'],
    ['Handmade', city.mix.handmade, '#F5B83D'],
    ['Culture', city.mix.culture, '#2FAE7D']
  ];
  return `<div class="mix">${rows
    .map(
      ([label, v, color]) => `<div class="mix-row"><span>${label}</span><strong>${v}%</strong><span class="mix-track"><i style="--w:${animateFrom0 ? 0 : v}%;--target:${v}%;background:${color}"></i></span></div>`
    )
    .join('')}</div>`;
}

function growBars(root) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => $$('.mix-track i', root).forEach((bar) => bar.style.setProperty('--w', bar.style.getPropertyValue('--target'))))
  );
}

function renderInside(animate = false) {
  const city = getCityById(state.insideCityId);
  $$('.city-tab', insideTabs).forEach((t) => {
    const on = t.dataset.insideCity === city.id;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-pressed', String(on));
  });
  insideStage.style.setProperty('--accent', city.color);
  insideStage.style.setProperty('--tint', city.tint);
  insidePostcard.innerHTML = postcardHTML(city, { tag: 'div', extraClass: animate ? 'postcard-swap' : '' });
  insideBox.setAttribute('aria-label', `The ${city.box} box. Tap to close or open it`);
  if (animate) swapUnbox(insideBox, city);
  else mountUnbox(insideBox, city);
  insidePanel.style.setProperty('--accent', city.color);
  insidePanel.innerHTML = `
    <div class="ip-head">
      <span class="ip-meta">Box ${pad3(city.number)} · ships ${escapeHtml(city.ships)}</span>
      <h3 class="ip-title">${escapeHtml(city.box)}</h3>
      <p class="ip-tag">${escapeHtml(city.tagline)}</p>
    </div>
    <div class="ip-cols">
      <div>
        <p class="ip-label">What's in the box</p>
        <ul class="ip-items">
          ${boxContents(city)
            .map(
              (g, i) => `<li style="--i:${i}"><span class="ip-icon">${goodArt(g.icon)}</span><span>${escapeHtml(g.name)}${g === city.experience ? '<small>Local experience</small>' : ''}</span></li>`
            )
            .join('')}
        </ul>
      </div>
      <div>
        <p class="ip-label">What's in the mix</p>
        ${mixBars(city)}
        <p class="ip-label">Meet the makers</p>
        <ul class="ip-makers">${city.businesses.map((b) => `<li><strong>${escapeHtml(b.name)}</strong><span>${escapeHtml(b.kind)}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="ip-actions">
      <button type="button" class="btn btn--ghost btn--sm" data-open-city="${city.id}"><span>See the full box</span></button>
      <button type="button" class="btn btn--accent btn--sm" data-order-city="${city.id}"><span>Order this box</span>${ICON_ARROW}</button>
    </div>`;
  if (animate) replay(insidePanel, 'is-swap');
  growBars(insidePanel);
}

function renderInsideFeatures() {
  $('#inside-features').innerHTML = INSIDE.map(
    (f, i) => `
    <li class="feature" data-reveal style="--d:${i * 0.07}s">
      <span class="feature-icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FEATURE_ICONS[i]}</svg></span>
      <span><strong>${escapeHtml(f.title)}</strong><span>${escapeHtml(f.text)}</span></span>
    </li>`
  ).join('');
}

insideBox.addEventListener('click', () => setUnboxOpen(insideBox, !insideBox.hasAttribute('data-open')));
insideTabs.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-inside-city]');
  if (!tab || tab.dataset.insideCity === state.insideCityId) return;
  state.insideCityId = tab.dataset.insideCity;
  renderInside(true);
});
document.addEventListener('click', (e) => {
  const openBtn = e.target.closest('[data-open-city]');
  if (openBtn) {
    openCityModal(openBtn.dataset.openCity, openBtn);
    return;
  }
  const orderBtn = e.target.closest('[data-order-city]');
  if (orderBtn && !orderBtn.closest('.modal')) startOrderWithCity(orderBtn.dataset.orderCity);
});

/* =========================================================
   Route map
   ========================================================= */

const mapEl = $('#flight-map-panel');
const routeInfoEl = $('#route-info');
const routePlayBtn = $('#route-play');
const ROUTE_ORDER = CITIES.map((c) => c.id);
let routeTimer = null;
let planeLen = 0;
let planeDir = 1;
const routeNodeLengths = {};
let routePath = null;
let livePath = null;
let planeEl = null;

function project(city) {
  if (city.id === 'honolulu') return { x: 96, y: 262 };
  return {
    x: 54 + ((city.lon + 125) / 58) * 530,
    y: 54 + ((49 - city.lat) / 24) * 228
  };
}

function buildRouteD() {
  const pts = CITIES.map(project);
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    const my = Math.min(a.y, b.y) - 30 - Math.abs(a.x - b.x) * 0.08;
    d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

function renderFlightMap() {
  const land =
    'M68 58 L140 54 L235 58 L335 62 L398 76 L450 86 L496 86 L544 64 L574 68 L584 94 L556 122 L536 164 L508 214 L496 254 L474 268 L458 232 L414 238 L378 242 L344 252 L318 282 L284 246 L236 228 L194 218 L142 214 L96 184 L62 132 L54 88 Z';
  const dots = [];
  for (let x = 40; x <= 600; x += 12) for (let y = 40; y <= 290; y += 12) dots.push(`<circle cx="${x}" cy="${y}" r="1.1"/>`);
  const d = buildRouteD();

  mapEl.innerHTML = `
    <svg class="flight-map-svg" viewBox="0 0 640 310" fill="none" role="group" aria-label="Map of the 2027 Marlowby launch route">
      <defs><clipPath id="land-clip"><path d="${land}"/></clipPath></defs>
      <path class="map-land" d="${land}" stroke-linejoin="round"/>
      <g class="map-dots" clip-path="url(#land-clip)">${dots.join('')}</g>
      <g class="map-inset"><rect x="48" y="238" width="96" height="60" rx="10"/><path d="M60 290q6-4 10 0M118 290q6-4 10 0" stroke-linecap="round"/></g>
      <path class="map-route" d="${d}"/>
      <path class="map-route-live" id="route-live" d="${d}"/>
      ${CITIES.map((c) => {
        const p = project(c);
        const below = ['austin', 'new-orleans', 'nashville', 'honolulu'].includes(c.id);
        const lx = c.id === 'boston' ? p.x + 6 : c.id === 'new-york' ? p.x - 8 : p.x;
        const ly = c.id === 'boston' ? p.y - 14 : c.id === 'new-york' ? p.y + 22 : p.y + (below ? 22 : -14);
        return `
          <g class="flight-node" data-map-city="${c.id}" tabindex="0" role="button" aria-label="Select ${escapeHtml(c.city)}" style="--c:${c.color}">
            <circle class="node-hit" cx="${p.x}" cy="${p.y}" r="26" fill="transparent"/>
            <circle class="node-ring" cx="${p.x}" cy="${p.y}" r="10"/>
            <circle class="node-dot" cx="${p.x}" cy="${p.y}" r="5"/>
            <text class="flight-node-label" x="${lx}" y="${ly}" text-anchor="middle">${escapeHtml(c.short)}</text>
          </g>`;
      }).join('')}
      <g id="map-plane"><g class="plane-nimbus"><g transform="translate(-35 -44) scale(0.32)">${mascotInner('fly')}</g></g></g>
    </svg>`;

  routePath = $('.map-route', mapEl);
  livePath = $('#route-live', mapEl);
  planeEl = $('#map-plane', mapEl);
  const total = routePath.getTotalLength();
  livePath.style.strokeDasharray = `${total}`;
  livePath.style.strokeDashoffset = `${total}`;

  const samples = [];
  for (let l = 0; l <= total; l += 2) samples.push({ l, p: routePath.getPointAtLength(l) });
  CITIES.forEach((c) => {
    const m = project(c);
    let best = samples[0];
    samples.forEach((s) => {
      if (Math.hypot(s.p.x - m.x, s.p.y - m.y) < Math.hypot(best.p.x - m.x, best.p.y - m.y)) best = s;
    });
    routeNodeLengths[c.id] = best.l;
  });
  planeLen = routeNodeLengths[state.activeFlightCityId];
  placePlane(planeLen);
  updateMapActive();
  renderRouteInfo(false);
}

let planeXY = { x: 0, y: 0 };
let flight = 0; // a new flight cancels the one before it

function placePlane(len, at = routePath.getPointAtLength(clamp(len, 0, routePath.getTotalLength()))) {
  planeXY = { x: at.x, y: at.y };
  planeEl.setAttribute('transform', `translate(${at.x} ${at.y})`);
  planeEl.firstElementChild.style.transform = `scaleX(${planeDir})`;
  livePath.style.strokeDashoffset = `${routePath.getTotalLength() - len}`;
}

/** Marlo drifts to the next stop. Distant cities are one direct hop, not a dash back along the whole route. */
function flyTo(cityId) {
  const run = ++flight;
  const target = routeNodeLengths[cityId] ?? 0;
  const fromLen = planeLen;
  const a = planeXY;
  const b = routePath.getPointAtLength(target);
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const order = ROUTE_ORDER.map((id) => routeNodeLengths[id]);
  const leg = order.indexOf(target) - order.indexOf(fromLen);
  const alongRoute = order.includes(fromLen) && Math.abs(leg) === 1;
  const top = { x: (a.x + b.x) / 2, y: Math.max(10, Math.min(a.y, b.y) - 30 - far * 0.08) };
  if (Math.abs(b.x - a.x) > 1) planeDir = b.x >= a.x ? 1 : -1;
  tween(0, 1, clamp(1900 + far * 2.6, 2100, 3200), (t) => {
    if (run !== flight) return;
    planeLen = t >= 1 ? target : fromLen + (target - fromLen) * t;
    const u = 1 - t;
    placePlane(planeLen, alongRoute ? undefined : { x: u * u * a.x + 2 * u * t * top.x + t * t * b.x, y: u * u * a.y + 2 * u * t * top.y + t * t * b.y });
  }, easeGlide);
}

function updateMapActive() {
  $$('.flight-node', mapEl).forEach((n) => n.classList.toggle('is-active', n.dataset.mapCity === state.activeFlightCityId));
}

function renderRouteInfo(animate = true) {
  const c = getCityById(state.activeFlightCityId);
  const idx = ROUTE_ORDER.indexOf(c.id);
  routeInfoEl.style.setProperty('--accent', c.color);
  routeInfoEl.innerHTML = `
    <div class="ri-top">
      <div class="ri-code">Box ${pad3(c.number)} · ${escapeHtml(c.ships)}</div>
      <span class="ri-stamp">${c.code}</span>
    </div>
    <div class="ri-city">${escapeHtml(c.city)}</div>
    <div class="ri-edition">${escapeHtml(c.box)}</div>
    <p class="ri-tag">${escapeHtml(c.tagline)}</p>
    <div class="ri-goods" aria-hidden="true">${boxContents(c).map((g, i) => `<span style="--i:${i}">${goodArt(g.icon)}</span>`).join('')}</div>
    <div class="ri-actions">
      <button type="button" class="btn btn--ghost btn--sm" data-open-city="${c.id}"><span>Open the box</span></button>
      <button type="button" class="btn btn--accent btn--sm" data-order-city="${c.id}"><span>Order this city</span>${ICON_ARROW}</button>
    </div>
    <div class="ri-progress" aria-hidden="true">${ROUTE_ORDER.map((_, i) => `<span class="${i <= idx ? 'is-on' : ''}"></span>`).join('')}</div>`;
  if (animate) replay(routeInfoEl, 'is-swap');
  const banner = $('#sky-banner-text');
  banner.textContent = `Next stop: ${c.city} · ${c.ships}`;
  if (animate) replay($('.sky-banner-flag'), 'is-swap');
}

function selectRouteCity(id) {
  if (id === state.activeFlightCityId) return;
  state.activeFlightCityId = id;
  updateMapActive();
  renderRouteInfo();
  flyTo(id);
}

function stepRoute(dir) {
  const idx = ROUTE_ORDER.indexOf(state.activeFlightCityId);
  selectRouteCity(ROUTE_ORDER[(idx + dir + ROUTE_ORDER.length) % ROUTE_ORDER.length]);
}

function setRoutePlaying(on) {
  clearInterval(routeTimer);
  routePlayBtn.setAttribute('aria-pressed', String(on));
  $('.route-play-label', routePlayBtn).textContent = on ? 'Pause flight' : 'Fly with Marlo';
  if (on) {
    stepRoute(1);
    routeTimer = setInterval(() => stepRoute(1), 5000);
  }
}

mapEl.addEventListener('click', (e) => {
  const node = e.target.closest('[data-map-city]');
  if (node) {
    setRoutePlaying(false);
    selectRouteCity(node.dataset.mapCity);
  }
});
mapEl.addEventListener('keydown', (e) => {
  const node = e.target.closest('[data-map-city]');
  if (node && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    setRoutePlaying(false);
    selectRouteCity(node.dataset.mapCity);
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    setRoutePlaying(false);
    stepRoute(e.key === 'ArrowRight' ? 1 : -1);
  }
});
mapEl.addEventListener('pointermove', (e) => {
  const r = mapEl.getBoundingClientRect();
  mapEl.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  mapEl.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
});
$('#route-prev').addEventListener('click', () => {
  setRoutePlaying(false);
  stepRoute(-1);
});
$('#route-next').addEventListener('click', () => {
  setRoutePlaying(false);
  stepRoute(1);
});
routePlayBtn.addEventListener('click', () => setRoutePlaying(routePlayBtn.getAttribute('aria-pressed') !== 'true'));

const mapObserver = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) return;
    mapObserver.disconnect();
    if (reduceMotion) return;
    const total = routePath.getTotalLength();
    const settle = routeNodeLengths[state.activeFlightCityId] ?? 0;
    tween(0, total, 2600, (v) => (livePath.style.strokeDashoffset = `${total - v}`));
    setTimeout(() => tween(total, settle, 900, (v) => (livePath.style.strokeDashoffset = `${total - v}`)), 2900);
  },
  { threshold: 0.35 }
);

/* =========================================================
   Catalog
   ========================================================= */

const citySearchEl = $('#city-search');
const regionFiltersEl = $('#region-filters');
const seasonFiltersEl = $('#season-filters');
const catalogCountEl = $('#catalog-count');
const citiesGridEl = $('#cities-grid');
const REGIONS = ['All', 'Northeast', 'South', 'West'];
const SEASONS = ['All', 'Spring', 'Summer', 'Fall', 'Winter'];

function renderSeg(el, values, selected, attr, allLabel) {
  el.innerHTML =
    `<span class="seg-thumb" aria-hidden="true"></span>` +
    values
      .map((v) => `<button type="button" class="seg-btn ${v === selected ? 'is-active' : ''}" data-${attr}="${escapeHtml(v)}" aria-pressed="${v === selected}">${v === 'All' ? allLabel : escapeHtml(v)}</button>`)
      .join('');
}

function positionSegThumbs() {
  $$('.seg').forEach((seg) => {
    const active = $('.seg-btn.is-active', seg);
    const thumb = $('.seg-thumb', seg);
    if (!active || !thumb) return;
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.height = `${active.offsetHeight}px`;
    thumb.style.top = `${active.offsetTop}px`;
    thumb.style.transform = `translateX(${active.offsetLeft}px)`;
  });
}

function setSeg(el, attr, value) {
  $$('.seg-btn', el).forEach((b) => {
    const on = b.dataset[attr] === value;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  positionSegThumbs();
}

function cityMatches(city) {
  const q = state.searchQuery.trim().toLowerCase();
  if (state.selectedRegion !== 'All' && city.region !== state.selectedRegion) return false;
  if (state.selectedSeason !== 'All' && city.season !== state.selectedSeason) return false;
  if (!q) return true;
  return [city.city, city.state, city.box, city.tagline, city.code, ...boxContents(city).map((i) => i.name), ...city.businesses.map((b) => `${b.name} ${b.kind}`)]
    .join(' ')
    .toLowerCase()
    .includes(q);
}

function renderCityCards() {
  citiesGridEl.innerHTML =
    CITIES.map(
      (city) => `
      <article class="city-card" data-city-id="${city.id}" tabindex="0" role="button" data-cursor="Open"
        aria-label="Open the ${escapeHtml(city.city)} box" style="--accent:${city.color};--tint:${city.tint}">
        ${postcardFlipHTML(city)}
        <div class="city-body">
          <div class="city-top">
            <span class="status ${city.number === 1 ? 'status--launch' : ''}">${city.number === 1 ? 'First stop' : `Box ${pad3(city.number)}`}</span>
            <span class="dispatch">${escapeHtml(city.ships)}</span>
          </div>
          <h3 class="city-name">${escapeHtml(city.box)}</h3>
          <p class="city-tagline">${escapeHtml(city.tagline)}</p>
          <div class="city-foot">
            <span class="city-goods" aria-hidden="true">${boxContents(city).map((g) => `<span>${goodArt(g.icon)}</span>`).join('')}</span>
            <span class="city-go" aria-hidden="true">${ICON_ARROW}</span>
          </div>
        </div>
      </article>`
    ).join('') +
    `<div class="empty-state" id="catalog-empty" hidden>
      <div class="empty-nimbus">${mascotSVG('lost')}</div>
      <h3>No stop matches that</h3>
      <p>Try another city, item or maker, or clear the filters.</p>
      <button type="button" class="btn btn--ghost" id="reset-catalog-filters"><span>Reset filters</span></button>
    </div>`;
}

function applyCatalogFilter(animate = true) {
  const cards = $$('.city-card', citiesGridEl);
  const first = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
  let shown = 0;
  cards.forEach((card) => {
    const match = cityMatches(getCityById(card.dataset.cityId));
    card.hidden = !match;
    if (match) shown += 1;
  });
  $('#catalog-empty').hidden = shown !== 0;
  catalogCountEl.textContent = `Showing ${shown} of ${CITIES.length} cities`;
  if (!animate || reduceMotion) return;
  let newIndex = 0;
  cards.forEach((card) => {
    if (card.hidden) return;
    const last = card.getBoundingClientRect();
    const prev = first.get(card);
    if (prev) {
      const dx = prev.left - last.left;
      const dy = prev.top - last.top;
      if (dx || dy) card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.22,1,0.36,1)' });
    } else {
      card.animate([{ opacity: 0, transform: 'translateY(24px) scale(0.96) rotate(-2deg)' }, { opacity: 1, transform: 'none' }], {
        duration: 650,
        delay: newIndex++ * 60,
        easing: 'cubic-bezier(0.22,1,0.36,1)',
        fill: 'backwards'
      });
    }
  });
}

regionFiltersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-region]');
  if (!btn) return;
  state.selectedRegion = btn.dataset.region;
  setSeg(regionFiltersEl, 'region', state.selectedRegion);
  applyCatalogFilter();
});
seasonFiltersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-season]');
  if (!btn) return;
  state.selectedSeason = btn.dataset.season;
  setSeg(seasonFiltersEl, 'season', state.selectedSeason);
  applyCatalogFilter();
});
let searchDebounce;
citySearchEl.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => applyCatalogFilter(), 120);
});
citiesGridEl.addEventListener('click', (e) => {
  if (e.target.closest('#reset-catalog-filters')) {
    state.searchQuery = '';
    state.selectedRegion = 'All';
    state.selectedSeason = 'All';
    citySearchEl.value = '';
    setSeg(regionFiltersEl, 'region', 'All');
    setSeg(seasonFiltersEl, 'season', 'All');
    applyCatalogFilter();
    return;
  }
  const card = e.target.closest('[data-city-id]');
  if (card) openCityModal(card.dataset.cityId, card);
});
citiesGridEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('[data-city-id]');
  if (!card) return;
  e.preventDefault();
  openCityModal(card.dataset.cityId, card);
});
citiesGridEl.addEventListener('pointermove', (e) => {
  const card = e.target.closest('.city-card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.target.closest('input, textarea, select') && !$('.modal.is-open')) {
    e.preventDefault();
    scrollToSection('catalog');
    setTimeout(() => citySearchEl.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
  }
});

/* =========================================================
   Plans
   ========================================================= */

const plansGridEl = $('#plans-grid');
const billingToggle = $('#billing-toggle');

function renderBillingToggle() {
  billingToggle.insertAdjacentHTML(
    'beforeend',
    BILLING.map((b) => `<button type="button" class="toggle-btn" data-billing="${b.id}" aria-pressed="false">${b.label}${b.free ? `<small>+${b.free} free</small>` : ''}</button>`).join('')
  );
}

function positionBillingThumb() {
  const active = $('.toggle-btn.is-active', billingToggle);
  const thumb = $('.toggle-thumb', billingToggle);
  if (!active) return;
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft - 5}px)`;
}

function renderPlans() {
  $$('[data-billing]', billingToggle).forEach((btn) => {
    const on = btn.dataset.billing === state.billingId;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  positionBillingThumb();

  plansGridEl.innerHTML = PLANS.map((plan, i) => {
    const t = planTotals(plan.id, state.billingId);
    const digits = String(plan.price)
      .split('')
      .map((d, j) => `<span class="digit" style="animation-delay:${i * 0.06 + j * 0.05}s">${d}</span>`)
      .join('');
    const billed =
      t.billing.months === 1
        ? `Billed $${t.charge} each month`
        : `Billed $${t.charge} every ${t.billing.months} months · <span class="plan-savings">+${t.billing.free} free ${t.billing.free > 1 ? 'boxes' : 'box'}</span>`;
    return `
      <article class="plan ${plan.featured ? 'plan--featured' : ''}">
        ${plan.featured ? '<span class="plan-ribbon">Most popular</span>' : ''}
        <div class="plan-head">
          <h3 class="plan-name">${escapeHtml(plan.name)}</h3>
          <span class="plan-badge">${escapeHtml(plan.goods)}</span>
        </div>
        <div class="plan-price">
          <span class="plan-amount" aria-label="$${plan.price}">$${digits}</span>
          <span class="plan-period">per box</span>
        </div>
        <div class="plan-billed">${billed}${t.billing.free ? `<br>${t.boxes} boxes, about $${t.perBox.toFixed(2)} each` : ''}</div>
        <p class="plan-desc">${escapeHtml(plan.blurb)}</p>
        <ul class="plan-features">
          ${plan.features.map((f) => `<li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${escapeHtml(f)}</span></li>`).join('')}
        </ul>
        <button type="button" class="btn ${plan.featured ? 'btn--accent' : 'btn--ghost'} btn--block magnetic" data-select-plan="${plan.id}">
          <span>Choose ${escapeHtml(plan.name)}</span>${ICON_ARROW}
        </button>
      </article>`;
  }).join('');
}

billingToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-billing]');
  if (!btn || btn.dataset.billing === state.billingId) return;
  state.billingId = btn.dataset.billing;
  renderPlans();
});

plansGridEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-select-plan]');
  if (!btn) return;
  state.demoOrder.planId = btn.dataset.selectPlan;
  state.demoOrder.billingId = state.billingId;
  state.demoOrder.activeConfirmation = null;
  renderDemoSimulator();
  scrollToSection('demo-order');
  toast(`${getPlanById(btn.dataset.selectPlan).name} plan added to your demo order`);
});

/* =========================================================
   Demo order simulator
   ========================================================= */

const demoShellEl = $('#demo-shell');
let lastSummaryTotal = null;
let lastSummaryCity = null;
const lastStageShown = {};
let journeyTimer = null;

function field(id, label, value, { type = 'text', required = false, autocomplete = '' } = {}) {
  const invalid = state.demoOrder.invalid.includes(id);
  return `
    <div class="field ${invalid ? 'is-invalid' : ''}">
      <input type="${type}" id="${id}" placeholder=" " value="${escapeHtml(value)}" ${required ? 'required aria-required="true"' : ''} ${autocomplete ? `autocomplete="${autocomplete}"` : ''} ${invalid ? 'aria-invalid="true"' : ''} />
      <label for="${id}">${label}${required ? ' *' : ''}</label>
    </div>`;
}

function passengerName() {
  const n = state.demoOrder.recipientName.trim().split(/\s+/)[0];
  return n ? n.toUpperCase().slice(0, 12) : 'YOU';
}

function renderDemoSimulator() {
  clearInterval(journeyTimer);
  const confirmation = state.demoOrder.activeConfirmation;
  if (confirmation) {
    renderDemoConfirmation(confirmation);
    return;
  }

  const o = state.demoOrder;
  const city = getCityById(o.cityId);
  const t = planTotals(o.planId, o.billingId);
  const isGift = o.giftMode === 'gift';
  const addressDone = o.recipientName && o.email && o.street && o.cityStateZip;
  const cityChanged = lastSummaryCity !== null && lastSummaryCity !== city.id;

  demoShellEl.innerHTML = `
    <div class="demo-top">
      <span class="demo-badge">Simulated checkout · no payment</span>
      <button type="button" class="btn btn--ghost btn--sm" id="autofill-demo-btn"><span>Auto-fill sample details</span></button>
    </div>
    <div class="demo-grid">
      <form id="demo-order-form" novalidate>
        <div class="form-step is-done">
          <p class="form-step-title"><span>01</span>Box size</p>
          <div class="choice-grid">
            ${PLANS.map(
              (p) => `
              <button type="button" class="choice ${o.planId === p.id ? 'is-selected' : ''}" data-demo-plan="${p.id}" aria-pressed="${o.planId === p.id}">
                <span class="choice-check">${ICON_CHECK}</span>
                <span class="choice-title">${escapeHtml(p.name)}</span>
                <span class="choice-sub">$${p.price} per box · ${escapeHtml(p.goods)}</span>
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="form-step is-done">
          <p class="form-step-title"><span>02</span>How often</p>
          <div class="city-chips" role="group" aria-label="Billing">
            ${BILLING.map((b) => `<button type="button" class="city-chip ${o.billingId === b.id ? 'is-selected' : ''}" data-demo-billing="${b.id}" style="--c:#2f6feb" aria-pressed="${o.billingId === b.id}">${b.label}${b.free ? ` · +${b.free} free` : ''}</button>`).join('')}
          </div>
        </div>

        <div class="form-step is-done">
          <p class="form-step-title"><span>03</span>Starting city</p>
          <div class="city-chips" role="group" aria-label="Starting city box">
            ${CITIES.map((c) => `<button type="button" class="city-chip ${c.id === o.cityId ? 'is-selected' : ''}" data-demo-city="${c.id}" style="--c:${c.color}" aria-pressed="${c.id === o.cityId}"><i></i>${escapeHtml(c.short)}</button>`).join('')}
          </div>
        </div>

        <div class="form-step is-done">
          <p class="form-step-title"><span>04</span>Who is it for?</p>
          <div class="choice-grid choice-grid--2">
            <button type="button" class="choice ${!isGift ? 'is-selected' : ''}" data-demo-mode="personal" aria-pressed="${!isGift}">
              <span class="choice-check">${ICON_CHECK}</span>
              <span class="choice-title">For me</span><span class="choice-sub">A trip from my sofa</span>
            </button>
            <button type="button" class="choice ${isGift ? 'is-selected' : ''}" data-demo-mode="gift" aria-pressed="${isGift}">
              <span class="choice-check">${ICON_CHECK}</span>
              <span class="choice-title">As a gift</span><span class="choice-sub">With a printed note</span>
            </button>
          </div>
          ${isGift ? `<div style="margin-top:12px">${field('demo-gift-note', 'Gift card message (optional)', o.giftNote)}</div>` : ''}
        </div>

        <div class="form-step ${o.prefs.length ? 'is-done' : ''}">
          <p class="form-step-title"><span>05</span>Tastes and needs <small>optional</small></p>
          <div class="city-chips" role="group" aria-label="Food preferences">
            ${PREFERENCES.map((p) => `<button type="button" class="city-chip ${o.prefs.includes(p) ? 'is-selected' : ''}" data-demo-pref="${escapeHtml(p)}" style="--c:#2fae7d" aria-pressed="${o.prefs.includes(p)}">${o.prefs.includes(p) ? '✓ ' : ''}${escapeHtml(p)}</button>`).join('')}
          </div>
        </div>

        <div class="form-step ${addressDone ? 'is-done' : ''}">
          <p class="form-step-title"><span>06</span>Delivery address</p>
          <div class="form-error ${o.formError ? 'is-visible' : ''}" id="demo-form-error" role="alert">${escapeHtml(o.formError)}</div>
          <div class="field-row">
            ${field('demo-name', 'Full name', o.recipientName, { required: true, autocomplete: 'name' })}
            ${field('demo-email', 'Email for demo receipt', o.email, { type: 'email', required: true, autocomplete: 'email' })}
          </div>
          <div class="field-row">
            ${field('demo-street', 'Street address', o.street, { required: true, autocomplete: 'street-address' })}
            ${field('demo-city-zip', 'City, state & ZIP', o.cityStateZip, { required: true })}
          </div>
        </div>

        <button type="submit" class="btn btn--accent btn--block magnetic" id="demo-submit">
          <span>Place demo order · $${t.charge}</span>${ICON_ARROW}
        </button>
      </form>

      <aside class="summary" aria-label="Demo order summary">
        <div class="pass pass--ticket ${cityChanged ? 'is-flip' : ''}" style="--accent:${city.color}">
          ${passHTML(city, {
            passenger: passengerName(),
            progress: 0.08,
            labels: ['Booked', 'Doorstep'],
            extra: `<span><small>Plan</small><strong>${escapeHtml(t.plan.name)}</strong></span><span><small>Boxes</small><strong>${t.boxes}${t.billing.free ? ` (${t.billing.free} free)` : ''}</strong></span>`
          })}
        </div>
        <div class="summary-postcard">${postcardHTML(city, { tag: 'div', extraClass: 'postcard--mini' })}</div>
        <div class="summary-lines">
          <div class="summary-line"><span>${escapeHtml(t.plan.name)} box × ${t.billing.months}${isGift ? ' · Gift' : ''}</span><strong>$${t.charge}.00</strong></div>
          ${t.billing.free ? `<div class="summary-line"><span>Free boxes</span><strong style="color:var(--gold)">+${t.billing.free}</strong></div>` : ''}
          ${o.prefs.length ? `<div class="summary-line"><span>Swaps for</span><strong>${o.prefs.map(escapeHtml).join(', ')}</strong></div>` : ''}
          <div class="summary-line"><span>Shipping to all 50 states</span><strong style="color:var(--gold)">Free</strong></div>
        </div>
        <div class="summary-total">
          <span class="summary-total-label">Due today</span>
          <span class="summary-total-value">$<span id="summary-total">${lastSummaryTotal ?? t.charge}</span></span>
        </div>
        <p class="summary-fine">Demo mode runs in your browser. No card details are collected and no real order is placed.</p>
      </aside>
    </div>`;

  const totalEl = $('#summary-total');
  tween(lastSummaryTotal ?? t.charge, t.charge, 700, (v) => (totalEl.textContent = Math.round(v)));
  lastSummaryTotal = t.charge;
  lastSummaryCity = city.id;
}

function renderDemoConfirmation(order) {
  const city = getCityById(order.cityId);
  const last = DISPATCH_STAGES.length - 1;
  const done = order.stageIndex >= last;
  const prevStage = lastStageShown[order.orderId] ?? 0;
  const justLanded = done && prevStage < last;

  demoShellEl.innerHTML = `
    <div class="confirm-banner">
      <div>
        <div class="confirm-id">
          <span class="confirm-tick"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          Demo order confirmed · ${escapeHtml(order.orderId)}
        </div>
        <h3 class="confirm-title">${escapeHtml(city.box)} is booked for ${escapeHtml(order.recipientName)}.</h3>
        <p class="confirm-sub">Receipt preview for <strong>${escapeHtml(order.email)}</strong> · Shipping to ${escapeHtml(order.street)}, ${escapeHtml(order.cityStateZip)}</p>
      </div>
      <button type="button" class="btn btn--ghost btn--sm" id="new-demo-order-btn"><span>Book another box</span></button>
    </div>

    <div class="tracker-head">
      <div>
        <p class="form-step-title" style="margin:0"><span>${ICON_BOX}</span>Parcel journey</p>
        <p>${done ? 'It landed. Tap the box to close it and open it again.' : 'Step it along, or play the whole trip. The box opens when it lands.'}</p>
      </div>
      <div class="tracker-actions">
        <button type="button" class="btn btn--ghost btn--sm" id="autoplay-stage-btn" ${done ? 'disabled' : ''}><span>Play journey</span></button>
        <button type="button" class="btn btn--accent btn--sm" id="advance-stage-btn" ${done ? 'disabled' : ''}>
          <span>${done ? 'Delivered' : 'Next stage'}</span>${done ? '' : ICON_ARROW}
        </button>
      </div>
    </div>

    <div class="tracker">
      <div class="tracker-rail" style="--p:${prevStage / last}">
        <div class="tracker-rail-fill"></div>
        <div class="tracker-parcel"><span class="tracker-marlo">${mascotSVG('fly')}</span></div>
      </div>
      ${DISPATCH_STAGES.map((stage, idx) => {
        const isDone = idx < order.stageIndex;
        const isCurrent = idx === order.stageIndex;
        return `
          <div class="tracker-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}">
            <div class="tracker-step-num">${isDone ? '✓ Done' : isCurrent ? '● Now' : stage.num}</div>
            <div class="tracker-step-title">${stage.title}</div>
            <div class="tracker-step-sub">${stage.sub}</div>
          </div>`;
      }).join('')}
    </div>

    <div class="confirm-grid">
      <div class="doorstep ${done ? 'is-landed' : ''}">
        <button type="button" class="unbox unbox--doorstep" id="doorstep-unbox" aria-label="Your ${escapeHtml(city.box)} box"></button>
        <span class="doorstep-mat" aria-hidden="true">${done ? 'Welcome home' : 'Waiting on the doorstep…'}</span>
      </div>
      <div class="box-panel">
        <h4>Inside your ${escapeHtml(city.city)} box</h4>
        <ul class="box-list">
          ${boxContents(city).map((item, i) => `<li style="animation-delay:${i * 0.06}s"><span class="ip-icon">${goodArt(item.icon)}</span><span>${escapeHtml(item.name)}</span></li>`).join('')}
        </ul>
        <div class="receipt-lines">
          <div><span>Plan</span><strong>${escapeHtml(order.planName)} · ${escapeHtml(order.billingLabel)}</strong></div>
          <div><span>Boxes</span><strong>${order.boxes}${order.free ? ` (${order.free} free)` : ''}</strong></div>
          <div><span>Order type</span><strong>${order.isGift ? 'Gift' : 'Personal'}</strong></div>
          ${order.prefs?.length ? `<div><span>Swaps for</span><strong>${order.prefs.map(escapeHtml).join(', ')}</strong></div>` : ''}
          ${order.giftNote ? `<div><span>Gift note</span><strong>“${escapeHtml(order.giftNote)}”</strong></div>` : ''}
        </div>
        <div class="receipt-total"><span>Simulated total</span><strong>$${order.total}</strong></div>
      </div>
    </div>`;

  const rail = $('.tracker-rail', demoShellEl);
  requestAnimationFrame(() => requestAnimationFrame(() => rail.style.setProperty('--p', order.stageIndex / last)));
  const box = $('#doorstep-unbox');
  mountUnbox(box, city);
  if (done) {
    if (justLanded) {
      setTimeout(() => {
        setUnboxOpen(box, true);
        confetti(box);
        toast('Delivered! Your box just opened on the doorstep.');
      }, reduceMotion ? 0 : 1100);
    } else setUnboxOpen(box, true);
  }
  lastStageShown[order.orderId] = order.stageIndex;
}

function advanceStage() {
  const current = state.demoOrder.activeConfirmation;
  if (!current || current.stageIndex >= DISPATCH_STAGES.length - 1) return false;
  current.stageIndex += 1;
  const saved = state.savedOrders.find((o) => o.orderId === current.orderId);
  if (saved) {
    saved.stageIndex = current.stageIndex;
    saveJson(STORAGE_KEYS.orders, state.savedOrders);
  }
  renderDemoConfirmation(current);
  return true;
}

function startOrderWithCity(cityId) {
  state.demoOrder.cityId = cityId;
  state.demoOrder.activeConfirmation = null;
  renderDemoSimulator();
  scrollToSection('demo-order');
}

demoShellEl.addEventListener('click', (e) => {
  const o = state.demoOrder;
  const pick = (attr) => e.target.closest(`[${attr}]`);
  let btn;
  if ((btn = pick('data-demo-plan'))) {
    o.planId = btn.dataset.demoPlan;
    renderDemoSimulator();
    return;
  }
  if ((btn = pick('data-demo-billing'))) {
    o.billingId = btn.dataset.demoBilling;
    renderDemoSimulator();
    return;
  }
  if ((btn = pick('data-demo-city'))) {
    o.cityId = btn.dataset.demoCity;
    renderDemoSimulator();
    return;
  }
  if ((btn = pick('data-demo-mode'))) {
    o.giftMode = btn.dataset.demoMode;
    renderDemoSimulator();
    return;
  }
  if ((btn = pick('data-demo-pref'))) {
    const p = btn.dataset.demoPref;
    o.prefs = o.prefs.includes(p) ? o.prefs.filter((x) => x !== p) : [...o.prefs, p];
    renderDemoSimulator();
    return;
  }
  if (e.target.closest('#autofill-demo-btn')) {
    Object.assign(o, {
      recipientName: 'Elena Morales',
      email: 'elena.morales@example.com',
      street: '742 Cloudcrest Terrace, Apt 4B',
      cityStateZip: 'Chicago, IL 60614',
      formError: '',
      invalid: []
    });
    if (o.giftMode === 'gift') o.giftNote = 'Happy birthday! A little taste of the city for your kitchen.';
    renderDemoSimulator();
    toast('Sample details filled in');
    return;
  }
  if (e.target.closest('#new-demo-order-btn')) {
    o.activeConfirmation = null;
    o.formError = '';
    renderDemoSimulator();
    return;
  }
  if (e.target.closest('#doorstep-unbox')) {
    const box = $('#doorstep-unbox');
    if (o.activeConfirmation?.stageIndex >= DISPATCH_STAGES.length - 1) setUnboxOpen(box, !box.hasAttribute('data-open'));
    else replay(box, 'is-shake');
    return;
  }
  if (e.target.closest('#advance-stage-btn')) {
    clearInterval(journeyTimer);
    advanceStage();
    return;
  }
  if (e.target.closest('#autoplay-stage-btn')) {
    clearInterval(journeyTimer);
    if (advanceStage()) {
      journeyTimer = setInterval(() => {
        if (!advanceStage()) clearInterval(journeyTimer);
      }, 1500);
    }
  }
});

const FIELD_KEYS = {
  'demo-name': 'recipientName',
  'demo-email': 'email',
  'demo-street': 'street',
  'demo-city-zip': 'cityStateZip',
  'demo-gift-note': 'giftNote'
};
demoShellEl.addEventListener('input', (e) => {
  const key = FIELD_KEYS[e.target.id];
  if (!key) return;
  state.demoOrder[key] = e.target.value;
  if (key === 'recipientName') {
    const el = $('.pass--ticket .js-passenger', demoShellEl);
    if (el) el.textContent = passengerName();
  }
  if (state.demoOrder.invalid.includes(e.target.id)) {
    state.demoOrder.invalid = state.demoOrder.invalid.filter((x) => x !== e.target.id);
    e.target.closest('.field').classList.remove('is-invalid');
    e.target.removeAttribute('aria-invalid');
  }
});

demoShellEl.addEventListener('submit', (e) => {
  if (e.target.id !== 'demo-order-form') return;
  e.preventDefault();
  const o = state.demoOrder;
  const values = {
    'demo-name': o.recipientName.trim(),
    'demo-email': o.email.trim(),
    'demo-street': o.street.trim(),
    'demo-city-zip': o.cityStateZip.trim()
  };
  const missing = Object.keys(values).filter((k) => !values[k]);
  const badEmail = values['demo-email'] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values['demo-email']);
  if (missing.length || badEmail) {
    o.invalid = badEmail ? [...missing, 'demo-email'] : missing;
    o.formError = missing.length
      ? 'Please complete name, email, street address and city/state/ZIP, or use “Auto-fill sample details”.'
      : 'Please enter a valid email address for the demo receipt.';
    renderDemoSimulator();
    demoShellEl.querySelector('.field.is-invalid input')?.focus();
    return;
  }

  const t = planTotals(o.planId, o.billingId);
  const confirmation = {
    orderId: `MBY-${CITIES.find((c) => c.id === o.cityId)?.code || 'BOX'}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    stageIndex: 0,
    planId: t.plan.id,
    planName: t.plan.name,
    billingLabel: t.billing.label,
    boxes: t.boxes,
    free: t.billing.free,
    cityId: o.cityId,
    isGift: o.giftMode === 'gift',
    giftNote: o.giftMode === 'gift' ? o.giftNote.trim() : '',
    prefs: [...o.prefs],
    total: t.charge,
    recipientName: values['demo-name'],
    email: values['demo-email'],
    street: values['demo-street'],
    cityStateZip: values['demo-city-zip']
  };

  confetti($('#demo-submit'));
  o.formError = '';
  o.invalid = [];
  o.activeConfirmation = confirmation;
  state.savedOrders.unshift(confirmation);
  saveJson(STORAGE_KEYS.orders, state.savedOrders);
  updateOrdersCount(true);
  renderDemoSimulator();
  scrollToSection('demo-order');
  toast(`Order ${confirmation.orderId} booked`);
});

/* =========================================================
   Community: votes + waitlist
   ========================================================= */

const voteListEl = $('#vote-list');
const waitlistFormEl = $('#waitlist-form');
const waitlistEmailEl = $('#waitlist-email');
const waitlistStatusEl = $('#waitlist-status');

function renderVotes() {
  voteListEl.innerHTML = state.cityVotes
    .map(
      (entry) => `
      <div class="vote-row" data-row="${entry.id}">
        <span class="vote-bar" aria-hidden="true"></span>
        <div>
          <div class="vote-city">${escapeHtml(entry.name)} <span class="vote-pct"></span></div>
          <div class="vote-note">${escapeHtml(entry.note)}</div>
        </div>
        <button type="button" class="vote-btn" data-vote-id="${entry.id}" aria-pressed="false">
          <span class="vote-label">Vote</span><span class="vote-num">${entry.votes}</span>
        </button>
      </div>`
    )
    .join('');
  updateVotes(true);
}

function updateVotes(initial = false) {
  const total = state.cityVotes.reduce((s, v) => s + v.votes, 0) || 1;
  const max = Math.max(...state.cityVotes.map((v) => v.votes));
  state.cityVotes.forEach((entry) => {
    const row = voteListEl.querySelector(`[data-row="${entry.id}"]`);
    if (!row) return;
    const voted = state.votedIds.includes(entry.id);
    row.classList.toggle('is-leader', entry.votes === max);
    $('.vote-pct', row).textContent = `${Math.round((entry.votes / total) * 100)}%`;
    const btn = $('.vote-btn', row);
    btn.classList.toggle('is-voted', voted);
    btn.setAttribute('aria-pressed', String(voted));
    $('.vote-label', btn).textContent = voted ? '▲ Voted' : 'Vote';
    $('.vote-num', btn).textContent = entry.votes;
    const bar = $('.vote-bar', row);
    const width = `${(entry.votes / max) * 100}%`;
    if (initial) {
      bar.style.setProperty('--w', '0%');
      row.dataset.w = width;
      voteObserver.observe(row);
    } else bar.style.setProperty('--w', width);
  });
}

const voteObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $('.vote-bar', entry.target).style.setProperty('--w', entry.target.dataset.w);
      voteObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.4 }
);

voteListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vote-id]');
  if (!btn) return;
  const id = btn.dataset.voteId;
  const item = state.cityVotes.find((v) => v.id === id);
  if (!item) return;
  const adding = !state.votedIds.includes(id);
  if (adding) {
    state.votedIds.push(id);
    item.votes += 1;
    const plus = document.createElement('span');
    plus.className = 'vote-plus';
    plus.textContent = '+1';
    btn.appendChild(plus);
    plus.addEventListener('animationend', () => plus.remove());
  } else {
    state.votedIds = state.votedIds.filter((v) => v !== id);
    item.votes = Math.max(0, item.votes - 1);
  }
  saveJson(STORAGE_KEYS.votes, state.cityVotes);
  saveJson(STORAGE_KEYS.votedIds, state.votedIds);
  updateVotes();
  if (adding) toast(`Thanks, your vote for ${item.name} is in`);
});

function renderWaitlistStatus() {
  if (state.waitlistEmail) waitlistStatusEl.textContent = `You're on the waitlist as ${state.waitlistEmail}. Your first box is on us.`;
  renderWaitlistPass(false);
}

/* =========================================================
   City quiz: three taps, then Marlo picks a box and opens it
   ========================================================= */

const seasonMonths = (season) => {
  const months = CITIES.filter((c) => c.season === season).map((c) => c.ships.split(' ')[0]);
  return months.length > 1 ? `${months[0]} to ${months[months.length - 1]}` : months[0] || '';
};

const QUIZ = [
  {
    key: 'flavor',
    title: 'Pick a flavor',
    options: [
      { id: 'sweet', label: 'Sweet', hint: 'Cookies, fudge and brittle', icon: 'cookie' },
      { id: 'spicy', label: 'Spicy', hint: 'Hot honey, rubs and Creole spice', icon: 'flame' },
      { id: 'savory', label: 'Savory', hint: 'Bagel spice, chowder and grits', icon: 'wheat' },
      { id: 'coffee', label: 'Coffee', hint: 'Roasts from three cities', icon: 'coffee' }
    ]
  },
  {
    key: 'setting',
    title: 'Pick a setting',
    options: [
      { id: 'lights', label: 'City lights', hint: 'Skylines and neon', icon: 'sparkles' },
      { id: 'water', label: 'On the water', hint: 'Harbors, islands and the Sound', icon: 'droplet' },
      { id: 'music', label: 'Live music', hint: 'From honky-tonks to jazz', icon: 'music' },
      { id: 'history', label: 'Old streets', hint: 'Cobblestones and history', icon: 'map' }
    ]
  },
  {
    key: 'season',
    title: 'When should it arrive?',
    options: ['Spring', 'Summer', 'Fall', 'Winter'].map((s, i) => ({ id: s, label: s, hint: seasonMonths(s), icon: ['leaf', 'citrus', 'nut', 'gem'][i] }))
  }
];

// How well each city fits each answer, from what is in its box (the season comes from the city's ship month)
const QUIZ_POINTS = {
  flavor: {
    sweet: { 'new-york': 1, seattle: 1, nashville: 1, honolulu: 2, boston: 2, austin: 1, 'las-vegas': 2, 'new-orleans': 1 },
    spicy: { 'new-york': 1, nashville: 2, austin: 2, 'las-vegas': 1, 'new-orleans': 2 },
    savory: { 'new-york': 2, seattle: 1, nashville: 1, boston: 2, austin: 1 },
    coffee: { seattle: 2, honolulu: 2, 'new-orleans': 2 }
  },
  setting: {
    lights: { 'new-york': 2, 'las-vegas': 2, austin: 1 },
    water: { seattle: 2, honolulu: 2, boston: 1 },
    music: { nashville: 2, austin: 2, 'new-orleans': 2 },
    history: { boston: 2, 'new-orleans': 1, 'new-york': 1 }
  }
};

/** The best city for a set of answers. Ties go to the stronger flavor match, then the earlier box. */
function quizPick(answers) {
  const score = (c) => {
    const flavor = QUIZ_POINTS.flavor[answers.flavor]?.[c.id] || 0;
    const setting = QUIZ_POINTS.setting[answers.setting]?.[c.id] || 0;
    const season = answers.season === c.season ? 2 : 0;
    return [flavor + setting + season, flavor, -c.number];
  };
  return CITIES.slice().sort((a, b) => {
    const [x, y] = [score(a), score(b)];
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
  })[0];
}

const quizCardEl = $('#quiz-card');
const quizStatusEl = $('#quiz-status');
const quizState = { step: 0, answers: {} };

function renderQuiz(focus = false) {
  const s = quizState.step;
  if (s >= QUIZ.length) {
    renderQuizResult(focus);
    return;
  }
  const q = QUIZ[s];
  quizCardEl.innerHTML = `
    <div class="quiz-top">
      <span class="quiz-step">Question ${s + 1} of ${QUIZ.length}</span>
      <span class="quiz-dots" aria-hidden="true">${QUIZ.map((_, i) => `<i class="${i < s ? 'is-done' : i === s ? 'is-on' : ''}"></i>`).join('')}</span>
    </div>
    <h3 class="quiz-q" tabindex="-1">${q.title}</h3>
    <div class="quiz-options" role="group" aria-label="${q.title}">
      ${q.options
        .map(
          (o, i) => `<button type="button" class="quiz-opt" data-quiz-answer="${o.id}" style="--i:${i}" aria-pressed="${quizState.answers[q.key] === o.id}">
          <span class="quiz-opt-ico">${goodArt(o.icon)}</span><span class="quiz-opt-text"><strong>${o.label}</strong><small>${escapeHtml(o.hint)}</small></span>
        </button>`
        )
        .join('')}
    </div>
    ${s > 0 ? '<button type="button" class="quiz-link" data-quiz-back>Back</button>' : ''}`;
  if (focus) {
    $('.quiz-q', quizCardEl).focus({ preventScroll: true });
    quizStatusEl.textContent = `Question ${s + 1} of ${QUIZ.length}: ${q.title}`;
  }
}

function renderQuizResult(focus) {
  const city = quizPick(quizState.answers);
  quizCardEl.innerHTML = `
    <div class="quiz-result" style="--accent:${city.color};--tint:${city.tint}">
      <div class="quiz-top"><span class="quiz-step">Marlo picks</span><span class="quiz-dots" aria-hidden="true">${QUIZ.map(() => '<i class="is-done"></i>').join('')}</span></div>
      <h3 class="quiz-q" tabindex="-1">${escapeHtml(city.box)}<small>${escapeHtml(city.city)} · ships ${escapeHtml(city.ships)}</small></h3>
      <button type="button" class="unbox unbox--quiz" id="quiz-unbox" aria-label="The ${escapeHtml(city.box)} box. Tap to close or open it"></button>
      <p class="quiz-why">${escapeHtml(city.tagline)}</p>
      <div class="quiz-actions">
        <button type="button" class="btn btn--accent btn--sm" data-open-city="${city.id}"><span>Open the full box</span>${ICON_ARROW}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-order-city="${city.id}"><span>Start a demo order</span></button>
        <button type="button" class="quiz-link" data-quiz-restart>Take it again</button>
      </div>
    </div>`;
  const box = $('#quiz-unbox');
  mountUnbox(box, city);
  setTimeout(() => setUnboxOpen(box, true), reduceMotion ? 0 : 380);
  setNimbusMood($('#quiz-marlo'), 'happy');
  quizStatusEl.textContent = `Marlo picks the ${city.box} box from ${city.city}, shipping ${city.ships}.`;
  if (focus) $('.quiz-q', quizCardEl).focus({ preventScroll: true });
}

quizCardEl.addEventListener('click', (e) => {
  const opt = e.target.closest('[data-quiz-answer]');
  if (opt) {
    quizState.answers[QUIZ[quizState.step].key] = opt.dataset.quizAnswer;
    opt.setAttribute('aria-pressed', 'true');
    opt.classList.add('is-picked');
    quizState.step += 1;
    setTimeout(() => renderQuiz(true), reduceMotion ? 0 : 260);
    return;
  }
  if (e.target.closest('[data-quiz-back]')) {
    quizState.step = Math.max(0, quizState.step - 1);
    renderQuiz(true);
    return;
  }
  const box = e.target.closest('#quiz-unbox');
  if (box) {
    setUnboxOpen(box, !box.hasAttribute('data-open'));
    return;
  }
  if (e.target.closest('[data-quiz-restart]')) {
    quizState.step = 0;
    quizState.answers = {};
    setNimbusMood($('#quiz-marlo'), 'fly');
    renderQuiz(true);
  }
});

/* =========================================================
   Boarding pass: after joining the waitlist, Marlo hands over a pass for Box 001
   ========================================================= */

const waitlistPassEl = $('#waitlist-pass');
const FIRST_CITY = CITIES[0];

/** The passenger name on the pass: the part of the email before the @, in capitals. */
function passengerFromEmail(email) {
  const name = String(email || '').split('@')[0].replace(/[^a-z0-9]+/gi, ' ').trim().toUpperCase();
  return name.slice(0, 16).trim() || 'YOU';
}

function renderWaitlistPass(handOver) {
  if (!state.waitlistEmail) {
    waitlistPassEl.hidden = true;
    return;
  }
  const c = FIRST_CITY;
  const who = passengerFromEmail(state.waitlistEmail);
  waitlistPassEl.hidden = false;
  waitlistPassEl.innerHTML = `
    <div class="wl-pass ${handOver && !reduceMotion ? 'is-handed' : ''}" role="img" aria-label="Boarding pass for ${escapeHtml(who)}: Marlowby Air flight MB 001, Box 001 ${escapeHtml(c.box)} from ${escapeHtml(c.city)}, departs ${escapeHtml(c.ships)}, first box free.">
      <div class="wl-pass-main">
        <div class="wl-pass-band"><span>Marlowby Air</span><span>${ICON_PLANE} Boarding pass</span></div>
        <div class="wl-pass-route">
          <span><b>${c.code}</b><small>${escapeHtml(c.city)}</small></span>
          <i aria-hidden="true"></i>
          <span><b>YOU</b><small>Your doorstep</small></span>
        </div>
        <div class="wl-pass-grid">
          <span><small>Passenger</small><strong>${escapeHtml(who)}</strong></span>
          <span><small>Flight</small><strong>MB 001</strong></span>
          <span><small>Departs</small><strong>${escapeHtml(c.ships)}</strong></span>
          <span><small>Fare</small><strong>First box free</strong></span>
        </div>
      </div>
      <div class="wl-pass-stub">
        <span class="wl-pass-box">Box ${pad3(c.number)}</span>
        <span class="wl-pass-ed">${escapeHtml(c.box)}</span>
        <span class="wl-pass-bars" aria-hidden="true"></span>
      </div>
    </div>
    <button type="button" class="btn btn--ghost-light btn--sm" id="save-pass-btn"><span>Save pass as a picture</span></button>`;
}

/** Draws the pass onto a canvas, with the page's own fonts, and downloads it as a PNG. */
async function drawPass({ withMarlo = true } = {}) {
  const c = FIRST_CITY;
  const who = passengerFromEmail(state.waitlistEmail);
  await Promise.all(['700 40px "DM Sans"', '500 20px "DM Sans"', '400 40px "DM Serif Display"', '700 30px "Caveat"'].map((f) => document.fonts?.load(f)));
  const W = 1200, H = 560;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d');
  const rr = (l, t, w, h, r) => {
    x.beginPath();
    x.moveTo(l + r, t);
    x.arcTo(l + w, t, l + w, t + h, r);
    x.arcTo(l + w, t + h, l, t + h, r);
    x.arcTo(l, t + h, l, t, r);
    x.arcTo(l, t, l + w, t, r);
    x.closePath();
  };
  // Sky
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bcd6ff');
  sky.addColorStop(1, '#eaf2ff');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  // Card, with a stub on the right
  const L = 60, T = 60, CW = 1080, CH = 440, STUB = 300;
  x.save();
  rr(L, T, CW, CH, 30);
  x.fillStyle = '#ffffff';
  x.fill();
  x.clip();
  x.fillStyle = '#2669ea';
  x.fillRect(L, T, CW - STUB, 92);
  x.fillStyle = '#eef4ff';
  x.fillRect(L + CW - STUB, T, STUB, CH);
  x.restore();
  rr(L, T, CW, CH, 30);
  x.lineWidth = 4;
  x.strokeStyle = '#1c2f4d';
  x.stroke();
  // Perforation with notches
  const px = L + CW - STUB;
  x.setLineDash([10, 10]);
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(px, T + 22);
  x.lineTo(px, T + CH - 22);
  x.stroke();
  x.setLineDash([]);
  [T, T + CH].forEach((y) => {
    x.beginPath();
    x.arc(px, y, 18, 0, Math.PI * 2);
    x.fillStyle = y === T ? '#bcd6ff' : '#e6efff';
    x.fill();
    x.lineWidth = 4;
    x.stroke();
  });
  // Band
  x.fillStyle = '#ffffff';
  x.textBaseline = 'middle';
  x.font = '700 30px "DM Sans", sans-serif';
  x.fillText('MARLOWBY AIR', L + 40, T + 47);
  x.font = '600 22px "DM Sans", sans-serif';
  x.textAlign = 'right';
  x.fillText('BOARDING PASS', px - 36, T + 47);
  x.textAlign = 'left';
  // Route
  x.fillStyle = '#0b1b33';
  x.font = '700 104px "DM Sans", sans-serif';
  x.fillText(c.code, L + 40, T + 178);
  x.textAlign = 'right';
  x.fillText('YOU', px - 36, T + 178);
  x.textAlign = 'left';
  x.fillStyle = '#5f6c82';
  x.font = '500 22px "DM Sans", sans-serif';
  x.fillText(c.city, L + 44, T + 246);
  x.textAlign = 'right';
  x.fillText('Your doorstep', px - 38, T + 246);
  x.textAlign = 'left';
  x.setLineDash([8, 9]);
  x.strokeStyle = '#2669ea';
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(L + 270, T + 182);
  x.quadraticCurveTo((L + 270 + px - 230) / 2, T + 118, px - 230, T + 182);
  x.stroke();
  x.setLineDash([]);
  // Fields
  const fields = [['PASSENGER', who], ['FLIGHT', 'MB 001'], ['DEPARTS', c.ships], ['FARE', 'First box free']];
  const colW = (CW - STUB - 80) / 4;
  fields.forEach(([k, v], i) => {
    const fx = L + 40 + i * colW;
    x.fillStyle = '#5f6c82';
    x.font = '600 17px "DM Sans", sans-serif';
    x.fillText(k, fx, T + 316);
    x.fillStyle = '#0b1b33';
    x.font = '700 24px "DM Sans", sans-serif';
    let val = v;
    while (x.measureText(val).width > colW - 14 && val.length > 3) val = val.slice(0, -2) + '…';
    x.fillText(val, fx, T + 352);
  });
  // Stub
  x.fillStyle = '#0b1b33';
  x.font = '400 54px "DM Serif Display", serif';
  x.fillText(`Box ${pad3(c.number)}`, px + 34, T + 214);
  x.fillStyle = '#5f6c82';
  x.font = '600 22px "DM Sans", sans-serif';
  x.fillText(c.box, px + 36, T + 256);
  let seed = [...who].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
  let bx = px + 36;
  x.fillStyle = '#0b1b33';
  while (bx < L + CW - 34) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 2 + (seed % 5);
    x.fillRect(bx, T + 300, w, 70);
    bx += w + 3 + ((seed >> 8) % 4);
  }
  x.fillStyle = '#2669ea';
  x.font = '700 30px "Caveat", cursive';
  x.fillText(`see you in ${c.ships.split(' ')[0]}! – Marlo`, L + 40, T + CH - 30);
  // Marlo, waving from the stub's top corner
  if (withMarlo) {
    const svg = mascotSVG('happy').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    x.drawImage(img, L + CW - 210, T - 40, 190, 147);
  }
  return new Promise((resolve, reject) => {
    try {
      cv.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not make the picture'))), 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

async function savePass(btn) {
  btn.disabled = true;
  let blob;
  try {
    blob = await drawPass();
  } catch {
    // Some browsers will not export a canvas that has a drawing in it: save the pass without Marlo
    try {
      blob = await drawPass({ withMarlo: false });
    } catch {
      toast('Sorry, this browser could not save the pass');
      btn.disabled = false;
      return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'marlowby-boarding-pass.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  btn.disabled = false;
  toast('Boarding pass saved');
}

waitlistPassEl.addEventListener('click', (e) => {
  const btn = e.target.closest('#save-pass-btn');
  if (btn) savePass(btn);
});

waitlistFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = waitlistEmailEl.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    replay(waitlistFormEl, 'is-error');
    waitlistStatusEl.textContent = 'Please enter a valid email address.';
    waitlistEmailEl.focus();
    return;
  }
  waitlistFormEl.classList.remove('is-error');
  state.waitlistEmail = email;
  try {
    localStorage.setItem(STORAGE_KEYS.waitlist, email);
  } catch {
    // ignore
  }
  waitlistEmailEl.value = '';
  waitlistFormEl.classList.add('is-success');
  renderWaitlistStatus();
  renderWaitlistPass(true);
  setNimbusMood($('#waitlist-nimbus'), 'happy');
  confetti($('#waitlist-btn'));
  setTimeout(() => waitlistFormEl.classList.remove('is-success'), 2600);
});

/* =========================================================
   Marlo
   ========================================================= */

function setNimbusMood(el, mood) {
  if (!el) return;
  el.innerHTML = mascotSVG(mood);
  el.firstElementChild.classList.add('mascot-pop');
}

function renderMascots() {
  $$('[data-logo]').forEach((el) => (el.innerHTML = logoMarkSVG(38)));
  $$('[data-mascot]').forEach((el) => (el.innerHTML = mascotSVG(el.dataset.mascot)));
  if (state.waitlistEmail) setNimbusMood($('#waitlist-nimbus'), 'happy');
}

/* =========================================================
   Orders counter
   ========================================================= */

const demoOrdersCountEl = $('#demo-orders-count');
function updateOrdersCount(bump = false) {
  demoOrdersCountEl.textContent = String(state.savedOrders.length);
  if (bump) replay(demoOrdersCountEl, 'is-bump');
}

/* =========================================================
   Drawers (city + orders)
   ========================================================= */

const cityModalEl = $('#city-modal');
const cityModalPanelEl = $('#city-modal-panel');
const ordersModalEl = $('#orders-modal');
const ordersModalPanelEl = $('#orders-modal-panel');
let lastFocus = null;

function openModal(modal, opener, url) {
  const already = modal.classList.contains('is-open');
  if (!already) lastFocus = opener || document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  const panel = $('.modal-panel', modal);
  panel.scrollTop = 0;
  setTimeout(() => panel.focus({ preventScroll: true }), 50);
  if (!already) layerOpened(modal.id, url);
}

function closeModal(modal, { fromHistory = false, then } = {}) {
  if (!modal.classList.contains('is-open')) {
    if (then) then();
    return;
  }
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (!$('.modal.is-open')) document.body.classList.remove('is-locked');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  if (fromHistory) {
    if (then) then();
  } else layerClosed(modal.id, then);
}

const CLOSE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

function openCityModal(cityId, opener) {
  const city = getCityById(cityId);
  cityModalPanelEl.style.setProperty('--tint', city.tint);
  cityModalPanelEl.style.setProperty('--accent', city.color);
  cityModalPanelEl.innerHTML = `
    <button type="button" class="modal-close" data-close aria-label="Close city details">${CLOSE_ICON}</button>
    <header class="mh">
      <div class="mh-meta"><span>Box ${pad3(city.number)} · ships ${escapeHtml(city.ships)}</span><span class="status">${city.code} → You</span></div>
      <h2 class="mh-title" id="city-modal-title">${escapeHtml(city.city)}</h2>
      <div class="mh-ed">${escapeHtml(city.box)} · ${escapeHtml(city.tagline)}</div>
      <button type="button" class="unbox unbox--modal" id="modal-unbox" aria-label="Open or close the box"></button>
    </header>
    <div class="mb">
      <div>
        <p class="m-label"><span>What's in the box</span><strong>${city.makers} local makers</strong></p>
        <ul class="m-goods">
          ${boxContents(city).map((g, i) => `<li style="--i:${i}"><span class="ip-icon">${goodArt(g.icon)}</span><span><strong>${escapeHtml(g.name)}</strong>${g === city.experience ? '<small>Local experience</small>' : ''}</span></li>`).join('')}
        </ul>
      </div>
      <div class="m-split">
        <div>
          <p class="m-label"><span>What's in the mix</span></p>
          ${mixBars(city)}
        </div>
        <div>
          <p class="m-label"><span>Meet the makers</span></p>
          <div class="biz-grid">${city.businesses.map((b) => `<div class="biz"><strong>${escapeHtml(b.name)}</strong><p>${escapeHtml(b.kind)}</p></div>`).join('')}</div>
        </div>
      </div>
      <div class="m-postcard">${postcardHTML(city)}</div>
      <div class="m-actions">
        <button type="button" class="btn btn--ghost" data-close><span>Back</span></button>
        <button type="button" class="btn btn--ghost" data-copy-link="${city.id}"><span>Copy link</span></button>
        <button type="button" class="btn btn--accent" data-order-city="${city.id}"><span>Start a demo order with ${escapeHtml(city.short)}</span>${ICON_ARROW}</button>
      </div>
    </div>`;
  const box = $('#modal-unbox');
  mountUnbox(box, city);
  openModal(cityModalEl, opener, `#box-${city.id}`);
  setTimeout(() => setUnboxOpen(box, true), reduceMotion ? 0 : 650);
  growBars(cityModalPanelEl);
}

function openOrdersModal() {
  const orders = state.savedOrders;
  ordersModalPanelEl.style.setProperty('--tint', '#0b1b33');
  ordersModalPanelEl.style.setProperty('--accent', '#f4f8ff');
  ordersModalPanelEl.innerHTML = `
    <button type="button" class="modal-close" data-close aria-label="Close demo orders" style="background:var(--light);color:var(--ink)">${CLOSE_ICON}</button>
    <header class="mh">
      <div class="mh-meta"><span>Demo history</span></div>
      <h2 class="mh-title" id="orders-modal-title" style="color:var(--light)">Your demo orders (${orders.length})</h2>
      <div style="color:var(--light-2);font-weight:400">Orders placed in this browser are kept here, so you can reopen receipts and keep tracking.</div>
    </header>
    <div class="mb">
      ${
        orders.length === 0
          ? `<div class="orders-empty">
              <div class="empty-nimbus">${mascotSVG('lost')}</div>
              <p style="margin:0 0 16px;color:var(--text-2)">No demo orders yet.</p>
              <button type="button" class="btn btn--accent btn--sm" id="orders-empty-cta"><span>Try the demo checkout</span></button>
            </div>`
          : `<div>${orders
              .map((ord) => {
                const c = getCityById(ord.cityId);
                const stage = DISPATCH_STAGES[ord.stageIndex] || DISPATCH_STAGES[0];
                return `
                <div class="order-row" style="--accent:${c.color}">
                  <div>
                    <div class="mono">${escapeHtml(ord.orderId)} · ${stage.title}</div>
                    <div style="font-weight:600">${escapeHtml(c.box)}, ${escapeHtml(c.city)} · ${escapeHtml(ord.planName)} ($${ord.total})</div>
                    <div style="font-size:0.84rem;color:var(--muted)">${escapeHtml(ord.recipientName)} · ${escapeHtml(ord.cityStateZip)}</div>
                    <div class="order-mini" aria-hidden="true">${DISPATCH_STAGES.map((_, i) => `<span class="${i <= ord.stageIndex ? 'is-on' : ''}"></span>`).join('')}</div>
                  </div>
                  <button type="button" class="btn btn--ghost btn--sm" data-track-order-id="${escapeHtml(ord.orderId)}"><span>Track order</span></button>
                </div>`;
              })
              .join('')}</div>
            <div class="m-actions" style="margin-top:16px"><button type="button" class="btn btn--ghost btn--sm" id="clear-demo-orders-btn"><span>Clear demo history</span></button></div>`
      }
    </div>`;
  openModal(ordersModalEl, $('#open-orders-btn'));
}

cityModalEl.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) {
    closeModal(cityModalEl);
    return;
  }
  const copyBtn = e.target.closest('[data-copy-link]');
  if (copyBtn) {
    copyCityLink(copyBtn.dataset.copyLink);
    return;
  }
  if (e.target.closest('#modal-unbox')) {
    const box = $('#modal-unbox');
    setUnboxOpen(box, !box.hasAttribute('data-open'));
    return;
  }
  const orderBtn = e.target.closest('[data-order-city]');
  if (orderBtn) closeModal(cityModalEl, { then: () => startOrderWithCity(orderBtn.dataset.orderCity) });
});

$('#open-orders-btn').addEventListener('click', openOrdersModal);

/** Copies a link that opens straight to one city's box. */
async function copyCityLink(cityId) {
  const link = `${location.href.split('#')[0]}#box-${cityId}`;
  try {
    await navigator.clipboard.writeText(link);
  } catch {
    // Older browsers, or pages without clipboard access
    const field = document.createElement('textarea');
    field.value = link;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    field.parentNode.removeChild(field);
    if (!copied) {
      toast(`Copy this link: ${link}`);
      return;
    }
  }
  toast('Link copied');
}

/** A link like .../#box-austin opens that city's box when the page loads. */
function openLinkedBox() {
  const match = /^#box-([a-z-]+)$/.exec(location.hash);
  if (!match || !CITIES.some((c) => c.id === match[1])) return;
  history.replaceState(null, '', location.pathname + location.search); // Back then closes the box instead of leaving
  $('#catalog').scrollIntoView({ behavior: 'instant', block: 'start' });
  setTimeout(() => openCityModal(match[1]), 350);
}

/** "Give a gift" links: open the demo checkout with As a gift chosen. */
function goGift() {
  state.demoOrder.giftMode = 'gift';
  state.demoOrder.activeConfirmation = null;
  renderDemoSimulator();
  scrollToSection('demo-order');
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-gift-link]');
  if (!link || link.closest('#mobile-menu')) return;
  e.preventDefault();
  goGift();
});

/* Contact form: checks the fields, then opens the visitor's email app with the message ready */
const contactForm = $('#contact-form');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#contact-name').value.trim();
  const email = $('#contact-email').value.trim();
  const topicEl = $('#contact-topic');
  const message = $('#contact-message').value.trim();
  const statusEl = $('#contact-status');
  const missing = [
    [!name, '#contact-name'],
    [!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), '#contact-email'],
    [!message, '#contact-message']
  ].filter(([bad]) => bad);
  $$('.contact-field input, .contact-field textarea', contactForm).forEach((f) => f.setAttribute('aria-invalid', 'false'));
  if (missing.length) {
    missing.forEach(([, sel]) => $(sel).setAttribute('aria-invalid', 'true'));
    statusEl.textContent = 'Please add your name, a valid email and a message.';
    statusEl.classList.add('is-error');
    $(missing[0][1]).focus();
    return;
  }
  statusEl.classList.remove('is-error');
  const to = topicEl.value === 'makers' ? 'makers@marlowby.com' : 'hello@marlowby.com';
  const subject = `Marlowby: ${topicEl.options[topicEl.selectedIndex].text}`;
  const body = `${message}\n\n${name} (${email})`;
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  statusEl.textContent = `Your email app should open with the message ready to send to ${to}. Nothing opened? Email ${to} directly.`;
});

/* Our story: three postcards from the route */
const storyArt = $('#story-art');
storyArt.insertAdjacentHTML('afterbegin', ['new-york', 'austin', 'honolulu'].map((id, i) => `<div class="story-card story-card--${i + 1}">${postcardHTML(getCityById(id), { tag: 'div' })}</div>`).join(''));
$$('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
layerClosers['city-modal'] = () => closeModal(cityModalEl, { fromHistory: true });
layerClosers['orders-modal'] = () => closeModal(ordersModalEl, { fromHistory: true });

ordersModalEl.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) {
    closeModal(ordersModalEl);
    return;
  }
  if (e.target.closest('#orders-empty-cta')) {
    closeModal(ordersModalEl, { then: () => scrollToSection('demo-order') });
    return;
  }
  if (e.target.closest('#clear-demo-orders-btn')) {
    state.savedOrders = [];
    state.demoOrder.activeConfirmation = null;
    saveJson(STORAGE_KEYS.orders, state.savedOrders);
    updateOrdersCount();
    renderDemoSimulator();
    openOrdersModal();
    toast('Demo history cleared');
    return;
  }
  const trackBtn = e.target.closest('[data-track-order-id]');
  if (trackBtn) {
    const found = state.savedOrders.find((o) => o.orderId === trackBtn.dataset.trackOrderId);
    if (found) {
      state.demoOrder.activeConfirmation = { ...found };
      lastStageShown[found.orderId] = found.stageIndex;
      closeModal(ordersModalEl, {
        then: () => {
          renderDemoSimulator();
          scrollToSection('demo-order');
        }
      });
    }
  }
});

document.addEventListener('keydown', (e) => {
  const open = $('.modal.is-open');
  if (e.key === 'Escape') {
    if (open) closeModal(open);
    else if (mobileMenu.classList.contains('is-open')) setMenu(false);
  }
  if (e.key === 'Tab' && open) {
    const focusables = $$('button, a[href], input, select, [tabindex]:not([tabindex="-1"])', open).filter((el) => !el.disabled);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

/* =========================================================
   Init
   ========================================================= */

// Keep the demo order in progress across a page reload (hosted preview)
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ demoOrder: { ...state.demoOrder, formError: '', invalid: [] } }));
hot?.ready?.((data) => {
  if (!data?.demoOrder) return;
  Object.assign(state.demoOrder, data.demoOrder);
  renderDemoSimulator();
});

renderMascots();
splitHeroTitle();
splitSectionTitles();
renderMarquee();
renderSteps();
mountFilm($('#top'), { reduceMotion });
renderInsideTabs();
renderInside(false);
boxObserver.observe(insideBox);
renderInsideFeatures();
renderFlightMap();
mapObserver.observe(mapEl);
renderSeg(regionFiltersEl, REGIONS, state.selectedRegion, 'region', 'All regions');
renderSeg(seasonFiltersEl, SEASONS, state.selectedSeason, 'season', 'All seasons');
renderCityCards();
applyCatalogFilter(false);
renderBillingToggle();
renderPlans();
renderQuiz();
renderDemoSimulator();
renderVotes();
renderWaitlistStatus();
updateOrdersCount();
dealOnView(citiesGridEl);
dealOnView(plansGridEl);
observeReveals();
restOffscreen();
openLinkedBox();
// A city link pasted into a tab that already shows the site
window.addEventListener('hashchange', openLinkedBox);
onScroll();
// Two frames so the entrance starts from its hidden state
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-ready')));
requestAnimationFrame(() => {
  positionSegThumbs();
  positionBillingThumb();
});
document.fonts?.ready.then(() => {
  positionSegThumbs();
  positionBillingThumb();
  moveNavIndicator($('.nav-link.is-active'));
});

// Shared with assistant.js (Ask Marlo) and the tests
window.Marlowby.ui = { openCityModal, scrollToSection, startOrderWithCity, layerOpened, layerClosed, layerClosers };
window.Marlowby.logic = { quizPick, passengerFromEmail, cityMatches: (city, q) => {
  const saved = [state.searchQuery, state.selectedRegion, state.selectedSeason];
  [state.searchQuery, state.selectedRegion, state.selectedSeason] = [q.search || '', q.region || 'All', q.season || 'All'];
  const hit = cityMatches(city);
  [state.searchQuery, state.selectedRegion, state.selectedSeason] = saved;
  return hit;
} };
})();
