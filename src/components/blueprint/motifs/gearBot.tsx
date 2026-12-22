import { Center, Cut, Face, Fold, Hidden, Leader, NotToScale, Scru, Sheet, circle, gearPath } from '../kit';

/** BP-003: egg-carton head and torso, gear-disc arms on bolt pivots, tube cuffs. */
export function GearBot() {
  const big = gearPath(78, 124, 30, 10);
  const small = gearPath(242, 104, 20, 8, 4);
  return (
    <Sheet title="Blueprint sketch of an egg carton robot: a bumpy head and torso, two gear discs joined by tube-cuff arms, tube legs and a cardboard spine behind">
      <Hidden d="M156 22h8v70h-8z" />
      <Leader x={164} y={30} tx={214} ty={22} label="SPINE" />
      {/* arm cuffs + legs */}
      <Face d="M92 112h34v18H92zM194 94h34v18h-34z" />
      <Cut d="M92 112h34v18H92zM194 94h34v18h-34z" />
      <Face d="M134 168h14v22h-14zM172 168h14v22h-14z" />
      <Cut d="M134 168h14v22h-14zM172 168h14v22h-14z" />
      <Fold d="M141 168v22M179 168v22" strokeDasharray="2 2" />
      {/* torso: a 2x2 block of egg cups */}
      <Face d="M124 100a18 9 0 0 1 36 0a18 9 0 0 1 36 0v68h-72z" />
      <Cut d="M124 100a18 9 0 0 1 36 0a18 9 0 0 1 36 0v68h-72z" />
      {/* head, folded down from the lid */}
      <Hidden d="M138 82 134 100M182 82 186 100" />
      <Face d="M138 50a11 7 0 0 1 22 0a11 7 0 0 1 22 0v32h-44z" />
      <Cut d="M138 50a11 7 0 0 1 22 0a11 7 0 0 1 22 0v32h-44z" />
      <Fold d="M138 86h44" />
      <circle cx={150} cy={62} r={4} fill="currentColor" />
      <circle cx={170} cy={62} r={4} fill="currentColor" />
      <Cut d="M152 73h16" />
      {/* gear discs */}
      <Center d="M40 124h76M78 86v76M206 104h72M242 68v72" />
      <Face d={big} />
      <Face d={small} />
      <Cut d={big} />
      <Cut d={small} />
      <Cut d={circle(78, 124, 20)} strokeWidth={0.9} strokeDasharray="3 3" />
      <Cut d={`${circle(78, 124, 5)} ${circle(242, 104, 5)}`} />
      {/* bolt pivots through the torso flaps */}
      <Scru x={124} y={121} />
      <Scru x={194} y={103} />
      <Leader x={57} y={143} tx={24} ty={176} label="R 1.5–2 in" />
      <Leader x={262} y={90} tx={304} ty={66} label="DISC ≤ 3 mm" anchor="end" />
      <NotToScale />
    </Sheet>
  );
}
