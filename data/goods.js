// Illustrated box items, one drawing per item kind, in the ink-outline style of the
// Next.js site's goods (coffee, jam, spice and grain come from there; the rest are drawn to match).
// Every drawing sits in a 64 x 64 box.
(() => {
  'use strict';
  const { GOOD_ART_BASE } = window.Marlowby;

const INK = '#1C2F4D';
const ink = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const thin = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

const EXTRA = {
  // Honey / syrup jar with a dipper
  droplet: `
    <rect x="16" y="24" width="30" height="32" rx="8" fill="#FFE3A3" ${ink}/>
    <path d="M18 36h26v12a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z" fill="#F5B83D"/>
    <rect x="14" y="18" width="34" height="8" rx="3" fill="#E9A92F" ${ink}/>
    <rect x="22" y="32" width="18" height="10" rx="3" fill="#fff" ${thin}/>
    <path d="M28 37h6" stroke="#E9A92F" stroke-width="2" stroke-linecap="round"/>
    <g class="gd-wiggle">
      <path d="M44 6l-6 20" stroke="#B9774B" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="37" cy="27" rx="4" ry="5" fill="#B9774B" ${thin}/>
      <path d="M34 25h6M34 29h6" stroke="#8A5A3B" stroke-width="1.2"/>
    </g>`,
  // Black and white cookie
  cookie: `
    <circle cx="32" cy="34" r="20" fill="#FFF4DC" ${ink}/>
    <path d="M32 14a20 20 0 0 1 0 40Z" fill="#3A2A22"/>
    <circle cx="32" cy="34" r="20" fill="none" ${ink}/>
    <path d="M32 14v40" ${thin}/>
    <circle cx="24" cy="28" r="1.6" fill="#E9C79E"/><circle cx="22" cy="40" r="1.4" fill="#E9C79E"/>
    <path d="M38 26q4 2 6 6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`,
  // Screen-printed tote / print
  palette: `
    <path d="M24 20q0-12 8-12t8 12" fill="none" ${ink}/>
    <path d="M14 20h36l-3 38H17Z" fill="#F2F7FF" ${ink}/>
    <rect x="21" y="28" width="22" height="20" rx="3" fill="#4C8DFF" ${thin}/>
    <path d="M23 46l6-8 4 5 3-3 5 6Z" fill="#fff"/>
    <circle cx="37" cy="33" r="2.6" fill="#F5B83D"/>`,
  // Vinyl record in a sleeve
  music: `
    <rect x="8" y="14" width="34" height="38" rx="4" fill="#FF9F6E" ${ink}/>
    <path d="M14 22h14M14 28h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <g class="gd-spin">
      <circle cx="40" cy="33" r="17" fill="#1C2F4D" ${ink}/>
      <circle cx="40" cy="33" r="12" fill="none" stroke="#3B4E70" stroke-width="1.2"/>
      <circle cx="40" cy="33" r="6" fill="#EE6A5A"/>
      <circle cx="40" cy="33" r="1.6" fill="#fff"/>
      <path d="M30 26a12 12 0 0 1 6-5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".5" fill="none"/>
    </g>`,
  // Nut brittle shards
  nut: `
    <path d="M10 40l14-16 18 4 10 14-12 12-24-2Z" fill="#E9B44A" ${ink}/>
    <path d="M14 40l10-12M30 28l6 22M42 32l6 10" stroke="#C98A2B" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="22" cy="40" rx="4" ry="3" fill="#B9774B" ${thin}/>
    <ellipse cx="36" cy="40" rx="4" ry="3" fill="#B9774B" ${thin}/>
    <ellipse cx="44" cy="46" rx="3.4" ry="2.6" fill="#B9774B" ${thin}/>
    <path d="M28 10l4 6 6-2" stroke="#F5B83D" stroke-width="2" stroke-linecap="round" fill="none" class="gd-twinkle"/>`,
  // Fruit butter jar with a passion fruit slice
  citrus: `
    <rect x="12" y="24" width="28" height="32" rx="7" fill="#FFE7C7" ${ink}/>
    <path d="M14 36h24v12a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6Z" fill="#F5B83D"/>
    <rect x="10" y="18" width="32" height="8" rx="3" fill="#E8789A" ${ink}/>
    <rect x="17" y="31" width="18" height="10" rx="3" fill="#fff" ${thin}/>
    <g class="gd-wiggle">
      <circle cx="46" cy="44" r="11" fill="#8E62D9" ${ink}/>
      <circle cx="46" cy="44" r="7.5" fill="#FFD84A"/>
      <circle cx="44" cy="42" r="1.3" fill="#1C2F4D"/><circle cx="48" cy="45" r="1.3" fill="#1C2F4D"/><circle cx="45" cy="47" r="1.3" fill="#1C2F4D"/>
    </g>`,
  // Salsa verde jar with a leaf
  leaf: `
    <rect x="16" y="22" width="32" height="34" rx="8" fill="#E6F5E9" ${ink}/>
    <path d="M18 34h28v14a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z" fill="#4FB984"/>
    <rect x="14" y="16" width="36" height="8" rx="3" fill="#2FAE7D" ${ink}/>
    <rect x="22" y="29" width="20" height="10" rx="3" fill="#fff" ${thin}/>
    <path d="M26 34h12" stroke="#EE6A5A" stroke-width="2" stroke-linecap="round"/>
    <path class="gd-wiggle" d="M46 14q12-4 12 8-10 4-12-8Z" fill="#3FA672" ${thin}/>`,
  // Mini neon sign
  sparkles: `
    <rect x="8" y="16" width="48" height="34" rx="8" fill="#2A1F4A" ${ink}/>
    <path class="gd-neon" d="M20 40l6-14 6 14M22 35h8M38 26v14h8" fill="none" stroke="#FF8FB4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20 50l-4 8M44 50l4 8" ${thin}/>
    <path class="gd-twinkle" d="M52 8c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5Z" fill="#FFD84A"/>`,
  // Enamel pin
  gem: `
    <path d="M32 8l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill="#E8644A" ${ink}/>
    <path d="M32 15l3.5 7 7.5 1-5.5 5 1.2 7.5-6.7-3.5-6.7 3.5 1.2-7.5-5.5-5 7.5-1Z" fill="#FFD84A"/>
    <rect x="28" y="46" width="8" height="10" rx="2" fill="#95A2B6" ${thin}/>
    <path class="gd-twinkle" d="M50 40c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5Z" fill="#fff" stroke="${INK}" stroke-width="1"/>`,
  // Folded walking map with a pin
  map: `
    <path d="M8 18l16-6 16 6 16-6v36l-16 6-16-6-16 6Z" fill="#FFF7EC" ${ink}/>
    <path d="M24 12v36M40 18v36" ${thin}/>
    <path d="M12 38q8-10 16-2t18-10" stroke="#EE6A5A" stroke-width="2" stroke-dasharray="3 4" fill="none" stroke-linecap="round" class="gd-dash"/>
    <g class="gd-hop">
      <path d="M46 26c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12Z" fill="#4C8DFF" ${thin}/>
      <circle cx="46" cy="14" r="2.6" fill="#fff"/>
    </g>`,
  // Event ticket
  ticket: `
    <g transform="rotate(-10 32 32)">
      <path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8Z" fill="#F5B83D" ${ink}/>
      <path d="M40 20v24" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 3"/>
      <path d="M14 28h20M14 34h14" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="48" cy="32" r="3.4" fill="#EE6A5A"/>
    </g>`
};

const ALIASES = { wheat: 'grain', grape: 'jam', flame: 'spice' };

function goodArt(kind) {
  const base = ALIASES[kind] || kind;
  const inner = EXTRA[base] || GOOD_ART_BASE[base] || GOOD_ART_BASE.recipe;
  return `<svg class="good-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${inner}</svg>`;
}

  window.Marlowby = Object.assign(window.Marlowby || {}, { goodArt });
})();
