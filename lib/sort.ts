/**
 * Name order for lists: names that start with a letter first, then ones that start with a digit
 * or symbol ("251 Store"), each in normal alphabetical order. Without this, research leads named
 * after phone prefixes or numbers led every list.
 */
export function byName(a: string, b: string) {
  const letter = (s: string) => (/^\p{L}/u.test(s.trim()) ? 0 : 1);
  return letter(a) - letter(b) || a.localeCompare(b);
}
