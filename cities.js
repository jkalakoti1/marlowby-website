export const SUBSCRIPTION_PLANS = [
  {
    id: 'wanderer',
    name: 'Wanderer',
    cadence: 'Monthly',
    monthlyPrice: 54,
    billedAmount: 54,
    billedLabel: 'Billed $54 every month',
    savings: null,
    badge: 'Flexible',
    description: 'Start with this month’s featured city and explore at your own pace. Pause or cancel anytime.',
    features: [
      '5–6 full-size local artisan goods per box',
      'Printed 24-page Neighborhood Field Guide',
      '1 local cultural experience pass or audio walk',
      'Carbon-neutral cloud-wrap packaging'
    ]
  },
  {
    id: 'voyager',
    name: 'Voyager',
    cadence: 'Quarterly',
    monthlyPrice: 49,
    billedAmount: 147,
    billedLabel: 'Billed $147 every 3 months',
    savings: 'Save $15 / quarter',
    badge: 'Most Popular',
    featured: true,
    description: 'Our signature seasonal journey across three distinct U.S. regions with early city locking.',
    features: [
      'Everything in Wanderer, plus priority dispatch',
      '1 bonus small-batch edible treat each month',
      'Early access to swap or lock upcoming cities',
      'Curated city soundtrack & maker interview archive'
    ]
  },
  {
    id: 'collector',
    name: 'Collector',
    cadence: 'Annual',
    monthlyPrice: 44,
    billedAmount: 528,
    billedLabel: 'Billed $528 once a year',
    savings: 'Save $120 / year',
    badge: 'Best Value',
    description: 'Twelve continuous city editions, limited-run art prints, and a complimentary gift box for a friend.',
    features: [
      'All 12 monthly U.S. city editions guaranteed',
      'Signed letterpress print from a local studio quarterly',
      '1 complimentary Discovery Box to gift a friend',
      'Invitation to live virtual tastings with makers'
    ]
  }
];

export const BOX_ADDONS = [
  {
    id: 'coffee-pairing',
    name: 'Extra Small-Batch Coffee Pairing',
    maker: 'Featured City Micro-Roaster (250g)',
    price: 14,
    description: 'A second whole-bean bag from a neighboring indie roastery in the same city.'
  },
  {
    id: 'archive-zine',
    name: 'Hardbound City Field Guide Slipcase',
    maker: 'Marlowby Press',
    price: 10,
    description: 'Linen-textured archival slipcase to collect and shelve your monthly city zines.'
  },
  {
    id: 'linen-wrap',
    name: 'Furoshiki Cotton Gift Wrap & Wax Seal',
    maker: 'Studio Wrapping',
    price: 6,
    description: 'Reusable unbleached cotton cloth wrap with a custom-stamped terracotta card.'
  }
];

export const BOX_ANATOMY = [
  {
    id: 'goods',
    step: '01',
    title: '5–6 Full-Size Local Goods',
    subtitle: 'Crafted by independent makers',
    detail: 'Every box anchors on tactile, everyday luxuries—single-origin pantry staples, hand-thrown ceramics, botanical bath bars, and small-batch confections sourced directly from family-owned and independent shops at fair wholesale rates.',
    highlight: 'Avg. $92+ local retail value'
  },
  {
    id: 'makers',
    step: '02',
    title: 'Small Business Spotlights',
    subtitle: 'Meet the hands behind the craft',
    detail: 'Printed cotton-stock story cards introduce each founder, their neighborhood street corner, and a member-only code if you fall in love and want to reorder directly from their storefront.',
    highlight: '100% independent U.S. businesses'
  },
  {
    id: 'guide',
    step: '03',
    title: 'The Neighborhood Field Guide',
    subtitle: 'A 24-page pocket editorial zine',
    detail: 'Not a tourist brochure—our local writers map quiet morning bakeries, architectural strolls, independent bookshops, and hidden pocket parks so you can explore the city from your sofa or on your next trip.',
    highlight: 'Written by local residents'
  },
  {
    id: 'culture',
    step: '04',
    title: 'Cultural Experience Pass',
    subtitle: 'Listen, taste, and wander',
    detail: 'Each edition unlocks a companion cultural experience: a curated neighborhood audio walk, a museum or garden guest voucher, or a vinyl/streaming listening session recorded in the city.',
    highlight: 'Digital + physical access'
  }
];

export const CITIES = [
  {
    id: 'portland',
    issue: 'Issue 01',
    city: 'Portland',
    state: 'Oregon',
    stateAbbr: 'OR',
    region: 'West',
    vibes: ['Culinary', 'Craft & Design'],
    status: 'Launching First',
    dispatchWindow: 'May 2026 Dispatch',
    editionTitle: 'Rain, Cedar & Micro-Roasts',
    coordinates: '45.5152° N, 122.6784° W',
    populationNote: 'Bridge City · Pacific Northwest',
    accentTint: '#E8F1FD',
    accentColor: '#3B6FD8',
    tagline: 'Misty Willamette mornings, third-wave coffee culture, and tactile Pacific Northwest ceramics.',
    editorialIntro:
      'Portland rewards slow mornings. This inaugural Marlowby box gathers independent makers from Burnside to Hawthorne—combining Pacific sea salt harvested along the Oregon coast, small-lot espresso, and hand-glazed stoneware built for rainy afternoons.',
    culturalExperience: {
      title: 'Forest Park & Japanese Garden Guided Audio Walk',
      partner: 'Portland Architectural & Botanical Collective',
      description: 'Includes a 45-minute binaural walking tour recorded beneath old-growth Douglas firs, plus a 2-for-1 admission pass to the Portland Japanese Garden.'
    },
    items: [
      {
        name: 'Heartwood Single-Origin Micro-Lot (12 oz)',
        maker: 'Coava & Burnside Roasters',
        neighborhood: 'Central Eastside',
        category: 'Culinary',
        retailValue: 22,
        description: 'Washed Ethiopian heirloom beans with notes of bergamot, rainier cherry, and toasted almond.'
      },
      {
        name: 'Netarts Bay Sea Salt Caramels',
        maker: 'Jacobsen Salt Co.',
        neighborhood: 'Southeast Industrial',
        category: 'Culinary',
        retailValue: 16,
        description: 'Velvety Oregon cream caramels finished with hand-harvested pure flake sea salt.'
      },
      {
        name: 'Speckled Raincloud Espresso Cup',
        maker: 'Earthen Kiln Studio',
        neighborhood: 'Alberta Arts District',
        category: 'Craft & Design',
        retailValue: 32,
        description: 'Wheel-thrown Oregon stoneware finished in matte oat-white glaze.'
      },
      {
        name: 'Douglas Fir & Moss Soy Candle',
        maker: 'Willamette Apothecary',
        neighborhood: 'Division Street',
        category: 'Craft & Design',
        retailValue: 24,
        description: 'Cold-pressed cedarwood, damp fern, and wild Pacific fir essential oils.'
      },
      {
        name: 'Independent Bookshop Brass Bookmark & Zine',
        maker: 'Burnside Print & Press',
        neighborhood: 'Pearl District',
        category: 'Culture',
        retailValue: 14,
        description: 'Etched brass bookmark paired with our 24-page rainy-day bookshop & café map.'
      }
    ],
    smallBusinesses: [
      { name: 'Earthen Kiln Studio', street: 'NE Alberta St', specialty: 'Wheel-thrown tableware' },
      { name: 'Jacobsen Salt Co.', street: 'SE Salmon St', specialty: 'Coastal flake sea salts' },
      { name: 'Willamette Apothecary', street: 'SE Division St', specialty: 'Botanical home scents' }
    ]
  },
  {
    id: 'austin',
    issue: 'Issue 02',
    city: 'Austin',
    state: 'Texas',
    stateAbbr: 'TX',
    region: 'South',
    vibes: ['Culinary', 'Music & Arts'],
    status: 'Upcoming',
    dispatchWindow: 'June 2026 Dispatch',
    editionTitle: 'Sun, Limestone & Vinyl',
    coordinates: '30.2672° N, 97.7431° W',
    populationNote: 'Hill Country · Texas',
    accentTint: '#FDF2EC',
    accentColor: '#C96A4B',
    tagline: 'Wildflower honey from the Hill Country, East Austin letterpress craft, and warm analog soul.',
    editorialIntro:
      'Beyond the live music marquees sits a deeply collaborative craft community on Austin’s East Side. Issue 02 bottles limestone-spring mornings, backyard smokehouse traditions, and tactile analog printmaking.',
    culturalExperience: {
      title: 'East Austin Listening Room Session & Sound Map',
      partner: 'Red River Independent Sound Archive',
      description: 'Includes a limited 7-inch acoustic vinyl postcard (plus lossless download) recorded at an East 6th analog studio, and a curated indie venue map.'
    },
    items: [
      {
        name: 'Hill Country Wildflower Raw Honey (8 oz)',
        maker: 'Barton Creek Apiaries',
        neighborhood: 'Zilker / Westlake',
        category: 'Culinary',
        retailValue: 19,
        description: 'Unfiltered spring blossom honey with bright citrus and mesquite undertones.'
      },
      {
        name: 'Post-Oak Espresso Dry Rub',
        maker: 'Manor Road Smokehouse',
        neighborhood: 'East Austin',
        category: 'Culinary',
        retailValue: 15,
        description: 'Coarse cracked pepper, smoked paprika, brown sugar, and dark roast grind.'
      },
      {
        name: 'Prickly Pear & Cedar Bar Soap',
        maker: 'Limestone Botanicals',
        neighborhood: 'South Congress',
        category: 'Craft & Design',
        retailValue: 14,
        description: 'Cold-process olive oil soap tinted gently with desert clay and cactus extract.'
      },
      {
        name: 'Letterpress Texas Wildflower Coaster Set',
        maker: 'Cesar Chavez Print Shop',
        neighborhood: 'Holly District',
        category: 'Craft & Design',
        retailValue: 22,
        description: 'Four heavy cotton-stock coasters printed on a 1958 Vandercook proof press.'
      },
      {
        name: 'Barton Springs & Mural Field Guide',
        maker: 'Marlowby Austin Desk',
        neighborhood: 'Citywide',
        category: 'Culture',
        retailValue: 18,
        description: 'Pocket guide to swimming holes, breakfast taco stands, and analog record shops.'
      }
    ],
    smallBusinesses: [
      { name: 'Barton Creek Apiaries', street: 'Lamar Blvd', specialty: 'Small-batch raw honey' },
      { name: 'Cesar Chavez Print Shop', street: 'E Cesar Chavez St', specialty: 'Vintage letterpress' },
      { name: 'Limestone Botanicals', street: 'S Congress Ave', specialty: 'Desert skincare' }
    ]
  },
  {
    id: 'chicago',
    issue: 'Issue 03',
    city: 'Chicago',
    state: 'Illinois',
    stateAbbr: 'IL',
    region: 'Midwest',
    vibes: ['Craft & Design', 'Music & Arts'],
    status: 'Upcoming',
    dispatchWindow: 'July 2026 Dispatch',
    editionTitle: 'Lakefront & Modernist Lines',
    coordinates: '41.8781° N, 87.6298° W',
    populationNote: 'Third Coast · Midwest',
    accentTint: '#EEF2F8',
    accentColor: '#4A6382',
    tagline: 'Architectural heritage along the river, Pilsen print studios, and rich lakefront roasts.',
    editorialIntro:
      'Chicago’s neighborhoods feel like distinct villages stitched together by elevated steel tracks and Lake Michigan breezes. This edition celebrates modernist geometry, Pilsen screenprinting, and warm Midwest hospitality.',
    culturalExperience: {
      title: 'Architectural Riverfront Audio Walk & Jazz Listening Pass',
      partner: 'Loop Design Archive & South Side Vinyl Club',
      description: 'Self-guided audio tour tracing 12 iconic sky-lit lobbies plus curated vinyl jazz listening notes.'
    },
    items: [
      {
        name: 'Fulton Market Whole-Bean Blend (10 oz)',
        maker: 'Lakefront Roastery',
        neighborhood: 'Fulton Market',
        category: 'Culinary',
        retailValue: 20,
        description: 'Balanced Colombian and Guatemalan roast with milk chocolate and toasted hazelnut.'
      },
      {
        name: 'Sea Salt & Burnt Caramel Cacao Bar',
        maker: 'Logan Square Chocolatier',
        neighborhood: 'Logan Square',
        category: 'Culinary',
        retailValue: 13,
        description: '70% single-origin dark chocolate infused with warm browned butter.'
      },
      {
        name: 'Pilsen Screenprinted Heavy Canvas Tote',
        maker: '18th Street Print Collective',
        neighborhood: 'Pilsen',
        category: 'Craft & Design',
        retailValue: 28,
        description: 'Architectural line-art tote screenprinted with water-based slate ink.'
      },
      {
        name: 'Prairie Grass Brass Desk Ruler',
        maker: 'Ravenswood Foundry',
        neighborhood: 'Ravenswood',
        category: 'Craft & Design',
        retailValue: 22,
        description: 'Precision-etched solid brass bookmark and architectural scale.'
      },
      {
        name: 'Chicago Third Coast Field Guide',
        maker: 'Marlowby Midwest Desk',
        neighborhood: 'Citywide',
        category: 'Culture',
        retailValue: 16,
        description: '24-page guide to lakefront bike paths, neighborhood diners, and historic theaters.'
      }
    ],
    smallBusinesses: [
      { name: '18th Street Print Collective', street: 'W 18th St', specialty: 'Fine art screenprinting' },
      { name: 'Logan Square Chocolatier', street: 'N Milwaukee Ave', specialty: 'Bean-to-bar confections' },
      { name: 'Ravenswood Foundry', street: 'N Ravenswood Ave', specialty: 'Architectural metalcraft' }
    ]
  },
  {
    id: 'new-orleans',
    issue: 'Issue 04',
    city: 'New Orleans',
    state: 'Louisiana',
    stateAbbr: 'LA',
    region: 'South',
    vibes: ['Culinary', 'Music & Arts'],
    status: 'Waitlist',
    dispatchWindow: 'August 2026 Dispatch',
    editionTitle: 'Brass, Chicory & Courtyard Rain',
    coordinates: '29.9511° N, 90.0715° W',
    populationNote: 'Crescent City · Gulf South',
    accentTint: '#F2F6F3',
    accentColor: '#4E7A65',
    tagline: 'Roasted chicory mornings, Bywater courtyard botanicals, and timeless Crescent City rhythm.',
    editorialIntro:
      'New Orleans lives at the intersection of culinary memory and street-corner music. Issue 04 brings the quiet beauty of early morning courtyards—chicory-blended roast, toasted pecan pralines, and hand-poured vetiver candles.',
    culturalExperience: {
      title: 'Bywater Brass & Porch Sessions Stream',
      partner: 'Frenchmen Street Acoustic Project',
      description: 'Exclusive 50-minute studio recording of local brass and clarinet players paired with a historic Bywater gallery map.'
    },
    items: [
      {
        name: 'Creole Chicory & Dark Roast Coffee (12 oz)',
        maker: 'Esplanade Coffee Works',
        neighborhood: 'Marigny',
        category: 'Culinary',
        retailValue: 19,
        description: 'Velvety French roast smoothed with organic roasted chicory root.'
      },
      {
        name: 'Toasted Louisiana Pecan Praline Brittle',
        maker: 'Magazine Street Confectionery',
        neighborhood: 'Uptown',
        category: 'Culinary',
        retailValue: 17,
        description: 'Small-kettle caramelized cane sugar packed with Orchard pecans.'
      },
      {
        name: 'Night-Blooming Jasmine & Vetiver Candle',
        maker: 'Bywater Courtyard Goods',
        neighborhood: 'Bywater',
        category: 'Craft & Design',
        retailValue: 26,
        description: 'Clean-burning coconut wax in an apothecary amber glass jar.'
      },
      {
        name: 'Wrought-Iron Motif Linen Tea Towel',
        maker: 'Royal Street Loom',
        neighborhood: 'French Quarter',
        category: 'Craft & Design',
        retailValue: 24,
        description: 'Washed European flax linen printed with historic balcony filigree patterns.'
      }
    ],
    smallBusinesses: [
      { name: 'Esplanade Coffee Works', street: 'Esplanade Ave', specialty: 'Heritage chicory roasts' },
      { name: 'Bywater Courtyard Goods', street: 'Chartres St', specialty: 'Small-batch fragrances' },
      { name: 'Magazine Street Confectionery', street: 'Magazine St', specialty: 'Southern pralines' }
    ]
  },
  {
    id: 'santa-fe',
    issue: 'Issue 05',
    city: 'Santa Fe',
    state: 'New Mexico',
    stateAbbr: 'NM',
    region: 'West',
    vibes: ['Craft & Design', 'Culinary'],
    status: 'Waitlist',
    dispatchWindow: 'September 2026 Dispatch',
    editionTitle: 'Adobe, Piñon & High Desert Sky',
    coordinates: '35.6870° N, 105.9378° W',
    populationNote: '7,199 ft · Sangre de Cristo Foothills',
    accentTint: '#FAF3EC',
    accentColor: '#B86B43',
    tagline: 'High-desert piñon smoke, Chimayó heirloom spices, and Canyon Road studio pottery.',
    editorialIntro:
      'At seven thousand feet, light hits adobe walls differently. Our Santa Fe box spotlights multigenerational potters, red-chile chocolatiers, and juniper-scented mountain mornings.',
    culturalExperience: {
      title: 'Canyon Road Studio Open-Door Digital Pass',
      partner: 'Santa Fe Clay & Gallery Guild',
      description: 'Video studio visits with three Canyon Road ceramicists plus a self-guided Adobe architecture trail.'
    },
    items: [
      {
        name: 'Chimayó Red Chile Drinking Chocolate',
        maker: 'Railyard Cacao Guild',
        neighborhood: 'Railyard District',
        category: 'Culinary',
        retailValue: 18,
        description: 'Stone-ground Mexican cacao kissed with sweet New Mexican heirloom chile.'
      },
      {
        name: 'Piñon & Juniper Wood Incense Cones',
        maker: 'Sangre de Cristo Botanicals',
        neighborhood: 'Canyon Road',
        category: 'Craft & Design',
        retailValue: 16,
        description: 'Hand-rolled pine resin cones with a raw terracotta resting dish.'
      },
      {
        name: 'Micaceous Clay Pinch Bowl Pair',
        maker: 'Arroyo Clay Workshop',
        neighborhood: 'Baca Street',
        category: 'Craft & Design',
        retailValue: 34,
        description: 'Naturally shimmering high-desert clay bowls for sea salt or olive oil.'
      },
      {
        name: 'High Desert Botanicals Lip & Hand Balm',
        maker: 'Galisteo Apothecary',
        neighborhood: 'Plaza',
        category: 'Craft & Design',
        retailValue: 15,
        description: 'Rich calendula and apricot kernel balm made for dry mountain air.'
      }
    ],
    smallBusinesses: [
      { name: 'Arroyo Clay Workshop', street: 'Baca St', specialty: 'Micaceous ceramic ware' },
      { name: 'Railyard Cacao Guild', street: 'Guadalupe St', specialty: 'Spiced heritage cacao' },
      { name: 'Sangre de Cristo Botanicals', street: 'Canyon Rd', specialty: 'Wildcrafted incense' }
    ]
  },
  {
    id: 'burlington',
    issue: 'Issue 06',
    city: 'Burlington',
    state: 'Vermont',
    stateAbbr: 'VT',
    region: 'Northeast',
    vibes: ['Culinary', 'Craft & Design'],
    status: 'Waitlist',
    dispatchWindow: 'October 2026 Dispatch',
    editionTitle: 'Maple, Wool & Champlain Mist',
    coordinates: '44.4759° N, 73.2121° W',
    populationNote: 'Queen City · Lake Champlain',
    accentTint: '#EEF4F1',
    accentColor: '#487464',
    tagline: 'Amber wood-fired maple syrup, Green Mountain woolcraft, and crisp autumn mornings by the lake.',
    editorialIntro:
      'Autumn in Burlington smells like woodsmoke and cold freshwater. Issue 06 celebrates Vermont’s agricultural artisans—single-sugarbush maple, crisp artisan oat crackers, and felted merino wool for cool mornings.',
    culturalExperience: {
      title: 'Lake Champlain & Green Mountain Autumn Trail Zine',
      partner: 'Vermont Craft & Trails Council',
      description: 'Annotated orchard and covered-bridge driving route plus a cozy Nordic-folk fireplace playlist.'
    },
    items: [
      {
        name: 'Bourbon-Barrel Aged Amber Maple Syrup (250 ml)',
        maker: 'Champlain Valley Sugarhouse',
        neighborhood: 'South End',
        category: 'Culinary',
        retailValue: 24,
        description: 'Pure Grade-A dark amber maple rested in charred oak barrels.'
      },
      {
        name: 'Sea Salt & Buckwheat Crisp Crackers',
        maker: 'Winooski Grain Bakery',
        neighborhood: 'Pine Street',
        category: 'Culinary',
        retailValue: 12,
        description: 'Stone-milled Vermont buckwheat crisps baked in small batches.'
      },
      {
        name: 'Felted Merino Cloud Coasters (Set of 2)',
        maker: 'Green Mountain Loom',
        neighborhood: 'Church Street',
        category: 'Craft & Design',
        retailValue: 22,
        description: 'Undyed sheep wool coasters dense enough for steaming mugs.'
      },
      {
        name: 'Beeswax & Sweet Birch Taper Pair',
        maker: 'Shelburne Candle Barn',
        neighborhood: 'Shelburne',
        category: 'Craft & Design',
        retailValue: 20,
        description: 'Hand-dipped raw Vermont beeswax candles with a subtle honey scent.'
      }
    ],
    smallBusinesses: [
      { name: 'Champlain Valley Sugarhouse', street: 'Pine St', specialty: 'Barrel-aged maple' },
      { name: 'Winooski Grain Bakery', street: 'Main St', specialty: 'Heritage grain baking' },
      { name: 'Green Mountain Loom', street: 'Church St', specialty: 'Natural fiber textiles' }
    ]
  },
  {
    id: 'savannah',
    issue: 'Issue 07',
    city: 'Savannah',
    state: 'Georgia',
    stateAbbr: 'GA',
    region: 'South',
    vibes: ['Culinary', 'Craft & Design'],
    status: 'Waitlist',
    dispatchWindow: 'November 2026 Dispatch',
    editionTitle: 'Spanish Moss & Linen',
    coordinates: '32.0809° N, 81.0912° W',
    populationNote: 'Hostess City · Coastal Georgia',
    accentTint: '#F4F4F9',
    accentColor: '#5D6A96',
    tagline: 'Heirloom Lowcountry benne wafers, coastal tea blends, and shaded historic squares.',
    editorialIntro:
      'Savannah moves at the pace of draped live oaks. Issue 07 pairs coastal Georgia botanicals and heirloom benne sesame wafers with fine-art watercolor postcards by local SCAD studio alumni.',
    culturalExperience: {
      title: '22 Historic Squares Dusk Audio Stroll',
      partner: 'Forsyth Preservation Society',
      description: 'Narrated twilight walk through Forsyth Park and Monterey Square with architectural notes.'
    },
    items: [
      {
        name: 'Toasted Heirloom Benne Seed Wafers',
        maker: 'Bull Street Bakehouse',
        neighborhood: 'Historic District',
        category: 'Culinary',
        retailValue: 14,
        description: 'Paper-thin roasted sesame crisps made from a 19th-century Lowcountry recipe.'
      },
      {
        name: 'White Peach & Oolong Loose Leaf Tea',
        maker: 'Tybee Coastal Tea Co.',
        neighborhood: 'Starland District',
        category: 'Culinary',
        retailValue: 18,
        description: 'Fragrant Georgia peach blossom blended with crisp rolled oolong.'
      },
      {
        name: 'Spanish Moss & Bergamot Hand Lotion',
        maker: 'Forsyth Apothecary',
        neighborhood: 'Victorian District',
        category: 'Craft & Design',
        retailValue: 22,
        description: 'Sheer shea butter emulsion bottled in frosted apothecary glass.'
      },
      {
        name: 'Architectural Squares Postcard Folio (6 Prints)',
        maker: 'Starland Press',
        neighborhood: 'Starland District',
        category: 'Music & Arts',
        retailValue: 20,
        description: 'Giclée cotton rag postcards ready for framing or mailing.'
      }
    ],
    smallBusinesses: [
      { name: 'Bull Street Bakehouse', street: 'Bull St', specialty: 'Heirloom Southern biscuits' },
      { name: 'Starland Press', street: 'Bull St Corridor', specialty: 'Archival illustration prints' },
      { name: 'Forsyth Apothecary', street: 'Whitaker St', specialty: 'Botanical skincare' }
    ]
  },
  {
    id: 'minneapolis',
    issue: 'Issue 08',
    city: 'Minneapolis',
    state: 'Minnesota',
    stateAbbr: 'MN',
    region: 'Midwest',
    vibes: ['Craft & Design', 'Music & Arts'],
    status: 'Waitlist',
    dispatchWindow: 'December 2026 Dispatch',
    editionTitle: 'North Shore & Birch',
    coordinates: '44.9778° N, 93.2650° W',
    populationNote: 'City of Lakes · Upper Midwest',
    accentTint: '#EDF4FA',
    accentColor: '#3D719E',
    tagline: 'Hand-harvested wild rice, carved birch woodwork, and cozy Nordic-inspired design studios.',
    editorialIntro:
      'In Minneapolis, winter turns makers inward toward warmth, woodcraft, and bright graphic art. Issue 08 brings Minnesota lake-country harvests and hand-carved birch utensils to your kitchen table.',
    culturalExperience: {
      title: 'North Loop Indie Galleries & Sculpture Walk',
      partner: 'Twin Cities Makers Alliance',
      description: 'Digital pass for local studio tours plus an ambient indie playlist curated by Minneapolis musicians.'
    },
    items: [
      {
        name: 'Hand-Harvested Minnesota Wild Rice & Buckwheat Mix',
        maker: 'Mississippi Mill Co.',
        neighborhood: 'Mill District',
        category: 'Culinary',
        retailValue: 16,
        description: 'Nutty lake-harvested wild rice folded into organic pancake and waffle flour.'
      },
      {
        name: 'Hand-Carved White Birch Coffee Scoop',
        maker: 'Northeast Woodshop',
        neighborhood: 'Northeast Arts',
        category: 'Craft & Design',
        retailValue: 26,
        description: 'Oiled Minnesota paper-birch scoop shaped smoothly by hand.'
      },
      {
        name: 'Cardamom & Nordic Pine Soy Tin',
        maker: 'North Loop Chandlery',
        neighborhood: 'North Loop',
        category: 'Craft & Design',
        retailValue: 20,
        description: 'Warm crushed cardamom pods, pine needle, and soft vanilla bean.'
      },
      {
        name: 'Chain of Lakes Letterpress Notebook',
        maker: 'St. Anthony Paper Co.',
        neighborhood: 'Linden Hills',
        category: 'Music & Arts',
        retailValue: 18,
        description: '64-page lay-flat dot-grid journal with blind-debossed lake contours.'
      }
    ],
    smallBusinesses: [
      { name: 'Northeast Woodshop', street: 'Central Ave NE', specialty: 'Turned & carved birchware' },
      { name: 'Mississippi Mill Co.', street: 'S 2nd St', specialty: 'Upper Midwest heritage grains' },
      { name: 'North Loop Chandlery', street: 'N Washington Ave', specialty: 'Nordic home scents' }
    ]
  }
];

export const INITIAL_CITY_VOTES = [
  { id: 'boston', name: 'Boston, MA', note: 'Independent bookshops, sea-salt caramel & harbor walks', votes: 142 },
  { id: 'san-diego', name: 'San Diego, CA', note: 'Coastal roasters, surf ceramics & Barrio Logan printmakers', votes: 118 },
  { id: 'asheville', name: 'Asheville, NC', note: 'Blue Ridge pottery, Appalachian honey & folk vinyl', votes: 164 },
  { id: 'detroit', name: 'Detroit, MI', note: 'Motown sound archives, Eastern Market roasts & design craft', votes: 129 }
];
