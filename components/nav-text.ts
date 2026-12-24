import type { Content } from "@/data/content";
import type { NavText } from "./NavClient";

/** The few strings the header needs (the browser gets these, not the whole page dictionary). */
export function navText(c: Content): NavText {
  return {
    locale: c.locale,
    cta: c.cta,
    nav: c.nav,
    ui: { language: c.ui.language, openMenu: c.ui.openMenu, closeMenu: c.ui.closeMenu },
    areaSwitch: { choose: c.areasSection.choose, everywhere: c.areasSection.everywhere, yourArea: c.areasSection.yourArea },
  };
}
