import { Center, Cut, Dim, Face, Hidden, Leader, NotToScale, Sheet, Tag, Thin, circle } from '../kit';

const WHEELS: ReadonlyArray<readonly [number, number]> = [
  [58, 74],
  [58, 134],
  [262, 74],
  [262, 134],
];

/** BP-004: plan view of the chassis - rails, deck, cross-slats with tabs, wheels hidden below. */
export function RacerChassis() {
  return (
    <Sheet title="Blueprint sketch of a racer chassis seen from above: two side rails, a centre deck, two cross-slats with end tabs, tube spacers and the four wheels hidden underneath">
      {WHEELS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <Hidden d={circle(x, y, 30)} />
          <Cut d={circle(x, y, 6)} strokeWidth={1.1} />
          <Center d={`M${x - 35} ${y}h70M${x} ${y - 35}v70`} />
        </g>
      ))}
      {/* tube spacers between each wheel and its rail */}
      <Face d="M56 64h10v20H56zM56 124h10v20H56zM254 64h10v20h-10zM254 124h10v20h-10z" />
      <Cut d="M56 64h10v20H56zM56 124h10v20H56zM254 64h10v20h-10zM254 124h10v20h-10z" />
      {/* rails + centre deck */}
      <Face d="M66 44h24v116H66zM230 44h24v116h-24z" />
      <Cut d="M66 44h24v116H66zM230 44h24v116h-24z" />
      <Face d="M120 58h80v88h-80z" fillOpacity="0.2" />
      <Cut d="M120 58h80v88h-80z" />
      <Center d="M160 58v88" />
      {[74, 134].map((y) => (
        <Cut key={y} d={`${circle(78, y, 3.5)} ${circle(242, y, 3.5)}`} />
      ))}
      {/* cross-slats, their end tabs hidden inside the rail slots */}
      <Face d="M90 80h140v10H90zM90 116h140v10H90z" />
      <Cut d="M90 80h140v10H90zM90 116h140v10H90z" />
      <Hidden d="M82 82.5h8M82 87.5h8M230 82.5h8M230 87.5h8M82 118.5h8M82 123.5h8M230 118.5h8M230 123.5h8" />
      <Thin d="M66 40V30M90 40V30" />
      <Dim x1={66} y1={34} x2={90} y2={34} label="2–3 in" side={-1} />
      <Leader x={37} y={113} tx={22} ty={176} label="Ø 4–5 in" />
      <Leader x={234} y={84} tx={200} ty={54} label="CROSS-SLAT TABS" anchor="end" />
      <Leader x={61} y={146} tx={104} ty={186} label="TUBE SPACER" />
      <Tag x={160} y={14} anchor="middle">
        PLAN VIEW
      </Tag>
      <NotToScale />
    </Sheet>
  );
}
