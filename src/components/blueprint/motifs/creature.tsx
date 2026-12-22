import { Center, Cut, Dim, Face, Hidden, Leader, NotToScale, Sheet, circle } from '../kit';

/** BP-001: geometric card shapes slotted together into a creature. */
export function SlottedCreature() {
  return (
    <Sheet title="Blueprint sketch of a slotted creature: circle body and head, horn and wing shapes and two legs, joined by slot notches and an angled cross-brace">
      <Center d="M150 6V194" />
      {/* wings */}
      <Face d="M112 96 40 60 52 124 110 128Z" />
      <Face d="M208 96 280 60 268 124 210 128Z" />
      <Cut d="M112 96 40 60 52 124 110 128Z" />
      <Cut d="M208 96 280 60 268 124 210 128Z" />
      <Cut d="M106 104h10v7h-10z" fill="var(--sheet-bg)" />
      <Cut d="M184 104h10v7h-10z" fill="var(--sheet-bg)" />
      {/* legs with their slots */}
      <Face d="M122 140h16v46h-16zM162 140h16v46h-16z" />
      <Cut d="M122 140v46h16v-46M162 140v46h16v-46" />
      <Cut d="M125 136h10v22h-10z" fill="var(--sheet-bg)" />
      <Cut d="M165 136h10v22h-10z" fill="var(--sheet-bg)" />
      {/* cross-brace */}
      <Cut d="M128.5 175.9 234.5 103.9M131.5 180.1 237.5 108.1M128.5 175.9 131.5 180.1M234.5 103.9 237.5 108.1" />
      {/* body + head */}
      <Face d={circle(150, 112, 40)} />
      <Face d={circle(150, 50, 22)} />
      <Cut d={circle(150, 112, 40)} />
      <Cut d={circle(150, 50, 22)} />
      {/* horns */}
      <Face d="M137 33 126 8 149 29Z" />
      <Face d="M163 33 174 8 151 29Z" />
      <Cut d="M137 33 126 8 149 29Z" />
      <Cut d="M163 33 174 8 151 29Z" />
      <circle cx={143} cy={46} r={2.4} fill="currentColor" />
      <circle cx={157} cy={46} r={2.4} fill="currentColor" />
      {/* neck slot: head and body are slotted halfway into each other */}
      <Cut d="M144 50v42h12V50" fill="var(--sheet-bg)" />
      <Hidden d="M144 72h12" />
      <Dim x1={110} y1={112} x2={190} y2={112} label="Ø ≥ 2 in" side={-1} />
      {/* Below the card's star button, which sits over the top-right corner of the sheet. */}
      <Leader x={156} y={60} tx={214} ty={66} label="NECK SLOT" />
      <Leader x={111} y={108} tx={80} ty={150} label="WING SLOT" anchor="end" />
      <Leader x={196} y={134} tx={224} ty={170} label="CROSS-BRACE" />
      <NotToScale />
    </Sheet>
  );
}
