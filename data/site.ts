/** Facts about the directory itself (not about listed businesses — those live in the CMS). */
export const site = {
  nameEn: "Addis Ababa Directory",
  nameAm: "የአዲስ አበባ ማውጫ",
  /** Under the name in the header (the name itself now says Addis Ababa). */
  taglineEn: "Area by area",
  taglineAm: "በየአካባቢው",
  areaEn: "Addis Ababa",
  areaAm: "አዲስ አበባ",
  /** Map view when no area is chosen: between Bole Bulbula and Tulu Dimtu. Each area has its own (admin → Areas). */
  center: { lat: 8.912, lng: 38.802 },
  zoom: 13,
  /** Who runs the directory — shown on the About page and used for listing questions. */
  operator: {
    name: "Yoseph Gebeyehu",
    phone: "+251 918 292 773",
    phoneHref: "tel:+251918292773",
    email: "yosephgebeyehu73@gmail.com",
    telegram: "https://t.me/YosephGebeyehu",
    telegramHandle: "@YosephGebeyehu",
  },
} as const;

/** Lucide icon per category slug (see components/CategoryIcon.tsx). */
export type CategoryGroup = "business" | "community";
