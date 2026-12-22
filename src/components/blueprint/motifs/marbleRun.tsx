import { Cut, Dim, Face, Leader, NotToScale, Sheet, Tag, Thin, ellipse } from '../kit';

/** BP-002: drop tube and staggered troughs on a flat backing board. */
export function MarbleRun() {
  return (
    <Sheet title="Blueprint sketch of a marble run: a drop tube with splayed flange tabs and a donut ring, two staggered troughs with guard strips and step brackets, on a flat backing board">
      <Face d="M30 22h260v156H30z" />
      <Cut d="M30 22h260v156H30z" />
      {/* drop tube */}
      <Face d="M56 42v58h28V42z" />
      <Cut d="M56 42v58h28V42" />
      <Cut d="M56 42a14 4.5 0 0 1 28 0" />
      <Cut d="M56 42a14 4.5 0 0 0 28 0" strokeWidth={0.9} strokeDasharray="2 2" />
      <Cut d="M58 100 48 110M64 100 60 112M76 100 80 112M82 100 92 110" strokeWidth={1.3} />
      <Cut d={ellipse(70, 103, 27, 8.5)} strokeWidth={1.2} />
      <Cut d={ellipse(70, 103, 15, 4.5)} strokeWidth={1.2} />
      {/* trough 1, running right and falling */}
      <Face d="M98 106 216 122v10L98 116z" />
      <Cut d="M98 106 216 122v10L98 116z" />
      <Cut d="M127 118v6h6v6h6v-3" strokeWidth={1.3} />
      <Cut d="M186 132v6h6v6h6v-3" strokeWidth={1.3} />
      <Face d="M216 110h8v26h-8z" />
      <Cut d="M216 110h8v26h-8z" />
      <Thin d="M224 110h8M224 136h8" />
      <Dim x1={232} y1={110} x2={232} y2={136} label="1 in" />
      {/* trough 2, running back to the left */}
      <Face d="M216 144 98 162v10L216 154z" />
      <Cut d="M216 144 98 162v10L216 154z" />
      <Face d="M90 134h8v26h-8z" />
      <Cut d="M90 134h8v26h-8z" />
      {/* marbles */}
      <circle cx={150} cy={107} r={6} fill="var(--sheet-bg)" stroke="currentColor" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      <circle cx={160} cy={146.5} r={6} fill="var(--sheet-bg)" stroke="currentColor" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      <Tag x={36} y={34}>
        BACKING BOARD
      </Tag>
      <Leader x={84} y={60} tx={108} ty={52} label="DROP TUBE" />
      <Leader x={134} y={127} tx={176} ty={92} label="STEP-BRACKET" anchor="end" />
      <NotToScale x={284} y={172} />
    </Sheet>
  );
}
