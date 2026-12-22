import { Angle, Arrow, Cut, Dim, Face, Fold, Leader, NotToScale, Sheet, Thin, ellipse } from '../kit';

/** BP-005: square column with scored fold lines, two 45-degree mirror elbows, tube eyepiece. */
export function Periscope() {
  return (
    <Sheet title="Blueprint sketch of a periscope: a square column with three score lines, two elbows holding 45-degree mirrors, a dash-dot light path, a viewing window and a tube eyepiece">
      <Face d="M136 22h76v22h-76zM112 164h76v22h-76zM136 44h52v120h-52z" />
      <Cut d="M136 22h76v22h-76zM112 164h76v22h-76zM136 44h52v120h-52z" />
      <Fold d="M149 44v120M162 44v120M175 44v120" />
      {/* mirrors */}
      <Cut d="M151 22 173 44" strokeWidth={2.4} />
      <Thin d="M154 22l5 5M160 22l5 5M166 22l5 5" />
      <Cut d="M151 164 173 186" strokeWidth={2.4} />
      <Thin d="M151 181l5 5M157 175l5 5M163 169l5 5" />
      <Arrow d="M222 33H162v142h-104" dash="7 3 1.5 3" />
      {/* viewing window */}
      <Cut d="M150 120h24v16h-24z" fill="var(--sheet-bg)" />
      <Thin d="M150 120l24 16M174 120l-24 16" />
      {/* eyepiece ring, fringe-tabbed onto the elbow */}
      <Cut d={`${ellipse(106, 175, 5, 13)} ${ellipse(110, 175, 5, 13)}M106 162h4M106 188h4`} />
      <Cut d="M112 166l9-5M112 171l10-2M112 179l10 2M112 184l9 5" strokeWidth={1.3} />
      {/* L-brackets at the elbow seams */}
      <Cut d="M136 44h11M136 44v11M188 164h-11M188 164v-11" strokeWidth={2.6} />
      <Thin d="M136 20V10M188 20V10" />
      <Dim x1={136} y1={14} x2={188} y2={14} label="12 in" side={-1} />
      <Thin d="M149 150v4M162 150v4" />
      <Dim x1={149} y1={152} x2={162} y2={152} label="4 in" side={-1} />
      <Angle cx={151} cy={22} r={20} a1={0} a2={45} label="45°" />
      <Leader x={175} y={112} tx={216} ty={112} label="SCORE LINES ×3" />
      <Leader x={106} y={163} tx={96} ty={138} label="EYEPIECE" anchor="end" />
      <Leader x={142} y={46} tx={104} ty={70} label="L-BRACKET" anchor="end" />
      <Leader x={174} y={128} tx={216} ty={146} label="VIEW WINDOW" />
      <NotToScale />
    </Sheet>
  );
}
