/**
 * Tidy display text from research data. Plain functions, safe anywhere.
 */

/** "Bole 17/19/20 (Plus Code XQ2Q+VQ)" → "Bole 17/19/20": Google's plus codes mean nothing to readers. */
export function cleanAddress(s: string | null | undefined): string | null {
  if (!s) return null;
  const out = s
    .replace(/\s*[(,]?\s*plus\s*code[:\s]*[23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{0,3}\s*\)?/gi, "")
    .replace(/\s*\b[23456789CFGHJMPQRVWX]{4}\+[23456789CFGHJMPQRVWX]{2,3}\b,?\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,;–—-]+|[\s,;–—-]+$/g, "");
  return out || null;
}

/**
 * One way of writing Ethiopian numbers: "0920 250 631", "+251920250631" and "251 92 025 0631"
 * all become "+251 920 250 631" (mobiles) or "+251 11 646 1234" (Addis landlines). Anything
 * that isn't a 9-digit national number is left as it was. Several numbers ("… / …") each.
 */
export function formatPhone(s: string | null | undefined): string | null {
  if (!s) return null;
  return s
    .split(/\s*[/,;]\s*/)
    .map((part) => {
      const d = part.replace(/\D/g, "");
      const n = d.startsWith("251") ? d.slice(3) : d.startsWith("0") ? d.slice(1) : d;
      if (n.length !== 9) return part.trim();
      return /^[79]/.test(n) ? `+251 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` : `+251 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`;
    })
    .join(" / ");
}
