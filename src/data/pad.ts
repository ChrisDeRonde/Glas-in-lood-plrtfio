/**
 * Bouwt een intern pad, rekening houdend met de `base` uit astro.config.mjs.
 * Op een eigen domein is dat "/", op GitHub Pages "/naam-van-de-repo/".
 * Gebruik dit overal in plaats van een hard pad, anders breekt de site zodra
 * hij niet in de hoofdmap staat.
 */
const basis = import.meta.env.BASE_URL.replace(/\/$/, "");

export function pad(deel: string): string {
  return `${basis}/${deel.replace(/^\//, "")}`;
}
