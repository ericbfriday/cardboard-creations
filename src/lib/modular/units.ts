/*
 * Inches as a tape measure reads them: everything in the block system is rounded to
 * the nearest sixteenth, the finest mark a family is likely to have on hand.
 */

const SIXTEENTH = 16;

export const r16 = (v: number): number => Math.round(v * SIXTEENTH) / SIXTEENTH;

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** "3.188", "6" - a number for a drawing coordinate: three decimals at most, no trailing zeros. */
export const num = (v: number): string => String(+v.toFixed(3));

/** "3 3/16", "12", "1/2" - a length in inches as a mixed number. */
export function frac(v: number): string {
  const n = Math.round(v * SIXTEENTH);
  const whole = Math.trunc(n / SIXTEENTH);
  const rem = Math.abs(n - whole * SIXTEENTH);
  if (rem === 0) return String(whole);
  const g = gcd(rem, SIXTEENTH);
  const part = rem === SIXTEENTH - g ? `1/${SIXTEENTH / g}` : `${rem / g}/${SIXTEENTH / g}`;
  return whole ? `${whole} ${part}` : part;
}

/** "3 3/16 in" */
export const inches = (v: number): string => `${frac(v)} in`;

/** "12 × 6 in" */
export const size2 = (w: number, h: number): string => `${frac(w)} × ${frac(h)} in`;

/** "3 ft 3 in" for heights and spans. */
export function feetInches(v: number): string {
  const ft = Math.floor(v / 12);
  const rest = v - ft * 12;
  return ft ? `${ft} ft${rest ? ` ${frac(rest)} in` : ''}` : inches(rest);
}
