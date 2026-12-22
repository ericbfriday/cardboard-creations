import type { ReactNode } from 'react';
import type { SvgMotif } from '../../types';
import { cx } from '../../lib/format';
import { SlottedCreature } from './motifs/creature';
import { MarbleRun } from './motifs/marbleRun';
import { GearBot } from './motifs/gearBot';
import { RacerChassis } from './motifs/racer';
import { Periscope } from './motifs/periscope';
import { KnightShield } from './motifs/shield';
import { AFrameFort } from './motifs/aFrame';
import { SpaceCapsule } from './motifs/capsule';
import { MarketStall } from './motifs/stall';
import { CastleGate } from './motifs/castle';
import { CustomMaterials } from './motifs/custom';

/** One bespoke line drawing per `svgMotif` value; anything unknown falls back to the materials sketch. */
const MOTIF_DRAWINGS: Record<SvgMotif, () => ReactNode> = {
  'slotted-creature': SlottedCreature,
  'marble-run': MarbleRun,
  'gear-bot': GearBot,
  'racer-chassis': RacerChassis,
  periscope: Periscope,
  'knight-shield': KnightShield,
  'a-frame-fort': AFrameFort,
  'space-capsule': SpaceCapsule,
  'market-stall': MarketStall,
  'castle-gate': CastleGate,
  custom: CustomMaterials,
};

export function BlueprintDrawing({ motif, className }: { motif: SvgMotif; className?: string }) {
  const Draw = MOTIF_DRAWINGS[motif] ?? CustomMaterials;
  return (
    <div className={cx('drawing text-draft', className)}>
      <Draw />
    </div>
  );
}
