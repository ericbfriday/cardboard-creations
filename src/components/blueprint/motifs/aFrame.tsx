import { Angle, Cut, Face, Hidden, Hinge, Leader, NotToScale, Sheet, Thin, circle } from '../kit';

/*
 * BP-007. The gable is drawn with a true 120° ridge so the angle dimension and the
 * printed bracket the card calls for agree. The back gable sits one fort-depth
 * along the oblique axis (+62, -18).
 */
const APEX = [118, 117] as const;
const SLOPE = [116, 67] as const; // half the base, and the height that makes a 120° ridge
const DEPTH = [62, -18] as const;
const TABS = [0.3, 0.48, 0.66] as const;

function roofTab(t: number): string {
  const [ax, ay] = APEX;
  const [vx, vy] = SLOPE;
  const len = Math.hypot(vx, vy);
  const dx = vx / len;
  const dy = vy / len;
  const nx = -dy; // outward, away from the roof panel
  const ny = dx;
  const px = ax + vx * t;
  const py = ay + vy * t;
  const p = (a: number, b: number) => `${(px + dx * a + nx * b).toFixed(1)} ${(py + dy * a + ny * b).toFixed(1)}`;
  return `M${p(-5, 0)}L${p(5, 0)}L${p(5, 7)}L${p(-5, 7)}Z`;
}

/** The shapes on their own, so the header band can reuse them in white on blue. */
export function AFrameShapes() {
  const [ax, ay] = APEX;
  const [vx, vy] = SLOPE;
  const [ox, oy] = DEPTH;
  return (
    <>
      <Thin d="M0 184h320" />
      <Hidden d={`M${ax + ox - vx} ${ay + oy + vy} ${ax + ox} ${ay + oy}M${ax + ox - vx} ${ay + oy + vy}h${2 * vx}`} />
      <Face d={`M${ax} ${ay} ${ax + ox} ${ay + oy} ${ax + ox + vx} ${ay + oy + vy} ${ax + vx} ${ay + vy}z`} fillOpacity="0.24" />
      <Face d={`M${ax} ${ay} ${ax + vx} ${ay + vy}H${ax - vx}z`} />
      <Cut d={`M${ax} ${ay} ${ax + ox} ${ay + oy} ${ax + ox + vx} ${ay + oy + vy} ${ax + vx} ${ay + vy}zM${ax} ${ay} ${ax + vx} ${ay + vy}H${ax - vx}z`} />
      <Cut d={`M${ax} ${ay} ${ax + ox} ${ay + oy}`} strokeWidth={2.4} />
      {/* arched doorway, with the flap door swung open toward the viewer */}
      <Cut d="M94 184V152a24 24 0 0 1 48 0v32" fill="var(--sheet-bg)" />
      <Face d="M94 152 75 157v32l19-5z" />
      <Cut d="M94 152 75 157v32l19-5z" />
      <Hinge x={93} y={167} w={6} h={14} />
      {/* 120° ridge bracket */}
      <Cut d="M104.1 125 118 119.5 131.9 125" strokeWidth={2.8} />
      {/* base ties */}
      <Face d="M2 173h232v9H2z" fillOpacity="0.28" />
      <Cut d="M2 173h232v9H2zM234 173l62-18v9l-62 18z" />
      {TABS.map((t) => (
        <Cut key={t} d={roofTab(t)} fill="var(--sheet-bg)" strokeWidth={1.3} />
      ))}
      {/* porthole with punched guide holes around it */}
      <Cut d={circle(210, 141, 10)} fill="var(--sheet-bg)" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <circle key={i} cx={210 + 10 * Math.cos(a)} cy={141 + 10 * Math.sin(a)} r={0.9} fill="currentColor" />;
      })}
      <Angle cx={118} cy={117} r={32} a1={30} a2={150} label="120°" />
    </>
  );
}

export function AFrameFort() {
  return (
    <Sheet title="Blueprint sketch of an A-frame fort with a 120-degree ridge: a gable end with an arched doorway and flap door, the roof panel behind it with a porthole, base ties and tabs along the roof edge">
      <AFrameShapes />
      {/* Notes stack down the right edge, starting under the card's star button. */}
      <NotToScale x={314} y={66} />
      <Leader x={217} y={134} tx={306} ty={90} label="PORTHOLE ×2" anchor="end" />
      <Leader x={175} y={158} tx={232} ty={194} label="TAB & SLOT" />
      <Leader x={54} y={177} tx={40} ty={194} label="BASE TIE (3 in)" />
    </Sheet>
  );
}
