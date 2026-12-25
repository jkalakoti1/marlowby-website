// Ask Marlo: a chat helper that answers questions about Marlowby from this site's own information.
// It matches questions to prepared answers (it is not a live AI), so it costs nothing and works
// offline and when the site is opened straight from its folder.
(() => {
  'use strict';
  const M = window.Marlowby || {};
  const { CITIES = [], PLANS = [], BILLING = [], PREFERENCES = [], INSIDE = [], INITIAL_CITY_VOTES = [], logoMarkSVG, ui } = M;
  if (!CITIES.length || !ui) return; // the rest of the site did not load

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => window.matchMedia('(max-width: 560px)').matches;
  const pad3 = (n) => String(n).padStart(3, '0');
  const listJoin = (arr, word = 'and') => (arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} ${word} ${arr[arr.length - 1]}`);
  const month = (c) => c.ships.split(' ')[0];

  /* =========================================================
     Understanding a question
     ========================================================= */

  /** Lower case, no punctuation, padded with spaces so whole words and phrases can be found with includes(). */
  const normalize = (text) => ` ${String(text).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$]+/g, ' ').trim()} `;
  const has = (q, words) => words.some((w) => q.includes(` ${w} `));

  const CITY_WORDS = {
    'new-york': ['new york', 'new york city', 'nyc', 'big apple', 'manhattan', 'brooklyn', 'first box', 'first city', 'first stop'],
    seattle: ['seattle', 'emerald city'],
    nashville: ['nashville', 'music city', 'tennessee'],
    honolulu: ['honolulu', 'hawaii', 'oahu', 'island aloha'],
    boston: ['boston', 'harbor and history', 'massachusetts'],
    austin: ['austin', 'texas', 'hill country'],
    'las-vegas': ['las vegas', 'vegas', 'neon nights', 'nevada'],
    'new-orleans': ['new orleans', 'nola', 'crescent city', 'louisiana', 'last box', 'last city']
  };
  CITIES.forEach((c) => {
    const words = CITY_WORDS[c.id] || (CITY_WORDS[c.id] = [c.short.toLowerCase()]);
    words.push(`box ${pad3(c.number)}`, `box ${c.number}`);
  });

  function citiesIn(raw, q) {
    return CITIES.filter((c) => has(q, CITY_WORDS[c.id]) || new RegExp(`\\b${c.code}\\b`).test(raw));
  }

  const voteCityIn = (q) => INITIAL_CITY_VOTES.find((v) => has(q, [v.name.split(',')[0].toLowerCase()]));
  const planIn = (q) => PLANS.find((p) => has(q, [p.name.toLowerCase(), p.id]));

  // Topics, most specific first. A phrase of several words counts double.
  const TOPICS = [
    ['thanks', ['thanks', 'thank you', 'thx', 'ty', 'appreciate it', 'cool thanks']],
    ['bye', ['bye', 'goodbye', 'see you', 'see ya', 'later', 'good night']],
    ['greeting', ['hi', 'hello', 'hey', 'hiya', 'howdy', 'aloha', 'yo', 'sup', 'good morning', 'good afternoon', 'good evening']],
    ['marlo', ['who are you', 'your name', 'marlo', 'are you a robot', 'are you ai', 'are you an ai', 'are you real', 'bot', 'chatbot', 'mascot', 'nimbus']],
    ['real', ['real company', 'is this real', 'is marlowby real', 'scam', 'legit', 'fake', 'fictional', 'concept', 'actually exist']],
    ['quiz', ['quiz', 'for me', 'recommend', 'recommendation', 'which box', 'best box', 'which one', 'pick for me', 'help me choose', 'match', 'suits me', 'fits me']],
    ['gift', ['gift', 'gifts', 'present', 'birthday', 'someone else', 'for a friend', 'for my mom', 'for my dad', 'send to']],
    ['diet', ['allergy', 'allergies', 'allergic', 'vegetarian', 'vegan', 'gluten', 'gluten free', 'nut', 'nuts', 'nut free', 'peanut', 'peanuts', 'dairy', 'diet', 'dietary', 'halal', 'kosher']],
    ['skip', ['skip', 'pause', 'cancel', 'cancellation', 'change plan', 'change my plan', 'switch', 'switch plans', 'stop', 'break']],
    ['price', ['price', 'prices', 'pricing', 'cost', 'costs', 'how much', 'cheap', 'expensive', '$', 'pay', 'plan', 'plans', 'subscription', 'subscribe', 'per box', 'per month', 'discount', 'deal', 'free box', 'free boxes', 'annual', 'yearly', 'six months', 'twelve months', '6 months', '12 months']],
    ['shipping', ['ship to', 'shipping', 'deliver', 'delivery', 'delivered', 'postage', '50 states', 'all states', 'international', 'canada', 'mexico', 'uk', 'europe', 'abroad', 'overseas', 'outside the us', 'mail']],
    ['eco', ['packaging', 'eco', 'sustainable', 'recycle', 'recyclable', 'compost', 'compostable', 'plastic', 'environment', 'waste']],
    ['giveback', ['give back', 'gives back', 'charity', 'grant', 'grants', 'donate', 'donation']],
    ['makers', ['maker', 'makers', 'small business', 'small businesses', 'local business', 'independent', 'independents', 'who makes', 'artisans', 'shops', 'paid', 'pay makers']],
    ['experience', ['experience', 'experiences', 'activity', 'tour', 'walk', 'walking', 'event', 'ticket', 'lesson', 'voucher']],
    ['playlist', ['playlist', 'songs', 'spotify', 'scan the lid', 'music in the box']],
    ['inside', ['inside', 'whats in', 'what is in', 'what comes', 'items', 'item', 'contents', 'contains', 'comes with', 'include', 'includes', 'get in', 'whats inside', 'how many items', 'goods', 'products']],
    ['privacy', ['privacy', 'my data', 'personal data', 'personal information', 'cookies', 'tracking', 'terms', 'is my email safe', 'sell my email']],
    ['contact', ['contact', 'contact you', 'reach you', 'get in touch', 'talk to someone', 'talk to a person', 'customer service', 'support', 'phone number', 'your email', 'email address']],
    ['waitlist', ['waitlist', 'wait list', 'sign up', 'sign me up', 'signup', 'join', 'join the waitlist', 'count me in', 'notify', 'notify me', 'get notified', 'email', 'updates', 'early access', 'be first']],
    ['vote', ['vote', 'voting', 'suggest a city', 'request a city', 'my city', 'next city', 'add a city', 'after 2027', 'more cities', 'future cities']],
    ['demo', ['demo', 'checkout', 'order', 'buy', 'purchase', 'try it', 'place an order', 'how do i order', 'card']],
    ['launch', ['launch', 'launching', 'when', 'start', 'starts', 'begin', 'release', 'available', 'date', 'may 2027', 'ship date', 'come out', 'go live']],
    ['route', ['cities', 'city', 'route', 'where', 'which cities', 'what cities', 'stops', 'schedule', 'lineup', 'next', 'how many cities', 'months', 'calendar', 'map']],
    ['about', ['what is marlowby', 'whats marlowby', 'about', 'company', 'what do you do', 'how does it work', 'how it works', 'explain', 'idea']]
  ];

  function topicScores(q) {
    return TOPICS.map(([name, words], i) => ({
      name,
      i,
      score: words.reduce((s, w) => s + (q.includes(` ${w} `) ? (w.includes(' ') ? 2 : 1) : 0), 0)
    }))
      .filter((t) => t.score > 0)
      .sort((a, b) => b.score - a.score || a.i - b.i);
  }

  // Every item and maker, for questions like "who has honey?"
  const ITEMS = CITIES.flatMap((c) => [...c.items, c.experience].map((it) => ({ c, it, words: normalize(it.name) })));
  const MAKERS = CITIES.flatMap((c) => c.businesses.map((b) => ({ c, b, words: normalize(b.name) })));
  const SKIP_WORDS = new Set(['small', 'batch', 'local', 'city', 'with', 'from', 'made', 'hand', 'mini', 'guide', 'walking', 'what', 'which', 'where', 'whats', 'does', 'have', 'there', 'about', 'your', 'that', 'this', 'box', 'boxes', 'they', 'them', 'some', 'want', 'like', 'more']);
  function itemHits(q) {
    const tokens = q.trim().split(' ').filter((w) => w.length >= 4 && !SKIP_WORDS.has(w)).map((w) => w.replace(/(es|s)$/, (m) => (w.length > 5 ? '' : m)));
    if (!tokens.length) return [];
    return ITEMS.filter((x) => tokens.some((t) => x.words.includes(` ${t}`)));
  }
  const makerHit = (q) => MAKERS.find((x) => q.includes(x.words.trim().split(' ').slice(0, 2).join(' ')));

  /* =========================================================
     Answers, built only from what the site already says
     ========================================================= */

  const CHIPS = ["What's in the first box?", 'How much is it?', 'When does it launch?', 'Which cities are coming?', 'Is shipping free?', 'Can I send a gift?', 'Which box fits me?'];
  const plansLine = 'Pay for 6 months and you get 1 extra box free; pay for 12 and you get 2.';

  const A = {
    greeting: () => ({ html: "<p>Hi! I'm Marlo. Ask me about the cities, what's in a box, plans and prices, shipping or the launch.</p>", chips: CHIPS }),
    thanks: () => ({ html: '<p>Anytime! What else would you like to know?</p>', chips: CHIPS.slice(0, 4) }),
    bye: () => ({ html: `<p>See you in ${month(CITIES[0])}, when Box 001 takes off!</p>`, actions: [{ label: 'Join the waitlist', act: 'go:waitlist' }] }),
    marlo: () => ({
      html: "<p>I'm Marlo, Marlowby's cloud pilot. I fly every box from its city to your door.</p><p>I answer from what's on this site with prepared answers, so I'm not a live AI. Ask me about cities, boxes, plans or shipping!</p>",
      chips: CHIPS.slice(0, 4)
    }),
    real: () => ({ html: "<p>Marlowby is a concept for a company that hasn't launched yet. The businesses on this site are fictional, and the checkout is a demo: no card details are collected and no real order is placed.</p>" }),
    quiz: () => ({ html: "<p>Try the city quiz: three quick taps and I'll pick the box that fits you.</p>", actions: [{ label: 'Take the quiz', act: 'go:quiz' }] }),
    gift: () => ({ html: '<p>Yes! At checkout, choose <b>As a gift</b> and write a message for the printed note that goes in the box.</p>', actions: [{ label: 'Try the demo checkout', act: 'go:demo-order' }] }),
    diet: () => ({
      html: `<p>Checkout has a <b>Tastes and needs</b> step where you can mark ${listJoin(PREFERENCES.map((p) => p.toLowerCase()), 'or')}.</p>`,
      actions: [{ label: 'See the checkout', act: 'go:demo-order' }]
    }),
    skip: () => ({ html: '<p>You can skip, pause or switch your plan whenever you like.</p>', actions: [{ label: 'See the plans', act: 'go:subscriptions' }] }),
    price: () => ({
      html: `<p>Every box costs the same, whichever city it's from:</p><ul>${PLANS.map((p) => `<li><b>${esc(p.name)}</b>: $${p.price} a box, ${esc(p.goods)}${p.featured ? ' (most popular)' : ''}</li>`).join('')}</ul><p>${plansLine}</p>`,
      actions: [{ label: 'Compare the plans', act: 'go:subscriptions' }],
      chips: ['Tell me about Voyager', 'How much is Explorer for a year?']
    }),
    shipping: (q) => ({
      html: has(q, ['international', 'canada', 'mexico', 'uk', 'europe', 'abroad', 'overseas', 'outside the us'])
        ? '<p>For now, Marlowby ships to the 50 U.S. states only. Shipping there is free, in recyclable, compostable packaging.</p>'
        : '<p>Shipping is free to all 50 U.S. states, and every box is packed in recyclable, compostable packaging.</p>',
      chips: ['When does it launch?', "What's in the first box?"]
    }),
    eco: () => ({ html: '<p>Nothing wasted: every box is packed in recyclable, compostable packaging.</p>' }),
    giveback: () => ({ html: '<p>Every box gives back: each one helps fund a community grant in its city.</p>' }),
    makers: () => ({
      html: "<p>Only independents: locally owned businesses with fewer than 50 employees. Marlowby buys every item upfront, at the maker's own price, so makers are paid first.</p>",
      chips: ['Who makes the Austin box?', "What's in the first box?"]
    }),
    experience: () => ({
      html: `<p>Every box includes a local experience, like a walking guide, an event voucher or a lesson:</p><ul>${CITIES.map((c) => `<li>${esc(c.short)}: ${esc(c.experience.name)}</li>`).join('')}</ul>`
    }),
    playlist: () => ({ html: `<p>${esc(INSIDE[3]?.text || 'Scan the lid to hear local artists while you unbox.')}</p>` }),
    inside: () => ({
      html: `<p>Every box has:</p><ul>${INSIDE.map((x) => `<li><b>${esc(x.title)}</b>: ${esc(x.text)}</li>`).join('')}</ul><p>How many items depends on your plan. Ask me about a city to see its box.</p>`,
      chips: ["What's in the Seattle box?", "What's in the first box?", 'How much is it?']
    }),
    contact: () => ({
      html: '<p>Write to <b>hello@marlowby.com</b> about boxes, gifts or the launch. Makers can reach <b>makers@marlowby.com</b>.</p>',
      actions: [{ label: 'Go to Contact', act: 'go:contact' }]
    }),
    privacy: () => ({
      html: '<p>Marlowby only uses your email for launch news. On this concept site, your waitlist email, votes and demo orders stay in your own browser and are never sent anywhere.</p>',
      actions: [{ label: 'Read the privacy page', act: 'page:privacy.html' }]
    }),
    waitlist: () => ({ html: `<p>Join the waitlist and your first box is free when Box 001 ships from ${esc(CITIES[0].city)} in ${esc(CITIES[0].ships)}.</p>`, actions: [{ label: 'Join the waitlist', act: 'go:waitlist' }] }),
    vote: () => ({
      html: `<p>You can help pick the stops after the 2027 route. Up for a vote: ${listJoin(INITIAL_CITY_VOTES.map((v) => esc(v.name.split(',')[0])))}.</p>`,
      actions: [{ label: 'Vote for a city', act: 'go:community' }]
    }),
    demo: () => ({
      html: '<p>Ordering opens at launch. Until then you can try the demo checkout: pick a plan and a city, place a pretend order and follow the box to your door. Nothing is charged.</p>',
      actions: [{ label: 'Try the demo checkout', act: 'go:demo-order' }]
    }),
    launch: () => ({
      html: `<p>Box 001 ships from <b>${esc(CITIES[0].city)}</b> in <b>${esc(CITIES[0].ships)}</b>. Then a new city ships every month, through ${esc(CITIES[CITIES.length - 1].ships)}.</p><p>Waitlist members get their first box free.</p>`,
      actions: [{ label: 'Join the waitlist', act: 'go:waitlist' }, { label: 'See the route', act: 'go:route' }]
    }),
    route: () => ({
      html: `<p>The 2027 route has ${CITIES.length} cities, one a month:</p><ul>${CITIES.map((c) => `<li><b>${esc(month(c))}</b>: ${esc(c.city)}</li>`).join('')}</ul>`,
      actions: [{ label: 'See the route map', act: 'go:route' }],
      chips: ["What's in the Austin box?", 'Which box fits me?']
    }),
    about: () => ({
      html: '<p>Marlowby is a monthly box of local food, handmade goods and culture from a different U.S. city. Local scouts find independent makers, pay them upfront and pack their city into a box that ships free.</p>',
      actions: [{ label: 'How it works', act: 'go:how-it-works' }],
      chips: ['Which cities are coming?', 'How much is it?']
    })
  };

  function cityAnswer(list, topic) {
    if (list.length > 1) {
      return {
        html: `<p>${list.slice(0, 4).map((c) => `The <b>${esc(c.box)}</b> box from ${esc(c.city)} ships in ${esc(c.ships)}.`).join(' ')}</p>`,
        actions: list.slice(0, 3).map((c) => ({ label: `Open the ${c.short} box`, act: `city:${c.id}` }))
      };
    }
    const c = list[0];
    lastCity = c;
    const open = [{ label: `Open the ${c.short} box`, act: `city:${c.id}` }, { label: 'Start a demo order', act: `order:${c.id}` }];
    if (topic === 'launch' || topic === 'shipping' || topic === 'route') {
      return {
        html: `<p>The <b>${esc(c.box)}</b> box from ${esc(c.city)} ships in <b>${esc(c.ships)}</b>${c.number === 1 ? ". It's Box 001, the very first box" : ''}. Shipping is free to all 50 states.</p>`,
        actions: open.slice(0, 1),
        chips: [`What's in the ${c.short} box?`, 'How much is it?']
      };
    }
    if (topic === 'price') {
      return { html: `<p>Every city box costs the same: ${listJoin(PLANS.map((p) => `${esc(p.name)} $${p.price}`), 'or')} a box. The ${esc(c.box)} box is no different.</p>`, actions: [{ label: 'Compare the plans', act: 'go:subscriptions' }] };
    }
    if (topic === 'makers') {
      return {
        html: `<p>The ${esc(c.box)} box is packed by ${c.makers} local makers, including:</p><ul>${c.businesses.map((b) => `<li><b>${esc(b.name)}</b>: ${esc(b.kind)}</li>`).join('')}</ul>`,
        actions: open.slice(0, 1)
      };
    }
    const items = [...c.items, c.experience];
    return {
      html: `<p><b>${esc(c.box)}</b>, ${esc(c.city)} · Box ${pad3(c.number)}, ships ${esc(c.ships)}</p><p>${esc(c.tagline)}</p><ul>${items.map((it) => `<li>${esc(it.name)}${it === c.experience ? ' <small>(local experience)</small>' : ''}</li>`).join('')}</ul>`,
      actions: open,
      chips: ['When does it ship?', 'Who makes it?', 'Which box fits me?']
    };
  }

  function planAnswer(plan, q) {
    const yearly = has(q, ['year', 'yearly', 'annual', 'annually', 'a year', '12 months', 'twelve months']);
    const half = has(q, ['6 months', 'six months', 'half a year', 'half year']);
    const bill = yearly ? BILLING.find((b) => b.months === 12) : half ? BILLING.find((b) => b.months === 6) : null;
    let extra = `<p>${plansLine}</p>`;
    if (bill) {
      const charge = plan.price * bill.months;
      const boxes = bill.months + bill.free;
      extra = `<p>Paying for ${esc(bill.label)} is <b>$${charge.toLocaleString('en-US')}</b> for ${boxes} boxes (${bill.free} free), which works out to about $${(charge / boxes).toFixed(2)} a box.</p>`;
    }
    return {
      html: `<p><b>${esc(plan.name)}</b> is <b>$${plan.price}</b> a box. ${esc(plan.blurb)}</p><ul>${plan.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${extra}`,
      actions: [{ label: 'See the plans', act: 'go:subscriptions' }]
    };
  }

  function fallback() {
    return {
      html: "<p>I'm not sure about that one. I know about the 8 cities, what's in each box, plans and prices, shipping, gifts and the launch. Try one of these:</p>",
      chips: CHIPS
    };
  }

  let lastCity = null;
  const FOLLOW_UPS = new Set(['inside', 'makers', 'shipping', 'launch', 'price', 'route', 'experience']);

  /** The whole brain: turns a question into an answer ({ html, actions, chips }). */
  function answer(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    const q = normalize(text);
    const topics = topicScores(q);
    const top = topics[0]?.name;
    const social = ['greeting', 'thanks', 'bye'];
    const real = topics.filter((t) => !social.includes(t.name));
    const cities = citiesIn(text, q);
    if (cities.length) return cityAnswer(cities, real[0]?.name);
    const vote = voteCityIn(q);
    if (vote) {
      return { html: `<p>${esc(vote.name)} isn't on the 2027 route yet, but it's up for a vote right now: ${esc(vote.note)}.</p>`, actions: [{ label: 'Vote for it', act: 'go:community' }] };
    }
    const plan = planIn(q);
    if (plan) return planAnswer(plan, q);
    // "When does it ship?" right after asking about a city (but "is this a real company?" is not about the city)
    const t = real[0]?.name;
    const aboutTheCity = FOLLOW_UPS.has(t) && !(t === 'launch' && has(q, ['launch', 'launching']));
    if (lastCity && aboutTheCity && has(q, ['it', 'that', 'this', 'there', 'that box', 'this box', 'they', 'them'])) return cityAnswer([lastCity], t);
    if (real.length) return A[t](q);
    const hits = itemHits(q);
    if (hits.length) {
      return {
        html: `<ul>${hits.slice(0, 5).map((h) => `<li><b>${esc(h.it.name)}</b> is in the ${esc(h.c.box)} box from ${esc(h.c.city)} (${esc(h.c.ships)}).</li>`).join('')}</ul>`,
        actions: [...new Set(hits.map((h) => h.c))].slice(0, 2).map((c) => ({ label: `Open the ${c.short} box`, act: `city:${c.id}` }))
      };
    }
    const maker = makerHit(q);
    if (maker) return { html: `<p><b>${esc(maker.b.name)}</b> (${esc(maker.b.kind)}) is one of the makers in the ${esc(maker.c.box)} box from ${esc(maker.c.city)}.</p>`, actions: [{ label: `Open the ${maker.c.short} box`, act: `city:${maker.c.id}` }] };
    if (top) return A[top](q);
    return fallback();
  }

  /* =========================================================
     The chat window
     ========================================================= */

  const CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const SEND = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  document.body.insertAdjacentHTML(
    'beforeend',
    `<button type="button" class="ask-launch" id="ask-launch" aria-haspopup="dialog" aria-expanded="false" aria-controls="ask-panel">
      <span class="ask-launch-face" aria-hidden="true">${logoMarkSVG(40)}</span><span class="ask-launch-label">Ask Marlo</span>
    </button>
    <section class="ask-panel" id="ask-panel" role="dialog" aria-modal="false" aria-labelledby="ask-title" hidden>
      <header class="ask-head">
        <span class="ask-head-face" aria-hidden="true">${logoMarkSVG(40)}</span>
        <div><h2 class="ask-title" id="ask-title">Ask Marlo</h2><p class="ask-sub">Prepared answers from this site, not a live AI</p></div>
        <button type="button" class="ask-close" aria-label="Close Ask Marlo">${CLOSE}</button>
      </header>
      <div class="ask-log" id="ask-log" role="log" aria-live="polite"></div>
      <form class="ask-form" id="ask-form" autocomplete="off">
        <label class="sr-only" for="ask-input">Ask Marlo a question</label>
        <input id="ask-input" type="text" maxlength="200" placeholder="Ask about cities, boxes, plans…" enterkeyhint="send" />
        <button type="submit" class="ask-send" aria-label="Send">${SEND}</button>
      </form>
    </section>`
  );
  const launchBtn = document.getElementById('ask-launch');
  const panel = document.getElementById('ask-panel');
  const log = document.getElementById('ask-log');
  const form = document.getElementById('ask-form');
  const input = document.getElementById('ask-input');
  let isOpen = false;
  let busy = false;

  function addMessage(who, html) {
    const el = document.createElement('div');
    el.className = `ask-msg ask-msg--${who}`;
    if (who === 'you') {
      el.innerHTML = '<div class="ask-bubble"><span class="sr-only">You asked: </span><span class="ask-text"></span></div>';
      el.querySelector('.ask-text').textContent = html; // what the visitor typed is never treated as HTML
    } else {
      el.innerHTML = `<span class="ask-av" aria-hidden="true">${logoMarkSVG(30)}</span><div class="ask-bubble"><span class="sr-only">Marlo: </span>${html}</div>`;
    }
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function showAnswer(res) {
    log.querySelectorAll('.ask-chips').forEach((c) => c.remove()); // only the newest suggestions stay
    const acts = (res.actions || []).map((a) => `<button type="button" class="ask-act" data-act="${esc(a.act)}">${esc(a.label)}</button>`).join('');
    addMessage('marlo', res.html + (acts ? `<div class="ask-actions">${acts}</div>` : ''));
    if (res.chips?.length) {
      const chips = document.createElement('div');
      chips.className = 'ask-chips';
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', 'Suggested questions');
      chips.innerHTML = res.chips.map((c) => `<button type="button" class="ask-chip" data-ask="${esc(c)}">${esc(c)}</button>`).join('');
      log.appendChild(chips);
      log.scrollTop = log.scrollHeight;
    }
  }

  function ask(text) {
    const t = String(text || '').trim().slice(0, 200);
    if (!t || busy) return;
    addMessage('you', t);
    input.value = '';
    const res = answer(t) || fallback();
    busy = true;
    const typing = document.createElement('div');
    typing.className = 'ask-msg ask-msg--marlo ask-typing';
    typing.setAttribute('aria-hidden', 'true');
    typing.innerHTML = `<span class="ask-av">${logoMarkSVG(30)}</span><div class="ask-bubble"><span></span><span></span><span></span></div>`;
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      showAnswer(res);
      busy = false;
    }, reduceMotion ? 0 : Math.min(1000, 380 + res.html.length * 0.9));
  }

  function openAsk() {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    launchBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('ask-open');
    if (!log.children.length) showAnswer({ html: "<p>Hi, I'm Marlo! Ask me anything about Marlowby: the 8 cities, what's in each box, plans, shipping or the launch.</p>", chips: CHIPS });
    ui.layerOpened('ask');
    setTimeout(() => input.focus({ preventScroll: true }), 80);
  }

  function closeAsk({ fromHistory = false, then } = {}) {
    if (!isOpen) {
      if (then) then();
      return;
    }
    isOpen = false;
    panel.classList.remove('is-open');
    launchBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('ask-open');
    setTimeout(() => { if (!isOpen) panel.hidden = true; }, 280);
    if (fromHistory) {
      if (then) then();
    } else ui.layerClosed('ask', then);
    if (launchBtn.classList.contains('is-shown')) launchBtn.focus({ preventScroll: true });
  }
  ui.layerClosers.ask = () => closeAsk({ fromHistory: true });

  function act(action) {
    const [kind, value] = action.split(':');
    if (kind === 'city') {
      ui.openCityModal(value); // opens on top of the chat; closing it comes back here
      return;
    }
    if (kind === 'page') {
      window.location.href = `./${value}`;
      return;
    }
    const go = () => {
      if (kind === 'order') ui.startOrderWithCity(value);
      else {
        ui.scrollToSection(value);
        if (value === 'waitlist') setTimeout(() => document.getElementById('waitlist-email')?.focus({ preventScroll: true }), 800);
      }
    };
    if (isPhone()) closeAsk({ then: go }); // on a phone the chat covers the page
    else go();
  }

  launchBtn.addEventListener('click', openAsk);
  panel.querySelector('.ask-close').addEventListener('click', () => closeAsk());
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeAsk();
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
  });
  log.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-ask]');
    if (chip) {
      ask(chip.dataset.ask);
      return;
    }
    const button = e.target.closest('[data-act]');
    if (button) act(button.dataset.act);
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ask-open]')) openAsk();
  });

  // The button waits until the film is over, so it never covers the film's controls
  const film = document.getElementById('top');
  if (film && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => launchBtn.classList.toggle('is-shown', !entry.isIntersecting)).observe(film);
  } else launchBtn.classList.add('is-shown');

  window.Marlowby.askMarlo = { answer, open: openAsk, close: closeAsk };
})();
