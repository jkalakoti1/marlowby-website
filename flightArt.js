export const CITY_FLIGHT_META = {
  portland: {
    airportCode: 'PDX',
    flightTime: 'Air Route 01 · Pacific NW',
    mapX: 86,
    mapY: 74
  },
  austin: {
    airportCode: 'AUS',
    flightTime: 'Air Route 02 · Hill Country',
    mapX: 318,
    mapY: 238
  },
  chicago: {
    airportCode: 'ORD',
    flightTime: 'Air Route 03 · Great Lakes',
    mapX: 404,
    mapY: 118
  },
  'new-orleans': {
    airportCode: 'MSY',
    flightTime: 'Air Route 04 · Gulf Coast',
    mapX: 400,
    mapY: 244
  },
  'santa-fe': {
    airportCode: 'SAF',
    flightTime: 'Air Route 05 · High Desert',
    mapX: 214,
    mapY: 184
  },
  burlington: {
    airportCode: 'BTV',
    flightTime: 'Air Route 06 · Champlain Sky',
    mapX: 548,
    mapY: 76
  },
  savannah: {
    airportCode: 'SAV',
    flightTime: 'Air Route 07 · Atlantic Coast',
    mapX: 492,
    mapY: 218
  },
  minneapolis: {
    airportCode: 'MSP',
    flightTime: 'Air Route 08 · Upper Midwest',
    mapX: 350,
    mapY: 84
  }
};

// Minimal fine-line architectural & landscape art per city (88x56 viewBox)
export const CITY_LINE_ART = {
  portland: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 44h76" opacity="0.4"/>
      <path d="M18 44V26l7-8 7 8v18"/>
      <path d="M25 18v-5m-3 9h6" opacity="0.6"/>
      <path d="M36 44C44 26 56 26 64 44"/>
      <path d="M44 29v15m12-15v15" opacity="0.55"/>
      <path d="M68 44l6-14 6 14"/>
      <path d="M14 13c3-4 9-4 12 0 4-3 10-1 11 3" opacity="0.55"/>
    </svg>
  `,
  austin: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="62" cy="18" r="8" opacity="0.75"/>
      <path d="M6 42c12-7 22-7 34 0 12-7 26-6 42 0" opacity="0.6"/>
      <path d="M16 46c10-3 20-3 30 0 12 3 22 3 34 0" opacity="0.35"/>
      <path d="M24 22c3-2 6-1 8 1 2-2 5-3 8-1" opacity="0.7"/>
      <path d="M36 14c2-1.5 4-1 5 .5 1.5-1.5 3.5-2 5-.5" opacity="0.45"/>
    </svg>
  `,
  chicago: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 46h72" opacity="0.4"/>
      <path d="M16 46V26h10v20"/>
      <path d="M30 46V16h12v30"/>
      <path d="M34 16V9m4 7V11" opacity="0.7"/>
      <path d="M46 46V22h11v24"/>
      <path d="M61 46V30h10v16"/>
      <path d="M12 51c14-3 28-3 42 0 10 2 18 2 24 0" opacity="0.38"/>
    </svg>
  `,
  'new-orleans': `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M64 14a9 9 0 1 0 8 12 7 7 0 0 1-8-12Z" opacity="0.8"/>
      <path d="M12 46h52" opacity="0.45"/>
      <path d="M16 46V24h44v22"/>
      <path d="M14 24h48M16 34h44" opacity="0.7"/>
      <path d="M24 34v12m14-12v12m14-12v12" opacity="0.5"/>
      <path d="M24 24c0-4 6-4 6 0m8 0c0-4 6-4 6 0m8 0c0-4 6-4 6 0" opacity="0.6"/>
    </svg>
  `,
  'santa-fe': `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 44l18-16 14 10 16-14 24 20" opacity="0.45"/>
      <path d="M22 44V30h28v14"/>
      <path d="M28 30v-7h16v7"/>
      <path d="M24 26h4m20 0h4m-26 9h4m16 0h4" opacity="0.65"/>
      <circle cx="68" cy="15" r="5" opacity="0.7"/>
    </svg>
  `,
  burlington: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M10 38l18-18 14 12 18-16 18 22" opacity="0.6"/>
      <path d="M10 44c16-3 32-3 48 0 8 1.5 15 1.5 22 0" opacity="0.45"/>
      <path d="M44 40V22l11 15H44Z"/>
      <path d="M39 40h20" opacity="0.65"/>
    </svg>
  `,
  savannah: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 46h64" opacity="0.4"/>
      <path d="M44 46V26"/>
      <path d="M44 26c-8-10-22-8-26 2 6-1 10 2 12 6"/>
      <path d="M44 26c8-10 22-8 26 2-6-1-10 2-12 6"/>
      <path d="M24 29v7m8-8v8m24-7v7m8-6v6" opacity="0.55"/>
    </svg>
  `,
  minneapolis: `
    <svg viewBox="0 0 88 56" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 40c14-12 30-14 44-4" opacity="0.75"/>
      <path d="M58 36c4-3 10-3 14 0-3 4-9 5-14 0Z"/>
      <path d="M10 47c14-3 28-3 42 0 12 2.5 22 2 30-1" opacity="0.45"/>
      <path d="M22 24l5-10 5 10m34-4l4-8 4 8" opacity="0.55"/>
    </svg>
  `
};
