import { Arrow, Cut, Dim, Face, Fold, Hidden, Leader, Scru, Section, Sheet, Tag, Thin, circle, ellipse } from './kit';

/* Schematic mini-diagrams for the six joints in tools-and-joinery.json#joineryGuide. */

export function SlotDiagram() {
  return (
    <Sheet viewBox="0 0 240 140" title="Slot joint: two walls meeting at a corner, each slotted halfway into the other">
      {/* wall B runs back from the corner */}
      <Face d="M152 50 212 20v70l-60 30z" />
      <Cut d="M152 50 212 20v70l-60 30" />
      <Section d="M212 20h8v70h-8z" />
      <Cut d="M212 20h8v70h-8z" strokeWidth={1.1} />
      <Hidden d="M152 85 212 55" />
      {/* wall A faces the viewer, its slot cut from the top down to half its height */}
      <Face d="M28 50h124v70H28z" />
      <Cut d="M28 50h124v70H28z" />
      <Cut d="M142 50h12v35h-12z" fill="var(--sheet-bg)" />
      {/* B's cut edge passing through A's slot */}
      <Section d="M144 50h8v35h-8z" />
      <Cut d="M142 50v35M154 50v35M142 85h12" strokeWidth={1.2} />
      <Thin d="M130 50h10M130 85h10" />
      <Dim x1={130} y1={50} x2={130} y2={85} label="≤ ½" side={-1} />
      <Tag x={90} y={138} anchor="middle">
        WALL A
      </Tag>
      <Tag x={196} y={136} anchor="middle">
        WALL B
      </Tag>
    </Sheet>
  );
}

const SLOT_EDGE = 'l12.3 -6.7';

export function TabSlotDiagram() {
  return (
    <Sheet viewBox="0 0 240 140" title="Tab and slot joint: a board with two tabs on its edge drops into matching slots in a second board">
      {/* piece A floats above with two tabs; hidden lines project the tabs onto the slots */}
      <Face d="M52 30h112v16H52z" />
      <Cut d="M52 30h112v16H52zM72 46h14v12H72zM130 46h14v12h-14z" />
      <Hidden d="M75 58v31M83 58v29M133 58v31M141 58v29" />
      <Arrow d="M108 60v10" />
      {/* piece B: a horizontal board seen obliquely */}
      <Face d="M40 92h120l40-22H80z" />
      <Cut d="M40 92h120l40-22H80z" />
      <Section d="M40 92h120v6H40z" />
      <Cut d="M40 98h120" strokeWidth={1.1} />
      <Section d="M74 92 86.3 85.3h4L78 92zM132 92 144.3 85.3h4L136 92z" />
      <Cut d={`M74 92${SLOT_EDGE}M78 92${SLOT_EDGE}M86.3 85.3h4M132 92${SLOT_EDGE}M136 92${SLOT_EDGE}M144.3 85.3h4`} strokeWidth={1.3} />
      <Leader x={144} y={50} tx={184} ty={34} label="TAB" />
      <Leader x={150} y={88} tx={196} ty={112} label="SLOT" />
    </Sheet>
  );
}

export function FoldedTabDiagram() {
  return (
    <Sheet viewBox="0 0 240 140" title="Folded tab joint: an extra flap is scored, bent 90 degrees and fastened flush to a second panel">
      {/* flat pattern */}
      <Face d="M18 58h86v28H18z" />
      <Cut d="M18 58h86v28H18z" />
      <Fold d="M80 58v28" />
      <Tag x={49} y={76} anchor="middle">
        PANEL
      </Tag>
      <Tag x={92} y={76} anchor="middle">
        FLAP
      </Tag>
      {/* the flap folds up and over, as the section on the right shows */}
      <Arrow d="M80 96h24" />
      <Thin d="M92 90v-4" />
      {/* folded, in section */}
      <Section d="M124 96h96v8h-96z" />
      <Cut d="M124 96h96v8h-96z" />
      <Section d="M144 40h7v50h-7z" />
      <Cut d="M144 40h7v50h-7z" />
      <Section d="M151 89h46v7h-46z" />
      <Cut d="M151 89h46v7h-46z" />
      <Fold d="M144.5 91a6.5 6.5 0 0 1 5.5-6.5" strokeWidth={1} />
      <Thin d="M136 96v-8h8" />
      <Scru x={174} y={92.5} r={3.2} />
      <Leader x={178} y={92} tx={226} ty={72} label="Scru" anchor="end" />
      <Tag x={172} y={120} anchor="middle">
        SECTION
      </Tag>
    </Sheet>
  );
}

export function FlangeTabDiagram() {
  const cx = 112;
  const cy = 92;
  const rx = 18;
  const ry = 5.5;
  const at = (deg: number, kx: number, ky: number) =>
    `${(cx + kx * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(cy + ky * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
  const tabs = [22, 68, 112, 158]
    .map((a) => `M${at(a - 15, rx, ry)}L${at(a - 10, rx + 10, ry + 8)}L${at(a + 10, rx + 10, ry + 8)}L${at(a + 15, rx, ry)}Z`)
    .join(' ');
  const ring = `${ellipse(112, 94, 32, 8)} ${ellipse(112, 94, 20, 5.5)}`;
  return (
    <Sheet viewBox="0 0 240 140" title="Flange tab joint: fringe tabs splayed from a tube's end lie flat on a panel and are capped by a cardboard donut ring">
      <Face d="M30 100h176l26-16H56z" />
      <Cut d="M30 100h176l26-16H56z" />
      <Section d="M30 100h176v6H30z" />
      <Cut d="M30 106h176" strokeWidth={1.1} />
      <Face d="M94 38v54h36V38z" />
      <Cut d="M94 38v54M130 38v54" />
      <Cut d={`${ellipse(112, 38, 18, 5.5)} ${ellipse(112, 38, 12, 3.6)}`} />
      <Face d={tabs} />
      <Cut d={tabs} strokeWidth={1.3} />
      <Face d={ring} fillRule="evenodd" />
      <Cut d={ring} strokeWidth={1.3} />
      <Leader x={142} y={95} tx={222} ty={64} label="RING" anchor="end" />
      <Leader x={90} y={99} tx={66} ty={62} label="TABS" anchor="end" />
    </Sheet>
  );
}

export function LBracketDiagram() {
  return (
    <Sheet viewBox="0 0 240 140" title="L-bracket joint: a double-layer cardboard gusset or a printed bracket spans an inside corner with two Scrus">
      <Face d="M52 28h136v64H52z" fillOpacity="0.22" />
      <Cut d="M52 28h136v64H52z" />
      <Face d="M52 92h136l26 20H78z" />
      <Cut d="M52 92h136l26 20H78z" />
      {/* double-layer gusset */}
      <Face d="M84 58v34l44 16z" />
      <Cut d="M84 58v34l44 16z" />
      <Cut d="M88 62v32l36 13" strokeWidth={1.1} />
      {/* printed bracket */}
      <Cut d="M146 74v18h18" strokeWidth={4.5} />
      <Scru x={146} y={80} r={2.8} />
      <Scru x={156} y={92} r={2.8} />
      <Thin d="M52 80h12v12" />
      <Leader x={100} y={90} tx={70} ty={122} label="GUSSET, 2 LAYERS" />
      <Leader x={152} y={74} tx={236} ty={58} label="L-BRACKET" anchor="end" />
    </Sheet>
  );
}

export function FastenerPivotDiagram() {
  return (
    <Sheet viewBox="0 0 240 140" title="Fastener pivot joint in section: a printed bolt through two panels with its nut left loose so the top panel can rotate">
      <Section d="M40 56h124v9H40zM40 65h124v9H40z" />
      <Cut d="M40 56h124v9H40zM40 65h124v9H40z" strokeWidth={1.3} />
      {/* bolt: head, shaft, nut */}
      <Face d="M94 40h16v9H94z" />
      <Cut d="M94 40h16v9H94zM102 49v34M94 83h16v9H94z" />
      <Cut d="M99 44.5h6" strokeWidth={1.2} />
      <Hidden d="M96 60.5h12M96 69.5h12" />
      <Arrow d="M74 34a36 10 0 0 1 56 0" />
      {/* front view: a disc on the bolt */}
      <Cut d={circle(206, 68, 20)} />
      <Scru x={206} y={68} r={4} />
      <Arrow d="M190 46a24 24 0 0 1 32 0" />
      <Tag x={102} y={108} anchor="middle">
        SECTION
      </Tag>
      <Tag x={206} y={108} anchor="middle">
        FRONT
      </Tag>
    </Sheet>
  );
}
