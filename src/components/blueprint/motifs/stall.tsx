import { Cut, Dim, Face, Fold, Leader, NotToScale, Scru, Sheet, Tag, Thin } from '../kit';

const SCALLOPS = Array.from({ length: 12 }, () => 'a9 6 0 0 1-18 0').join('');
const CANOPY = `M52 24h216v14${SCALLOPS}z`;
const WEAVE = Array.from({ length: 12 }, (_, i) => `M${60 + i * 18} 36 ${72 + i * 18} 25`).join('');
const CUP = 'a8 5 0 0 1 16 0';

/** BP-009: box kiosk with serving window, fold-down counter, tube poles and a clamped fabric awning. */
export function MarketStall() {
  return (
    <Sheet title="Blueprint sketch of a market stall: a box kiosk with a serving window and egg-carton produce trays, a fold-down counter with gussets, signage slats, tube awning poles and a scalloped fabric awning held by three clamps">
      {/* awning */}
      <Face d={CANOPY} />
      <Cut d={CANOPY} />
      <Thin d={WEAVE} />
      {[112, 160, 208].map((x) => (
        <g key={x}>
          <Cut d={`M${x - 6} 38h12v8h-12z`} fill="var(--sheet-bg)" />
          <Scru x={x} y={42} r={2.4} />
        </g>
      ))}
      {/* awning poles, each two tubes spliced in a collar */}
      <Face d="M84 68 66 38h6l18 30zM236 68 254 38h-6l-18 30z" />
      <Cut d="M84 68 66 38h6l18 30zM236 68 254 38h-6l-18 30z" />
      <Cut d="M71 56l8-2 2 5-8 2zM241 54l8 2-2 5-8-2z" />
      {/* kiosk */}
      <Face d="M84 70h152v108H84z" />
      <Cut d="M84 70h152v108H84z" />
      <Cut d="M100 78h120v6H100zM100 87h120v6H100z" />
      <Thin d="M220 78h6M220 84h6" />
      <Dim x1={226} y1={78} x2={226} y2={84} label="3 in" />
      <Cut d="M102 98h116v42H102z" fill="var(--sheet-bg)" />
      {/* egg-carton produce trays in the window */}
      <Cut d={`M110 132${CUP.repeat(7)}`} strokeWidth={1.2} />
      <Cut d={`M118 138${CUP.repeat(6)}`} strokeWidth={1.2} strokeDasharray="2 2" />
      <Tag x={160} y={118} anchor="middle">
        SERVING WINDOW
      </Tag>
      {/* counter folded out from the window's bottom edge, braced underneath */}
      <Face d="M102 140h116l14 18H88z" />
      <Cut d="M102 140h116l14 18H88z" />
      <Fold d="M102 140h116" />
      <Cut d="M112 158v12l16-12zM192 158v12l16-12z" fill="var(--sheet-bg)" />
      <Leader x={196} y={150} tx={250} ty={150} label="COUNTER" />
      <Leader x={206} y={166} tx={250} ty={168} label="L-BRACKET" />
      <Leader x={112} y={46} tx={96} ty={14} label="FAB-GRAB ×3" anchor="end" />
      <Tag x={160} y={14} anchor="middle">
        AWNING
      </Tag>
      <Leader x={74} y={58} tx={18} ty={74} label="TUBE POLES" />
      <NotToScale />
    </Sheet>
  );
}
