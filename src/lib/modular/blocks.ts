import { flatNet, foldNet, type Net } from './nets';
import { blockBlank, type FlatSize } from './yield';
import type { BlockDef, ModularSystem } from '../../types';

/*
 * The block catalogue as the app uses it: each definition from the data file with
 * its pattern worked out, the rectangle it is cut from, and the sizes its slits come in.
 */

export interface Block extends BlockDef {
  /** The pattern as the plans count the block. */
  net: Net;
  /** The same strip with closed ends, where the definition offers them. */
  closed?: Net;
  blank: FlatSize;
  /** The faces that take a slit, per slit set. */
  slitSets: Array<{ name: string; faces: number[] }>;
}

export function buildBlocks(system: ModularSystem): Block[] {
  return system.blocks.map((def) => {
    // Face 1 carries the seam slit and, on a closed block, the tabbed flap, so it never takes a panel slit.
    const faces = (def.slots ?? []).map(Number).filter((k) => k !== 1);
    const same = (a: number[], b: number[]) => a.length === b.length && a.every((k, i) => k === b[i]);
    // The named slit sets from the definition, the set the plans count first; "Standard" stands in only when no named set matches it.
    const named = Object.entries(def.slotVariants ?? {}).map(([name, f]) => ({ name, faces: f.map(Number) }));
    const slitSets = [...named].sort((a, b) => Number(same(b.faces, faces)) - Number(same(a.faces, faces)));
    if (!slitSets.some((set) => same(set.faces, faces))) slitSets.unshift({ name: 'Standard', faces });
    return {
      ...def,
      // The pattern as the plans count the block: an open tube, no end flaps.
      net: def.family === 'fold' ? foldNet(def.fold!, faces) : flatNet(def.flat!, def.opening, def.id === 'panel'),
      // The closed variant: the same tube with end flaps, shown without its panel slits.
      closed: def.family === 'fold' && def.fold!.ends ? foldNet(def.fold!, [], true) : undefined,
      blank: blockBlank(def),
      slitSets,
    };
  });
}

export const blockById = (blocks: Block[]): ReadonlyMap<string, Block> => new Map(blocks.map((b) => [b.id, b]));
