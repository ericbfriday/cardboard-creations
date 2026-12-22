import { Cut, Dim, Face, Hinge, Leader, NotToScale, Scru, Sheet, Tag, Thin } from '../kit';

// Crenellated wall: merlons 20 wide, notches 20 wide, between the corner turrets.
const WALL = 'M64 168V92h20V76h20v16h20V76h20v16h20V76h20v16h20V76h20v16h20v76z';

/** BP-010: crenellated gatehouse, tube turrets, lowered drawbridge on hinges with ropes. */
export function CastleGate() {
  return (
    <Sheet title="Blueprint sketch of a castle gatehouse: crenellated walls, tube turrets on the corners, a lowered drawbridge on three hinges with ropes, and Scru+ fasteners at the turret braces">
      <Thin d="M0 168h320" />
      <Face d={WALL} />
      <Cut d={WALL} />
      <Cut d="M128 108h64v60h-64z" fill="var(--sheet-bg)" />
      {/* turrets cut from tubes, slotted over the wall corners */}
      <Face d="M46 40h38v58H46zM224 40h38v58h-38z" />
      <Cut d="M46 40h38v58H46zM224 40h38v58h-38z" />
      <Cut d="M46 40a19 6 0 0 1 38 0M224 40a19 6 0 0 1 38 0" />
      <Cut d="M46 40a19 6 0 0 0 38 0M224 40a19 6 0 0 0 38 0" strokeWidth={0.9} strokeDasharray="2 2" />
      <Cut d="M80 80h4v14h-4zM224 80h4v14h-4z" fill="var(--sheet-bg)" />
      <Scru x={74} y={100} />
      <Scru x={234} y={100} />
      <Tag x={40} y={116} anchor="end">
        Scru+
      </Tag>
      {/* drawbridge lowered into a ramp */}
      <Face d="M128 168h64l24 26h-64z" />
      <Cut d="M128 168h64l24 26h-64z" />
      <Thin d="M144 168l24 26M160 168l24 26M176 168l24 26" />
      {[140, 160, 180].map((x) => (
        <Hinge key={x} x={x} y={168} />
      ))}
      <Cut d="M154 190Q112 156 130 112M212 190Q216 156 190 112" strokeWidth={1.1} />
      <Thin d="M84 74V62M104 74V62" />
      <Dim x1={84} y1={66} x2={104} y2={66} label="TYP" side={-1} />
      <Leader x={262} y={96} tx={266} ty={100} label="TURRET" />
      <Leader x={186} y={168} tx={226} ty={142} label="3× HINGE" />
      <Leader x={206} y={182} tx={312} ty={166} label="DRAWBRIDGE" anchor="end" />
      <NotToScale y={196} />
    </Sheet>
  );
}
