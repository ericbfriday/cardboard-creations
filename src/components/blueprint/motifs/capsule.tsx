import { Center, Cut, Dim, Face, Fold, Hinge, Leader, NotToScale, Sheet, Tag, Thin, circle, ellipse } from '../kit';
const SHELL = 'M104 18h112l46 72-30 78H88L58 90z';
const THRUSTERS = 'M192.9 174.2 203.1 161.8 231.1 184.8 220.9 197.2zM220.7 175.3 227.3 160.7 267.3 179.7 260.7 194.3z';

/** BP-008: faceted capsule shell, hinged hatch swung open, portholes, dashboard, tube thrusters. */
export function SpaceCapsule() {
  return (
    <Sheet title="Blueprint sketch of a space capsule: a faceted shell with vertical score lines, a hinged hatch door swung open, two portholes, an egg-carton dashboard and two tube thrusters">
      <Face d={SHELL} />
      <Cut d={SHELL} />
      <Fold d="M132 18v150M160 18v150M188 18v150" />
      {/* hatch opening with the dashboard inside */}
      <Cut d="M88 168V108a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v60" fill="var(--sheet-bg)" />
      <Cut d="M94 132q21 14 42 0" strokeWidth={1} strokeDasharray="3 2" />
      <Cut d="M96 148a6 6 0 0 1 12 0M110 148a6 6 0 0 1 12 0M124 148a6 6 0 0 1 12 0" strokeWidth={1.2} />
      <Leader x={104} y={150} tx={112} ty={186} label="DASH ≤ 3 mm" />
      {/* portholes */}
      <Cut d={`${circle(186, 86, 13)} ${circle(214, 124, 13)}`} fill="var(--sheet-bg)" />
      <Center d="M169 86h34M186 69v34M197 124h34M214 107v34" />
      {/* thrusters: tubes with splayed flange tabs under a donut ring */}
      <Face d={THRUSTERS} />
      <Cut d={THRUSTERS} />
      <Cut d="M193 172l-7 6M198 168l-2 9M204 163l6 5M222 172l-7 6M225 166l-3 9M229 161l5 7" strokeWidth={1.2} />
      <Cut d={`${ellipse(198, 170, 17, 6)} ${ellipse(224, 168, 15, 5)}`} strokeWidth={1.1} />
      {/* hatch door on two printed hinges */}
      <Face d="M88 96 44 80v104l44-16z" />
      <Cut d="M88 96 44 80v104l44-16z" />
      <Hinge x={87} y={110} w={7} h={14} />
      <Hinge x={87} y={154} w={7} h={14} />
      <Tag x={66} y={132} anchor="middle">
        HATCH
      </Tag>
      <Thin d="M104 18V12M216 18V12" />
      <Dim x1={104} y1={14} x2={216} y2={14} label="6 EQUAL PANELS" side={-1} />
      <Leader x={188} y={58} tx={230} ty={66} label="SCORE LINES" />
      <Leader x={262} y={178} tx={300} ty={156} label="THRUSTER" anchor="end" />
      <NotToScale />
    </Sheet>
  );
}
