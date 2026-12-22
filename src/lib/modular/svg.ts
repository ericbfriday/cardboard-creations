import type { Net } from './nets';
import { r16 } from './units';

/*
 * A pattern as a stand-alone SVG at full size: one user unit is one inch and the
 * canvas is sized in inches, so a program that honours physical units prints it 1:1
 * and a cutter reads the cut lines at scale.
 */

const f = (v: number): string => String(+r16(v).toFixed(4));

/** Room around the pattern for the ruler, in inches. */
const PAD = 1.3;

const TEXT = `font-family="Menlo, Consolas, 'Liberation Mono', monospace" font-size="0.26" fill="#132238"`;

/** Half-inch ticks along the top and left, so a taped-together print can be checked against a ruler. */
function ruler(width: number, height: number): string {
  const out: string[] = [];
  const near = -0.55;
  for (let x = 0; x <= width; x += 0.5) {
    const major = Number.isInteger(x);
    const len = major ? 0.35 : 0.18;
    out.push(`<path d="M${f(x)} ${f(near)}v${len}"/>`, `<path d="M${f(x)} ${f(height - near)}v-${len}"/>`);
    if (major && x < width) out.push(`<text x="${f(x + 0.07)}" y="${f(near - 0.12)}">${x}</text>`);
  }
  for (let y = 0; y <= height; y += 0.5) {
    const major = Number.isInteger(y);
    const len = major ? 0.35 : 0.18;
    out.push(`<path d="M${f(near)} ${f(y)}h${len}"/>`, `<path d="M${f(width - near)} ${f(y)}h-${len}"/>`);
    if (major && y < height) out.push(`<text x="${f(near - 0.12)}" y="${f(y - 0.07)}" text-anchor="end">${y}</text>`);
  }
  return out.join('');
}

/** A 2-inch check bar: when it prints shorter, the print was not at 100%. */
function checkBar(x: number, y: number): string {
  return `<path d="M${f(x)} ${f(y)}h2M${f(x)} ${f(y - 0.12)}v0.24M${f(x + 2)} ${f(y - 0.12)}v0.24"/><text x="${f(x + 1)}" y="${f(y + 0.34)}" text-anchor="middle">THIS BAR MUST MEASURE 2 IN</text>`;
}

export function netSvg(net: Net, title: string): string {
  const W = net.width + 2 * PAD;
  const H = net.height + 2 * PAD;
  const paths = (list: string[]): string => list.map((d) => `<path d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(W)}in" height="${f(H)}in" viewBox="0 0 ${f(W)} ${f(H)}">
<title>${title}: full-size pattern, one unit is one inch</title>
<rect width="100%" height="100%" fill="#fff"/>
<g transform="translate(${PAD} ${PAD})" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="#000" stroke-width="0.014">${paths(net.cut)}</g>
<g stroke="#1b3b6f" stroke-width="0.014" stroke-dasharray="0.3 0.18">${paths(net.fold)}</g>
<g stroke="#5a6a85" stroke-width="0.01" stroke-dasharray="0.12 0.12">${paths(net.guide)}</g>
<g stroke="#000" stroke-width="0.008">${ruler(net.width, net.height)}</g>
<g ${TEXT} stroke="none">
<text x="${f(net.width + 0.75)}" y="${f(net.height + 0.9)}" text-anchor="middle" font-size="0.2">INCHES ALONG THE TOP AND SIDE</text>
</g>
<g stroke="#000" stroke-width="0.014">${checkBar(net.width + 0.6, net.height + 0.2)}</g>
<g ${TEXT} stroke="none"><text x="0" y="${f(net.height + 1.05)}" font-size="0.2">SOLID: CUT. LONG DASHES: SCORE AND FOLD. SHORT DASHES: OPTIONAL MARKS.</text></g>
</g>
</svg>
`;
}

/** Trigger a download of a stand-alone SVG. */
export function downloadNetSvg(net: Net, title: string, filename: string): void {
  const blob = new Blob([netSvg(net, title)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
