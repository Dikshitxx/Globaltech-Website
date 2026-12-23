/** Admin-only UI preferences. Stored in cookies (scoped to /admin) so the server renders the chosen
 * theme and sidebar width on the first byte: no flash, no hydration mismatch, and the storefront
 * never reads them. */
export const THEME_COOKIE = "glitch_admin_theme";
export const NAV_COOKIE = "glitch_admin_nav";
export const THEMES = ["dark", "light"];
const YEAR = 60 * 60 * 24 * 365;

/** @param {string|undefined} value */
export const readTheme = (value) => (value === "light" ? "light" : "dark");
/** @param {string|undefined} value */
export const readCollapsed = (value) => value === "collapsed";

/** Browser-side persistence. @param {string} name @param {string} value */
export function remember(name, value) {
  document.cookie = `${name}=${value}; Path=/admin; Max-Age=${YEAR}; SameSite=Lax`;
}

/** Two-letter fallback for a missing or broken profile image. @param {{firstName?:string,lastName?:string,email?:string}} user */
export function initials(user = {}) {
  const first = String(user.firstName || "").trim(),
    last = String(user.lastName || "").trim();
  const letters =
    first && last
      ? first[0] + last[0]
      : (first || last).slice(0, 2) || String(user.email || "?").slice(0, 2);
  return letters.toUpperCase();
}
