export const locales = ["en", "am"] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

type Link = { label: string; href: string };
export const googleAmenities = [
  "hasDineIn", "hasTakeout", "hasDelivery", "isReservable", "hasOutdoorSeating",
  "servesCoffee", "servesBreakfast", "servesLunch", "servesDinner", "servesDessert", "servesVegetarianFood",
  "isGoodForChildren", "isGoodForGroups", "hasRestroom", "wheelchairEntrance", "acceptsCards", "freeParking",
] as const;
export type GoogleAmenity = (typeof googleAmenities)[number];

export type Content = {
  locale: Locale;
  meta: { title: string; description: string; businesses: string; about: string; add: string };
  ui: {
    openMenu: string;
    closeMenu: string;
    language: string;
    search: string;
    searchButton: string;
    searchShort: string;
    all: string;
    /** Neighbourhood filter: label and the "every area" choice. */
    area: string;
    allAreas: string;
    /** "{n}" is replaced with the count. */
    results: string;
    resultOne: string;
    noResults: string;
    unclaimed: string;
    unclaimedHint: string;
    unconfirmed: string;
    /** On a card with no phone or hours: invites the owner to fill it in. */
    addPhone: string;
    unconfirmedHint: string;
    verified: string;
    /** Label on a paid (featured) place: paid placement is always marked. */
    featured: string;
    offerLabel: string;
    call: string;
    website: string;
    directions: string;
    openInMaps: string;
    viewOnMap: string;
    details: string;
    hours: string;
    phone: string;
    address: string;
    socials: string;
    claim: string;
    claimHint: string;
    claimLink: string;
    generated: string;
    osmCredit: string;
    back: string;
    businesses: string;
    community: string;
    openNow: string;
    closedNow: string;
    /** "{t}" = time, "{d}" = day. */
    until: string;
    opensToday: string;
    opensDay: string;
    open24: string;
    nearMe: string;
    locating: string;
    noLocation: string;
    /** "{d}" = distance. */
    away: string;
    showMap: string;
    showList: string;
    share: string;
    copied: string;
    copyLink: string;
    showMore: string;
    nearby: string;
    googleTitle: string;
    /** "{n}" = number of reviews. */
    googleReviews: string;
    readOnGoogle: string;
    readMore: string;
    showLess: string;
    fromGoogle: string;
    googleClosedPermanently: string;
    googleClosedTemporarily: string;
    servicesTitle: string;
    priceRange: string;
    menu: string;
    /** "{n}" = number of reviews. Shown next to a rating copied from Google Maps. */
    /** "{n}" = star count. */
    starsRow: string;
    peopleMention: string;
    /** "{source}" = e.g. "Google Maps photo, Dec 2023". */
    menuFrom: string;
    birr: string;
    googlePhotos: string;
    /** "{name}" = photographer. */
    googlePhotoBy: string;
    googleServices: string;
    googlePrice: Record<"FREE" | "INEXPENSIVE" | "MODERATE" | "EXPENSIVE" | "VERY_EXPENSIVE", string>;
    googleAmenities: Record<GoogleAmenity, string>;
    /** "{c}" = category name. */
    allInCategory: string;
    /** "{n}" shown of "{t}". */
    showing: string;
    sortRecommended: string;
    /** What "Recommended" means, under the sort switch. */
    sortHint: string;
    skip: string;
    sortAZ: string;
    clearFilters: string;
    addIt: string;
    source: { osm: string; owner: string; admin: string };
    suggestEdit: string;
    days: string[];
  };
  nav: Link[];
  cta: Link;
  hero: { eyebrow: string; title: string; body: string; stats: { businesses: string; categories: string } };
  categoriesSection: { eyebrow: string; title: string };
  mapSection: { eyebrow: string; title: string; body: string };
  /** Home: the areas come first; each card opens that area's page. {n} is a count. */
  areasSection: { eyebrow: string; title: string; body: string; places: string; one: string; explore: string; soon: { title: string; body: string; link: string }; yourArea: string; useLocation: string; searchIn: string; everywhere: string; choose: string };
  /** /areas: every area. */
  areasPage: { title: string; intro: string; description: string };
  /** /areas/[slug]: {a} area name, {s} sub-city, {n} number of places. */
  areaPage: { eyebrow: string; description: string; intro: string; other: string; browse: string; catTitle: string; catDescription: string; catIntro: string; catAll: string };
  newest: { eyebrow: string; title: string; link: Link };
  featuredSection: { eyebrow: string; title: string; body: string };
  /** What an owner gets: only things the site really does today. */
  ownerBand: { title: string; body: string; points: string[]; button: string };
  /** Live numbers (lib/proof.ts); each shows only once it is big enough. {n} is the number. */
  proof: { contacts: string; reviews: string; views: string; ownerContacts: string; ownerClaimed: string };
  appBand: { title: string; body: string; button: string; note: string; install: { button: string; ios: string; other: string } };
  correction: { prompt: string; message: string; contact: string; send: string; sending: string; thanks: string; error: string };
  categoryPage: { title: string; description: string; intro: string; browse: string; all: string };
  notFound: { title: string; body: string; search: string; searchButton: string; home: string; browse: string };
  listPage: { eyebrow: string; title: string; intro: string };
  addPage: {
    areaLabel: string;
    chooseArea: string;
    eyebrow: string;
    title: string;
    intro: string;
    claimingTitle: string;
    /** The shorter form: optional parts fold away; claims ask for you and the phone first. */
    quick: { details: string; detailsHint: string; links: string; about: string; verify: string; businessPhone: string };
    sections: { business: string; contact: string; about: string; you: string };
    fields: {
      nameEn: string;
      nameAm: string;
      category: string;
      chooseCategory: string;
      landmark: string;
      landmarkHint: string;
      mapsLink: string;
      mapsLinkHint: string;
      pin: {
        label: string;
        openHint: string;
        tapHint: string;
        dragHint: string;
        useLocation: string;
        locating: string;
        locationFailed: string;
        remove: string;
        pinned: string;
      };
      phone: string;
      website: string;
      facebook: string;
      instagram: string;
      telegram: string;
      hours: string;
      hoursPicker: {
        modes: { skip: string; set: string; always: string };
        /** Monday first. */
        days: string[];
        from: string;
        to: string;
        closed: string;
        copyFirst: string;
        lateHint: string;
      };
      descriptionEn: string;
      descriptionAm: string;
      yourName: string;
      yourPhone: string;
      /** The same, when a customer sends it: we only call owners and staff. */
      yourPhoneOptional: string;
      relationship: string;
      owner: string;
      manager: string;
      customer: string;
      consent: string;
      photo: string;
      photoHint: string;
      photoChange: string;
      photoRemove: string;
    };
    submit: string;
    sending: string;
    successTitle: string;
    successBody: string;
    another: string;
    errors: { required: string; contact: string; consent: string; photo: string; failed: string };
  };
  aboutPage: { eyebrow: string; title: string; intro: string; sections: { title: string; body: string }[]; contactTitle: string; privacy: string };
  footer: { blurb: string; explore: string; contact: string; rights: string; androidApp: string; privacy: string; terms: string };
  reviews: {
    title: string;
    /** "{n}" = number of reviews. */
    count: string;
    one: string;
    none: string;
    write: string;
    yourRating: string;
    /** Labels for 1 to 5 stars. */
    stars: string[];
    name: string;
    text: string;
    textHint: string;
    submit: string;
    sending: string;
    thanks: string;
    moderated: string;
    /** "{n}" = number of reviews. */
    showAll: string;
    latestEyebrow: string;
    latestTitle: string;
    months: string[];
    errors: { rating: string; name: string; links: string; already: string; failed: string };
  };
};

const en: Content = {
  locale: "en",
  meta: {
    title: "Addis Ababa Directory — local businesses in Addis Ababa",
    description: "Find cafés, shops, pharmacies, banks, services and community places in Bole Bulbula, Tulu Dimtu, Summit and more of Addis Ababa — with contacts, hours, websites and map.",
    businesses: "Cafés, bakeries, pharmacies, banks, shops and services in Bole Bulbula, Tulu Dimtu, Summit and more of Addis Ababa: search by name or category, see who's open now, call or get directions.",
    about: "Addis Ababa Directory is a free local guide to neighbourhoods of Addis Ababa, starting with Bole Bulbula, Tulu Dimtu and Summit: who runs it, where the listings come from, and how to add or correct a place.",
    add: "List your business in Addis Ababa for free, or claim your listing to add photos, hours, a description and your website. Reviewed before it goes live.",
  },
  ui: {
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
    search: "Search businesses, e.g. bakery, bank, Tukiya…",
    searchButton: "Search",
    searchShort: "Bakery, bank, Tukiya…",
    all: "All",
    area: "Area",
    allAreas: "All areas",
    results: "{n} places",
    resultOne: "1 place",
    noResults: "Nothing matches yet. Know a place that should be here? Add it.",
    unclaimed: "Unclaimed",
    unclaimedHint: "From public map data — not yet confirmed by the business.",
    unconfirmed: "Not yet confirmed",
    addPhone: "Your business? Add your phone",
    unconfirmedHint: "Found on Google Maps and not checked yet — call ahead or open it in Google Maps for details. Is this your business? Claim it to add your phone and hours.",
    verified: "Confirmed by owner",
    featured: "Featured",
    offerLabel: "Offer",
    call: "Call",
    website: "Website",
    directions: "Directions",
    openInMaps: "Open in Google Maps",
    viewOnMap: "View on map",
    details: "Details",
    hours: "Hours",
    phone: "Phone",
    address: "Where",
    socials: "Online",
    claim: "Is this your business? Claim it",
    claimHint: "Add your description, photos, hours and contacts — free.",
    claimLink: "Claim it for free",
    generated: "Summary built from the listing's details. The owner can replace it with their own description.",
    osmCredit: "Location data © OpenStreetMap contributors",
    back: "All businesses",
    businesses: "Businesses",
    community: "Community",
    openNow: "Open now",
    closedNow: "Closed",
    until: "until {t}",
    opensToday: "opens {t}",
    opensDay: "opens {d} {t}",
    open24: "Open 24 hours",
    nearMe: "Near me",
    locating: "Finding you…",
    noLocation: "Couldn't get your location",
    away: "{d} away",
    showMap: "Map",
    showList: "List",
    share: "Share",
    copied: "Link copied",
    copyLink: "Copy link",
    showMore: "Show more",
    nearby: "Nearby",
    googleTitle: "On Google Maps",
    googleReviews: "{n} Google reviews",
    readOnGoogle: "All reviews on Google Maps",
    readMore: "Read more",
    showLess: "Show less",
    fromGoogle: "Rating, reviews and details from Google Maps, shown live. Reviews are by Google users.",
    googleClosedPermanently: "Google Maps lists this place as permanently closed. Call before you go.",
    googleClosedTemporarily: "Google Maps lists this place as temporarily closed.",
    servicesTitle: "Services",
    priceRange: "Prices",
    menu: "Menu",
    starsRow: "{n} stars",
    peopleMention: "People mention",
    menuFrom: "From {source}. Prices may have changed — check with the place.",
    birr: "Br",
    googlePhotos: "Photos",
    googlePhotoBy: "Photo: {name}",
    googleServices: "Services",
    googlePrice: { FREE: "Free", INEXPENSIVE: "Inexpensive", MODERATE: "Moderate prices", EXPENSIVE: "Expensive", VERY_EXPENSIVE: "Very expensive" },
    googleAmenities: {
      hasDineIn: "Dine-in",
      hasTakeout: "Takeaway",
      hasDelivery: "Delivery",
      isReservable: "Takes reservations",
      hasOutdoorSeating: "Outdoor seating",
      servesCoffee: "Coffee",
      servesBreakfast: "Breakfast",
      servesLunch: "Lunch",
      servesDinner: "Dinner",
      servesDessert: "Desserts",
      servesVegetarianFood: "Vegetarian food",
      isGoodForChildren: "Good for kids",
      isGoodForGroups: "Good for groups",
      hasRestroom: "Restroom",
      wheelchairEntrance: "Wheelchair-accessible entrance",
      acceptsCards: "Accepts cards",
      freeParking: "Free parking",
    },
    allInCategory: "All {c}",
    showing: "Showing {n} of {t}",
    sortRecommended: "Recommended",
    sortHint: "Recommended: featured places first, then ones run by their owners, then confirmed ones.",
    skip: "Skip to content",
    sortAZ: "A–Z",
    clearFilters: "Clear filters",
    addIt: "Add a place",
    source: { osm: "Source: OpenStreetMap", owner: "Added by the business", admin: "Added by Addis Ababa Directory" },
    suggestEdit: "Suggest a correction",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "Areas", href: "/areas" },
    { label: "Businesses", href: "/businesses" },
    { label: "About", href: "/about" },
  ],
  cta: { label: "Add your business", href: "/add" },
  hero: {
    eyebrow: "Addis Ababa · area by area",
    title: "Everything in your neighbourhood, in one place.",
    body: "Cafés, pharmacies, banks, shops and services — with phone numbers, hours and directions.",
    stats: { businesses: "places listed", categories: "categories" },
  },
  categoriesSection: { eyebrow: "Browse", title: "What are you looking for?" },
  mapSection: { eyebrow: "On the map", title: "Your area at a glance", body: "Every listing with a known location. Tap a pin for details." },
  areasSection: {
    eyebrow: "Areas",
    title: "Choose your area",
    body: "Each area has its own map, categories and places.",
    places: "{n} places",
    one: "1 place",
    explore: "Explore",
    soon: { title: "More areas coming", body: "We're adding neighbourhoods across Addis Ababa. Want yours next? Tell us.", link: "Suggest an area" },
    yourArea: "Your area",
    useLocation: "Use my location",
    searchIn: "Searching in {a}",
    everywhere: "All areas",
    choose: "Choose area",
  },
  areasPage: {
    title: "Areas of Addis Ababa",
    intro: "Pick a neighbourhood to see its places, categories and map.",
    description: "Neighbourhoods of Addis Ababa on the directory, each with its cafés, shops, pharmacies, banks and services.",
  },
  areaPage: {
    eyebrow: "{s} · Addis Ababa",
    description: "{n} places in {a}, Addis Ababa: cafés, shops, pharmacies, banks and services, with phone numbers, hours and directions.",
    intro: "{n} places in {a}.",
    other: "Other areas",
    browse: "Browse {a} by category",
    catTitle: "{c} in {a}",
    catDescription: "{n} {c} in {a}, Addis Ababa, with phone numbers, hours and directions.",
    catIntro: "{n} places in {a}, Addis Ababa.",
    catAll: "All places in {a}",
  },
  newest: { eyebrow: "In the directory", title: "A few places to start", link: { label: "See all", href: "/businesses" } },
  featuredSection: { eyebrow: "Featured", title: "Featured places", body: "These places pay to be shown first, which keeps the directory free for everyone." },
  ownerBand: {
    title: "Own a business here?",
    body: "Help customers find you. Add your business for free, or claim it if it's already listed. We check every submission before it goes live.",
    points: [
      "Your own page, free: photos, hours, menu and map pin, in English and Amharic",
      "Customers call you or get directions in one tap",
      "A verified tick and reviews from your customers",
      "A link to share on Telegram and WhatsApp",
    ],
    button: "Add your business",
  },
  proof: {
    contacts: "calls and directions, last 30 days",
    reviews: "reviews from visitors",
    views: "page views, last 30 days",
    ownerContacts: "In the last 30 days, people called a business or asked for directions {n} times through Addis Ababa Directory.",
    ownerClaimed: "{n} businesses already manage their own listing.",
  },
  appBand: {
    title: "Addis Ababa Directory in your pocket",
    body: "Find what's open now, call or get directions in one tap, and keep working without internet. Free for Android.",
    button: "Get the Android app",
    note: "Free · Android",
    install: {
      button: "Or add the website to your home screen",
      ios: "In Safari, tap Share, then “Add to Home Screen”.",
      other: "Open your browser’s menu (⋮), then “Add to Home screen” or “Install app”.",
    },
  },
  correction: {
    prompt: "What's wrong or missing? A new phone number, hours, a closed place…",
    message: "Your correction",
    contact: "Your phone or Telegram (optional, if we may ask you)",
    send: "Send correction",
    sending: "Sending…",
    thanks: "Thank you! We'll check it and update the page.",
    error: "Please write at least a few words.",
  },
  categoryPage: {
    title: "{c} in Addis Ababa",
    description: "{c} in Bole Bulbula, Tulu Dimtu, Summit and more of Addis Ababa: {n} places with phone numbers, opening hours, directions and reviews.",
    intro: "{n} places. Call, check who's open now, or get directions.",
    browse: "Browse by category",
    all: "All businesses",
  },
  notFound: {
    title: "We couldn't find that page",
    body: "The link may be old, or the place may have moved. Search the directory or go back home.",
    search: "Search places, e.g. pharmacy",
    searchButton: "Search",
    home: "Home",
    browse: "All businesses",
  },
  listPage: { eyebrow: "Directory", title: "Businesses in Addis Ababa", intro: "Search by name, or filter by area and category." },
  addPage: {
    areaLabel: "Area",
    chooseArea: "Choose the area",
    eyebrow: "Free listing",
    title: "Add your business",
    intro: "Tell us about your business. We check every submission and publish it within a few days.",
    claimingTitle: "Claiming",
    quick: {
      details: "Add or correct the details now (optional)",
      detailsHint: "Name, area, hours, links, description and photo. You can also tell us when we call.",
      links: "Website and social links (optional)",
      about: "Description and photo (optional)",
      businessPhone: "Business phone (shown on the listing)",
      verify: "How we check a claim: before handing over a listing, we call you on the number you give here, and the business’s listed number when it has one.",
    },
    sections: { business: "Your business", contact: "How customers reach you", about: "Describe it", you: "About you" },
    fields: {
      nameEn: "Business name (English)",
      nameAm: "Business name (Amharic, optional)",
      category: "Category",
      chooseCategory: "Choose a category",
      landmark: "Where is it?",
      landmarkHint: "A landmark people know, e.g. “near 93 Mazoriya” or “near Tulu Dimtu roundabout”.",
      mapsLink: "Google Maps link (optional)",
      mapsLinkHint: "Open your place in Google Maps → Share → Copy link.",
      pin: {
        label: "Pin it on the map (optional)",
        openHint: "Show people exactly where the door is — it puts your place on our map and makes Directions work.",
        tapHint: "Tap the map where the entrance is.",
        dragHint: "Drag the pin to move it, or tap somewhere else.",
        useLocation: "I'm there now — use my location",
        locating: "Finding you…",
        locationFailed: "Couldn't get your location. Tap the map instead.",
        remove: "Remove pin",
        pinned: "Pinned ✓",
      },
      phone: "Phone",
      website: "Website",
      facebook: "Facebook",
      instagram: "Instagram",
      telegram: "Telegram",
      hours: "Opening hours",
      hoursPicker: {
        modes: { skip: "Not sure / skip", set: "Set the hours", always: "Open 24 hours" },
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        from: "opens",
        to: "closes",
        closed: "Closed",
        copyFirst: "Same hours on every open day",
        lateHint: "Closes after midnight? Just pick the closing time.",
      },
      descriptionEn: "Description (English)",
      descriptionAm: "Description (Amharic, optional)",
      yourName: "Your name",
      yourPhone: "Your phone (not published)",
      yourPhoneOptional: "Your phone (optional, not published)",
      relationship: "You are the…",
      owner: "Owner",
      manager: "Manager / staff",
      customer: "Customer",
      consent: "I confirm the details are correct and may be published.",
      photo: "Photo (optional)",
      photoHint: "The front or inside, so people know it when they see it.",
      photoChange: "Change photo",
      photoRemove: "Remove",
    },
    submit: "Send for review",
    sending: "Sending…",
    successTitle: "Thank you!",
    successBody: "We received your submission and will review it soon. We may call you to confirm.",
    another: "Add another business",
    errors: {
      required: "Please fill in the business name, category and your name and phone.",
      contact: "Add at least one way to reach the business: phone, website or a social link.",
      consent: "Please confirm the details may be published.",
      photo: "The photo must be a JPEG, PNG or WebP image under 5 MB.",
      failed: "Sorry, something went wrong. Please try again.",
    },
  },
  aboutPage: {
    eyebrow: "About",
    title: "A directory for Addis Ababa neighbourhoods",
    intro: "Addis Ababa Directory helps people find the businesses and services around them — and helps local businesses be found.",
    sections: [
      {
        title: "Where the listings come from",
        body: "Listings come from OpenStreetMap (a free map made by volunteers), from our own research on Google Maps and in the street, and from business owners. Places we have not yet checked by phone or visit are marked “Not yet confirmed”. Owners can claim their listing to add or correct details, and we review every change.",
      },
      {
        title: "Free for businesses",
        body: "Listing a business is free. Owners can add a description in English and Amharic, a photo, opening hours, phone, website and social links, and update them at any time.",
      },
      {
        title: "Which area",
        body: "The directory started in Bole Bulbula, east of the Bulbula river (Bole 17/19/20, 93 Mazoriya, the Bulbula condominiums, the road to Bole Michael), and now also covers Tulu Dimtu in Akaki Kaliti (the roundabout, Arsema Square, the condominiums and the expressway toll gate) and Summit in Bole (the Summit roundabout, the Summit condominiums, Fiyel Bet and the road to Salite Mihret), and five neighbourhoods of central Bole: Bole Medhanialem, Atlas, Rwanda & Friendship, Bole Michael and Gerji. More areas of Addis Ababa will follow.",
      },
    ],
    contactTitle: "Questions or corrections",
    privacy: "We count visits to improve the directory, anonymously: no cookies and no IP addresses stored. Details are in the privacy policy.",
  },
  footer: {
    blurb: "Businesses, services and community places in Bole Bulbula, Tulu Dimtu, Summit and more of Addis Ababa.",
    explore: "Explore",
    contact: "Contact",
    rights: "Map data © OpenStreetMap contributors.",
    androidApp: "Get the Android app",
    privacy: "Privacy",
    terms: "Terms of use",
  },
  reviews: {
    title: "Reviews",
    count: "{n} reviews",
    one: "1 review",
    none: "No reviews yet. Been here? Tell your neighbours how it was.",
    write: "Write a review",
    yourRating: "Your rating",
    stars: ["Poor", "Fair", "Good", "Very good", "Excellent"],
    name: "Your first name",
    text: "What was it like? (optional)",
    textHint: "Be fair and specific: service, prices, opening times. No links or phone numbers.",
    submit: "Send review",
    sending: "Sending…",
    thanks: "Thank you! Your review will appear once we've checked it.",
    moderated: "Reviews are by visitors and checked before they appear.",
    showAll: "Show all {n} reviews",
    latestEyebrow: "From neighbours",
    latestTitle: "Latest reviews",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    errors: {
      rating: "Choose a star rating.",
      name: "Add your first name.",
      links: "Please leave out links, usernames and phone numbers.",
      already: "You've already reviewed this place today.",
      failed: "Something went wrong. Please try again.",
    },
  },
};

/* Amharic: draft, to be reviewed. */
const am: Content = {
  locale: "am",
  meta: {
    title: "የአዲስ አበባ ማውጫ — በአዲስ አበባ ያሉ የአካባቢ ንግዶች",
    description: "በቦሌ ቡልቡላ፣ በቱሉ ዲምቱ፣ በሰሚትና በሌሎች የአዲስ አበባ አካባቢዎች ያሉ ካፌዎች፣ ሱቆች፣ ፋርማሲዎች፣ ባንኮች፣ አገልግሎቶችና የማህበረሰብ ቦታዎች — ከስልክ፣ ሰዓት፣ ድረ ገጽና ካርታ ጋር።",
    businesses: "በቦሌ ቡልቡላ፣ በቱሉ ዲምቱ፣ በሰሚትና በሌሎች የአዲስ አበባ አካባቢዎች ያሉ ካፌዎች፣ ዳቦ ቤቶች፣ ፋርማሲዎች፣ ባንኮች፣ ሱቆችና አገልግሎቶች፦ በስም ወይም በዘርፍ ይፈልጉ፣ ክፍት የሆኑትን ይመልከቱ፣ ይደውሉ ወይም አቅጣጫ ያግኙ።",
    about: "የአዲስ አበባ ማውጫ ከቦሌ ቡልቡላ፣ ከቱሉ ዲምቱና ከሰሚት የጀመረ የአዲስ አበባ አካባቢዎች ነፃ መመሪያ ነው፦ ማን እንደሚያስተዳድረው፣ ዝርዝሮቹ ከየት እንደመጡ፣ እንዲሁም ቦታ እንዴት እንደሚጨምሩ ወይም እንደሚያርሙ።",
    add: "በአዲስ አበባ ያለ ንግድዎን በነፃ ያስመዝግቡ፣ ወይም ዝርዝርዎን ተረክበው ፎቶ፣ ሰዓት፣ መግለጫና ድረ ገጽ ያክሉ። ከመታተሙ በፊት ይገመገማል።",
  },
  ui: {
    openMenu: "ማውጫ ክፈት",
    closeMenu: "ማውጫ ዝጋ",
    language: "ቋንቋ",
    search: "ንግድ ይፈልጉ፣ ለምሳሌ ዳቦ ቤት፣ ባንክ፣ ቱኪያ…",
    searchButton: "ፈልግ",
    searchShort: "ዳቦ ቤት፣ ባንክ፣ ቱኪያ…",
    all: "ሁሉም",
    area: "አካባቢ",
    allAreas: "ሁሉም አካባቢዎች",
    results: "{n} ቦታዎች",
    resultOne: "1 ቦታ",
    noResults: "እስካሁን የሚመሳሰል የለም። እዚህ መኖር ያለበት ቦታ ያውቃሉ? ያክሉት።",
    unclaimed: "ያልተረጋገጠ",
    unclaimedHint: "ከሕዝባዊ የካርታ መረጃ የተወሰደ — ንግዱ እስካሁን አላረጋገጠውም።",
    unconfirmed: "ገና ያልተረጋገጠ",
    addPhone: "የእርስዎ ንግድ ነው? ስልክዎን ያክሉ",
    unconfirmedHint: "ከGoogle ካርታ የተገኘ እና ገና ያልተረጋገጠ — ከመሄድዎ በፊት ይደውሉ ወይም በGoogle ካርታ ይክፈቱ። የእርስዎ ንግድ ነው? ስልክና የሥራ ሰዓት ለመጨመር ይረከቡት።",
    verified: "በባለቤቱ የተረጋገጠ",
    featured: "ተለይቶ የቀረበ",
    offerLabel: "ቅናሽ",
    call: "ይደውሉ",
    website: "ድረ ገጽ",
    directions: "አቅጣጫ",
    openInMaps: "በGoogle ካርታ ይክፈቱ",
    viewOnMap: "በካርታ ይመልከቱ",
    details: "ዝርዝር",
    hours: "የስራ ሰዓት",
    phone: "ስልክ",
    address: "የት",
    socials: "በኢንተርኔት",
    claim: "ይህ የእርስዎ ንግድ ነው? ይረከቡት",
    claimHint: "መግለጫ፣ ፎቶ፣ ሰዓትና አድራሻ በነፃ ያክሉ።",
    claimLink: "በነፃ ይረከቡት",
    generated: "ከዝርዝሩ መረጃ የተዘጋጀ ማጠቃለያ። ባለቤቱ በራሱ መግለጫ ሊተካው ይችላል።",
    osmCredit: "የቦታ መረጃ © OpenStreetMap አበርካቾች",
    back: "ሁሉም ንግዶች",
    businesses: "ንግዶች",
    community: "ማህበረሰብ",
    openNow: "አሁን ክፍት",
    closedNow: "ዝግ",
    until: "እስከ {t}",
    opensToday: "{t} ይከፈታል",
    opensDay: "{d} {t} ይከፈታል",
    open24: "24 ሰዓት ክፍት",
    nearMe: "በአቅራቢያዬ",
    locating: "አካባቢዎን በመፈለግ ላይ…",
    noLocation: "አካባቢዎን ማግኘት አልተቻለም",
    away: "{d} ርቀት",
    showMap: "ካርታ",
    showList: "ዝርዝር",
    share: "አጋራ",
    copied: "ሊንኩ ተቀድቷል",
    copyLink: "ሊንኩን ቅዳ",
    showMore: "ተጨማሪ አሳይ",
    nearby: "በአቅራቢያ",
    googleTitle: "በGoogle ካርታ",
    googleReviews: "{n} የGoogle ግምገማዎች",
    readOnGoogle: "ሁሉንም ግምገማዎች በGoogle ካርታ",
    readMore: "ተጨማሪ ያንብቡ",
    showLess: "ያሳንሱ",
    fromGoogle: "ደረጃ፣ ግምገማዎችና ዝርዝሮች ከGoogle ካርታ በቀጥታ። ግምገማዎቹ የGoogle ተጠቃሚዎች ናቸው።",
    googleClosedPermanently: "Google ካርታ ይህ ቦታ በቋሚነት እንደተዘጋ ይገልጻል። ከመሄድዎ በፊት ይደውሉ።",
    googleClosedTemporarily: "Google ካርታ ይህ ቦታ ለጊዜው እንደተዘጋ ይገልጻል።",
    servicesTitle: "አገልግሎቶች",
    priceRange: "ዋጋ",
    menu: "ሜኑ",
    starsRow: "{n} ኮከብ",
    peopleMention: "ሰዎች የሚጠቅሱት",
    menuFrom: "ምንጭ፦ {source}። ዋጋዎች ተለውጠው ሊሆን ይችላል — ቦታውን ይጠይቁ።",
    birr: "ብር",
    googlePhotos: "ፎቶዎች",
    googlePhotoBy: "ፎቶ፦ {name}",
    googleServices: "አገልግሎቶች",
    googlePrice: { FREE: "ነፃ", INEXPENSIVE: "ርካሽ", MODERATE: "መካከለኛ ዋጋ", EXPENSIVE: "ውድ", VERY_EXPENSIVE: "በጣም ውድ" },
    googleAmenities: {
      hasDineIn: "እዚያው መመገብ",
      hasTakeout: "ይዞ መሄድ",
      hasDelivery: "ማድረስ (ዴሊቨሪ)",
      isReservable: "ቦታ ማስያዝ ይቻላል",
      hasOutdoorSeating: "የውጭ መቀመጫ",
      servesCoffee: "ቡና",
      servesBreakfast: "ቁርስ",
      servesLunch: "ምሳ",
      servesDinner: "እራት",
      servesDessert: "ጣፋጭ ምግቦች",
      servesVegetarianFood: "የአትክልት ምግብ",
      isGoodForChildren: "ለልጆች ተስማሚ",
      isGoodForGroups: "ለቡድን ተስማሚ",
      hasRestroom: "መጸዳጃ ቤት",
      wheelchairEntrance: "ለዊልቸር ተደራሽ መግቢያ",
      acceptsCards: "ካርድ ይቀበላል",
      freeParking: "ነፃ ፓርኪንግ",
    },
    allInCategory: "ሁሉም {c}",
    showing: "ከ{t} {n} በማሳየት ላይ",
    sortRecommended: "የሚመከሩ",
    sortHint: "የሚመከሩ፦ ተለይተው የቀረቡ ቦታዎች መጀመሪያ፣ ከዚያ በባለቤቶቻቸው የሚተዳደሩ፣ ከዚያ የተረጋገጡ።",
    skip: "ወደ ይዘቱ ይዝለሉ",
    sortAZ: "ሀ–ፐ",
    clearFilters: "ማጣሪያዎችን አጽዳ",
    addIt: "ቦታ ያክሉ",
    source: { osm: "ምንጭ፦ OpenStreetMap", owner: "በንግዱ የተጨመረ", admin: "በአዲስ አበባ ማውጫ የተጨመረ" },
    suggestEdit: "እርማት ይጠቁሙ",
    days: ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ", "እሑድ"],
  },
  nav: [
    { label: "መነሻ", href: "/" },
    { label: "አካባቢዎች", href: "/areas" },
    { label: "ንግዶች", href: "/businesses" },
    { label: "ስለ እኛ", href: "/about" },
  ],
  cta: { label: "ንግድዎን ያክሉ", href: "/add" },
  hero: {
    eyebrow: "አዲስ አበባ · በየአካባቢው",
    title: "የአካባቢዎ ሁሉ ነገር፣ በአንድ ቦታ።",
    body: "ካፌዎች፣ ፋርማሲዎች፣ ባንኮች፣ ሱቆችና አገልግሎቶች — ከስልክ ቁጥር፣ የስራ ሰዓትና አቅጣጫ ጋር።",
    stats: { businesses: "የተመዘገቡ ቦታዎች", categories: "ዘርፎች" },
  },
  categoriesSection: { eyebrow: "ያስሱ", title: "ምን እየፈለጉ ነው?" },
  mapSection: { eyebrow: "በካርታ ላይ", title: "አካባቢዎ በጨረፍታ", body: "ቦታው የሚታወቅ እያንዳንዱ ዝርዝር። ለዝርዝር ምልክቱን ይንኩ።" },
  areasSection: {
    eyebrow: "አካባቢዎች",
    title: "አካባቢዎን ይምረጡ",
    body: "እያንዳንዱ አካባቢ የራሱ ካርታ፣ ዘርፎችና ቦታዎች አሉት።",
    places: "{n} ቦታዎች",
    one: "1 ቦታ",
    explore: "ያስሱ",
    soon: { title: "ተጨማሪ አካባቢዎች በቅርቡ", body: "በአዲስ አበባ ዙሪያ አካባቢዎችን እየጨመርን ነው። የእርስዎ ቀጣዩ እንዲሆን ይፈልጋሉ? ይንገሩን።", link: "አካባቢ ይጠቁሙ" },
    yourArea: "የእርስዎ አካባቢ",
    useLocation: "ያለሁበትን ተጠቀም",
    searchIn: "በ{a} ውስጥ እየፈለጉ ነው",
    everywhere: "ሁሉም አካባቢዎች",
    choose: "አካባቢ ይምረጡ",
  },
  areasPage: {
    title: "የአዲስ አበባ አካባቢዎች",
    intro: "ቦታዎቹን፣ ዘርፎቹንና ካርታውን ለማየት አካባቢ ይምረጡ።",
    description: "በማውጫው ላይ ያሉ የአዲስ አበባ አካባቢዎች፣ እያንዳንዳቸው ከካፌዎቻቸው፣ ሱቆቻቸው፣ ፋርማሲዎቻቸው፣ ባንኮቻቸውና አገልግሎቶቻቸው ጋር።",
  },
  areaPage: {
    eyebrow: "{s} · አዲስ አበባ",
    description: "በ{a}፣ አዲስ አበባ ያሉ {n} ቦታዎች፦ ካፌዎች፣ ሱቆች፣ ፋርማሲዎች፣ ባንኮችና አገልግሎቶች ከስልክ ቁጥር፣ የስራ ሰዓትና አቅጣጫ ጋር።",
    intro: "በ{a} {n} ቦታዎች።",
    other: "ሌሎች አካባቢዎች",
    browse: "{a}ን በዘርፍ ያስሱ",
    catTitle: "በ{a} ያሉ {c}",
    catDescription: "በ{a}፣ አዲስ አበባ ያሉ {n} {c} ከስልክ ቁጥር፣ የስራ ሰዓትና አቅጣጫ ጋር።",
    catIntro: "በ{a}፣ አዲስ አበባ {n} ቦታዎች።",
    catAll: "በ{a} ያሉ ቦታዎች በሙሉ",
  },
  newest: { eyebrow: "በማውጫው", title: "ለመጀመር ጥቂት ቦታዎች", link: { label: "ሁሉንም ይመልከቱ", href: "/businesses" } },
  featuredSection: { eyebrow: "ተለይተው የቀረቡ", title: "ተለይተው የቀረቡ ቦታዎች", body: "እነዚህ ቦታዎች ቀድመው እንዲታዩ ይከፍላሉ፤ ይህም ማውጫውን ለሁሉም ነጻ ያደርገዋል።" },
  ownerBand: {
    title: "እዚህ ንግድ አለዎት?",
    body: "ደንበኞች እንዲያገኙዎት ያድርጉ። ንግድዎን በነፃ ያክሉ፣ ቀድሞ ከተመዘገበ ደግሞ ይረከቡት። እያንዳንዱን ማመልከቻ ከመታተሙ በፊት እንገመግማለን።",
    points: [
      "የራስዎ ገጽ በነፃ፦ ፎቶ፣ የስራ ሰዓት፣ ሜኑና የካርታ ቦታ፣ በእንግሊዝኛና በአማርኛ",
      "ደንበኞች በአንድ ንክኪ ይደውሉልዎታል ወይም አቅጣጫ ያገኛሉ",
      "የተረጋገጠ ምልክትና የደንበኞችዎ ግምገማዎች",
      "በቴሌግራምና በዋትስአፕ የሚያጋሩት ሊንክ",
    ],
    button: "ንግድዎን ያክሉ",
  },
  proof: {
    contacts: "ጥሪዎችና የአቅጣጫ ጥያቄዎች፣ ባለፉት 30 ቀናት",
    reviews: "የጎብኚዎች ግምገማዎች",
    views: "የገጽ እይታዎች፣ ባለፉት 30 ቀናት",
    ownerContacts: "ባለፉት 30 ቀናት ሰዎች በአዲስ አበባ ማውጫ በኩል {n} ጊዜ ለንግዶች ደውለዋል ወይም አቅጣጫ ጠይቀዋል።",
    ownerClaimed: "{n} ንግዶች ዝርዝራቸውን ራሳቸው ያስተዳድራሉ።",
  },
  appBand: {
    title: "የአዲስ አበባ ማውጫ በኪስዎ",
    body: "አሁን ክፍት የሆኑ ቦታዎችን ያግኙ፣ በአንድ ንክኪ ይደውሉ ወይም አቅጣጫ ያግኙ፣ ያለ ኢንተርኔትም ይሰራል። ለአንድሮይድ ነፃ።",
    button: "የአንድሮይድ መተግበሪያውን ያግኙ",
    note: "ነፃ · አንድሮይድ",
    install: {
      button: "ወይም ድረ-ገጹን በስልክዎ መነሻ ገጽ ላይ ያክሉ",
      ios: "በSafari ውስጥ Share የሚለውን ይንኩ፣ ከዚያ “Add to Home Screen”ን ይምረጡ።",
      other: "የአሳሽዎን ምናሌ (⋮) ይክፈቱ፣ ከዚያ “Add to Home screen” ወይም “Install app”ን ይምረጡ።",
    },
  },
  correction: {
    prompt: "ምን ተሳስቷል ወይም ጎድሏል? አዲስ ስልክ ቁጥር፣ የስራ ሰዓት፣ የተዘጋ ቦታ…",
    message: "እርማትዎ",
    contact: "ስልክዎ ወይም ቴሌግራም (አማራጭ፣ ልንጠይቅዎ ከቻልን)",
    send: "እርማቱን ላክ",
    sending: "በመላክ ላይ…",
    thanks: "እናመሰግናለን! አረጋግጠን ገጹን እናስተካክላለን።",
    error: "እባክዎ ጥቂት ቃላት ይጻፉ።",
  },
  categoryPage: {
    title: "{c} በአዲስ አበባ",
    description: "{c} በቦሌ ቡልቡላ፣ በቱሉ ዲምቱ፣ በሰሚትና በሌሎች የአዲስ አበባ አካባቢዎች፦ {n} ቦታዎች ከስልክ ቁጥር፣ ከስራ ሰዓት፣ ከአቅጣጫና ከግምገማ ጋር።",
    intro: "{n} ቦታዎች። ይደውሉ፣ አሁን ክፍት የሆኑትን ይመልከቱ ወይም አቅጣጫ ያግኙ።",
    browse: "በምድብ ይመልከቱ",
    all: "ሁሉም ድርጅቶች",
  },
  notFound: {
    title: "ገጹ አልተገኘም",
    body: "ሊንኩ የቆየ ሊሆን ወይም ቦታው ተቀይሮ ሊሆን ይችላል። ማውጫውን ይፈልጉ ወይም ወደ መነሻ ይመለሱ።",
    search: "ቦታዎችን ይፈልጉ፣ ለምሳሌ ፋርማሲ",
    searchButton: "ፈልግ",
    home: "መነሻ",
    browse: "ሁሉም ድርጅቶች",
  },
  listPage: { eyebrow: "ማውጫ", title: "በአዲስ አበባ ያሉ ንግዶች", intro: "በስም ይፈልጉ፣ ወይም በአካባቢና በዘርፍ ይምረጡ።" },
  addPage: {
    areaLabel: "አካባቢ",
    chooseArea: "አካባቢውን ይምረጡ",
    eyebrow: "ነፃ ምዝገባ",
    title: "ንግድዎን ያክሉ",
    intro: "ስለ ንግድዎ ይንገሩን። እያንዳንዱን ማመልከቻ አጣርተን በጥቂት ቀናት ውስጥ እናትማለን።",
    claimingTitle: "እየተረከቡ ያሉት",
    quick: {
      details: "ዝርዝሮቹን አሁን ያክሉ ወይም ያርሙ (አማራጭ)",
      detailsHint: "ስም፣ አካባቢ፣ የስራ ሰዓት፣ ሊንኮች፣ መግለጫና ፎቶ። ስንደውልልዎም ሊነግሩን ይችላሉ።",
      links: "ድረ-ገጽና የማኅበራዊ ሚዲያ ሊንኮች (አማራጭ)",
      about: "መግለጫና ፎቶ (አማራጭ)",
      businessPhone: "የንግዱ ስልክ (በገጹ ላይ ይታያል)",
      verify: "የይገባኛል ጥያቄን እንዴት እንደምናረጋግጥ፦ ዝርዝሩን ከማስረከባችን በፊት እዚህ በሚሰጡት ቁጥር፣ ንግዱ የተመዘገበ ቁጥር ካለው ደግሞ በእሱም እንደውላለን።",
    },
    sections: { business: "ንግድዎ", contact: "ደንበኞች እንዴት ያገኙዎታል", about: "ይግለጹት", you: "ስለ እርስዎ" },
    fields: {
      nameEn: "የንግዱ ስም (በእንግሊዝኛ)",
      nameAm: "የንግዱ ስም (በአማርኛ፣ አማራጭ)",
      category: "ዘርፍ",
      chooseCategory: "ዘርፍ ይምረጡ",
      landmark: "የት ነው?",
      landmarkHint: "ሰዎች የሚያውቁት ምልክት፣ ለምሳሌ “93 ማዞሪያ አጠገብ” ወይም “ቱሉ ዲምቱ አደባባይ አጠገብ”።",
      mapsLink: "የGoogle ካርታ ሊንክ (አማራጭ)",
      mapsLinkHint: "ቦታዎን በGoogle ካርታ ይክፈቱ → Share → Copy link።",
      pin: {
        label: "በካርታ ላይ ምልክት ያድርጉ (አማራጭ)",
        openHint: "በሩ የት እንዳለ በትክክል ያሳዩ — ቦታዎ በካርታችን ላይ ይታያል፣ «አቅጣጫ» ቁልፉም ይሠራል።",
        tapHint: "መግቢያው ባለበት ቦታ ካርታውን ይንኩ።",
        dragHint: "ምልክቱን ለማንቀሳቀስ ይጎትቱት፣ ወይም ሌላ ቦታ ይንኩ።",
        useLocation: "አሁን እዚያ ነኝ — አካባቢዬን ተጠቀም",
        locating: "እየፈለግንዎ ነው…",
        locationFailed: "አካባቢዎን ማግኘት አልተቻለም። ካርታውን ይንኩ።",
        remove: "ምልክቱን አንሳ",
        pinned: "ምልክት ተደርጓል ✓",
      },
      phone: "ስልክ",
      website: "ድረ ገጽ",
      facebook: "Facebook",
      instagram: "Instagram",
      telegram: "Telegram",
      hours: "የስራ ሰዓት",
      hoursPicker: {
        modes: { skip: "እርግጠኛ አይደለሁም / እለፍ", set: "ሰዓቱን ልሙላ", always: "24 ሰዓት ክፍት" },
        days: ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ", "እሑድ"],
        from: "ይከፈታል",
        to: "ይዘጋል",
        closed: "ዝግ",
        copyFirst: "ክፍት በሆኑ ቀናት ሁሉ አንድ አይነት ሰዓት",
        lateHint: "ሰዓቱ በዓለም አቀፍ አቆጣጠር ነው፤ በቅንፍ ያለው የኢትዮጵያ ሰዓት ነው።",
      },
      descriptionEn: "መግለጫ (በእንግሊዝኛ)",
      descriptionAm: "መግለጫ (በአማርኛ፣ አማራጭ)",
      yourName: "ስምዎ",
      yourPhone: "ስልክዎ (አይታተምም)",
      yourPhoneOptional: "ስልክዎ (አማራጭ፣ አይታተምም)",
      relationship: "እርስዎ…",
      owner: "ባለቤት",
      manager: "ሥራ አስኪያጅ / ሠራተኛ",
      customer: "ደንበኛ",
      consent: "መረጃው ትክክል እንደሆነና ሊታተም እንደሚችል አረጋግጣለሁ።",
      photo: "ፎቶ (አማራጭ)",
      photoHint: "የፊት ለፊቱ ወይም የውስጡ፣ ሰዎች ሲያዩት እንዲያውቁት።",
      photoChange: "ፎቶ ይቀይሩ",
      photoRemove: "ያስወግዱ",
    },
    submit: "ለግምገማ ይላኩ",
    sending: "በመላክ ላይ…",
    successTitle: "እናመሰግናለን!",
    successBody: "ማመልከቻዎ ደርሶናል፤ በቅርቡ እንገመግመዋለን። ለማረጋገጥ ልንደውልልዎ እንችላለን።",
    another: "ሌላ ንግድ ያክሉ",
    errors: {
      required: "እባክዎ የንግዱን ስም፣ ዘርፍ እንዲሁም ስምዎንና ስልክዎን ይሙሉ።",
      contact: "ቢያንስ አንድ መገናኛ ያክሉ፦ ስልክ፣ ድረ ገጽ ወይም የማህበራዊ ሚዲያ ሊንክ።",
      consent: "እባክዎ መረጃው ሊታተም እንደሚችል ያረጋግጡ።",
      photo: "ፎቶው ከ5 ሜባ በታች የሆነ JPEG፣ PNG ወይም WebP ምስል መሆን አለበት።",
      failed: "ይቅርታ፣ ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።",
    },
  },
  aboutPage: {
    eyebrow: "ስለ እኛ",
    title: "ለአዲስ አበባ አካባቢዎች የተዘጋጀ ማውጫ",
    intro: "የአዲስ አበባ ማውጫ ሰዎች በአካባቢያቸው ያሉ ንግዶችንና አገልግሎቶችን እንዲያገኙ፣ የአካባቢው ንግዶችም እንዲገኙ ይረዳል።",
    sections: [
      {
        title: "ዝርዝሮቹ ከየት ይመጣሉ",
        body: "ዝርዝሮቹ ከOpenStreetMap (በበጎ ፈቃደኞች ከተሠራ ነፃ ካርታ)፣ በGoogle Maps እና በመንገድ ላይ ካደረግነው ጥናት፣ እንዲሁም ከንግድ ባለቤቶች የተሰበሰቡ ናቸው። በስልክ ወይም በአካል ያላረጋገጥናቸው ቦታዎች “ገና ያልተረጋገጠ” ተብለው ይታያሉ። ባለቤቶች ዝርዝራቸውን ወስደው መረጃ መጨመር ወይም ማስተካከል ይችላሉ፤ እያንዳንዱን ለውጥ እንገመግማለን።",
      },
      {
        title: "ለንግዶች ነፃ",
        body: "ንግድ መመዝገብ ነፃ ነው። ባለቤቶች በእንግሊዝኛና በአማርኛ መግለጫ፣ ፎቶ፣ የስራ ሰዓት፣ ስልክ፣ ድረ ገጽና የማህበራዊ ሚዲያ ሊንኮችን ማክልና በማንኛውም ጊዜ ማሻሻል ይችላሉ።",
      },
      {
        title: "የትኛው አካባቢ",
        body: "ማውጫው የጀመረው ከቡልቡላ ወንዝ በስተምሥራቅ ባለው ቦሌ ቡልቡላ ነው (ቦሌ 17/19/20፣ 93 ማዞሪያ፣ የቡልቡላ ኮንዶሚኒየሞች፣ ወደ ቦሌ ሚካኤል የሚወስደው መንገድ)፤ አሁን ደግሞ በአቃቂ ቃሊቲ የሚገኘውን ቱሉ ዲምቱን (አደባባዩ፣ አርሴማ አደባባይ፣ ኮንዶሚኒየሞቹና የፍጥነት መንገዱ የክፍያ ጣቢያ) እና በቦሌ የሚገኘውን ሰሚትን (ሰሚት አደባባይ፣ የሰሚት ኮንዶሚኒየሞች፣ ፍየል ቤትና ወደ ሳሊተ ምሕረት የሚወስደው መንገድ)፣ እንዲሁም የመሃል ቦሌን አምስት ሰፈሮች፦ ቦሌ መድኃኔዓለም፣ አትላስ፣ ሩዋንዳና ፍሬንድሺፕ፣ ቦሌ ሚካኤልና ገርጂን ይሸፍናል። ሌሎች የአዲስ አበባ አካባቢዎችም ይጨመራሉ።",
      },
    ],
    contactTitle: "ጥያቄ ወይም እርማት",
    privacy: "ማውጫውን ለማሻሻል ጉብኝቶችን ስማቸው ሳይታወቅ እንቆጥራለን፤ ኩኪ ወይም የIP አድራሻ አናስቀምጥም። ዝርዝሩ በግላዊነት ፖሊሲው ውስጥ አለ።",
  },
  footer: {
    blurb: "በቦሌ ቡልቡላ፣ በቱሉ ዲምቱ፣ በሰሚትና በሌሎች የአዲስ አበባ አካባቢዎች ያሉ ንግዶች፣ አገልግሎቶችና የማህበረሰብ ቦታዎች።",
    explore: "ያስሱ",
    contact: "ያግኙን",
    rights: "የካርታ መረጃ © OpenStreetMap አበርካቾች።",
    androidApp: "የአንድሮይድ መተግበሪያውን ያግኙ",
    privacy: "ግላዊነት",
    terms: "የአጠቃቀም ደንቦች",
  },
  reviews: {
    title: "ግምገማዎች",
    count: "{n} ግምገማዎች",
    one: "1 ግምገማ",
    none: "እስካሁን ግምገማ የለም። ሄደው ያውቃሉ? እንዴት እንደነበር ለጎረቤቶችዎ ይንገሩ።",
    write: "ግምገማ ይጻፉ",
    yourRating: "የእርስዎ ደረጃ",
    stars: ["ደካማ", "መካከለኛ", "ጥሩ", "በጣም ጥሩ", "እጅግ በጣም ጥሩ"],
    name: "የመጀመሪያ ስምዎ",
    text: "እንዴት ነበር? (አማራጭ)",
    textHint: "ፍትሃዊና ግልጽ ይሁኑ፦ አገልግሎት፣ ዋጋ፣ የሥራ ሰዓት። ሊንክ ወይም ስልክ ቁጥር አያስገቡ።",
    submit: "ግምገማ ይላኩ",
    sending: "በመላክ ላይ…",
    thanks: "እናመሰግናለን! ግምገማዎ ከተረጋገጠ በኋላ ይታያል።",
    moderated: "ግምገማዎቹ የጎብኚዎች ናቸው፤ ከመታየታቸው በፊት ይረጋገጣሉ።",
    showAll: "ሁሉንም {n} ግምገማዎች ይመልከቱ",
    latestEyebrow: "ከጎረቤቶች",
    latestTitle: "የቅርብ ጊዜ ግምገማዎች",
    months: ["ጃን", "ፌብ", "ማርች", "ኤፕሪ", "ሜይ", "ጁን", "ጁላይ", "ኦገ", "ሴፕ", "ኦክቶ", "ኖቬ", "ዲሴ"],
    errors: {
      rating: "እባክዎ የኮከብ ደረጃ ይምረጡ።",
      name: "የመጀመሪያ ስምዎን ያስገቡ።",
      links: "እባክዎ ሊንክ፣ የተጠቃሚ ስም ወይም ስልክ ቁጥር አያስገቡ።",
      already: "ዛሬ ይህን ቦታ አስቀድመው ገምግመዋል።",
      failed: "ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።",
    },
  },
};

const dictionaries: Record<Locale, Content> = { en, am };

export function getContent(locale: Locale): Content {
  return dictionaries[locale];
}
