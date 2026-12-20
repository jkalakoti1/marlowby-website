// "Nimbus", Marlowby's cloud pilot: a puffy cloud in a leather flying cap and a red scarf.
// Ported from the Next.js site's Mascot and LogoMark components. Decorative only.
(() => {
  'use strict';

const INK = '#1C2F4D';

const PUFFS = `
  <circle cx="62" cy="104" r="28" />
  <circle cx="94" cy="76" r="38" />
  <circle cx="134" cy="80" r="30" />
  <circle cx="160" cy="106" r="24" />
  <rect x="40" y="98" width="142" height="40" rx="20" />`;

function face(mood) {
  if (mood === 'lost') {
    return `
      <g class="mascot-eyes" fill="${INK}">
        <circle cx="88" cy="96" r="4.5" /><circle cx="118" cy="96" r="4.5" />
      </g>
      <path d="M86 86l8-3M116 83l8 3" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" />
      <path d="M96 112c4-3 10-3 14 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round" />`;
  }
  if (mood === 'happy') {
    return `
      <path d="M82 98c3-6 10-6 13 0M112 98c3-6 10-6 13 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round" />
      <path d="M94 108c4 8 16 8 20 0Z" fill="${INK}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M98 112c3 2 8 2 11 0" stroke="#EE6A5A" stroke-width="2.6" stroke-linecap="round" />`;
  }
  return `
    <g class="mascot-eyes" fill="${INK}">
      <ellipse cx="88" cy="97" rx="4.6" ry="6" /><ellipse cx="118" cy="97" rx="4.6" ry="6" />
      <circle cx="89.6" cy="94.6" r="1.6" fill="#fff" /><circle cx="119.6" cy="94.6" r="1.6" fill="#fff" />
    </g>
    <path d="M96 108c4 5 10 5 14 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round" />`;
}

/** The inner drawing (no <svg> wrapper), in a 220 x 170 box. */
function mascotInner(mood = 'fly') {
  return `
    <g class="mascot-body">
      ${mood === 'fly' ? `<g class="mascot-speed" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".28"><path d="M6 92h20" /><path d="M2 110h26" /><path d="M10 128h16" /></g>` : ''}
      <g class="mascot-scarf">
        <path d="M70 128c-16-2-30 6-46 2 6 8 4 14-4 20 18 2 32-6 50-12Z" fill="#EE6A5A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" />
        <path d="M40 134c-6 4-10 8-14 14" stroke="#C94B3C" stroke-width="2" fill="none" stroke-linecap="round" />
      </g>
      <g stroke="${INK}" stroke-width="6" fill="${INK}">${PUFFS}</g>
      <g fill="#fff">${PUFFS}</g>
      <path d="M48 124c30 10 100 10 128 0v4a18 18 0 0 1-18 10H66a18 18 0 0 1-18-14Z" fill="#E4EFFF" />
      <path d="M64 122c18 8 40 10 60 6l2 10c-22 4-46 2-64-6Z" fill="#EE6A5A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" />
      <circle cx="72" cy="130" r="5" fill="#C94B3C" stroke="${INK}" stroke-width="2.2" />
      <g class="mascot-arm">
        <path d="M168 104c4-12 10-22 18-24 6-1 9 4 7 10-2 8-10 16-18 20Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" />
        <path d="M185 84c2-3 6-4 7-1" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" />
      </g>
      <path d="M60 66c2-26 26-40 48-36 16 3 26 14 28 30-24-6-52-5-76 6Z" fill="#B9774B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M74 48c10-8 24-11 36-8" stroke="#D99B6C" stroke-width="3" fill="none" stroke-linecap="round" />
      <path d="M60 66c-4 8-4 16 0 22l8-3c-2-6-2-12 0-17Z" fill="#9C5F38" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M66 60c16-6 46-8 66-2" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" />
      <g stroke="${INK}" stroke-width="2.6"><circle cx="88" cy="56" r="10" fill="#BFE0FF" /><circle cx="112" cy="55" r="10" fill="#BFE0FF" /></g>
      <path d="M84 52a5 5 0 0 1 5-3M108 51a5 5 0 0 1 5-3" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <g class="mascot-face">
        ${face(mood)}
        <circle cx="76" cy="108" r="6" fill="#FFB3C1" opacity=".75" />
        <circle cx="130" cy="108" r="6" fill="#FFB3C1" opacity=".75" />
      </g>
      ${mood === 'lost' ? `<text x="150" y="44" class="mascot-q" fill="${INK}">?</text>` : ''}
    </g>`;
}

function mascotSVG(mood = 'fly', className = '') {
  return `<svg class="mascot mascot-${mood} ${className}" viewBox="0 0 220 170" aria-hidden="true" focusable="false">${mascotInner(mood)}</svg>`;
}

const LOGO_PUFFS = `
  <circle cx="16" cy="29" r="7" /><circle cx="23" cy="22" r="10" /><circle cx="32" cy="23" r="8" />
  <circle cx="37" cy="30" r="6" /><rect x="10" y="27" width="31" height="11" rx="5.5" />`;

function logoMarkSVG(size = 36) {
  return `
    <svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="23" fill="#EAF2FF" />
      <g stroke="${INK}" stroke-width="3" fill="${INK}">${LOGO_PUFFS}</g>
      <g fill="#fff">${LOGO_PUFFS}</g>
      <path d="M14 22c1-8 9-12 16-9 3 2 5 4 5 7-7-2-15-1-21 2Z" fill="#B9774B" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" />
      <circle cx="21" cy="17.5" r="2.8" fill="#BFE0FF" stroke="${INK}" stroke-width="1.1" />
      <circle cx="27.5" cy="17" r="2.8" fill="#BFE0FF" stroke="${INK}" stroke-width="1.1" />
      <g class="logo-eyes" fill="${INK}"><circle cx="22" cy="28" r="1.5" /><circle cx="29.5" cy="28" r="1.5" /></g>
      <circle cx="19" cy="31.5" r="1.7" fill="#FFB3C1" /><circle cx="32.5" cy="31.5" r="1.7" fill="#FFB3C1" />
      <path d="M24.3 31.2q1.5 1.6 3 0" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" />
    </svg>`;
}

  window.Marlowby = Object.assign(window.Marlowby || {}, { mascotInner, mascotSVG, logoMarkSVG });
})();
