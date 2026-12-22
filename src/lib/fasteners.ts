import type { Blueprint } from '../types';

/*
 * Fastener counts for a card's joint callout, read out of the card's own tip text
 * ("2x Makedo Scru each", "0.75 in 3D-printed ChompSaw bolts"). The counts are
 * lifted verbatim - nothing is totalled or estimated.
 */

const NUM_WORDS: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
};

const HARDWARE =
  String.raw`Free-Swinging\sHinges?|Fab-Grab\sbrackets?|Fab-Grabs?|Step-Brackets?|Angle\sBrackets?|Scru\+|Scrus?`;

const SINGULAR: Record<string, string> = {
  'free-swinging hinges': 'Free-Swinging Hinge',
  'free-swinging hinge': 'Free-Swinging Hinge',
  'fab-grab brackets': 'Fab-Grab',
  'fab-grab bracket': 'Fab-Grab',
  'fab-grabs': 'Fab-Grab',
  'fab-grab': 'Fab-Grab',
  'step-brackets': 'Step-Bracket',
  'step-bracket': 'Step-Bracket',
  'angle brackets': 'Angle Bracket',
  'angle bracket': 'Angle Bracket',
  'scru+': 'Scru+',
  scrus: 'Scru',
  scru: 'Scru',
};

const singularOf = (name: string) => SINGULAR[name.toLowerCase()] ?? name;

export function extractFasteners(bp: Pick<Blueprint, 'jointTips'>): string[] {
  const out: string[] = [];
  // `includes` rather than `===`: "Scru" is already covered by "2× Scru each".
  const add = (token: string) => {
    if (token && !out.some((t) => t.includes(token) || token.includes(t))) out.push(token);
  };

  const text = bp.jointTips
    .map((j) => j.tip)
    .join(' ')
    // "two 3D-printed Fab-Grab brackets" -> "2 3D-printed Fab-Grab brackets"
    .replace(
      new RegExp(String.raw`\b(one|two|three|four|five|six|seven|eight)\b(?=\s(?:3D-printed\s|printed\s)?(?:Makedo\s)?(?:${HARDWARE}))`, 'gi'),
      (m) => NUM_WORDS[m.toLowerCase()] ?? m,
    );

  // Printed brackets named with their angle: "120 deg printed Angle Brackets".
  for (const m of text.matchAll(/\b(\d+)\s?deg\s(?:printed\s)?angle brackets?/gi)) {
    add(`${m[1]}° angle bracket`);
  }
  const hasAngledBracket = () => out.some((t) => /° angle bracket/.test(t));

  // Hardware with a count in front.
  const counted = new RegExp(
    String.raw`\b(\d+(?:[–-]\d+)?)(?:\s?[x×]\s?|\s)((?:3D-printed|printed|Makedo)\s)?(${HARDWARE})(\seach)?(?!\w)`,
    'gi',
  );
  for (const m of text.matchAll(counted)) {
    const name = singularOf(m[3]);
    if (/^angle bracket$/i.test(name) && hasAngledBracket()) continue;
    add(`${m[1]}× ${name}${m[4] ? ' each' : ''}`);
  }

  // Hardware mentioned without a count: "Scru+ fasteners", "Step-Brackets as spacers".
  for (const m of text.matchAll(new RegExp(String.raw`\b(${HARDWARE})(?!\w)`, 'gi'))) {
    const name = singularOf(m[1]);
    if (/^angle bracket$/i.test(name) && hasAngledBracket()) continue;
    add(name);
  }

  // Printed bolts by length: "0.75 in 3D-printed ChompSaw bolts", "1 in or 1.5 in printed ChompSaw bolts".
  const bolt = /\b(\d+(?:\.\d+)?)\s?in\s(?:or\s(\d+(?:\.\d+)?)\s?in\s)?(?:(?:3D-printed|printed)\s)?(?:ChompSaw\s)?bolts?\b/gi;
  for (const m of text.matchAll(bolt)) {
    add(`${m[1]} in bolt`);
    if (m[2]) add(`${m[2]} in bolt`);
  }

  if (/\bbrass brads?\b/i.test(text)) add('brass brad');
  if (/\bdonut ring\b/i.test(text)) add('donut ring');
  if (/\bwith tape\b/i.test(text)) add('tape');
  return out;
}
