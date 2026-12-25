// Marlowby: "Explore your city, one box at a time."
// Content matches the pitch deck and the Next.js site (lib/data.ts): the 2027 launch route,
// Taster / Explorer / Voyager plans and Box 001 from New York City.
// Concept site: every business here is fictional and illustrative.
(() => {
  'use strict';

const CITIES = [
  {
    id: 'new-york',
    city: 'New York City',
    short: 'New York',
    state: 'New York',
    stateAbbr: 'NY',
    region: 'Northeast',
    code: 'JFK',
    color: '#2F6FEB',
    tint: '#E4EFFC',
    box: 'Big Apple',
    number: 1,
    ships: 'May 2027',
    season: 'Spring',
    makers: 7,
    tagline: 'Bagels, street food and five boroughs full of makers.',
    note: "Bagels for breakfast, a street art walk in Brooklyn by lunch. Save me a black and white cookie!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Everything bagel seasoning', icon: 'wheat', label: 'Bagel spice' },
      { name: 'Small-batch hot honey', icon: 'droplet', label: 'Hot honey' },
      { name: 'Black and white cookies', icon: 'cookie', label: 'B&W cookies' },
      { name: 'Screen-printed city tote', icon: 'palette', label: 'City tote' }
    ],
    experience: { name: 'Brooklyn street art walk map', icon: 'map', label: 'Street art map' },
    businesses: [
      { name: 'Five Borough Bagel Co.', kind: 'Bagel bakery, Lower East Side' },
      { name: 'Stoop and Stitch', kind: 'Tote makers, Bushwick' }
    ],
    mix: { pantry: 50, handmade: 30, culture: 20 },
    lat: 40.71,
    lon: -74.01
  },
  {
    id: 'seattle',
    city: 'Seattle',
    short: 'Seattle',
    state: 'Washington',
    stateAbbr: 'WA',
    region: 'West',
    code: 'SEA',
    color: '#22A99A',
    tint: '#E3F6F3',
    box: 'Emerald City',
    number: 2,
    ships: 'June 2027',
    season: 'Summer',
    makers: 6,
    tagline: 'Coffee roasters, market stalls and evergreen views of the Sound.',
    note: "Rain on the Sound, espresso in my mug and blackberry jam on everything. Wish you were here!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Small-batch espresso beans', icon: 'coffee', label: 'Espresso beans' },
      { name: 'Wild blackberry jam', icon: 'grape', label: 'Blackberry jam' },
      { name: 'Smoked sea salt', icon: 'droplet', label: 'Sea salt' },
      { name: 'Hand-thrown coffee mug', icon: 'palette', label: 'Coffee mug' }
    ],
    experience: { name: 'Waterfront market tasting map', icon: 'map', label: 'Market map' },
    businesses: [
      { name: 'Rainfall Roasting Co.', kind: 'Coffee roasters, Capitol Hill' },
      { name: 'Salish Sea Pottery', kind: 'Ceramic studio, Ballard' }
    ],
    mix: { pantry: 55, handmade: 30, culture: 15 },
    lat: 47.61,
    lon: -122.33
  },
  {
    id: 'nashville',
    city: 'Nashville',
    short: 'Nashville',
    state: 'Tennessee',
    stateAbbr: 'TN',
    region: 'South',
    code: 'BNA',
    color: '#E9A92F',
    tint: '#FDF3DE',
    box: 'Music City',
    number: 3,
    ships: 'July 2027',
    season: 'Summer',
    makers: 6,
    tagline: 'Hot chicken spice, honky-tonk records and songs written on Broadway.',
    note: "Hot chicken spice, a fresh vinyl single and a songwriter night on Broadway. Turn it up!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Hot chicken spice blend', icon: 'flame', label: 'Hot chicken spice' },
      { name: 'Tennessee sorghum syrup', icon: 'droplet', label: 'Sorghum syrup' },
      { name: 'Stone-ground grits', icon: 'wheat', label: 'Grits' },
      { name: 'Local-band vinyl single', icon: 'music', label: 'Vinyl single' }
    ],
    experience: { name: 'Songwriter night ticket voucher', icon: 'ticket', label: 'Songwriter night' },
    businesses: [
      { name: 'Cumberland Pepper Co.', kind: 'Spice blender, East Nashville' },
      { name: 'Low Lantern Records', kind: 'Indie record label, 12South' }
    ],
    mix: { pantry: 45, handmade: 25, culture: 30 },
    lat: 36.16,
    lon: -86.78
  },
  {
    id: 'honolulu',
    city: 'Honolulu',
    short: 'Honolulu',
    state: 'Hawaii',
    stateAbbr: 'HI',
    region: 'West',
    code: 'HNL',
    color: '#E8789A',
    tint: '#FCE8EE',
    box: 'Island Aloha',
    number: 4,
    ships: 'August 2027',
    season: 'Summer',
    makers: 5,
    tagline: 'Island coffee, tropical fruit and the aloha spirit of Oahu.',
    note: "Aloha! Island coffee at sunrise and a ukulele lesson by sunset.", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Hawaii-grown coffee', icon: 'coffee', label: 'Island coffee' },
      { name: 'Passion fruit butter', icon: 'citrus', label: 'Fruit butter' },
      { name: 'Macadamia nut brittle', icon: 'nut', label: 'Mac nut brittle' },
      { name: 'Hand-printed tea towel', icon: 'palette', label: 'Tea towel' }
    ],
    experience: { name: 'Beginner ukulele video lesson', icon: 'music', label: 'Ukulele lesson' },
    businesses: [
      { name: 'Makana Fruit Kitchen', kind: 'Fruit butters, Kaimuki' },
      { name: 'Ohana Print Studio', kind: 'Textile printers, Kakaako' }
    ],
    mix: { pantry: 55, handmade: 30, culture: 15 },
    lat: 21.31,
    lon: -157.86
  },
  {
    id: 'boston',
    city: 'Boston',
    short: 'Boston',
    state: 'Massachusetts',
    stateAbbr: 'MA',
    region: 'Northeast',
    code: 'BOS',
    color: '#E8644A',
    tint: '#FCE9E4',
    box: 'Harbor and History',
    number: 5,
    ships: 'September 2027',
    season: 'Fall',
    makers: 6,
    tagline: 'Chowder, cobblestones and the city where American history began.',
    note: "Chowder by the harbor, then the whole Freedom Trail before dinner. History tastes good!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'New England chowder mix', icon: 'wheat', label: 'Chowder mix' },
      { name: 'Cranberry relish', icon: 'grape', label: 'Cranberry relish' },
      { name: 'Boston cream fudge', icon: 'cookie', label: 'Cream fudge' },
      { name: 'Freedom Trail enamel pin', icon: 'gem', label: 'Enamel pin' }
    ],
    experience: { name: 'Freedom Trail walking guide', icon: 'map', label: 'Trail guide' },
    businesses: [
      { name: 'Old Harbor Provisions', kind: 'Chowder kitchen, North End' },
      { name: 'Back Bay Fudge Kitchen', kind: 'Candy makers, Back Bay' }
    ],
    mix: { pantry: 55, handmade: 20, culture: 25 },
    lat: 42.36,
    lon: -71.06
  },
  {
    id: 'austin',
    city: 'Austin',
    short: 'Austin',
    state: 'Texas',
    stateAbbr: 'TX',
    region: 'South',
    code: 'AUS',
    color: '#D9783F',
    tint: '#FBEBDF',
    box: 'Hill Country',
    number: 6,
    ships: 'October 2027',
    season: 'Fall',
    makers: 6,
    tagline: 'Breakfast tacos, barbecue rubs and live music every night of the week.',
    note: "Breakfast tacos, a gig poster for my wall and live music every night of the week.", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Brisket barbecue rub', icon: 'flame', label: 'BBQ rub' },
      { name: 'Roasted salsa verde', icon: 'leaf', label: 'Salsa verde' },
      { name: 'Texas pecan brittle', icon: 'nut', label: 'Pecan brittle' },
      { name: 'Local gig poster print', icon: 'palette', label: 'Gig poster' }
    ],
    experience: { name: 'Live music venue guide', icon: 'music', label: 'Venue guide' },
    businesses: [
      { name: 'Barton Creek Rub Co.', kind: 'Barbecue rubs, East Austin' },
      { name: 'South Congress Print Shop', kind: 'Poster studio, South Congress' }
    ],
    mix: { pantry: 50, handmade: 25, culture: 25 },
    lat: 30.27,
    lon: -97.74
  },
  {
    id: 'las-vegas',
    city: 'Las Vegas',
    short: 'Las Vegas',
    state: 'Nevada',
    stateAbbr: 'NV',
    region: 'West',
    code: 'LAS',
    color: '#D9469E',
    tint: '#FBE4F1',
    box: 'Neon Nights',
    number: 7,
    ships: 'November 2027',
    season: 'Fall',
    makers: 5,
    tagline: 'Desert sunsets, neon lights and kitchens that never close.',
    note: "Desert sunsets, wildflower honey and neon as far as I can see. Bring sunglasses!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Chili-lime desert seasoning', icon: 'flame', label: 'Chili-lime spice' },
      { name: 'Prickly pear candy', icon: 'cookie', label: 'Prickly pear candy' },
      { name: 'Mojave wildflower honey', icon: 'droplet', label: 'Desert honey' },
      { name: 'Mini neon sign night light', icon: 'sparkles', label: 'Neon light' }
    ],
    experience: { name: 'Downtown neon walking map', icon: 'map', label: 'Neon map' },
    businesses: [
      { name: 'Mojave Bloom Honey', kind: 'Beekeepers, Henderson' },
      { name: 'Fremont Glow Works', kind: 'Neon artists, Arts District' }
    ],
    mix: { pantry: 45, handmade: 30, culture: 25 },
    lat: 36.17,
    lon: -115.14
  },
  {
    id: 'new-orleans',
    city: 'New Orleans',
    short: 'New Orleans',
    state: 'Louisiana',
    stateAbbr: 'LA',
    region: 'South',
    code: 'MSY',
    color: '#8E62D9',
    tint: '#EFE8FB',
    box: 'Crescent City',
    number: 8,
    ships: 'December 2027',
    season: 'Winter',
    makers: 6,
    tagline: 'Chicory coffee, Creole spice and jazz on every corner.',
    note: "Chicory coffee, beignets and jazz on every corner. Laissez les bons temps rouler!", // Marlo's handwritten note on the back of the postcard
    items: [
      { name: 'Chicory coffee blend', icon: 'coffee', label: 'Chicory coffee' },
      { name: 'Creole seasoning', icon: 'flame', label: 'Creole spice' },
      { name: 'Beignet mix', icon: 'wheat', label: 'Beignet mix' },
      { name: 'Brass band vinyl single', icon: 'music', label: 'Brass vinyl' }
    ],
    experience: { name: 'French Quarter jazz playlist', icon: 'music', label: 'Jazz playlist' },
    businesses: [
      { name: 'Bayou Bean Roasters', kind: 'Coffee roasters, Bywater' },
      { name: 'Second Line Spice Co.', kind: 'Spice blenders, Treme' }
    ],
    mix: { pantry: 55, handmade: 15, culture: 30 },
    lat: 29.95,
    lon: -90.07
  }
];

const PLANS = [
  {
    id: 'taster',
    name: 'Taster',
    price: 29,
    goods: '4 items',
    blurb: 'A first look at a new city.',
    features: ['4 local items', 'Maker story cards', 'City postcard']
  },
  {
    id: 'explorer',
    name: 'Explorer',
    price: 49,
    goods: '7 items',
    blurb: 'Our most popular way to explore.',
    features: ['7 local items', 'Maker story cards', 'Local experience guide', 'City playlist'],
    featured: true
  },
  {
    id: 'voyager',
    name: 'Voyager',
    price: 79,
    goods: '10 items',
    blurb: 'The full city experience.',
    features: ['10 items, incl. 1 handmade piece', 'Local experience guide', 'Live meet-the-maker video call', 'Early access to limited drops']
  }
];

// Longer plans keep the same price per box and add free boxes instead of a discount.
const BILLING = [
  { id: 'monthly', label: 'Monthly', months: 1, free: 0 },
  { id: 'sixmonth', label: '6 months', months: 6, free: 1 },
  { id: 'annual', label: '12 months', months: 12, free: 2 }
];

const PREFERENCES = ['Vegetarian', 'Gluten-free', 'Nut-free', 'Extra spicy', 'Sweet tooth'];

const STEPS = [
  { title: 'Pick your plan', text: 'Choose a box size and how often you explore. Skip, pause or switch whenever you like.' },
  { title: 'We scout the city', text: 'Local scouts find independent makers, shops and artists, and pay them upfront for every item.' },
  { title: 'Packed and on its way', text: 'Every box ships free to all 50 states in recyclable, compostable packaging.' },
  { title: 'Unbox the city', text: 'Taste it, use it, explore it, and meet the people behind every product.' }
];

const INSIDE = [
  { title: '4–10 local items', text: 'Small-batch foods and handmade goods from independent shops.' },
  { title: 'Maker story cards', text: 'Meet the people behind every product, in their own words.' },
  { title: 'A local experience', text: 'A walking guide, event voucher or lesson so you can explore like a local.' },
  { title: 'A playlist for the city', text: 'Scan the lid to hear local artists while you unbox.' }
];

const INITIAL_CITY_VOTES = [
  { id: 'chicago', name: 'Chicago, IL', note: 'Deep-dish, lakefront roasters & blues records', votes: 151 },
  { id: 'san-diego', name: 'San Diego, CA', note: 'Coastal roasters, surf ceramics & taco trucks', votes: 118 },
  { id: 'asheville', name: 'Asheville, NC', note: 'Blue Ridge pottery, Appalachian honey & folk vinyl', votes: 164 },
  { id: 'detroit', name: 'Detroit, MI', note: 'Motown records, Eastern Market roasts & design craft', votes: 129 }
];

  window.Marlowby = Object.assign(window.Marlowby || {}, { CITIES, PLANS, BILLING, PREFERENCES, STEPS, INSIDE, INITIAL_CITY_VOTES });
})();
