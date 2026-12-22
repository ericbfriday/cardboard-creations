import type { ReactNode } from 'react';

/*
 * Wraps the workshop vocabulary in a step or tip - tool and guide names, cut
 * dimensions, tolerances, fasteners and their counts - in a monospace callout.
 * Everything comes from the data text itself; nothing is added.
 */
const NUM = String.raw`(?:\d+/\d+|\d+\s\d+/\d+|\d+(?:\.\d+)?)`;
const UNIT = String.raw`(?:in|mm|cm|deg|degrees?|°)`;
/** Optional count in front of a piece of hardware: "2x ", "2–3 ", "3 ". */
const COUNT = String.raw`(?:\d+(?:[–-]\d+)?\s?[x×]\s?|\d+(?:[–-]\d+)?\s)?`;
const PRINTED = String.raw`(?:(?:3D-printed|printed)\s)?`;

const SOURCES: string[] = [
  // a list of sizes sharing one unit: "0.5, 0.75, 1.0, 1.5 in", "0.3, 0.4, 0.6, or 0.8 mm"
  `${NUM}(?:,\\s(?:or\\s)?${NUM})+\\s?${UNIT}(?![A-Za-z])`,
  // dimensions and tolerances: "12 × 16 in", "1.5–2 in", "3 mm", "45 deg", "15-deg", "45-degree"
  `${NUM}\\s?[×x]\\s?${NUM}\\s?${UNIT}(?![A-Za-z])`,
  `${NUM}\\s?(?:–|-|to)\\s?${NUM}\\s?${UNIT}(?![A-Za-z])`,
  `${NUM}-?\\s?${UNIT}(?![A-Za-z])`,
  // hardware, with whatever count precedes it: "2x Makedo Scru each", "2–3 Free-Swinging Hinges"
  `${COUNT}${PRINTED}Free-Swinging\\sHinges?`,
  `${COUNT}${PRINTED}Fab-Grab\\s(?:brackets?|clamps?)`,
  `${COUNT}Fab-Grabs?`,
  `${COUNT}${PRINTED}Step-Brackets?`,
  `${COUNT}${PRINTED}Angle\\sBrackets?`,
  `${COUNT}(?:Makedo\\s)?Scru-Driver`,
  `${COUNT}(?:Makedo\\s)?Scru\\+(?:\\sfasteners?)?`,
  `${COUNT}(?:Makedo\\s)?Scrus?(?:\\sfasteners?)?`,
  `${PRINTED}(?:ChompSaw\\s)?bolts?`,
  `(?:brass\\s)?brads?`,
  `donut\\sring`,
  // tools and guides
  `Makedo\\sSafe-Saw|Safe-Saw|ChompSaw|Fold-Roller|Circle\\sGuide|Angle\\sGuide|Hole\\sPunch|Scoring\\sTool|Table\\sAccessories\\sSet|Fence|Scru-Bit`,
];

const PATTERN = new RegExp(SOURCES.map((s) => `\\b(?:${s})`).join('|'), 'gi');

export function Rich({ text }: { text: string }): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index;
    if (at == null) continue;
    const token = m[0];
    const lead = token.match(/^\s*/)?.[0] ?? '';
    const trail = token.match(/\s*$/)?.[0] ?? '';
    const core = token.slice(lead.length, token.length - trail.length);
    if (at > last) nodes.push(text.slice(last, at));
    if (lead) nodes.push(lead);
    nodes.push(
      <span key={at} className="callout">
        {core}
      </span>,
    );
    if (trail) nodes.push(trail);
    last = at + token.length;
  }
  if (nodes.length === 0) return text;
  nodes.push(text.slice(last));
  return nodes;
}
