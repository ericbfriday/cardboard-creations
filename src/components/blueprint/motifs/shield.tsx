import { Center, Cut, Dim, Face, Hidden, Leader, NotToScale, Scru, Sheet, Tag, Thin, ellipse } from '../kit';

const SHIELD = 'M92 36h136v60c0 40-32 66-68 86-36-20-68-46-68-86z';
const INNER = 'M102 46h116v50c0 34-27 57-58 75-31-18-58-41-58-75z';

/** BP-006: heater shield with an egg-carton boss, shoulder studs and hidden arm straps. */
export function KnightShield() {
  return (
    <Sheet title="Blueprint sketch of a heater shield: an egg-carton boss in the centre, three shoulder studs, and hidden arm straps held by two fabric clamps">
      <Center d="M160 16v176" />
      <Face d={SHIELD} />
      <Cut d={SHIELD} />
      <Cut d={INNER} strokeWidth={1} />
      <Hidden d="M108 96h104v12H108zM108 128h104v12H108z" />
      {[120, 160, 200].map((x) => (
        <g key={x}>
          <Face d={`M${x - 7} 36h14l-2-10h-10z`} />
          <Cut d={`M${x - 7} 36h14l-2-10h-10z`} />
          <Cut d={`M${x - 5} 26a5 1.8 0 0 1 10 0`} />
        </g>
      ))}
      {[127, 193].map((x) => (
        <g key={x}>
          <Cut d={`M${x - 7} 95h14v14h-14z`} fill="var(--sheet-bg)" />
          <Scru x={x} y={102} />
        </g>
      ))}
      {/* boss: an egg cup with splayed tabs at its base */}
      <Face d="M144 88h32l-4 30h-24z" />
      <Cut d="M144 88h32l-4 30h-24z" />
      <Cut d={ellipse(160, 88, 16, 4.5)} />
      <Cut d="M148 118l-8 8M154 118l-2 10M166 118l2 10M172 118l8 8" strokeWidth={1.3} />
      <Thin d="M92 36H64M160 182H64" />
      <Dim x1={70} y1={36} x2={70} y2={182} label="≥ FOREARM" labelAt="below" />
      <Thin d="M212 96h22M212 108h22" />
      <Dim x1={230} y1={96} x2={230} y2={108} label="2 in" />
      {/* Notes on the right run downward from under the card's star button. */}
      <Leader x={207} y={27} tx={226} ty={58} label="STUD" />
      <Leader x={176} y={98} tx={300} ty={80} label="BOSS" anchor="end" />
      <Leader x={212} y={134} tx={292} ty={156} label="ARM STRAP" anchor="end" />
      <Tag x={160} y={14} anchor="middle">
        SAFE-SAW SOFTENED EDGE
      </Tag>
      <NotToScale />
    </Sheet>
  );
}
