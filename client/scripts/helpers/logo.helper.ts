import type { LogoLook, SweetColours } from '../models/logo.model.ts';

/** The sweet of the logo, on a 64-unit square: the paper at its sides, the body and a light on it. */
function sweetOf({ paper, body, light }: SweetColours): string {
  return `<path d="M18 32 6 21v22ZM46 32l12-11v22Z" fill="${paper}"/>
    <rect x="15" y="19" width="34" height="26" rx="13" fill="${body}"/>
    <path d="M23 26.500q7-3.500 15-1.500" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`;
}

/**
 * Draws the logo.
 *
 * @param look its colours, how large the sweet is and how round the corners are.
 * @returns the SVG, as large as what it is put in.
 */
export function drawLogo({ sweet, ground, scale, corner = 0 }: LogoLook): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
    <rect width="64" height="64" rx="${corner}" fill="${ground}"/>
    <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${sweetOf(sweet)}</g></svg>`;
}
